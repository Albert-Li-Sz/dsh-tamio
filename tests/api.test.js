import assert from 'node:assert/strict'
import test from 'node:test'
import {
  BadRequestError,
  McpIntegration,
  createTamioApi,
  normalizeConfig,
} from '../lib/api.js'
import { TamioError } from '../lib/tamio-client.js'

class FakeClient {
  connected = true
  calls = []
  responses = new Map()
  constructor() {
    this.clientSnapshot = {
      app: {
        installed: true,
        appPath: '/Applications/Tamio.app',
        mcpCommand: '/Applications/Tamio.app/Contents/Resources/tamio-mcp',
        socketPath: '/tmp/tamio.sock',
        socketExists: true,
      },
      socket: {
        connected: true,
        serverInfo: { name: 'tamio', version: '0.3.3' },
        protocolVersion: '2025-06-18',
        toolCount: 23,
      },
    }
  }
  snapshot() {
    return structuredClone(this.clientSnapshot)
  }
  async callTool(name, args, options) {
    this.calls.push({ name, args: structuredClone(args), options })
    const response = this.responses.get(name)
    if (response instanceof Error) throw response
    if (typeof response === 'function') return response(args)
    return response === undefined ? null : structuredClone(response)
  }
  async ensureConnected() {
    return this.snapshot()
  }
  disconnect() {
    this.clientSnapshot.socket.connected = false
  }
}

function makeApi({ config = {}, client = new FakeClient(), mcp = null } = {}) {
  const normalized = normalizeConfig(config)
  const api = createTamioApi({
    config: normalized,
    client,
    mcp: mcp ?? { status: () => ({ serverName: 'tamio', managerAvailable: false, exists: false }) },
  })
  return { api, client, config: normalized }
}

test('normalizeConfig applies safe defaults and keeps explicit values', () => {
  assert.deepEqual(normalizeConfig({}), {
    appPath: '/Applications/Tamio.app',
    socketPath: '',
    mcpServerName: 'tamio',
    exposeMcpTools: true,
    toolLoading: 'eager',
    launchOnConnect: true,
  })
  assert.deepEqual(normalizeConfig({
    appPath: '/opt/Tamio.app',
    socketPath: '~/tamio.sock',
    mcpServerName: 'my-tamio',
    exposeMcpTools: false,
    toolLoading: 'on-demand',
    launchOnConnect: false,
  }), {
    appPath: '/opt/Tamio.app',
    socketPath: '~/tamio.sock',
    mcpServerName: 'my-tamio',
    exposeMcpTools: false,
    toolLoading: 'on-demand',
    launchOnConnect: false,
  })
  assert.equal(normalizeConfig({ mcpServerName: 'bad name!' }).mcpServerName, 'tamio')
})

test('overview loads all four lists and includes live connection info', async () => {
  const { api, client } = makeApi()
  client.responses.set('list_hosts', [{ id: 'h1', name: 'web', address: '10.0.0.1' }])
  client.responses.set('list_identities', [{ id: 'i1', name: 'deploy' }])
  client.responses.set('list_snippets', [{ id: 's1', name: 'uptime', code: 'uptime' }])
  client.responses.set('list_port_forwards', [{ id: 'f1', running: true }])
  const result = await api.call('overview', {})
  assert.equal(result.hosts.length, 1)
  assert.equal(result.identities.length, 1)
  assert.equal(result.snippets.length, 1)
  assert.equal(result.portForwards.length, 1)
  assert.equal(result.connection.socket.connected, true)
  assert.deepEqual(new Set(client.calls.map(call => call.name)), new Set([
    'list_hosts', 'list_identities', 'list_snippets', 'list_port_forwards',
  ]))
})

test('unknown and prototype-chain operations are rejected', async () => {
  const { api } = makeApi()
  await assert.rejects(api.call('toString', {}), BadRequestError)
  await assert.rejects(api.call('no-such-op', {}), BadRequestError)
  await assert.rejects(api.call('status', []), BadRequestError)
})

