// Concatenates the modular browser sources under src/client into the single
// self-contained dsh-tamio/client.js artifact and runs static checks on it.
//
// Run with: node dsh-tamio/src/client/build.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import vm from 'node:vm'

const here = dirname(fileURLToPath(import.meta.url))
const pkgRoot = resolve(here, '../..')
const outPath = join(pkgRoot, 'client.js')

const FILES = [
  'locales.js',
  'api.js',
  'icons.js',
  'ui.js',
  'styles.js',
  'mcp.js',
  'target.js',
  'servers.js',
  'runner.js',
  'snippets.js',
  'keys.js',
  'forwards.js',
  'activity.js',
  'page.js',
  'settings.js',
  'apply.js',
]

const chunks = FILES.map(name => readFileSync(join(here, name), 'utf8'))
const problems = []

/** Assert a condition and record a readable problem. */
function check(condition, message) {
  if (!condition) problems.push(message)
  return condition
}

// ---- Locale dictionaries: both baseline locales must carry identical keys. ----
const localeChunk = chunks[0]
let dicts
try {
  dicts = vm.runInNewContext(localeChunk + '\n;({ NS, zh, en })', Object.create(null), { timeout: 2000 })
} catch (error) {
  problems.push('locales.js does not evaluate: ' + (error && error.message))
}
if (dicts) {
  const zhKeys = Object.keys(dicts.zh)
  const enKeys = Object.keys(dicts.en)
  const missingInZh = enKeys.filter(k => !(k in dicts.zh))
  const missingInEn = zhKeys.filter(k => !(k in dicts.en))
  check(dicts.NS === 'tamio', 'locale namespace must be tamio')
  check(missingInZh.length === 0, 'keys missing from zh: ' + missingInZh.join(', '))
  check(missingInEn.length === 0, 'keys missing from en: ' + missingInEn.join(', '))
  for (const [name, dict] of [['zh', dicts.zh], ['en', dicts.en]]) {
    for (const key of Object.keys(dict)) {
      if (typeof dict[key] !== 'string' || dict[key].length === 0) problems.push(`${name}.${key} must be a non-empty string`)
    }
  }
  // Every {placeholder} used by a key must exist in both translations.
  for (const key of Object.keys(dicts.en)) {
    const tokens = s => [...String(s).matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',')
    if (tokens(dicts.en[key]) !== tokens(dicts.zh[key])) problems.push(`placeholder mismatch for ${key}`)
  }
  // Catch duplicate literal keys that JS would otherwise silently collapse.
  for (const name of ['zh', 'en']) {
    const start = localeChunk.indexOf(`const ${name} = {`)
    const end = localeChunk.indexOf('\n}\n', start)
    check(start >= 0 && end > start, `cannot locate ${name} dictionary`)
    if (start >= 0 && end > start) {
      const body = localeChunk.slice(start, end)
      const seen = new Set()
      for (const match of body.matchAll(/^  ([A-Za-z_$][\w$]*):/gm)) {
        if (seen.has(match[1])) problems.push(`duplicate key ${name}.${match[1]}`)
        seen.add(match[1])
      }
    }
  }
}

