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
