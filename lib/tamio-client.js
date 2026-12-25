/**
 * Small JSON-RPC client for Tamio's per-user MCP socket.
 *
 * Tamio's helper relays stdio to the app, but the socket itself speaks
 * newline-delimited JSON-RPC 2.0. Talking to it directly keeps the management
 * panel usable without competing with DSH's MCP client for the same namespace.
 */
import { execFileSync, spawn } from 'node:child_process'
import fs from 'node:fs'
import { createConnection } from 'node:net'
import os from 'node:os'
import path from 'node:path'
import manifest from '../package.json' with { type: 'json' }

export const TAMIO_PROTOCOL_VERSION = '2025-06-18'
export const DEFAULT_APP_PATH = '/Applications/Tamio.app'
export const DEFAULT_TAMIO_BUNDLE_ID = 'sb.moe.tamio'

/** An error whose code and message are safe to return to the browser. */
export class TamioError extends Error {
  constructor(message, code = 'TAMIO_ERROR', details) {
    super(message)
    this.name = 'TamioError'
    this.code = code
    this.details = details
  }
}

/** Expand a leading tilde without rewriting the rest of a path. */
export function expandHome(value) {
  if (typeof value !== 'string' || value.length === 0) return value
  if (value === '~') return os.homedir()
  if (value.startsWith('~/')) return path.join(os.homedir(), value.slice(2))
  return value
}

