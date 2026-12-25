/* dsh-tamio browser half.
 * Talks only to the DSH Host endpoint POST /tamio/api ({op, args}) documented in docs/API.md.
 * Tamio handles approvals for resource changes and commands. DSH saves plugin settings.
 * Generated from src/client/*.js by src/client/build.mjs. Edit the sources and rebuild.
 */
window.__ModuleLoader__.load({
  id: 'dsh-tamio',
  factory(require) {
    'use strict';
    const React = require('react');
    const h = React.createElement;
    const { useEffect, useMemo, useRef, useState } = React;
// Locale dictionaries for the Tamio panel. `zh` and `en` must carry identical
// keys and identical {placeholder} sets (build.mjs verifies both).
const NS = 'tamio'
let boundT = null

const en = {
  // Shell
  appTitle: 'Tamio',
  panel: 'Tamio',
  subtitle: 'Manage SSH servers, keys, snippets and port forwards.',
  refresh: 'Refresh',
  refreshing: 'Refreshing…',
  retry: 'Retry',
  retrying: 'Retrying…',
  connect: 'Connect to Tamio',
  connecting: 'Connecting…',
  connectedToast: 'Connected to Tamio.',
  connectNotReady: 'Tamio has not become ready yet. Wait a moment, then retry.',
  cancel: 'Cancel',
  close: 'Close',
  save: 'Save',
  saving: 'Saving…',
  deleting: 'Deleting…',
  edit: 'Edit',
  delete: 'Delete',
  copy: 'Copy',
  copied: 'Copied to clipboard.',
  copyFailedManual: 'Could not copy automatically. Select the text and copy it manually.',
  dismiss: 'Dismiss',
  clear: 'Clear',
  search: 'Search',
  yes: 'Yes',
  no: 'No',
  unknown: 'Unknown',
  loading: 'Loading Tamio…',
  goToServers: 'Go to Servers',
  clearFilters: 'Clear filters',
  errorGeneric: 'Something went wrong.',
  errUnavailable: 'Tamio is unavailable. Open Tamio, then connect again.',
  errDeclined: 'The request was declined in Tamio.',
  errTimeout: 'The request timed out waiting for Tamio.',
  errTamio: 'Tamio reported an error.',
  errNetwork: 'Could not reach the DSH Host. Check that DSH is still running.',
  errOwner: 'Only the DSH owner can open this panel.',
  errSignIn: 'Your DSH session expired. Sign in again and reload the panel.',
  errTooLarge: 'The request exceeds 256 KiB. Shorten the input and try again.',
  errHttp: 'The Host returned an unexpected response.',
  notificationsLabel: 'Notifications',
  modalCloseLabel: 'Close dialog',
  tabsLabel: 'Tamio sections',
  unnamed: 'Unnamed',
  optional: 'Optional',
  tabServers: 'Servers',
  tabCommand: 'Run command',
  tabSnippets: 'Snippets',
  tabKeys: 'SSH keys',
  tabForwards: 'Port forwards',
  tabActivity: 'Activity',
  approvalHint: 'Approve resource changes and commands in Tamio. External activity notes are saved directly.',
  statusConnected: 'Connected',
  statusOffline: 'Offline',
  statusConnecting: 'Connecting…',
  statusFailed: 'Connection failed',
  statusWaiting: 'Needs attention',
  statusDisabled: 'Disabled',
  statusNotConnected: 'Not connected',
  loadErrorTitle: 'Could not load Tamio',

  // MCP access card
  settingsTitle: 'Tamio connection settings',
  settingsExpose: 'Register the {name} MCP server if it is missing',
  settingsLoadingHint: 'Applies only to servers registered by this plugin. Existing DSH servers keep their settings.',
  settingsEager: 'Load immediately',
  settingsOnDemand: 'Load on demand',
  settingsLaunch: 'Allow Connect to launch Tamio when needed',
  settingsHint: 'Saving reloads Tamio integration. If a shared home override exists, DSH updates it for all profiles.',
  settingsReadOnly: 'This profile does not support editing this row. Use cordis.patch.yml.',
  settingsSaved: 'Settings saved.',
  settingsBusy: 'Tamio has an operation in progress. Try again when it finishes.',
  settingsChanged: 'The settings changed. Refresh this form before editing.',
  settingsError: 'DSH could not save these settings. Check the profile overrides.',
  mcpTitle: 'MCP access',
  mcpDisabledHint: 'Automatic registration is off (exposeMcpTools). The panel still uses the local Tamio socket.',
  offlineManualNote: 'Auto-launch is off. Open Tamio and enable its MCP server, then connect.',
  mcpDesc: 'How DSH reaches Tamio’s MCP tools. Restarting reconnects the existing server; testing only probes it.',
  mcpRestart: 'Restart MCP',
  mcpRestarting: 'Restarting MCP…',
  mcpTest: 'Test MCP',
  mcpTesting: 'Testing MCP…',
  mcpRestarted: 'MCP server restarted.',
  mcpServerLabel: 'Server',
  mcpStateLabel: 'State',
  mcpToolsLabel: 'Tools',
  mcpToolCount: '{count} tools',
  mcpNamespaceHint: 'Exposed through the {name} tool namespace.',
  mcpOwnerLabel: 'Owner',
  mcpOwner_plugin: 'Registered by this plugin',
  mcpOwner_configured: 'Existing DSH server',
  mcpOwner_other: 'Registered by another owner',
  mcpOwner_none: 'Not configured',
  mcpOwner_unknown: 'Unknown',
  mcpRegistrationLabel: 'Registration',
  mcpNotExposed: 'Not exposed to agents',
  mcpManagerUnavailable: 'The MCP manager is not available in this DSH profile.',
  mcpToolLoadingLabel: 'Tool loading',
  mcpToolLoadingDefault: 'Default',
  mcpToolLoadingNotReported: 'Not reported',
  mcpMessageLabel: 'Message',
  mcpLastErrorLabel: 'Last error',
  mcpReasonLabel: 'Reason',
  mcpCleanupWarning: 'DSH could not confirm that the test connection closed.',
  mcpTestPassed: 'MCP test passed.',
  mcpTestFailed: 'MCP test failed.',
  mcpTestDuration: '{ms} ms',
  mcpTestServer: '{name} {version}',
  mcpTestTools: '{count} tools returned',
  mcpTestTruncated: 'The tool list was truncated.',
  mcpTestNoTools: 'No tool names were returned.',
  mcpState_connected: 'Connected',
  mcpState_connecting: 'Connecting',
  mcpState_reconnecting: 'Reconnecting',
  mcpState_closed: 'Closed',
  mcpState_waitingCredentials: 'Waiting for credentials',
  mcpState_waitingAuthorization: 'Waiting for authorization',
  mcpState_failed: 'Failed',
  mcpState_disabled: 'Disabled',
  mcpState_unknown: 'Unknown',

  // Offline state
  offlineTitle: 'Tamio is not connected',
  offlineDesc: 'The Tamio app or its local MCP socket is not reachable. Check Settings › MCP › MCP server in Tamio.',
  offlineReason: 'Last error',
  offlineDetailsTitle: 'Connection details',
  offlineAppSection: 'Tamio app',
  offlineSocketSection: 'Socket',
  offlineMcpSection: 'MCP server',
  offlineInstalled: 'Installed',
  offlineAppPath: 'App path',
  offlineMcpCommand: 'MCP command',
  offlineSocketPath: 'Socket path',
  offlineSocketExists: 'Socket exists',
  offlineSocketConnected: 'Socket connected',
  offlineServerInfo: 'Server',
  offlineProtocol: 'Protocol version',
  offlineToolCount: 'Tools reported by the socket',
  offlineConnectNote: 'Connect asks Tamio to start if needed and can take up to 20 seconds. Refresh only re-checks the status.',
  offlineStatusUnavailable: 'Connection status is not available yet.',

  // Servers
  serversSearchPlaceholder: 'Search servers…',
  serversGroupFilter: 'Group',
  serversGroupAll: 'All groups',
  serversGroupUngrouped: 'Ungrouped',
  addServer: 'Add server',
  exportSshConfig: 'Export SSH config',
  serversShown: 'Showing {shown} of {total} servers',
  serversEmptyTitle: 'No servers yet',
  serversEmptyDesc: 'Add your first SSH server. Tamio stores its sign-in details; DSH never sees passwords or private keys.',
  serversNoMatchTitle: 'No servers match these filters',
  serversNoMatchDesc: 'Try a different search or group filter.',
  hostDetailsToggle: 'Show live status for {name}',
  hostAuthLabel: 'Sign-in',
  auth_key: 'SSH key',
  auth_agent: 'SSH agent',
  auth_password: 'Password',
  auth_none: 'No credentials',
  auth_missing: 'Not configured',
  auth_unknown: 'Unknown sign-in',
  hostIdentityLabel: 'Identity: {name}',
  hostLastConnected: 'Last connected: {when}',
  hostNeverConnected: 'Never connected',
  hostKeyTypeLabel: 'Key type: {type}',
  hostProxyLabel: 'Proxy command',
  addHostTitle: 'Add server',
  editHostTitle: 'Edit server',
  hostDeleteTitle: 'Delete server',
  hostDeleteConfirm: 'Remove “{name}” ({endpoint}) from Tamio? This cannot be undone.',
  hostDeleted: 'Removed server {name}.',
  hostAdded: 'Added server {name}.',
  hostUpdated: 'Updated server {name}.',
  fieldName: 'Name',
  fieldAddress: 'Address',
  fieldPort: 'Port',
  fieldUsername: 'Username',
  fieldGroup: 'Group',
  fieldTags: 'Tags',
  fieldTagsHint: 'Separate tags with commas. Leave blank for none.',
  fieldTagsPlaceholder: 'web, prod',
  fieldComment: 'Comment',
  fieldCommentPlaceholder: 'What is this server for?',
  fieldProxyCommand: 'Proxy command',
  fieldProxyHint: 'Optional ProxyCommand used instead of a direct connection, for example cloudflared access ssh --hostname %h',
  fieldAuthMode: 'Sign-in method',
  authKeep: 'Keep unchanged',
  authPassword: 'Password',
  authIdentity: 'SSH key identity',
  authNoneOption: 'No credentials',
  authLater: 'Configure later',
  fieldPassword: 'Password',
  fieldPasswordHint: 'Write-only. Tamio stores the password and never shows it again.',
  fieldIdentity: 'SSH key identity',
  identityPlaceholder: 'Choose an identity…',
  noIdentitiesHint: 'No SSH key identities exist yet. Add one on the SSH keys tab, or configure sign-in later.',
  fieldNamePlaceholder: 'prod-web-01',
  fieldAddressPlaceholder: '203.0.113.10 or example.com',
  fieldUsernamePlaceholder: 'root',
  fieldGroupPlaceholder: 'production',
  fieldProxyPlaceholder: 'cloudflared access ssh --hostname %h',
  addressRequired: 'Enter the server address.',
  portInvalid: 'Enter a whole-number port from 1 to 65535.',
  passwordRequired: 'Enter the password to store for this server.',
  identityRequired: 'Choose an SSH key identity.',
  metricsTitle: 'Live status',
  metricsRefresh: 'Refresh status',
  metricsLoading: 'Loading live metrics…',
  metricsUnavailable: 'Tamio has no live metrics for this server yet. Refresh to ask again.',
  metricCpu: 'CPU',
  metricMemory: 'Memory',
  metricRootDisk: 'Root disk',
  metricLoad: 'Load average',
  metricUptime: 'Uptime',
  metricNetwork: 'Network',
  metricOs: 'System',
  metricDisks: 'File systems',
  metricCores: '{count} cores',
  metricSwap: 'swap {value}',
  metricNetworkRates: '↓ {down} · ↑ {up}',
  metricTrafficSinceBoot: 'Since boot: ↓ {down} · ↑ {up}',
  metricUpdated: 'Updated {when}',
  metricDiskLine: '{percent} used · {used} / {size}',
  percentValue: '{value}%',
  exportTitle: 'Export SSH config',
  exportLoading: 'Generating SSH config…',
  exportScopeAll: 'Includes all {count} servers.',
  exportScopeFiltered: 'Includes the {count} of {total} servers in the current search or group filter.',
  exportEmpty: 'Tamio returned an empty SSH config.',
  exportCopy: 'Copy config',
  exportCopied: 'SSH config copied to clipboard.',
  exportCopyFailed: 'Could not copy automatically. Select the config text and copy it manually.',
  exportNote: 'The config contains HostName, Port, User and ProxyCommand only — no keys or passwords.',

  // Command runner
  targetLabel: 'Target servers',
  targetAll: 'All servers',
  targetHosts: 'Selected servers',
  targetGroup: 'Group',
  targetTag: 'Tag',
  targetAllHint: 'This will run on all {count} servers. Check the target before running.',
  targetSearchHosts: 'Search servers…',
  selectAll: 'Select all',
  clearSelection: 'Clear selection',
  selectedHostsCount: '{count} selected',
  targetNoHosts: 'No servers are available yet. Add one on the Servers tab first.',
  targetNoMatch: 'No servers match this search.',
  chooseGroup: 'Choose a group…',
  chooseTag: 'Choose a tag…',
  noGroupsAvailable: 'No server has a group yet.',
  noTagsAvailable: 'No server has a tag yet.',
  targetRequired: 'Choose at least one target server for this run.',
  commandLabel: 'Command',
  commandPlaceholder: 'uptime',
  insertSnippet: 'Insert snippet',
  fieldSudo: 'Run with sudo',
  fieldTimeout: 'Timeout (seconds)',
  fieldConcurrency: 'Concurrency',
  fieldTask: 'Task',
  fieldTaskHint: 'Optional. Steps with the same task are grouped into one entry in Tamio activity.',
  taskPlaceholder: 'e.g. Install nginx',
  timeoutInvalid: 'Enter a whole number of seconds from 1 to 3600.',
  concurrencyInvalid: 'Enter a whole-number concurrency from 1 to 32.',
  commandRequired: 'Enter a command to run.',
  runButton: 'Run command',
  waitingTitle: 'Waiting for Tamio approval or result',
  waitingDesc: 'Approve or decline the request in Tamio. This can take as long as you need; the request is never cancelled automatically.',
  resultsTitle: 'Run results',
  resultsSummary: '{count} servers succeeded',
  resultsClear: 'Clear results',
  resultsEmpty: 'Tamio returned no results for this run.',
  exitCodeZero: 'exit 0',
  exitCodeValue: 'exit {code}',
  exitCodeUnknown: 'no exit code',
  resultSeconds: '{value}s',
  resultTruncatedBadge: 'Output truncated',
  resultTruncatedNote: 'Output was truncated by the Host at 50,000 characters.',
  resultOutputLabel: 'Output from {host}',
  resultNoOutput: 'No output',
  resultsIssues: '{ok} succeeded, {other} failed or returned no exit code',
  resultErrorLabel: 'Error',

  // Snippets
  snippetsSearchPlaceholder: 'Search snippets…',
  addSnippet: 'Add snippet',
  snippetsEmptyTitle: 'No snippets yet',
  snippetsEmptyDesc: 'Save commands you run often, then run them here or insert them into the command runner.',
  snippetsNoMatchTitle: 'No snippets match this search',
  snippetsNoMatchDesc: 'Try a different search term.',
  snippetShowCode: 'Show code',
  snippetHideCode: 'Hide code',
  snippetCodeLabel: 'Code for {name}',
  snippetNoCode: 'This snippet has no code.',
  useInRunner: 'Use in command runner',
  run: 'Run',
  addSnippetTitle: 'Add snippet',
  editSnippetTitle: 'Edit snippet',
  snippetNameLabel: 'Name',
  snippetGroupLabel: 'Group',
  snippetCommentLabel: 'Comment',
  snippetCodeFieldLabel: 'Code',
  snippetNamePlaceholder: 'Update packages',
  snippetCommentPlaceholder: 'What does this snippet do?',
  snippetNameRequired: 'Enter a snippet name.',
  snippetCodeRequired: 'Enter the snippet code.',
  snippetDeleteTitle: 'Delete snippet',
  snippetDeleteConfirm: 'Remove the snippet “{name}”? This cannot be undone.',
  snippetAdded: 'Saved snippet {name}.',
  snippetUpdated: 'Updated snippet {name}.',
  snippetDeleted: 'Removed snippet {name}.',
  runSnippetTitle: 'Run snippet: {name}',
  runSnippetDesc: 'The saved code runs on the chosen servers after you approve it in Tamio.',

  // SSH keys
  keysEmptyTitle: 'No SSH keys yet',
  keysEmptyDesc: 'Generate an Ed25519 key or import an existing private key, then choose it when adding or editing a server.',
  addKey: 'Add SSH key',
  addKeyTitle: 'Add SSH key',
  keyNameLabel: 'Name',
  keyGroupLabel: 'Group',
  keyModeLabel: 'Key source',
  keyModeGenerate: 'Generate Ed25519',
  keyModeImport: 'Import private key',
  keyModeGenerateHint: 'Tamio generates a new Ed25519 key pair. The private key stays in Tamio; only the public key is shown here.',
  keyModeImportHint: 'Paste an existing private key. It is write-only and is never shown again.',
  keyPrivateKeyLabel: 'Private key',
  keyPrivateKeyPlaceholder: 'Paste an OpenSSH or PEM private key',
  keyPublicKeyOptionalLabel: 'Public key (optional)',
  keyPassphraseOptionalLabel: 'Passphrase (optional)',
  keyPassphraseHint: 'Write-only. Leave blank when the key has no passphrase.',
  keyNamePlaceholder: 'deploy-key',
  keyGroupPlaceholder: 'production',
  keyNameRequired: 'Enter a name for this identity.',
  keyPrivateKeyRequired: 'Paste the private key to import.',
  keyPrivateKeyInvalid: 'That does not look like a PEM private key (expected a “PRIVATE KEY” block).',
  keyAddedTitle: 'SSH key “{name}” was added.',
  keyAddedPublicKeyHint: 'Copy this public key to the server’s authorized_keys file:',
  keyAddedNoPublicKey: 'Tamio returned no public key for this identity.',
  keyAddedToast: 'Added SSH key {name}.',
  identityKind_key: 'Private key',
  identityKind_agent: 'SSH agent',
  identityKind_password: 'Password',
  identityKind_unknown: 'Identity',
  identityNoPublicKey: 'No public key is stored for this identity.',
  identityShowPublicKey: 'Show full public key',
  identityHidePublicKey: 'Hide full public key',
  identityPublicKeyLabel: 'Full public key for {name}',
  identityUsedBy: 'Used by: {hosts}',
  identityUnused: 'Not used by any server.',
  keyDeleteTitle: 'Remove SSH key',
  keyDeleteUsedBy: 'Remove the key “{name}”? These servers will lose their sign-in: {hosts}.',
  keyDeleteUnused: 'Remove the key “{name}”? No server uses it.',
  keyDeleted: 'Removed SSH key {name}.',
  removeKey: 'Remove key',

  // Port forwards
  forwardsEmptyTitle: 'No port forwards yet',
  forwardsEmptyDesc: 'Forward a local or remote port through one of your servers.',
  addForward: 'Add port forward',
  forwardRunning: 'Running',
  forwardStopped: 'Stopped',
  forwardDirectionLocal: 'Local forward',
  forwardDirectionRemote: 'Remote forward',
  forwardLocalDesc: 'Listens on localhost:{bindPort} on this Mac and forwards through {host} to {targetHost}:{targetPort}.',
  forwardRemoteDesc: 'Listens on port {bindPort} on {host}; traffic reaches {targetHost}:{targetPort} from this Mac.',
  forwardNoHost: 'Unknown server',
  start: 'Start',
  stop: 'Stop',
  starting: 'Starting…',
  stopping: 'Stopping…',
  removing: 'Removing…',
  forwardStarted: 'Started port forward.',
  forwardStoppedToast: 'Stopped port forward.',
  forwardAdded: 'Added port forward.',
  forwardDeleted: 'Removed port forward.',
  forwardDeleteTitle: 'Delete port forward',
  forwardDeleteConfirm: 'Remove the port forward {mapping}? A running forward is stopped first.',
  addForwardTitle: 'Add port forward',
  fieldHost: 'Server',
  chooseHost: 'Choose a server…',
  forwardDirectionLabel: 'Direction',
  forwardLocalHelp: 'Local forward: a port on this Mac reaches the target through the server.',
  forwardRemoteHelp: 'Remote forward: a port on the server reaches the target from this Mac.',
  fieldBindPort: 'Bind port',
  fieldTargetHost: 'Target host',
  targetHostPlaceholder: '127.0.0.1',
  fieldTargetPort: 'Target port',
  fieldStartNow: 'Start after adding',
  portPlaceholder: '8080',
  bindPortInvalid: 'Enter a whole-number bind port from 1 to 65535.',
  targetPortInvalid: 'Enter a whole-number target port from 1 to 65535.',
  targetHostRequired: 'Enter the target host.',
  hostRequired: 'Choose a server for this forward.',
  noHostsForForward: 'Add a server before creating a port forward.',

  // Activity
  activityHostLabel: 'Server',
  activityHostAll: 'All servers',
  activityLimitLabel: 'Entries to show',
  activityLimitOption: 'Latest {count}',
  recordActivity: 'Record activity',
  activityLoading: 'Loading activity…',
  activityEmptyTitle: 'No activity yet',
  activityEmptyDesc: 'Commands run here and changes made through Tamio appear in this log. You can also record work done outside Tamio.',
  activityShowDetails: 'Show details',
  activityHideDetails: 'Hide details',
  activityDetailLabel: 'Details',
  activityResultsLabel: 'Per-server results',
  activityStepsLabel: 'Steps',
  activityStepsCount: '{count} steps',
  activityTaskLabel: 'Task: {task}',
  activityDevice: 'on {device}',
  activityNoSummary: 'No summary recorded.',
  activityNoDetail: 'No detail was recorded.',
  activityNoOutput: 'No output',
  activityDetailTruncated: 'Details were truncated by the Host.',
  activitySummaryTruncated: 'The summary was truncated by the Host.',
  activityOutcomeTruncated: 'The outcome was truncated by the Host.',
  activityResultsTruncated: 'Some per-server results were truncated by the Host.',
  activityStepsTruncated: 'Older steps were truncated by the Host.',
  activityResultTruncated: 'Output was truncated.',
  activityStepTruncated: 'This step was truncated.',
  activityStepNumber: 'Step {index}',
  recordTitle: 'Record activity',
  recordDesc: 'Log work you did outside Tamio so the next agent sees it on these servers.',
  recordSecretWarning: 'Never include passwords, private keys, tokens, or other secrets. Activity is shared with the next agent and synced by Tamio.',
  recordHostsLabel: 'Servers',
  recordSummaryLabel: 'Summary',
  recordSummaryPlaceholder: 'One line: what you did',
  recordDetailsLabel: 'Details',
  recordDetailsPlaceholder: 'What changed and why',
  recordCommandsLabel: 'Commands',
  recordCommandsPlaceholder: '$ apt-get update',
  recordCommandsHint: 'One command per line.',
  recordTaskLabel: 'Task',
  recordTaskHint: 'Optional. Groups related steps into one entry in Tamio activity.',
  recordTaskPlaceholder: 'e.g. Install nginx',
  recordHostsRequired: 'Select at least one server.',
  recordSummaryRequired: 'Enter a summary.',
  recordNoHosts: 'Add a server before recording activity.',
  recordSaving: 'Recording…',
  recordSaved: 'Activity recorded.',

  // Durations
  uptimeDhm: '{d}d {h}h {m}m',
  uptimeHm: '{h}h {m}m',
  uptimeMs: '{m}m {s}s',
  uptimeS: '{s}s',
  secondsValue: '{value}s',
}

const zh = {
  // Shell
  appTitle: 'Tamio',
  panel: 'Tamio',
  subtitle: '管理 SSH 服务器、密钥、代码片段和端口转发。',
  refresh: '刷新',
  refreshing: '正在刷新…',
  retry: '重试',
  retrying: '正在重试…',
  connect: '连接 Tamio',
  connecting: '正在连接…',
  connectedToast: '已连接到 Tamio。',
  connectNotReady: 'Tamio 尚未就绪，请稍候再试。',
  cancel: '取消',
  close: '关闭',
  save: '保存',
  saving: '正在保存…',
  deleting: '正在删除…',
  edit: '编辑',
  delete: '删除',
  copy: '复制',
  copied: '已复制到剪贴板。',
  copyFailedManual: '无法自动复制。请选中文字后手动复制。',
  dismiss: '关闭通知',
  clear: '清空',
  search: '搜索',
  yes: '是',
  no: '否',
  unknown: '未知',
  loading: '正在加载 Tamio…',
  goToServers: '前往服务器',
  clearFilters: '清除筛选条件',
  errorGeneric: '出现了一些问题。',
  errUnavailable: 'Tamio 当前不可用。请打开 Tamio 后重新连接。',
  errDeclined: '请求已在 Tamio 中被拒绝。',
  errTimeout: '请求等待 Tamio 超时。',
  errTamio: 'Tamio 报告了一个错误。',
  errNetwork: '无法连接 DSH Host，请确认 DSH 仍在运行。',
  errOwner: '只有 DSH 所有者可以使用此面板。',
  errSignIn: 'DSH 会话已过期，请重新登录并刷新面板。',
  errTooLarge: '请求超过 256 KiB，请缩短输入后重试。',
  errHttp: 'Host 返回了意外的响应。',
  notificationsLabel: '通知',
  modalCloseLabel: '关闭对话框',
  tabsLabel: 'Tamio 分区',
  unnamed: '未命名',
  optional: '可选',
  tabServers: '服务器',
  tabCommand: '运行命令',
  tabSnippets: '代码片段',
  tabKeys: 'SSH 密钥',
  tabForwards: '端口转发',
  tabActivity: '活动',
  approvalHint: '资源变更和命令执行需在 Tamio 中批准。手动登记的活动记录会直接保存。',
  statusConnected: '已连接',
  statusOffline: '离线',
  statusConnecting: '正在连接…',
  statusFailed: '连接失败',
  statusWaiting: '需要处理',
  statusDisabled: '已禁用',
  statusNotConnected: '未连接',
  loadErrorTitle: '无法加载 Tamio',

  // MCP access card
  settingsTitle: 'Tamio 连接设置',
  settingsExpose: '没有同名服务时，自动注册 {name} MCP 服务',
  settingsLoadingHint: '只影响本插件注册的服务。DSH 中已有的同名服务保留原配置。',
  settingsEager: '立即加载',
  settingsOnDemand: '按需加载',
  settingsLaunch: '点击“连接 Tamio”时允许自动启动应用',
  settingsHint: '保存后会重新加载插件。若已有 home 层共享配置，DSH 会同步更新其他配置档使用的共享设置。',
  settingsReadOnly: '当前配置不支持在此编辑，请使用 cordis.patch.yml。',
  settingsSaved: '设置已保存。',
  settingsBusy: 'Tamio 有操作正在进行，请在完成后重试。',
  settingsChanged: '设置已变更，请刷新后重新编辑。',
  settingsError: 'DSH 无法保存设置，请检查配置覆盖项。',
  mcpTitle: 'MCP 接入',
  mcpDisabledHint: '已关闭自动注册（exposeMcpTools）。面板仍可通过本地套接字连接 Tamio。',
  offlineManualNote: '自动启动已关闭。请手动打开 Tamio，启用 MCP 服务后再连接。',
  mcpDesc: 'DSH 如何访问 Tamio 的 MCP 工具。重启会重新连接现有服务器；测试只会探测连接。',
  mcpRestart: '重启 MCP',
  mcpRestarting: '正在重启 MCP…',
  mcpTest: '测试 MCP',
  mcpTesting: '正在测试 MCP…',
  mcpRestarted: 'MCP 服务器已重启。',
  mcpServerLabel: '服务器',
  mcpStateLabel: '状态',
  mcpToolsLabel: '工具',
  mcpToolCount: '{count} 个工具',
  mcpNamespaceHint: '通过 {name} 工具命名空间提供。',
  mcpOwnerLabel: '归属',
  mcpOwner_plugin: '由本插件注册',
  mcpOwner_configured: '已有 DSH 服务',
  mcpOwner_other: '由其他来源注册',
  mcpOwner_none: '未配置',
  mcpOwner_unknown: '未知',
  mcpRegistrationLabel: '注册情况',
  mcpNotExposed: '未暴露给 Agent',
  mcpManagerUnavailable: '此 DSH 配置中无法使用 MCP 管理器。',
  mcpToolLoadingLabel: '工具加载方式',
  mcpToolLoadingDefault: '默认',
  mcpToolLoadingNotReported: '未报告',
  mcpMessageLabel: '消息',
  mcpLastErrorLabel: '最近错误',
  mcpReasonLabel: '原因',
  mcpCleanupWarning: 'DSH 未能确认测试连接已关闭。',
  mcpTestPassed: 'MCP 测试通过。',
  mcpTestFailed: 'MCP 测试失败。',
  mcpTestDuration: '{ms} 毫秒',
  mcpTestServer: '{name} {version}',
  mcpTestTools: '返回了 {count} 个工具',
  mcpTestTruncated: '工具列表已被截断。',
  mcpTestNoTools: '未返回任何工具名称。',
  mcpState_connected: '已连接',
  mcpState_connecting: '正在连接',
  mcpState_reconnecting: '正在重新连接',
  mcpState_closed: '已关闭',
  mcpState_waitingCredentials: '等待凭据',
  mcpState_waitingAuthorization: '等待授权',
  mcpState_failed: '失败',
  mcpState_disabled: '已禁用',
  mcpState_unknown: '未知',

  // Offline state
  offlineTitle: 'Tamio 尚未连接',
  offlineDesc: '无法访问 Tamio 或其本地套接字。请确认已在 Tamio 的 Settings › MCP 中开启 MCP server。',
  offlineReason: '最近错误',
  offlineDetailsTitle: '连接详情',
  offlineAppSection: 'Tamio 应用',
  offlineSocketSection: '套接字',
  offlineMcpSection: 'MCP 服务器',
  offlineInstalled: '已安装',
  offlineAppPath: '应用路径',
  offlineMcpCommand: 'MCP 命令',
  offlineSocketPath: '套接字路径',
  offlineSocketExists: '套接字存在',
  offlineSocketConnected: '套接字已连接',
  offlineServerInfo: '服务器',
  offlineProtocol: '协议版本',
  offlineToolCount: '套接字报告的工具数',
  offlineConnectNote: '“连接”会在需要时请求 Tamio 启动，最长约 20 秒；“刷新”只会重新检查状态。',
  offlineStatusUnavailable: '暂时无法获取连接状态。',

  // Servers
  serversSearchPlaceholder: '搜索服务器…',
  serversGroupFilter: '分组',
  serversGroupAll: '所有分组',
  serversGroupUngrouped: '未分组',
  addServer: '添加服务器',
  exportSshConfig: '导出 SSH 配置',
  serversShown: '显示 {shown} / {total} 台服务器',
  serversEmptyTitle: '还没有服务器',
  serversEmptyDesc: '添加你的第一台 SSH 服务器。登录信息由 Tamio 保存，DSH 不会接触密码或私钥。',
  serversNoMatchTitle: '没有符合筛选条件的服务器',
  serversNoMatchDesc: '请尝试其他搜索词或分组筛选。',
  hostDetailsToggle: '显示 {name} 的实时状态',
  hostAuthLabel: '登录方式',
  auth_key: 'SSH 密钥',
  auth_agent: 'SSH Agent',
  auth_password: '密码',
  auth_none: '无凭据',
  auth_missing: '未配置',
  auth_unknown: '未知登录方式',
  hostIdentityLabel: '身份：{name}',
  hostLastConnected: '上次连接：{when}',
  hostNeverConnected: '从未连接',
  hostKeyTypeLabel: '密钥类型：{type}',
  hostProxyLabel: '代理命令',
  addHostTitle: '添加服务器',
  editHostTitle: '编辑服务器',
  hostDeleteTitle: '删除服务器',
  hostDeleteConfirm: '从 Tamio 移除“{name}”（{endpoint}）？此操作无法撤销。',
  hostDeleted: '已移除服务器 {name}。',
  hostAdded: '已添加服务器 {name}。',
  hostUpdated: '已更新服务器 {name}。',
  fieldName: '名称',
  fieldAddress: '地址',
  fieldPort: '端口',
  fieldUsername: '用户名',
  fieldGroup: '分组',
  fieldTags: '标签',
  fieldTagsHint: '多个标签用逗号分隔，留空表示没有标签。',
  fieldTagsPlaceholder: 'web, prod',
  fieldComment: '备注',
  fieldCommentPlaceholder: '这台服务器用来做什么？',
  fieldProxyCommand: '代理命令',
  fieldProxyHint: '可选的 ProxyCommand，用于替代直连，例如 cloudflared access ssh --hostname %h',
  fieldAuthMode: '登录方式',
  authKeep: '保持不变',
  authPassword: '密码',
  authIdentity: 'SSH 密钥身份',
  authNoneOption: '无凭据',
  authLater: '稍后配置',
  fieldPassword: '密码',
  fieldPasswordHint: '只写字段。Tamio 会保存密码，之后不会再显示。',
  fieldIdentity: 'SSH 密钥身份',
  identityPlaceholder: '选择一个身份…',
  noIdentitiesHint: '还没有 SSH 密钥身份。请先在“SSH 密钥”页添加，或稍后再配置登录方式。',
  fieldNamePlaceholder: 'prod-web-01',
  fieldAddressPlaceholder: '203.0.113.10 或 example.com',
  fieldUsernamePlaceholder: 'root',
  fieldGroupPlaceholder: 'production',
  fieldProxyPlaceholder: 'cloudflared access ssh --hostname %h',
  addressRequired: '请输入服务器地址。',
  portInvalid: '请输入 1 到 65535 之间的整数端口。',
  passwordRequired: '请输入要为此服务器保存的密码。',
  identityRequired: '请选择一个 SSH 密钥身份。',
  metricsTitle: '实时状态',
  metricsRefresh: '刷新状态',
  metricsLoading: '正在加载实时指标…',
  metricsUnavailable: 'Tamio 暂时没有这台服务器的实时指标，可点击刷新重试。',
  metricCpu: 'CPU',
  metricMemory: '内存',
  metricRootDisk: '根磁盘',
  metricLoad: '平均负载',
  metricUptime: '运行时间',
  metricNetwork: '网络',
  metricOs: '系统',
  metricDisks: '文件系统',
  metricCores: '{count} 核',
  metricSwap: '交换分区 {value}',
  metricNetworkRates: '↓ {down} · ↑ {up}',
  metricTrafficSinceBoot: '自启动以来：↓ {down} · ↑ {up}',
  metricUpdated: '更新于 {when}',
  metricDiskLine: '已用 {percent} · {used} / {size}',
  percentValue: '{value}%',
  exportTitle: '导出 SSH 配置',
  exportLoading: '正在生成 SSH 配置…',
  exportScopeAll: '包含全部 {count} 台服务器。',
  exportScopeFiltered: '包含当前搜索或分组筛选结果中的 {count} / {total} 台服务器。',
  exportEmpty: 'Tamio 返回了空的 SSH 配置。',
  exportCopy: '复制配置',
  exportCopied: 'SSH 配置已复制到剪贴板。',
  exportCopyFailed: '无法自动复制。请选中配置文字后手动复制。',
  exportNote: '配置只包含 HostName、Port、User 和 ProxyCommand，不含任何密钥或密码。',

  // Command runner
  targetLabel: '目标服务器',
  targetAll: '所有服务器',
  targetHosts: '选定服务器',
  targetGroup: '分组',
  targetTag: '标签',
  targetAllHint: '将在全部 {count} 台服务器上运行，请核对目标后再执行。',
  targetSearchHosts: '搜索服务器…',
  selectAll: '全选',
  clearSelection: '清除选择',
  selectedHostsCount: '已选 {count} 台',
  targetNoHosts: '还没有可用的服务器，请先在“服务器”页添加。',
  targetNoMatch: '没有符合搜索的服务器。',
  chooseGroup: '选择一个分组…',
  chooseTag: '选择一个标签…',
  noGroupsAvailable: '还没有服务器设置分组。',
  noTagsAvailable: '还没有服务器设置标签。',
  targetRequired: '请至少选择一台目标服务器。',
  commandLabel: '命令',
  commandPlaceholder: 'uptime',
  insertSnippet: '插入代码片段',
  fieldSudo: '使用 sudo 运行',
  fieldTimeout: '超时（秒）',
  fieldConcurrency: '并发数',
  fieldTask: '任务',
  fieldTaskHint: '可选。相同任务的步骤会在 Tamio 活动记录中合并为一条。',
  taskPlaceholder: '例如：安装 nginx',
  timeoutInvalid: '请输入 1 到 3600 之间的整数秒数。',
  concurrencyInvalid: '请输入 1 到 32 之间的整数并发数。',
  commandRequired: '请输入要运行的命令。',
  runButton: '运行命令',
  waitingTitle: '正在等待 Tamio 批准或返回结果',
  waitingDesc: '请在 Tamio 中批准或拒绝此请求。无论需要多久，请求都不会被自动取消。',
  resultsTitle: '运行结果',
  resultsSummary: '{count} 台服务器运行成功',
  resultsClear: '清除结果',
  resultsEmpty: 'Tamio 没有返回本次运行的结果。',
  exitCodeZero: '退出码 0',
  exitCodeValue: '退出码 {code}',
  exitCodeUnknown: '无退出码',
  resultSeconds: '{value} 秒',
  resultTruncatedBadge: '输出已截断',
  resultTruncatedNote: 'Host 已将输出截断至 50,000 个字符。',
  resultOutputLabel: '{host} 的输出',
  resultNoOutput: '无输出',
  resultsIssues: '{ok} 台成功，{other} 台失败或未返回退出码',
  resultErrorLabel: '错误',

  // Snippets
  snippetsSearchPlaceholder: '搜索代码片段…',
  addSnippet: '添加代码片段',
  snippetsEmptyTitle: '还没有代码片段',
  snippetsEmptyDesc: '保存经常运行的命令，之后可以在这里运行，或插入到命令运行器中。',
  snippetsNoMatchTitle: '没有符合搜索的代码片段',
  snippetsNoMatchDesc: '请尝试其他搜索词。',
  snippetShowCode: '显示代码',
  snippetHideCode: '隐藏代码',
  snippetCodeLabel: '{name} 的代码',
  snippetNoCode: '此代码片段没有内容。',
  useInRunner: '用于命令运行器',
  run: '运行',
  addSnippetTitle: '添加代码片段',
  editSnippetTitle: '编辑代码片段',
  snippetNameLabel: '名称',
  snippetGroupLabel: '分组',
  snippetCommentLabel: '备注',
  snippetCodeFieldLabel: '代码',
  snippetNamePlaceholder: '更新软件包',
  snippetCommentPlaceholder: '这个代码片段做什么？',
  snippetNameRequired: '请输入代码片段名称。',
  snippetCodeRequired: '请输入代码片段内容。',
  snippetDeleteTitle: '删除代码片段',
  snippetDeleteConfirm: '移除代码片段“{name}”？此操作无法撤销。',
  snippetAdded: '已保存代码片段 {name}。',
  snippetUpdated: '已更新代码片段 {name}。',
  snippetDeleted: '已移除代码片段 {name}。',
  runSnippetTitle: '运行代码片段：{name}',
  runSnippetDesc: '在 Tamio 中批准后，保存的代码将在选定的服务器上运行。',

  // SSH keys
  keysEmptyTitle: '还没有 SSH 密钥',
  keysEmptyDesc: '生成 Ed25519 密钥或导入现有私钥，然后在添加或编辑服务器时选择它。',
  addKey: '添加 SSH 密钥',
  addKeyTitle: '添加 SSH 密钥',
  keyNameLabel: '名称',
  keyGroupLabel: '分组',
  keyModeLabel: '密钥来源',
  keyModeGenerate: '生成 Ed25519',
  keyModeImport: '导入私钥',
  keyModeGenerateHint: 'Tamio 会生成新的 Ed25519 密钥对。私钥保留在 Tamio 中，这里只显示公钥。',
  keyModeImportHint: '粘贴现有的私钥。它是只写字段，之后不会再显示。',
  keyPrivateKeyLabel: '私钥',
  keyPrivateKeyPlaceholder: '在此粘贴 OpenSSH 或 PEM 私钥内容',
  keyPublicKeyOptionalLabel: '公钥（可选）',
  keyPassphraseOptionalLabel: '口令（可选）',
  keyPassphraseHint: '只写字段。密钥没有口令时请留空。',
  keyNamePlaceholder: 'deploy-key',
  keyGroupPlaceholder: 'production',
  keyNameRequired: '请输入此身份的名称。',
  keyPrivateKeyRequired: '请粘贴要导入的私钥。',
  keyPrivateKeyInvalid: '这看起来不是 PEM 私钥（应包含“PRIVATE KEY”块）。',
  keyAddedTitle: '已添加 SSH 密钥“{name}”。',
  keyAddedPublicKeyHint: '请将此公钥复制到服务器的 authorized_keys 文件中：',
  keyAddedNoPublicKey: 'Tamio 没有为此身份返回公钥。',
  keyAddedToast: '已添加 SSH 密钥 {name}。',
  identityKind_key: '私钥',
  identityKind_agent: 'SSH Agent',
  identityKind_password: '密码',
  identityKind_unknown: '身份',
  identityNoPublicKey: '此身份没有保存公钥。',
  identityShowPublicKey: '显示完整公钥',
  identityHidePublicKey: '隐藏完整公钥',
  identityPublicKeyLabel: '{name} 的完整公钥',
  identityUsedBy: '使用此密钥的服务器：{hosts}',
  identityUnused: '没有任何服务器使用此密钥。',
  keyDeleteTitle: '移除 SSH 密钥',
  keyDeleteUsedBy: '移除密钥“{name}”？以下服务器将失去登录凭据：{hosts}。',
  keyDeleteUnused: '移除密钥“{name}”？没有服务器在使用它。',
  keyDeleted: '已移除 SSH 密钥 {name}。',
  removeKey: '移除密钥',

  // Port forwards
  forwardsEmptyTitle: '还没有端口转发',
  forwardsEmptyDesc: '通过你的某台服务器转发本地或远程端口。',
  addForward: '添加端口转发',
  forwardRunning: '运行中',
  forwardStopped: '已停止',
  forwardDirectionLocal: '本地转发',
  forwardDirectionRemote: '远程转发',
  forwardLocalDesc: '在本机 localhost:{bindPort} 监听，并通过 {host} 转发到 {targetHost}:{targetPort}。',
  forwardRemoteDesc: '在 {host} 的 {bindPort} 端口监听；流量从本机到达 {targetHost}:{targetPort}。',
  forwardNoHost: '未知服务器',
  start: '启动',
  stop: '停止',
  starting: '正在启动…',
  stopping: '正在停止…',
  removing: '正在移除…',
  forwardStarted: '已启动端口转发。',
  forwardStoppedToast: '已停止端口转发。',
  forwardAdded: '已添加端口转发。',
  forwardDeleted: '已移除端口转发。',
  forwardDeleteTitle: '删除端口转发',
  forwardDeleteConfirm: '移除端口转发 {mapping}？如果它正在运行，会先被停止。',
  addForwardTitle: '添加端口转发',
  fieldHost: '服务器',
  chooseHost: '选择服务器…',
  forwardDirectionLabel: '方向',
  forwardLocalHelp: '本地转发：本机上的端口通过服务器访问目标。',
  forwardRemoteHelp: '远程转发：服务器上的端口从本机访问目标。',
  fieldBindPort: '绑定端口',
  fieldTargetHost: '目标主机',
  targetHostPlaceholder: '127.0.0.1',
  fieldTargetPort: '目标端口',
  fieldStartNow: '添加后立即启动',
  portPlaceholder: '8080',
  bindPortInvalid: '请输入 1 到 65535 之间的整数绑定端口。',
  targetPortInvalid: '请输入 1 到 65535 之间的整数目标端口。',
  targetHostRequired: '请输入目标主机。',
  hostRequired: '请为此转发选择一台服务器。',
  noHostsForForward: '请先添加服务器，再创建端口转发。',

  // Activity
  activityHostLabel: '服务器',
  activityHostAll: '所有服务器',
  activityLimitLabel: '显示条数',
  activityLimitOption: '最近 {count} 条',
  recordActivity: '记录活动',
  activityLoading: '正在加载活动记录…',
  activityEmptyTitle: '还没有活动记录',
  activityEmptyDesc: '在这里运行的命令以及通过 Tamio 所做的更改都会出现在此日志中。你也可以记录在 Tamio 之外完成的工作。',
  activityShowDetails: '显示详情',
  activityHideDetails: '隐藏详情',
  activityDetailLabel: '详情',
  activityResultsLabel: '各服务器结果',
  activityStepsLabel: '步骤',
  activityStepsCount: '{count} 个步骤',
  activityTaskLabel: '任务：{task}',
  activityDevice: '设备：{device}',
  activityNoSummary: '没有记录摘要。',
  activityNoDetail: '没有记录详情。',
  activityNoOutput: '无输出',
  activityDetailTruncated: '详情已被 Host 截断。',
  activitySummaryTruncated: '摘要已被 Host 截断。',
  activityOutcomeTruncated: '结果状态已被 Host 截断。',
  activityResultsTruncated: '部分服务器结果已被 Host 截断。',
  activityStepsTruncated: '较早的步骤已被 Host 截断。',
  activityResultTruncated: '输出已被截断。',
  activityStepTruncated: '此步骤已被截断。',
  activityStepNumber: '步骤 {index}',
  recordTitle: '记录活动',
  recordDesc: '记录你在 Tamio 之外完成的工作，让下一位 Agent 能在这些服务器上看到。',
  recordSecretWarning: '切勿记录密码、私钥、令牌或其他机密信息。活动记录会提供给下一位 Agent，并由 Tamio 同步。',
  recordHostsLabel: '服务器',
  recordSummaryLabel: '摘要',
  recordSummaryPlaceholder: '一行说明：你做了什么',
  recordDetailsLabel: '详情',
  recordDetailsPlaceholder: '改动了什么以及原因',
  recordCommandsLabel: '命令',
  recordCommandsPlaceholder: '$ apt-get update',
  recordCommandsHint: '每行一条命令。',
  recordTaskLabel: '任务',
  recordTaskHint: '可选。把相关步骤归入 Tamio 活动记录中的同一条目。',
  recordTaskPlaceholder: '例如：安装 nginx',
  recordHostsRequired: '请至少选择一台服务器。',
  recordSummaryRequired: '请输入摘要。',
  recordNoHosts: '请先添加服务器，再记录活动。',
  recordSaving: '正在记录…',
  recordSaved: '活动已记录。',

  // Durations
  uptimeDhm: '{d} 天 {h} 小时 {m} 分',
  uptimeHm: '{h} 小时 {m} 分',
  uptimeMs: '{m} 分 {s} 秒',
  uptimeS: '{s} 秒',
  secondsValue: '{value} 秒',
}


// Host API access and small defensive formatting helpers shared by every view.
// The browser only ever calls POST /tamio/api with {op, args}; the Host owns
// validation, credentials and approval. Nothing here logs request bodies.

class ApiError extends Error {
  constructor(code, message, status) {
    super(message || code || 'API_ERROR')
    this.name = 'ApiError'
    this.code = code || 'API_ERROR'
    this.status = typeof status === 'number' ? status : 0
  }
}

async function callApi(op, args) {
  let response
  try {
    response = await fetch('tamio/api', {
      mode: 'same-origin',
      redirect: 'error',
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ op: op, args: args && typeof args === 'object' ? args : {} }),
    })
  } catch (error) {
    throw new ApiError('NETWORK', '', 0)
  }
  let payload = null
  try {
    payload = await response.json()
  } catch (error) {
    throw new ApiError('HTTP_' + response.status, '', response.status)
  }
  // Domain failures (and request-level 403/405/415/413 answers) carry a JSON
  // error body, so the JSON is inspected before the HTTP status is considered.
  if (payload && typeof payload === 'object') {
    if (payload.error && typeof payload.error === 'object') {
      const code = asText(payload.error.code) || ('HTTP_' + response.status)
      throw new ApiError(code, asText(payload.error.message), response.status)
    }
    if (response.ok && payload.ok === true) return payload.data
  }
  throw new ApiError('HTTP_' + response.status, '', response.status)
}

function errorMessage(error, t) {
  const code = error && typeof error.code === 'string' ? error.code : ''
  const detail = error && typeof error.message === 'string' ? error.message.trim() : ''
  if (error && error.status === 401) return t('errSignIn')
  if (code === 'FORBIDDEN' || (error && error.status === 403)) return t('errOwner')
  if (error && error.status === 413) return t('errTooLarge')
  if (code === 'TAMIO_UNAVAILABLE') return t('errUnavailable')
  if (code === 'TAMIO_DECLINED') return t('errDeclined')
  if (code === 'TAMIO_TIMEOUT') return t('errTimeout')
  if (code === 'TAMIO_ERROR') return detail || t('errTamio')
  if (code === 'TAMIO_BUSY') return t('settingsBusy')
  if (code === 'SETTINGS_CHANGED') return t('settingsChanged')
  if (code === 'SETTINGS_ERROR') return t('settingsError')
  if (code === 'NETWORK') return t('errNetwork')
  if (code === 'BAD_REQUEST') return detail || t('errHttp')
  if (code.indexOf('HTTP_') === 0) return detail ? t('errHttp') + ' (' + detail + ')' : t('errHttp')
  return detail || t('errorGeneric')
}

function asArray(value) {
  return Array.isArray(value) ? value : []
}

function asText(value) {
  if (typeof value === 'string') return value
  if (typeof value === 'number' && isFinite(value)) return String(value)
  return ''
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function finiteNumber(value) {
  return typeof value === 'number' && isFinite(value) ? value : null
}

function uniqueStrings(values) {
  const out = []
  const seen = new Set()
  for (const value of values) {
    const text = asText(value)
    if (text && !seen.has(text)) {
      seen.add(text)
      out.push(text)
    }
  }
  return out
}

function parseTags(value) {
  return uniqueStrings(String(value === null || value === undefined ? '' : value).split(',').map(part => part.trim()))
}

function splitCommandLines(value) {
  return String(value === null || value === undefined ? '' : value)
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean)
}

// Strict non-negative integer field parser; returns null for anything else.
function parseIntegerField(value) {
  const text = String(value === null || value === undefined ? '' : value).trim()
  if (!/^\d+$/.test(text)) return null
  const number = Number(text)
  return Number.isSafeInteger(number) ? number : null
}

function clampPercent(value) {
  const number = finiteNumber(value)
  if (number === null) return null
  return Math.max(0, Math.min(100, number))
}

function formatPercent(value) {
  const clamped = clampPercent(value)
  if (clamped === null) return ''
  return String(Math.round(clamped * 10) / 10)
}

function formatBytes(value) {
  const number = finiteNumber(value)
  if (number === null || number < 0) return ''
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
  let size = number
  let index = 0
  while (size >= 1024 && index < units.length - 1) {
    size = size / 1024
    index += 1
  }
  const rounded = index === 0 ? Math.round(size) : size >= 100 ? Math.round(size) : Math.round(size * 10) / 10
  return String(rounded) + ' ' + units[index]
}

function formatRate(value) {
  const bytes = formatBytes(value)
  return bytes ? bytes + '/s' : ''
}

function formatDate(value) {
  if (value === null || value === undefined || value === '') return ''
  const date = new Date(value)
  if (isNaN(date.getTime())) return typeof value === 'string' ? value : ''
  try {
    return date.toLocaleString()
  } catch (error) {
    return date.toISOString()
  }
}

function dateMs(value) {
  if (value === null || value === undefined || value === '') return 0
  const date = new Date(value)
  const ms = date.getTime()
  return isNaN(ms) ? 0 : ms
}

function formatUptime(seconds, t) {
  const number = finiteNumber(seconds)
  if (number === null || number < 0) return ''
  const total = Math.floor(number)
  const days = Math.floor(total / 86400)
  const hours = Math.floor((total % 86400) / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const secs = total % 60
  if (days > 0) return t('uptimeDhm', { d: String(days), h: String(hours), m: String(minutes) })
  if (hours > 0) return t('uptimeHm', { h: String(hours), m: String(minutes) })
  if (minutes > 0) return t('uptimeMs', { m: String(minutes), s: String(secs) })
  return t('uptimeS', { s: String(secs) })
}

function formatSeconds(value, t) {
  const number = finiteNumber(value)
  if (number === null || number < 0) return ''
  const rounded = Math.round(number * 10) / 10
  return t('secondsValue', { value: String(rounded) })
}

function truncateText(value, max) {
  const text = asText(value)
  if (text.length <= max) return text
  return text.slice(0, max) + '…'
}

// ---- Domain references: every request sends an id (or the documented fallback). ----

function hostRef(host) {
  if (!isObject(host)) return ''
  return asText(host.id) || asText(host.name) || asText(host.address)
}

function hostLabel(host, t) {
  if (!isObject(host)) return t('unnamed')
  return asText(host.name) || asText(host.address) || asText(host.id) || t('unnamed')
}

function hostPort(host) {
  const number = isObject(host) ? Number(host.port) : NaN
  return isFinite(number) && number > 0 ? Math.floor(number) : 22
}

function formatEndpoint(address, port) {
  const host = address || '—'
  const shown = host.indexOf(':') >= 0 && host.charAt(0) !== '[' ? '[' + host + ']' : host
  return shown + ':' + port
}

function hostEndpoint(host) {
  if (!isObject(host)) return '—'
  return formatEndpoint(asText(host.address), hostPort(host))
}

function identityRef(identity) {
  if (!isObject(identity)) return ''
  return asText(identity.id) || asText(identity.name)
}

function identityLabel(identity, t) {
  if (!isObject(identity)) return t('unnamed')
  return asText(identity.name) || asText(identity.id) || t('unnamed')
}

function identityKindLabel(kind, t) {
  switch (asText(kind)) {
    case 'key': return t('identityKind_key')
    case 'agent': return t('identityKind_agent')
    case 'password': return t('identityKind_password')
    default: return t('identityKind_unknown')
  }
}

function snippetRef(snippet) {
  if (!isObject(snippet)) return ''
  return asText(snippet.id) || asText(snippet.name)
}

function forwardRef(forward) {
  if (!isObject(forward)) return ''
  return asText(forward.id)
}

// Preselect an existing key identity only when host.identity or usedBy
// identifies it unambiguously; "Keep unchanged" stays the edit default.
function matchIdentity(host, identities) {
  if (!isObject(host)) return ''
  const current = asText(host.identity)
  if (current) {
    const byRef = identities.find(identity => asText(identity.id) === current || asText(identity.name) === current)
    if (byRef) return identityRef(byRef)
  }
  const hostName = asText(host.name)
  if (hostName) {
    const byUse = identities.find(identity => asArray(identity.usedBy).map(item => asText(item)).indexOf(hostName) >= 0)
    if (byUse) return identityRef(byUse)
  }
  return ''
}

async function writeClipboard(text) {
  try {
    if (typeof navigator === 'undefined' || !navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') return false
    await navigator.clipboard.writeText(String(text))
    return true
  } catch (error) {
    return false
  }
}


// Small original stroke icons drawn with currentColor; the sidebar entry uses
// TamioPanelIcon with the size the sidebar asks for.

function SvgIcon({ size = 16, className = '', children, viewBox = '0 0 24 24', strokeWidth = 1.7 }) {
  return h('svg', {
    viewBox: viewBox,
    width: size,
    height: size,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: strokeWidth,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
    focusable: 'false',
    className: 'dsh-tamio-icon' + (className ? ' ' + className : ''),
  }, children)
}

function TamioPanelIcon({ size }) {
  const edge = typeof size === 'number' && size > 0 ? size : 18
  return h('svg', {
    viewBox: '0 0 24 24',
    width: edge,
    height: edge,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
    focusable: 'false',
  },
  h('rect', { x: 3.75, y: 4.25, width: 16.5, height: 6.5, rx: 2.1 }),
  h('rect', { x: 3.75, y: 13.25, width: 16.5, height: 6.5, rx: 2.1 }),
  h('circle', { cx: 7.75, cy: 7.5, r: 1, fill: 'currentColor', stroke: 'none' }),
  h('circle', { cx: 7.75, cy: 16.5, r: 1, fill: 'currentColor', stroke: 'none' }),
  h('path', { d: 'M11 7.5h5.5M11 16.5h5.5' }))
}

function IconServer(props) {
  return h(SvgIcon, props,
    h('rect', { x: 3.5, y: 4, width: 17, height: 6.5, rx: 2 }),
    h('rect', { x: 3.5, y: 13.5, width: 17, height: 6.5, rx: 2 }),
    h('path', { d: 'M7 7.25h.01M7 16.75h.01M11 7.25h5.5M11 16.75h5.5' }))
}

function IconTerminal(props) {
  return h(SvgIcon, props,
    h('rect', { x: 3, y: 4.5, width: 18, height: 15, rx: 2.5 }),
    h('path', { d: 'm7 9 3 3-3 3M12.5 15h4.5' }))
}

function IconSnippets(props) {
  return h(SvgIcon, props,
    h('path', { d: 'm8.5 7.5-4.5 4.5 4.5 4.5M15.5 7.5l4.5 4.5-4.5 4.5M13.5 5.5l-3 13' }))
}

function IconKey(props) {
  return h(SvgIcon, props,
    h('circle', { cx: 8, cy: 12, r: 3.75 }),
    h('path', { d: 'M11.75 12H21M17.25 12v3.25M20 12v2.5' }))
}

function IconForward(props) {
  return h(SvgIcon, props,
    h('path', { d: 'M4 8h15M15.5 4.5 19 8l-3.5 3.5M20 16H5M8.5 12.5 5 16l3.5 3.5' }))
}

function IconActivity(props) {
  return h(SvgIcon, props,
    h('path', { d: 'M3.5 12h3.2l2.3-6 4 12 2.4-6h5.1' }))
}

function IconRefresh(props) {
  return h(SvgIcon, props,
    h('path', { d: 'M19.5 11a7.5 7.5 0 0 0-13.4-4.4L4 8.5M4 4.5v4h4M4.5 13a7.5 7.5 0 0 0 13.4 4.4L20 15.5M20 19.5v-4h-4' }))
}

function IconPlus(props) {
  return h(SvgIcon, props, h('path', { d: 'M12 5v14M5 12h14' }))
}

function IconTrash(props) {
  return h(SvgIcon, props,
    h('path', { d: 'M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.9 12a1.5 1.5 0 0 0 1.5 1.4h6.2a1.5 1.5 0 0 0 1.5-1.4l.9-12M10 11v5.5M14 11v5.5' }))
}

function IconEdit(props) {
  return h(SvgIcon, props,
    h('path', { d: 'M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3ZM13.5 6.5l3 3' }))
}

function IconClose(props) {
  return h(SvgIcon, props, h('path', { d: 'm6 6 12 12M18 6 6 18' }))
}

function IconChevronDown(props) {
  return h(SvgIcon, props, h('path', { d: 'm6 9 6 6 6-6' }))
}

function IconChevronRight(props) {
  return h(SvgIcon, props, h('path', { d: 'm9 6 6 6-6 6' }))
}

function IconCopy(props) {
  return h(SvgIcon, props,
    h('rect', { x: 8.5, y: 8.5, width: 11.5, height: 11.5, rx: 2.2 }),
    h('path', { d: 'M15.5 8.5v-2A2 2 0 0 0 13.5 4.5h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2' }))
}

function IconCheck(props) {
  return h(SvgIcon, props, h('path', { d: 'm5 12.5 4.5 4.5L19 7.5' }))
}

function IconWarning(props) {
  return h(SvgIcon, props,
    h('path', { d: 'M12 3.8 21 19.5H3L12 3.8Z' }),
    h('path', { d: 'M12 9.5v4.5M12 16.9h.01' }))
}

function IconInfo(props) {
  return h(SvgIcon, props,
    h('circle', { cx: 12, cy: 12, r: 8.5 }),
    h('path', { d: 'M12 11v5M12 8h.01' }))
}

function IconShield(props) {
  return h(SvgIcon, props,
    h('path', { d: 'M12 3.5 19.5 6v5.6c0 4.3-3 7.5-7.5 8.9-4.5-1.4-7.5-4.6-7.5-8.9V6L12 3.5Z' }),
    h('path', { d: 'm8.7 12 2.3 2.3 4.3-4.5' }))
}

function IconSearch(props) {
  return h(SvgIcon, props,
    h('circle', { cx: 10.5, cy: 10.5, r: 6.2 }),
    h('path', { d: 'm15.2 15.2 4.6 4.6' }))
}

function IconPlay(props) {
  return h(SvgIcon, props, h('path', { d: 'M7.5 5.3v13.4L19 12 7.5 5.3Z' }))
}

function IconStop(props) {
  return h(SvgIcon, props, h('rect', { x: 6, y: 6, width: 12, height: 12, rx: 2 }))
}

function IconExternal(props) {
  return h(SvgIcon, props,
    h('path', { d: 'M13 5h6v6M19 5l-8 8M11 6H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-4' }))
}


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


// Component-local CSS rendered as a <style> element by TamioPage. Every class
// is namespaced with dsh-tamio- and every surface, border and text colour is a
// DSH theme token so light and dark themes stay readable.
const CSS = `
.dsh-tamio-page {
  --dsh-tamio-radius: var(--dsw-radius-lg, 14px);
  --dsh-tamio-inset: clamp(16px, 4vw, 48px);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  height: 100%;
  overflow: hidden;
  background: var(--dsw-alias-bg-base, transparent);
  color: var(--dsw-alias-label-primary, inherit);
  font-family: var(--dsw-font-family, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif);
  font-size: 14px;
  line-height: 22px;
  -webkit-font-smoothing: antialiased;
}
.dsh-tamio-page *,
.dsh-tamio-page *::before,
.dsh-tamio-page *::after { box-sizing: border-box; }
.dsh-tamio-page button,
.dsh-tamio-page input,
.dsh-tamio-page select,
.dsh-tamio-page textarea { font-family: inherit; }
.dsh-tamio-page h1,
.dsh-tamio-page h2,
.dsh-tamio-page h3,
.dsh-tamio-page h4,
.dsh-tamio-page p { margin: 0; }
.dsh-tamio-page ul,
.dsh-tamio-page ol { margin: 0; padding: 0; list-style: none; }
.dsh-tamio-page code,
.dsh-tamio-page pre {
  font-family: var(--ds-font-family-code, var(--dsh-font-family-code-default, ui-monospace, 'SF Mono', Menlo, monospace));
}

.dsh-tamio-srOnly {
  position: absolute !important;
  width: 1px; height: 1px;
  margin: -1px; padding: 0;
  overflow: hidden; clip: rect(0 0 0 0);
  white-space: nowrap; border: 0;
}
.dsh-tamio-mono { font-family: var(--ds-font-family-code, var(--dsh-font-family-code-default, ui-monospace, 'SF Mono', Menlo, monospace)); font-size: 12.5px; }
.dsh-tamio-muted { color: var(--dsw-alias-label-secondary, inherit); }
.dsh-tamio-note { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary, inherit); overflow-wrap: anywhere; }
.dsh-tamio-note--warn { color: var(--dsw-alias-state-warn-primary, var(--dsw-alias-label-secondary, inherit)); }
.dsh-tamio-gapTop { margin-top: 12px; }
.dsh-tamio-icon { display: block; flex: none; }

/* Scrolling column ------------------------------------------------------- */
.dsh-tamio-scroll {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  overflow-x: hidden;
  overflow-y: auto;
  padding: 0 var(--dsh-tamio-inset) 56px;
  scroll-padding-top: 24px;
}
.dsh-tamio-column {
  width: 100%;
  max-width: 1040px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

/* Header ----------------------------------------------------------------- */
.dsh-tamio-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px 16px;
  padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px));
}
.dsh-tamio-titleBlock { min-width: 0; flex: 1 1 280px; }
.dsh-tamio-title { font-size: 20px; line-height: 28px; font-weight: 500; letter-spacing: -0.01em; }
.dsh-tamio-subtitle { margin-top: 4px; max-width: 72ch; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary, inherit); overflow-wrap: anywhere; }
.dsh-tamio-headActions { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; flex: 0 1 auto; }

/* Buttons ---------------------------------------------------------------- */
.dsh-tamio-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 34px;
  padding: 0 13px;
  border: 0.5px solid transparent;
  border-radius: var(--dsw-radius-md, 10px);
  background: transparent;
  color: var(--dsw-alias-label-primary, inherit);
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease, opacity 120ms ease;
}
.dsh-tamio-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.dsh-tamio-btn--sm { min-height: 28px; padding: 0 10px; border-radius: var(--dsw-radius-sm, 8px); font-size: 12px; line-height: 18px; }
.dsh-tamio-btn--primary {
  background: var(--dsw-alias-button-primary-fill, var(--dsw-alias-label-primary, currentColor));
  color: var(--dsw-alias-label-primary-foreground, var(--dsw-alias-bg-base, transparent));
}
.dsh-tamio-btn--outline { border-color: var(--dsw-alias-border-l3, transparent); }
.dsh-tamio-btn--ghost { color: var(--dsw-alias-label-secondary, inherit); }
.dsh-tamio-btn--ghost:focus-visible,
.dsh-tamio-btn--primary:focus-visible { color: var(--dsw-alias-label-primary, inherit); }
.dsh-tamio-btn--primary:focus-visible { color: var(--dsw-alias-label-primary-foreground, var(--dsw-alias-bg-base, transparent)); }
.dsh-tamio-btn--danger {
  color: var(--dsw-alias-state-error-primary, inherit);
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary, currentColor) 32%, transparent);
}
.dsh-tamio-btn--outline:focus-visible,
.dsh-tamio-btn--ghost:focus-visible,
.dsh-tamio-btn--danger:focus-visible,
.dsh-tamio-iconBtn:focus-visible,
.dsh-tamio-tab:focus-visible,
.dsh-tamio-linkBtn:focus-visible,
.dsh-tamio-segment:has(.dsh-tamio-segmentInput:focus-visible),
.dsh-tamio-toastClose:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, currentColor));
  outline-offset: 2px;
}
@media (hover: hover) {
  .dsh-tamio-btn--primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover, var(--dsw-alias-button-primary-fill, transparent)); }
  .dsh-tamio-btn--outline:hover:not(:disabled),
  .dsh-tamio-btn--ghost:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, transparent); }
  .dsh-tamio-btn--outline:hover:not(:disabled),
  .dsh-tamio-btn--ghost:hover:not(:disabled),
  .dsh-tamio-btn--ghost:focus-visible { color: var(--dsw-alias-label-primary, inherit); }
  .dsh-tamio-btn--danger:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover-danger, transparent); }
  .dsh-tamio-iconBtn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, transparent); color: var(--dsw-alias-label-primary, inherit); }
  .dsh-tamio-iconBtn--danger:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover-danger, transparent); color: var(--dsw-alias-state-error-primary, inherit); }
}
.dsh-tamio-btnLabel { display: inline-block; }
.dsh-tamio-iconBtn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0.5px solid transparent;
  border-radius: var(--dsw-radius-sm, 8px);
  background: transparent;
  color: var(--dsw-alias-label-secondary, inherit);
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}
.dsh-tamio-iconBtn:disabled { opacity: 0.4; cursor: not-allowed; }
.dsh-tamio-iconBtn--danger { color: var(--dsw-alias-state-error-primary, inherit); }
.dsh-tamio-expandBtn { width: 30px; height: 30px; border-radius: var(--dsw-radius-sm, 8px); }
.dsh-tamio-expandBtn .dsh-tamio-icon { transition: transform 140ms ease; }
.dsh-tamio-expandBtn[aria-expanded="true"] .dsh-tamio-icon { transform: rotate(90deg); }

/* Spinner ---------------------------------------------------------------- */
.dsh-tamio-spinner {
  display: inline-block;
  flex: none;
  box-sizing: border-box;
  border-radius: 50%;
  border: 1.8px solid color-mix(in srgb, currentColor 26%, transparent);
  border-top-color: currentColor;
  animation: dsh-tamio-spin 760ms linear infinite;
}
@keyframes dsh-tamio-spin { to { transform: rotate(360deg); } }

/* Badges ----------------------------------------------------------------- */
.dsh-tamio-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 100%;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 11px;
  line-height: 17px;
  font-weight: 500;
  white-space: nowrap;
  color: var(--dsw-alias-label-secondary, inherit);
  background: var(--dsw-alias-bg-layer-2, transparent);
}
.dsh-tamio-badgeText { overflow: hidden; text-overflow: ellipsis; }
.dsh-tamio-badge--neutral { color: var(--dsw-alias-label-secondary, inherit); background: color-mix(in srgb, var(--dsw-alias-label-tertiary, currentColor) 12%, transparent); }
.dsh-tamio-badge--outline { color: var(--dsw-alias-label-secondary, inherit); background: transparent; border: 0.5px solid var(--dsw-alias-border-l4, var(--dsw-alias-border-l3, transparent)); }
.dsh-tamio-badge--success { color: var(--dsw-alias-state-success-primary, inherit); background: color-mix(in srgb, var(--dsw-alias-state-success-primary, currentColor) 12%, transparent); }
.dsh-tamio-badge--warn { color: var(--dsw-alias-state-warn-primary, inherit); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, currentColor) 14%, transparent); }
.dsh-tamio-badge--error { color: var(--dsw-alias-state-error-primary, inherit); background: color-mix(in srgb, var(--dsw-alias-state-error-primary, currentColor) 12%, transparent); }
.dsh-tamio-badge--info { color: var(--dsw-alias-state-business-primary, inherit); background: color-mix(in srgb, var(--dsw-alias-state-business-primary, currentColor) 12%, transparent); }
.dsh-tamio-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex: none; }

/* Cards ------------------------------------------------------------------ */
.dsh-tamio-card {
  min-width: 0;
  border: 0.5px solid var(--dsw-alias-settings-card-stroke, var(--dsw-alias-border-l3, transparent));
  border-radius: var(--dsh-tamio-radius);
  background: var(--dsw-alias-settings-card-fill, var(--dsw-alias-bg-layer-2, transparent));
}
.dsh-tamio-card--pad { padding: 16px; }
.dsh-tamio-cardHead {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px 16px;
}
.dsh-tamio-cardTitle { font-size: 15px; line-height: 22px; font-weight: 500; }
.dsh-tamio-cardDesc { margin-top: 2px; max-width: 78ch; font-size: 12.5px; line-height: 19px; color: var(--dsw-alias-label-secondary, inherit); overflow-wrap: anywhere; }
.dsh-tamio-cardActions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.dsh-tamio-cardBody { margin-top: 14px; }

/* Alerts ----------------------------------------------------------------- */
.dsh-tamio-alert {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 10px 12px;
  border: 0.5px solid var(--dsw-alias-border-l3, transparent);
  border-radius: var(--dsw-radius-md, 10px);
  background: var(--dsw-alias-bg-layer-1, transparent);
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary, inherit);
  min-width: 0;
}
.dsh-tamio-alertIcon { flex: none; display: inline-flex; margin-top: 2.5px; color: var(--dsw-alias-label-secondary, inherit); }
.dsh-tamio-alertBody { flex: 1 1 200px; min-width: 0; overflow-wrap: anywhere; }
.dsh-tamio-alertAction { flex: none; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.dsh-tamio-alertTitle { display: block; font-weight: 500; }
.dsh-tamio-alertText { font-size: 13px; line-height: 20px; overflow-wrap: anywhere; }
.dsh-tamio-alert--error { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary, currentColor) 22%, transparent); background: var(--dsw-alias-interactive-bg-hover-danger, transparent); }
.dsh-tamio-alert--error .dsh-tamio-alertIcon { color: var(--dsw-alias-state-error-primary, inherit); }
.dsh-tamio-alert--warn { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, currentColor) 24%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, currentColor) 7%, transparent); }
.dsh-tamio-alert--warn .dsh-tamio-alertIcon { color: var(--dsw-alias-state-warn-primary, inherit); }
.dsh-tamio-alert--success { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary, currentColor) 22%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-success-primary, currentColor) 7%, transparent); }
.dsh-tamio-alert--success .dsh-tamio-alertIcon { color: var(--dsw-alias-state-success-primary, inherit); }
.dsh-tamio-alert--info .dsh-tamio-alertIcon { color: var(--dsw-alias-state-business-primary, inherit); }

/* Empty and loading ------------------------------------------------------ */
.dsh-tamio-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 36px 20px;
  text-align: center;
  border: 0.5px dashed var(--dsw-alias-border-l3, transparent);
  border-radius: var(--dsh-tamio-radius);
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-2, transparent) 45%, transparent);
}
.dsh-tamio-emptyIcon { display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: var(--dsw-radius-md, 12px); background: var(--dsw-alias-bg-layer-2, transparent); color: var(--dsw-alias-label-tertiary, inherit); }
.dsh-tamio-emptyTitle { font-size: 15px; line-height: 22px; font-weight: 500; }
.dsh-tamio-emptyDesc { max-width: 56ch; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary, inherit); overflow-wrap: anywhere; }
.dsh-tamio-emptyAction { margin-top: 6px; display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.dsh-tamio-loading { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 40px 16px; color: var(--dsw-alias-label-secondary, inherit); font-size: 13px; }
.dsh-tamio-loading--inline { padding: 18px 12px; }
.dsh-tamio-loading--start { justify-content: flex-start; padding: 12px 0; }
.dsh-tamio-skeleton { display: flex; flex-direction: column; gap: 10px; }
.dsh-tamio-skelCard { display: flex; flex-direction: column; gap: 9px; padding: 18px; border: 0.5px solid var(--dsw-alias-settings-card-stroke, var(--dsw-alias-border-l3, transparent)); border-radius: var(--dsh-tamio-radius); background: var(--dsw-alias-settings-card-fill, var(--dsw-alias-bg-layer-2, transparent)); }
.dsh-tamio-skelLine { height: 10px; width: 100%; border-radius: 999px; background: var(--dsw-alias-bg-skeleton, color-mix(in srgb, var(--dsw-alias-label-tertiary, currentColor) 14%, transparent)); animation: dsh-tamio-pulse 1500ms ease-in-out infinite; }
.dsh-tamio-skelLine--title { width: 34%; height: 14px; }
.dsh-tamio-skelLine--short { width: 56%; }
@keyframes dsh-tamio-pulse { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }

/* Form controls ---------------------------------------------------------- */
.dsh-tamio-input,
.dsh-tamio-select,
.dsh-tamio-textarea {
  width: 100%;
  min-width: 0;
  color: var(--dsw-alias-label-primary, inherit);
  background: var(--dsw-alias-bg-layer-1, transparent);
  border: 0.5px solid var(--dsw-alias-border-l4, var(--dsw-alias-border-l3, transparent));
  border-radius: var(--dsw-radius-md, 10px);
  font-size: 13px;
  line-height: 20px;
  outline: none;
  transition: border-color 120ms ease, box-shadow 120ms ease;
}
.dsh-tamio-input,
.dsh-tamio-select { height: 34px; padding: 0 10px; }
.dsh-tamio-textarea { display: block; min-height: 84px; padding: 8px 10px; resize: vertical; }
.dsh-tamio-input::placeholder,
.dsh-tamio-textarea::placeholder { color: var(--dsw-alias-label-tertiary, inherit); opacity: 0.9; }
.dsh-tamio-input:focus,
.dsh-tamio-select:focus,
.dsh-tamio-textarea:focus {
  border-color: var(--dsw-alias-state-business-primary, var(--dsw-alias-border-l1, currentColor));
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary, currentColor) 18%, transparent);
}
.dsh-tamio-input[aria-invalid="true"],
.dsh-tamio-select[aria-invalid="true"],
.dsh-tamio-textarea[aria-invalid="true"] { border-color: var(--dsw-alias-state-error-primary, currentColor); }
.dsh-tamio-input:disabled,
.dsh-tamio-select:disabled,
.dsh-tamio-textarea:disabled { opacity: 0.55; cursor: not-allowed; }
.dsh-tamio-input.dsh-tamio-monoInput,
.dsh-tamio-textarea.dsh-tamio-monoInput {
  font-family: var(--ds-font-family-code, var(--dsh-font-family-code-default, ui-monospace, 'SF Mono', Menlo, monospace));
  font-size: 12.5px;
  line-height: 19px;
}
.dsh-tamio-selectWrap { position: relative; display: block; min-width: 0; width: 100%; }
.dsh-tamio-select { appearance: none; -webkit-appearance: none; padding-right: 30px; cursor: pointer; }
.dsh-tamio-selectChevron { position: absolute; right: 9px; top: 50%; margin-top: -7px; color: var(--dsw-alias-label-tertiary, inherit); pointer-events: none; }
.dsh-tamio-select option { background: var(--dsw-alias-bg-layer-3, var(--dsw-alias-bg-base, transparent)); color: var(--dsw-alias-label-primary, inherit); }

.dsh-tamio-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.dsh-tamio-fieldLabel { display: inline-flex; align-items: center; gap: 3px; font-size: 12px; line-height: 18px; font-weight: 500; color: var(--dsw-alias-label-secondary, inherit); }
.dsh-tamio-required { color: var(--dsw-alias-state-error-primary, inherit); }
.dsh-tamio-fieldHint { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary, inherit); overflow-wrap: anywhere; }
.dsh-tamio-fieldError { font-size: 12px; line-height: 18px; color: var(--dsw-alias-state-error-primary, inherit); overflow-wrap: anywhere; }

.dsh-tamio-check { display: inline-flex; align-items: flex-start; gap: 8px; min-width: 0; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-primary, inherit); cursor: pointer; }
.dsh-tamio-check--disabled { opacity: 0.55; cursor: not-allowed; }
.dsh-tamio-checkbox { flex: none; width: 15px; height: 15px; margin: 2.5px 0 0; accent-color: var(--dsw-alias-button-primary-fill, var(--dsw-alias-state-business-primary, currentColor)); cursor: inherit; }
.dsh-tamio-checkLabel { min-width: 0; overflow-wrap: anywhere; }

.dsh-tamio-segmented {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 3px;
  padding: 3px;
  max-width: 100%;
  border-radius: var(--dsw-radius-md, 10px);
  background: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-2, transparent));
}
.dsh-tamio-segmented--disabled { opacity: 0.55; }
.dsh-tamio-segment {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 28px;
  padding: 0 11px;
  border: 0.5px solid transparent;
  border-radius: var(--dsw-radius-sm, 8px);
  font-size: 12.5px;
  line-height: 18px;
  font-weight: 500;
  color: var(--dsw-alias-label-secondary, inherit);
  background: transparent;
  cursor: pointer;
  white-space: nowrap;
  user-select: none;
  transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease;
}
.dsh-tamio-segmentInput { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: inherit; }
.dsh-tamio-segment--on { color: var(--dsw-alias-label-primary, inherit); background: var(--dsw-alias-bg-layer-3, transparent); border-color: var(--dsw-alias-border-l3, transparent); }
.dsh-tamio-segment:has(.dsh-tamio-segmentInput:disabled) { cursor: not-allowed; }
@media (hover: hover) {
  .dsh-tamio-segment:not(.dsh-tamio-segment--on):hover { color: var(--dsw-alias-label-primary, inherit); }
}

/* Search ----------------------------------------------------------------- */
.dsh-tamio-search { position: relative; display: flex; align-items: center; flex: 1 1 220px; min-width: 0; max-width: 420px; }
.dsh-tamio-searchIcon { position: absolute; left: 10px; top: 50%; margin-top: -8px; color: var(--dsw-alias-label-tertiary, inherit); pointer-events: none; display: inline-flex; }
.dsh-tamio-searchInput { padding-left: 32px; }

/* Toolbars --------------------------------------------------------------- */
.dsh-tamio-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 10px; min-width: 0; }
.dsh-tamio-toolbar > .dsh-tamio-selectWrap { flex: 0 1 190px; width: auto; min-width: 140px; }
.dsh-tamio-toolbarSpacer { flex: 1 1 0; min-width: 0; }
.dsh-tamio-toolbarGroup { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; min-width: 0; }
.dsh-tamio-toolbarEnd { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-left: auto; }

/* Tabs ------------------------------------------------------------------- */
.dsh-tamio-tabsWrap { min-width: 0; max-width: 100%; overflow-x: auto; overflow-y: hidden; padding-bottom: 2px; scrollbar-width: thin; }
.dsh-tamio-tabs {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 3px;
  width: max-content;
  max-width: none;
  border-radius: var(--dsw-radius-md, 12px);
  background: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-2, transparent));
}
.dsh-tamio-tab {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border: 0.5px solid transparent;
  border-radius: var(--dsw-radius-sm, 9px);
  background: transparent;
  color: var(--dsw-alias-label-secondary, inherit);
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition: background-color 120ms ease, color 120ms ease;
}
.dsh-tamio-tab[aria-selected="true"] { color: var(--dsw-alias-label-primary, inherit); background: var(--dsw-alias-bg-layer-3, transparent); border-color: var(--dsw-alias-border-l3, transparent); }
@media (hover: hover) {
  .dsh-tamio-tab:hover { color: var(--dsw-alias-label-primary, inherit); }
}
.dsh-tamio-tabCount {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 17px;
  padding: 0 5px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-tertiary, currentColor) 15%, transparent);
  color: var(--dsw-alias-label-secondary, inherit);
  font-size: 11px;
  line-height: 17px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
.dsh-tamio-panel { display: flex; flex-direction: column; gap: 16px; min-width: 0; outline: none; }

/* Approval hint ---------------------------------------------------------- */
.dsh-tamio-approvalHint {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 9px 12px;
  border-radius: var(--dsw-radius-md, 10px);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, currentColor) 7%, transparent);
  border: 0.5px solid color-mix(in srgb, var(--dsw-alias-state-business-primary, currentColor) 18%, transparent);
  color: var(--dsw-alias-label-secondary, inherit);
  font-size: 12.5px;
  line-height: 19px;
  overflow-wrap: anywhere;
}
.dsh-tamio-approvalIcon { flex: none; display: inline-flex; margin-top: 1.5px; color: var(--dsw-alias-state-business-primary, inherit); }

/* MCP card --------------------------------------------------------------- */
.dsh-tamio-mcpMessages:empty { display: none; }
.dsh-tamio-cardTitle .dsh-tamio-mcpToggle { font: inherit; color: inherit; }
.dsh-tamio-mcpGrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 10px 20px; }
.dsh-tamio-mcpItem { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.dsh-tamio-mcpLabel { font-size: 11px; line-height: 17px; font-weight: 500; letter-spacing: 0.02em; text-transform: uppercase; color: var(--dsw-alias-label-tertiary, inherit); }
.dsh-tamio-mcpValue { font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-primary, inherit); overflow-wrap: anywhere; }
.dsh-tamio-mcpSub { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary, inherit); overflow-wrap: anywhere; }
.dsh-tamio-mcpMessages { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
.dsh-tamio-mcpResult { margin-top: 12px; padding: 10px 12px; border-radius: var(--dsw-radius-md, 10px); border: 0.5px solid var(--dsw-alias-border-l3, transparent); background: var(--dsw-alias-bg-layer-1, transparent); font-size: 12.5px; line-height: 19px; min-width: 0; }
.dsh-tamio-mcpResult--ok { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary, currentColor) 24%, transparent); }
.dsh-tamio-mcpResult--fail { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary, currentColor) 24%, transparent); }
.dsh-tamio-mcpResultTitle { display: flex; align-items: center; gap: 6px; font-weight: 500; color: var(--dsw-alias-label-primary, inherit); }
.dsh-tamio-mcpResultTitle--ok { color: var(--dsw-alias-state-success-primary, inherit); }
.dsh-tamio-mcpResultTitle--fail { color: var(--dsw-alias-state-error-primary, inherit); }
.dsh-tamio-toolNames { margin-top: 6px; display: flex; flex-wrap: wrap; gap: 5px; max-height: 120px; overflow-y: auto; }
.dsh-tamio-toolName { padding: 1px 7px; border-radius: var(--dsw-radius-xs, 4px); background: var(--dsw-alias-bg-layer-2, transparent); font-family: var(--ds-font-family-code, var(--dsh-font-family-code-default, ui-monospace, monospace)); font-size: 11.5px; line-height: 18px; color: var(--dsw-alias-label-secondary, inherit); overflow-wrap: anywhere; }

/* Offline panel ---------------------------------------------------------- */
.dsh-tamio-offline { padding: 20px; display: flex; flex-direction: column; gap: 14px; }
.dsh-tamio-offlineHead { display: flex; align-items: flex-start; gap: 12px; }
.dsh-tamio-offlineIcon { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 38px; height: 38px; border-radius: var(--dsw-radius-md, 12px); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, currentColor) 12%, transparent); color: var(--dsw-alias-state-warn-primary, inherit); }
.dsh-tamio-offlineTitle { font-size: 16px; line-height: 24px; font-weight: 500; }
.dsh-tamio-offlineDesc { margin-top: 4px; max-width: 82ch; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary, inherit); overflow-wrap: anywhere; }
.dsh-tamio-offlineActions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.dsh-tamio-offlineNote { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary, inherit); overflow-wrap: anywhere; }
.dsh-tamio-sectionTitle { font-size: 13px; line-height: 20px; font-weight: 500; color: var(--dsw-alias-label-primary, inherit); }
.dsh-tamio-detailsSection { display: flex; flex-direction: column; gap: 8px; padding-top: 14px; border-top: 0.5px solid var(--dsw-alias-border-l3, transparent); min-width: 0; }
.dsh-tamio-kv { display: grid; grid-template-columns: minmax(110px, 190px) minmax(0, 1fr); gap: 5px 14px; font-size: 12.5px; line-height: 19px; }
.dsh-tamio-kvKey { color: var(--dsw-alias-label-tertiary, inherit); overflow-wrap: anywhere; }
.dsh-tamio-kvValue { color: var(--dsw-alias-label-primary, inherit); overflow-wrap: anywhere; min-width: 0; }
.dsh-tamio-codeInline { font-family: var(--ds-font-family-code, var(--dsh-font-family-code-default, ui-monospace, 'SF Mono', Menlo, monospace)); font-size: 12px; line-height: 18px; overflow-wrap: anywhere; word-break: break-word; }

/* Generic list and item cards ------------------------------------------- */
.dsh-tamio-list { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.dsh-tamio-itemCard { padding: 14px 16px; min-width: 0; }
.dsh-tamio-itemTop { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 10px 16px; min-width: 0; }
.dsh-tamio-itemMain { flex: 1 1 260px; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
.dsh-tamio-itemActions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; flex: 0 1 auto; }
.dsh-tamio-itemTitle { font-size: 14px; line-height: 21px; font-weight: 500; overflow-wrap: anywhere; }
.dsh-tamio-titleRow { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; min-width: 0; }
.dsh-tamio-itemDesc { font-size: 12.5px; line-height: 19px; color: var(--dsw-alias-label-secondary, inherit); overflow-wrap: anywhere; }
.dsh-tamio-hostCard { padding: 12px 14px; min-width: 0; }
.dsh-tamio-hostTop { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 8px 8px; min-width: 0; }
.dsh-tamio-hostMain { flex: 1 1 240px; min-width: 0; display: flex; flex-direction: column; gap: 5px; }
.dsh-tamio-hostName { font-size: 14px; line-height: 21px; font-weight: 500; overflow-wrap: anywhere; }
.dsh-tamio-hostMeta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; font-size: 12.5px; line-height: 19px; color: var(--dsw-alias-label-secondary, inherit); min-width: 0; }
.dsh-tamio-hostMetaItem { display: inline-flex; align-items: center; gap: 4px; overflow-wrap: anywhere; min-width: 0; }
.dsh-tamio-hostComment { font-size: 12.5px; line-height: 19px; color: var(--dsw-alias-label-secondary, inherit); overflow-wrap: anywhere; }
.dsh-tamio-hostActions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; flex: none; }
.dsh-tamio-hostDetails { margin-top: 12px; padding-top: 12px; border-top: 0.5px solid var(--dsw-alias-border-l3, transparent); display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.dsh-tamio-hostDetailsHead { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
.dsh-tamio-hostDetailMeta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary, inherit); overflow-wrap: anywhere; }

/* Metrics ---------------------------------------------------------------- */
.dsh-tamio-metricsGrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; min-width: 0; }
.dsh-tamio-metric { display: flex; flex-direction: column; gap: 5px; padding: 10px 12px; border-radius: var(--dsw-radius-md, 10px); border: 0.5px solid var(--dsw-alias-border-l3, transparent); background: var(--dsw-alias-bg-layer-1, transparent); min-width: 0; }
.dsh-tamio-metricHead { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.dsh-tamio-metricLabel { font-size: 11.5px; line-height: 18px; color: var(--dsw-alias-label-tertiary, inherit); }
.dsh-tamio-metricValue { font-size: 15px; line-height: 22px; font-weight: 500; color: var(--dsw-alias-label-primary, inherit); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
.dsh-tamio-metricSub { font-size: 11.5px; line-height: 18px; color: var(--dsw-alias-label-secondary, inherit); overflow-wrap: anywhere; }
.dsh-tamio-bar { height: 5px; border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-label-tertiary, currentColor) 16%, transparent); overflow: hidden; }
.dsh-tamio-barFill { height: 100%; border-radius: inherit; background: var(--dsw-alias-state-business-primary, currentColor); }
.dsh-tamio-barFill--warn { background: var(--dsw-alias-state-warn-primary, currentColor); }
.dsh-tamio-barFill--error { background: var(--dsw-alias-state-error-primary, currentColor); }
.dsh-tamio-disks { display: flex; flex-direction: column; gap: 8px; padding: 10px 12px; border-radius: var(--dsw-radius-md, 10px); border: 0.5px solid var(--dsw-alias-border-l3, transparent); background: var(--dsw-alias-bg-layer-1, transparent); }
.dsh-tamio-diskRow { display: grid; grid-template-columns: minmax(60px, 110px) minmax(0, 1fr); gap: 4px 12px; align-items: center; font-size: 12px; line-height: 18px; }
.dsh-tamio-diskName { font-family: var(--ds-font-family-code, var(--dsh-font-family-code-default, ui-monospace, monospace)); color: var(--dsw-alias-label-primary, inherit); overflow-wrap: anywhere; }
.dsh-tamio-diskBody { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.dsh-tamio-diskText { color: var(--dsw-alias-label-secondary, inherit); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }

/* Code blocks ------------------------------------------------------------ */
.dsh-tamio-codeBlock {
  margin: 0;
  padding: 10px 12px;
  max-height: 260px;
  overflow: auto;
  border-radius: var(--dsw-radius-md, 10px);
  border: 0.5px solid var(--dsw-alias-border-l3, transparent);
  background: var(--dsw-alias-bg-layer-1, transparent);
  color: var(--dsw-alias-label-primary, inherit);
  font-size: 12.5px;
  line-height: 19px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  tab-size: 2;
  scrollbar-width: thin;
}
.dsh-tamio-codeBlock:focus-visible { outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, currentColor)); outline-offset: 1px; }
.dsh-tamio-codeBlock--tall { max-height: 50vh; }
.dsh-tamio-codeBlock--short { max-height: 180px; }
.dsh-tamio-linkBtn { appearance: none; display: inline-flex; align-items: center; gap: 5px; padding: 2px 4px; border: 0; border-radius: var(--dsw-radius-xs, 4px); background: transparent; color: var(--dsw-alias-label-secondary, inherit); font-size: 12px; line-height: 18px; font-weight: 500; cursor: pointer; }
@media (hover: hover) { .dsh-tamio-linkBtn:hover { color: var(--dsw-alias-label-primary, inherit); } }
.dsh-tamio-disclosureBtn { align-self: flex-start; display: inline-flex; align-items: center; gap: 4px; padding: 3px 6px 3px 2px; border: 0; border-radius: var(--dsw-radius-xs, 4px); background: transparent; color: var(--dsw-alias-label-secondary, inherit); font-size: 12px; line-height: 18px; font-weight: 500; cursor: pointer; }
.dsh-tamio-disclosureBtn .dsh-tamio-icon { transition: transform 140ms ease; }
.dsh-tamio-disclosureBtn[aria-expanded="true"] .dsh-tamio-icon { transform: rotate(90deg); }
@media (hover: hover) { .dsh-tamio-disclosureBtn:hover { color: var(--dsw-alias-label-primary, inherit); } }
.dsh-tamio-disclosureBtn:focus-visible { outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, currentColor)); outline-offset: 2px; }
.dsh-tamio-codeArea { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.dsh-tamio-pubkeyRow { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; min-width: 0; }
.dsh-tamio-keySnippet { display: block; flex: 1 1 200px; min-width: 0; padding: 4px 8px; border-radius: var(--dsw-radius-sm, 8px); background: var(--dsw-alias-bg-layer-1, transparent); border: 0.5px solid var(--dsw-alias-border-l3, transparent); color: var(--dsw-alias-label-secondary, inherit); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-tamio-pubkeyFull { padding: 10px 12px; border-radius: var(--dsw-radius-md, 10px); background: var(--dsw-alias-bg-layer-1, transparent); border: 0.5px solid var(--dsw-alias-border-l3, transparent); font-family: var(--ds-font-family-code, var(--dsh-font-family-code-default, ui-monospace, monospace)); font-size: 12px; line-height: 18px; overflow-wrap: anywhere; white-space: pre-wrap; max-height: 140px; overflow-y: auto; }
.dsh-tamio-successPanel { padding: 14px 16px; border: 0.5px solid color-mix(in srgb, var(--dsw-alias-state-success-primary, currentColor) 26%, transparent); border-radius: var(--dsh-tamio-radius); background: color-mix(in srgb, var(--dsw-alias-state-success-primary, currentColor) 7%, transparent); display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.dsh-tamio-successHead { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
.dsh-tamio-successTitle { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; line-height: 20px; font-weight: 500; color: var(--dsw-alias-state-success-primary, inherit); overflow-wrap: anywhere; }

/* Forms in modals -------------------------------------------------------- */
.dsh-tamio-form { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.dsh-tamio-formGrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 14px; min-width: 0; }
.dsh-tamio-span2 { grid-column: 1 / -1; min-width: 0; }
.dsh-tamio-formError { min-width: 0; }
.dsh-tamio-formSection { display: flex; flex-direction: column; gap: 7px; min-width: 0; }
.dsh-tamio-formActionsNote { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary, inherit); overflow-wrap: anywhere; }

/* Modal ------------------------------------------------------------------ */
.dsh-tamio-modalRoot {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(20px, var(--dsh-frame-overlay-top, 20px)) 20px 20px;
  pointer-events: none;
}
.dsh-tamio-modalMask { position: absolute; inset: 0; background: var(--dsw-alias-bg-mask-1, transparent); backdrop-filter: var(--dsw-mask-blur, blur(2px)); -webkit-backdrop-filter: var(--dsw-mask-blur, blur(2px)); pointer-events: auto; }
.dsh-tamio-modal {
  position: relative;
  z-index: 1;
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  width: min(640px, 100%);
  max-height: 100%;
  min-height: 0;
  border-radius: var(--dsw-radius-panel, 24px);
  border: 0.5px solid var(--dsw-alias-border-l3, transparent);
  background: var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-base, transparent));
  color: var(--dsw-alias-label-primary, inherit);
  box-shadow: var(--dsw-elevation-prominent, 0 20px 56px color-mix(in srgb, var(--dsw-alias-label-primary, currentColor) 22%, transparent));
  animation: dsh-tamio-modal-in 160ms cubic-bezier(0.4, 0, 0.2, 1);
}
.dsh-tamio-modal--sm { width: min(430px, 100%); }
.dsh-tamio-modal--lg { width: min(760px, 100%); }
.dsh-tamio-modal:focus { outline: none; }
@keyframes dsh-tamio-modal-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
.dsh-tamio-modalHead { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 20px 22px 10px; flex: none; }
.dsh-tamio-modalTitle { font-size: 16px; line-height: 24px; font-weight: 500; min-width: 0; overflow-wrap: anywhere; }
.dsh-tamio-modalBody { padding: 4px 22px 18px; overflow-y: auto; min-height: 0; overscroll-behavior: contain; scrollbar-width: thin; }
.dsh-tamio-modalFoot { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; padding: 12px 22px 18px; border-top: 0.5px solid var(--dsw-alias-border-l3, transparent); flex: none; }
.dsh-tamio-confirmText { font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-primary, inherit); overflow-wrap: anywhere; }
.dsh-tamio-modalIntro { font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary, inherit); overflow-wrap: anywhere; margin-bottom: 12px; }

/* Command runner --------------------------------------------------------- */
.dsh-tamio-runGrid { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.dsh-tamio-targetPanel { display: flex; flex-direction: column; gap: 10px; padding: 12px 14px; border-radius: var(--dsw-radius-md, 12px); border: 0.5px solid var(--dsw-alias-border-l3, transparent); background: var(--dsw-alias-bg-layer-1, transparent); min-width: 0; }
.dsh-tamio-checkList { display: flex; flex-direction: column; gap: 2px; max-height: 220px; overflow-y: auto; padding: 4px; border-radius: var(--dsw-radius-sm, 8px); border: 0.5px solid var(--dsw-alias-border-l3, transparent); background: var(--dsw-alias-bg-layer-2, transparent); scrollbar-width: thin; min-width: 0; }
.dsh-tamio-checkRow { display: flex; align-items: flex-start; gap: 8px; padding: 6px 8px; border-radius: var(--dsw-radius-sm, 8px); cursor: pointer; min-width: 0; }
.dsh-tamio-checkRow:hover { background: var(--dsw-alias-interactive-bg-hover, transparent); }
.dsh-tamio-checkRowMain { display: flex; flex-direction: column; min-width: 0; }
.dsh-tamio-checkRowName { font-size: 13px; line-height: 19px; color: var(--dsw-alias-label-primary, inherit); overflow-wrap: anywhere; }
.dsh-tamio-checkRowMeta { font-size: 11.5px; line-height: 17px; color: var(--dsw-alias-label-tertiary, inherit); overflow-wrap: anywhere; }
.dsh-tamio-checkListEmpty { padding: 10px; font-size: 12.5px; color: var(--dsw-alias-label-tertiary, inherit); }
.dsh-tamio-runOptions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 14px; min-width: 0; }
.dsh-tamio-runActions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.dsh-tamio-waiting { display: flex; align-items: flex-start; gap: 10px; padding: 12px 14px; border-radius: var(--dsw-radius-md, 12px); border: 0.5px solid color-mix(in srgb, var(--dsw-alias-state-business-primary, currentColor) 24%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-business-primary, currentColor) 7%, transparent); }
.dsh-tamio-waitingIcon { flex: none; margin-top: 2px; color: var(--dsw-alias-state-business-primary, inherit); display: inline-flex; }
.dsh-tamio-waitingTitle { font-size: 13px; line-height: 20px; font-weight: 500; }
.dsh-tamio-waitingDesc { margin-top: 2px; font-size: 12.5px; line-height: 19px; color: var(--dsw-alias-label-secondary, inherit); overflow-wrap: anywhere; }
.dsh-tamio-results { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.dsh-tamio-resultsList { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.dsh-tamio-resultsHead { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
.dsh-tamio-resultsTitle { font-size: 15px; line-height: 22px; font-weight: 500; }
.dsh-tamio-result { padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; }
.dsh-tamio-resultHead { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 12px; }
.dsh-tamio-resultHost { font-size: 13px; line-height: 20px; font-weight: 500; overflow-wrap: anywhere; }
.dsh-tamio-resultMeta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.dsh-tamio-output { margin: 0; padding: 10px 12px; max-height: 300px; overflow: auto; border-radius: var(--dsw-radius-sm, 8px); border: 0.5px solid var(--dsw-alias-border-l3, transparent); background: var(--dsw-alias-bg-base, transparent); color: var(--dsw-alias-label-primary, inherit); font-size: 12px; line-height: 18px; white-space: pre-wrap; overflow-wrap: anywhere; tab-size: 2; scrollbar-width: thin; }
.dsh-tamio-output:focus-visible { outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, currentColor)); outline-offset: 1px; }
.dsh-tamio-resultError { font-size: 12.5px; line-height: 19px; color: var(--dsw-alias-state-error-primary, inherit); overflow-wrap: anywhere; }

/* Activity --------------------------------------------------------------- */
.dsh-tamio-activityCard { padding: 12px 14px; min-width: 0; }
.dsh-tamio-activityHead { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 8px 12px; min-width: 0; }
.dsh-tamio-activityMain { flex: 1 1 280px; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.dsh-tamio-activityTopRow { display: flex; flex-wrap: wrap; align-items: center; gap: 5px 6px; min-width: 0; }
.dsh-tamio-activityDate { font-size: 11.5px; line-height: 18px; color: var(--dsw-alias-label-tertiary, inherit); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
.dsh-tamio-activitySummary { font-size: 13.5px; line-height: 20px; font-weight: 500; color: var(--dsw-alias-label-primary, inherit); overflow-wrap: anywhere; }
.dsh-tamio-activityMeta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary, inherit); min-width: 0; }
.dsh-tamio-activityMetaItem { display: inline-flex; align-items: center; gap: 4px; min-width: 0; overflow-wrap: anywhere; }
.dsh-tamio-activityBody { margin-top: 12px; padding-top: 12px; border-top: 0.5px solid var(--dsw-alias-border-l3, transparent); display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.dsh-tamio-activitySection { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.dsh-tamio-activitySectionTitle { font-size: 12px; line-height: 18px; font-weight: 500; color: var(--dsw-alias-label-secondary, inherit); }
.dsh-tamio-activityResult { display: flex; flex-direction: column; gap: 5px; padding: 8px 10px; border-radius: var(--dsw-radius-sm, 8px); border: 0.5px solid var(--dsw-alias-border-l3, transparent); background: var(--dsw-alias-bg-layer-1, transparent); min-width: 0; }
.dsh-tamio-activityResultHead { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; min-width: 0; }
.dsh-tamio-activityResultHost { font-size: 12.5px; line-height: 18px; font-weight: 500; overflow-wrap: anywhere; }
.dsh-tamio-activityTail { margin: 0; padding: 8px 10px; max-height: 180px; overflow: auto; border-radius: var(--dsw-radius-sm, 8px); background: var(--dsw-alias-bg-layer-2, transparent); font-size: 12px; line-height: 18px; white-space: pre-wrap; overflow-wrap: anywhere; color: var(--dsw-alias-label-primary, inherit); scrollbar-width: thin; }
.dsh-tamio-steps { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.dsh-tamio-step { display: flex; flex-direction: column; gap: 5px; padding: 9px 10px; border-radius: var(--dsw-radius-sm, 8px); border: 0.5px solid var(--dsw-alias-border-l3, transparent); background: var(--dsw-alias-bg-layer-1, transparent); min-width: 0; }
.dsh-tamio-stepHead { display: flex; flex-wrap: wrap; align-items: center; gap: 5px 8px; min-width: 0; }
.dsh-tamio-stepSummary { font-size: 12.5px; line-height: 19px; font-weight: 500; overflow-wrap: anywhere; }

/* Toasts ----------------------------------------------------------------- */
.dsh-tamio-inlineField { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; min-width: 0; max-width: 100%; }
.dsh-tamio-inlineField > .dsh-tamio-selectWrap { width: auto; min-width: 150px; max-width: 100%; }
.dsh-tamio-detailToggle .dsh-tamio-icon { transition: transform 140ms ease; }
.dsh-tamio-detailToggle[aria-expanded="true"] .dsh-tamio-icon { transform: rotate(180deg); }

.dsh-tamio-toasts { position: fixed; right: 20px; bottom: 20px; z-index: 1100; display: flex; flex-direction: column; align-items: flex-end; gap: 8px; width: min(420px, calc(100vw - 32px)); pointer-events: none; }
.dsh-tamio-toast { pointer-events: auto; display: flex; align-items: flex-start; gap: 8px; width: 100%; padding: 10px 10px 10px 12px; border-radius: var(--dsw-radius-md, 12px); border: 0.5px solid var(--dsw-alias-border-l3, transparent); background: var(--dsw-alias-bg-layer-3, var(--dsw-alias-bg-layer-2, transparent)); color: var(--dsw-alias-label-primary, inherit); box-shadow: var(--dsw-elevation-prominent, 0 12px 34px color-mix(in srgb, var(--dsw-alias-label-primary, currentColor) 20%, transparent)); font-size: 13px; line-height: 20px; animation: dsh-tamio-modal-in 160ms cubic-bezier(0.4, 0, 0.2, 1); }
.dsh-tamio-toast--success { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary, currentColor) 30%, transparent); }
.dsh-tamio-toast--error { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary, currentColor) 34%, transparent); }
.dsh-tamio-toast--info { border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary, currentColor) 30%, transparent); }
.dsh-tamio-toastIcon { flex: none; display: inline-flex; margin-top: 2.5px; color: var(--dsw-alias-label-secondary, inherit); }
.dsh-tamio-toast--success .dsh-tamio-toastIcon { color: var(--dsw-alias-state-success-primary, inherit); }
.dsh-tamio-toast--error .dsh-tamio-toastIcon { color: var(--dsw-alias-state-error-primary, inherit); }
.dsh-tamio-toast--info .dsh-tamio-toastIcon { color: var(--dsw-alias-state-business-primary, inherit); }
.dsh-tamio-toastText { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
.dsh-tamio-toastClose { appearance: none; flex: none; display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; padding: 0; border: none; border-radius: var(--dsw-radius-xs, 4px); background: transparent; color: var(--dsw-alias-label-tertiary, inherit); cursor: pointer; }
@media (hover: hover) { .dsh-tamio-toastClose:hover { color: var(--dsw-alias-label-primary, inherit); background: var(--dsw-alias-interactive-bg-hover, transparent); } }

/* Small-screen adjustments ---------------------------------------------- */
@media (max-width: 767px) {
  .dsh-tamio-page { --dsh-tamio-inset: 20px; }
  .dsh-tamio-column { gap: 16px; }
  .dsh-tamio-toasts { right: 12px; bottom: 12px; left: 12px; width: auto; align-items: stretch; }
}
@media (max-width: 560px) {
  .dsh-tamio-page { --dsh-tamio-inset: 16px; }
  .dsh-tamio-head { padding-top: calc(20px + var(--dsh-frame-top-clearance, 0px)); }
  .dsh-tamio-headActions { justify-content: flex-start; }
  .dsh-tamio-formGrid,
  .dsh-tamio-runOptions { grid-template-columns: minmax(0, 1fr); }
  .dsh-tamio-kv { grid-template-columns: minmax(0, 1fr); gap: 1px 0; }
  .dsh-tamio-kvKey { margin-top: 6px; }
  .dsh-tamio-modalRoot { padding-left: 10px; padding-right: 10px; padding-bottom: 10px; }
  .dsh-tamio-modalHead { padding: 16px 16px 8px; }
  .dsh-tamio-modalBody { padding: 4px 16px 14px; }
  .dsh-tamio-modalFoot { padding: 10px 16px 14px; }
  .dsh-tamio-card--pad,
  .dsh-tamio-offline { padding: 14px; }
  .dsh-tamio-itemCard,
  .dsh-tamio-activityCard { padding: 12px; }
  .dsh-tamio-hostCard { padding: 10px 12px; }
  .dsh-tamio-toolbar > .dsh-tamio-selectWrap { flex: 1 1 140px; }
  .dsh-tamio-search { max-width: none; flex-basis: 100%; }
  .dsh-tamio-toolbarEnd { margin-left: 0; }
}
@media (pointer: coarse) {
  .dsh-tamio-input,
  .dsh-tamio-select,
  .dsh-tamio-textarea { font-size: 16px; }
  .dsh-tamio-input.dsh-tamio-monoInput,
  .dsh-tamio-textarea.dsh-tamio-monoInput { font-size: 16px; line-height: 22px; }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-tamio-spinner { animation-duration: 1600ms; }
  .dsh-tamio-skelLine { animation: none; }
  .dsh-tamio-modal,
  .dsh-tamio-toast { animation: none; }
  .dsh-tamio-btn,
  .dsh-tamio-tab,
  .dsh-tamio-segment,
  .dsh-tamio-expandBtn .dsh-tamio-icon,
  .dsh-tamio-disclosureBtn .dsh-tamio-icon { transition: none; }
}
`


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


// Shared target selection (All / Selected servers / Group / Tag) used by the
// command runner and the snippet run dialog, plus run-result rendering.

function normalizeHosts(hosts) {
  return asArray(hosts).filter(host => isObject(host) && hostRef(host))
}

// `control` lets a caller keep the selection in parent state so it survives
// unmounting (the command runner lifts it to the page). Without `control` the
// selection is component-local (the snippet run dialog).
function useTargetSelection(hosts, control) {
  const hostList = useMemo(() => normalizeHosts(hosts), [hosts])
  const groups = useMemo(() => uniqueStrings(hostList.map(host => asText(host.group)).filter(Boolean)).sort((a, b) => a.localeCompare(b)), [hostList])
  const tags = useMemo(() => uniqueStrings(hostList.reduce((all, host) => all.concat(asArray(host.tags).map(item => asText(item))), []).filter(Boolean)).sort((a, b) => a.localeCompare(b)), [hostList])
  const [local, setLocal] = useState({ mode: 'hosts', selected: [], group: '', tag: '' })
  const mode = control ? control.mode : local.mode
  const selected = control ? control.selected : local.selected
  const group = control ? control.group : local.group
  const tag = control ? control.tag : local.tag

  const setMode = value => {
    if (control) control.setMode(value)
    else setLocal(prev => (prev.mode === value ? prev : Object.assign({}, prev, { mode: value })))
  }
  const setSelected = updater => {
    if (control) control.setSelected(updater)
    else setLocal(prev => {
      const next = typeof updater === 'function' ? updater(prev.selected) : updater
      return next === prev.selected ? prev : Object.assign({}, prev, { selected: next })
    })
  }
  const setGroup = value => {
    if (control) control.setGroup(value)
    else setLocal(prev => {
      const next = typeof value === 'function' ? value(prev.group) : value
      return next === prev.group ? prev : Object.assign({}, prev, { group: next })
    })
  }
  const setTag = value => {
    if (control) control.setTag(value)
    else setLocal(prev => {
      const next = typeof value === 'function' ? value(prev.tag) : value
      return next === prev.tag ? prev : Object.assign({}, prev, { tag: next })
    })
  }

  useEffect(() => {
    const valid = new Set(hostList.map(hostRef))
    setSelected(prev => {
      const next = prev.filter(ref => valid.has(ref))
      return next.length === prev.length ? prev : next
    })
    setGroup(prev => (prev && groups.indexOf(prev) < 0 ? '' : prev))
    setTag(prev => (prev && tags.indexOf(prev) < 0 ? '' : prev))
  }, [hostList, groups, tags])

  return { hostList, groups, tags, mode, setMode, selected, setSelected, group, setGroup, tag, setTag }
}

function buildTargets(selection) {
  const { mode, hostList, selected, group, tag } = selection
  if (mode === 'all') return hostList.length > 0 ? { targets: { all: true } } : { errorKey: 'targetRequired' }
  if (mode === 'hosts') {
    const valid = new Set(hostList.map(hostRef))
    const chosen = uniqueStrings(selected.filter(ref => valid.has(ref)))
    return chosen.length > 0 ? { targets: { hosts: chosen } } : { errorKey: 'targetRequired' }
  }
  if (mode === 'group' && group && hostList.some(host => host.group === group)) return { targets: { group } }
  if (mode === 'tag' && tag && hostList.some(host => asArray(host.tags).includes(tag))) return { targets: { tag } }
  return { errorKey: 'targetRequired' }
}

function TargetFields({ t, selection, onGoServers, error, disabled = false, idPrefix = 'tamio-target' }) {
  const [search, setSearch] = useState('')
  const { hostList, groups, tags, mode, setMode, selected, setSelected, group, setGroup, tag, setTag } = selection
  const selectedSet = useMemo(() => new Set(selected), [selected])
  const modeOptions = [
    { value: 'hosts', label: t('targetHosts') },
    { value: 'group', label: t('targetGroup') },
    { value: 'tag', label: t('targetTag') },
    { value: 'all', label: t('targetAll') },
  ]
  const query = search.trim().toLowerCase()
  const visibleHosts = hostList.filter(host => {
    if (!query) return true
    const haystack = [asText(host.name), asText(host.address), asText(host.group), asText(host.username)].join(' ').toLowerCase()
    return haystack.indexOf(query) >= 0
  })
  const toggle = (ref, on) => {
    setSelected(prev => on ? uniqueStrings(prev.concat([ref])) : prev.filter(item => item !== ref))
  }
  const selectAllShown = () => {
    setSelected(prev => uniqueStrings(prev.concat(visibleHosts.map(hostRef))))
  }

  let body = null
  if (mode === 'hosts') {
    body = hostList.length === 0
      ? h('div', { className: 'dsh-tamio-checkListEmpty' },
        h('p', { className: 'dsh-tamio-note' }, t('targetNoHosts')),
        onGoServers ? h(Button, { variant: 'outline', size: 'sm', onClick: onGoServers, className: 'dsh-tamio-gapTop' }, t('goToServers')) : null)
      : h(React.Fragment, null,
        h('div', { className: 'dsh-tamio-toolbar' },
          h('div', { className: 'dsh-tamio-search' },
            h('span', { className: 'dsh-tamio-searchIcon', 'aria-hidden': 'true' }, h(IconSearch, { size: 14 })),
            h('input', {
              type: 'search',
              className: 'dsh-tamio-input dsh-tamio-searchInput',
              placeholder: t('targetSearchHosts'),
              'aria-label': t('targetSearchHosts'),
              value: search,
              disabled: disabled,
              onChange: event => setSearch(event.target.value),
            })),
          h('div', { className: 'dsh-tamio-toolbarGroup' },
            h(Button, {
              variant: 'outline', size: 'sm', disabled: disabled || visibleHosts.length === 0,
              onClick: selectAllShown,
            }, t('selectAll')),
            h(Button, {
              variant: 'ghost', size: 'sm', disabled: disabled || selected.length === 0,
              onClick: () => setSelected([]),
            }, t('clearSelection')),
            h('span', { className: 'dsh-tamio-note', 'aria-live': 'polite' }, t('selectedHostsCount', { count: selected.length })))),
        visibleHosts.length === 0
          ? h('div', { className: 'dsh-tamio-checkListEmpty' }, t('targetNoMatch'))
          : h('div', { className: 'dsh-tamio-checkList', role: 'group', 'aria-label': t('targetHosts') },
            visibleHosts.map(host => {
              const ref = hostRef(host)
              return h('label', { key: ref, className: 'dsh-tamio-checkRow' },
                h('input', {
                  type: 'checkbox',
                  className: 'dsh-tamio-checkbox',
                  checked: selectedSet.has(ref),
                  disabled: disabled,
                  onChange: event => toggle(ref, event.target.checked),
                }),
                h('span', { className: 'dsh-tamio-checkRowMain' },
                  h('span', { className: 'dsh-tamio-checkRowName' }, hostLabel(host, t)),
                  h('span', { className: 'dsh-tamio-checkRowMeta' },
                    hostEndpoint(host) + (asText(host.group) ? ' · ' + asText(host.group) : ''))))
            })))
  } else if (mode === 'group' || mode === 'tag') {
    const options = mode === 'group' ? groups : tags
    if (options.length === 0) {
      body = h('div', { className: 'dsh-tamio-checkListEmpty' },
        h('p', { className: 'dsh-tamio-note' }, mode === 'group' ? t('noGroupsAvailable') : t('noTagsAvailable')),
        onGoServers ? h(Button, { variant: 'outline', size: 'sm', onClick: onGoServers, className: 'dsh-tamio-gapTop' }, t('goToServers')) : null)
    } else {
      const id = idPrefix + '-' + mode
      body = h(Field, { id: id, label: mode === 'group' ? t('targetGroup') : t('targetTag') },
        h(Select, {
          id: id,
          value: mode === 'group' ? group : tag,
          disabled: disabled,
          onChange: event => {
            if (mode === 'group') setGroup(event.target.value)
            else setTag(event.target.value)
          },
        },
        h('option', { value: '' }, mode === 'group' ? t('chooseGroup') : t('chooseTag')),
        options.map(option => h('option', { key: option, value: option }, option))))
    }
  } else {
    body = hostList.length === 0
      ? h('div', { className: 'dsh-tamio-checkListEmpty' },
        h('p', { className: 'dsh-tamio-note' }, t('targetNoHosts')),
        onGoServers ? h(Button, { variant: 'outline', size: 'sm', onClick: onGoServers, className: 'dsh-tamio-gapTop' }, t('goToServers')) : null)
      : h(Alert, { tone: 'warn' }, t('targetAllHint', { count: hostList.length }))
  }

  return h('div', { className: 'dsh-tamio-targetPanel' },
    h('div', { className: 'dsh-tamio-formSection' },
      h('span', { className: 'dsh-tamio-fieldLabel' }, t('targetLabel')),
      h(Segmented, {
        label: t('targetLabel'),
        name: idPrefix + '-mode',
        value: mode,
        disabled: disabled,
        onChange: setMode,
        options: modeOptions,
      })),
    body,
    error && buildTargets(selection).errorKey ? h('p', { className: 'dsh-tamio-fieldError', role: 'alert' }, error) : null)
}

function WaitingPanel({ t }) {
  return h('div', { className: 'dsh-tamio-waiting', role: 'status', 'aria-live': 'polite' },
    h('span', { className: 'dsh-tamio-waitingIcon', 'aria-hidden': 'true' }, h(Spinner, { size: 18 })),
    h('div', { style: { minWidth: 0 } },
      h('div', { className: 'dsh-tamio-waitingTitle' }, t('waitingTitle')),
      h('p', { className: 'dsh-tamio-waitingDesc' }, t('waitingDesc'))))
}

function exitCodeBadge(exitCode, t) {
  if (exitCode === 0) return { tone: 'success', text: t('exitCodeZero') }
  if (typeof exitCode === 'number' && isFinite(exitCode)) return { tone: 'error', text: t('exitCodeValue', { code: String(exitCode) }) }
  return { tone: 'neutral', text: t('exitCodeUnknown') }
}

function RunResultCard({ t, result }) {
  const host = asText(result.host) || asText(result.hostID) || t('unnamed')
  const exit = exitCodeBadge(result.exitCode, t)
  const seconds = formatSeconds(result.seconds, t)
  const output = asText(result.output)
  const error = asText(result.error)
  const truncated = result.truncated === true
  return h('li', { className: 'dsh-tamio-card dsh-tamio-result' },
    h('div', { className: 'dsh-tamio-resultHead' },
      h('span', { className: 'dsh-tamio-resultHost' }, host),
      h('div', { className: 'dsh-tamio-resultMeta' },
        h(Badge, { tone: exit.tone }, exit.text),
        seconds ? h('span', { className: 'dsh-tamio-note' }, seconds) : null,
        truncated ? h(Badge, { tone: 'warn' }, t('resultTruncatedBadge')) : null)),
    error ? h('p', { className: 'dsh-tamio-resultError' }, t('resultErrorLabel') + ': ' + error) : null,
    truncated ? h('p', { className: 'dsh-tamio-note dsh-tamio-note--warn' }, t('resultTruncatedNote')) : null,
    output
      ? h('pre', { className: 'dsh-tamio-output', tabIndex: 0, 'aria-label': t('resultOutputLabel', { host: host }) }, output)
      : h('p', { className: 'dsh-tamio-note' }, t('resultNoOutput')))
}

function summarizeRun(results, t) {
  const count = results.length
  if (!count) return { tone: 'info', message: t('resultsEmpty') }
  const ok = results.filter(result => result.exitCode === 0 && !result.error).length
  return ok === count
    ? { tone: 'success', message: t('resultsSummary', { count }) }
    : { tone: 'error', message: t('resultsIssues', { ok, other: count - ok }) }
}

function ResultsList({ t, results }) {
  const list = asArray(results).filter(isObject)
  if (list.length === 0) return h('p', { className: 'dsh-tamio-note' }, t('resultsEmpty'))
  return h('ul', { className: 'dsh-tamio-resultsList' },
    list.map((result, index) => h(RunResultCard, {
      key: (asText(result.hostID) || asText(result.host) || 'result') + '#' + index,
      t: t,
      result: result,
    })))
}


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
      command,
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
            ? h('span', { className: 'dsh-tamio-note' }, summarizeRun(runState.results, t).message)
            : null,
          h(Button, { variant: 'ghost', size: 'sm', disabled: !!running, onClick: onClearResults }, t('resultsClear'))),
        running ? h(WaitingPanel, { t: t }) : null,
        runState.status === 'error'
          ? h(Alert, { tone: 'error' }, h('p', { className: 'dsh-tamio-alertText' }, runState.error || t('errorGeneric')))
          : null,
        runState.status === 'done' ? h(ResultsList, { t: t, results: runState.results }) : null)
      : null)
}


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
            h('span', { className: 'dsh-tamio-note' }, summarizeRun(results, t).message)),
          h(ResultsList, { t: t, results: results }))
        : null))
}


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


// Cordis entry for the browser half: one localized dictionary, the global main
// panel keyed 'tamio', and the matching sidebar.panellist entry (order 12).
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { zh: zh, en: en }), 'tamio: locale dictionaries')
  boundT = ctx.locale.bind(NS)

  ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
    name: 'plugins.bundle.config',
    key: 'dsh-tamio',
    locale: NS,
  }, TamioSettings))

  ctx.slots.inject('main', () => ctx.slots.register({
    name: 'main',
    key: 'tamio',
    locale: NS,
  }, TamioRoot))

  ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
    name: 'sidebar.panellist',
    id: 'tamio',
    order: 12,
    label: () => ctx.locale.bind('tamio')('panel'),
    locale: NS,
  }, TamioPanelIcon))
}

    return { inject: ['slots', 'locale'], apply };
  },
});
