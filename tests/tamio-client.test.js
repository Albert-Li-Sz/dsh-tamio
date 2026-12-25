import assert from 'node:assert/strict'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { TamioClient, TamioError, resolveTamioPaths } from '../lib/tamio-client.js'

async function startMockTamio(options = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-tamio-test-'))
  const socketPath = path.join(dir, 'agent.sock')
  const requests = []
  const sockets = new Set()
  const server = net.createServer((socket) => {
    sockets.add(socket)
    socket.setEncoding('utf8')
    let buffer = ''
    socket.on('close', () => sockets.delete(socket))
    socket.on('error', () => {})
    socket.on('data', (chunk) => {
      buffer += chunk
      let newline
      while ((newline = buffer.indexOf('\n')) !== -1) {
        const line = buffer.slice(0, newline).trim()
        buffer = buffer.slice(newline + 1)
        if (!line) continue
        const message = JSON.parse(line)
        requests.push(message)
        if (message.id === undefined) continue
        if (options.onMessage) {
          const handled = options.onMessage(message, socket)
          if (handled === 'handled') continue
        }
        if (message.method === 'initialize') {
          respond(socket, message.id, {
            protocolVersion: '2025-06-18',
            capabilities: { tools: {} },
            serverInfo: { name: 'tamio', version: '0.0-test' },
          })
        } else if (message.method === 'tools/list') {
          respond(socket, message.id, { tools: [{ name: 'list_hosts' }, { name: 'add_host' }] })
        } else if (message.method === 'tools/call') {
          if (options.onToolCall) {
            const custom = options.onToolCall(message, socket)
            if (custom === 'handled') continue
            respond(socket, message.id, custom)
          } else {
            respond(socket, message.id, {
              content: [{ type: 'text', text: JSON.stringify({ tool: message.params?.name }) }],
              isError: false,
            })
          }
        } else if (message.method === 'ping') {
          respond(socket, message.id, {})
        } else {
          socket.write(`${JSON.stringify({ jsonrpc: '2.0', id: message.id, error: { code: -32601, message: 'Method not found' } })}\n`)
        }
      }
    })
  })
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(socketPath, resolve)
  })
  return {
    socketPath,
    requests,
    async close() {
      for (const socket of sockets) socket.destroy()
      await new Promise(resolve => server.close(resolve))
      fs.rmSync(dir, { recursive: true, force: true })
    },
  }
}

function respond(socket, id, result) {
  socket.write(`${JSON.stringify({ jsonrpc: '2.0', id, result })}\n`)
}

test('resolveTamioPaths honors explicit socket paths and expands a tilde', () => {
  const paths = resolveTamioPaths({ appPath: '/Applications/Tamio.app', socketPath: '~/Library/tamio-test.sock' })
  assert.equal(paths.appPath, '/Applications/Tamio.app')
  assert.equal(paths.socketPath, path.join(os.homedir(), 'Library', 'tamio-test.sock'))
  assert.equal(paths.mcpCommand, '/Applications/Tamio.app/Contents/Resources/tamio-mcp')
})

test('connects, initializes, lists tools and parses a text JSON result', async () => {
  const server = await startMockTamio()
  const client = new TamioClient({ socketPath: server.socketPath, clientName: 'dsh-tamio-test' })
  try {
    const before = client.snapshot()
    assert.equal(before.socket.connected, false)
    assert.equal(before.app.socketExists, true)

    const snapshot = await client.connect()
    assert.equal(snapshot.socket.connected, true)
    assert.deepEqual(snapshot.socket.serverInfo, { name: 'tamio', version: '0.0-test' })
    assert.equal(snapshot.socket.protocolVersion, '2025-06-18')
    assert.equal(snapshot.socket.toolCount, 2)

    const init = server.requests.find(message => message.method === 'initialize')
    assert.equal(init.params.clientInfo.name, 'dsh-tamio-test')
    assert.ok(server.requests.some(message => message.method === 'notifications/initialized' && message.id === undefined))

    const result = await client.callTool('list_hosts', {})
    assert.deepEqual(result, { tool: 'list_hosts' })
  } finally {
    client.disconnect()
    await server.close()
  }
})

test('turns isError content into a declined or tool error', async () => {
  const server = await startMockTamio({
    onToolCall(message) {
      if (message.params.name === 'decline') {
        return { content: [{ type: 'text', text: 'declined by the user: Run on 1 server' }], isError: true }
      }
      return { content: [{ type: 'text', text: 'No server named nowhere.' }], isError: true }
    },
  })
  const client = new TamioClient({ socketPath: server.socketPath })
  try {
    await client.connect()
    await assert.rejects(
      client.callTool('decline', {}),
      error => error instanceof TamioError && error.code === 'TAMIO_DECLINED',
    )
    await assert.rejects(
      client.callTool('add_host', {}),
      error => error instanceof TamioError && error.code === 'TAMIO_ERROR' && /No server named/.test(error.message),
    )
  } finally {
    client.disconnect()
    await server.close()
  }
})