test('host.add validates fields and maps the Tamio MCP input', async () => {
  const { api, client } = makeApi()
  client.responses.set('add_host', { id: 'new-host', name: 'web-1' })
  await assert.rejects(api.call('host.add', { name: 'web-1' }), /address is required/)
  await assert.rejects(api.call('host.add', { address: '1.2.3.4', port: 0 }), /port must be an integer/)
  await assert.rejects(api.call('host.add', { address: '1.2.3.4', port: 70000 }), /port must be an integer/)
  await assert.rejects(api.call('host.add', { address: '1.2.3.4', auth: 'none', password: 'x' }), /cannot be combined/)
  await assert.rejects(api.call('host.add', { address: '1.2.3.4', identity: 'deploy', password: 'x' }), /either an identity or a password/)
  await assert.rejects(api.call('host.add', { address: '1.2.3.4', auth: 'password' }), /auth only accepts/)
  await assert.rejects(api.call('host.add', { address: '1.2.3.4', password: '' }), /password cannot be empty/)
  assert.equal(client.calls.length, 0)

  const result = await api.call('host.add', {
    address: ' 10.0.0.2 ',
    name: 'web-2',
    port: 2222,
    username: 'deploy',
    group: ' Production ',
    tags: ['blue', 'blue', ' '],
    comment: ' edge ',
    proxy_command: 'cloudflared access ssh --hostname %h',
    identity: 'shared-key',
  })
  assert.equal(result.id, 'new-host')
  assert.equal(client.calls.at(-1).name, 'add_host')
  assert.deepEqual(client.calls.at(-1).args, {
    address: '10.0.0.2',
    name: 'web-2',
    port: 2222,
    username: 'deploy',
    group: 'Production',
    tags: ['blue'],
    comment: 'edge',
    proxy_command: 'cloudflared access ssh --hostname %h',
    identity: 'shared-key',
  })
})

test('host.add/update keep write-only passwords out of responses and omit unchanged credentials', async () => {
  const { api, client } = makeApi()
  client.responses.set('add_host', { id: 'new', auth: 'password' })
  client.responses.set('update_host', { id: 'existing', auth: 'password' })

  await api.call('host.add', { address: 'host', password: '  keep spaces  ' })
  assert.equal(client.calls.at(-1).args.password, '  keep spaces  ')
  const addResult = await api.call('host.add', { address: 'host', password: 'secret' })
  assert.equal('password' in addResult, false)

  await api.call('host.update', { host: 'existing', name: 'renamed', group: 'g' })
  assert.deepEqual(client.calls.at(-1).args, { host: 'existing', name: 'renamed', group: 'g' })
  assert.equal('password' in client.calls.at(-1).args, false)

  await api.call('host.update', { host: 'existing', password: 'new-secret' })
  assert.equal(client.calls.at(-1).args.password, 'new-secret')
  await api.call('host.update', { host: 'existing', auth: 'none' })
  assert.deepEqual(client.calls.at(-1).args, { host: 'existing', auth: 'none' })
  await assert.rejects(api.call('host.update', { host: 'existing' }), /at least one field/)
})

test('identity add supports generate and import without echoing supplied secrets', async () => {
  const { api, client } = makeApi()
  client.responses.set('add_identity', { id: 'id1', name: 'deploy', kind: 'key', publicKey: 'ssh-ed25519 AAAA' })

  await api.call('identity.add', { name: 'deploy', group: 'ops', generate: true })
  assert.deepEqual(client.calls.at(-1).args, { name: 'deploy', group: 'ops', generate: true })
  const generated = await api.call('identity.add', { name: 'deploy', group: 'ops', generate: true })
  assert.equal(JSON.stringify(generated).includes('PRIVATE KEY'), false)

  await assert.rejects(api.call('identity.add', { name: 'deploy' }), /private_key is required/)
  await assert.rejects(api.call('identity.add', { name: 'deploy', generate: false, private_key: 'hello' }), /PRIVATE KEY/)
  const key = '-----BEGIN OPENSSH PRIVATE KEY-----\nabc\n-----END OPENSSH PRIVATE KEY-----'
  const result = await api.call('identity.add', {
    name: 'imported', generate: false, private_key: key, public_key: 'ssh-ed25519 AAAA', passphrase: 'phrase',
  })
  assert.equal(client.calls.at(-1).args.private_key, key)
  assert.equal(client.calls.at(-1).args.passphrase, 'phrase')
  assert.equal(client.calls.at(-1).args.public_key, 'ssh-ed25519 AAAA')
  assert.equal(JSON.stringify(result).includes('phrase'), false)
})

