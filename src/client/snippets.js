// Snippets tab: searchable cards with collapsed code, add/edit modal, delete
// confirmation, "Use in command runner" and the run-snippet dialog.

function SnippetsTab({ t, snippets, onAdd, onEdit, onDelete, onUse, onRun }) {
  const list = useMemo(() => asArray(snippets).filter(snippet => isObject(snippet)), [snippets])
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState(() => new Set())
  const uid = React.useId()
  const query = search.trim().toLowerCase()
  const visible = list.filter(snippet => {
    if (!query) return true
    const haystack = [asText(snippet.name), asText(snippet.group), asText(snippet.comment), asText(snippet.code)].join(' ').toLowerCase()
    return haystack.indexOf(query) >= 0
  })
  const toggle = key => setExpanded(prev => {
    const next = new Set(prev)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    return next
  })

  let content = null
  if (list.length === 0) {
    content = h(EmptyState, {
      icon: h(IconSnippets, { size: 20 }),
      title: t('snippetsEmptyTitle'),
      desc: t('snippetsEmptyDesc'),
      action: h(Button, { variant: 'primary', icon: h(IconPlus, { size: 14 }), onClick: onAdd }, t('addSnippet')),
    })
  } else if (visible.length === 0) {
    content = h(EmptyState, {
      icon: h(IconSearch, { size: 20 }),
      title: t('snippetsNoMatchTitle'),
      desc: t('snippetsNoMatchDesc'),
      action: h(Button, { variant: 'outline', onClick: () => setSearch('') }, t('clearFilters')),
    })
  } else {
    content = h('ul', { className: 'dsh-tamio-list' },
      visible.map((snippet, index) => {
        const ref = snippetRef(snippet) || ('snippet-' + index)
        const name = asText(snippet.name) || t('unnamed')
        const isOpen = expanded.has(ref)
        const codeId = uid + '-snippet-' + index + '-code'
        const code = asText(snippet.code)
        return h('li', { key: ref + '#' + index, className: 'dsh-tamio-card dsh-tamio-itemCard' },
          h('div', { className: 'dsh-tamio-itemTop' },
            h('div', { className: 'dsh-tamio-itemMain' },
              h('div', { className: 'dsh-tamio-titleRow' },
                h('h3', { className: 'dsh-tamio-itemTitle' }, name),
                asText(snippet.group) ? h(Badge, { tone: 'outline' }, asText(snippet.group)) : null),
              asText(snippet.comment) ? h('p', { className: 'dsh-tamio-itemDesc' }, asText(snippet.comment)) : null),
            h('div', { className: 'dsh-tamio-itemActions' },
              h(Button, { variant: 'outline', size: 'sm', icon: h(IconPlay, { size: 12 }), onClick: () => onRun(snippet) }, t('run')),
              h(Button, { variant: 'ghost', size: 'sm', onClick: () => onUse(snippet) }, t('useInRunner')),
              h(Button, { variant: 'ghost', size: 'sm', onClick: () => onEdit(snippet) }, t('edit')),
              h(Button, { variant: 'danger', size: 'sm', onClick: () => onDelete(snippet) }, t('delete')))),
          h('div', { className: 'dsh-tamio-codeArea', style: { marginTop: '8px' } },
            h('button', {
              type: 'button',
              className: 'dsh-tamio-disclosureBtn',
              'aria-expanded': isOpen ? 'true' : 'false',
              'aria-controls': codeId,
              onClick: () => toggle(ref),
            },
            h(IconChevronRight, { size: 13 }),
            h('span', null, isOpen ? t('snippetHideCode') : t('snippetShowCode'))),
            isOpen
              ? (code
                ? h('pre', { id: codeId, className: 'dsh-tamio-codeBlock', tabIndex: 0, 'aria-label': t('snippetCodeLabel', { name: name }) }, code)
                : h('p', { id: codeId, className: 'dsh-tamio-note' }, t('snippetNoCode')))
              : null))
      }))
  }

  return h(React.Fragment, null,
    list.length > 0
      ? h('div', { className: 'dsh-tamio-toolbar' },
        h('div', { className: 'dsh-tamio-search' },
          h('span', { className: 'dsh-tamio-searchIcon', 'aria-hidden': 'true' }, h(IconSearch, { size: 14 })),
          h('input', {
            type: 'search', className: 'dsh-tamio-input dsh-tamio-searchInput',
            placeholder: t('snippetsSearchPlaceholder'), 'aria-label': t('snippetsSearchPlaceholder'),
            value: search, onChange: event => setSearch(event.target.value),
          })),
        h('div', { className: 'dsh-tamio-toolbarEnd' },
          h(Button, { variant: 'primary', size: 'sm', icon: h(IconPlus, { size: 13 }), onClick: onAdd }, t('addSnippet'))))
      : null,
    content)
}

