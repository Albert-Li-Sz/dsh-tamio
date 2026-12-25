/** Authenticated JSON adapter around the Tamio panel API. */
import { BadRequestError } from './api.js'

const MAX_BODY_BYTES = 256 * 1024
const PUBLIC_ERROR_CODES = new Set([
  'BAD_REQUEST',
  'TAMIO_UNAVAILABLE',
  'TAMIO_TIMEOUT',
  'TAMIO_DECLINED',
  'TAMIO_ERROR',
  'MCP_ERROR',
  'SETTINGS_CHANGED',
  'SETTINGS_ERROR',
  'TAMIO_BUSY',
])

// The panel never needs credential fields, including nested endpoint
// metadata from newer Tamio releases. Keep public keys and auth labels.
function publicJson(key, value) {
  return /^(?:password|private[_-]?key|passphrase)$/i.test(key) ? undefined : value
}

function sendJson(res, status, payload) {
  if (res.destroyed) return
  if (res.headersSent) {
    res.end()
    return
  }
  let body
  try {
    body = JSON.stringify(payload, publicJson)
  } catch {
    status = 500
    body = JSON.stringify({
      ok: false,
      error: { code: 'INTERNAL', message: 'The response could not be serialized.' },
    })
  }
  const buffer = Buffer.from(body, 'utf8')
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': String(buffer.length),
    'cache-control': 'no-store',
  })
  res.end(buffer)
}

function failure(code, message) {
  return { ok: false, error: { code, message } }
}

async function readJson(req, maxBytes) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += buffer.length
    if (size > maxBytes) {
      const error = new BadRequestError(`Request body is too large (maximum ${Math.floor(maxBytes / 1024)} KiB).`)
      error.httpStatus = 413
      throw error
    }
    chunks.push(buffer)
  }
  if (size === 0) throw new BadRequestError('Request body is empty.')
  let text
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks))
  } catch {
    throw new BadRequestError('Request body is not valid UTF-8.')
  }
  try {
    return JSON.parse(text)
  } catch {
    throw new BadRequestError('Request body is not valid JSON.')
  }
}

function publicError(error, logUnexpected) {
  if (error instanceof BadRequestError) {
    return { status: Number.isInteger(error.httpStatus) ? error.httpStatus : 200, ...failure('BAD_REQUEST', error.message) }
  }
  if (error && typeof error === 'object' && PUBLIC_ERROR_CODES.has(error.code) && typeof error.message === 'string') {
    return { status: 200, ...failure(error.code, error.message.slice(0, 2000)) }
  }
  logUnexpected(error)
  return { status: 200, ...failure('INTERNAL', 'The Tamio plugin hit an unexpected error.') }
}

/**
 * Create the WebServer handler for `POST /tamio/api`.
 *
 * The route itself is registered with `auth: 'required'`; this adapter adds a
 * second check that an admitted Peer is the owner before touching Tamio.
 */
export function createPluginHandler(api, options = {}) {
  const maxBytes = Number.isFinite(options.maxBodyBytes) && options.maxBodyBytes > 0
    ? options.maxBodyBytes
    : MAX_BODY_BYTES
  const logUnexpected = typeof options.logUnexpected === 'function'
    ? options.logUnexpected
    : (error) => {
        const name = error instanceof Error ? error.name : typeof error
        console.error(`[dsh-tamio] unexpected API error (${name})`)
      }

  return async function handleTamioApi(req, res, peer) {
    try {
      if (peer?.principal?.kind !== 'owner' || peer.signal?.aborted) {
        sendJson(res, 403, failure('FORBIDDEN', 'This Tamio panel is available only to the local owner.'))
        return
      }
      const method = String(req.method || '').toUpperCase()
      if (method !== 'POST') {
        res.setHeader('allow', 'POST')
        sendJson(res, 405, failure('METHOD_NOT_ALLOWED', 'Use POST with a JSON request body.'))
        return
      }
      const contentType = String(req.headers?.['content-type'] || '')
      if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
        sendJson(res, 415, failure('UNSUPPORTED_MEDIA_TYPE', 'Content-Type must be application/json.'))
        return
      }
      const body = await readJson(req, maxBytes)
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        throw new BadRequestError('Request body must be a JSON object with op and args.')
      }
      if (typeof body.op !== 'string' || body.op.length === 0) {
        throw new BadRequestError('op is required.')
      }
      if (peer.signal?.aborted || res.destroyed) {
        sendJson(res, 403, failure('FORBIDDEN', 'The DSH session has ended.'))
        return
      }
      const data = await api.call(body.op, body.args === undefined ? {} : body.args)
      if (peer.signal?.aborted) {
        sendJson(res, 403, failure('FORBIDDEN', 'The DSH session has ended.'))
        return
      }
      sendJson(res, 200, { ok: true, data: data === undefined ? null : data })
    } catch (error) {
      const mapped = publicError(error, logUnexpected)
      const { status, ...payload } = mapped
      sendJson(res, status, payload)
    }
  }
}
