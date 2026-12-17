// Servers tab: searchable, group-filtered cards with lazy live metrics, the
// add/edit modal, delete confirmation and the SSH config export modal.

function authKindLabel(auth, t) {
  switch (asText(auth)) {
    case 'key': return t('auth_key')
    case 'agent': return t('auth_agent')
    case 'password': return t('auth_password')
    case 'none': return t('auth_none')
    case 'missing': return t('auth_missing')
    default: return t('auth_unknown')
  }
}

function metricBarTone(percent) {
  if (percent === null) return ''
  if (percent >= 90) return ' dsh-tamio-barFill--error'
  if (percent >= 75) return ' dsh-tamio-barFill--warn'
  return ''
}

function MetricCard({ label, value, sub, percent }) {
  return h('div', { className: 'dsh-tamio-metric' },
    h('div', { className: 'dsh-tamio-metricHead' },
      h('span', { className: 'dsh-tamio-metricLabel' }, label),
      h('span', { className: 'dsh-tamio-metricValue' }, value)),
    typeof percent === 'number'
      ? h('div', { className: 'dsh-tamio-bar', role: 'presentation' },
        h('span', { className: 'dsh-tamio-barFill' + metricBarTone(percent), style: { display: 'block', width: String(percent) + '%' } }))
      : null,
    sub ? h('span', { className: 'dsh-tamio-metricSub' }, sub) : null)
}

