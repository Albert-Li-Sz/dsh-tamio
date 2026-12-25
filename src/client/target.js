// Shared target selection (All / Selected servers / Group / Tag) used by the
// command runner and the snippet run dialog, plus run-result rendering.

function normalizeHosts(hosts) {
  return asArray(hosts).filter(host => isObject(host) && hostRef(host))
}

// `control` lets a caller keep the selection in parent state so it survives
// unmounting (the command runner lifts it to the page). Without `control` the
// selection is component-local (the snippet run dialog).
function useTargetSelection(hosts, control) {
  const hostList = useMemo(() => normalizeHosts(hosts), [hosts])
  const groups = useMemo(() => uniqueStrings(hostList.map(host => asText(host.group)).filter(Boolean)).sort((a, b) => a.localeCompare(b)), [hostList])
  const tags = useMemo(() => uniqueStrings(hostList.reduce((all, host) => all.concat(asArray(host.tags).map(item => asText(item))), []).filter(Boolean)).sort((a, b) => a.localeCompare(b)), [hostList])
  const [local, setLocal] = useState({ mode: 'hosts', selected: [], group: '', tag: '' })
  const mode = control ? control.mode : local.mode
  const selected = control ? control.selected : local.selected
  const group = control ? control.group : local.group
  const tag = control ? control.tag : local.tag

  const setMode = value => {
    if (control) control.setMode(value)
    else setLocal(prev => (prev.mode === value ? prev : Object.assign({}, prev, { mode: value })))
  }
  const setSelected = updater => {
    if (control) control.setSelected(updater)
    else setLocal(prev => {
      const next = typeof updater === 'function' ? updater(prev.selected) : updater
      return next === prev.selected ? prev : Object.assign({}, prev, { selected: next })
    })
  }
  const setGroup = value => {
    if (control) control.setGroup(value)
    else setLocal(prev => {
      const next = typeof value === 'function' ? value(prev.group) : value
      return next === prev.group ? prev : Object.assign({}, prev, { group: next })
    })
  }
  const setTag = value => {
    if (control) control.setTag(value)
    else setLocal(prev => {
      const next = typeof value === 'function' ? value(prev.tag) : value
      return next === prev.tag ? prev : Object.assign({}, prev, { tag: next })
    })
  }

  useEffect(() => {
    const valid = new Set(hostList.map(hostRef))
    setSelected(prev => {
      const next = prev.filter(ref => valid.has(ref))
      return next.length === prev.length ? prev : next
    })
    setGroup(prev => (prev && groups.indexOf(prev) < 0 ? '' : prev))
    setTag(prev => (prev && tags.indexOf(prev) < 0 ? '' : prev))
  }, [hostList, groups, tags])

  return { hostList, groups, tags, mode, setMode, selected, setSelected, group, setGroup, tag, setTag }
}

function buildTargets(selection) {
  const { mode, hostList, selected, group, tag } = selection
  if (mode === 'all') return hostList.length > 0 ? { targets: { all: true } } : { errorKey: 'targetRequired' }
  if (mode === 'hosts') {
    const valid = new Set(hostList.map(hostRef))
    const chosen = uniqueStrings(selected.filter(ref => valid.has(ref)))
    return chosen.length > 0 ? { targets: { hosts: chosen } } : { errorKey: 'targetRequired' }
  }
  if (mode === 'group' && group && hostList.some(host => host.group === group)) return { targets: { group } }
  if (mode === 'tag' && tag && hostList.some(host => asArray(host.tags).includes(tag))) return { targets: { tag } }
  return { errorKey: 'targetRequired' }
}

