/** Host-side Tamio operations: validation, MCP namespace handling and the panel API. */
import fs from 'node:fs'
import { DEFAULT_APP_PATH, TamioError } from './tamio-client.js'

const READ_TIMEOUT_MS = 30_000
// User-approval operations wait for Tamio's reply or for the socket to close.
// They are deliberately not cancelled locally while the approval is pending.
const MUTATION_TIMEOUT_MS = 0
const MAX_DETAIL_CHARS = 12_000
const MAX_STEP_DETAIL_CHARS = 3_000
const MAX_RESULT_TAIL_CHARS = 2_000
const MAX_ACTIVITY_RESULTS = 20
const MAX_ACTIVITY_STEPS = 25
const MAX_COMMAND_OUTPUT_CHARS = 50_000

/** A validation error with a message intended for the panel. */
export class BadRequestError extends Error {
  constructor(message) {
    super(message)
    this.name = 'BadRequestError'
    this.code = 'BAD_REQUEST'
  }
}

const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key)
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const bad = message => { throw new BadRequestError(message) }

function shortMessage(error, fallback = 'Tamio operation failed.') {
  if (error instanceof Error && typeof error.message === 'string' && error.message.trim()) {
    return error.message.trim().slice(0, 1000)
  }
  if (typeof error === 'string' && error.trim()) return error.trim().slice(0, 1000)
  return fallback
}

/** Coerce raw row config to the small, explicit configuration the plugin supports. */
export function normalizeConfig(raw) {
  const input = isRecord(raw) ? raw : {}
  const requestedName = typeof input.mcpServerName === 'string' ? input.mcpServerName.trim() : ''
  return {
    appPath: typeof input.appPath === 'string' && input.appPath.trim() ? input.appPath.trim() : DEFAULT_APP_PATH,
    socketPath: typeof input.socketPath === 'string' ? input.socketPath.trim() : '',
    mcpServerName: /^[A-Za-z0-9_-]{1,32}$/.test(requestedName) ? requestedName : 'tamio',
    exposeMcpTools: input.exposeMcpTools !== false,
    toolLoading: input.toolLoading === 'on-demand' ? 'on-demand' : 'eager',
    launchOnConnect: input.launchOnConnect !== false,
  }
}

function optionalString(args, key, options = {}) {
  if (!hasOwn(args, key) || args[key] === undefined || args[key] === null) return undefined
  if (typeof args[key] !== 'string') bad(`${key} must be a string.`)
  const value = options.trim === false ? args[key] : args[key].trim()
  const max = options.max ?? 4096
  if (value.length > max) bad(`${key} is too long (maximum ${max} characters).`)
  return value
}

function requiredString(args, key, options = {}) {
  const value = optionalString(args, key, options)
  if (value === undefined || value.length === 0) bad(`${key} is required.`)
  return value
}

function requiredText(args, key, max = 131_072) {
  const value = optionalString(args, key, { trim: false, max })
  if (value === undefined || value.trim().length === 0) bad(`${key} is required.`)
  return value
}

function optionalInteger(args, key, min, max) {
  if (!hasOwn(args, key) || args[key] === undefined || args[key] === null) return undefined
  const value = args[key]
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) {
    bad(`${key} must be an integer from ${min} to ${max}.`)
  }
  return value
}

function requiredInteger(args, key, min, max) {
  const value = optionalInteger(args, key, min, max)
  if (value === undefined) bad(`${key} is required.`)
  return value
}

function optionalBoolean(args, key, defaultValue) {
  if (!hasOwn(args, key) || args[key] === undefined || args[key] === null) return defaultValue
  if (typeof args[key] !== 'boolean') bad(`${key} must be a boolean.`)
  return args[key]
}

