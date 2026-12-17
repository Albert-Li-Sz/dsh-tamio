// Activity tab: lazily loaded log with filters, expandable details, steps and
// truncation notes, plus the modal for recording activity done outside Tamio.

function outcomeTone(outcome) {
  const text = asText(outcome).toLowerCase()
  if (!text) return 'neutral'
  if (text.indexOf('declin') >= 0 || text.indexOf('cancel') >= 0) return 'warn'
  if (/last:\s*(ok|reported|exit 0)\b/.test(text)) return 'success'
  if (/\bexit 0 on\b/.test(text) && !/exit [1-9]/.test(text)) return 'success'
  if (text === 'ok' || text === 'reported' || text === 'exit 0') return 'success'
  if (text.indexOf('fail') >= 0 || text.indexOf('error') >= 0 || /exit [1-9]/.test(text) || text.indexOf('timeout') >= 0) return 'error'
  return 'neutral'
}

function ActivityResultView({ t, result }) {
  const host = asText(result.host) || t('unnamed')
  const exit = exitCodeBadge(result.exitCode, t)
  const tail = asText(result.tail)
  const truncated = result.truncated === true || result.tailTruncated === true
  return h('li', { className: 'dsh-tamio-activityResult' },
    h('div', { className: 'dsh-tamio-activityResultHead' },
      h('span', { className: 'dsh-tamio-activityResultHost' }, host),
      h(Badge, { tone: exit.tone }, exit.text),
      truncated ? h(Badge, { tone: 'warn' }, t('resultTruncatedBadge')) : null),
    tail
      ? h('pre', { className: 'dsh-tamio-activityTail', tabIndex: 0 }, tail)
      : h('p', { className: 'dsh-tamio-note' }, t('activityNoOutput')),
    truncated ? h('p', { className: 'dsh-tamio-note dsh-tamio-note--warn' }, t('activityResultTruncated')) : null)
}

function ActivityStepView({ t, step, index }) {
  const dateText = formatDate(step.date)
  const outcome = asText(step.outcome)
  const tool = asText(step.tool)
  const detail = asText(step.detail)
  const results = asArray(step.results).filter(isObject)
  const truncated = step.truncated === true || step.detailTruncated === true || step.summaryTruncated === true || step.outcomeTruncated === true
  const resultsTruncated = step.resultsTruncated === true
  const summary = asText(step.summary) || t('unnamed')
  return h('li', { className: 'dsh-tamio-step' },
    h('div', { className: 'dsh-tamio-stepHead' },
      h('span', { className: 'dsh-tamio-note' }, t('activityStepNumber', { index: String(index + 1) })),
      tool ? h(Badge, { tone: 'info' }, tool) : null,
      outcome ? h(Badge, { tone: outcomeTone(outcome) }, outcome) : null,
      dateText ? h('span', { className: 'dsh-tamio-activityDate' }, dateText) : null),
    h('span', { className: 'dsh-tamio-stepSummary' }, summary),
    detail ? h('pre', { className: 'dsh-tamio-codeBlock dsh-tamio-codeBlock--short', tabIndex: 0 }, detail) : null,
    truncated ? h('p', { className: 'dsh-tamio-note dsh-tamio-note--warn' }, t('activityStepTruncated')) : null,
    results.length > 0
      ? h('ul', { className: 'dsh-tamio-list' },
        results.map((result, resultIndex) => h(ActivityResultView, {
          key: (asText(result.host) || 'result') + '#' + resultIndex,
          t: t,
          result: result,
        })))
      : null,
    resultsTruncated ? h('p', { className: 'dsh-tamio-note dsh-tamio-note--warn' }, t('activityResultsTruncated')) : null)
}

