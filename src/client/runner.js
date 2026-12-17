// Run command tab: targets, command, sudo/timeout/concurrency/task, explicit
// waiting state and RunResult[] rendering. The in-flight request is owned by
// the page and is never aborted from here. Target selection and options are
// controlled by the page's `commandForm` state so leaving the tab (or an
// offline round-trip) never resets them to "All servers".

function CommandTab({
  t, hosts, snippets, form, onFormChange, command, onCommandChange, runState, onRun, onClearResults,
  onGoServers, reportError,
}) {
  const selection = useTargetSelection(hosts, {
    mode: form.targetMode,
    selected: form.selectedHosts,
    group: form.group,
    tag: form.tag,
    setMode: value => onFormChange({ targetMode: value }),
    setSelected: updater => onFormChange(prev => ({
      selectedHosts: typeof updater === 'function' ? updater(prev.selectedHosts) : updater,
    })),
    setGroup: value => onFormChange(prev => ({
      group: typeof value === 'function' ? value(prev.group) : value,
    })),
    setTag: value => onFormChange(prev => ({
      tag: typeof value === 'function' ? value(prev.tag) : value,
    })),
  })
  const [errors, setErrors] = useState({})
  const uid = React.useId()
  const running = runState && runState.status === 'running'
  const snippetList = asArray(snippets).filter(snippet => isObject(snippet) && snippetRef(snippet))
  const sudo = form.sudo === true
  const timeout = form.timeout
  const concurrency = form.concurrency
  const task = form.task

  const clearError = field => setErrors(prev => {
    if (!prev[field]) return prev
    const next = Object.assign({}, prev)
    delete next[field]
    return next
  })

  const insertSnippet = event => {
    const wanted = event.target.value
    const found = snippetList.find(snippet => snippetRef(snippet) === wanted)
    if (found) {
      onCommandChange(asText(found.code))
      clearError('command')
    }
  }

  const handleRun = () => {
    if (running) return
    const next = {}
    const built = buildTargets(selection)
    if (built.errorKey) next.target = t(built.errorKey)
    if (!command.trim()) next.command = t('commandRequired')
    const timeoutNumber = parseIntegerField(timeout)
    if (timeoutNumber === null || timeoutNumber < 1 || timeoutNumber > 3600) next.timeout = t('timeoutInvalid')
    const concurrencyNumber = parseIntegerField(concurrency)
    if (concurrencyNumber === null || concurrencyNumber < 1 || concurrencyNumber > 32) next.concurrency = t('concurrencyInvalid')
    setErrors(next)
    if (Object.keys(next).length > 0) return
    const payload = {
      targets: built.targets,
      command: command.trim(),
      sudo: !!sudo,
      timeout: timeoutNumber,
      concurrency: concurrencyNumber,
    }
    const taskText = task.trim()
    if (taskText) payload.task = taskText
    Promise.resolve().then(() => onRun(payload)).catch(error => {
      // onRun handles its own failures; this only keeps a thrown callback from
      // becoming an unhandled rejection.
      reportError(error)
    })
  }

  return h('div', { className: 'dsh-tamio-runGrid' },
    h('section', { className: 'dsh-tamio-card dsh-tamio-card--pad' },
      h('div', { className: 'dsh-tamio-form', role: 'form', 'aria-label': t('tabCommand') },
        h(TargetFields, {
          t: t, selection: selection, onGoServers: onGoServers, error: errors.target,
          disabled: running, idPrefix: uid + '-target',
        }),
        snippetList.length > 0
          ? h(Field, { id: uid + '-insert-snippet', label: t('insertSnippet') },
            h(Select, {
              id: uid + '-insert-snippet', value: '', disabled: running,
              onChange: insertSnippet,
            },
            h('option', { value: '' }, t('insertSnippet')),
            snippetList.map(snippet => h('option', { key: snippetRef(snippet), value: snippetRef(snippet) },
              asText(snippet.name) || snippetRef(snippet)))))
          : null,
        h(Field, { id: uid + '-command', label: t('commandLabel'), required: true, error: errors.command },
          h('textarea', {
            id: uid + '-command',
            className: 'dsh-tamio-textarea dsh-tamio-monoInput',
            rows: 5,
            placeholder: t('commandPlaceholder'),
            spellCheck: false,
            value: command,
            disabled: running,
            onChange: event => { onCommandChange(event.target.value); clearError('command') },
          })),
        h('div', { className: 'dsh-tamio-runOptions' },
          h(Field, { id: uid + '-timeout', label: t('fieldTimeout'), required: true, error: errors.timeout },
            h('input', {
              id: uid + '-timeout', type: 'text', inputMode: 'numeric', className: 'dsh-tamio-input',
              value: timeout, disabled: running,
              onChange: event => { onFormChange({ timeout: event.target.value }); clearError('timeout') },
            })),
          h(Field, { id: uid + '-concurrency', label: t('fieldConcurrency'), required: true, error: errors.concurrency },
            h('input', {
              id: uid + '-concurrency', type: 'text', inputMode: 'numeric', className: 'dsh-tamio-input',
              value: concurrency, disabled: running,
              onChange: event => { onFormChange({ concurrency: event.target.value }); clearError('concurrency') },
            })),
          h('div', { className: 'dsh-tamio-span2' },
            h(Checkbox, {
              label: t('fieldSudo'), checked: sudo, disabled: running,
              onChange: value => onFormChange({ sudo: value }),
            }))),
        h(Field, { id: uid + '-task', label: t('fieldTask'), hint: t('fieldTaskHint') },
          h('input', {
            id: uid + '-task', type: 'text', className: 'dsh-tamio-input', value: task, disabled: running,
            placeholder: t('taskPlaceholder'), autoComplete: 'off',
            onChange: event => onFormChange({ task: event.target.value }),
          })),
        h('div', { className: 'dsh-tamio-runActions' },
          h(Button, {
            variant: 'primary', icon: h(IconPlay, { size: 13 }), busy: !!running, onClick: handleRun,
            disabled: !!running, 'aria-disabled': running ? 'true' : undefined,
          }, running ? t('waitingTitle') : t('runButton'))))),
    runState && runState.status !== 'idle'
      ? h('section', { className: 'dsh-tamio-results', 'aria-live': 'polite', 'aria-busy': running ? 'true' : undefined },
        h('div', { className: 'dsh-tamio-resultsHead' },
          h('h2', { className: 'dsh-tamio-resultsTitle' }, t('resultsTitle')),
          runState.status === 'done'
            ? h('span', { className: 'dsh-tamio-note' }, t('resultsSummary', { count: asArray(runState.results).length }))
            : null,
          h(Button, { variant: 'ghost', size: 'sm', disabled: !!running, onClick: onClearResults }, t('resultsClear'))),
        running ? h(WaitingPanel, { t: t }) : null,
        runState.status === 'error'
          ? h(Alert, { tone: 'error' }, h('p', { className: 'dsh-tamio-alertText' }, runState.error || t('errorGeneric')))
          : null,
        runState.status === 'done' ? h(ResultsList, { t: t, results: runState.results }) : null)
      : null)
}
