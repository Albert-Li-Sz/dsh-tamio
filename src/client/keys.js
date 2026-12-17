// SSH keys tab: identities with their public half, a generate/import modal
// (all secret inputs stay write-only in local state and clear on unmount) and
// the post-add public key panel.

function KeysTab({ t, identities, onAdd, onDelete, onCopy, lastAdded, onDismissAdded }) {
  const list = useMemo(() => asArray(identities).filter(identity => isObject(identity)), [identities])
  const added = isObject(lastAdded) ? lastAdded : null
  const addedKey = added ? asText(added.publicKey) : ''
  const [expandedKeys, setExpandedKeys] = useState(() => new Set())
  const uid = React.useId()

  const copy = text => {
    Promise.resolve(onCopy(text)).catch(() => {})
  }

  const toggleKey = key => setExpandedKeys(prev => {
    const next = new Set(prev)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    return next
  })

  // The list shows a shortened key. If the clipboard refuses, reveal the full
  // selectable key for that identity so the fallback advice is actionable.
  const copyIdentity = (key, text) => {
    Promise.resolve(onCopy(text)).catch(() => false).then(ok => {
      if (ok !== false) return
      setExpandedKeys(prev => {
        if (prev.has(key)) return prev
        const next = new Set(prev)
        next.add(key)
        return next
      })
    })
  }

  return h(React.Fragment, null,
    added
      ? h('section', { className: 'dsh-tamio-successPanel', 'aria-label': t('keyAddedTitle', { name: identityLabel(added, t) }) },
        h('div', { className: 'dsh-tamio-successHead' },
          h('span', { className: 'dsh-tamio-successTitle' },
            h(IconCheck, { size: 15 }),
            h('span', null, t('keyAddedTitle', { name: identityLabel(added, t) }))),
          h(IconButton, { label: t('dismiss'), icon: h(IconClose, { size: 13 }), onClick: onDismissAdded })),
        addedKey
          ? h(React.Fragment, null,
            h('p', { className: 'dsh-tamio-note' }, t('keyAddedPublicKeyHint')),
            h('pre', { className: 'dsh-tamio-pubkeyFull', tabIndex: 0, 'aria-label': t('keyAddedPublicKeyHint') }, addedKey),
            h('div', { className: 'dsh-tamio-pubkeyRow' },
              h(Button, { variant: 'outline', size: 'sm', icon: h(IconCopy, { size: 12 }), onClick: () => copy(addedKey) }, t('copy'))))
          : h('p', { className: 'dsh-tamio-note' }, t('keyAddedNoPublicKey')))
      : null,
    list.length === 0
      ? h(EmptyState, {
        icon: h(IconKey, { size: 20 }),
        title: t('keysEmptyTitle'),
        desc: t('keysEmptyDesc'),
        action: h(Button, { variant: 'primary', icon: h(IconPlus, { size: 14 }), onClick: onAdd }, t('addKey')),
      })
      : h(React.Fragment, null,
        h('div', { className: 'dsh-tamio-toolbar' },
          h('div', { className: 'dsh-tamio-toolbarSpacer' }),
          h('div', { className: 'dsh-tamio-toolbarEnd' },
            h(Button, { variant: 'primary', size: 'sm', icon: h(IconPlus, { size: 13 }), onClick: onAdd }, t('addKey')))),
        h('ul', { className: 'dsh-tamio-list' },
          list.map((identity, index) => {
            const ref = identityRef(identity) || ('identity-' + index)
            const name = identityLabel(identity, t)
            const publicKey = asText(identity.publicKey)
            const usedBy = asArray(identity.usedBy).map(item => asText(item)).filter(Boolean)
            const keyOpen = expandedKeys.has(ref)
            const keyId = uid + '-identity-' + index + '-pubkey'
            return h('li', { key: ref + '#' + index, className: 'dsh-tamio-card dsh-tamio-itemCard' },
              h('div', { className: 'dsh-tamio-itemTop' },
                h('div', { className: 'dsh-tamio-itemMain' },
                  h('div', { className: 'dsh-tamio-titleRow' },
                    h('h3', { className: 'dsh-tamio-itemTitle' }, name),
                    asText(identity.group) ? h(Badge, { tone: 'outline' }, asText(identity.group)) : null,
                    h(Badge, { tone: 'info' }, identityKindLabel(identity.kind, t)),
                    asText(identity.keyType) ? h(Badge, { tone: 'neutral' }, asText(identity.keyType)) : null),
                  publicKey
                    ? h('div', { className: 'dsh-tamio-codeArea' },
                      h('div', { className: 'dsh-tamio-pubkeyRow' },
                        h('code', { className: 'dsh-tamio-keySnippet dsh-tamio-mono', title: publicKey }, truncateText(publicKey, 56)),
                        h(Button, { variant: 'ghost', size: 'sm', icon: h(IconCopy, { size: 12 }), onClick: () => copyIdentity(ref, publicKey) }, t('copy'))),
                      h('button', {
                        type: 'button',
                        className: 'dsh-tamio-disclosureBtn',
                        'aria-expanded': keyOpen ? 'true' : 'false',
                        'aria-controls': keyId,
                        onClick: () => toggleKey(ref),
                      },
                      h(IconChevronRight, { size: 13 }),
                      h('span', null, keyOpen ? t('identityHidePublicKey') : t('identityShowPublicKey'))),
                      keyOpen
                        ? h('pre', {
                          id: keyId,
                          className: 'dsh-tamio-pubkeyFull',
                          tabIndex: 0,
                          'aria-label': t('identityPublicKeyLabel', { name: name }),
                        }, publicKey)
                        : null)
                    : h('p', { className: 'dsh-tamio-itemDesc' }, t('identityNoPublicKey')),
                  h('p', { className: 'dsh-tamio-itemDesc' }, usedBy.length > 0 ? t('identityUsedBy', { hosts: usedBy.join(', ') }) : t('identityUnused'))),
                h('div', { className: 'dsh-tamio-itemActions' },
                  h(Button, { variant: 'danger', size: 'sm', onClick: () => onDelete(identity) }, t('delete')))))
          }))))
}