test('snippet validation handles add/update/delete and preserves code text', async () => {
  const { api, client } = makeApi()
  client.responses.set('add_snippet', { id: 's1', name: 'disk', code: ' df -h\n' })
  client.responses.set('update_snippet', { id: 's1' })
  await assert.rejects(api.call('snippet.add', { name: 'disk' }), /code is required/)
  await assert.rejects(api.call('snippet.add', { name: 'disk', code: '   ' }), /code is required/)
  await api.call('snippet.add', { name: 'disk', code: ' df -h\n', group: 'ops', comment: 'check' })
  assert.deepEqual(client.calls.at(-1).args, { name: 'disk', code: ' df -h\n', group: 'ops', comment: 'check' })
  await api.call('snippet.update', { snippet: 's1', comment: '', code: 'uptime' })
  assert.deepEqual(client.calls.at(-1).args, { snippet: 's1', code: 'uptime', comment: '' })
  await assert.rejects(api.call('snippet.update', { snippet: 's1' }), /at least one field/)
  await api.call('snippet.remove', { snippet: 's1' })
  assert.equal(client.calls.at(-1).name, 'remove_snippet')
})

test('port forward validation maps local defaults and validates ports', async () => {
  const { api, client } = makeApi()
  client.responses.set('add_port_forward', { id: 'f1', running: false })
  await assert.rejects(api.call('forward.add', { host: 'web', direction: 'local', bind_port: 0, target_host: 'x', target_port: 22 }), /bind_port/)
  await assert.rejects(api.call('forward.add', { host: 'web', target_host: 'x', target_port: 22 }), /bind_port is required/)
  await assert.rejects(api.call('forward.add', { host: 'web', direction: 'socks', bind_port: 1, target_host: 'x', target_port: 22 }), /direction/)
  await api.call('forward.add', { host: 'web', bind_port: 9000, target_host: 'localhost', target_port: 8000, start: true })
  assert.deepEqual(client.calls.at(-1).args, {
    host: 'web', direction: 'local', bind_port: 9000, target_host: 'localhost', target_port: 8000, start: true,
  })
  for (const [op, name] of [
    ['forward.start', 'start_port_forward'],
    ['forward.stop', 'stop_port_forward'],
    ['forward.remove', 'remove_port_forward'],
  ]) {
    await api.call(op, { forward: 'f1' })
    assert.equal(client.calls.at(-1).name, name)
    assert.deepEqual(client.calls.at(-1).args, { forward: 'f1' })
  }
})

test('command.run validates targets, defaults, timeout budget and bounds output', async () => {
  const { api, client } = makeApi()
  const huge = 'x'.repeat(60_000)
  client.responses.set('run_command', [{
    host: 'web', hostID: 'h1', exitCode: 0, output: huge, truncated: false, error: null, seconds: 1.25,
  }])
  await assert.rejects(api.call('command.run', { targets: {}, command: 'uptime' }), /at least one target/)
  await assert.rejects(api.call('command.run', { targets: { hosts: [] }, command: 'uptime' }), /at least one target/)
  await assert.rejects(api.call('command.run', { targets: { all: true }, command: ' ' }), /command is required/)
  await assert.rejects(api.call('command.run', { targets: { all: true }, command: 'x', timeout: 0 }), /timeout/)
  await assert.rejects(api.call('command.run', { targets: { all: true }, command: 'x', concurrency: 33 }), /concurrency/)
  const results = await api.call('command.run', {
    targets: { hosts: ['a', 'b', 'a'], group: 'ops', tag: 'prod', all: true },
    command: 'uptime',
    sudo: true,
    timeout: 120,
    concurrency: 4,
    task: 'Check uptime',
  })
  const call = client.calls.at(-1)
  assert.equal(call.name, 'run_command')
  assert.deepEqual(call.args, {
    targets: { all: true, hosts: ['a', 'b'], group: 'ops', tag: 'prod' },
    command: 'uptime',
    sudo: true,
    timeout: 120,
    concurrency: 4,
    task: 'Check uptime',
  })
  assert.equal(call.options.timeoutMs, 0, 'approval-bound commands wait without a local timeout')
  assert.equal(results[0].output.length, 50_000)
  assert.equal(results[0].truncated, true)
  assert.equal(results[0].seconds, 1.25)
})

