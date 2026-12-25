// DSH owns this page and the persistence of the active plugin row.
function TamioSettings({ t, view }) {
  if (view === 'summary') return t('settingsTitle')
  return h(SettingsForm, { t })
}

function SettingsForm({ t }) {
  const [initial, setInitial] = useState(null)
  const [draft, setDraft] = useState(null)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(true)
  const request = useRef(0)
  const uid = React.useId()

  const load = async save => {
    const current = ++request.current
    setBusy(true)
    setError('')
    setSaved(false)
    try {
      if (save) {
        const { revision, exposeMcpTools, launchOnConnect, toolLoading } = draft
        await callApi('settings.save', { revision, exposeMcpTools, launchOnConnect, toolLoading })
      }
      const data = await callApi('settings.get')
      if (request.current !== current) return
      setInitial(data)
      setDraft(data)
      setSaved(save)
    } catch (err) {
      if (request.current === current) setError(errorMessage(err, t))
    } finally {
      if (request.current === current) setBusy(false)
    }
  }
  useEffect(() => {
    load(false)
    return () => { request.current++ }
  }, [])

  const change = patch => {
    setDraft(prev => ({ ...prev, ...patch }))
    setSaved(false)
  }
  const disabled = busy || !draft?.editable
  const changed = draft && ['exposeMcpTools', 'launchOnConnect', 'toolLoading'].some(key => draft[key] !== initial[key])
  return h('section', { className: 'dsh-tamio-form', 'aria-label': t('settingsTitle'), 'aria-busy': busy },
    h('style', null, CSS),
    h('h3', { className: 'dsh-tamio-cardTitle' }, t('settingsTitle')),
    draft ? h(React.Fragment, null,
      h(Checkbox, {
        label: t('settingsExpose', { name: draft.mcpServerName }), checked: draft.exposeMcpTools,
        disabled, onChange: exposeMcpTools => change({ exposeMcpTools }),
      }),
      h(Field, { id: uid, label: t('mcpToolLoadingLabel'), hint: t('settingsLoadingHint') },
        h(Select, {
          value: draft.toolLoading, disabled: disabled || !draft.exposeMcpTools,
          onChange: event => change({ toolLoading: event.target.value }),
        }, h('option', { value: 'eager' }, t('settingsEager')),
        h('option', { value: 'on-demand' }, t('settingsOnDemand')))),
      h(Checkbox, {
        label: t('settingsLaunch'), checked: draft.launchOnConnect, disabled,
        onChange: launchOnConnect => change({ launchOnConnect }),
      }),
      h('p', { className: 'dsh-tamio-note' }, t(draft.editable ? 'settingsHint' : 'settingsReadOnly')),
      h('div', { className: 'dsh-tamio-cardActions' },
        h(Button, { variant: 'primary', disabled: disabled || !changed, busy, onClick: () => load(true) },
          busy ? t('saving') : t('save')),
        saved ? h('span', { role: 'status' }, t('settingsSaved')) : null))
      : busy ? h(LoadingBlock, { label: t('loading') }) : null,
    error ? h(Alert, {
      action: h(Button, { variant: 'outline', disabled: busy, onClick: () => load(false) }, t('refresh')),
    }, error) : null)
}
