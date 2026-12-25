// Host API access and small defensive formatting helpers shared by every view.
// The browser only ever calls POST /tamio/api with {op, args}; the Host owns
// validation, credentials and approval. Nothing here logs request bodies.

class ApiError extends Error {
  constructor(code, message, status) {
    super(message || code || 'API_ERROR')
    this.name = 'ApiError'
    this.code = code || 'API_ERROR'
    this.status = typeof status === 'number' ? status : 0
  }
}

async function callApi(op, args) {
  let response
  try {
    response = await fetch('tamio/api', {
      mode: 'same-origin',
      redirect: 'error',
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ op: op, args: args && typeof args === 'object' ? args : {} }),
    })
  } catch (error) {
    throw new ApiError('NETWORK', '', 0)
  }
  let payload = null
  try {
    payload = await response.json()
  } catch (error) {
    throw new ApiError('HTTP_' + response.status, '', response.status)
  }
  // Domain failures (and request-level 403/405/415/413 answers) carry a JSON
  // error body, so the JSON is inspected before the HTTP status is considered.
  if (payload && typeof payload === 'object') {
    if (payload.error && typeof payload.error === 'object') {
      const code = asText(payload.error.code) || ('HTTP_' + response.status)
      throw new ApiError(code, asText(payload.error.message), response.status)
    }
    if (response.ok && payload.ok === true) return payload.data
  }
  throw new ApiError('HTTP_' + response.status, '', response.status)
}

function errorMessage(error, t) {
  const code = error && typeof error.code === 'string' ? error.code : ''
  const detail = error && typeof error.message === 'string' ? error.message.trim() : ''
  if (error && error.status === 401) return t('errSignIn')
  if (code === 'FORBIDDEN' || (error && error.status === 403)) return t('errOwner')
  if (error && error.status === 413) return t('errTooLarge')
  if (code === 'TAMIO_UNAVAILABLE') return t('errUnavailable')
  if (code === 'TAMIO_DECLINED') return t('errDeclined')
  if (code === 'TAMIO_TIMEOUT') return t('errTimeout')
  if (code === 'TAMIO_ERROR') return detail || t('errTamio')
  if (code === 'TAMIO_BUSY') return t('settingsBusy')
  if (code === 'SETTINGS_CHANGED') return t('settingsChanged')
  if (code === 'SETTINGS_ERROR') return t('settingsError')
  if (code === 'NETWORK') return t('errNetwork')
  if (code === 'BAD_REQUEST') return detail || t('errHttp')
  if (code.indexOf('HTTP_') === 0) return detail ? t('errHttp') + ' (' + detail + ')' : t('errHttp')
  return detail || t('errorGeneric')
}

function asArray(value) {
  return Array.isArray(value) ? value : []
}

function asText(value) {
  if (typeof value === 'string') return value
  if (typeof value === 'number' && isFinite(value)) return String(value)
  return ''
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function finiteNumber(value) {
  return typeof value === 'number' && isFinite(value) ? value : null
}

function uniqueStrings(values) {
  const out = []
  const seen = new Set()
  for (const value of values) {
    const text = asText(value)
    if (text && !seen.has(text)) {
      seen.add(text)
      out.push(text)
    }
  }
  return out
}

function parseTags(value) {
  return uniqueStrings(String(value === null || value === undefined ? '' : value).split(',').map(part => part.trim()))
}

function splitCommandLines(value) {
  return String(value === null || value === undefined ? '' : value)
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean)
}

// Strict non-negative integer field parser; returns null for anything else.
function parseIntegerField(value) {
  const text = String(value === null || value === undefined ? '' : value).trim()
  if (!/^\d+$/.test(text)) return null
  const number = Number(text)
  return Number.isSafeInteger(number) ? number : null
}

function clampPercent(value) {
  const number = finiteNumber(value)
  if (number === null) return null
  return Math.max(0, Math.min(100, number))
}

function formatPercent(value) {
  const clamped = clampPercent(value)
  if (clamped === null) return ''
  return String(Math.round(clamped * 10) / 10)
}

function formatBytes(value) {
  const number = finiteNumber(value)
  if (number === null || number < 0) return ''
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
  let size = number
  let index = 0
  while (size >= 1024 && index < units.length - 1) {
    size = size / 1024
    index += 1
  }
  const rounded = index === 0 ? Math.round(size) : size >= 100 ? Math.round(size) : Math.round(size * 10) / 10
  return String(rounded) + ' ' + units[index]
}