test('command.runSnippet uses run_snippet and rejects a missing snippet', async () => {
  const { api, client } = makeApi()
  client.responses.set('run_snippet', [{ host: 'web', hostID: 'h', exitCode: 1, output: 'oops', truncated: false, error: null, seconds: 0.5 }])
  await assert.rejects(api.call('command.runSnippet', { targets: { all: true } }), /snippet is required/)
  const out = await api.call('command.runSnippet', { targets: { tag: 'prod' }, snippet: 's1', sudo: false, timeout: 30 })
  assert.equal(client.calls.at(-1).name, 'run_snippet')
  assert.deepEqual(client.calls.at(-1).args, { targets: { tag: 'prod' }, snippet: 's1', sudo: false, timeout: 30 })
  assert.equal(out[0].exitCode, 1)
  assert.equal(out[0].error, null)
})

test('activity.list bounds huge text and validates limit and host', async () => {
  const { api, client } = makeApi()
  client.responses.set('get_activity', [{
    id: 'a1',
    date: '2026-12-17T14:00:00Z',
    device: 'Mac',
    client: 'Codex',
    tool: 'run_command',
    hosts: ['h1'],
    hostNames: ['web'],
    summary: 'run',
    detail: 'd'.repeat(15_000),
    outcome: 'ok',
    results: [{ host: 'web', exitCode: 0, tail: 't'.repeat(3_000) }],
    steps: Array.from({ length: 30 }, (_, index) => ({
      date: '2026-12-17T14:00:00Z',
      tool: 'run_command',
      summary: `s${index}`,
      detail: 'e'.repeat(4_000),
      outcome: 'ok',
      results: Array.from({ length: 22 }, (_, resultIndex) => ({
        host: `host-${resultIndex}`, exitCode: 0, tail: 'tail',
      })),
    })),
  }])
  await assert.rejects(api.call('activity.list', { limit: 0 }), /limit/)
  await assert.rejects(api.call('activity.list', { limit: 101 }), /limit/)
  const entries = await api.call('activity.list', { limit: 5, host: 'web' })
  assert.deepEqual(client.calls.at(-1).args, { limit: 5, host: 'web' })
  assert.equal(entries[0].detail.length, 12_000)
  assert.equal(entries[0].detailTruncated, true)
  assert.equal(entries[0].results[0].tail.length, 2_000)
  assert.equal(entries[0].results[0].tailTruncated, true)
  assert.equal(entries[0].steps.length, 25)
  assert.equal(entries[0].stepsTruncated, true)
  assert.equal(entries[0].stepsOffset, 5)
  assert.equal(entries[0].steps[0].summary, 's5')
  assert.equal(entries[0].steps[24].summary, 's29')
  assert.equal(entries[0].steps[0].detail.length, 3_000)
  assert.equal(entries[0].steps[0].detailTruncated, true)
  assert.equal(entries[0].steps[0].results.length, 20)
  assert.equal(entries[0].steps[0].resultsTruncated, true)
})