function TargetFields({ t, selection, onGoServers, error, disabled = false, idPrefix = 'tamio-target' }) {
  const [search, setSearch] = useState('')
  const { hostList, groups, tags, mode, setMode, selected, setSelected, group, setGroup, tag, setTag } = selection
  const selectedSet = useMemo(() => new Set(selected), [selected])
  const modeOptions = [
    { value: 'hosts', label: t('targetHosts') },
    { value: 'group', label: t('targetGroup') },
    { value: 'tag', label: t('targetTag') },
    { value: 'all', label: t('targetAll') },
  ]
  const query = search.trim().toLowerCase()
  const visibleHosts = hostList.filter(host => {
    if (!query) return true
    const haystack = [asText(host.name), asText(host.address), asText(host.group), asText(host.username)].join(' ').toLowerCase()
    return haystack.indexOf(query) >= 0
  })
  const toggle = (ref, on) => {
    setSelected(prev => on ? uniqueStrings(prev.concat([ref])) : prev.filter(item => item !== ref))
  }
  const selectAllShown = () => {
    setSelected(prev => uniqueStrings(prev.concat(visibleHosts.map(hostRef))))
  }

  let body = null
  if (mode === 'hosts') {
    body = hostList.length === 0
      ? h('div', { className: 'dsh-tamio-checkListEmpty' },
        h('p', { className: 'dsh-tamio-note' }, t('targetNoHosts')),
        onGoServers ? h(Button, { variant: 'outline', size: 'sm', onClick: onGoServers, className: 'dsh-tamio-gapTop' }, t('goToServers')) : null)
      : h(React.Fragment, null,
        h('div', { className: 'dsh-tamio-toolbar' },
          h('div', { className: 'dsh-tamio-search' },
            h('span', { className: 'dsh-tamio-searchIcon', 'aria-hidden': 'true' }, h(IconSearch, { size: 14 })),
            h('input', {
              type: 'search',
              className: 'dsh-tamio-input dsh-tamio-searchInput',
              placeholder: t('targetSearchHosts'),
              'aria-label': t('targetSearchHosts'),
              value: search,
              disabled: disabled,
              onChange: event => setSearch(event.target.value),
            })),
          h('div', { className: 'dsh-tamio-toolbarGroup' },
            h(Button, {
              variant: 'outline', size: 'sm', disabled: disabled || visibleHosts.length === 0,
              onClick: selectAllShown,
            }, t('selectAll')),
            h(Button, {
              variant: 'ghost', size: 'sm', disabled: disabled || selected.length === 0,
              onClick: () => setSelected([]),
            }, t('clearSelection')),
            h('span', { className: 'dsh-tamio-note', 'aria-live': 'polite' }, t('selectedHostsCount', { count: selected.length })))),
        visibleHosts.length === 0
          ? h('div', { className: 'dsh-tamio-checkListEmpty' }, t('targetNoMatch'))
          : h('div', { className: 'dsh-tamio-checkList', role: 'group', 'aria-label': t('targetHosts') },
            visibleHosts.map(host => {
              const ref = hostRef(host)
              return h('label', { key: ref, className: 'dsh-tamio-checkRow' },
                h('input', {
                  type: 'checkbox',
                  className: 'dsh-tamio-checkbox',
                  checked: selectedSet.has(ref),
                  disabled: disabled,
                  onChange: event => toggle(ref, event.target.checked),
                }),
                h('span', { className: 'dsh-tamio-checkRowMain' },
                  h('span', { className: 'dsh-tamio-checkRowName' }, hostLabel(host, t)),
                  h('span', { className: 'dsh-tamio-checkRowMeta' },
                    hostEndpoint(host) + (asText(host.group) ? ' · ' + asText(host.group) : ''))))
            })))
  } else if (mode === 'group' || mode === 'tag') {
    const options = mode === 'group' ? groups : tags
    if (options.length === 0) {
      body = h('div', { className: 'dsh-tamio-checkListEmpty' },
        h('p', { className: 'dsh-tamio-note' }, mode === 'group' ? t('noGroupsAvailable') : t('noTagsAvailable')),
        onGoServers ? h(Button, { variant: 'outline', size: 'sm', onClick: onGoServers, className: 'dsh-tamio-gapTop' }, t('goToServers')) : null)
    } else {
      const id = idPrefix + '-' + mode
      body = h(Field, { id: id, label: mode === 'group' ? t('targetGroup') : t('targetTag') },
        h(Select, {
          id: id,
          value: mode === 'group' ? group : tag,
          disabled: disabled,
          onChange: event => {
            if (mode === 'group') setGroup(event.target.value)
            else setTag(event.target.value)
          },
        },
        h('option', { value: '' }, mode === 'group' ? t('chooseGroup') : t('chooseTag')),
        options.map(option => h('option', { key: option, value: option }, option))))
    }
  } else {
    body = hostList.length === 0
      ? h('div', { className: 'dsh-tamio-checkListEmpty' },
        h('p', { className: 'dsh-tamio-note' }, t('targetNoHosts')),
        onGoServers ? h(Button, { variant: 'outline', size: 'sm', onClick: onGoServers, className: 'dsh-tamio-gapTop' }, t('goToServers')) : null)
      : h(Alert, { tone: 'warn' }, t('targetAllHint', { count: hostList.length }))
  }

  return h('div', { className: 'dsh-tamio-targetPanel' },
    h('div', { className: 'dsh-tamio-formSection' },
      h('span', { className: 'dsh-tamio-fieldLabel' }, t('targetLabel')),
      h(Segmented, {
        label: t('targetLabel'),
        name: idPrefix + '-mode',
        value: mode,
        disabled: disabled,
        onChange: setMode,
        options: modeOptions,
      })),
    body,
    error && buildTargets(selection).errorKey ? h('p', { className: 'dsh-tamio-fieldError', role: 'alert' }, error) : null)
}

