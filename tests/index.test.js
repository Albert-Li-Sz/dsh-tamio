import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { apply, inject, name } from '../index.js'

test('index exports the Host plugin contract and registers exactly one owned API route', () => {
  assert.equal(name, 'dsh-tamio')
  assert.deepEqual(inject, ['webServer'])
  let registered = null
  let unregistered = 0
  let registeredMcp = null
  let unregisteredMcp = 0
  const cleanups = []
  const manager = {
    list: () => [],
    register(serverName, entry) {
      registeredMcp = { serverName, entry }
      return () => { unregisteredMcp += 1 }
    },
  }
  const ctx = {
    webServer: {
      register(route) {
        registered = route
        return () => { unregistered += 1 }
      },
    },
    effect(callback) {
      const dispose = callback()
      if (typeof dispose === 'function') cleanups.push(dispose)
      return dispose
    },
    inject(services, callback) {
      if (services[0] === 'configEditor') return
      assert.deepEqual(services, ['mcpManager'])
      callback({
        mcpManager: manager,
        effect(callback) {
          const dispose = callback()
          if (typeof dispose === 'function') cleanups.push(dispose)
          return dispose
        },
      })
    },
  }
  apply(ctx, { appPath: '/definitely/missing/Tamio.app', socketPath: path.join(os.tmpdir(), 'dsh-tamio-missing.sock') })
  assert.equal(registered.kind, 'exact')
  assert.equal(registered.path, '/tamio/api')
  assert.equal(registered.auth, 'required')
  assert.equal(typeof registered.handler, 'function')
  assert.equal(unregistered, 0)
  assert.equal(unregisteredMcp, 0)
  // The configured app does not exist, so no MCP server may be registered.
  assert.equal(registeredMcp, null)
  for (const cleanup of cleanups.reverse()) cleanup()
  assert.equal(unregistered, 1)
  assert.equal(unregisteredMcp, 0)
})

test('index may be imported without touching a real profile or socket', () => {
  assert.equal(typeof apply, 'function')
  assert.equal(fs.existsSync('/tamio/api'), false)
})