function SnippetModal({ t, mode, snippet, onClose, onSubmit }) {
  const editing = mode === 'edit' && isObject(snippet)
  const [name, setName] = useState(editing ? asText(snippet.name) : '')
  const [group, setGroup] = useState(editing ? asText(snippet.group) : '')
  const [comment, setComment] = useState(editing ? asText(snippet.comment) : '')
  const [code, setCode] = useState(editing ? asText(snippet.code) : '')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const busyRef = useRef(false)
  const uid = React.useId()
  const formId = uid + '-snippet-form'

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
    if (!name.trim()) next.name = t('snippetNameRequired')
    if (!code.trim()) next.code = t('snippetCodeRequired')
    setErrors(next)
    if (Object.keys(next).length > 0) return
    const payload = { name: name.trim(), group: group.trim(), comment: comment.trim(), code: code }
    if (editing) payload.snippet = snippetRef(snippet)
    busyRef.current = true
    setBusy(true)
    Promise.resolve()
      .then(() => onSubmit(payload))
      .catch(err => setFormError(err && err.message ? err.message : t('errorGeneric')))
      .finally(() => { busyRef.current = false; setBusy(false) })
  }

  const footer = [
    h(Button, { key: 'cancel', variant: 'outline', disabled: busy, onClick: () => { if (!busyRef.current) onClose() } }, t('cancel')),
    h(Button, { key: 'submit', type: 'submit', form: formId, variant: 'primary', busy: busy }, busy ? t('saving') : (editing ? t('save') : t('addSnippet'))),
  ]

  return h(Modal, { t: t, title: editing ? t('editSnippetTitle') : t('addSnippetTitle'), onClose: onClose, busy: busy, footer: footer, size: 'lg' },
    h('form', { id: formId, className: 'dsh-tamio-form', onSubmit: handleSubmit, noValidate: true, autoComplete: 'off' },
      formError ? h(Alert, { tone: 'error' }, h('p', { className: 'dsh-tamio-alertText' }, formError)) : null,
      h('div', { className: 'dsh-tamio-formGrid' },
        h(Field, { id: uid + '-snippet-name', label: t('snippetNameLabel'), required: true, error: errors.name },
          h('input', {
            type: 'text', className: 'dsh-tamio-input', value: name, disabled: busy,
            placeholder: t('snippetNamePlaceholder'), 'data-autofocus': 'true', autoComplete: 'off',
            onChange: event => { setName(event.target.value); clearError('name') },
          })),
        h(Field, { id: uid + '-snippet-group', label: t('snippetGroupLabel') },
          h('input', {
            type: 'text', className: 'dsh-tamio-input', value: group, disabled: busy,
            autoComplete: 'off', onChange: event => setGroup(event.target.value),
          }))),
      h(Field, { id: uid + '-snippet-comment', label: t('snippetCommentLabel') },
        h('input', {
          type: 'text', className: 'dsh-tamio-input', value: comment, disabled: busy,
          placeholder: t('snippetCommentPlaceholder'), autoComplete: 'off',
          onChange: event => setComment(event.target.value),
        })),
      h(Field, { id: uid + '-snippet-code', label: t('snippetCodeFieldLabel'), required: true, error: errors.code },
        h('textarea', {
          id: uid + '-snippet-code', className: 'dsh-tamio-textarea dsh-tamio-monoInput', rows: 8,
          value: code, disabled: busy, spellCheck: false, placeholder: t('commandPlaceholder'),
          onChange: event => { setCode(event.target.value); clearError('code') },
        }))))
}

