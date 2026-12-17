// Reusable, dependency-free controls styled with DSH theme tokens. These are
// intentionally small local primitives rather than imports of DSH Client
// packages, as required for a self-contained plugin bundle.

const FOCUSABLE_SELECTOR = 'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'

function Spinner({ size = 14, className = '' }) {
  return h('span', {
    className: 'dsh-tamio-spinner' + (className ? ' ' + className : ''),
    style: { width: size, height: size },
    'aria-hidden': 'true',
  })
}

function Button({
  variant = 'ghost', size = 'md', type = 'button', busy = false, disabled = false,
  icon = null, children = null, onClick, className = '', ariaLabel, title, form, ...rest
}) {
  const classes = ['dsh-tamio-btn', 'dsh-tamio-btn--' + variant, size === 'sm' ? 'dsh-tamio-btn--sm' : '', className]
    .filter(Boolean).join(' ')
  return h('button', Object.assign({
    type: type,
    className: classes,
    disabled: !!disabled || !!busy,
    'aria-busy': busy ? 'true' : undefined,
    'aria-label': ariaLabel || undefined,
    title: title || ariaLabel || undefined,
    onClick: onClick,
    form: form || undefined,
  }, rest),
  busy ? h(Spinner, { size: size === 'sm' ? 12 : 14 }) : icon,
  children !== null && children !== undefined ? h('span', { className: 'dsh-tamio-btnLabel' }, children) : null)
}

function IconButton({ label, icon, onClick, disabled = false, busy = false, variant = 'ghost', className = '', ...rest }) {
  return h('button', Object.assign({
    type: 'button',
    className: 'dsh-tamio-iconBtn' + (variant === 'danger' ? ' dsh-tamio-iconBtn--danger' : '') + (className ? ' ' + className : ''),
    'aria-label': label,
    title: label,
    disabled: !!disabled || !!busy,
    'aria-busy': busy ? 'true' : undefined,
    onClick: onClick,
  }, rest), busy ? h(Spinner, { size: 13 }) : icon)
}

function Badge({ tone = 'neutral', dot = false, children = null, title, className = '' }) {
  return h('span', {
    className: 'dsh-tamio-badge dsh-tamio-badge--' + tone + (className ? ' ' + className : ''),
    title: title || undefined,
  },
  dot ? h('span', { className: 'dsh-tamio-dot', 'aria-hidden': 'true' }) : null,
  children !== null && children !== undefined ? h('span', { className: 'dsh-tamio-badgeText' }, children) : null)
}

function Select({ className = '', children, ...rest }) {
  return h('span', { className: 'dsh-tamio-selectWrap' },
    h('select', Object.assign({ className: 'dsh-tamio-select' + (className ? ' ' + className : '') }, rest), children),
    h(IconChevronDown, { size: 14, className: 'dsh-tamio-selectChevron' }))
}

function Field({ id, label, hint, error, required = false, children, className = '' }) {
  const describedBy = [hint ? id + '-hint' : '', error ? id + '-error' : ''].filter(Boolean).join(' ')
  const extra = {
    id: id,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': describedBy || undefined,
    'aria-required': required ? 'true' : undefined,
  }
  const control = React.isValidElement(children) ? React.cloneElement(children, extra) : children
  return h('div', { className: 'dsh-tamio-field' + (className ? ' ' + className : '') },
    h('label', { className: 'dsh-tamio-fieldLabel', htmlFor: id },
      label,
      required ? h('span', { className: 'dsh-tamio-required', 'aria-hidden': 'true' }, '*') : null),
    control,
    hint ? h('p', { id: id + '-hint', className: 'dsh-tamio-fieldHint' }, hint) : null,
    error ? h('p', { id: id + '-error', className: 'dsh-tamio-fieldError', role: 'alert' }, error) : null)
}

function Checkbox({ label, checked, onChange, disabled = false, id, className = '' }) {
  return h('label', {
    className: 'dsh-tamio-check' + (disabled ? ' dsh-tamio-check--disabled' : '') + (className ? ' ' + className : ''),
    htmlFor: id || undefined,
  },
  h('input', {
    id: id || undefined,
    type: 'checkbox',
    className: 'dsh-tamio-checkbox',
    checked: !!checked,
    disabled: !!disabled,
    onChange: event => onChange(!!event.target.checked),
  }),
  h('span', { className: 'dsh-tamio-checkLabel' }, label))
}

function Segmented({ label, value, onChange, options, disabled = false, name, className = '' }) {
  return h('div', {
    className: 'dsh-tamio-segmented' + (disabled ? ' dsh-tamio-segmented--disabled' : '') + (className ? ' ' + className : ''),
    role: 'radiogroup',
    'aria-label': label,
  }, options.map(option => h('label', {
    key: option.value,
    className: 'dsh-tamio-segment' + (value === option.value ? ' dsh-tamio-segment--on' : ''),
    title: option.title || undefined,
  },
  h('input', {
    type: 'radio',
    className: 'dsh-tamio-segmentInput',
    name: name,
    value: option.value,
    checked: value === option.value,
    disabled: !!disabled,
    onChange: () => onChange(option.value),
  }),
  h('span', { className: 'dsh-tamio-segmentLabel' }, option.label))))
}

