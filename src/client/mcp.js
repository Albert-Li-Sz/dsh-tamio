// MCP connection summary, its restart/test actions, and the offline panel.

function mcpStateLabel(state, t) {
  switch (asText(state)) {
    case 'connected': return t('mcpState_connected')
    case 'connecting': return t('mcpState_connecting')
    case 'reconnecting': return t('mcpState_reconnecting')
    case 'closed': return t('mcpState_closed')
    case 'waiting-credentials': return t('mcpState_waitingCredentials')
    case 'waiting-authorization': return t('mcpState_waitingAuthorization')
    case 'failed': return t('mcpState_failed')
    case 'disabled': return t('mcpState_disabled')
    default: return asText(state) || t('mcpState_unknown')
  }
}

function mcpStateTone(state) {
  switch (asText(state)) {
    case 'connected': return 'success'
    case 'failed': return 'error'
    case 'connecting':
    case 'reconnecting':
    case 'waiting-credentials':
    case 'waiting-authorization': return 'warn'
    default: return 'neutral'
  }
}

function mcpOwnerLabel(owner, t) {
  switch (asText(owner)) {
    case 'plugin': return t('mcpOwner_plugin')
    case 'configured': return t('mcpOwner_configured')
    case 'other': return t('mcpOwner_other')
    case 'none': return t('mcpOwner_none')
    default: return t('mcpOwner_unknown')
  }
}

// Header badge derived from the socket link first, then the MCP manager state.
function connectionBadge(status, offline) {
  if (offline) return { tone: 'error', key: 'statusOffline' }
  const socket = isObject(status) ? status.socket : null
  const mcp = isObject(status) ? status.mcp : null
  const state = isObject(mcp) && isObject(mcp.status) ? asText(mcp.status.state) : ''
  if (socket && socket.connected) {
    if (state === 'connecting' || state === 'reconnecting') return { tone: 'warn', key: 'statusConnecting' }
    return { tone: 'success', key: 'statusConnected' }
  }
  if (state === 'connecting' || state === 'reconnecting') return { tone: 'warn', key: 'statusConnecting' }
  if (state === 'failed') return { tone: 'error', key: 'statusFailed' }
  if (state === 'waiting-credentials' || state === 'waiting-authorization') return { tone: 'warn', key: 'statusWaiting' }
  if (state === 'disabled') return { tone: 'neutral', key: 'statusDisabled' }
  if (state === 'connected') return { tone: 'success', key: 'statusConnected' }
  return { tone: 'neutral', key: 'statusNotConnected' }
}

function ApprovalHint({ t }) {
  return h('div', { className: 'dsh-tamio-approvalHint', role: 'note' },
    h('span', { className: 'dsh-tamio-approvalIcon', 'aria-hidden': 'true' }, h(IconShield, { size: 15 })),
    h('span', null, t('approvalHint')))
}

function McpItem({ label, children }) {
  return h('div', { className: 'dsh-tamio-mcpItem' },
    h('span', { className: 'dsh-tamio-mcpLabel' }, label),
    h('span', { className: 'dsh-tamio-mcpValue' }, children))
}

