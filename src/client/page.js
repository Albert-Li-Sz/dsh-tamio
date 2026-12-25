// The global Tamio panel: connection lifecycle, data loading, tab shell,
// modal orchestration, toasts and the busy-key bookkeeping for mutations.

function initialCommandForm() {
  return { targetMode: 'hosts', selectedHosts: [], group: '', tag: '', sudo: false, timeout: '300', concurrency: '8', task: '' }
}

function TamioPage({ t }) {
  const [status, setStatus] = useState(null)
  const [overview, setOverview] = useState(null)
  const [offline, setOffline] = useState(false)
  const [offlineReason, setOfflineReason] = useState('')
  const [initialLoading, setInitialLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [tab, setTab] = useState('servers')
  const [busyKeys, setBusyKeys] = useState(() => new Set())
  const [toasts, setToasts] = useState([])
  const [modal, setModal] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [mcpTest, setMcpTest] = useState(null)
  const [mcpActionError, setMcpActionError] = useState('')
  const [activityHost, setActivityHost] = useState('')
  const [activityLimit, setActivityLimit] = useState(25)
  const [activity, setActivity] = useState({ status: 'idle', entries: [], errorMessage: '' })
  const [commandDraft, setCommandDraft] = useState('')
  // The runner's target mode, selected hosts and options live here so switching
  // tabs (or going offline) never resets them to "All servers" under a draft
  // or previous result the user already saw.
  const [commandForm, setCommandForm] = useState(initialCommandForm)
  const [runState, setRunState] = useState({ status: 'idle', results: [], error: '', command: '', at: 0 })
  const [lastAddedIdentity, setLastAddedIdentity] = useState(null)

  const busyRef = useRef(new Set())
  const mountedRef = useRef(true)
  const toastSeq = useRef(0)
  const toastTimers = useRef(new Map())
  const overviewReqRef = useRef(0)
  const activityReqRef = useRef(0)
  const tabRef = useRef(tab)
  const offlineRef = useRef(offline)
  const activityRef = useRef(activity)
  const filterRef = useRef({ host: '', limit: 25 })
  const loadActivityRef = useRef(null)
  const handleUnavailableRef = useRef(null)
  tabRef.current = tab
  offlineRef.current = offline
  activityRef.current = activity
  filterRef.current = { host: activityHost, limit: activityLimit }

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      for (const timer of toastTimers.current.values()) clearTimeout(timer)
      toastTimers.current.clear()
      overviewReqRef.current += 1
      activityReqRef.current += 1
    }
  }, [])

  // ---- Toasts --------------------------------------------------------------
  const dismissToast = id => {
    const timer = toastTimers.current.get(id)
    if (timer !== undefined) {
      clearTimeout(timer)
      toastTimers.current.delete(id)
    }
    setToasts(list => list.filter(toast => toast.id !== id))
  }

  const pushToast = (tone, message) => {
    if (!message || !mountedRef.current) return
    const id = ++toastSeq.current
    setToasts(list => list.concat([{ id: id, tone: tone, message: message }]).slice(-4))
    const timer = setTimeout(() => {
      toastTimers.current.delete(id)
      setToasts(list => list.filter(toast => toast.id !== id))
    }, tone === 'error' ? 8000 : 4200)
    toastTimers.current.set(id, timer)
  }

  // ---- Busy keys -----------------------------------------------------------
  const markBusy = (key, on) => {
    if (on) busyRef.current.add(key)
    else busyRef.current.delete(key)
    setBusyKeys(new Set(busyRef.current))
  }

  // ---- Connection and unavailable handling --------------------------------
  const handleUnavailable = err => {
    const request = ++overviewReqRef.current
    activityReqRef.current += 1
    setOffline(true)
    setOfflineReason(asText(err && err.message))
    setModal(null)
    setConfirm(null)
    // Best effort: refresh the status details shown in the offline panel.
    callApi('status').then(fresh => {
      if (mountedRef.current && request === overviewReqRef.current && isObject(fresh)) setStatus(fresh)
    }).catch(() => {})
  }
  handleUnavailableRef.current = handleUnavailable

  const reportError = err => {
    if (err && err.code === 'TAMIO_UNAVAILABLE') handleUnavailableRef.current(err)
    return errorMessage(err, t)
  }

  const applyOverview = data => {
    const source = isObject(data) ? data : {}
    setOverview({
      hosts: asArray(source.hosts).filter(isObject),
      identities: asArray(source.identities).filter(isObject),
      snippets: asArray(source.snippets).filter(isObject),
      portForwards: asArray(source.portForwards).filter(isObject),
    })
    if (isObject(source.connection)) setStatus(source.connection)
    setOffline(false)
    setOfflineReason('')
  }

  // Refreshes can overlap a mutation or reconnect. Only the latest snapshot
  // may replace the visible list or switch the panel to offline.
  const reloadOverview = async (request = ++overviewReqRef.current) => {
    try {
      const data = await callApi('overview')
      if (request !== overviewReqRef.current) return false
      applyOverview(data)
      setLoadError('')
      return true
    } catch (err) {
      if (request !== overviewReqRef.current) return false
      throw err
    }
  }

  // ---- Activity loading (lazy) --------------------------------------------
  const loadActivity = async (host, limit) => {
    const request = ++activityReqRef.current
    setActivity(prev => ({ status: 'loading', entries: prev.entries, errorMessage: '' }))
    try {
      const args = { limit: limit }
      if (host) args.host = host
      const data = await callApi('activity.list', args)
      if (activityReqRef.current !== request) return
      const entries = asArray(data).filter(entry => isObject(entry)).slice()
        .sort((a, b) => dateMs(b.date) - dateMs(a.date))
      setActivity({ status: 'ready', entries: entries, errorMessage: '' })
    } catch (err) {
      if (activityReqRef.current !== request) return
      const message = reportError(err)
      if (err && err.code === 'TAMIO_UNAVAILABLE') return
      setActivity(prev => ({ status: 'error', entries: prev.entries, errorMessage: message }))
    }
  }
  loadActivityRef.current = loadActivity

  // ---- Initial load and manual refresh ------------------------------------
  const bootstrap = async mode => {
    if (mode === 'refresh') {
      if (refreshing) return
      setRefreshing(true)
    } else {
      setInitialLoading(true)
    }
    setLoadError('')
    const request = ++overviewReqRef.current
    try {
      const fresh = await callApi('status')
      if (request !== overviewReqRef.current) return
      if (isObject(fresh)) setStatus(fresh)
      const ready = !!(fresh && isObject(fresh.socket) && fresh.socket.connected) || !!(fresh && isObject(fresh.app) && fresh.app.socketExists)
      if (!ready) {
        setOverview(null)
        setOffline(true)
        setOfflineReason('')
        return
      }
      if (!await reloadOverview(request)) return
      if (mode === 'refresh') {
        const filter = filterRef.current
        if (tabRef.current === 'activity' || activityRef.current.status !== 'idle') {
          loadActivityRef.current(filter.host, filter.limit)
        }
      }
    } catch (err) {
      if (request !== overviewReqRef.current) return
      if (err && err.code === 'TAMIO_UNAVAILABLE') {
        handleUnavailableRef.current(err)
      } else {
        const message = errorMessage(err, t)
        setLoadError(message)
        if (mode === 'refresh') pushToast('error', message)
      }
    } finally {
      setInitialLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    bootstrap('mount')
  }, [])

  // Lazy activity loading: when the Activity tab opens, while it is open its
  // host/limit filters change, and again after reconnecting.
  const hasOverview = overview !== null
  useEffect(() => {
    if (tab === 'activity' && !offline && hasOverview) loadActivityRef.current(activityHost, activityLimit)
  }, [tab, offline, hasOverview, activityHost, activityLimit])

  const updateCommandForm = patch => setCommandForm(prev => {
    const changes = typeof patch === 'function' ? patch(prev) : patch
    return Object.assign({}, prev, changes)
  })

  // Keep the lifted command-runner choices valid as hosts come and go, and drop
  // an Activity host filter that no longer matches any overview host.
  useEffect(() => {
    if (!overview) return
    const list = overview.hosts
    const valid = new Set(list.map(hostRef).filter(Boolean))
    const groupSet = new Set(list.map(host => asText(host.group)).filter(Boolean))
    const tagSet = new Set()
    for (const host of list) {
      for (const item of asArray(host.tags)) {
        const text = asText(item)
        if (text) tagSet.add(text)
      }
    }
    setCommandForm(prev => {
      const selected = prev.selectedHosts.filter(ref => valid.has(ref))
      const group = prev.group && !groupSet.has(prev.group) ? '' : prev.group
      const tag = prev.tag && !tagSet.has(prev.tag) ? '' : prev.tag
      if (selected.length === prev.selectedHosts.length && group === prev.group && tag === prev.tag) return prev
      return Object.assign({}, prev, { selectedHosts: selected, group: group, tag: tag })
    })
  }, [overview])

  useEffect(() => {
    if (!overview || !activityHost) return
    const known = overview.hosts.some(host => hostRef(host) === activityHost || asText(host.name) === activityHost || asText(host.address) === activityHost)
    if (!known) setActivityHost('')
  }, [overview, activityHost])

  // ---- Connect (may launch Tamio and wait up to ~20s) ---------------------
  const connect = () => {
    if (busyRef.current.has('connect')) return
    markBusy('connect', true)
    setLoadError('')
    const request = ++overviewReqRef.current
    callApi('connect').then(fresh => {
      if (request !== overviewReqRef.current) return
      if (isObject(fresh)) setStatus(fresh)
      const ready = !!(fresh && isObject(fresh.socket) && fresh.socket.connected)
      if (!ready) {
        setOffline(true)
        setOfflineReason(asText(fresh && isObject(fresh.mcp) ? fresh.mcp.message : ''))
        pushToast('error', t('connectNotReady'))
        return undefined
      }
      return reloadOverview(request)
    }).then(applied => {
      if (!applied) return
      pushToast('success', t('connectedToast'))
      const filter = filterRef.current
      // While the Activity tab is open the offline->online effect reloads it;
      // reload here only when it was loaded earlier but is not the active tab.
      if (tabRef.current !== 'activity' && activityRef.current.status !== 'idle') {
        loadActivityRef.current(filter.host, filter.limit)
      }
    }).catch(err => {
      if (request !== overviewReqRef.current) return
      if (err && err.code === 'TAMIO_UNAVAILABLE') handleUnavailableRef.current(err)
      else pushToast('error', errorMessage(err, t))
    }).finally(() => { markBusy('connect', false) })
  }

  // ---- Refresh helpers after mutations ------------------------------------
  const reloadWithToast = () => {
    if (!mountedRef.current) return
    reloadOverview().catch(err => {
      const message = reportError(err)
      if (!(err && err.code === 'TAMIO_UNAVAILABLE')) pushToast('error', message)
    })
  }

  const afterRunReload = () => {
    reloadWithToast()
    const current = activityRef.current
    const filter = filterRef.current
    if (current && current.status !== 'idle' && !offlineRef.current) {
      loadActivityRef.current(filter.host, filter.limit)
    }
  }

  const copyWithToast = text => {
    return writeClipboard(text).then(ok => {
      pushToast(ok ? 'success' : 'error', t(ok ? 'copied' : 'copyFailedManual'))
      return ok
    })
  }

  // A restart returns before DSH finishes negotiating. Follow only transient
  // states, without reloading hosts or reopening the Tamio socket.
  const mcpState = status?.mcp?.status?.state
  useEffect(() => {
    if (mcpState !== 'connecting' && mcpState !== 'reconnecting') return
    let cancelled = false
    let timer
    const poll = async () => {
      try {
        const fresh = await callApi('status')
        if (cancelled || !isObject(fresh?.mcp)) return
        setStatus(prev => ({ ...prev, mcp: fresh.mcp }))
        if (fresh.mcp.status?.state === mcpState) timer = setTimeout(poll, 2500)
      } catch {
        // Manual refresh remains available after a Host/network error.
      }
    }
    timer = setTimeout(poll, 1000)
    return () => { cancelled = true; clearTimeout(timer) }
  }, [mcpState])

  // ---- MCP actions ---------------------------------------------------------
  const restartMcp = () => {
    if (busyRef.current.has('mcp.restart')) return
    markBusy('mcp.restart', true)
    setMcpTest(null)
    setMcpActionError('')
    callApi('mcp.restart').then(fresh => {
      if (isObject(fresh)) setStatus(fresh)
      pushToast('success', t('mcpRestarted'))
    }).catch(err => {
      const message = reportError(err)
      setMcpActionError(message)
      if (!(err && err.code === 'TAMIO_UNAVAILABLE')) pushToast('error', message)
    }).finally(() => { markBusy('mcp.restart', false) })
  }

  const testMcp = () => {
    if (busyRef.current.has('mcp.test')) return
    markBusy('mcp.test', true)
    setMcpActionError('')
    callApi('mcp.test').then(result => {
      setMcpTest({ kind: 'result', data: isObject(result) ? result : { ok: false } })
    }).catch(err => {
      const message = reportError(err)
      setMcpTest({ kind: 'error', message: message })
    }).finally(() => { markBusy('mcp.test', false) })
  }

  // ---- Server mutations ----------------------------------------------------
  const submitHost = async (payload, mode, editingHost) => {
    try {
      if (mode === 'edit') await callApi('host.update', payload)
      else await callApi('host.add', payload)
    } catch (err) {
      if (err && err.code === 'TAMIO_UNAVAILABLE') handleUnavailableRef.current(err)
      throw new Error(errorMessage(err, t))
    }
    const name = asText(payload.name) || asText(payload.address)
    pushToast('success', t(mode === 'edit' ? 'hostUpdated' : 'hostAdded', { name: name }))
    setModal(null)
    reloadWithToast()
  }

  const deleteHost = host => {
    const name = hostLabel(host, t)
    setConfirm({
      title: t('hostDeleteTitle'),
      message: t('hostDeleteConfirm', { name: name, endpoint: hostEndpoint(host) }),
      confirmLabel: t('delete'),
      busyLabel: t('deleting'),
      tone: 'danger',
      onConfirm: async () => {
        await callApi('host.remove', { host: hostRef(host) })
        pushToast('success', t('hostDeleted', { name: name }))
        setConfirm(null)
        reloadWithToast()
      },
    })
  }

  // ---- Snippet mutations ---------------------------------------------------
  const submitSnippet = async (payload, mode, existing) => {
    try {
      if (mode === 'edit') await callApi('snippet.update', payload)
      else await callApi('snippet.add', payload)
    } catch (err) {
      if (err && err.code === 'TAMIO_UNAVAILABLE') handleUnavailableRef.current(err)
      throw new Error(errorMessage(err, t))
    }
    const name = asText(payload.name)
    pushToast('success', t(mode === 'edit' ? 'snippetUpdated' : 'snippetAdded', { name: name }))
    setModal(null)
    reloadWithToast()
  }

  const deleteSnippet = snippet => {
    const name = asText(snippet.name) || snippetRef(snippet)
    setConfirm({
      title: t('snippetDeleteTitle'),
      message: t('snippetDeleteConfirm', { name: name }),
      confirmLabel: t('delete'),
      busyLabel: t('deleting'),
      tone: 'danger',
      onConfirm: async () => {
        await callApi('snippet.remove', { snippet: snippetRef(snippet) })
        pushToast('success', t('snippetDeleted', { name: name }))
        setConfirm(null)
        reloadWithToast()
      },
    })
  }

  const useSnippetForCommand = snippet => {
    setCommandDraft(asText(snippet.code))
    setTab('command')
  }

  // ---- Identity mutations --------------------------------------------------
  const submitIdentity = async payload => {
    let created = null
    try {
      created = await callApi('identity.add', payload)
    } catch (err) {
      if (err && err.code === 'TAMIO_UNAVAILABLE') handleUnavailableRef.current(err)
      throw new Error(errorMessage(err, t))
    }
    const identity = isObject(created) ? created : { name: payload.name, publicKey: '' }
    setLastAddedIdentity(identity)
    pushToast('success', t('keyAddedToast', { name: identityLabel(identity, t) }))
    setModal(null)
    reloadWithToast()
  }

  const deleteIdentity = identity => {
    const name = identityLabel(identity, t)
    const usedBy = asArray(identity.usedBy).map(item => asText(item)).filter(Boolean)
    setConfirm({
      title: t('keyDeleteTitle'),
      message: usedBy.length > 0
        ? t('keyDeleteUsedBy', { name: name, hosts: usedBy.join(', ') })
        : t('keyDeleteUnused', { name: name }),
      confirmLabel: t('removeKey'),
      busyLabel: t('removing'),
      tone: 'danger',
      onConfirm: async () => {
        await callApi('identity.remove', { identity: identityRef(identity) })
        setLastAddedIdentity(prev => (prev && identityRef(prev) === identityRef(identity) ? null : prev))
        pushToast('success', t('keyDeleted', { name: name }))
        setConfirm(null)
        reloadWithToast()
      },
    })
  }

  // ---- Port forward mutations ---------------------------------------------
  const submitForward = async payload => {
    try {
      await callApi('forward.add', payload)
    } catch (err) {
      if (err && err.code === 'TAMIO_UNAVAILABLE') handleUnavailableRef.current(err)
      throw new Error(errorMessage(err, t))
    }
    pushToast('success', t('forwardAdded'))
    setModal(null)
    reloadWithToast()
  }

  const runForwardAction = (forward, action) => {
    const ref = forwardRef(forward)
    const key = 'forward:' + ref + ':' + action
    if (busyRef.current.has(key)) return
    markBusy(key, true)
    const op = action === 'start' ? 'forward.start' : 'forward.stop'
    callApi(op, { forward: ref }).then(() => {
      pushToast('success', t(action === 'start' ? 'forwardStarted' : 'forwardStoppedToast'))
      reloadWithToast()
    }).catch(err => {
      const message = reportError(err)
      if (!(err && err.code === 'TAMIO_UNAVAILABLE')) pushToast('error', message)
    }).finally(() => { markBusy(key, false) })
  }

  const deleteForward = forward => {
    const ref = forwardRef(forward)
    setConfirm({
      title: t('forwardDeleteTitle'),
      message: t('forwardDeleteConfirm', { mapping: forwardMapping(forward, t) }),
      confirmLabel: t('delete'),
      busyLabel: t('removing'),
      tone: 'danger',
      onConfirm: async () => {
        await callApi('forward.remove', { forward: ref })
        pushToast('success', t('forwardDeleted'))
        setConfirm(null)
        reloadWithToast()
      },
    })
  }

  // ---- Activity mutations --------------------------------------------------
  const submitActivity = async payload => {
    try {
      await callApi('activity.log', payload)
    } catch (err) {
      if (err && err.code === 'TAMIO_UNAVAILABLE') handleUnavailableRef.current(err)
      throw new Error(errorMessage(err, t))
    }
    pushToast('success', t('recordSaved'))
    setModal(null)
    const filter = filterRef.current
    loadActivityRef.current(filter.host, filter.limit)
  }

  // ---- Command runner ------------------------------------------------------
  const runCommand = payload => {
    if (busyRef.current.has('command.run')) return
    markBusy('command.run', true)
    setRunState({ status: 'running', results: [], error: '', command: payload.command, at: Date.now() })
    callApi('command.run', payload).then(data => {
      const results = asArray(data).filter(isObject)
      setRunState({ status: 'done', results: results, error: '', command: payload.command, at: Date.now() })
      const summary = summarizeRun(results, t)
      pushToast(summary.tone, summary.message)
      afterRunReload()
    }).catch(err => {
      const message = reportError(err)
      setRunState({ status: 'error', results: [], error: message, command: payload.command, at: Date.now() })
    }).finally(() => { markBusy('command.run', false) })
  }

  // ---- Modal openers -------------------------------------------------------
  const goToServers = () => { setModal(null); setTab('servers') }
  const openExport = (visibleHosts, total, filtered) => {
    const hosts = visibleHosts.map(hostRef).filter(Boolean)
    if (hosts.length === 0) return
    setModal({
      type: 'export',
      scope: { hosts: hosts, count: hosts.length, total: total, filtered: !!filtered },
    })
  }

  // ---- Render --------------------------------------------------------------
  const hosts = overview ? overview.hosts : []
  const identities = overview ? overview.identities : []
  const snippets = overview ? overview.snippets : []
  const forwards = overview ? overview.portForwards : []
  const badge = connectionBadge(status, offline)
  const connecting = busyKeys.has('connect')
  const activityCountable = activity.status === 'ready' || activity.status === 'loading'
  const tabDefs = [
    { id: 'servers', labelKey: 'tabServers', icon: IconServer, count: overview ? hosts.length : undefined },
    { id: 'command', labelKey: 'tabCommand', icon: IconTerminal, count: undefined },
    { id: 'snippets', labelKey: 'tabSnippets', icon: IconSnippets, count: overview ? snippets.length : undefined },
    { id: 'keys', labelKey: 'tabKeys', icon: IconKey, count: overview ? identities.length : undefined },
    { id: 'forwards', labelKey: 'tabForwards', icon: IconForward, count: overview ? forwards.length : undefined },
    { id: 'activity', labelKey: 'tabActivity', icon: IconActivity, count: activityCountable ? asArray(activity.entries).length : undefined },
  ]

  const handleTabKey = (event, index) => {
    let nextIndex = -1
    if (event.key === 'ArrowLeft') nextIndex = (index + tabDefs.length - 1) % tabDefs.length
    else if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabDefs.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = tabDefs.length - 1
    if (nextIndex < 0) return
    event.preventDefault()
    const next = tabDefs[nextIndex]
    const tablist = event.currentTarget.parentElement
    if (tablist) {
      const buttons = tablist.querySelectorAll('[role="tab"]')
      if (buttons[nextIndex] && typeof buttons[nextIndex].focus === 'function') buttons[nextIndex].focus()
    }
    setTab(next.id)
  }

  const head = h('header', { className: 'dsh-tamio-head' },
    h('div', { className: 'dsh-tamio-titleBlock' },
      h('h1', { className: 'dsh-tamio-title' }, t('appTitle')),
      h('p', { className: 'dsh-tamio-subtitle' }, t('subtitle'))),
    h('div', { className: 'dsh-tamio-headActions' },
      h(Badge, { tone: badge.tone, dot: true }, t(badge.key)),
      h(Button, {
        variant: 'outline', size: 'md', icon: h(IconRefresh, { size: 14 }),
        busy: refreshing, disabled: initialLoading || connecting,
        onClick: () => Promise.resolve(bootstrap('refresh')).catch(() => {}),
      }, refreshing ? t('refreshing') : t('refresh'))))

  let main = null
  if (initialLoading) {
    main = h(React.Fragment, null,
      h('div', { className: 'dsh-tamio-loading', role: 'status', 'aria-live': 'polite' },
        h(Spinner, { size: 20 }), h('span', null, t('loading'))),
      h('div', { className: 'dsh-tamio-skeleton', 'aria-hidden': 'true' },
        [0, 1, 2].map(index => h('div', { key: index, className: 'dsh-tamio-skelCard' },
          h('span', { className: 'dsh-tamio-skelLine dsh-tamio-skelLine--title' }),
          h('span', { className: 'dsh-tamio-skelLine' }),
          h('span', { className: 'dsh-tamio-skelLine dsh-tamio-skelLine--short' })))))
  } else if (offline) {
    main = h(React.Fragment, null,
      h(OfflinePanel, {
        t: t, status: status, offlineReason: offlineReason, busyKeys: busyKeys,
        refreshing: refreshing, onConnect: connect,
        onRetry: () => Promise.resolve(bootstrap('refresh')).catch(() => {}),
      }),
      h(ApprovalHint, { t: t }))
  } else if (loadError && !overview) {
    main = h('div', { className: 'dsh-tamio-card dsh-tamio-card--pad' },
      h(Alert, {
        tone: 'error',
        action: h(Button, {
          variant: 'outline', size: 'sm', busy: refreshing,
          onClick: () => Promise.resolve(bootstrap('refresh')).catch(() => {}),
        }, refreshing ? t('retrying') : t('retry')),
      },
      h('strong', { className: 'dsh-tamio-alertTitle' }, t('loadErrorTitle')),
      h('p', { className: 'dsh-tamio-alertText' }, loadError)))
  } else if (!overview) {
    main = h(LoadingBlock, { label: t('loading') })
  } else {
    main = h(React.Fragment, null,
      loadError
        ? h(Alert, {
          tone: 'error',
          action: h(Button, {
            variant: 'outline', size: 'sm', busy: refreshing,
            onClick: () => Promise.resolve(bootstrap('refresh')).catch(() => {}),
          }, refreshing ? t('retrying') : t('retry')),
        }, h('p', { className: 'dsh-tamio-alertText' }, loadError))
        : null,
      h(McpCard, {
        t: t, status: status, busyKeys: busyKeys, onRestart: restartMcp, onTest: testMcp,
        testState: mcpTest, actionError: mcpActionError,
      }),
      h(ApprovalHint, { t: t }),
      h('div', { className: 'dsh-tamio-tabsWrap' },
        h('div', { className: 'dsh-tamio-tabs', role: 'tablist', 'aria-label': t('tabsLabel') },
          tabDefs.map((item, index) => h('button', {
            key: item.id,
            type: 'button',
            role: 'tab',
            id: 'dsh-tamio-tab-' + item.id,
            'aria-selected': tab === item.id ? 'true' : 'false',
            'aria-controls': 'dsh-tamio-panel-' + item.id,
            tabIndex: tab === item.id ? 0 : -1,
            className: 'dsh-tamio-tab',
            onClick: () => setTab(item.id),
            onKeyDown: event => handleTabKey(event, index),
          },
          h(item.icon, { size: 14 }),
          h('span', null, t(item.labelKey)),
          typeof item.count === 'number'
            ? h('span', { className: 'dsh-tamio-tabCount', 'aria-hidden': 'true' }, String(item.count))
            : null)))),
      h('div', {
        role: 'tabpanel',
        id: 'dsh-tamio-panel-' + tab,
        'aria-labelledby': 'dsh-tamio-tab-' + tab,
        className: 'dsh-tamio-panel',
      },
      tab === 'servers'
        ? h(ServersTab, {
          t: t, hosts: hosts, identities: identities, reportError: reportError,
          onAdd: () => setModal({ type: 'host', mode: 'add' }),
          onEdit: host => setModal({ type: 'host', mode: 'edit', host: host }),
          onDelete: deleteHost, onExport: openExport,
        })
        : null,
      tab === 'command'
        ? h(CommandTab, {
          t: t, hosts: hosts, snippets: snippets, form: commandForm, onFormChange: updateCommandForm,
          command: commandDraft, onCommandChange: setCommandDraft,
          runState: runState, onRun: runCommand, onGoServers: goToServers, reportError: reportError,
          onClearResults: () => setRunState({ status: 'idle', results: [], error: '', command: '', at: 0 }),
        })
        : null,
      tab === 'snippets'
        ? h(SnippetsTab, {
          t: t, snippets: snippets, onDelete: deleteSnippet, onUse: useSnippetForCommand,
          onAdd: () => setModal({ type: 'snippet', mode: 'add' }),
          onEdit: snippet => setModal({ type: 'snippet', mode: 'edit', snippet: snippet }),
          onRun: snippet => setModal({ type: 'snippetRun', snippet: snippet }),
        })
        : null,
      tab === 'keys'
        ? h(KeysTab, {
          t: t, identities: identities, onDelete: deleteIdentity, onCopy: copyWithToast,
          lastAdded: lastAddedIdentity, onDismissAdded: () => setLastAddedIdentity(null),
          onAdd: () => setModal({ type: 'keyAdd' }),
        })
        : null,
      tab === 'forwards'
        ? h(ForwardsTab, {
          t: t, forwards: forwards, hosts: hosts, busyKeys: busyKeys, onGoServers: goToServers,
          onAdd: () => setModal({ type: 'forwardAdd' }),
          onStart: forward => runForwardAction(forward, 'start'),
          onStop: forward => runForwardAction(forward, 'stop'),
          onDelete: deleteForward,
        })
        : null,
      tab === 'activity'
        ? h(ActivityTab, {
          t: t, hosts: hosts, activity: activity, activityHost: activityHost,
          onHostChange: setActivityHost, activityLimit: activityLimit, onLimitChange: setActivityLimit,
          onReload: () => { loadActivity(activityHost, activityLimit) },
          onRecord: () => setModal({ type: 'activity' }), onGoServers: goToServers,
        })
        : null))
  }

  let modalNode = null
  if (modal) {
    if (modal.type === 'host') {
      modalNode = h(HostModal, {
        key: 'host-' + modal.mode,
        t: t, mode: modal.mode, host: modal.host, identities: identities,
        onClose: () => setModal(null),
        onSubmit: payload => submitHost(payload, modal.mode, modal.host),
      })
    } else if (modal.type === 'export') {
      modalNode = h(ExportModal, {
        key: 'export', t: t, scope: modal.scope, onClose: () => setModal(null),
        writeClip: writeClipboard, reportError: reportError,
      })
    } else if (modal.type === 'snippet') {
      modalNode = h(SnippetModal, {
        key: 'snippet-' + modal.mode,
        t: t, mode: modal.mode, snippet: modal.snippet, onClose: () => setModal(null),
        onSubmit: payload => submitSnippet(payload, modal.mode, modal.snippet),
      })
    } else if (modal.type === 'snippetRun') {
      modalNode = h(SnippetRunModal, {
        key: 'snippet-run', t: t, snippet: modal.snippet, hosts: hosts, onClose: () => setModal(null),
        reportError: reportError, afterRun: afterRunReload, onGoServers: goToServers,
      })
    } else if (modal.type === 'keyAdd') {
      modalNode = h(KeyModal, {
        key: 'key-add', t: t, onClose: () => setModal(null), onSubmit: submitIdentity,
      })
    } else if (modal.type === 'forwardAdd') {
      modalNode = h(ForwardModal, {
        key: 'forward-add', t: t, hosts: hosts, onClose: () => setModal(null), onSubmit: submitForward,
      })
    } else if (modal.type === 'activity') {
      modalNode = h(RecordActivityModal, {
        key: 'record-activity', t: t, hosts: hosts, onClose: () => setModal(null), onSubmit: submitActivity,
      })
    }
  }

  const confirmNode = confirm
    ? h(ConfirmDialog, {
      key: 'confirm', t: t, title: confirm.title, message: confirm.message,
      confirmLabel: confirm.confirmLabel, busyLabel: confirm.busyLabel, tone: confirm.tone || 'danger',
      onClose: () => setConfirm(null), onConfirm: confirm.onConfirm, describeError: reportError,
    })
    : null

  const toastNode = h('div', {
    className: 'dsh-tamio-toasts', role: 'region', 'aria-label': t('notificationsLabel'), 'aria-live': 'polite',
  }, toasts.map(toast => h('div', {
    key: toast.id,
    className: 'dsh-tamio-toast dsh-tamio-toast--' + toast.tone,
    role: toast.tone === 'error' ? 'alert' : 'status',
  },
  h('span', { className: 'dsh-tamio-toastIcon', 'aria-hidden': 'true' },
    toast.tone === 'success' ? h(IconCheck, { size: 15 }) : toast.tone === 'error' ? h(IconWarning, { size: 15 }) : h(IconInfo, { size: 15 })),
  h('span', { className: 'dsh-tamio-toastText' }, toast.message),
  h('button', {
    type: 'button', className: 'dsh-tamio-toastClose', 'aria-label': t('dismiss'),
    onClick: () => dismissToast(toast.id),
  }, h(IconClose, { size: 12 })))))

  return h('div', { className: 'dsh-tamio-page' },
    h('style', null, CSS),
    h('div', { className: 'dsh-tamio-scroll' },
      h('div', { className: 'dsh-tamio-column' }, head, main)),
    modalNode,
    confirmNode,
    toastNode)
}

// Slot entry: the framework injects `t` bound to the tamio namespace; fall back
// to the dictionary bound in apply() if the seat is ever absent.
function TamioRoot(props) {
  const translate = props && typeof props.t === 'function' ? props.t : boundT
  if (typeof translate !== 'function') return null
  return h(TamioPage, { t: translate })
}
