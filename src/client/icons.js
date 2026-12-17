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
