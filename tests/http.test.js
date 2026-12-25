import assert from 'node:assert/strict'
import http from 'node:http'
import test from 'node:test'
import { BadRequestError, McpIntegration, createTamioApi, normalizeConfig } from '../lib/api.js'
import { createPluginHandler } from '../lib/http.js'
import { TamioError } from '../lib/tamio-client.js'

async function listen(handler) {
  const server = http.createServer((req, res) => handler(req, res, { principal: { kind: 'owner' } }))
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  return {
    url: `http://127.0.0.1:${address.port}/tamio/api`,
    close: () => new Promise(resolve => server.close(resolve)),
  }
}

async function post(url, body, headers = {}) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
  return { status: response.status, body: await response.json() }
}

function makeHandler(api, options = {}) {
  return createPluginHandler(api, {
    logUnexpected() {},
    ...options,
  })
}

test('serves JSON success and domain failures without leaking the status field', async () => {
  const api = {
    async call(op) {
      if (op === 'ok') return { hello: 'world' }
      if (op === 'bad') throw new BadRequestError('invalid value')
      if (op === 'declined') throw new TamioError('declined by the user', 'TAMIO_DECLINED')
      throw new Error('unexpected detail with secret')
    },
  }
  const remote = await listen(makeHandler(api))
  try {
    const ok = await post(remote.url, { op: 'ok', args: {} })
    assert.equal(ok.status, 200)
    assert.deepEqual(ok.body, { ok: true, data: { hello: 'world' } })

    const bad = await post(remote.url, { op: 'bad', args: {} })
    assert.equal(bad.status, 200)
    assert.deepEqual(bad.body, { ok: false, error: { code: 'BAD_REQUEST', message: 'invalid value' } })
    assert.equal('status' in bad.body, false)

    const declined = await post(remote.url, { op: 'declined', args: {} })
    assert.deepEqual(declined.body, { ok: false, error: { code: 'TAMIO_DECLINED', message: 'declined by the user' } })

    const internal = await post(remote.url, { op: 'boom', args: {} })
    assert.deepEqual(internal.body, {
      ok: false,
      error: { code: 'INTERNAL', message: 'The Tamio plugin hit an unexpected error.' },
    })
    assert.equal(JSON.stringify(internal.body).includes('secret'), false)
  } finally {
    await remote.close()
  }
})

test('rejects wrong methods, media types, malformed bodies and oversize bodies', async () => {
  const api = { async call() { return null } }
  const remote = await listen(makeHandler(api, { maxBodyBytes: 64 }))
  try {
    const get = await fetch(remote.url)
    assert.equal(get.status, 405)
    assert.equal(get.headers.get('allow'), 'POST')
    assert.equal((await get.json()).error.code, 'METHOD_NOT_ALLOWED')

    const form = await fetch(remote.url, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: 'op=status',
    })
    assert.equal(form.status, 415)
    assert.equal((await form.json()).error.code, 'UNSUPPORTED_MEDIA_TYPE')

    const invalidUtf8 = await fetch(remote.url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: Buffer.from('{"op":"\xff"}', 'latin1'),
    })
    assert.match((await invalidUtf8.json()).error.message, /UTF-8/)

    const malformed = await post(remote.url, '{not json')
    assert.equal(malformed.status, 200)
    assert.equal(malformed.body.error.code, 'BAD_REQUEST')

    const noOp = await post(remote.url, { args: {} })
    assert.equal(noOp.body.error.code, 'BAD_REQUEST')
    const arrayBody = await post(remote.url, [])
    assert.equal(arrayBody.body.error.code, 'BAD_REQUEST')

    const tooLarge = await post(remote.url, { op: 'status', args: { padding: 'x'.repeat(100) } })
    assert.equal(tooLarge.status, 413)
    assert.equal(tooLarge.body.error.code, 'BAD_REQUEST')
  } finally {
    await remote.close()
  }
})

test('requires an explicit owner peer', async () => {
  const api = { async call() { return { ok: true } } }
  let peer
  const server = http.createServer((req, res) => {
    makeHandler(api)(req, res, peer)
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  const url = `http://127.0.0.1:${address.port}/tamio/api`
  try {
    for (peer of [undefined, null, {}, { principal: { kind: 'visitor' } },
      { principal: { kind: 'owner' }, signal: AbortSignal.abort() }]) {
      const denied = await post(url, { op: 'status' })
      assert.equal(denied.status, 403)
      assert.equal(denied.body.error.code, 'FORBIDDEN')
    }

    peer = { principal: { kind: 'owner' } }
    const allowed = await post(url, { op: 'status' })
    assert.equal(allowed.status, 200)
    assert.equal(allowed.body.ok, true)
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
})

test('the full API handler works through a real HTTP socket', async () => {
  const fakeClient = {
    snapshot: () => ({
      app: { installed: true, appPath: '/Applications/Tamio.app', mcpCommand: '/x/tamio-mcp', socketPath: '/tmp/tamio.sock', socketExists: true },
      socket: { connected: true, serverInfo: { name: 'tamio', version: '0.3.3' }, protocolVersion: '2025-06-18', toolCount: 23 },
    }),
    async callTool(name, args) {
      if (name === 'list_hosts') return [{ id: 'h1', name: 'web', address: '10.0.0.1' }]
      if (name === 'list_identities' || name === 'list_snippets' || name === 'list_port_forwards') return []
      throw new Error(`unexpected tool ${name} ${JSON.stringify(args)}`)
    },
  }
  const config = normalizeConfig({})
  const api = createTamioApi({
    config,
    client: fakeClient,
    mcp: { status: () => ({ serverName: 'tamio', managerAvailable: false }) },
  })
  const remote = await listen(makeHandler(api))
  try {
    const response = await post(remote.url, { op: 'overview', args: {} })
    assert.equal(response.status, 200)
    assert.equal(response.body.ok, true)
    assert.equal(response.body.data.hosts[0].name, 'web')
    assert.equal(response.body.data.connection.socket.connected, true)
    const bad = await post(remote.url, { op: 'host.add', args: {} })
    assert.equal(bad.body.ok, false)
    assert.equal(bad.body.error.code, 'BAD_REQUEST')
  } finally {
    await remote.close()
  }
})

test('nested credentials are stripped even when an upstream response adds new metadata', async () => {
  const remote = await listen(makeHandler({ async call() {
    return { status: { endpoint: { password: 'secret', privateKey: 'secret', passphrase: 'secret',
      publicKey: 'public', auth: 'password' } } }
  } }))
  try {
    const { body } = await post(remote.url, { op: 'host.details' })
    assert.deepEqual(body.data.status.endpoint, { publicKey: 'public', auth: 'password' })
  } finally {
    await remote.close()
  }
})