test('activity.log maps only the allowed fields and requires hosts/summary', async () => {
  const { api, client } = makeApi()
  client.responses.set('log_activity', { recorded: 'activity-id' })
  await assert.rejects(api.call('activity.log', { hosts: [], summary: 'x' }), /hosts must contain/)
  await assert.rejects(api.call('activity.log', { hosts: ['web'], summary: '' }), /summary is required/)
  const result = await api.call('activity.log', {
    hosts: ['web', 'web', 'db'], summary: 'Deploy', details: 'done', commands: ['systemctl restart app'], task: 'deploy',
  })
  assert.deepEqual(result, { recorded: 'activity-id' })
  assert.deepEqual(client.calls.at(-1).args, {
    hosts: ['web', 'db'], summary: 'Deploy', details: 'done', commands: ['systemctl restart app'], task: 'deploy',
  })
})

test('status uses the MCP integration and disconnect only closes our client', async () => {
  const mcp = {
    status: () => ({ serverName: 'tamio', managerAvailable: true, exists: true, registeredByPlugin: false, owner: 'configured', status: { state: 'connected', toolCount: 23 }, exposed: true }),
  }
  const { api, client } = makeApi({ mcp })
  const before = await api.call('status', {})
  assert.equal(before.mcp.owner, 'configured')
  const after = await api.call('disconnect', {})
  assert.equal(after.socket.connected, false)
})

test('McpIntegration leaves existing entries alone and registers only when absent', async () => {
  const config = normalizeConfig({})
  const paths = {
    appPath: '/Applications/Tamio.app',
    mcpCommand: '/Applications/Tamio.app/Contents/Resources/tamio-mcp',
    socketPath: '/tmp/tamio.sock',
  }
  const registered = []
  let list = []
  const manager = {
    list: () => list,
    register(name, entry) {
      registered.push({ name, entry })
      list = [{ name, configured: true, status: { state: 'connecting', attempt: 0 } }]
      return () => {
        list = []
      }
    },
    async restart(name) {
      this.restarted = name
    },
    async probe() {
      return { ok: true, durationMs: 12, serverInfo: { name: 'tamio', version: '0.3.3' }, toolNames: ['list_hosts'], truncated: false, closeConfirmed: true }
    },
  }
  const integration = new McpIntegration({ config, paths, fileExists: () => true })
  const detach = integration.attachManager(manager)
  assert.equal(registered.length, 1)
  assert.equal(registered[0].name, 'tamio')
  assert.equal(registered[0].entry.command, paths.mcpCommand)
  assert.equal(registered[0].entry.toolLoading, 'eager')
  assert.equal(registered[0].entry.toolCallTimeoutMs, 900_000)
  let status = integration.status()
  assert.equal(status.owner, 'plugin')
  assert.equal(status.exists, true)
  assert.equal(status.registeredByPlugin, true)
  await integration.restart()
  assert.equal(manager.restarted, 'tamio')
  const probe = await integration.test()
  assert.equal(probe.ok, true)
  assert.deepEqual(probe.toolNames, ['list_hosts'])
  detach()
  assert.equal(registered.length, 1)
  status = integration.status()
  assert.equal(status.owner, 'none')
  assert.equal(status.managerAvailable, false)

  list = [{ name: 'tamio', configured: true, status: { state: 'connected', toolCount: 23 } }]
  const existingIntegration = new McpIntegration({ config, paths, fileExists: () => true })
  const detachExisting = existingIntegration.attachManager(manager)
  assert.equal(registered.length, 1)
  status = existingIntegration.status()
  assert.equal(status.owner, 'configured')
  assert.equal(status.status.toolCount, 23)
  assert.equal(status.exposed, true)
  detachExisting()
  assert.equal(list.length, 1)
})

test('McpIntegration reports disabled registration and handles manager errors safely', async () => {
  const base = {
    appPath: '/Applications/Tamio.app',
    mcpCommand: '/Applications/Tamio.app/Contents/Resources/tamio-mcp',
    socketPath: '/tmp/tamio.sock',
  }
  const config = normalizeConfig({ exposeMcpTools: false })
  let listCalls = 0
  const manager = {
    list() {
      listCalls += 1
      return []
    },
    register() {
      throw new Error('should not register')
    },
  }
  const integration = new McpIntegration({ config, paths: base, fileExists: () => false })
  integration.attachManager(manager)
  const status = integration.status()
  assert.equal(status.exists, false)
  assert.match(status.message, /disabled/)
  // One read while binding and one in status().
  assert.equal(listCalls, 2)

  const broken = new McpIntegration({ config: normalizeConfig({}), paths: base, fileExists: () => true })
  broken.attachManager({
    list() { throw new Error('list failed') },
    register() { throw new Error('register failed') },
  })
  const brokenStatus = broken.status()
  assert.equal(brokenStatus.exists, false)
  assert.match(brokenStatus.message, /list failed/)
  await assert.rejects(broken.restart(), TamioError)
})