// ---- Every literal t('key') call must resolve in both dictionaries. ----
const codeChunks = chunks.slice(1)
const usedKeys = new Set()
for (const chunk of codeChunks) {
  for (const match of chunk.matchAll(/\bt\('([^']+)'/g)) usedKeys.add(match[1])
}
if (dicts) {
  for (const key of usedKeys) {
    if (!(key in dicts.en)) problems.push(`t('${key}') is missing from en`)
    if (!(key in dicts.zh)) problems.push(`t('${key}') is missing from zh`)
  }
  // Also check labelKey strings routed through TABS and other key tables.
  for (const match of chunks.join('\n').matchAll(/(?:labelKey|hintKey|titleKey|descKey):\s*'([A-Za-z][\w]*)'/g)) {
    if (!(match[1] in dicts.en)) problems.push(`key table entry '${match[1]}' is missing from en`)
    if (!(match[1] in dicts.zh)) problems.push(`key table entry '${match[1]}' is missing from zh`)
  }
}

// ---- Forbidden patterns in the browser code (comments are stripped first). ----
const allCode = codeChunks.join('\n')
const withoutComments = allCode.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
for (const [label, regex] of [
  ['dangerouslySetInnerHTML', /dangerouslySetInnerHTML/],
  ['dynamic eval', /\beval\s*\(/],
  ['new Function', /\bnew\s+Function\b/],
  ['console.log', /console\.log\s*\(/],
  ['innerHTML', /\.innerHTML\b/],
  ['document.write', /document\.write\s*\(/],
  ['outerHTML', /\.outerHTML\b/],
  ['insertAdjacentHTML', /insertAdjacentHTML/],
  ['localStorage token', /localStorage/],
  ['sessionStorage token', /sessionStorage/],
]) {
  if (regex.test(withoutComments)) problems.push('forbidden pattern: ' + label)
}
const requireCalls = [...allCode.matchAll(/require\(\s*['"]([^'"]+)['"]\s*\)/g)].map(m => m[1])
check(requireCalls.length === 0, 'source chunks must not call require(); the factory prelude owns the only React require')
// No hard-coded fetch endpoints other than the documented one.
for (const match of allCode.matchAll(/fetch\(\s*['"]([^'"]+)['"]/g)) {
  check(match[1] === 'tamio/api', 'unexpected fetch endpoint ' + match[1])
}

// ---- Styles: every class must be namespaced, no literal colors. ----
const cssChunk = chunks[4]
const cssText = cssChunk.slice(cssChunk.indexOf('`') + 1, cssChunk.lastIndexOf('`'))
check(cssText.length > 1000, 'styles chunk did not yield CSS text')
if (cssText.includes('${')) problems.push('styles template contains interpolation')
for (const match of cssText.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) {
  check(match[1].startsWith('dsh-tamio-'), 'unprefixed CSS class .' + match[1])
}
for (const match of cssText.matchAll(/@keyframes\s+([\w-]+)/g)) {
  check(match[1].startsWith('dsh-tamio-'), 'unprefixed keyframes ' + match[1])
}
if (/#[0-9a-fA-F]{3,8}\b/.test(cssText)) problems.push('literal hex color in CSS')
if (/\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\s*\(/.test(cssText)) problems.push('literal color function in CSS')
if (/:\s*(?:white|black|red|blue|green|yellow|orange|purple|pink|gray|grey|silver|navy|teal|maroon)\b/i.test(cssText)) {
  problems.push('named literal color in CSS')
}
const openBraces = (cssText.match(/\{/g) || []).length
const closeBraces = (cssText.match(/\}/g) || []).length
check(openBraces === closeBraces, `unbalanced CSS braces: ${openBraces} open, ${closeBraces} close`)
check(/\.dsh-tamio-page\s*\{/.test(cssText), 'CSS lacks .dsh-tamio-page scope')

// ---- Assemble the module-loader artifact. ----
const header = [
  '/* dsh-tamio browser half.',
  ' * Talks only to the DSH Host endpoint POST /tamio/api ({op, args}) documented in docs/API.md.',
  ' * Tamio handles approvals for resource changes and commands. DSH saves plugin settings.',
  ' * Generated from src/client/*.js by src/client/build.mjs. Edit the sources and rebuild.',
  ' */',
  'window.__ModuleLoader__.load({',
  "  id: 'dsh-tamio',",
  '  factory(require) {',
  "    'use strict';",
  "    const React = require('react');",
  '    const h = React.createElement;',
  '    const { useEffect, useMemo, useRef, useState } = React;',
  '',
]
const footer = [
  '',
  "    return { inject: ['slots', 'locale'], apply };",
  '  },',
  '});',
  '',
]
const bundle = header.join('\n') + chunks.join('\n\n') + footer.join('\n')
const checkOnly = process.argv.includes('--check')
if (checkOnly && readFileSync(outPath, 'utf8') !== bundle) {
  problems.push('client.js is stale. Run npm run build and commit the result.')
}

// ---- Syntax check the final artifact with the running Node/Electron binary. ----
let syntaxOk = true
try {
  execFileSync(process.execPath, ['--check'], { input: bundle, stdio: 'pipe', env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' } })
} catch (error) {
  syntaxOk = false
  problems.push('node --check failed: ' + String(error.stderr || error.message || error))
}

const numericChecks = {
  files: FILES.length,
  bytes: Buffer.byteLength(bundle, 'utf8'),
  lines: bundle.split('\n').length,
  localeKeys: dicts ? Object.keys(dicts.en).length : 0,
  literalKeysUsed: usedKeys.size,
}

if (problems.length > 0) {
  console.error('build failed:')
  for (const problem of problems) console.error(' - ' + problem)
  process.exit(1)
}
if (!checkOnly) writeFileSync(outPath, bundle, 'utf8')
console.log((checkOnly ? 'verified ' : 'built ') + outPath)
console.log(JSON.stringify({ ...numericChecks, syntaxOk }))