test('reports an unavailable socket without launching implicitly', async () => {
  const missing = path.join(os.tmpdir(), `dsh-tamio-missing-${process.pid}-${Date.now()}`, 'agent.sock')
  const client = new TamioClient({ socketPath: missing })
  await assert.rejects(client.connect(), error => error instanceof TamioError && error.code === 'TAMIO_UNAVAILABLE')
  assert.equal(client.connected, false)
})

test('a timed-out request rejects and later requests still work', async () => {
  const server = await startMockTamio({
    onToolCall(message, socket) {
      if (message.params.name === 'slow') return 'handled'
      respond(socket, message.id, {
        content: [{ type: 'text', text: JSON.stringify({ ok: true }) }],
        isError: false,
      })
      return 'handled'
    },
  })
  const client = new TamioClient({ socketPath: server.socketPath, requestTimeoutMs: 80 })
  try {
    await client.connect()
    await assert.rejects(
      client.callTool('slow', {}, { timeoutMs: 50 }),
      error => error instanceof TamioError && error.code === 'TAMIO_TIMEOUT',
    )
    const later = await client.callTool('fast', {})
    assert.deepEqual(later, { ok: true })
  } finally {
    client.disconnect()
    await server.close()
  }
})

test('timeoutMs: 0 waits for a delayed reply instead of using the default timeout', async () => {
  const server = await startMockTamio({
    onToolCall(message, socket) {
      setTimeout(() => {
        respond(socket, message.id, {
          content: [{ type: 'text', text: JSON.stringify({ waited: true }) }],
          isError: false,
        })
      }, 90)
      return 'handled'
    },
  })
  const client = new TamioClient({ socketPath: server.socketPath, requestTimeoutMs: 20 })
  try {
    await client.connect()
    const result = await client.callTool('approval_bound', {}, { timeoutMs: 0 })
    assert.deepEqual(result, { waited: true })
  } finally {
    client.disconnect()
    await server.close()
  }
})

test('disconnect rejects an in-flight request with TAMIO_UNAVAILABLE', async () => {
  const server = await startMockTamio({
    onToolCall() {
      return 'handled'
    },
  })
  const client = new TamioClient({ socketPath: server.socketPath })
  try {
    await client.connect()
    const pending = client.callTool('waiting', {}, { timeoutMs: 5000 })
    await new Promise(resolve => setTimeout(resolve, 20))
    client.disconnect()
    await assert.rejects(pending, error => error instanceof TamioError && error.code === 'TAMIO_UNAVAILABLE')
  } finally {
    client.disconnect()
    await server.close()
  }
})

test('server-side JSON-RPC errors reject with a readable message', async () => {
  const server = await startMockTamio({
    onMessage(message, socket) {
      if (message.method !== 'tools/call') return
      socket.write(`${JSON.stringify({ jsonrpc: '2.0', id: message.id, error: { code: -32000, message: 'Server exploded' } })}\n`)
      return 'handled'
    },
  })
  const client = new TamioClient({ socketPath: server.socketPath })
  try {
    await client.connect()
    await assert.rejects(client.callTool('anything', {}), /Server exploded/)
  } finally {
    client.disconnect()
    await server.close()
  }
})

test('disconnect during connection cancels setup and permits immediate reconnect', { timeout: 3000 }, async () => {
  const server = await startMockTamio()
  const client = new TamioClient({ socketPath: server.socketPath })
  try {
    const pending = client.connect()
    client.disconnect()
    const later = client.connect()
    await assert.rejects(pending, { code: 'TAMIO_UNAVAILABLE' })
    assert.equal((await later).socket.connected, true)
    assert.equal(server.requests.filter(req => req.method === 'initialize').length, 1)
  } finally {
    client.disconnect()
    await server.close()
  }
})

test('a server ping sharing an approval request id cannot resolve that request', { timeout: 3000 }, async () => {
  const server = await startMockTamio({
    onMessage(message, socket) {
      if (message.method === 'tools/call') {
        socket.write(JSON.stringify({ jsonrpc: '2.0', id: message.id, method: 'ping' }) + '\n')
        return 'handled'
      }
      if (message.result) {
        assert.deepEqual(message.result, {})
        respond(socket, message.id, { structuredContent: { approved: true } })
        return 'handled'
      }
    },
  })
  const client = new TamioClient({ socketPath: server.socketPath })
  try {
    assert.deepEqual(await client.callTool('approval_bound', {}, { timeoutMs: 1000 }), { approved: true })
  } finally {
    client.disconnect()
    await server.close()
  }
})

test('malformed messages terminate approval waits without replaying the call', { timeout: 3000 }, async () => {
  const server = await startMockTamio({
    onToolCall(message, socket) {
      socket.write('invalid-json\n')
      return 'handled'
    },
  })
  const client = new TamioClient({ socketPath: server.socketPath })
  try {
    await assert.rejects(client.callTool('approval_bound', {}, { timeoutMs: 0 }), /malformed/)
    assert.equal(client.connected, false)
    assert.equal(server.requests.filter(req => req.method === 'tools/call').length, 1)
  } finally {
    client.disconnect()
    await server.close()
  }
})