test('credentials are not forwarded in Tamio records or diagnostic messages', async () => {
  const { api, client } = makeApi()
  const record = { id: 'h1', name: 'demo', auth: 'password', password: 'SECRET', private_key: 'SECRET',
    privateKey: 'SECRET', passphrase: 'SECRET', publicKey: 'test-public-key', extra: { key: 'SECRET' } }
  for (const tool of ['list_hosts', 'list_identities']) client.responses.set(tool, [record])
  for (const tool of ['get_host', 'add_host', 'update_host', 'add_identity']) client.responses.set(tool, record)
  for (const [op, args] of [
    ['overview', {}], ['host.details', { host: 'h1' }],
    ['host.add', { address: 'test', password: 'SECRET' }],
    ['host.update', { host: 'h1', password: 'SECRET' }],
    ['identity.add', { name: 'test', private_key: 'PRIVATE KEY SECRET', passphrase: 'SECRET' }],
  ]) {
    const data = await api.call(op, args)
    assert.doesNotMatch(JSON.stringify(data), /SECRET/)
    if (op === 'identity.add') assert.equal(data.publicKey, record.publicKey)
  }
  client.responses.set('add_host', new TamioError('Refused password SECRET', 'TAMIO_DECLINED'))
  await assert.rejects(api.call('host.add', { address: 'test', password: 'SECRET' }),
    error => error.code === 'TAMIO_DECLINED' && !error.message.includes('SECRET'))
})

test('MCP ownership survives manager replacement and stale disposal', () => {
  const mcp = new McpIntegration({ config: normalizeConfig({ toolLoading: 'on-demand' }),
    paths: { mcpCommand: '/test' }, fileExists: () => true })
  let disposed = 0
  const manager = () => {
    let active = false
    return {
      list: () => [{ name: 'tamio', configured: active, status: active
        ? { state: 'connected', toolCount: 23, internal: 'hidden' }
        : { state: 'failed', reason: 'cleanup' } }],
      register() {
        active = true
        return () => { disposed++; active = false }
      },
    }
  }
  const old = mcp.attachManager(manager())
  assert.equal(mcp.status().owner, 'plugin')
  const current = mcp.attachManager(manager())
  old()
  assert.equal(disposed, 1)
  assert.equal(mcp.status().owner, 'plugin')
  assert.equal(mcp.status().toolLoading, 'on-demand')
  assert.deepEqual(mcp.status().status, { state: 'connected', toolCount: 23 })
  current()
  current()
  assert.equal(disposed, 2)
  assert.equal(mcp.status().exists, false)
})

test('MCP registration requires a successful inventory read and ignores removed servers', async () => {
  for (const list of [() => { throw new Error('unavailable') }, () => null]) {
    const mcp = new McpIntegration({ config: normalizeConfig({}), paths: {}, fileExists: () => true })
    let registers = 0
    mcp.attachManager({ list, register() { registers++ } })
    assert.equal(registers, 0)
    assert.equal(mcp.status().exists, false)
  }
  const mcp = new McpIntegration({ config: normalizeConfig({ exposeMcpTools: false }), paths: {} })
  mcp.attachManager({ list: () => [{ name: 'tamio', configured: false, status: { state: 'failed', reason: 'cleanup' } }] })
  assert.equal(mcp.status().exists, false)
  await assert.rejects(mcp.restart(), /No DSH MCP server/)
  await assert.rejects(mcp.test(), /No DSH MCP server/)
})