function optionalStringArray(args, key, options = {}) {
  if (!hasOwn(args, key) || args[key] === undefined || args[key] === null) return undefined
  const value = args[key]
  if (!Array.isArray(value)) bad(`${key} must be an array of strings.`)
  if (value.length > (options.maxItems ?? 500)) bad(`${key} has too many entries.`)
  const max = options.itemMax ?? 4096
  const output = []
  for (const item of value) {
    if (typeof item !== 'string') bad(`${key} must contain only strings.`)
    const trimmed = item.trim()
    if (trimmed.length > max) bad(`${key} contains an entry that is too long (maximum ${max} characters).`)
    if (trimmed.length > 0) output.push(trimmed)
  }
  return output
}

function requiredStringArray(args, key, options = {}) {
  const value = optionalStringArray(args, key, options)
  if (value === undefined || value.length === 0) bad(`${key} must contain at least one item.`)
  return value
}

function uniqueStrings(values) {
  return [...new Set(values)]
}

function clipText(value, max) {
  if (typeof value !== 'string') return { text: '', truncated: false }
  if (value.length <= max) return { text: value, truncated: false }
  return { text: value.slice(0, max), truncated: true }
}

function stringOrNull(value) {
  return typeof value === 'string' ? value : null
}

// Only documented public fields cross the browser boundary. In particular,
// never forward a raw credential-bearing tool result or its input diagnostics.
const HOST_FIELDS = ['id', 'name', 'address', 'port', 'username', 'group', 'tags', 'comment',
  'auth', 'identity', 'keyType', 'lastConnected', 'proxyCommand']
const IDENTITY_FIELDS = ['id', 'name', 'group', 'kind', 'keyType', 'publicKey', 'usedBy']

function publicFields(record, fields) {
  if (!isRecord(record)) return null
  const result = {}
  for (const field of fields) {
    const value = record[field]
    if (value === null || ['string', 'number', 'boolean'].includes(typeof value)) result[field] = value
    else if (Array.isArray(value)) result[field] = value.filter(item => typeof item === 'string')
  }
  return result
}

function sanitizeActivity(entries) {
  if (!Array.isArray(entries)) return []
  return entries.map((entry, index) => {
    const safe = isRecord(entry) ? entry : {}
    const summary = clipText(typeof safe.summary === 'string' ? safe.summary : '', 2_000)
    const outcome = clipText(typeof safe.outcome === 'string' ? safe.outcome : '', 1_000)
    const detail = clipText(typeof safe.detail === 'string' ? safe.detail : '', MAX_DETAIL_CHARS)
    const rawResults = Array.isArray(safe.results) ? safe.results : []
    const results = rawResults.slice(0, MAX_ACTIVITY_RESULTS).map(result => {
      const item = isRecord(result) ? result : {}
      const tail = clipText(typeof item.tail === 'string' ? item.tail : '', MAX_RESULT_TAIL_CHARS)
      return {
        host: typeof item.host === 'string' ? item.host : '',
        exitCode: Number.isInteger(item.exitCode) ? item.exitCode : null,
        tail: tail.text,
        tailTruncated: tail.truncated,
      }
    })
    const rawSteps = Array.isArray(safe.steps) ? safe.steps : []
    // Tamio appends steps chronologically and its task summary describes the
    // latest step, so keep the newest window rather than the oldest one.
    const stepsOffset = Math.max(0, rawSteps.length - MAX_ACTIVITY_STEPS)
    const steps = rawSteps.slice(-MAX_ACTIVITY_STEPS).map(step => {
      const item = isRecord(step) ? step : {}
      const stepSummary = clipText(typeof item.summary === 'string' ? item.summary : '', 2_000)
      const stepDetail = clipText(typeof item.detail === 'string' ? item.detail : '', MAX_STEP_DETAIL_CHARS)
      const stepOutcome = clipText(typeof item.outcome === 'string' ? item.outcome : '', 1_000)
      const rawStepResults = Array.isArray(item.results) ? item.results : []
      return {
        date: stringOrNull(item.date),
        tool: typeof item.tool === 'string' ? item.tool : '',
        summary: stepSummary.text,
        summaryTruncated: stepSummary.truncated,
        detail: stepDetail.text,
        detailTruncated: stepDetail.truncated,
        outcome: stepOutcome.text,
        outcomeTruncated: stepOutcome.truncated,
        results: rawStepResults.slice(0, MAX_ACTIVITY_RESULTS).map(result => {
          const r = isRecord(result) ? result : {}
          const tail = clipText(typeof r.tail === 'string' ? r.tail : '', MAX_RESULT_TAIL_CHARS)
          return {
            host: typeof r.host === 'string' ? r.host : '',
            exitCode: Number.isInteger(r.exitCode) ? r.exitCode : null,
            tail: tail.text,
            tailTruncated: tail.truncated,
          }
        }),
        resultsTruncated: rawStepResults.length > MAX_ACTIVITY_RESULTS,
      }
    })
    return {
      id: typeof safe.id === 'string' ? safe.id : `activity-${index}`,
      date: stringOrNull(safe.date),
      updated: stringOrNull(safe.updated),
      device: typeof safe.device === 'string' ? safe.device : '',
      client: typeof safe.client === 'string' ? safe.client : '',
      tool: typeof safe.tool === 'string' ? safe.tool : '',
      hosts: Array.isArray(safe.hosts) ? safe.hosts.filter(host => typeof host === 'string') : [],
      hostNames: Array.isArray(safe.hostNames) ? safe.hostNames.filter(host => typeof host === 'string') : [],
      summary: summary.text,
      summaryTruncated: summary.truncated,
      detail: detail.text,
      detailTruncated: detail.truncated,
      outcome: outcome.text,
      outcomeTruncated: outcome.truncated,
      task: stringOrNull(safe.task),
      results,
      resultsTruncated: rawResults.length > MAX_ACTIVITY_RESULTS,
      steps,
      stepsOffset,
      stepsTruncated: Array.isArray(safe.steps) && safe.steps.length > MAX_ACTIVITY_STEPS,
    }
  })
}