function SnippetRunModal({ t, snippet, hosts, onClose, reportError, afterRun, onGoServers }) {
  const selection = useTargetSelection(hosts)
  const [sudo, setSudo] = useState(false)
  const [timeout, setTimeoutValue] = useState('300')
  const [task, setTask] = useState('')
  const [errors, setErrors] = useState({})
  const [running, setRunning] = useState(false)
  const [results, setResults] = useState(null)
  const [error, setError] = useState('')
  const busyRef = useRef(false)
  const uid = React.useId()
  const name = asText(snippet && snippet.name) || snippetRef(snippet) || t('unnamed')

  const clearError = field => setErrors(prev => {
    if (!prev[field]) return prev
    const next = Object.assign({}, prev)
    delete next[field]
    return next
  })

  const handleRun = () => {
    if (busyRef.current) return
    const next = {}
    const built = buildTargets(selection)
    if (built.errorKey) next.target = t(built.errorKey)
    const timeoutNumber = parseIntegerField(timeout)
    if (timeoutNumber === null || timeoutNumber < 1 || timeoutNumber > 3600) next.timeout = t('timeoutInvalid')
    setErrors(next)
    if (Object.keys(next).length > 0) return
    const payload = { targets: built.targets, snippet: snippetRef(snippet), sudo: !!sudo, timeout: timeoutNumber }
    const taskText = task.trim()
    if (taskText) payload.task = taskText
    busyRef.current = true
    setRunning(true)
    setResults(null)
    setError('')
    callApi('command.runSnippet', payload).then(data => {
      setResults(asArray(data).filter(isObject))
      Promise.resolve().then(() => afterRun()).catch(() => {})
    }).catch(err => {
      const message = reportError(err)
      if (err && err.code === 'TAMIO_UNAVAILABLE') return
      setError(message)
    }).finally(() => {
      busyRef.current = false
      setRunning(false)
    })
  }

  const footer = [
    h(Button, { key: 'close', variant: 'outline', disabled: running, onClick: () => { if (!busyRef.current) onClose() } }, t('close')),
    h(Button, {
      key: 'run', variant: 'primary', icon: h(IconPlay, { size: 13 }), busy: running,
      disabled: running, onClick: handleRun,
    }, running ? t('waitingTitle') : t('run')),
  ]

  return h(Modal, { t: t, title: t('runSnippetTitle', { name: name }), onClose: onClose, busy: running, footer: footer, size: 'lg' },
    h('p', { className: 'dsh-tamio-modalIntro' }, t('runSnippetDesc')),
    h('div', { className: 'dsh-tamio-runGrid' },
      h(TargetFields, {
        t: t, selection: selection, onGoServers: running ? undefined : onGoServers, error: errors.target,
        disabled: running, idPrefix: uid + '-run-target',
      }),
      h('div', { className: 'dsh-tamio-runOptions' },
        h(Field, { id: uid + '-run-timeout', label: t('fieldTimeout'), required: true, error: errors.timeout },
          h('input', {
            id: uid + '-run-timeout', type: 'text', inputMode: 'numeric', className: 'dsh-tamio-input',
            value: timeout, disabled: running,
            onChange: event => { setTimeoutValue(event.target.value); clearError('timeout') },
          })),
        h('div', { style: { display: 'flex', alignItems: 'flex-end', paddingBottom: '6px' } },
          h(Checkbox, { label: t('fieldSudo'), checked: sudo, onChange: setSudo, disabled: running }))),
      h(Field, { id: uid + '-run-task', label: t('fieldTask'), hint: t('fieldTaskHint') },
        h('input', {
          id: uid + '-run-task', type: 'text', className: 'dsh-tamio-input', value: task, disabled: running,
          placeholder: t('taskPlaceholder'), autoComplete: 'off',
          onChange: event => setTask(event.target.value),
        })),
      error ? h(Alert, { tone: 'error' }, h('p', { className: 'dsh-tamio-alertText' }, error)) : null,
      running ? h(WaitingPanel, { t: t }) : null,
      results !== null
        ? h('section', { className: 'dsh-tamio-results', 'aria-live': 'polite' },
          h('div', { className: 'dsh-tamio-resultsHead' },
            h('h3', { className: 'dsh-tamio-resultsTitle' }, t('resultsTitle')),
            h('span', { className: 'dsh-tamio-note' }, t('resultsSummary', { count: results.length }))),
          h(ResultsList, { t: t, results: results }))
        : null))
}