function McpTestResult({ t, testState }) {
  if (!testState) return null
  if (testState.kind === 'error') {
    return h('div', { className: 'dsh-tamio-mcpResult dsh-tamio-mcpResult--fail', role: 'alert' },
      h('div', { className: 'dsh-tamio-mcpResultTitle dsh-tamio-mcpResultTitle--fail' },
        h(IconWarning, { size: 14 }),
        h('span', null, t('mcpTestFailed'))),
      testState.message ? h('p', { className: 'dsh-tamio-alertText', style: { marginTop: '4px' } }, testState.message) : null)
  }
  const data = isObject(testState.data) ? testState.data : {}
  const ok = data.ok === true
  const cleanupError = asText(data.cleanupError)
  const toolNames = asArray(data.toolNames).map(item => asText(item)).filter(Boolean)
  const serverInfo = isObject(data.serverInfo) ? data.serverInfo : null
  const serverName = asText(serverInfo && serverInfo.name)
  const serverVersion = asText(serverInfo && serverInfo.version)
  const duration = finiteNumber(data.durationMs)
  const message = asText(data.message)
  const truncated = data.truncated === true
  const summary = [
    duration !== null ? t('mcpTestDuration', { ms: String(Math.round(duration)) }) : '',
    serverName ? t('mcpTestServer', { name: serverName, version: serverVersion }).trim() : '',
    toolNames.length > 0 ? t('mcpTestTools', { count: toolNames.length }) : '',
  ].filter(Boolean).join(' · ')
  return h('div', {
    className: 'dsh-tamio-mcpResult ' + (ok ? 'dsh-tamio-mcpResult--ok' : 'dsh-tamio-mcpResult--fail'),
    role: 'status',
    'aria-live': 'polite',
  },
  h('div', { className: 'dsh-tamio-mcpResultTitle ' + (ok ? 'dsh-tamio-mcpResultTitle--ok' : 'dsh-tamio-mcpResultTitle--fail') },
    ok ? h(IconCheck, { size: 14 }) : h(IconWarning, { size: 14 }),
    h('span', null, ok ? t('mcpTestPassed') : t('mcpTestFailed'))),
  summary ? h('div', { className: 'dsh-tamio-mcpSub', style: { marginTop: '4px' } }, summary) : null,
  message ? h('p', { className: 'dsh-tamio-alertText', style: { marginTop: '4px' } }, message) : null,
  cleanupError || data.closeConfirmed === false
    ? h(Alert, { tone: 'warn' }, cleanupError || t('mcpCleanupWarning')) : null,
  ok && toolNames.length === 0 ? h('p', { className: 'dsh-tamio-note', style: { marginTop: '4px' } }, t('mcpTestNoTools')) : null,
  truncated ? h('p', { className: 'dsh-tamio-note dsh-tamio-note--warn', style: { marginTop: '4px' } }, t('mcpTestTruncated')) : null,
  toolNames.length > 0
    ? h('div', { className: 'dsh-tamio-toolNames' },
      toolNames.map((name, index) => h('span', { key: name + '#' + index, className: 'dsh-tamio-toolName' }, name)))
    : null)
}

function mcpMessage(mcp, t) {
  if (mcp.managerAvailable === false) return t('mcpManagerUnavailable')
  if (mcp.registrationEnabled === false && !mcp.exists) return t('mcpDisabledHint')
  return asText(mcp.message)
}

