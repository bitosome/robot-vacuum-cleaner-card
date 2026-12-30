import { css } from 'lit';
export const cardStyles = css`
  :host { --robot-accent: var(--primary-color); --robot-surface: var(--ha-card-background, var(--card-background-color)); --robot-muted: var(--secondary-text-color); color: var(--primary-text-color); font-family: var(--paper-font-body1_-_font-family, inherit); }
  * { box-sizing: border-box; }
  /* Contain decoration at the card boundary, not at each room or tile. */
  ha-card { display: block; padding: var(--tile-padding-large); border-radius: var(--ha-card-border-radius, 24px); background: var(--robot-surface); border: 1px solid var(--divider-color, rgba(255,255,255,.05)); overflow: clip; }
  .root { display: grid; gap: var(--tile-gap); isolation: isolate; }
  .tile-wrap { position: relative; min-width: 0; }
  .surface { position: relative; z-index: 1; border-radius: var(--tile-border-radius); background: var(--tile-face); box-shadow: var(--tile-shadow-default); }
  button { font: inherit; color: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
  button:disabled { cursor: default; opacity: .46; }
  button:focus-visible, summary:focus-visible { outline: 3px solid var(--robot-accent); outline-offset: 3px; }
  ha-icon { width: 22px; height: 22px; --mdc-icon-size: 22px; flex: 0 0 22px; display: inline-flex; }
  .hero { padding: 16px; overflow: hidden; }
  .identity.family-header { padding:0; }
  .robot-icon ha-icon { width:26px; height:26px; --mdc-icon-size:26px; flex-basis:26px; }
  .identity-text { flex:1; min-width:0; }
  .eyebrow { font-size:11px; font-weight:600; color:var(--robot-muted); }
  .battery { display:flex; align-items:center; gap:3px; color:var(--robot-muted); font-size:12px; font-weight:600; font-variant-numeric:tabular-nums; white-space:nowrap; }
  h2 { font-size:clamp(20px,5cqw,22px); line-height:1.2; font-weight:600; margin:18px 0 6px; overflow-wrap:anywhere; }
  p { margin:0; }
  .subline { color:var(--robot-muted); font-size:13px; line-height:1.5; overflow-wrap:anywhere; }
  .metric-caption { align-self:center; font-size:11px; color:var(--robot-muted); }
  .pills { display:flex; flex-wrap:wrap; gap:var(--medium-gap); margin-top:14px; }
  .pills .family-chip { font-variant-numeric:tabular-nums; }
  .progress-summary { display:flex; align-items:baseline; justify-content:space-between; gap:12px; margin-top:18px; font-size:12px; color:var(--robot-muted); }
  .progress-summary strong { color:var(--primary-text-color); font-weight:600; font-variant-numeric:tabular-nums; white-space:nowrap; }
  /* The bar is the shared levelMeter(); the card only places it and keeps the active colour. */
  .robot-progress { margin-top:18px; --family-level-color:var(--family-active); }
  .progress-summary + .robot-progress { margin-top:8px; }
  .recovery-note { margin-top:18px; padding:14px; border-radius:var(--tile-border-radius); background:color-mix(in srgb,var(--primary-text-color) 5%,transparent); font-size:12px; line-height:1.5; overflow-wrap:anywhere; }
  .recovery-heading { display:flex; flex-wrap:wrap; justify-content:space-between; gap:4px 12px; margin-bottom:6px; }
  .recovery-heading span,.recovery-hint { color:var(--family-muted-active); }
  .recovery-note button { display:flex; align-items:center; gap:7px; margin:8px 0 4px; }
  .recovery-note .family-action.primary { width:100%; }
  .recovery-note ha-icon { width:18px; height:18px; --mdc-icon-size:18px; flex-basis:18px; }
  .recovery-details { margin-top:8px; color:var(--family-muted-active); }
  .recovery-details summary { min-height:44px; display:flex; align-items:center; cursor:pointer; }
  .family-dialog-footer.actions { margin-top:0; }
  .recovery-dialog-body { font-size:14px; line-height:1.5; }
  .recovery-dialog-body p { color:var(--secondary-text-color); margin:0; }
  .actions:not(:has(button)) { display:none; }
  .actions { display:flex; flex-wrap:wrap; gap:8px; margin-top:18px; }
  .actions:not(.family-dialog-footer) > .family-action.primary { flex:1; }
  .room-section { padding:0 4px 3px; min-width:0; }
  .section-heading { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; min-height:44px; margin-bottom:4px; gap:4px 8px; }
  .plan-bar { padding:0 4px; }
  .plan-toolbar { display:flex; flex-wrap:wrap; align-items:center; gap:4px 8px; min-height:44px; }
  .plan-label { flex:1; min-width:72px; color:var(--robot-muted); font-size:12px; line-height:1.4; }
  .plan-toolbar .family-action { padding:9px 12px; }
  .plan-bar .hint { margin:4px 0 0; }
  .section-heading h3 { font-size:14px; font-weight:600; margin:0; }
  .hint { font-size:12px; line-height:1.4; color:var(--secondary-text-color); margin-bottom:14px; }
  .rooms { display:grid; grid-template-columns:1fr; gap:var(--tile-gap); }
  .room { display:block; width:100%; min-width:0; border:0; text-align:left; padding:0; transition:background .16s; }
  .room-header { display:flex; align-items:center; min-width:0; }
  .room-header .room-select { flex:1; min-width:0; }
  ha-sortable { display:block; }
  /* HA's drag ghost and settling transforms create temporary room stacking
     contexts. Pause only the decorative underglows until those contexts clear. */
  .rooms:has(> .sortable-chosen, > .sortable-ghost, > .sortable-drag, > .room-item[style*="transform"]) > .room-item > .glow-under { visibility:hidden; }
  .room-drag { flex:0 0 44px; width:44px; min-height:52px; border:0; background:transparent; color:var(--robot-muted); cursor:grab; touch-action:none; user-select:none; -webkit-user-select:none; }
  .room-drag:active { cursor:grabbing; }
  .room-drag:focus-visible { outline-offset:-3px; }
  .room-drag:disabled { opacity:.3; cursor:default; }
  .room-protected { display:grid;place-items:center;flex:0 0 36px;color:var(--robot-muted); }
  .room-protected ha-icon { width:18px;height:18px;--mdc-icon-size:18px; }
  .queue-edit-status { color:var(--robot-muted);font-size:12px;line-height:1.5;margin:0 0 12px; }
  .queue-edit-status .family-notice { margin-top:8px; }
  .queue-edit-footer { display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding-top:14px; }
  .queue-edit-footer > span { flex:1 1 130px;font-size:11px;color:var(--robot-muted); }
  .queue-edit-footer .family-action { flex:0 1 auto; }
  .room-item.dragging .surface { outline:2px solid var(--robot-accent); outline-offset:-2px; box-shadow:0 8px 24px #0004; }
  .room-toggle { display:flex; align-items:center; flex:0 0 36px; width:36px; height:22px; padding:3px; border-radius:999px; background:color-mix(in srgb,var(--robot-muted) 25%,transparent); }
  .room-toggle > span { width:16px; height:16px; border-radius:50%; background:var(--robot-muted); transition:transform .15s; }
  .room-toggle.on { background:var(--robot-accent); }
  .room-toggle.on > span { transform:translateX(14px); background:var(--text-primary-color,var(--primary-background-color)); }
  .room-header .room-select:disabled { opacity:1; }
  .room-header:has(.room-drag) .room-select { padding-left:0; }
  .room-top { display:flex; justify-content:space-between; align-items:center; width:100%; min-height:28px; gap:8px; }
  /* The icon disc of a Space Hub device tile: it fills with the colour of the glow under the room. */
  .room-icon { display:grid; place-items:center; width:36px; height:36px; flex:0 0 36px; border-radius:50%; background:var(--disc-rest); color:var(--secondary-text-color); transition:background .16s,color .16s; }
  .room-icon ha-icon { width:20px; height:20px; --mdc-icon-size:20px; }
  .room:disabled { opacity: 1; cursor: default; }
  .room.unavailable .room-name,.room.unavailable .room-icon { color:var(--family-unavailable); }
  .room.selected,.room.active { background:var(--tile-face-active); }
  .room.selected .room-icon { background:var(--robot-accent); color:var(--text-primary-color,var(--primary-background-color)); }
  .room.active .room-icon { background:var(--family-active); color:var(--icon-on-fill); }
  .room.done .room-state,.room.done .room-protected { color:var(--family-success-text); }
  .room.water-short .room-state,.room.water-short .room-protected { color:var(--family-warning-text); }
  /* The disc carries the colour; a coloured word is too faint on the brighter face. */
  .room.selected .room-state,.room.active .room-state { color:var(--family-muted-active); }
  .order { width:26px; height:26px; border-radius:50%; display:grid; place-items:center; font-size:12px; font-weight:700; background:var(--robot-accent); color:var(--text-primary-color,var(--primary-background-color)); }
  .order ha-icon { width:16px;height:16px;--mdc-icon-size:16px; }
  .room.active .order { background:var(--family-active); color:var(--icon-on-fill); }
  .room.done .order { background:color-mix(in srgb,var(--family-success) 10%,transparent); color:var(--family-success-text); }
  .room-name { font-size:14px; font-weight:600; line-height:1.25; overflow-wrap:anywhere; }
  .room-state { font-size:12px; color:var(--secondary-text-color); margin-top:4px; line-height:1.35; }
  .queue-summary { margin-top:16px; border-top:1px solid var(--divider-color,rgba(255,255,255,.1)); padding-top:14px; }
  .sequence { display:flex; flex-wrap:wrap; align-items:center; gap:5px; color:var(--secondary-text-color); font-size:12px; line-height:1.6; margin:5px 0; }
  .sequence b { color:var(--primary-text-color); font-weight:600; }
  .sequence ha-icon { width:14px; height:14px; --mdc-icon-size:14px; flex-basis:14px; }
  .family-notice { overflow-wrap:anywhere; }
  .outer { container-type:inline-size; }

  .setup-launch { width:100%; display:flex; align-items:center; justify-content:space-between; gap:8px; margin-top:18px; padding:9px 12px; min-height:44px; border-radius:999px; border:1px solid color-mix(in srgb,var(--robot-accent) 24%,transparent); background:color-mix(in srgb,var(--robot-accent) 8%,transparent); color:var(--family-accent-text); font-size:12px; font-weight:600; text-align:left; }
  .setup-launch > span { display:flex; align-items:center; gap:7px; }
  .setup-launch:disabled { opacity:1; }
  .setup-launch:disabled .setup-edit { visibility:hidden; }
  .setup-launch ha-icon { width:18px;height:18px;--mdc-icon-size:18px;flex-basis:18px; }
  .source-tabs { display:flex; border-radius:999px; padding:4px; background:color-mix(in srgb,var(--primary-text-color) 6%,transparent); margin-bottom:22px; }
  .source-tabs button { flex:1; border:0; padding:11px 9px; border-radius:999px; background:transparent; font-size:13px; font-weight:600; min-height:44px; }
  .source-tabs button.chosen { background:var(--robot-accent); color:var(--text-primary-color,var(--primary-background-color)); }
  .mode-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
  .mode-choice { position:relative; display:flex;flex-direction:column;align-items:flex-start;gap:12px;border:1px solid transparent;background:color-mix(in srgb,var(--primary-text-color) 6%,transparent);border-radius:var(--tile-border-radius);padding:16px;text-align:left;font-size:13px;line-height:1.3;font-weight:600;min-height:100px; }
  .mode-choice.chosen { border-color:color-mix(in srgb,var(--robot-accent) 55%,transparent);color:var(--family-accent-text);box-shadow:0 7px 20px color-mix(in srgb,var(--robot-accent) 10%,transparent); }
  .mode-choice .choice-check { position:absolute;top:13px;right:13px;width:16px;height:16px;--mdc-icon-size:16px; }
  .mode-description,.setup-footnote,.setup-footer p,.setup-description p,.setup-message { font-size:12px;line-height:1.5;color:var(--secondary-text-color); }
  .mode-description { margin:13px 2px 22px;min-height:36px; }
  .setting-group { border:0;padding:0;margin:0 0 20px;min-width:0; }
  .setting-group legend { font-size:13px;font-weight:600;padding:0;margin-bottom:10px; }
  .setting-choices { display:flex;flex-wrap:wrap;gap:7px; }
  .setup-description { padding:8px 2px 22px; }
  .setup-description > ha-icon { color:var(--robot-accent);width:32px;height:32px;--mdc-icon-size:32px; }
  .setup-description h3 { font-size:17px;margin:14px 0 8px; }
  .setup-message { padding:14px 0 24px; }
  .setup-footnote { padding-top:2px; }
  .room-setups { display:grid;gap:8px;margin:14px 0 4px; }
  .room-setups h3 { font-size:14px;margin:0 0 2px; }
  .room-setup { border:1px solid var(--divider-color,rgba(255,255,255,.1));border-radius:12px;padding:10px 12px; }
  .room-setup > summary { display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;cursor:pointer;font-size:13px;min-height:34px; }
  .room-setup-state { font-size:11px;color:var(--secondary-text-color); }
  .room-setup .setting-group { margin-top:10px; }
  .zone-report { margin:14px 0 4px; border:1px solid var(--divider-color,rgba(255,255,255,.1)); border-radius:14px; padding:12px 14px; }
  .zone-report > summary { display:flex;flex-wrap:wrap;gap:8px;align-items:baseline;justify-content:space-between;cursor:pointer;font-size:13px;font-weight:500; }
  .zone-count { font-size:11px;font-weight:400;color:var(--secondary-text-color); }
  .zone-groups { list-style:none;margin:10px 0 0;padding:0;display:grid;gap:6px; }
  .zone-groups li { display:flex;gap:10px;align-items:baseline;justify-content:space-between;font-size:12px; }
  .zone-area { font-weight:500; }
  .zone-rooms { color:var(--secondary-text-color);text-align:right; }
  .zone-note { margin:10px 0 0;font-size:12px;line-height:1.5;color:var(--secondary-text-color); }
  .setup-footer p { text-align:center;font-size:11px; }
  @media (max-width:360px) { .setup-body { padding:0 18px; } .setup-header { padding:18px 18px 0; } .setup-footer { padding:12px 18px 16px; } .mode-choice { padding:13px; } }
  /* One robot surface: tools are a quiet, always-visible toolbar, not six competing tiles. */
  .hero .utilities { display:grid;grid-template-columns:repeat(var(--utility-columns,3),minmax(0,1fr));gap:4px;margin-top:18px;padding-top:10px;border-top:1px solid color-mix(in srgb,var(--primary-text-color) 8%,transparent); }
  .utilities button { display:flex;align-items:center;justify-content:center;gap:6px;min-width:0;min-height:44px;padding:8px 4px;border:0;border-radius:14px;font-size:11px;font-weight:550;line-height:1.35;color:var(--robot-muted);background:transparent;transition:background .15s,color .15s; }
  .utilities button > span { min-width:0;overflow-wrap:anywhere; }
  .utilities button[aria-expanded="true"],.utilities button:not(:disabled):active { color:var(--family-accent-text);background:color-mix(in srgb,var(--robot-accent) 12%,transparent); }
  .utilities ha-icon { width:20px;height:20px;--mdc-icon-size:20px;flex:0 0 20px; }
  @container (min-width:420px) { .hero .utilities { grid-template-columns:repeat(var(--utility-wide-columns,6),minmax(0,1fr)); } .utilities button { flex-direction:column;gap:5px;min-height:56px; } }
  @media (hover:hover) { .utilities button:not(:disabled):hover { color:var(--primary-text-color);background:color-mix(in srgb,var(--primary-text-color) 6%,transparent); } }
  .hero .sequence-activity { margin-top:10px;padding:0;background:transparent;box-shadow:none;border-radius:0;border-top:1px solid color-mix(in srgb,var(--primary-text-color) 8%,transparent); }
  .hero .sequence-activity > summary { min-height:54px;padding:8px 0; }
  .hero .activity-heading { display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:3px 12px; }
  .hero .activity-heading strong { font-size:12px; }
  .hero .activity-heading > span { font-size:11px; }
  .hero .activity-body { border-top:0; }
  .hero > .family-notice { margin-top:10px; }
  .plan-section { padding:0 16px; }
  .plan-section .plan-bar { padding:4px 0; }
  .plan-section .preferences-panel { padding:0;background:transparent;box-shadow:none;border-radius:0; }
  .plan-section .plan-bar + .preferences-panel { border-top:1px solid color-mix(in srgb,var(--primary-text-color) 7%,transparent); }
  .plan-section .defaults-heading { padding:10px 0;min-height:48px; }
  .device-body { display:grid;grid-auto-rows:max-content;align-content:start;gap:0;padding-bottom:8px; }
  .device-row { display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid var(--divider-color);font-size:13px;min-height:44px; }
  .device-row:last-child { border-bottom:0; }
  .device-row small { display:block;margin-top:5px;color:var(--secondary-text-color); }
  .device-row .family-toggle { flex:0 0 auto;min-width:68px; }
  .dock-control { gap:10px;padding:12px 0; }
  .dock-control-icon { display:grid;place-items:center;flex:0 0 40px;width:40px;height:40px;border-radius:50%;background:color-mix(in srgb,var(--primary-text-color) 5%,transparent);color:var(--secondary-text-color); }
  .dock-control-icon.active { color:var(--robot-accent);background:color-mix(in srgb,var(--robot-accent) 12%,transparent); }
  .dock-control-copy { flex:1;min-width:0;line-height:1.35; }
  .dock-control-copy strong { font-size:13px;font-weight:600; }
  .dock-control .family-action { flex:0 0 auto;gap:5px;padding:8px 12px; }
  .dock-control .family-action ha-icon { width:18px;height:18px;--mdc-icon-size:18px;flex-basis:18px; }
  .dock-cleanup { margin:12px 0;padding:12px;border-radius:var(--tile-border-radius);background:color-mix(in srgb,var(--primary-text-color) 5%,transparent);font-size:12px;line-height:1.4; }
  .dock-cleanup-heading { display:flex;align-items:center;gap:8px; }
  .dock-cleanup-heading > ha-icon { color:var(--robot-accent); }
  .dock-cleanup[data-cleanup-state="attention"] .dock-cleanup-heading > ha-icon { color:var(--family-warning); }
  .dock-cleanup[data-cleanup-state="completed"] .dock-cleanup-heading > ha-icon,.dock-cleanup-step.completed .dock-step-state { color:var(--family-success); }
  .dock-cleanup-steps { display:grid;gap:9px;margin-top:12px; }
  .dock-cleanup-step { display:flex;align-items:center;gap:8px;min-width:0; }
  .dock-cleanup-step > span { flex:1;min-width:0; }
  .dock-cleanup-step small { display:block;font-size:11px;color:var(--family-muted-active);margin-top:2px; }
  .dock-cleanup ha-icon { width:18px;height:18px;--mdc-icon-size:18px;flex-basis:18px; }
  .dock-step-state { color:var(--secondary-text-color); }
  .dock-cleanup .hint { margin:12px 0 0;color:var(--family-muted-active); }
  .dock-cleanup .family-action { width:100%;margin-top:12px; }
  .device-row input,.device-row select { font:inherit;color:inherit;background:var(--robot-surface);border:1px solid var(--divider-color);border-radius:12px;min-height:44px;max-width:55%;padding:5px;box-sizing:border-box; }
  .device-row input:focus-visible,.device-row select:focus-visible { outline:2px solid var(--robot-accent); }
  .volume-row { display:block; }
  .volume-row > span { display:flex;justify-content:space-between; }
  .volume-row input { width:100%;max-width:100%;accent-color:var(--robot-accent);padding:0; }
  .care-row strong { font-size:12px;text-align:right;color:var(--secondary-text-color); }
  .care-row .overdue { color:var(--family-warning-text); }
  .map-view { margin:0; }
  .map-view img { display:block;width:100%;height:auto;border-radius:var(--tile-border-radius); }
  .map-view figcaption { font-size:12px;color:var(--secondary-text-color);margin-top:10px; }
  .room-select { display:flex;align-items:center;gap:10px;border:0;background:transparent;width:100%;text-align:left;padding:14px 16px;min-height:64px;border-radius:inherit; }
  .room-title { display:grid;gap:4px;flex:1;min-width:0; }
  .room-add { color:var(--secondary-text-color);font-size:22px;padding:0 6px; }
  summary::-webkit-details-marker { display:none; }
  .room-settings-summary { display:flex;align-items:center;gap:8px;border-top:1px solid color-mix(in srgb,var(--primary-text-color) 6%,transparent);padding:8px 10px 8px 14px;min-width:0;color:var(--robot-muted); }
  .room-settings-summary .setting-chips { flex:1; }
  .room-settings-summary .family-icon-button { flex:0 0 44px; }
  .setting-chips { display:flex;align-items:center;flex-wrap:wrap;gap:5px;min-width:0; }
  .setting-chips .family-chip { max-width:100%; }
  .setting-chips .family-chip ha-icon,.pills .family-chip ha-icon { width:16px;height:16px;--mdc-icon-size:16px;flex:0 0 16px; }
  .inline-settings { display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;padding:10px 0 16px; }
  .inline-setting { display:grid;gap:6px;min-width:0;font-size:12px;color:var(--secondary-text-color); }
  .inline-setting.mode-setting { grid-column:1 / -1; }
  .inline-setting select { width:100%;min-width:0;min-height:44px;border-radius:14px;border:1px solid var(--divider-color);background:var(--robot-surface);color:var(--primary-text-color);font:inherit;font-size:16px;padding:8px; }
  .inline-setting select:focus-visible { outline:2px solid var(--robot-accent); }
  .preferences-panel { padding:0 16px; }
  .defaults-heading { display:flex;align-items:center;gap:10px;font-size:13px;font-weight:600;line-height:1.4;width:100%;min-height:48px;border:0;background:transparent;text-align:left;padding:12px 0; }
  .defaults-title { flex:1;min-width:0; }
  .defaults-mode { flex:0 1 auto;max-width:45%; }
  .defaults-heading > ha-icon { width:22px;height:22px;--mdc-icon-size:22px;flex:0 0 22px;color:var(--robot-muted); }
  .room-settings-content .family-notice { margin-bottom:12px; }
  .defaults-actions { display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;padding-bottom:8px; }
  .defaults-actions .family-action { padding:10px 12px; }
  .defaults-actions ha-icon { width:18px;height:18px;--mdc-icon-size:18px;flex:0 0 18px; }
  .room-settings-content .hint { margin:0 0 12px; }
  .room-settings-content .zone-report { margin:4px 0 14px;background:transparent; }
  .zone-report > summary { min-height:44px;align-items:center; }
  .preferences-toolbar { display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px;min-height:52px;padding:4px 0;border-top:1px solid color-mix(in srgb,var(--primary-text-color) 7%,transparent); }
  .preferences-label { flex:1;min-width:100px;color:var(--robot-muted);font-size:12px;line-height:1.4; }
  .preferences-actions { display:flex;flex-wrap:wrap;align-items:center;gap:4px; }
  .preferences-actions .family-action { padding:9px 12px; }
  .preferences-panel > .hint { margin:0;padding:0 0 12px; }
  .sequence-activity { padding:0 14px;min-width:0; }
  .sequence-activity > summary { display:flex;align-items:center;gap:10px;min-height:64px;list-style:none;cursor:pointer; }
  .activity-heading { display:grid;gap:4px;flex:1;min-width:0; }
  .activity-heading strong { font-size:13px;font-weight:600; }
  .activity-heading > span { font-size:12px;line-height:1.35;color:var(--robot-muted); }
  .sequence-activity > summary > ha-icon { width:20px;height:20px;--mdc-icon-size:20px;flex-basis:20px;color:var(--robot-muted); }
  .activity-chevron { transition:transform .15s; }
  .sequence-activity[open] > summary .activity-chevron { transform:rotate(180deg); }
  .activity-body { border-top:1px solid color-mix(in srgb,var(--primary-text-color) 7%,transparent);padding-bottom:12px; }
  .activity-run-select { display:block;margin-top:12px; }
  .activity-run-select select { width:100%;min-height:44px;min-width:0;padding:8px 10px;border-radius:12px;border:1px solid var(--divider-color);font:inherit;font-size:16px;background:var(--robot-surface);color:inherit; }
  .activity-run-select select:focus-visible { outline:3px solid var(--robot-accent);outline-offset:2px; }
  .activity-meta { display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;padding:12px 0;font-size:11px;color:var(--robot-muted);font-variant-numeric:tabular-nums; }
  .activity-rooms { display:grid;gap:14px;list-style:none;margin:0;padding:0; }
  .activity-room { min-width:0; }
  .activity-room-heading { display:flex;align-items:center;gap:7px;margin-bottom:7px;font-size:12px; }
  .activity-room-heading strong { flex:1;min-width:0;overflow-wrap:anywhere;font-weight:600; }
  .activity-room-heading ha-icon { width:16px;height:16px;--mdc-icon-size:16px;flex-basis:16px;color:var(--robot-muted); }
  .activity-room-heading .activity-room-done { color:var(--family-success-text); }
  .activity-order { display:grid;place-items:center;width:20px;height:20px;border-radius:50%;flex:0 0 20px;background:color-mix(in srgb,var(--robot-accent) 10%,transparent);color:var(--family-muted-active);font-size:10px;font-weight:600; }
  .activity-stages { display:flex;flex-wrap:wrap;gap:6px; }
  .activity-stage { gap:6px;padding:7px 9px;max-width:100%;min-width:0; }
  .activity-stage ha-icon { width:15px;height:15px;--mdc-icon-size:15px;flex:0 0 15px; }
  .activity-stage-text { display:grid;gap:2px;min-width:0;overflow-wrap:anywhere; }
  .activity-stage time,.activity-time-unknown { font-size:11px;color:var(--family-muted-active);font-variant-numeric:tabular-nums; }
  .activity-water { font-size:11px;font-weight:600; }
  .activity-water time { color:inherit;font-weight:400; }
  .activity-interruptions { margin-top:12px;font-size:11px;color:var(--robot-muted); }
  .activity-interruptions > summary { display:flex;align-items:center;gap:7px;min-height:44px;cursor:pointer;list-style:none; }
  .activity-interruptions ha-icon { width:16px;height:16px;--mdc-icon-size:16px;flex-basis:16px; }
  .activity-interruptions > summary > ha-icon:last-child { margin-left:auto; }
  .activity-interruptions ol { list-style:none;margin:0;padding:0;display:grid;gap:10px; }
  .activity-interruptions li { display:grid;gap:4px;line-height:1.5;overflow-wrap:anywhere; }
  .activity-note { margin-top:12px;font-size:11px;color:var(--robot-muted);line-height:1.45; }
  @container (max-width:340px) {
    .hero { padding:18px 14px; }
    .identity { gap:9px; }
    .robot-icon { width:40px;height:40px;flex-basis:40px; }
    .room-select { padding:13px 14px; }
    .room-settings-summary { padding-left:12px; }
    .preferences-panel { padding:0 14px; }
    .family-action { padding:10px 12px; }
  }
  @media (prefers-reduced-motion:reduce) { *, .glow-under { animation:none!important;transition:none!important; } }
`;