function sanitizeRunResults(value) {
  if (!Array.isArray(value)) return []
  return value.map(raw => {
    const result = isRecord(raw) ? raw : {}
    const output = clipText(typeof result.output === 'string' ? result.output : '', MAX_COMMAND_OUTPUT_CHARS)
    return {
      host: typeof result.host === 'string' ? result.host : '',
      hostID: typeof result.hostID === 'string' ? result.hostID : '',
      exitCode: Number.isInteger(result.exitCode) ? result.exitCode : null,
      output: output.text,
      truncated: result.truncated === true || output.truncated,
      error: typeof result.error === 'string' ? result.error : null,
      seconds: typeof result.seconds === 'number' && Number.isFinite(result.seconds) ? result.seconds : 0,
    }
  })
}

function emptyMcpStatus(config, message = 'DSH MCP manager is unavailable.') {
  return {
    serverName: config.mcpServerName,
    managerAvailable: false,
    exists: false,
    registeredByPlugin: false,
    owner: 'none',
    toolLoading: null,
    status: null,
    exposed: false,
    message,
  }
}

/**
 * Tracks the plugin's optional `tamio` MCP registration without ever editing
 * profile rows. Existing configured entries always win over plugin registration.
 */
export class McpIntegration {
  #manager = null
  #detach = null
  #registeredByPlugin = false
  #attachError = null

  constructor({ config, paths, fileExists }) {
    this.config = config
    this.paths = paths
    this.fileExists = typeof fileExists === 'function' ? fileExists : fs.existsSync
  }