function McpCard({ t, status, busyKeys, onRestart, onTest, testState, actionError }) {
  const mcp = isObject(status) && isObject(status.mcp) ? status.mcp : {}
  const mcpStatus = isObject(mcp.status) ? mcp.status : {}
  const serverName = asText(mcp.serverName) || 'tamio'
  const exists = mcp.exists === true
  const exposed = mcp.exposed === true
  const registeredByPlugin = mcp.registeredByPlugin === true
  const managerAvailable = mcp.managerAvailable !== false
  // Only the DSH MCP manager knows how many tools this server currently has.
  // The Tamio socket's own tool list is shown separately in the offline panel
  // and must not be presented as the DSH MCP server's count.
  const toolCount = finiteNumber(mcpStatus.toolCount) !== null ? mcpStatus.toolCount : null
  // toolLoading is only meaningful for a row this plugin registered; an
  // existing DSH-configured row does not report one.
  const toolLoading = !exists ? '—'
    : mcp.toolLoading === 'on-demand' ? t('settingsOnDemand')
      : mcp.toolLoading === 'eager' ? t('settingsEager')
        : registeredByPlugin ? t('mcpToolLoadingDefault') : t('mcpToolLoadingNotReported')
  const state = asText(mcpStatus.state)
  const message = mcpMessage(mcp, t)
  const lastError = asText(mcpStatus.lastError)
  const reason = asText(mcpStatus.reason)
  const restartBusy = busyKeys.has('mcp.restart')
  const testBusy = busyKeys.has('mcp.test')
  const blocked = !managerAvailable || !exists
  const [expanded, setExpanded] = useState(false)
  const detailsId = React.useId()
  const label = state ? mcpStateLabel(state, t) : exists ? t('unknown') : t('mcpOwner_none')

  return h('section', { className: 'dsh-tamio-card dsh-tamio-card--pad', 'aria-label': t('mcpTitle') },
    h('div', { className: 'dsh-tamio-cardHead' },
      h('div', { className: 'dsh-tamio-cardActions' },
        h('h2', { className: 'dsh-tamio-cardTitle' },
          h('button', {
            type: 'button', className: 'dsh-tamio-disclosureBtn dsh-tamio-mcpToggle',
            'aria-controls': detailsId, 'aria-expanded': expanded,
            onClick: () => setExpanded(prev => !prev),
          }, h(IconChevronRight, { size: 14 }), t('mcpTitle'))),
        h(Badge, { tone: mcpStateTone(state), dot: true }, label),
        h('span', { className: 'dsh-tamio-note' },
          serverName + (exists ? ' · ' + (toolCount === null ? t('mcpToolsLabel') + ' ' + t('unknown') : t('mcpToolCount', { count: toolCount })) : ''))),
      h('div', { className: 'dsh-tamio-cardActions' },
        h(Button, {
          variant: 'outline', size: 'sm', icon: h(IconActivity, { size: 13 }),
          busy: testBusy, disabled: restartBusy || blocked, onClick: onTest,
        }, testBusy ? t('mcpTesting') : t('mcpTest')),
        h(Button, {
          variant: 'outline', size: 'sm', icon: h(IconRefresh, { size: 13 }),
          busy: restartBusy, disabled: testBusy || blocked, onClick: onRestart,
        }, restartBusy ? t('mcpRestarting') : t('mcpRestart')))),
    h('div', { id: detailsId, hidden: !expanded, className: 'dsh-tamio-cardBody' },
      h('p', { className: 'dsh-tamio-cardDesc' }, t('mcpDesc')),
      h('div', { className: 'dsh-tamio-cardBody dsh-tamio-mcpGrid' },
        h(McpItem, { label: t('mcpOwnerLabel') }, mcpOwnerLabel(mcp.owner, t)),
        h(McpItem, { label: t('mcpRegistrationLabel') },
          exposed ? t('mcpNamespaceHint', { name: serverName }) : t('mcpNotExposed')),
        h(McpItem, { label: t('mcpToolLoadingLabel') }, toolLoading))),
    h('div', { className: 'dsh-tamio-mcpMessages' },
      message && (expanded || mcp.registrationEnabled !== false) ? h(Alert, { tone: 'info' },
        h('strong', { className: 'dsh-tamio-alertTitle' }, t('mcpMessageLabel')),
        h('p', { className: 'dsh-tamio-alertText' }, message)) : null,
      lastError ? h(Alert, { tone: 'error' },
        h('strong', { className: 'dsh-tamio-alertTitle' }, t('mcpLastErrorLabel')),
        h('p', { className: 'dsh-tamio-alertText' }, lastError)) : null,
      reason ? h(Alert, { tone: 'warn' },
        h('strong', { className: 'dsh-tamio-alertTitle' }, t('mcpReasonLabel')),
        h('p', { className: 'dsh-tamio-alertText' }, reason)) : null,
      actionError ? h(Alert, { tone: 'error' }, h('p', { className: 'dsh-tamio-alertText' }, actionError)) : null),
    h(McpTestResult, { t: t, testState: testState }))
}