function HostMetrics({ t, host, metrics }) {
  const disks = asArray(metrics.disks).filter(disk => isObject(disk))
  const rootDisk = disks.find(disk => asText(disk.mount) === '/') || (isObject(metrics.root) ? metrics.root : null)
  const cpuPercent = clampPercent(metrics.cpuPercent)
  const memoryPercent = clampPercent(metrics.memoryPercent)
  let rootPercent = clampPercent(metrics.rootDiskPercent)
  if (rootPercent === null && rootDisk) rootPercent = clampPercent(rootDisk.usedPercent)
  const cores = finiteNumber(metrics.cores)
  const usedBytes = formatBytes(metrics.memoryUsedBytes)
  const totalBytes = formatBytes(metrics.memoryTotalBytes)
  const swapBytes = formatBytes(metrics.swapUsedBytes)
  const memorySub = [
    usedBytes && totalBytes ? usedBytes + ' / ' + totalBytes : (totalBytes || usedBytes),
    swapBytes && finiteNumber(metrics.swapUsedBytes) > 0 ? t('metricSwap', { value: swapBytes }) : '',
  ].filter(Boolean).join(' · ')
  const rootSub = rootDisk
    ? ((asText(rootDisk.used) || asText(rootDisk.size))
      ? (asText(rootDisk.used) || '—') + ' / ' + (asText(rootDisk.size) || '—') : '')
    : ''
  const loadParts = asArray(metrics.load).slice(0, 3).map(value => {
    const number = finiteNumber(value)
    return number === null ? '' : number.toFixed(2)
  }).filter(Boolean)
  const uptime = formatUptime(metrics.uptimeSeconds, t)
  const downRate = formatRate(metrics.networkDownBytesPerSecond)
  const upRate = formatRate(metrics.networkUpBytesPerSecond)
  const networkValue = downRate && upRate ? t('metricNetworkRates', { down: downRate, up: upRate }) : (downRate || upRate || '—')
  const downTotal = formatBytes(metrics.trafficSinceBootDownBytes)
  const upTotal = formatBytes(metrics.trafficSinceBootUpBytes)
  const trafficSub = downTotal && upTotal ? t('metricTrafficSinceBoot', { down: downTotal, up: upTotal }) : ''
  const osName = asText(metrics.os) || '—'
  const hostname = asText(metrics.hostname)
  const updated = formatDate(metrics.updated)
  const endpoint = metrics.endpoint ? isObject(metrics.endpoint) ? metrics.endpoint : null : null
  const proxy = asText(host && host.proxyCommand) || asText(isObject(endpoint) ? endpoint.proxyCommand : '')

  return h(React.Fragment, null,
    h('div', { className: 'dsh-tamio-metricsGrid' },
      h(MetricCard, { label: t('metricCpu'), value: cpuPercent !== null ? t('percentValue', { value: formatPercent(metrics.cpuPercent) }) : '—', sub: cores !== null ? t('metricCores', { count: cores }) : '', percent: cpuPercent }),
      h(MetricCard, { label: t('metricMemory'), value: memoryPercent !== null ? t('percentValue', { value: formatPercent(metrics.memoryPercent) }) : '—', sub: memorySub, percent: memoryPercent }),
      h(MetricCard, { label: t('metricRootDisk'), value: rootPercent !== null ? t('percentValue', { value: formatPercent(rootDisk && clampPercent(metrics.rootDiskPercent) === null ? rootDisk.usedPercent : metrics.rootDiskPercent) }) : '—', sub: rootSub, percent: rootPercent }),
      h(MetricCard, { label: t('metricLoad'), value: loadParts.length > 0 ? loadParts.join(' · ') : '—', sub: '', percent: null }),
      h(MetricCard, { label: t('metricUptime'), value: uptime || '—', sub: '', percent: null }),
      h(MetricCard, { label: t('metricNetwork'), value: networkValue, sub: trafficSub, percent: null }),
      h(MetricCard, { label: t('metricOs'), value: osName, sub: hostname, percent: null })),
    disks.length > 0
      ? h('div', { className: 'dsh-tamio-disks' },
        h('h3', { className: 'dsh-tamio-sectionTitle' }, t('metricDisks')),
        disks.map((disk, index) => {
          const percent = clampPercent(disk.usedPercent)
          const mount = asText(disk.mount) || '—'
          const text = percent !== null
            ? t('metricDiskLine', {
              percent: t('percentValue', { value: formatPercent(disk.usedPercent) }),
              used: asText(disk.used) || '—',
              size: asText(disk.size) || '—',
            })
            : (asText(disk.used) || asText(disk.size) ? (asText(disk.used) || '—') + ' / ' + (asText(disk.size) || '—') : '—')
          return h('div', { key: mount + '#' + index, className: 'dsh-tamio-diskRow' },
            h('span', { className: 'dsh-tamio-diskName' }, mount),
            h('div', { className: 'dsh-tamio-diskBody' },
              percent !== null
                ? h('div', { className: 'dsh-tamio-bar' },
                  h('span', { className: 'dsh-tamio-barFill' + metricBarTone(percent), style: { display: 'block', width: String(percent) + '%' } }))
                : null,
              h('span', { className: 'dsh-tamio-diskText' }, text)))
        }))
      : null,
    updated ? h('p', { className: 'dsh-tamio-note' }, t('metricUpdated', { when: updated })) : null,
    h('div', { className: 'dsh-tamio-hostDetailMeta' },
      asText(host && host.keyType) ? h('span', null, t('hostKeyTypeLabel', { type: asText(host.keyType) })) : null,
      proxy ? h('span', null, t('hostProxyLabel') + ': ', h('code', { className: 'dsh-tamio-codeInline' }, proxy)) : null))
}