  #findEntry(manager = this.#manager) {
    const list = manager.list()
    if (!Array.isArray(list)) throw new Error('Invalid DSH MCP server list.')
    // DSH sets configured for both profile rows and live plugin registrations.
    // A false value is a retained cleanup record, not a usable server.
    return list.find(entry => entry?.name === this.config.mcpServerName && entry.configured !== false) || null
  }

  /**
   * Bind to a live mcpManager. Returns the disposer that withdraws only our
   * registration when the plugin context unloads.
   */
  attachManager(manager) {
    this.#detach?.()
    this.#manager = manager
    this.#registeredByPlugin = false
    this.#attachError = null

    let existing = null
    try {
      existing = this.#findEntry(manager)
    } catch (error) {
      this.#attachError = shortMessage(error, 'Could not read the DSH MCP server list.')
    }

    let dispose = null
    if (!existing && !this.#attachError && this.config.exposeMcpTools) {
      if (!this.fileExists(this.paths.mcpCommand)) {
        this.#attachError = `Tamio's MCP helper was not found at ${this.paths.mcpCommand}.`
      } else {
        try {
          const registration = {
            transport: 'stdio',
            command: this.paths.mcpCommand,
            args: [],
            env: {},
            toolLoading: this.config.toolLoading,
            startupTimeoutMs: 30_000,
            toolCallTimeoutMs: 900_000,
          }
          const maybeDispose = manager.register(this.config.mcpServerName, registration)
          dispose = typeof maybeDispose === 'function' ? maybeDispose : null
          this.#registeredByPlugin = true
          this.#attachError = null
        } catch (error) {
          this.#attachError = shortMessage(error, 'Could not register the Tamio MCP server.')
        }
      }
    }

    const detach = () => {
      if (this.#detach !== detach) return
      this.#detach = null
      this.#manager = null
      this.#registeredByPlugin = false
      this.#attachError = null
      this.#disposeQuietly(dispose)
    }
    this.#detach = detach
    return detach
  }

  #disposeQuietly(dispose) {
    if (typeof dispose !== 'function') return
    try {
      dispose()
    } catch {
      // The manager already tore down the child; cleanup must not break disposal.
    }
  }

  status() {
    if (!this.#manager) return emptyMcpStatus(this.config)
    let entry
    try {
      entry = this.#findEntry()
    } catch (error) {
      return {
        ...emptyMcpStatus(this.config),
        managerAvailable: true,
        message: shortMessage(error, 'Could not read the DSH MCP server list.'),
      }
    }
    const registeredByPlugin = this.#registeredByPlugin && Boolean(entry)
    const owner = registeredByPlugin
      ? 'plugin'
      : entry
        ? entry.configured === true ? 'configured' : 'other'
        : 'none'
    const rawStatus = entry && isRecord(entry.status) ? entry.status : null
    const status = rawStatus ? publicFields(rawStatus, ['state', 'toolCount', 'attempt', 'maxAttempts',
      'connectedAt', 'nextRetryAtMs', 'lastError', 'reason']) : null
    let message = null
    if (!entry) {
      if (!this.config.exposeMcpTools) {
        message = 'MCP tool registration is disabled by exposeMcpTools.'
      } else if (this.#attachError) {
        message = this.#attachError
      } else if (!this.fileExists(this.paths.mcpCommand)) {
        message = `Tamio's MCP helper was not found at ${this.paths.mcpCommand}.`
      }
    }
    return {
      serverName: this.config.mcpServerName,
      managerAvailable: true,
      exists: Boolean(entry),
      registrationEnabled: this.config.exposeMcpTools,
      registeredByPlugin,
      owner,
      toolLoading: registeredByPlugin ? this.config.toolLoading : null,
      status,
      exposed: Boolean(status && status.state === 'connected'),
      message,
    }
  }

  async restart() {
    if (!this.#manager) {
      throw new TamioError('No DSH MCP manager is available to restart the connection.', 'MCP_ERROR')
    }
    let entry
    try {
      entry = this.#findEntry()
    } catch (error) {
      throw new TamioError(shortMessage(error, 'Could not read the DSH MCP server list.'), 'MCP_ERROR')
    }
    if (!entry) {
      throw new TamioError(`No DSH MCP server named "${this.config.mcpServerName}" is registered.`, 'MCP_ERROR')
    }
    try {
      await this.#manager.restart(this.config.mcpServerName)
    } catch (error) {
      throw new TamioError(shortMessage(error, 'Could not restart the Tamio MCP connection.'), 'MCP_ERROR')
    }
    return this.status()
  }

  async test() {
    if (!this.#manager) {
      throw new TamioError('No DSH MCP manager is available to test the connection.', 'MCP_ERROR')
    }
    let entry
    try {
      entry = this.#findEntry()
    } catch (error) {
      throw new TamioError(shortMessage(error, 'Could not read the DSH MCP server list.'), 'MCP_ERROR')
    }
    if (!entry) {
      throw new TamioError(`No DSH MCP server named "${this.config.mcpServerName}" is registered.`, 'MCP_ERROR')
    }
    let result
    try {
      result = await this.#manager.probe(this.config.mcpServerName, { timeoutMs: 20_000, maxToolNames: 64 })
    } catch (error) {
      throw new TamioError(shortMessage(error, 'The Tamio MCP probe failed.'), 'MCP_ERROR')
    }
    if (!isRecord(result)) {
      return { ok: false, stage: 'connect', message: 'The MCP probe returned no result.', durationMs: 0, closeConfirmed: false }
    }
    if (result.ok === true) {
      return {
        ok: true,
        durationMs: typeof result.durationMs === 'number' ? result.durationMs : 0,
        serverInfo: isRecord(result.serverInfo) ? result.serverInfo : null,
        toolNames: Array.isArray(result.toolNames) ? result.toolNames.filter(name => typeof name === 'string') : [],
        truncated: result.truncated === true,
        closeConfirmed: result.closeConfirmed === true,
        cleanupError: typeof result.cleanupError === 'string' ? result.cleanupError : null,
      }
    }
    return {
      ok: false,
      stage: typeof result.stage === 'string' ? result.stage : 'connect',
      message: typeof result.message === 'string' ? result.message : 'The MCP probe failed.',
      durationMs: typeof result.durationMs === 'number' ? result.durationMs : 0,
      closeConfirmed: result.closeConfirmed === true,
      cleanupError: typeof result.cleanupError === 'string' ? result.cleanupError : null,
    }
  }
}