function WaitingPanel({ t }) {
  return h('div', { className: 'dsh-tamio-waiting', role: 'status', 'aria-live': 'polite' },
    h('span', { className: 'dsh-tamio-waitingIcon', 'aria-hidden': 'true' }, h(Spinner, { size: 18 })),
    h('div', { style: { minWidth: 0 } },
      h('div', { className: 'dsh-tamio-waitingTitle' }, t('waitingTitle')),
      h('p', { className: 'dsh-tamio-waitingDesc' }, t('waitingDesc'))))
}

function exitCodeBadge(exitCode, t) {
  if (exitCode === 0) return { tone: 'success', text: t('exitCodeZero') }
  if (typeof exitCode === 'number' && isFinite(exitCode)) return { tone: 'error', text: t('exitCodeValue', { code: String(exitCode) }) }
  return { tone: 'neutral', text: t('exitCodeUnknown') }
}

function RunResultCard({ t, result }) {
  const host = asText(result.host) || asText(result.hostID) || t('unnamed')
  const exit = exitCodeBadge(result.exitCode, t)
  const seconds = formatSeconds(result.seconds, t)
  const output = asText(result.output)
  const error = asText(result.error)
  const truncated = result.truncated === true
  return h('li', { className: 'dsh-tamio-card dsh-tamio-result' },
    h('div', { className: 'dsh-tamio-resultHead' },
      h('span', { className: 'dsh-tamio-resultHost' }, host),
      h('div', { className: 'dsh-tamio-resultMeta' },
        h(Badge, { tone: exit.tone }, exit.text),
        seconds ? h('span', { className: 'dsh-tamio-note' }, seconds) : null,
        truncated ? h(Badge, { tone: 'warn' }, t('resultTruncatedBadge')) : null)),
    error ? h('p', { className: 'dsh-tamio-resultError' }, t('resultErrorLabel') + ': ' + error) : null,
    truncated ? h('p', { className: 'dsh-tamio-note dsh-tamio-note--warn' }, t('resultTruncatedNote')) : null,
    output
      ? h('pre', { className: 'dsh-tamio-output', tabIndex: 0, 'aria-label': t('resultOutputLabel', { host: host }) }, output)
      : h('p', { className: 'dsh-tamio-note' }, t('resultNoOutput')))
}

function summarizeRun(results, t) {
  const count = results.length
  if (!count) return { tone: 'info', message: t('resultsEmpty') }
  const ok = results.filter(result => result.exitCode === 0 && !result.error).length
  return ok === count
    ? { tone: 'success', message: t('resultsSummary', { count }) }
    : { tone: 'error', message: t('resultsIssues', { ok, other: count - ok }) }
}

function ResultsList({ t, results }) {
  const list = asArray(results).filter(isObject)
  if (list.length === 0) return h('p', { className: 'dsh-tamio-note' }, t('resultsEmpty'))
  return h('ul', { className: 'dsh-tamio-resultsList' },
    list.map((result, index) => h(RunResultCard, {
      key: (asText(result.hostID) || asText(result.host) || 'result') + '#' + index,
      t: t,
      result: result,
    })))
}