function ActivityEntryCard({ t, entry, expanded, onToggle }) {
  const uid = React.useId()
  const detailId = uid + '-activity-detail'
  const dateText = formatDate(entry.date) || '—'
  const dateIso = (() => {
    const date = new Date(entry.date)
    return isNaN(date.getTime()) ? undefined : date.toISOString()
  })()
  const hostNames = asArray(entry.hostNames).map(item => asText(item)).filter(Boolean)
  const results = asArray(entry.results).filter(isObject)
  const steps = asArray(entry.steps).filter(isObject)
  // `stepsOffset` counts the oldest steps omitted from the returned window, so
  // the first shown step keeps its original 1-based number in the sequence.
  const rawStepsOffset = finiteNumber(entry.stepsOffset)
  const stepsOffset = rawStepsOffset !== null && rawStepsOffset > 0 ? Math.floor(rawStepsOffset) : 0
  const outcome = asText(entry.outcome)
  const client = asText(entry.client)
  const tool = asText(entry.tool)
  const summary = asText(entry.summary) || t('activityNoSummary')
  const detail = asText(entry.detail)
  const task = asText(entry.task)
  const device = asText(entry.device)
  const detailTruncated = entry.detailTruncated === true
  const resultsTruncated = entry.resultsTruncated === true
  const stepsTruncated = entry.stepsTruncated === true
  const summaryTruncated = entry.summaryTruncated === true
  const outcomeTruncated = entry.outcomeTruncated === true

  return h('li', { className: 'dsh-tamio-card dsh-tamio-activityCard' },
    h('div', { className: 'dsh-tamio-activityHead' },
      h('div', { className: 'dsh-tamio-activityMain' },
        h('div', { className: 'dsh-tamio-activityTopRow' },
          h('time', { className: 'dsh-tamio-activityDate', dateTime: dateIso }, dateText),
          client ? h(Badge, { tone: 'outline' }, client) : null,
          tool ? h(Badge, { tone: 'info' }, tool) : null,
          outcome ? h(Badge, { tone: outcomeTone(outcome) }, outcome) : null),
        h('p', { className: 'dsh-tamio-activitySummary' }, summary),
        h('div', { className: 'dsh-tamio-activityMeta' },
          hostNames.length > 0
            ? h('span', { className: 'dsh-tamio-activityMetaItem' },
              h(IconServer, { size: 12 }), h('span', null, hostNames.join(', ')))
            : null,
          steps.length > 0
            ? h('span', { className: 'dsh-tamio-activityMetaItem' },
              h(IconActivity, { size: 12 }), h('span', null, t('activityStepsCount', { count: steps.length })))
            : null,
          task ? h('span', { className: 'dsh-tamio-activityMetaItem' }, t('activityTaskLabel', { task: task })) : null,
          device ? h('span', { className: 'dsh-tamio-activityMetaItem' }, t('activityDevice', { device: device })) : null)),
      h(Button, {
        variant: 'ghost', size: 'sm', icon: h(IconChevronDown, { size: 13 }),
        className: 'dsh-tamio-detailToggle',
        'aria-expanded': expanded ? 'true' : 'false',
        'aria-controls': detailId,
        onClick: onToggle,
      }, expanded ? t('activityHideDetails') : t('activityShowDetails'))),
    expanded
      ? h('div', { id: detailId, className: 'dsh-tamio-activityBody' },
        h('div', { className: 'dsh-tamio-activitySection' },
          h('h4', { className: 'dsh-tamio-activitySectionTitle' }, t('activityDetailLabel')),
          summaryTruncated ? h('p', { className: 'dsh-tamio-note dsh-tamio-note--warn' }, t('activitySummaryTruncated')) : null,
          outcomeTruncated ? h('p', { className: 'dsh-tamio-note dsh-tamio-note--warn' }, t('activityOutcomeTruncated')) : null,
          detail
            ? h('pre', { className: 'dsh-tamio-codeBlock dsh-tamio-codeBlock--short', tabIndex: 0 }, detail)
            : h('p', { className: 'dsh-tamio-note' }, t('activityNoDetail')),
          detailTruncated ? h('p', { className: 'dsh-tamio-note dsh-tamio-note--warn' }, t('activityDetailTruncated')) : null),
        results.length > 0 || resultsTruncated
          ? h('div', { className: 'dsh-tamio-activitySection' },
            h('h4', { className: 'dsh-tamio-activitySectionTitle' }, t('activityResultsLabel')),
            results.length > 0
              ? h('ul', { className: 'dsh-tamio-list' },
                results.map((result, index) => h(ActivityResultView, {
                  key: (asText(result.host) || 'result') + '#' + index,
                  t: t,
                  result: result,
                })))
              : null,
            resultsTruncated ? h('p', { className: 'dsh-tamio-note dsh-tamio-note--warn' }, t('activityResultsTruncated')) : null)
          : null,
        steps.length > 0 || stepsTruncated
          ? h('div', { className: 'dsh-tamio-activitySection' },
            h('h4', { className: 'dsh-tamio-activitySectionTitle' }, t('activityStepsLabel')),
            steps.length > 0
              ? h('ol', { className: 'dsh-tamio-steps', start: stepsOffset + 1 },
                steps.map((step, index) => h(ActivityStepView, {
                  key: 'step#' + (stepsOffset + index),
                  t: t,
                  step: step,
                  index: stepsOffset + index,
                })))
              : null,
            stepsTruncated ? h('p', { className: 'dsh-tamio-note dsh-tamio-note--warn' }, t('activityStepsTruncated')) : null)
          : null)
      : null)
}

