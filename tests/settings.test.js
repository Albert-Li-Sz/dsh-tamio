import assert from 'node:assert/strict'
import test from 'node:test'
import { createSettings } from '../lib/settings.js'
import { createTamioApi, normalizeConfig } from '../lib/api.js'

function fixture() {
  const entry = {}
  let row = { ...normalizeConfig({}), socketPath: '/test.sock', futureKey: 'keep' }
  const editor = {
    entries: () => [entry],
    async edit(target, update) {
      assert.equal(target, entry)
      row = update(row)
    },
  }
  let detach
  const settings = createSettings({
    fiber: { entry },
    inject(services, attach) {
      assert.deepEqual(services, ['configEditor'])
      attach({ configEditor: editor, effect: callback => { detach = callback() } })
    },
  }, row)
  const update = { revision: settings.get().revision, exposeMcpTools: false,
    launchOnConnect: false, toolLoading: 'on-demand' }
  return { settings, editor, update, detach, row: () => row }
}

test('settings expose only the three switches and preserve unrelated configuration', async () => {
  const { settings, row, update, detach } = fixture()
  const before = settings.get()
  assert.equal(before.editable, true)
  assert.equal(before.socketPath, undefined)
  assert.equal(before.futureKey, undefined)
  await settings.save(update)
  assert.equal(row().socketPath, '/test.sock')
  assert.equal(row().futureKey, 'keep')
  assert.equal(row().toolLoading, 'on-demand')
  assert.equal(row().exposeMcpTools, false)
  assert.equal(row().launchOnConnect, false)
  detach()
  assert.equal(settings.get().editable, false)
  await assert.rejects(settings.save(update), { code: 'SETTINGS_CHANGED' })
})

test('settings reject stale tabs, invalid types, paths, and arbitrary keys without writes', async () => {
  const { settings, row, update } = fixture()
  const before = row()
  for (const extra of [{ launchOnConnect: 1 }, { exposeMcpTools: 'false' }, { toolLoading: 'lazy' },
    { socketPath: '/other.sock' }, { appPath: '/other.app' }, { mcpServerName: 'other' }]) {
    await assert.rejects(settings.save({ ...update, ...extra }), { code: 'BAD_REQUEST' })
  }
  await assert.rejects(settings.save({ ...update, revision: fixture().update.revision }), { code: 'SETTINGS_CHANGED' })
  assert.equal(row(), before)
})

test('the settings API never forwards raw editor diagnostics', async () => {
  const { settings, editor, update } = fixture()
  editor.edit = async () => { throw new Error('private profile contents') }
  await assert.rejects(settings.save(update),
    error => error.code === 'SETTINGS_ERROR' && !error.message.includes('private'))
})

test('settings reload cannot interrupt approvals or overlap another save', async () => {
  const { settings, editor, update } = fixture()
  const waiting = Promise.withResolvers()
  const saving = Promise.withResolvers()
  const client = { callTool: () => waiting.promise }
  editor.edit = () => saving.promise
  const api = createTamioApi({ config: normalizeConfig({}), settings, client })
  const command = api.call('command.run', { targets: { all: true }, command: 'fixture' })
  await assert.rejects(api.call('settings.save', update), { code: 'TAMIO_BUSY' })
  waiting.resolve([])
  await command
  const save = api.call('settings.save', update)
  await assert.rejects(api.call('settings.save', update), { code: 'TAMIO_BUSY' })
  await assert.rejects(api.call('host.remove', { host: 'test' }), { code: 'TAMIO_BUSY' })
  saving.resolve()
  await save
  assert.equal((await api.call('settings.get')).editable, true)
})