function bundleIdentifierAt(appPath) {
  try {
    const info = path.join(appPath, 'Contents', 'Info')
    const value = execFileSync('/usr/bin/defaults', ['read', info, 'CFBundleIdentifier'], {
      encoding: 'utf8',
      timeout: 1500,
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
    return /^[A-Za-z0-9._-]+$/.test(value) ? value : null
  } catch {
    return null
  }
}

/** Resolve every path used by the integration from the plugin config. */
export function resolveTamioPaths(config = {}) {
  const requestedApp = typeof config.appPath === 'string' && config.appPath.trim()
    ? expandHome(config.appPath.trim())
    : DEFAULT_APP_PATH
  const appPath = path.resolve(requestedApp)
  const bundleId = process.env.TAMIO_BUNDLE_ID?.trim() || bundleIdentifierAt(appPath) || DEFAULT_TAMIO_BUNDLE_ID

  let socketPath = typeof config.socketPath === 'string' ? expandHome(config.socketPath.trim()) : ''
  if (!socketPath) socketPath = process.env.TAMIO_SOCKET?.trim() || ''
  if (!socketPath) {
    socketPath = path.join(os.homedir(), 'Library', 'Application Support', bundleId, 'agent.sock')
  }

  return {
    appPath,
    bundleId,
    socketPath: path.resolve(socketPath),
    mcpCommand: path.join(appPath, 'Contents', 'Resources', 'tamio-mcp'),
  }
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function asTamioError(error, fallbackMessage) {
  if (error instanceof TamioError) return error
  const message = error instanceof Error && error.message ? error.message : fallbackMessage
  return new TamioError(message, 'TAMIO_UNAVAILABLE')
}

/**
 * One persistent MCP session to Tamio. Requests are correlated by JSON-RPC id;
 * disconnects reject every pending request so the UI never waits forever.
 */
export class TamioClient {
  #socket = null
  #state = 'disconnected'
  #buffer = ''
  #nextId = 1
  #pending = new Map()
  #connectPromise = null
  #generation = 0
  #serverInfo = null
  #protocolVersion = null
  #toolNames = []
  #lastError = null

  constructor(options = {}) {
    const paths = resolveTamioPaths(options)
    this.appPath = paths.appPath
    this.socketPath = paths.socketPath
    this.mcpCommand = paths.mcpCommand
    this.bundleId = paths.bundleId
    this.clientName = options.clientName || 'dsh-tamio'
    this.clientVersion = options.clientVersion || manifest.version
    this.connectTimeoutMs = Number.isFinite(options.connectTimeoutMs) && options.connectTimeoutMs > 0
      ? options.connectTimeoutMs
      : 8000
    this.requestTimeoutMs = Number.isFinite(options.requestTimeoutMs) && options.requestTimeoutMs > 0
      ? options.requestTimeoutMs
      : 30000
    this.launchTimeoutMs = Number.isFinite(options.launchTimeoutMs) && options.launchTimeoutMs > 0
      ? options.launchTimeoutMs
      : 20000
  }

  get connected() {
    return this.#state === 'connected' && this.#socket !== null && !this.#socket.destroyed
  }

  get state() {
    return this.#state
  }

  get serverInfo() {
    return this.#serverInfo ? { ...this.#serverInfo } : null
  }

  get protocolVersion() {
    return this.#protocolVersion
  }

  get toolNames() {
    return [...this.#toolNames]
  }

  get lastError() {
    return this.#lastError
  }

  /** A status snapshot that does not connect, mutate or launch anything. */
  snapshot() {
    let socketExists = false
    try {
      socketExists = fs.existsSync(this.socketPath)
    } catch {
      socketExists = false
    }
    let installed = false
    try {
      installed = fs.existsSync(this.mcpCommand)
    } catch {
      installed = false
    }
    return {
      app: {
        installed,
        appPath: this.appPath,
        mcpCommand: this.mcpCommand,
        socketPath: this.socketPath,
        socketExists,
      },
      socket: {
        connected: this.connected,
        serverInfo: this.serverInfo,
        protocolVersion: this.#protocolVersion,
        toolCount: this.connected ? this.#toolNames.length : 0,
      },
    }
  }

  /** Connect to an already running Tamio. This never starts the application. */
  connect(options = {}) {
    if (this.connected) return Promise.resolve(this.snapshot())
    if (this.#connectPromise !== null) return this.#connectPromise

    const timeoutMs = Number.isFinite(options.timeoutMs) && options.timeoutMs > 0
      ? options.timeoutMs
      : this.connectTimeoutMs
    const attempt = this.#open(timeoutMs).finally(() => {
      if (this.#connectPromise === attempt) this.#connectPromise = null
    })
    this.#connectPromise = attempt
    return attempt
  }

  async #open(timeoutMs) {
    if (!fs.existsSync(this.socketPath)) {
      throw new TamioError(
        `Tamio's MCP socket was not found at ${this.socketPath}. Start Tamio and enable Settings › MCP › MCP server.`,
        'TAMIO_UNAVAILABLE',
      )
    }

    // A destroyed socket can still have a queued close event. Reject its
    // requests before replacing it, including approval waits with no timer.
    if (this.#socket) this.#discardSocket(this.#socket, 'The Tamio connection closed.')
    const socket = createConnection({ path: this.socketPath })
    this.#buffer = ''
    this.#lastError = null
    this.#state = 'connecting'
    this.#socket = socket
    socket.setEncoding('utf8')

    await new Promise((resolve, reject) => {
      let settled = false
      const timer = setTimeout(() => {
        if (settled) return
        settled = true
        socket.destroy()
        reject(new TamioError('Timed out connecting to Tamio.', 'TAMIO_TIMEOUT'))
      }, timeoutMs)
      timer.unref?.()

      const onError = (error) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        reject(this.#toConnectError(error))
      }
      const onConnect = () => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        socket.off('error', onError)
        resolve()
      }
      socket.once('close', () => onError(new TamioError('Disconnected from Tamio.', 'TAMIO_UNAVAILABLE')))
      socket.once('error', onError)
      socket.once('connect', onConnect)
    }).catch((error) => {
      if (this.#socket === socket) {
        this.#socket = null
        this.#state = 'disconnected'
        this.#lastError = error.message
      }
      socket.destroy()
      throw error
    })

    if (this.#socket !== socket || socket.destroyed) {
      throw new TamioError('Disconnected from Tamio.', 'TAMIO_UNAVAILABLE')
    }
    socket.on('data', chunk => this.#onData(socket, chunk))
    socket.on('error', (error) => {
      if (this.#socket === socket) this.#lastError = error instanceof Error ? error.message : String(error)
    })
    socket.on('close', () => this.#onClose(socket))

    try {
      const initialized = await this.#request('initialize', {
        protocolVersion: TAMIO_PROTOCOL_VERSION,
        capabilities: {},
        clientInfo: { name: this.clientName, version: this.clientVersion },
      }, timeoutMs)
      if (!initialized || typeof initialized !== 'object') {
        throw new TamioError('Tamio returned an invalid MCP initialize response.', 'TAMIO_ERROR')
      }
      if (this.#socket !== socket) throw new TamioError('Disconnected from Tamio.', 'TAMIO_UNAVAILABLE')
      this.#notify('notifications/initialized')
      const listed = await this.#request('tools/list', {}, timeoutMs)
      if (!listed || !Array.isArray(listed.tools)) {
        throw new TamioError('Tamio returned an invalid MCP tool list.', 'TAMIO_ERROR')
      }
      if (this.#socket !== socket) {
        throw new TamioError('The Tamio connection closed during setup.', 'TAMIO_UNAVAILABLE')
      }
      const info = initialized.serverInfo
      this.#serverInfo = info && typeof info === 'object'
        ? { name: typeof info.name === 'string' ? info.name : 'tamio', version: typeof info.version === 'string' ? info.version : '0' }
        : { name: 'tamio', version: '0' }
      this.#protocolVersion = typeof initialized.protocolVersion === 'string'
        ? initialized.protocolVersion
        : TAMIO_PROTOCOL_VERSION
      this.#toolNames = listed.tools
        .map(tool => tool && typeof tool.name === 'string' ? tool.name : null)
        .filter(Boolean)
      this.#state = 'connected'
      this.#lastError = null
      return this.snapshot()
    } catch (error) {
      const wrapped = error instanceof TamioError
        ? error
        : new TamioError(error instanceof Error ? error.message : 'Could not initialize the Tamio session.', 'TAMIO_ERROR')
      this.#discardSocket(socket, wrapped.message)
      throw wrapped
    }
  }

  #toConnectError(error) {
    const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : ''
    if (code === 'ENOENT' || code === 'ECONNREFUSED') {
      return new TamioError(
        'Tamio is not reachable. Open Tamio and enable Settings › MCP › MCP server.',
        'TAMIO_UNAVAILABLE',
      )
    }
    if (code === 'ETIMEDOUT') return new TamioError('Timed out connecting to Tamio.', 'TAMIO_TIMEOUT')
    return new TamioError(
      error instanceof Error ? error.message : 'Could not connect to Tamio.',
      'TAMIO_UNAVAILABLE',
    )
  }

  #discardSocket(socket, reason) {
    if (this.#socket === socket) {
      this.#socket = null
      this.#state = 'disconnected'
      this.#serverInfo = null
      this.#protocolVersion = null
      this.#toolNames = []
      this.#buffer = ''
      this.#lastError = reason || null
      this.#rejectPending(new TamioError(reason || 'The Tamio connection closed.', 'TAMIO_UNAVAILABLE'))
    }
    if (socket && !socket.destroyed) socket.destroy()
  }

  #rejectPending(error) {
    for (const pending of this.#pending.values()) {
      if (pending.timer) clearTimeout(pending.timer)
      pending.reject(error)
    }
    this.#pending.clear()
  }

  #onClose(socket) {
    if (this.#socket !== socket) return
    this.#discardSocket(socket, this.#lastError || 'The Tamio MCP connection closed.')
  }

  #onData(socket, chunk) {
    if (this.#socket !== socket) return
    // Previously buffered bytes contain no newline. Avoid rescanning the
    // entire accumulated response for every chunk of a long command output.
    let offset = this.#buffer.length
    this.#buffer += chunk
    if (this.#buffer.length > 32 * 1024 * 1024) {
      this.#discardSocket(socket, 'Tamio sent an unexpectedly large MCP message.')
      return
    }
    let newline
    while ((newline = this.#buffer.indexOf('\n', offset)) !== -1) {
      offset = 0
      const line = this.#buffer.slice(0, newline).trim()
      this.#buffer = this.#buffer.slice(newline + 1)
      if (!line) continue
      let message
      try {
        message = JSON.parse(line)
      } catch {
        this.#discardSocket(socket, 'Tamio sent a malformed JSON-RPC message.')
        return
      }
      this.#onMessage(message)
    }
  }

  #onMessage(message) {
    if (!message || typeof message !== 'object' || message.id === undefined || message.id === null) return
    // Server requests have their own id space. A ping may have the same
    // numeric id as a command that is still waiting for approval.
    if (typeof message.method === 'string') {
      const reply = message.method === 'ping'
        ? { result: {} }
        : { error: { code: -32601, message: 'Method not found' } }
      this.#socket.write(JSON.stringify({ jsonrpc: '2.0', id: message.id, ...reply }) + '\n')
      return
    }
    const pending = this.#pending.get(message.id)
    if (!pending) return
    this.#pending.delete(message.id)
    if (pending.timer) clearTimeout(pending.timer)
    if (message.error) {
      const text = message.error && typeof message.error.message === 'string'
        ? message.error.message
        : `Tamio MCP request "${pending.method}" failed.`
      pending.reject(new TamioError(text, 'TAMIO_ERROR'))
      return
    }
    pending.resolve(message.result)
  }

  #request(method, params, timeoutMs) {
    return new Promise((resolve, reject) => {
      const socket = this.#socket
      if (!socket || socket.destroyed || !socket.writable) {
        reject(new TamioError('Tamio is not connected.', 'TAMIO_UNAVAILABLE'))
        return
      }
      const id = this.#nextId++
      let timer = null
      if (Number.isFinite(timeoutMs) && timeoutMs > 0) {
        timer = setTimeout(() => {
          if (!this.#pending.has(id)) return
          this.#pending.delete(id)
          reject(new TamioError(
            `Tamio did not answer "${method}" within ${Math.max(1, Math.round(timeoutMs / 1000))} seconds.`,
            'TAMIO_TIMEOUT',
          ))
        }, timeoutMs)
        timer.unref?.()
      }
      const pending = { resolve, reject, timer, method }
      this.#pending.set(id, pending)
      try {
        socket.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`, (error) => {
          if (!error || this.#pending.get(id) !== pending) return
          if (timer) clearTimeout(timer)
          this.#pending.delete(id)
          reject(new TamioError('Could not write to Tamio.', 'TAMIO_UNAVAILABLE'))
        })
      } catch {
        if (timer) clearTimeout(timer)
        this.#pending.delete(id)
        reject(new TamioError('Could not write to Tamio.', 'TAMIO_UNAVAILABLE'))
      }
    })
  }

  #notify(method, params) {
    const socket = this.#socket
    if (!socket || socket.destroyed || !socket.writable) return
    try {
      socket.write(`${JSON.stringify({ jsonrpc: '2.0', method, ...(params === undefined ? {} : { params }) })}\n`)
    } catch {
      // A close/error event follows and clears the connection state.
    }
  }

  /** Call one Tamio MCP tool and parse its JSON text result. */
  async callTool(name, args = {}, options = {}) {
    if (typeof name !== 'string' || name.length === 0) {
      throw new TamioError('A Tamio tool name is required.', 'TAMIO_ERROR')
    }
    const generation = this.#generation
    if (!this.connected) await this.connect()
    this.#checkGeneration(generation)
    // timeoutMs: 0 means wait for Tamio (for a user approval or command run)
    // until it replies or the socket closes. Callers opt in explicitly.
    const timeoutMs = options.timeoutMs === 0
      ? 0
      : Number.isFinite(options.timeoutMs) && options.timeoutMs > 0
        ? options.timeoutMs
        : this.requestTimeoutMs
    const result = await this.#request('tools/call', { name, arguments: args }, timeoutMs)
    if (!result || typeof result !== 'object') {
      throw new TamioError('Tamio returned an invalid tool result.', 'TAMIO_ERROR')
    }
    const blocks = Array.isArray(result.content) ? result.content : []
    const text = blocks
      .filter(block => block && block.type === 'text' && typeof block.text === 'string')
      .map(block => block.text)
      .join('\n')
    if (result.isError === true) {
      const message = text.trim() || `Tamio's ${name} failed.`
      const code = /declined by the user|already declined/i.test(message) ? 'TAMIO_DECLINED' : 'TAMIO_ERROR'
      throw new TamioError(message, code)
    }
    if (result.structuredContent !== undefined) return result.structuredContent
    if (text === '') return null
    try {
      return JSON.parse(text)
    } catch {
      return text
    }
  }

  /**
   * Connect to the existing socket, or launch Tamio if requested and wait for
   * it to expose the socket. Used only by the explicit Connect UI action.
   */
  async ensureConnected(options = {}) {
    const generation = this.#generation
    if (this.connected) return this.snapshot()
    const launch = options.launch === true
    try {
      return await this.connect({ timeoutMs: options.timeoutMs })
    } catch (error) {
      this.#checkGeneration(generation)
      const firstError = asTamioError(error, 'Tamio is not reachable.')
      if (!launch || (firstError.code !== 'TAMIO_UNAVAILABLE' && firstError.code !== 'TAMIO_TIMEOUT')) {
        throw firstError
      }
      if (!fs.existsSync(this.mcpCommand)) {
        throw new TamioError(
          `Tamio was not found at ${this.appPath}. Install Tamio or set appPath in the dsh-tamio plugin config.`,
          'TAMIO_UNAVAILABLE',
        )
      }
      await this.#launchApp()
      const deadline = Date.now() + this.launchTimeoutMs
      let lastError = firstError
      while (Date.now() < deadline) {
        await delay(250)
        this.#checkGeneration(generation)
        try {
          return await this.connect({ timeoutMs: Math.max(500, Math.min(4000, deadline - Date.now())) })
        } catch (error) {
          lastError = asTamioError(error, 'Tamio is not reachable.')
          if (lastError.code !== 'TAMIO_UNAVAILABLE' && lastError.code !== 'TAMIO_TIMEOUT') throw lastError
        }
      }
      throw new TamioError(
        `Tamio was opened, but its MCP server did not become available within ${Math.round(this.launchTimeoutMs / 1000)} seconds. Open Tamio and enable Settings › MCP › MCP server.`,
        'TAMIO_TIMEOUT',
        { cause: lastError.message },
      )
    }
  }

  #checkGeneration(generation) {
    if (generation !== this.#generation) throw new TamioError('Disconnected from Tamio.', 'TAMIO_UNAVAILABLE')
  }

  #launchApp() {
    return new Promise((resolve, reject) => {
      let settled = false
      const finish = (error) => {
        if (settled) return
        settled = true
        if (error) reject(new TamioError('Could not open Tamio.', 'TAMIO_UNAVAILABLE'))
        else resolve()
      }
      let child
      try {
        child = spawn('/usr/bin/open', ['-g', '-a', this.appPath], {
          detached: true,
          stdio: 'ignore',
        })
      } catch {
        finish(new Error('spawn failed'))
        return
      }
      child.once('error', error => finish(error))
      child.once('spawn', () => {
        child.unref()
        finish()
      })
    })
  }

  /** Close only our socket session. Tamio keeps running. */
  disconnect() {
    this.#generation++
    this.#connectPromise = null
    this.#discardSocket(this.#socket, null)
    return this.snapshot()
  }
}
