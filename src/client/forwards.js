// Port forwards tab: running state, direction wording, start/stop/delete and
// the add-forward modal.

function forwardDirection(forward) {
  return asText(forward && forward.direction) === 'remote' ? 'remote' : 'local'
}

function forwardMapping(forward, t) {
  const bind = finiteNumber(forward.bindPort) !== null ? String(forward.bindPort) : '—'
  const targetPort = finiteNumber(forward.targetPort) !== null ? String(forward.targetPort) : '—'
  const targetHost = asText(forward.targetHost) || '—'
  if (forwardDirection(forward) === 'remote') {
    return (asText(forward.host) || t('forwardNoHost')) + ':' + bind + ' → ' + targetHost + ':' + targetPort
  }
  return 'localhost:' + bind + ' → ' + targetHost + ':' + targetPort
}

function ForwardsTab({ t, forwards, hosts, busyKeys, onAdd, onStart, onStop, onDelete, onGoServers }) {
  const list = useMemo(() => asArray(forwards).filter(forward => isObject(forward)), [forwards])
  const hostList = normalizeHosts(hosts)
  const hasHosts = hostList.length > 0

  if (list.length === 0) {
    return h(EmptyState, {
      icon: h(IconForward, { size: 20 }),
      title: t('forwardsEmptyTitle'),
      desc: t('forwardsEmptyDesc'),
      action: hasHosts
        ? h(Button, { variant: 'primary', icon: h(IconPlus, { size: 14 }), onClick: onAdd }, t('addForward'))
        : h(Button, { variant: 'outline', onClick: onGoServers }, t('goToServers')),
    })
  }

  return h(React.Fragment, null,
    h('div', { className: 'dsh-tamio-toolbar' },
      !hasHosts ? h('p', { className: 'dsh-tamio-note' }, t('noHostsForForward')) : null,
      h('div', { className: 'dsh-tamio-toolbarSpacer' }),
      h('div', { className: 'dsh-tamio-toolbarEnd' },
        h(Button, {
          variant: 'primary', size: 'sm', icon: h(IconPlus, { size: 13 }),
          disabled: !hasHosts, onClick: onAdd,
        }, t('addForward')))),
    h('ul', { className: 'dsh-tamio-list' },
      list.map((forward, index) => {
        const ref = forwardRef(forward) || ('forward-' + index)
        const running = forward.running === true
        const starting = busyKeys.has('forward:' + ref + ':start')
        const stopping = busyKeys.has('forward:' + ref + ':stop')
        const removing = busyKeys.has('forward:' + ref + ':remove')
        const busy = starting || stopping || removing
        const direction = forwardDirection(forward)
        const hostName = asText(forward.host) || t('forwardNoHost')
        const bindPort = finiteNumber(forward.bindPort) !== null ? String(forward.bindPort) : '—'
        const targetHost = asText(forward.targetHost) || '—'
        const targetPort = finiteNumber(forward.targetPort) !== null ? String(forward.targetPort) : '—'
        const mapping = forwardMapping(forward, t)
        const description = direction === 'remote'
          ? t('forwardRemoteDesc', { host: hostName, bindPort: bindPort, targetHost: targetHost, targetPort: targetPort })
          : t('forwardLocalDesc', { host: hostName, bindPort: bindPort, targetHost: targetHost, targetPort: targetPort })
        return h('li', { key: ref + '#' + index, className: 'dsh-tamio-card dsh-tamio-itemCard' },
          h('div', { className: 'dsh-tamio-itemTop' },
            h('div', { className: 'dsh-tamio-itemMain' },
              h('div', { className: 'dsh-tamio-titleRow' },
                h(Badge, { tone: running ? 'success' : 'neutral', dot: true }, running ? t('forwardRunning') : t('forwardStopped')),
                h(Badge, { tone: 'outline' }, direction === 'remote' ? t('forwardDirectionRemote') : t('forwardDirectionLocal')),
                h('span', { className: 'dsh-tamio-mono dsh-tamio-hostName' }, mapping)),
              h('p', { className: 'dsh-tamio-itemDesc' }, description)),
            h('div', { className: 'dsh-tamio-itemActions' },
              running
                ? h(Button, {
                  variant: 'outline', size: 'sm', icon: h(IconStop, { size: 12 }), busy: stopping,
                  disabled: starting || removing, onClick: () => onStop(forward),
                }, stopping ? t('stopping') : t('stop'))
                : h(Button, {
                  variant: 'outline', size: 'sm', icon: h(IconPlay, { size: 12 }), busy: starting,
                  disabled: stopping || removing, onClick: () => onStart(forward),
                }, starting ? t('starting') : t('start')),
              h(Button, {
                variant: 'danger', size: 'sm', busy: removing, disabled: starting || stopping,
                onClick: () => onDelete(forward),
              }, removing ? t('removing') : t('delete')))))
      })))
}