function hostFields(args, update) {
  const fields = {}
  const address = optionalString(args, 'address', { max: 1024 })
  if (address !== undefined) {
    if (address.length === 0) bad('address cannot be empty.')
    fields.address = address
  } else if (!update) {
    bad('address is required.')
  }
  for (const [key, max] of [['name', 256], ['username', 256], ['group', 256], ['comment', 2000]]) {
    const value = optionalString(args, key, { max })
    if (value !== undefined) fields[key] = value
  }
  const port = optionalInteger(args, 'port', 1, 65535)
  if (port !== undefined) fields.port = port
  const tags = optionalStringArray(args, 'tags', { maxItems: 64, itemMax: 128 })
  if (tags !== undefined) fields.tags = uniqueStrings(tags)
  const proxy = optionalString(args, 'proxy_command', { max: 4096 })
  if (proxy !== undefined) fields.proxy_command = proxy
  const auth = optionalString(args, 'auth', { max: 16 })
  if (auth !== undefined) {
    if (auth !== 'none') bad('auth only accepts "none". Use identity or password for credentials.')
    fields.auth = 'none'
  }
  const identity = optionalString(args, 'identity', { max: 512 })
  if (identity !== undefined) {
    if (identity.length === 0) bad('identity cannot be empty.')
    fields.identity = identity
  }
  const password = optionalString(args, 'password', { trim: false, max: 32_768 })
  if (password !== undefined) {
    if (password.length === 0) bad('password cannot be empty when provided.')
    fields.password = password
  }
  if (fields.auth === 'none' && (fields.identity !== undefined || fields.password !== undefined)) {
    bad('auth "none" cannot be combined with an identity or password.')
  }
  if (fields.identity !== undefined && fields.password !== undefined) {
    bad('Provide either an identity or a password, not both.')
  }
  if (update && Object.keys(fields).length === 0) bad('Provide at least one field to change.')
  return fields
}