function Alert({ tone = 'error', children, action = null, className = '' }) {
  const icon = tone === 'success' ? h(IconCheck, { size: 15 })
    : tone === 'info' ? h(IconInfo, { size: 15 }) : h(IconWarning, { size: 15 })
  return h('div', {
    className: 'dsh-tamio-alert dsh-tamio-alert--' + tone + (className ? ' ' + className : ''),
    role: tone === 'error' ? 'alert' : undefined,
  },
  h('span', { className: 'dsh-tamio-alertIcon', 'aria-hidden': 'true' }, icon),
  h('div', { className: 'dsh-tamio-alertBody' }, children),
  action ? h('div', { className: 'dsh-tamio-alertAction' }, action) : null)
}

function EmptyState({ icon, title, desc, action = null }) {
  return h('div', { className: 'dsh-tamio-empty' },
    icon ? h('span', { className: 'dsh-tamio-emptyIcon', 'aria-hidden': 'true' }, icon) : null,
    h('h3', { className: 'dsh-tamio-emptyTitle' }, title),
    desc ? h('p', { className: 'dsh-tamio-emptyDesc' }, desc) : null,
    action ? h('div', { className: 'dsh-tamio-emptyAction' }, action) : null)
}

function LoadingBlock({ label }) {
  return h('div', { className: 'dsh-tamio-loading', role: 'status', 'aria-live': 'polite' },
    h(Spinner, { size: 20 }),
    h('span', null, label))
}

// Mounted only while open: unmount clears focus-scoped state and restores focus.
function Modal({ t, title, onClose, busy = false, size = 'md', children, footer = null, className = '' }) {
  const titleId = React.useId()
  const dialogRef = useRef(null)
  const latest = useRef({ onClose: onClose, busy: busy })
  latest.current = { onClose: onClose, busy: busy }

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return undefined
    const previous = document.activeElement
    const initial = dialog.querySelector('[data-autofocus]') || dialog.querySelector(FOCUSABLE_SELECTOR) || dialog
    try { initial.focus({ preventScroll: true }) } catch (error) { initial.focus() }
    return () => {
      if (previous && typeof previous.focus === 'function' && previous.isConnected) {
        try { previous.focus({ preventScroll: true }) } catch (error) { previous.focus() }
      }
    }
  }, [])

  useEffect(() => {
    const onKeyDown = event => {
      const dialog = dialogRef.current
      if (!dialog) return
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        if (!latest.current.busy) latest.current.onClose()
        return
      }
      if (event.key !== 'Tab') return
      const items = Array.prototype.slice.call(dialog.querySelectorAll(FOCUSABLE_SELECTOR))
        .filter(element => !element.disabled && element.tabIndex !== -1 && element.offsetParent !== null)
      if (items.length === 0) {
        event.preventDefault()
        dialog.focus()
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      if (event.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          event.preventDefault()
          last.focus()
        }
      } else if (active === last || !dialog.contains(active)) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown, true)
    return () => document.removeEventListener('keydown', onKeyDown, true)
  }, [])

  return h('div', { className: 'dsh-tamio-modalRoot', role: 'presentation' },
    h('div', {
      className: 'dsh-tamio-modalMask',
      'aria-hidden': 'true',
      onClick: () => { if (!latest.current.busy) latest.current.onClose() },
    }),
    h('div', {
      ref: dialogRef,
      className: 'dsh-tamio-modal dsh-tamio-modal--' + size + (className ? ' ' + className : ''),
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': titleId,
      tabIndex: -1,
    },
    h('div', { className: 'dsh-tamio-modalHead' },
      h('h2', { id: titleId, className: 'dsh-tamio-modalTitle' }, title),
      h(IconButton, {
        label: t('modalCloseLabel'),
        icon: h(IconClose, { size: 14 }),
        disabled: busy,
        onClick: () => { if (!latest.current.busy) latest.current.onClose() },
      })),
    h('div', { className: 'dsh-tamio-modalBody' }, children),
    footer ? h('div', { className: 'dsh-tamio-modalFoot' }, footer) : null))
}

function ConfirmDialog({ t, title, message, confirmLabel, busyLabel, tone = 'danger', onClose, onConfirm, describeError, children = null }) {
  const [busy, setBusy] = useState(false)
  const busyRef = useRef(false)
  const [error, setError] = useState('')

  const confirm = () => {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(true)
    setError('')
    Promise.resolve()
      .then(() => onConfirm())
      .catch(err => {
        const text = describeError ? describeError(err) : (err && err.message) || t('errorGeneric')
        setError(text)
      })
      .finally(() => {
        busyRef.current = false
        setBusy(false)
      })
  }

  const footer = [
    h(Button, { key: 'cancel', variant: 'outline', disabled: busy, onClick: () => { if (!busyRef.current) onClose() } }, t('cancel')),
    h(Button, {
      key: 'confirm',
      variant: tone === 'danger' ? 'danger' : 'primary',
      busy: busy,
      onClick: confirm,
    }, busy ? (busyLabel || confirmLabel) : confirmLabel),
  ]

  return h(Modal, { t: t, title: title, onClose: onClose, busy: busy, size: 'sm', footer: footer },
    h('p', { className: 'dsh-tamio-confirmText' }, message),
    children,
    error ? h(Alert, { tone: 'error', className: 'dsh-tamio-gapTop' }, h('p', { className: 'dsh-tamio-alertText' }, error)) : null)
}