function ServersTab({ t, hosts, identities, onAdd, onEdit, onDelete, onExport, reportError }) {
  const hostList = useMemo(() => normalizeHosts(hosts), [hosts])
  const [search, setSearch] = useState('')
  const [groupFilter, setGroupFilter] = useState('all')
  const [expanded, setExpanded] = useState(() => new Set())
  const [details, setDetails] = useState({})
  const tokensRef = useRef({})
  const uid = React.useId()

  const groups = useMemo(() => uniqueStrings(hostList.map(host => asText(host.group)).filter(Boolean)).sort((a, b) => a.localeCompare(b)), [hostList])
  const hasUngrouped = hostList.some(host => !asText(host.group))
  useEffect(() => {
    if (groupFilter !== 'all' && groupFilter !== '__ungrouped__' && groups.indexOf(groupFilter) < 0) setGroupFilter('all')
    if (groupFilter === '__ungrouped__' && !hasUngrouped) setGroupFilter('all')
  }, [groups, hasUngrouped, groupFilter])

  const query = search.trim().toLowerCase()
  const visibleHosts = hostList.filter(host => {
    const grp = asText(host.group)
    if (groupFilter === '__ungrouped__') { if (grp) return false }
    else if (groupFilter !== 'all' && grp !== groupFilter) return false
    if (!query) return true
    const haystack = [asText(host.name), asText(host.address), asText(host.username), grp, asArray(host.tags).map(item => asText(item)).join(' '), asText(host.comment), asText(host.identity)].join(' ').toLowerCase()
    return haystack.indexOf(query) >= 0
  })
  const filtersActive = query !== '' || groupFilter !== 'all'

  const loadDetails = async (host, force) => {
    const ref = hostRef(host)
    if (!ref) return
    const token = {}
    tokensRef.current[ref] = token
    setDetails(prev => Object.assign({}, prev, { [ref]: { status: 'loading', data: prev[ref] ? prev[ref].data : null, error: '' } }))
    try {
      const data = await callApi('host.details', { host: ref })
      if (tokensRef.current[ref] !== token) return
      setDetails(prev => Object.assign({}, prev, { [ref]: { status: 'ready', data: isObject(data) ? data : {}, error: '' } }))
    } catch (err) {
      if (tokensRef.current[ref] !== token) return
      const message = reportError(err)
      if (err && err.code === 'TAMIO_UNAVAILABLE') return
      setDetails(prev => Object.assign({}, prev, { [ref]: { status: 'error', data: prev[ref] ? prev[ref].data : null, error: message } }))
    }
  }

  const toggleDetails = host => {
    const ref = hostRef(host)
    if (!ref) return
    const opening = !expanded.has(ref)
    setExpanded(prev => {
      const next = new Set(prev)
      if (next.has(ref)) next.delete(ref)
      else next.add(ref)
      return next
    })
    if (opening) {
      const cached = details[ref]
      if (!cached || cached.status === 'error') loadDetails(host, false)
    }
  }

  const clearFilters = () => { setSearch(''); setGroupFilter('all') }

  let content = null
  if (hostList.length === 0) {
    content = h(EmptyState, {
      icon: h(IconServer, { size: 20 }),
      title: t('serversEmptyTitle'),
      desc: t('serversEmptyDesc'),
      action: h(Button, { variant: 'primary', icon: h(IconPlus, { size: 14 }), onClick: onAdd }, t('addServer')),
    })
  } else if (visibleHosts.length === 0) {
    content = h(EmptyState, {
      icon: h(IconSearch, { size: 20 }),
      title: t('serversNoMatchTitle'),
      desc: t('serversNoMatchDesc'),
      action: h(Button, { variant: 'outline', onClick: clearFilters }, t('clearFilters')),
    })
  } else {
    content = h('ul', { className: 'dsh-tamio-list' },
      visibleHosts.map((host, index) => {
        const ref = hostRef(host)
        const isOpen = expanded.has(ref)
        const detailId = uid + '-host-' + index + '-details'
        const entry = details[ref] || null
        const entryData = entry && isObject(entry.data) ? entry.data : null
        const metrics = entryData && isObject(entryData.status) ? entryData.status : null
        const loading = !!entry && entry.status === 'loading'
        const lastConnectedRaw = asText(host.lastConnected)
        const lastConnected = lastConnectedRaw ? formatDate(lastConnectedRaw) : ''
        const authLabel = authKindLabel(host.auth, t)
        return h('li', { key: ref + '#' + index, className: 'dsh-tamio-card dsh-tamio-hostCard' },
          h('div', { className: 'dsh-tamio-hostTop' },
            h(IconButton, {
              label: t('hostDetailsToggle', { name: hostLabel(host, t) }),
              icon: h(IconChevronRight, { size: 14 }),
              className: 'dsh-tamio-expandBtn',
              'aria-expanded': isOpen ? 'true' : 'false',
              'aria-controls': detailId,
              onClick: () => toggleDetails(host),
            }),
            h('div', { className: 'dsh-tamio-hostMain' },
              h('div', { className: 'dsh-tamio-titleRow' },
                h('h3', { className: 'dsh-tamio-hostName' }, hostLabel(host, t)),
                asText(host.group) ? h(Badge, { tone: 'outline' }, asText(host.group)) : null,
                asArray(host.tags).map((tag, tagIndex) => asText(tag)
                  ? h(Badge, { key: asText(tag) + '#' + tagIndex, tone: 'neutral' }, '#' + asText(tag))
                  : null)),
              h('div', { className: 'dsh-tamio-hostMeta' },
                h('span', { className: 'dsh-tamio-hostMetaItem dsh-tamio-mono' }, hostEndpoint(host)),
                h('span', { className: 'dsh-tamio-hostMetaItem' }, t('fieldUsername') + ': ' + (asText(host.username) || '—')),
                h(Badge, { tone: 'neutral' }, authLabel + (asText(host.identity) ? ' · ' + asText(host.identity) : '')),
                h('span', { className: 'dsh-tamio-hostMetaItem' }, lastConnected ? t('hostLastConnected', { when: lastConnected }) : t('hostNeverConnected'))),
              asText(host.comment) ? h('p', { className: 'dsh-tamio-hostComment' }, asText(host.comment)) : null),
            h('div', { className: 'dsh-tamio-hostActions' },
              h(Button, { variant: 'outline', size: 'sm', onClick: () => onEdit(host) }, t('edit')),
              h(Button, { variant: 'danger', size: 'sm', onClick: () => onDelete(host) }, t('delete')))),
          isOpen
            ? h('div', { id: detailId, className: 'dsh-tamio-hostDetails' },
              h('div', { className: 'dsh-tamio-hostDetailsHead' },
                h('h4', { className: 'dsh-tamio-sectionTitle' }, t('metricsTitle')),
                h(Button, {
                  variant: 'outline', size: 'sm', icon: h(IconRefresh, { size: 12 }),
                  busy: loading, onClick: () => loadDetails(host, true),
                }, loading && !metrics ? t('metricsLoading') : t('metricsRefresh'))),
              entry && entry.status === 'error'
                ? h(Alert, {
                  tone: 'error',
                  action: h(Button, { variant: 'outline', size: 'sm', busy: loading, onClick: () => loadDetails(host, true) }, loading ? t('retrying') : t('retry')),
                }, h('p', { className: 'dsh-tamio-alertText' }, entry.error || t('errorGeneric')))
                : null,
              loading && !metrics ? h(LoadingBlock, { label: t('metricsLoading') }) : null,
              !loading && entry && entry.status === 'ready' && !metrics
                ? h('div', { className: 'dsh-tamio-formSection' },
                  h('p', { className: 'dsh-tamio-note' }, t('metricsUnavailable')),
                  h(Button, { variant: 'outline', size: 'sm', onClick: () => loadDetails(host, true) }, t('metricsRefresh')))
                : null,
              metrics ? h(HostMetrics, { t: t, host: host, metrics: metrics }) : null)
            : null)
      }))
  }

  return h(React.Fragment, null,
    h('div', { className: 'dsh-tamio-toolbar' },
      h('div', { className: 'dsh-tamio-search' },
        h('span', { className: 'dsh-tamio-searchIcon', 'aria-hidden': 'true' }, h(IconSearch, { size: 14 })),
        h('input', {
          type: 'search',
          className: 'dsh-tamio-input dsh-tamio-searchInput',
          placeholder: t('serversSearchPlaceholder'),
          'aria-label': t('serversSearchPlaceholder'),
          value: search,
          onChange: event => setSearch(event.target.value),
        })),
      h(Select, {
        'aria-label': t('serversGroupFilter'),
        value: groupFilter,
        onChange: event => setGroupFilter(event.target.value),
      },
      h('option', { value: 'all' }, t('serversGroupAll')),
      groups.map(group => h('option', { key: group, value: group }, group)),
      hasUngrouped ? h('option', { value: '__ungrouped__' }, t('serversGroupUngrouped')) : null),
      h('div', { className: 'dsh-tamio-toolbarEnd' },
        h(Button, { variant: 'outline', size: 'sm', icon: h(IconCopy, { size: 13 }), disabled: visibleHosts.length === 0, onClick: () => onExport(visibleHosts, hostList.length, filtersActive) }, t('exportSshConfig')),
        h(Button, { variant: 'primary', size: 'sm', icon: h(IconPlus, { size: 13 }), onClick: onAdd }, t('addServer')))),
    hostList.length > 0 ? h('p', { className: 'dsh-tamio-note', role: 'status' }, t('serversShown', { shown: visibleHosts.length, total: hostList.length })) : null,
    content)
}