function KeyModal({ t, onClose, onSubmit }) {
  const [name, setName] = useState('')
  const [group, setGroup] = useState('')
  const [mode, setMode] = useState('generate')
  const [privateKey, setPrivateKey] = useState('')
  const [publicKey, setPublicKey] = useState('')
  const [passphrase, setPassphrase] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const busyRef = useRef(false)
  const uid = React.useId()
  const formId = uid + '-key-form'

  const clearError = field => setErrors(prev => {
    if (!prev[field]) return prev
    const next = Object.assign({}, prev)
    delete next[field]
    return next
  })

  const changeMode = value => {
    setMode(value)
    // Switching away from import discards pasted secret material immediately.
    setPrivateKey('')
    setPublicKey('')
    setPassphrase('')
    clearError('privateKey')
  }

  const handleSubmit = event => {
    if (event && event.preventDefault) event.preventDefault()
    if (busyRef.current) return
    setFormError('')
    const next = {}
    if (!name.trim()) next.name = t('keyNameRequired')
    if (mode === 'import') {
      if (!privateKey.trim()) next.privateKey = t('keyPrivateKeyRequired')
      else if (privateKey.indexOf('PRIVATE KEY') < 0) next.privateKey = t('keyPrivateKeyInvalid')
    }
    setErrors(next)
    if (Object.keys(next).length > 0) return
    const payload = { name: name.trim(), generate: mode === 'generate' }
    if (group.trim()) payload.group = group.trim()
    if (mode === 'import') {
      payload.private_key = privateKey.trim()
      if (publicKey.trim()) payload.public_key = publicKey.trim()
      if (passphrase.length > 0) payload.passphrase = passphrase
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
    h(Button, { key: 'submit', type: 'submit', form: formId, variant: 'primary', busy: busy }, busy ? t('saving') : t('addKey')),
  ]

  return h(Modal, { t: t, title: t('addKeyTitle'), onClose: onClose, busy: busy, footer: footer, size: 'lg' },
    h('form', { id: formId, className: 'dsh-tamio-form', onSubmit: handleSubmit, noValidate: true, autoComplete: 'off' },
      formError ? h(Alert, { tone: 'error' }, h('p', { className: 'dsh-tamio-alertText' }, formError)) : null,
      h('div', { className: 'dsh-tamio-formGrid' },
        h(Field, { id: uid + '-key-name', label: t('keyNameLabel'), required: true, error: errors.name },
          h('input', {
            type: 'text', className: 'dsh-tamio-input', value: name, disabled: busy,
            placeholder: t('keyNamePlaceholder'), 'data-autofocus': 'true', autoComplete: 'off',
            onChange: event => { setName(event.target.value); clearError('name') },
          })),
        h(Field, { id: uid + '-key-group', label: t('keyGroupLabel') },
          h('input', {
            type: 'text', className: 'dsh-tamio-input', value: group, disabled: busy,
            placeholder: t('keyGroupPlaceholder'), autoComplete: 'off',
            onChange: event => setGroup(event.target.value),
          }))),
      h('div', { className: 'dsh-tamio-formSection' },
        h('span', { className: 'dsh-tamio-fieldLabel' }, t('keyModeLabel')),
        h(Segmented, {
          label: t('keyModeLabel'), name: uid + '-key-mode', value: mode, disabled: busy,
          onChange: changeMode,
          options: [
            { value: 'generate', label: t('keyModeGenerate') },
            { value: 'import', label: t('keyModeImport') },
          ],
        }),
        h('p', { className: 'dsh-tamio-fieldHint' }, mode === 'generate' ? t('keyModeGenerateHint') : t('keyModeImportHint'))),
      mode === 'import'
        ? h(React.Fragment, null,
          h(Field, { id: uid + '-key-private', label: t('keyPrivateKeyLabel'), required: true, error: errors.privateKey },
            h('textarea', {
              id: uid + '-key-private', className: 'dsh-tamio-textarea dsh-tamio-monoInput', rows: 6,
              value: privateKey, disabled: busy, spellCheck: false, autoComplete: 'off',
              placeholder: t('keyPrivateKeyPlaceholder'), 'aria-readonly': undefined,
              onChange: event => { setPrivateKey(event.target.value); clearError('privateKey') },
            })),
          h(Field, { id: uid + '-key-public', label: t('keyPublicKeyOptionalLabel') },
            h('textarea', {
              id: uid + '-key-public', className: 'dsh-tamio-textarea dsh-tamio-monoInput', rows: 2,
              value: publicKey, disabled: busy, spellCheck: false, autoComplete: 'off',
              onChange: event => setPublicKey(event.target.value),
            })),
          h(Field, { id: uid + '-key-passphrase', label: t('keyPassphraseOptionalLabel'), hint: t('keyPassphraseHint') },
            h('input', {
              id: uid + '-key-passphrase', type: 'password', className: 'dsh-tamio-input',
              value: passphrase, disabled: busy, autoComplete: 'new-password', spellCheck: false,
              onChange: event => setPassphrase(event.target.value),
            })))
        : null))
}