function OfflinePanel({ t, status, offlineReason, busyKeys, refreshing, onConnect, onRetry }) {
  const info = isObject(status) ? status : {}
  const app = isObject(info.app) ? info.app : {}
  const socket = isObject(info.socket) ? info.socket : {}
  const mcp = isObject(info.mcp) ? info.mcp : {}
  const mcpStatus = isObject(mcp.status) ? mcp.status : {}
  const connecting = busyKeys.has('connect')
  const hasStatus = Object.keys(info).length > 0
  const yesNo = value => value === true ? t('yes') : value === false ? t('no') : ''
  const serverInfo = isObject(socket.serverInfo) ? socket.serverInfo : null

  const appRows = [
    [t('offlineInstalled'), yesNo(app.installed)],
    [t('offlineAppPath'), asText(app.appPath)],
    [t('offlineMcpCommand'), asText(app.mcpCommand)],
  ].filter(row => row[1])
  const socketRows = [
    [t('offlineSocketPath'), asText(app.socketPath)],
    [t('offlineSocketExists'), yesNo(app.socketExists)],
    [t('offlineSocketConnected'), yesNo(socket.connected)],
    [t('offlineServerInfo'), serverInfo ? (asText(serverInfo.name) + (asText(serverInfo.version) ? ' ' + asText(serverInfo.version) : '')).trim() : ''],
    [t('offlineProtocol'), asText(socket.protocolVersion)],
    [t('offlineToolCount'), finiteNumber(socket.toolCount) !== null ? String(socket.toolCount) : ''],
  ].filter(row => row[1])
  const mcpRows = [
    [t('mcpStateLabel'), asText(mcpStatus.state) ? mcpStateLabel(mcpStatus.state, t) : ''],
    [t('mcpOwnerLabel'), asText(mcp.owner) ? mcpOwnerLabel(mcp.owner, t) : ''],
    [t('mcpServerLabel'), asText(mcp.serverName)],
    [t('mcpMessageLabel'), mcpMessage(mcp, t)],
    [t('mcpLastErrorLabel'), asText(mcpStatus.lastError)],
    [t('mcpReasonLabel'), asText(mcpStatus.reason)],
  ].filter(row => row[1])

  const renderRows = rows => h('dl', { className: 'dsh-tamio-kv' },
    rows.map((row, index) => h(React.Fragment, { key: row[0] + '#' + index },
      h('dt', { className: 'dsh-tamio-kvKey' }, row[0]),
      h('dd', { className: 'dsh-tamio-kvValue' }, row[0] === t('offlineAppPath') || row[0] === t('offlineMcpCommand') || row[0] === t('offlineSocketPath')
        ? h('span', { className: 'dsh-tamio-codeInline' }, row[1])
        : row[1]))))

  return h('section', { className: 'dsh-tamio-card dsh-tamio-offline', 'aria-label': t('offlineTitle') },
    h('div', { className: 'dsh-tamio-offlineHead' },
      h('span', { className: 'dsh-tamio-offlineIcon', 'aria-hidden': 'true' }, h(IconServer, { size: 20 })),
      h('div', { style: { minWidth: 0 } },
        h('h2', { className: 'dsh-tamio-offlineTitle' }, t('offlineTitle')),
        h('p', { className: 'dsh-tamio-offlineDesc' }, t('offlineDesc')))),
    offlineReason ? h(Alert, { tone: 'error' },
      h('strong', { className: 'dsh-tamio-alertTitle' }, t('offlineReason')),
      h('p', { className: 'dsh-tamio-alertText' }, offlineReason)) : null,
    h('div', { className: 'dsh-tamio-offlineActions' },
      h(Button, {
        variant: 'primary', busy: connecting, disabled: refreshing, onClick: onConnect,
        icon: h(IconExternal, { size: 14 }),
      }, connecting ? t('connecting') : t('connect')),
      h(Button, { variant: 'outline', busy: refreshing, disabled: connecting, onClick: onRetry },
        refreshing ? t('retrying') : t('retry'))),
    h('p', { className: 'dsh-tamio-offlineNote' }, info.launchOnConnect === false ? t('offlineManualNote') : t('offlineConnectNote')),
    h('div', { className: 'dsh-tamio-detailsSection' },
      h('h3', { className: 'dsh-tamio-sectionTitle' }, t('offlineDetailsTitle')),
      !hasStatus ? h('p', { className: 'dsh-tamio-note' }, t('offlineStatusUnavailable')) : null,
      appRows.length > 0 ? h('div', { className: 'dsh-tamio-detailsSection' },
        h('h4', { className: 'dsh-tamio-sectionTitle' }, t('offlineAppSection')),
        renderRows(appRows)) : null,
      socketRows.length > 0 ? h('div', { className: 'dsh-tamio-detailsSection' },
        h('h4', { className: 'dsh-tamio-sectionTitle' }, t('offlineSocketSection')),
        renderRows(socketRows)) : null,
      mcpRows.length > 0 ? h('div', { className: 'dsh-tamio-detailsSection' },
        h('h4', { className: 'dsh-tamio-sectionTitle' }, t('offlineMcpSection')),
        renderRows(mcpRows)) : null))
}
