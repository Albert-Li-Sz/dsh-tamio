/** DSH Host entry for the Tamio management bundle. */
import { createTamioApi, McpIntegration, normalizeConfig } from './lib/api.js'
import { createPluginHandler } from './lib/http.js'
import { resolveTamioPaths, TamioClient } from './lib/tamio-client.js'

export const name = 'dsh-tamio'
export const inject = ['webServer']

/**
 * Mount the Tamio socket client, optional MCP namespace integration and the
 * authenticated panel API. Every resource is owned by this plugin context.
 */
export function apply(ctx, rawConfig = {}) {
  const config = normalizeConfig(rawConfig)
  const paths = resolveTamioPaths(config)
  const client = new TamioClient({
    appPath: paths.appPath,
    socketPath: paths.socketPath,
    clientName: 'dsh-tamio',
    clientVersion: '0.1.0',
  })
  const mcp = new McpIntegration({ config, paths })

  // mcpManager can activate after this row; bind and unbind with its lifetime.
  ctx.inject(['mcpManager'], (sub) => {
    sub.effect(() => mcp.attachManager(sub.mcpManager), 'dsh-tamio: MCP namespace')
  })

  const api = createTamioApi({ config, client, mcp })
  ctx.effect(() => () => {
    client.disconnect()
  }, 'dsh-tamio: socket client')

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/tamio/api',
    auth: 'required',
    handler: createPluginHandler(api),
  }), 'dsh-tamio: panel API')
}
