// Optional smoke test with a real DSH CLI and an isolated Web profile.
import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { createInterface } from 'node:readline'
import { setTimeout as delay } from 'node:timers/promises'

const root = resolve(import.meta.dirname, '../..')
const bundle = process.env.TAMIO_TEST_BUNDLE ? resolve(process.env.TAMIO_TEST_BUNDLE) : root
const cli = process.env.DSH_BIN || 'dsh'
const home = mkdtempSync(join(tmpdir(), 'dsh-tamio-'))
const env = { ...process.env, DSH_HOME: home, HOME: home, TAMIO_SOCKET: join(home, 'test.sock') }
const children = []
const options = { cwd: home, env, timeout: 60000 }
const fixture = join(root, 'tests/integration/tamio.mjs')

async function start(command, args, pattern) {
  const child = spawn(command, args, { ...options, stdio: ['ignore', 'pipe', 'inherit'] })
  children.push(child)
  const lines = createInterface({ input: child.stdout })
  for await (const line of lines) {
    const match = line.match(pattern)
    if (match) return match[0]
  }
  throw new Error('Child exited before it was ready: ' + command)
}

try {
  console.log('DSH', execFileSync(cli, ['--version'], options).toString().trim())
  execFileSync(cli, ['web', '--dump-config'], options)
  const profile = join(home, 'profiles/web')
  const manifest = join(profile, 'package.json')
  const pkg = JSON.parse(readFileSync(manifest, 'utf8'))
  pkg.dependencies['dsh-tamio'] = 'file:' + bundle
  pkg.dsh.profile.bundles.push('dsh-tamio')
  writeFileSync(manifest, JSON.stringify(pkg))
  mkdirSync(join(profile, 'node_modules'), { recursive: true })
  symlinkSync(bundle, join(profile, 'node_modules/dsh-tamio'))
  const app = join(home, 'Fixture.app')
  const resources = join(app, 'Contents/Resources')
  mkdirSync(resources, { recursive: true })
  const helper = join(resources, 'tamio-mcp')
  copyFileSync(fixture, helper)
  chmodSync(helper, 0o755)
  writeFileSync(join(profile, 'cordis.patch.yml'), JSON.stringify([{ id: 'tamio', config: {
    appPath: app, socketPath: env.TAMIO_SOCKET, launchOnConnect: false, exposeMcpTools: true,
  } }]))
  await start(process.execPath, [fixture, '--socket', env.TAMIO_SOCKET], /ready/)
  const url = new URL(await start(cli, ['web', '--host', '127.0.0.1', '--port', '0', '--no-open'],
    /http:\/\/127\.0\.0\.1:\d+\/\?token=[^\s]+/))
  const endpoint = new URL('tamio/api', url)
  const anonymous = await fetch(endpoint, { method: 'POST', redirect: 'manual' })
  assert.equal(anonymous.status, 401)
  const login = await fetch(url, { redirect: 'manual' })
  const cookie = login.headers.getSetCookie().map(item => item.split(';')[0]).join('; ')
  assert.ok(cookie)
  async function call(op, args) {
    const response = await fetch(endpoint, { method: 'POST', headers: {
      cookie, origin: url.origin, 'content-type': 'application/json',
    }, body: JSON.stringify({ op, args }), signal: AbortSignal.timeout(25000) })
    assert.equal(response.status, 200)
    const json = await response.json()
    assert.equal(json.ok, true, json.error?.message)
    return json.data
  }
  async function checkMcp() {
    let mcp
    for (let i = 0; i < 100; i++) {
      mcp = (await call('status')).mcp
      if (mcp.exposed) break
      await delay(100)
    }
    assert.equal(mcp.owner, 'plugin', JSON.stringify(mcp))
    assert.equal(mcp.exposed, true, JSON.stringify(mcp))
    assert.equal(mcp.toolLoading, 'eager')
    assert.ok(mcp.status.toolCount > 0)
  }
  assert.equal((await call('overview')).hosts[0].name, 'Demo Web')
  await checkMcp()
  const probe = await call('mcp.test')
  assert.equal(probe.ok, true, probe.message)
  assert.equal(probe.serverInfo.name, 'tamio-fixture')
  await call('mcp.restart')
  await checkMcp()
  assert.equal((await call('disconnect')).socket.connected, false)
  assert.equal((await call('connect')).socket.connected, true)
  const settings = await call('settings.get')
  assert.equal(settings.editable, true)
  await call('settings.save', { revision: settings.revision, exposeMcpTools: false,
    toolLoading: 'on-demand', launchOnConnect: false })
  const updated = await call('settings.get')
  assert.equal(updated.exposeMcpTools, false)
  assert.equal(updated.toolLoading, 'on-demand')
  assert.notEqual(settings.revision, updated.revision)
  const status = await call('status')
  assert.equal(status.app.socketPath, env.TAMIO_SOCKET)
  assert.equal(status.mcp.exists, false)
  assert.equal((await call('overview')).hosts.length, 2)
  console.log('Passed owner authentication, overview, MCP registration, probe, restart, reconnect and settings reload')
} finally {
  for (const child of children.reverse()) {
    if (child.exitCode !== null || child.signalCode !== null) continue
    const closed = once(child, 'exit')
    child.kill()
    const timer = setTimeout(() => child.kill('SIGKILL'), 3000)
    await closed
    clearTimeout(timer)
  }
  rmSync(home, { recursive: true, force: true })
}
