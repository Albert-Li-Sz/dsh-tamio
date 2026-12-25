/** Owner-only switches. Paths and the executable are never browser-writable. */
import { randomUUID } from 'node:crypto'
import { BadRequestError } from './api.js'
import { TamioError } from './tamio-client.js'

const fields = ['exposeMcpTools', 'toolLoading', 'launchOnConnect']

function switches(config) {
  return Object.fromEntries(fields.map(key => [key, config[key]]))
}

export function createSettings(ctx, config) {
  // A config change remounts the plugin. A stale tab must not overwrite it.
  const revision = randomUUID()
  const entry = ctx.fiber?.entry
  let editor = null
  ctx.inject(['configEditor'], sub => {
    sub.effect(() => {
      const current = sub.configEditor
      editor = current
      return () => { if (editor === current) editor = null }
    }, 'dsh-tamio: configuration editor')
  })

  function editable() {
    return Boolean(entry && editor && editor.entries().includes(entry))
  }

  return {
    get() {
      return { ...switches(config), revision, editable: editable(), mcpServerName: config.mcpServerName }
    },
    async save(args) {
      if (typeof args.exposeMcpTools !== 'boolean' || typeof args.launchOnConnect !== 'boolean'
          || !['eager', 'on-demand'].includes(args.toolLoading)
          || Object.keys(args).some(key => key !== 'revision' && !fields.includes(key))) {
        throw new BadRequestError('Invalid Tamio settings.')
      }
      if (args.revision !== revision || !editable()) {
        throw new TamioError('Reload the plugin settings before saving.', 'SETTINGS_CHANGED')
      }
      try {
        await editor.edit(entry, current => {
          // Preserve paths, expressions on unrelated fields and future options.
          const next = { ...current }
          for (const key of fields) {
            if (args[key] !== config[key]) next[key] = args[key]
          }
          return next
        })
      } catch {
        // DSH diagnostics can include the profile document. Keep them private.
        throw new TamioError('DSH could not apply the Tamio settings.', 'SETTINGS_ERROR')
      }
      return { saved: true }
    },
  }
}