function HostModal({ t, mode, host, identities, onClose, onSubmit }) {
  const editing = mode === 'edit' && isObject(host)
  const identityList = asArray(identities).filter(identity => isObject(identity) && identityRef(identity))
  const defaultIdentity = editing
    ? (matchIdentity(host, identityList) || (identityList.length === 1 ? identityRef(identityList[0]) : ''))
    : (identityList.length === 1 ? identityRef(identityList[0]) : '')
  const [name, setName] = useState(editing ? asText(host.name) : '')
  const [address, setAddress] = useState(editing ? asText(host.address) : '')
  const [port, setPort] = useState(editing ? String(hostPort(host)) : '22')
  const [username, setUsername] = useState(editing ? asText(host.username) : '')
  const [group, setGroup] = useState(editing ? asText(host.group) : '')
  const [tags, setTags] = useState(editing ? asArray(host.tags).map(item => asText(item)).filter(Boolean).join(', ') : '')
  const [comment, setComment] = useState(editing ? asText(host.comment) : '')
  const [proxy, setProxy] = useState(editing ? asText(host.proxyCommand) : '')
  const [authMode, setAuthMode] = useState(editing ? 'keep' : (identityList.length > 0 ? 'identity' : 'password'))
  const [identity, setIdentity] = useState(defaultIdentity)
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const busyRef = useRef(false)
  const uid = React.useId()
  const formId = uid + '-host-form'
  const clearError = field => setErrors(prev => {
    if (!prev[field]) return prev
    const next = Object.assign({}, prev)
    delete next[field]
    return next
  })

  const authOptions = editing
    ? [
      { value: 'keep', label: t('authKeep') },
      { value: 'identity', label: t('authIdentity') },
      { value: 'password', label: t('authPassword') },
      { value: 'none', label: t('authNoneOption') },
    ]
    : [
      { value: 'identity', label: t('authIdentity') },
      { value: 'password', label: t('authPassword') },
      { value: 'none', label: t('authNoneOption') },
      { value: 'later', label: t('authLater') },
    ]

  const changeAuthMode = value => {
    setAuthMode(value)
    if (value !== 'password') setPassword('')
    clearError('password')
    clearError('identity')
  }

  const handleSubmit = event => {
    if (event && event.preventDefault) event.preventDefault()
    if (busyRef.current) return
    setFormError('')
    const next = {}
    const portText = String(port).trim()
    const portNumber = /^\d+$/.test(portText) ? Number(portText) : NaN
    if (!address.trim()) next.address = t('addressRequired')
    if (!isFinite(portNumber) || portNumber < 1 || portNumber > 65535) next.port = t('portInvalid')
    if (authMode === 'password' && password.length === 0) next.password = t('passwordRequired')
    if (authMode === 'identity' && !identity) next.identity = t('identityRequired')
    setErrors(next)
    if (Object.keys(next).length > 0) return

    const payload = {
      address: address.trim(),
      port: portNumber,
      name: name.trim(),
      username: username.trim(),
      group: group.trim(),
      tags: parseTags(tags),
      comment: comment.trim(),
      proxy_command: proxy.trim(),
    }
    if (editing) {
      payload.host = hostRef(host)
    } else {
      // host.add treats omitted fields as defaults; keep the body minimal.
      for (const key of ['name', 'username', 'group', 'comment', 'proxy_command']) {
        if (!payload[key]) delete payload[key]
      }
      if (payload.tags.length === 0) delete payload.tags
    }
    if (authMode === 'password') payload.password = password
    else if (authMode === 'identity') payload.identity = identity
    else if (authMode === 'none') payload.auth = 'none'

    busyRef.current = true
    setBusy(true)
    Promise.resolve()
      .then(() => onSubmit(payload))
      .catch(err => setFormError(err && err.message ? err.message : t('errorGeneric')))
      .finally(() => { busyRef.current = false; setBusy(false) })
  }

  const footer = [
    h(Button, { key: 'cancel', variant: 'outline', disabled: busy, onClick: () => { if (!busyRef.current) onClose() } }, t('cancel')),
    h(Button, { key: 'submit', type: 'submit', form: formId, variant: 'primary', busy: busy }, busy ? t('saving') : (editing ? t('save') : t('addServer'))),
  ]

  const fieldId = suffix => uid + '-' + suffix
  const authHelp = authMode === 'none' ? t('authNoneOption') : authMode === 'later' || authMode === 'keep' ? '' : ''

  return h(Modal, { t: t, title: editing ? t('editHostTitle') : t('addHostTitle'), onClose: onClose, busy: busy, footer: footer, size: 'lg' },
    h('form', { id: formId, className: 'dsh-tamio-form', onSubmit: handleSubmit, noValidate: true, autoComplete: 'off' },
      formError ? h(Alert, { tone: 'error', className: 'dsh-tamio-formError' }, h('p', { className: 'dsh-tamio-alertText' }, formError)) : null,
      h('div', { className: 'dsh-tamio-formGrid' },
        h(Field, { id: fieldId('name'), label: t('fieldName') },
          h('input', {
            type: 'text', className: 'dsh-tamio-input', value: name, disabled: busy,
            placeholder: t('fieldNamePlaceholder'), 'data-autofocus': 'true', autoComplete: 'off',
            onChange: event => setName(event.target.value),
          })),
        h(Field, { id: fieldId('address'), label: t('fieldAddress'), required: true, error: errors.address },
          h('input', {
            type: 'text', className: 'dsh-tamio-input', value: address, disabled: busy,
            placeholder: t('fieldAddressPlaceholder'), autoComplete: 'off', spellCheck: false,
            onChange: event => { setAddress(event.target.value); clearError('address') },
          })),
        h(Field, { id: fieldId('port'), label: t('fieldPort'), required: true, error: errors.port },
          h('input', {
            type: 'text', inputMode: 'numeric', className: 'dsh-tamio-input', value: port, disabled: busy,
            autoComplete: 'off', onChange: event => { setPort(event.target.value); clearError('port') },
          })),
        h(Field, { id: fieldId('username'), label: t('fieldUsername') },
          h('input', {
            type: 'text', className: 'dsh-tamio-input', value: username, disabled: busy,
            placeholder: t('fieldUsernamePlaceholder'), autoComplete: 'off', spellCheck: false,
            onChange: event => setUsername(event.target.value),
          })),
        h(Field, { id: fieldId('group'), label: t('fieldGroup') },
          h('input', {
            type: 'text', className: 'dsh-tamio-input', value: group, disabled: busy,
            placeholder: t('fieldGroupPlaceholder'), autoComplete: 'off',
            onChange: event => setGroup(event.target.value),
          })),
        h(Field, { id: fieldId('tags'), label: t('fieldTags'), hint: t('fieldTagsHint') },
          h('input', {
            type: 'text', className: 'dsh-tamio-input', value: tags, disabled: busy,
            placeholder: t('fieldTagsPlaceholder'), autoComplete: 'off',
            onChange: event => setTags(event.target.value),
          }))),
      h('div', { className: 'dsh-tamio-formSection' },
        h('span', { className: 'dsh-tamio-fieldLabel' }, t('fieldAuthMode')),
        h(Segmented, {
          label: t('fieldAuthMode'), name: uid + '-auth', value: authMode, disabled: busy,
          onChange: changeAuthMode, options: authOptions,
        }),
        authHelp ? h('p', { className: 'dsh-tamio-fieldHint' }, authHelp) : null),
      authMode === 'identity'
        ? h(Field, {
          id: fieldId('identity'), label: t('fieldIdentity'), required: true, error: errors.identity,
          hint: identityList.length === 0 ? t('noIdentitiesHint') : undefined,
        }, h(Select, {
          id: fieldId('identity'), value: identity, disabled: busy || identityList.length === 0,
          'aria-invalid': errors.identity ? 'true' : undefined,
          onChange: event => { setIdentity(event.target.value); clearError('identity') },
        },
        h('option', { value: '' }, t('identityPlaceholder')),
        identityList.map(item => h('option', { key: identityRef(item), value: identityRef(item) },
          identityLabel(item, t) + ' · ' + (asText(item.keyType) || identityKindLabel(item.kind, t))))))
        : null,
      authMode === 'password'
        ? h(Field, { id: fieldId('password'), label: t('fieldPassword'), required: true, error: errors.password, hint: t('fieldPasswordHint') },
          h('input', {
            type: 'password', className: 'dsh-tamio-input', value: password, disabled: busy,
            autoComplete: 'new-password', spellCheck: false,
            onChange: event => { setPassword(event.target.value); clearError('password') },
          }))
        : null,
      h('div', { className: 'dsh-tamio-formGrid' },
        h(Field, { id: fieldId('proxy'), label: t('fieldProxyCommand'), hint: t('fieldProxyHint'), className: 'dsh-tamio-span2' },
          h('input', {
            type: 'text', className: 'dsh-tamio-input dsh-tamio-monoInput', value: proxy, disabled: busy,
            placeholder: t('fieldProxyPlaceholder'), autoComplete: 'off', spellCheck: false,
            onChange: event => setProxy(event.target.value),
          })),
        h(Field, { id: fieldId('comment'), label: t('fieldComment'), className: 'dsh-tamio-span2' },
          h('textarea', {
            className: 'dsh-tamio-textarea', rows: 2, value: comment, disabled: busy,
            placeholder: t('fieldCommentPlaceholder'),
            onChange: event => setComment(event.target.value),
          })))))
}