function ActivityTab({
  t, hosts, activity, activityHost, onHostChange, activityLimit, onLimitChange,
  onReload, onRecord, onGoServers,
}) {
  const hostList = normalizeHosts(hosts)
  const entries = asArray(activity && activity.entries).filter(entry => isObject(entry))
  const status = activity && typeof activity.status === 'string' ? activity.status : 'idle'
  const loading = status === 'loading'
  const errorMessage = asText(activity && activity.errorMessage)
  const [expanded, setExpanded] = useState(() => new Set())
  const uid = React.useId()
  // Expand state follows the entry (id+position key), so reloading with another
  // host filter or limit never transfers expansion to a different entry.
  const entryKeys = entries.map((entry, index) => (asText(entry.id) || 'entry') + '#' + index)
  const toggle = key => setExpanded(prev => {
    const next = new Set(prev)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    return next
  })

  return h(React.Fragment, null,
    h('div', { className: 'dsh-tamio-toolbar' },
      h('div', { className: 'dsh-tamio-inlineField' },
        h('label', { className: 'dsh-tamio-fieldLabel', htmlFor: uid + '-activity-host' }, t('activityHostLabel')),
        h(Select, {
          id: uid + '-activity-host', value: activityHost,
          onChange: event => onHostChange(event.target.value),
        },
        h('option', { value: '' }, t('activityHostAll')),
        hostList.map(host => h('option', { key: hostRef(host), value: hostRef(host) }, hostLabel(host, t))))),
      h('div', { className: 'dsh-tamio-inlineField' },
        h('label', { className: 'dsh-tamio-fieldLabel', htmlFor: uid + '-activity-limit' }, t('activityLimitLabel')),
        h(Select, {
          id: uid + '-activity-limit', value: String(activityLimit),
          onChange: event => onLimitChange(Number(event.target.value)),
        },
        [25, 50, 100].map(value => h('option', { key: value, value: String(value) }, t('activityLimitOption', { count: value }))))),
      h('div', { className: 'dsh-tamio-toolbarEnd' },
        h(Button, { variant: 'outline', size: 'sm', icon: h(IconRefresh, { size: 13 }), busy: loading, onClick: onReload }, loading ? t('refreshing') : t('refresh')),
        h(Button, { variant: 'primary', size: 'sm', icon: h(IconPlus, { size: 13 }), onClick: onRecord }, t('recordActivity')))),
    loading && entries.length === 0 ? h(LoadingBlock, { label: t('activityLoading') }) : null,
    status === 'error' && errorMessage
      ? h(Alert, {
        tone: 'error',
        action: h(Button, { variant: 'outline', size: 'sm', busy: loading, onClick: onReload }, loading ? t('retrying') : t('retry')),
      }, h('p', { className: 'dsh-tamio-alertText' }, errorMessage))
      : null,
    status === 'ready' && entries.length === 0
      ? h(EmptyState, {
        icon: h(IconActivity, { size: 20 }),
        title: t('activityEmptyTitle'),
        desc: t('activityEmptyDesc'),
        action: hostList.length > 0
          ? h(Button, { variant: 'primary', icon: h(IconPlus, { size: 14 }), onClick: onRecord }, t('recordActivity'))
          : h(Button, { variant: 'outline', onClick: onGoServers }, t('goToServers')),
      })
      : null,
    entries.length > 0
      ? h('ul', { className: 'dsh-tamio-list', 'aria-busy': loading ? 'true' : undefined },
        entries.map((entry, index) => h(ActivityEntryCard, {
          key: entryKeys[index],
          t: t,
          entry: entry,
          expanded: expanded.has(entryKeys[index]),
          onToggle: () => toggle(entryKeys[index]),
        })))
      : null)
}