function snippetFields(args, update) {
  const fields = {}
  if (!update || hasOwn(args, 'name')) fields.name = requiredString(args, 'name', { max: 256 })
  if (!update || hasOwn(args, 'code')) fields.code = requiredText(args, 'code', 131_072)
  for (const [key, max] of [['group', 256], ['comment', 2000]]) {
    const value = optionalString(args, key, { max })
    if (value !== undefined) fields[key] = value
  }
  if (update && Object.keys(fields).length === 0) bad('Provide at least one field to change.')
  return fields
}

function targetSpec(value) {
  if (!isRecord(value)) bad('targets must be an object.')
  const targets = {}
  const all = optionalBoolean(value, 'all', false)
  if (all === true) targets.all = true
  const hosts = optionalStringArray(value, 'hosts', { maxItems: 500, itemMax: 512 })
  if (hosts !== undefined && hosts.length > 0) targets.hosts = uniqueStrings(hosts)
  const group = optionalString(value, 'group', { max: 256 })
  if (group !== undefined && group.length > 0) targets.group = group
  const tag = optionalString(value, 'tag', { max: 256 })
  if (tag !== undefined && tag.length > 0) targets.tag = tag
  if (targets.all !== true && !targets.hosts && !targets.group && !targets.tag) {
    bad('Choose at least one target server.')
  }
  return targets
}

/**
 * Build the panel API. All domain failures are thrown as TamioError or
 * BadRequestError and converted by the HTTP adapter without echoing inputs.
 */