function ForwardModal({ t, hosts, onClose, onSubmit }) {
  const hostList = useMemo(() => normalizeHosts(hosts), [hosts])
  const [host, setHost] = useState(hostList.length > 0 ? hostRef(hostList[0]) : '')
  const [direction, setDirection] = useState('local')
  const [bindPort, setBindPort] = useState('')
  const [targetHost, setTargetHost] = useState('')
  const [targetPort, setTargetPort] = useState('')
  const [start, setStart] = useState(true)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const busyRef = useRef(false)
  const uid = React.useId()
  const formId = uid + '-forward-form'

  const clearError = field => setErrors(prev => {
    if (!prev[field]) return prev
    const next = Object.assign({}, prev)
    delete next[field]
    return next
  })

  const handleSubmit = event => {
    if (event && event.preventDefault) event.preventDefault()
    if (busyRef.current) return
    setFormError('')
    const next = {}
    const bindNumber = parseIntegerField(bindPort)
    const targetNumber = parseIntegerField(targetPort)
    const hostRefs = hostList.map(hostRef)
    if (!host || hostRefs.indexOf(host) < 0) next.host = t('hostRequired')
    if (bindNumber === null || bindNumber < 1 || bindNumber > 65535) next.bindPort = t('bindPortInvalid')
    if (!targetHost.trim()) next.targetHost = t('targetHostRequired')
    if (targetNumber === null || targetNumber < 1 || targetNumber > 65535) next.targetPort = t('targetPortInvalid')
    setErrors(next)
    if (Object.keys(next).length > 0) return
    const payload = {
      host: host,
      direction: direction === 'remote' ? 'remote' : 'local',
      bind_port: bindNumber,
      target_host: targetHost.trim(),
      target_port: targetNumber,
      start: !!start,
    }
    busyRef.current = true
    setBusy(true)
    Promise.resolve()
      .then(() => onSubmit(payload))
      .catch(err => setFormError(err && err.message ? err.message : t('errorGeneric')))
      .finally(() => { busyRef.current = false; setBusy(false) })
  }

  const footer = [
    h(Button, { key: 'cancel', variant: 'outline', disabled: busy, onClick: () => { if (!busyRef.current) onClose() } }, t('cancel')),
    h(Button, { key: 'submit', type: 'submit', form: formId, variant: 'primary', busy: busy }, busy ? t('saving') : t('addForward')),
  ]

  const selectedHost = hostList.find(item => hostRef(item) === host)
  const hostName = selectedHost ? hostLabel(selectedHost, t) : (host || '…')
  const previewDirection = direction === 'remote' ? hostName + ':' : 'localhost:'
  const preview = previewDirection + (bindPort || '…') + ' → ' + (targetHost || '…') + ':' + (targetPort || '…')

  return h(Modal, { t: t, title: t('addForwardTitle'), onClose: onClose, busy: busy, footer: footer, size: 'md' },
    h('form', { id: formId, className: 'dsh-tamio-form', onSubmit: handleSubmit, noValidate: true, autoComplete: 'off' },
      formError ? h(Alert, { tone: 'error' }, h('p', { className: 'dsh-tamio-alertText' }, formError)) : null,
      hostList.length === 0 ? h(Alert, { tone: 'warn' }, h('p', { className: 'dsh-tamio-alertText' }, t('noHostsForForward'))) : null,
      h(Field, { id: uid + '-forward-host', label: t('fieldHost'), required: true, error: errors.host },
        h(Select, {
          id: uid + '-forward-host', value: host, disabled: busy,
          'data-autofocus': 'true',
          onChange: event => { setHost(event.target.value); clearError('host') },
        },
        h('option', { value: '' }, t('chooseHost')),
        hostList.map(item => h('option', { key: hostRef(item), value: hostRef(item) },
          hostLabel(item, t) + ' · ' + hostEndpoint(item))))),
      h('div', { className: 'dsh-tamio-formSection' },
        h('span', { className: 'dsh-tamio-fieldLabel' }, t('forwardDirectionLabel')),
        h(Segmented, {
          label: t('forwardDirectionLabel'), name: uid + '-forward-direction', value: direction, disabled: busy,
          onChange: setDirection,
          options: [
            { value: 'local', label: t('forwardDirectionLocal') },
            { value: 'remote', label: t('forwardDirectionRemote') },
          ],
        }),
        h('p', { className: 'dsh-tamio-fieldHint' }, direction === 'remote' ? t('forwardRemoteHelp') : t('forwardLocalHelp')),
        h('p', { className: 'dsh-tamio-formActionsNote dsh-tamio-mono' }, preview)),
      h('div', { className: 'dsh-tamio-formGrid' },
        h(Field, { id: uid + '-forward-bind', label: t('fieldBindPort'), required: true, error: errors.bindPort },
          h('input', {
            id: uid + '-forward-bind', type: 'text', inputMode: 'numeric', className: 'dsh-tamio-input',
            value: bindPort, disabled: busy, placeholder: t('portPlaceholder'), autoComplete: 'off',
            onChange: event => { setBindPort(event.target.value); clearError('bindPort') },
          })),
        h(Field, { id: uid + '-forward-target-port', label: t('fieldTargetPort'), required: true, error: errors.targetPort },
          h('input', {
            id: uid + '-forward-target-port', type: 'text', inputMode: 'numeric', className: 'dsh-tamio-input',
            value: targetPort, disabled: busy, placeholder: t('portPlaceholder'), autoComplete: 'off',
            onChange: event => { setTargetPort(event.target.value); clearError('targetPort') },
          })),
        h(Field, { id: uid + '-forward-target-host', label: t('fieldTargetHost'), required: true, error: errors.targetHost, className: 'dsh-tamio-span2' },
          h('input', {
            id: uid + '-forward-target-host', type: 'text', className: 'dsh-tamio-input dsh-tamio-monoInput',
            value: targetHost, disabled: busy, placeholder: t('targetHostPlaceholder'), autoComplete: 'off', spellCheck: false,
            onChange: event => { setTargetHost(event.target.value); clearError('targetHost') },
          })),
        h('div', { className: 'dsh-tamio-span2' },
          h(Checkbox, {
            id: uid + '-forward-start', label: t('fieldStartNow'), checked: start,
            disabled: busy, onChange: setStart,
          })))))
}
