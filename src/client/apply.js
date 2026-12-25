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