export function createTamioApi({ config, client, mcp, settings }) {
  const read = (tool, args, timeoutMs = READ_TIMEOUT_MS) => client.callTool(tool, args, { timeoutMs })
  const mutate = (tool, args, timeoutMs = MUTATION_TIMEOUT_MS) => client.callTool(tool, args, { timeoutMs })
  const saveResource = async (tool, args, fields) => {
    try {
      return publicFields(await mutate(tool, args), fields)
    } catch (error) {
      if (!hasOwn(args, 'password') && !hasOwn(args, 'private_key') && !hasOwn(args, 'passphrase')) throw error
      const code = error instanceof TamioError ? error.code : 'TAMIO_ERROR'
      throw new TamioError('Tamio could not save the credentials. Check the request in Tamio.', code)
    }
  }
  const connectionStatus = () => ({
    ...client.snapshot(),
    launchOnConnect: config.launchOnConnect,
    mcp: mcp ? mcp.status() : emptyMcpStatus(config),
  })
  const handlers = new Map()
  const register = (name, handler) => handlers.set(name, handler)

  register('status', async () => connectionStatus())

  register('overview', async () => {
    const [hosts, identities, snippets, portForwards] = await Promise.all([
      read('list_hosts', {}),
      read('list_identities', {}),
      read('list_snippets', {}),
      read('list_port_forwards', {}),
    ])
    return {
      connection: connectionStatus(),
      hosts: Array.isArray(hosts) ? hosts.map(host => publicFields(host, HOST_FIELDS)).filter(Boolean) : [],
      identities: Array.isArray(identities) ? identities.map(item => publicFields(item, IDENTITY_FIELDS)).filter(Boolean) : [],
      snippets: Array.isArray(snippets) ? snippets : [],
      portForwards: Array.isArray(portForwards) ? portForwards : [],
    }
  })

  register('activity.list', async args => {
    const limit = optionalInteger(args, 'limit', 1, 100) ?? 25
    const host = optionalString(args, 'host', { max: 512 })
    const payload = { limit }
    if (host) payload.host = host
    const entries = await read('get_activity', payload)
    return sanitizeActivity(entries)
  })

  register('host.details', async args => {
    const host = requiredString(args, 'host', { max: 512 })
    const result = await read('get_host', { host }, 45_000)
    return isRecord(result) ? { ...publicFields(result, HOST_FIELDS), status: result.status ?? null } : null
  })

  register('sshConfig', async args => {
    const hosts = optionalStringArray(args, 'hosts', { maxItems: 500, itemMax: 512 })
    const payload = {}
    if (hosts !== undefined) payload.hosts = uniqueStrings(hosts)
    const raw = await read('export_ssh_config', payload)
    return { text: typeof raw === 'string' ? raw : raw == null ? '' : String(raw) }
  })

  register('connect', async () => {
    await client.ensureConnected({ launch: config.launchOnConnect })
    return connectionStatus()
  })

  register('disconnect', async () => {
    client.disconnect()
    return connectionStatus()
  })

  register('mcp.restart', async () => {
    if (!mcp) throw new TamioError('DSH MCP manager is unavailable.', 'MCP_ERROR')
    await mcp.restart()
    return connectionStatus()
  })

  register('mcp.test', async () => {
    if (!mcp) throw new TamioError('DSH MCP manager is unavailable.', 'MCP_ERROR')
    return mcp.test()
  })

  register('host.add', async args => {
    const fields = hostFields(args, false)
    return saveResource('add_host', fields, HOST_FIELDS)
  })

  register('host.update', async args => {
    const host = requiredString(args, 'host', { max: 512 })
    const fields = hostFields(args, true)
    return saveResource('update_host', { host, ...fields }, HOST_FIELDS)
  })

  register('host.remove', async args => {
    const host = requiredString(args, 'host', { max: 512 })
    return mutate('remove_host', { host })
  })

  register('identity.add', async args => {
    const name = requiredString(args, 'name', { max: 256 })
    const group = optionalString(args, 'group', { max: 256 })
    const generate = optionalBoolean(args, 'generate', false)
    if (generate) {
      const payload = { name, generate: true }
      if (group !== undefined) payload.group = group
      return saveResource('add_identity', payload, IDENTITY_FIELDS)
    }
    const privateKey = requiredText(args, 'private_key', 196_608)
    if (!privateKey.includes('PRIVATE KEY')) {
      bad('private_key must be a PEM private key beginning with -----BEGIN … PRIVATE KEY-----.')
    }
    const payload = { name, generate: false, private_key: privateKey }
    if (group !== undefined) payload.group = group
    const publicKey = optionalString(args, 'public_key', { trim: false, max: 65_536 })
    if (publicKey !== undefined && publicKey.length > 0) payload.public_key = publicKey
    const passphrase = optionalString(args, 'passphrase', { trim: false, max: 4096 })
    if (passphrase !== undefined) payload.passphrase = passphrase
    return saveResource('add_identity', payload, IDENTITY_FIELDS)
  })

  register('identity.remove', async args => {
    const identity = requiredString(args, 'identity', { max: 512 })
    return mutate('remove_identity', { identity })
  })

  register('snippet.add', async args => {
    return mutate('add_snippet', snippetFields(args, false))
  })

  register('snippet.update', async args => {
    const snippet = requiredString(args, 'snippet', { max: 512 })
    return mutate('update_snippet', { snippet, ...snippetFields(args, true) })
  })

  register('snippet.remove', async args => {
    const snippet = requiredString(args, 'snippet', { max: 512 })
    return mutate('remove_snippet', { snippet })
  })

  register('forward.add', async args => {
    const host = requiredString(args, 'host', { max: 512 })
    const directionInput = optionalString(args, 'direction', { max: 16 })
    const direction = directionInput === undefined ? 'local' : directionInput
    if (direction !== 'local' && direction !== 'remote') bad('direction must be "local" or "remote".')
    const bindPort = requiredInteger(args, 'bind_port', 1, 65535)
    const targetPort = requiredInteger(args, 'target_port', 1, 65535)
    const targetHost = requiredString(args, 'target_host', { max: 512 })
    const start = optionalBoolean(args, 'start', undefined)
    const payload = { host, direction, bind_port: bindPort, target_host: targetHost, target_port: targetPort }
    if (start !== undefined) payload.start = start
    return mutate('add_port_forward', payload)
  })

  for (const [op, tool] of [['forward.start', 'start_port_forward'], ['forward.stop', 'stop_port_forward'], ['forward.remove', 'remove_port_forward']]) {
    register(op, async args => {
      const forward = requiredString(args, 'forward', { max: 256 })
      return mutate(tool, { forward })
    })
  }

  register('activity.log', async args => {
    const hosts = uniqueStrings(requiredStringArray(args, 'hosts', { maxItems: 200, itemMax: 512 }))
    const summary = requiredString(args, 'summary', { max: 2000 })
    const details = optionalString(args, 'details', { trim: false, max: 100_000 })
    const commands = optionalStringArray(args, 'commands', { maxItems: 200, itemMax: 20_000 })
    const task = optionalString(args, 'task', { max: 256 })
    const payload = { hosts, summary }
    if (details !== undefined) payload.details = details
    if (commands !== undefined && commands.length > 0) payload.commands = commands
    if (task !== undefined && task.length > 0) payload.task = task
    const result = await mutate('log_activity', payload)
    return { recorded: isRecord(result) && typeof result.recorded === 'string' ? result.recorded : null }
  })

  register('command.run', async args => {
    const targets = targetSpec(args.targets)
    const command = requiredText(args, 'command', 131_072)
    const sudo = optionalBoolean(args, 'sudo', undefined)
    const timeout = optionalInteger(args, 'timeout', 1, 3600)
    const concurrency = optionalInteger(args, 'concurrency', 1, 32)
    const task = optionalString(args, 'task', { max: 256 })
    const payload = { targets, command }
    if (sudo !== undefined) payload.sudo = sudo
    if (timeout !== undefined) payload.timeout = timeout
    if (concurrency !== undefined) payload.concurrency = concurrency
    if (task !== undefined && task.length > 0) payload.task = task
    // Leave room for the approval wait, the per-server run and result transport.
    const results = await mutate('run_command', payload)
    return sanitizeRunResults(results)
  })

  register('command.runSnippet', async args => {
    const targets = targetSpec(args.targets)
    const snippet = requiredString(args, 'snippet', { max: 512 })
    const sudo = optionalBoolean(args, 'sudo', undefined)
    const timeout = optionalInteger(args, 'timeout', 1, 3600)
    const task = optionalString(args, 'task', { max: 256 })
    const payload = { targets, snippet }
    if (sudo !== undefined) payload.sudo = sudo
    if (timeout !== undefined) payload.timeout = timeout
    if (task !== undefined && task.length > 0) payload.task = task
    const results = await mutate('run_snippet', payload)
    return sanitizeRunResults(results)
  })

  if (settings) {
    register('settings.get', () => settings.get())
    register('settings.save', args => settings.save(args))
  }

  // Config edits remount the plugin. Do not interrupt active commands or
  // approval prompts, and refuse new work until DSH finishes applying edits.
  let active = 0
  let saving = false
  async function call(op, rawArgs) {
    if (typeof op !== 'string' || !handlers.has(op)) throw new BadRequestError('Unknown operation.')
    const args = rawArgs === undefined || rawArgs === null ? {} : rawArgs
    if (!isRecord(args)) throw new BadRequestError('Operation arguments must be a JSON object.')
    if (op === 'status' || op === 'settings.get') return handlers.get(op)(args)
    const edit = op === 'settings.save'
    if (saving || (edit && active)) throw new TamioError('Tamio is busy. Try again later.', 'TAMIO_BUSY')
    if (edit) saving = true
    active++
    try {
      return await handlers.get(op)(args)
    } finally {
      active--
      if (edit) saving = false
    }
  }

  return { call, connectionStatus }
}