function formatRate(value) {
  const bytes = formatBytes(value)
  return bytes ? bytes + '/s' : ''
}

function formatDate(value) {
  if (value === null || value === undefined || value === '') return ''
  const date = new Date(value)
  if (isNaN(date.getTime())) return typeof value === 'string' ? value : ''
  try {
    return date.toLocaleString()
  } catch (error) {
    return date.toISOString()
  }
}

function dateMs(value) {
  if (value === null || value === undefined || value === '') return 0
  const date = new Date(value)
  const ms = date.getTime()
  return isNaN(ms) ? 0 : ms
}

function formatUptime(seconds, t) {
  const number = finiteNumber(seconds)
  if (number === null || number < 0) return ''
  const total = Math.floor(number)
  const days = Math.floor(total / 86400)
  const hours = Math.floor((total % 86400) / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const secs = total % 60
  if (days > 0) return t('uptimeDhm', { d: String(days), h: String(hours), m: String(minutes) })
  if (hours > 0) return t('uptimeHm', { h: String(hours), m: String(minutes) })
  if (minutes > 0) return t('uptimeMs', { m: String(minutes), s: String(secs) })
  return t('uptimeS', { s: String(secs) })
}

function formatSeconds(value, t) {
  const number = finiteNumber(value)
  if (number === null || number < 0) return ''
  const rounded = Math.round(number * 10) / 10
  return t('secondsValue', { value: String(rounded) })
}

function truncateText(value, max) {
  const text = asText(value)
  if (text.length <= max) return text
  return text.slice(0, max) + '…'
}

// ---- Domain references: every request sends an id (or the documented fallback). ----

function hostRef(host) {
  if (!isObject(host)) return ''
  return asText(host.id) || asText(host.name) || asText(host.address)
}

function hostLabel(host, t) {
  if (!isObject(host)) return t('unnamed')
  return asText(host.name) || asText(host.address) || asText(host.id) || t('unnamed')
}

function hostPort(host) {
  const number = isObject(host) ? Number(host.port) : NaN
  return isFinite(number) && number > 0 ? Math.floor(number) : 22
}

function formatEndpoint(address, port) {
  const host = address || '—'
  const shown = host.indexOf(':') >= 0 && host.charAt(0) !== '[' ? '[' + host + ']' : host
  return shown + ':' + port
}

function hostEndpoint(host) {
  if (!isObject(host)) return '—'
  return formatEndpoint(asText(host.address), hostPort(host))
}

function identityRef(identity) {
  if (!isObject(identity)) return ''
  return asText(identity.id) || asText(identity.name)
}

function identityLabel(identity, t) {
  if (!isObject(identity)) return t('unnamed')
  return asText(identity.name) || asText(identity.id) || t('unnamed')
}

function identityKindLabel(kind, t) {
  switch (asText(kind)) {
    case 'key': return t('identityKind_key')
    case 'agent': return t('identityKind_agent')
    case 'password': return t('identityKind_password')
    default: return t('identityKind_unknown')
  }
}

function snippetRef(snippet) {
  if (!isObject(snippet)) return ''
  return asText(snippet.id) || asText(snippet.name)
}

function forwardRef(forward) {
  if (!isObject(forward)) return ''
  return asText(forward.id)
}

// Preselect an existing key identity only when host.identity or usedBy
// identifies it unambiguously; "Keep unchanged" stays the edit default.
function matchIdentity(host, identities) {
  if (!isObject(host)) return ''
  const current = asText(host.identity)
  if (current) {
    const byRef = identities.find(identity => asText(identity.id) === current || asText(identity.name) === current)
    if (byRef) return identityRef(byRef)
  }
  const hostName = asText(host.name)
  if (hostName) {
    const byUse = identities.find(identity => asArray(identity.usedBy).map(item => asText(item)).indexOf(hostName) >= 0)
    if (byUse) return identityRef(byUse)
  }
  return ''
}

async function writeClipboard(text) {
  try {
    if (typeof navigator === 'undefined' || !navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') return false
    await navigator.clipboard.writeText(String(text))
    return true
  } catch (error) {
    return false
  }
}