function ExportModal({ t, scope, onClose, writeClip, reportError }) {
  const [state, setState] = useState({ status: 'loading', text: '', error: '' })
  const [copyState, setCopyState] = useState('idle')
  const requestRef = useRef(0)
  const preRef = useRef(null)

  const load = () => {
    const req = ++requestRef.current
    setState({ status: 'loading', text: '', error: '' })
    setCopyState('idle')
    callApi('sshConfig', { hosts: scope.hosts }).then(data => {
      if (requestRef.current !== req) return
      setState({ status: 'ready', text: asText(isObject(data) ? data.text : ''), error: '' })
    }).catch(err => {
      if (requestRef.current !== req) return
      const message = reportError(err)
      if (err && err.code === 'TAMIO_UNAVAILABLE') return
      setState({ status: 'error', text: '', error: message })
    })
  }
  useEffect(() => { load() }, [])

  const copy = () => {
    if (state.status !== 'ready' || !state.text) return
    writeClip(state.text).then(ok => {
      setCopyState(ok ? 'copied' : 'failed')
      if (!ok && preRef.current) {
        try {
          const range = document.createRange()
          range.selectNodeContents(preRef.current)
          const selection = window.getSelection()
          if (selection) { selection.removeAllRanges(); selection.addRange(range) }
        } catch (error) { /* Selecting is best effort only. */ }
      }
    })
  }

  const footer = [
    h(Button, { key: 'close', variant: 'outline', onClick: onClose }, t('close')),
    h(Button, { key: 'copy', variant: 'primary', icon: h(IconCopy, { size: 13 }), disabled: state.status !== 'ready' || !state.text, onClick: copy }, t('exportCopy')),
  ]

  return h(Modal, { t: t, title: t('exportTitle'), onClose: onClose, busy: false, footer: footer, size: 'lg' },
    h('p', { className: 'dsh-tamio-modalIntro' }, scope.filtered ? t('exportScopeFiltered', { count: scope.count, total: scope.total }) : t('exportScopeAll', { count: scope.count })),
    state.status === 'loading' ? h(LoadingBlock, { label: t('exportLoading') }) : null,
    state.status === 'error'
      ? h(Alert, {
        tone: 'error',
        action: h(Button, { variant: 'outline', size: 'sm', onClick: load }, t('retry')),
      }, h('p', { className: 'dsh-tamio-alertText' }, state.error || t('errorGeneric')))
      : null,
    state.status === 'ready'
      ? (state.text
        ? h(React.Fragment, null,
          h('pre', { ref: preRef, className: 'dsh-tamio-codeBlock dsh-tamio-codeBlock--tall', tabIndex: 0, 'aria-label': t('exportTitle') }, state.text),
          h('p', { className: 'dsh-tamio-note', style: { marginTop: '8px' } }, t('exportNote')),
          copyState !== 'idle'
            ? h('p', {
              className: copyState === 'failed' ? 'dsh-tamio-note dsh-tamio-note--warn' : 'dsh-tamio-note',
              role: 'status',
              style: { marginTop: '4px' },
            }, copyState === 'copied' ? t('exportCopied') : t('exportCopyFailed'))
            : null)
        : h('p', { className: 'dsh-tamio-note' }, t('exportEmpty')))
      : null)
}
