import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const clientSource = fs.readFileSync(path.join(root, 'client.js'), 'utf8')

function loadClientDefinition() {
  let definition = null
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(value) {
          definition = value
        },
      },
    },
    console,
  }
  vm.runInNewContext(clientSource, sandbox, { filename: 'client.js', timeout: 3000 })
  assert.ok(definition, 'client.js did not call window.__ModuleLoader__.load')
  return definition
}

function fakeReact() {
  const element = (type, props, ...children) => ({ type, props: props || {}, children })
  return {
    Fragment: Symbol.for('react.fragment'),
    createElement: element,
    isValidElement: value => Boolean(value && typeof value === 'object' && 'type' in value),
    cloneElement: (value, props) => ({ ...value, props: { ...(value.props || {}), ...(props || {}) } }),
    useId: () => 'test-id',
    useState: () => { throw new Error('hooks must not be called by this static contract test') },
    useEffect: () => { throw new Error('hooks must not be called by this static contract test') },
    useMemo: () => { throw new Error('hooks must not be called by this static contract test') },
    useRef: () => { throw new Error('hooks must not be called by this static contract test') },
  }
}

test('client factory registers the locale, sidebar entry and Tamio main panel', () => {
  const definition = loadClientDefinition()
  assert.equal(definition.id, 'dsh-tamio')
  assert.equal(typeof definition.factory, 'function')
  const plugin = definition.factory((name) => {
    assert.equal(name, 'react')
    return fakeReact()
  })
  assert.deepEqual(Array.from(plugin.inject), ['slots', 'locale'])
  assert.equal(typeof plugin.apply, 'function')

  const registrations = []
  const localeRegistrations = []
  const cleanups = []
  const locale = {
    register(namespace, dictionaries) {
      localeRegistrations.push({ namespace, dictionaries })
      return () => {}
    },
    bind(namespace) {
      return (key) => key === 'panel' ? 'Tamio' : key
    },
  }
  const slots = {
    inject(slotName, install) {
      const result = install()
      assert.equal(typeof result, 'function')
      cleanups.push(result)
      return result
    },
    register(options, component) {
      registrations.push({ slotName: options.name, options, component })
      return () => {}
    },
  }
  const ctx = {
    locale,
    slots,
    effect(callback) {
      const result = callback()
      if (typeof result === 'function') cleanups.push(result)
      return result
    },
  }
  plugin.apply(ctx)

  assert.equal(localeRegistrations.length, 1)
  assert.equal(localeRegistrations[0].namespace, 'tamio')
  const dictionaries = localeRegistrations[0].dictionaries
  assert.deepEqual(Object.keys(dictionaries).sort(), ['en', 'zh'])
  const enKeys = Object.keys(dictionaries.en).sort()
  const zhKeys = Object.keys(dictionaries.zh).sort()
  assert.ok(enKeys.length > 100)
  assert.deepEqual(zhKeys, enKeys)
  assert.equal(dictionaries.en.panel, 'Tamio')
  assert.equal(dictionaries.zh.panel, 'Tamio')

  assert.equal(registrations.length, 2)
  const main = registrations.find(entry => entry.slotName === 'main')
  const sidebar = registrations.find(entry => entry.slotName === 'sidebar.panellist')
  assert.ok(main && sidebar)
  assert.equal(main.options.key, 'tamio')
  assert.equal(main.options.locale, 'tamio')
  assert.equal(typeof main.component, 'function')
  assert.equal(sidebar.options.id, 'tamio')
  assert.equal(sidebar.options.order, 12)
  assert.equal(sidebar.options.locale, 'tamio')
  assert.equal(typeof sidebar.options.label, 'function')
  assert.equal(sidebar.options.label(), 'Tamio')
  const icon = sidebar.component({ size: 16 })
  assert.equal(icon.type, 'svg')
  assert.equal(icon.props.width, 16)
  assert.equal(icon.props.height, 16)
  assert.equal(icon.props['aria-hidden'], 'true')

  for (const cleanup of cleanups.reverse()) cleanup()
})