function RecordActivityModal({ t, hosts, onClose, onSubmit }) {
  const hostList = useMemo(() => normalizeHosts(hosts), [hosts])
  const [selected, setSelected] = useState([])
  const [summary, setSummary] = useState('')
  const [details, setDetails] = useState('')
  const [commands, setCommands] = useState('')
  const [task, setTask] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const busyRef = useRef(false)
  const uid = React.useId()
  const formId = uid + '-activity-form'
  const selectedSet = useMemo(() => new Set(selected), [selected])

  const clearError = field => setErrors(prev => {
    if (!prev[field]) return prev
    const next = Object.assign({}, prev)
    delete next[field]
    return next
  })
  const toggleHost = (ref, on) => {
    setSelected(prev => on ? uniqueStrings(prev.concat([ref])) : prev.filter(item => item !== ref))
    clearError('hosts')
  }

  const handleSubmit = event => {
    if (event && event.preventDefault) event.preventDefault()
    if (busyRef.current) return
    setFormError('')
    const valid = new Set(hostList.map(hostRef))
    const chosen = selected.filter(ref => valid.has(ref))
    const next = {}
    if (chosen.length === 0) next.hosts = t('recordHostsRequired')
    if (!summary.trim()) next.summary = t('recordSummaryRequired')
    setErrors(next)
    if (Object.keys(next).length > 0) return
    const payload = { hosts: chosen, summary: summary.trim() }
    if (details.trim()) payload.details = details.trim()
    const commandList = splitCommandLines(commands)
    if (commandList.length > 0) payload.commands = commandList
    if (task.trim()) payload.task = task.trim()
    busyRef.current = true
    setBusy(true)
    Promise.resolve()
      .then(() => onSubmit(payload))
      .catch(err => setFormError(err && err.message ? err.message : t('errorGeneric')))
      .finally(() => { busyRef.current = false; setBusy(false) })
  }

  const footer = [
    h(Button, { key: 'cancel', variant: 'outline', disabled: busy, onClick: () => { if (!busyRef.current) onClose() } }, t('cancel')),
    h(Button, { key: 'submit', type: 'submit', form: formId, variant: 'primary', busy: busy }, busy ? t('recordSaving') : t('recordActivity')),
  ]

  return h(Modal, { t: t, title: t('recordTitle'), onClose: onClose, busy: busy, footer: footer, size: 'lg' },
    h('p', { className: 'dsh-tamio-modalIntro' }, t('recordDesc')),
    h('form', { id: formId, className: 'dsh-tamio-form', onSubmit: handleSubmit, noValidate: true, autoComplete: 'off' },
      formError ? h(Alert, { tone: 'error' }, h('p', { className: 'dsh-tamio-alertText' }, formError)) : null,
      h(Alert, { tone: 'warn' }, h('p', { className: 'dsh-tamio-alertText' }, t('recordSecretWarning'))),
      h('div', { className: 'dsh-tamio-formSection', role: 'group', 'aria-label': t('recordHostsLabel') },
        h('span', { className: 'dsh-tamio-fieldLabel' }, t('recordHostsLabel'),
          h('span', { className: 'dsh-tamio-required', 'aria-hidden': 'true' }, '*')),
        hostList.length === 0
          ? h('p', { className: 'dsh-tamio-note' }, t('recordNoHosts'))
          : h('div', { className: 'dsh-tamio-checkList' },
            hostList.map(host => {
              const ref = hostRef(host)
              return h('label', { key: ref, className: 'dsh-tamio-checkRow' },
                h('input', {
                  type: 'checkbox', className: 'dsh-tamio-checkbox',
                  checked: selectedSet.has(ref), disabled: busy,
                  onChange: event => toggleHost(ref, event.target.checked),
                }),
                h('span', { className: 'dsh-tamio-checkRowMain' },
                  h('span', { className: 'dsh-tamio-checkRowName' }, hostLabel(host, t)),
                  h('span', { className: 'dsh-tamio-checkRowMeta' },
                    hostEndpoint(host) + (asText(host.group) ? ' · ' + asText(host.group) : ''))))
            })),
        errors.hosts ? h('p', { className: 'dsh-tamio-fieldError', role: 'alert' }, errors.hosts) : null),
      h(Field, { id: uid + '-activity-summary', label: t('recordSummaryLabel'), required: true, error: errors.summary },
        h('input', {
          id: uid + '-activity-summary', type: 'text', className: 'dsh-tamio-input',
          value: summary, disabled: busy, placeholder: t('recordSummaryPlaceholder'),
          'data-autofocus': 'true', autoComplete: 'off',
          onChange: event => { setSummary(event.target.value); clearError('summary') },
        })),
      h(Field, { id: uid + '-activity-details', label: t('recordDetailsLabel') },
        h('textarea', {
          id: uid + '-activity-details', className: 'dsh-tamio-textarea', rows: 3,
          value: details, disabled: busy, placeholder: t('recordDetailsPlaceholder'),
          onChange: event => setDetails(event.target.value),
        })),
      h(Field, { id: uid + '-activity-commands', label: t('recordCommandsLabel'), hint: t('recordCommandsHint') },
        h('textarea', {
          id: uid + '-activity-commands', className: 'dsh-tamio-textarea dsh-tamio-monoInput', rows: 3,
          value: commands, disabled: busy, placeholder: t('recordCommandsPlaceholder'),
          spellCheck: false, onChange: event => setCommands(event.target.value),
        })),
      h(Field, { id: uid + '-activity-task', label: t('recordTaskLabel'), hint: t('recordTaskHint') },
        h('input', {
          id: uid + '-activity-task', type: 'text', className: 'dsh-tamio-input',
          value: task, disabled: busy, placeholder: t('recordTaskPlaceholder'), autoComplete: 'off',
          onChange: event => setTask(event.target.value),
        }))))
}
