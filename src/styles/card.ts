import { css } from 'lit';
/**
 * Only what this card adds: tiles, rows, discs, switches, fields and the header come from
 * @bitosome/ha-card-ui, and these rules follow it in the cascade.
 */
export const cardStyles = css`
  :host { --robot-accent: var(--primary-color); --robot-surface: var(--ha-card-background, var(--card-background-color)); --robot-muted: var(--secondary-text-color); color: var(--primary-text-color); }
  * { box-sizing: border-box; }
  .outer { container-type:inline-size; }
  /* Contain decoration at the card boundary, not at each room or tile. */
  ha-card { display: block; padding: var(--tile-padding-large); border-radius: var(--ha-card-border-radius, 24px); background: var(--robot-surface); border: 1px solid var(--divider-color, rgba(255,255,255,.05)); overflow: clip; }
  /* Every edge of the card is the edge of this grid: no section has a side padding of its own. */
  .root { display: grid; grid-template-columns: minmax(0,1fr); gap: var(--tile-gap); isolation: isolate; }
  .family-tile-wrap { min-width: 0; }
  button { font: inherit; color: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
  button:disabled { cursor: default; opacity: .46; }
  button:focus-visible, summary:focus-visible { outline: 3px solid var(--robot-accent); outline-offset: 3px; }
  ha-icon { width: 22px; height: 22px; --mdc-icon-size: 22px; flex: 0 0 22px; display: inline-flex; }
  summary { list-style:none; cursor:pointer; }
  summary::-webkit-details-marker { display:none; }
  p { margin:0; }
  .hint { font-size:12px; line-height:1.4; color:var(--secondary-text-color); margin-bottom:14px; }
  .family-notice { overflow-wrap:anywhere; }

  .battery { display:flex; align-items:center; gap:3px; color:var(--robot-muted); font-size:12px; font-weight:600; font-variant-numeric:tabular-nums; white-space:nowrap; }

  /* The job: its state, what is selected, how far it is, and the one thing to do next. */
  .hero { padding:14px 12px 12px; }
  h2 { font-size:clamp(20px,5cqw,22px); line-height:1.2; font-weight:600; margin:0 0 4px; overflow-wrap:anywhere; }
  .subline { color:var(--robot-muted); font-size:13px; line-height:1.5; overflow-wrap:anywhere; }
  .metric-caption { font-size:12px; line-height:1.4; color:var(--robot-muted); }
  .pass-readings { display:grid; gap:6px; margin-top:12px; }
  .progress-summary { display:flex; align-items:baseline; justify-content:space-between; gap:12px; margin-top:14px; font-size:12px; color:var(--robot-muted); }
  .progress-summary strong { color:var(--primary-text-color); font-weight:600; font-variant-numeric:tabular-nums; white-space:nowrap; }
  /* The bar is the shared levelMeter(); the card only places it and keeps the active colour. */
  .robot-progress { margin-top:14px; --family-level-color:var(--family-active); }
  .progress-summary + .robot-progress { margin-top:8px; }
  .robot-progress + .metric-caption { display:block; margin-top:6px; }
  .recovery-note { margin-top:14px; padding:12px; border-radius:calc(var(--tile-border-radius) - 4px); background:color-mix(in srgb,var(--primary-text-color) 5%,transparent); font-size:12px; line-height:1.5; overflow-wrap:anywhere; }
  .recovery-heading { display:flex; flex-wrap:wrap; justify-content:space-between; gap:4px 12px; margin-bottom:6px; }
  .recovery-heading span,.recovery-hint { color:var(--family-muted-active); }
  .recovery-note button { margin:8px 0 4px; }
  .recovery-note .family-action.primary { width:100%; }
  .recovery-details { margin-top:8px; color:var(--family-muted-active); }
  .recovery-details summary { min-height:44px; display:flex; align-items:center; justify-content:space-between; gap:12px; }
  /* The primary action has a row of its own; the others share the next one. */
  .actions { display:flex; flex-wrap:wrap; gap:8px; margin-top:14px; }
  .actions:not(:has(button)) { display:none; }
  .actions > .family-action { flex:1 1 calc(50% - 4px); }
  .actions > .family-action.primary { flex-basis:100%; }
  .actions + .hint { margin:10px 0 0; }

  /* Only the contents fade: a see-through tile would show the glow of its neighbour. */
  .tools .family-device-face:disabled { opacity:1; }
  .tools .family-device-face:disabled > * { opacity:.46; }

  /* Rows that open in place keep the native disclosure, with the face of the shared rows. */
  details > summary.family-row { padding:10px 12px; border-radius:inherit; }
  details > summary.family-row:focus-visible { outline-offset:-3px; }
  .row-chevron { width:20px; height:20px; --mdc-icon-size:20px; flex-basis:20px; color:var(--robot-muted); transition:transform .15s; }
  details[open] > summary > .row-chevron { transform:rotate(180deg); }

  .plan-section { display:grid; gap:var(--tile-gap); min-width:0; }
  .room-defaults .family-control-copy { flex-basis:auto; }
  .room-defaults .family-row-trailing { color:var(--robot-muted); }
  .plan-bar { padding:6px 12px; }
  .plan-bar .family-control-copy { flex-basis:76px; }
  .plan-bar .hint { margin:2px 0 6px; }
  .preferences-toolbar { display:flex; flex-wrap:wrap; align-items:center; gap:2px 8px; min-height:52px; padding:4px 0; }
  .preferences-toolbar.family-surface { padding:4px 4px 4px 12px; }
  .preferences-label { flex:1; min-width:100px; color:var(--robot-muted); font-size:12px; line-height:1.4; }
  .preferences-actions { display:flex; flex-wrap:wrap; align-items:center; gap:4px; }

  .room-section { min-width:0; }
  .section-heading { display:flex; flex-wrap:wrap; align-items:center; min-height:44px; margin-bottom:4px; gap:0 8px; padding-inline:4px; }
  .section-heading h3 { font-size:14px; line-height:20px; font-weight:600; margin:0; }
  .section-heading .family-action { margin-inline-start:auto; padding-inline:8px; }
  .plan-label { color:var(--robot-muted); font-size:12px; line-height:20px; padding-top:1px; }
  .plan-recovery { margin-bottom:var(--tile-gap); }
  .queue-edit-status { color:var(--robot-muted); font-size:12px; line-height:1.5; margin:0 4px 12px; }
  .queue-edit-status .family-notice { margin-top:8px; }
  .queue-edit-footer { display:flex; flex-wrap:wrap; align-items:center; gap:8px 12px; padding:12px 4px 0; }
  .queue-edit-footer > span { flex:1 1 130px; font-size:12px; color:var(--robot-muted); }
  .queue-edit-footer .family-action { flex:0 1 auto; }
  ha-sortable { display:block; }
  .rooms { display:grid; grid-template-columns:minmax(0,1fr); gap:var(--tile-gap); }
  /* HA's drag ghost and settling transforms create temporary room stacking
     contexts. Pause only the decorative underglows until those contexts clear. */
  .rooms:has(> .sortable-chosen, > .sortable-ghost, > .sortable-drag, > .room-item[style*="transform"]) > .room-item > .glow-under { visibility:hidden; }

  /* A room: handle, disc, name over a line of settings, then number, cog and switch. The settings
     may run under the controls to the edge of the tile; a wider card has room for them beside. */
  .room { --room-order:auto 44px 44px; --room-end-column:5; --room-cog-end:56px; display:flex; min-width:0; transition:background .16s; }
  .room-drag { display:grid; place-items:center; flex:0 0 44px; width:44px; padding:0; border:0; border-radius:inherit; background:transparent; color:var(--robot-muted); cursor:grab; touch-action:none; user-select:none; -webkit-user-select:none; }
  .room-drag:active { cursor:grabbing; }
  .room-drag:focus-visible,.room-select:focus-visible { outline-offset:-3px; }
  .room-drag:disabled { opacity:.3; cursor:default; }
  .room-select { display:grid; grid-template-columns:36px minmax(0,1fr) var(--room-order); grid-template-rows:minmax(28px,auto) auto; align-content:center; align-items:center; row-gap:1px; flex:1; min-width:0; padding:12px; border:0; border-radius:inherit; background:transparent; text-align:start; }
  .room-select:disabled { opacity:1; }
  .room-drag + .room-select { padding-inline-start:0; }
  /* Rooms that are done or under way have no handle: their discs stay in line with the others. */
  .rooms:has(.room-drag) .room-select:first-child { padding-inline-start:44px; }
  .room-icon { grid-area:1 / 1 / span 2; transition:background .16s,color .16s; }
  .room-title { grid-area:1 / 2; display:grid; gap:1px; min-width:0; padding-inline:10px 6px; }
  .room-name { font-size:14px; font-weight:600; line-height:1.25; overflow-wrap:anywhere; }
  .room-state { font-size:12px; line-height:1.35; color:var(--secondary-text-color); }
  .room-settings-line { grid-area:2 / 2 / auto / -1; min-width:0; text-wrap:balance; padding-inline-start:10px; font-size:12px; line-height:1.4; color:var(--secondary-text-color); }
  .room-settings-line > span { white-space:nowrap; }
  .order,.room-select > .family-switch,.room-protected { align-self:start; }
  .order { grid-area:1 / 3; width:26px; height:26px; margin-top:1px; border-radius:50%; display:grid; place-items:center; font-size:12px; font-weight:700; background:var(--robot-accent); color:var(--text-primary-color,var(--primary-background-color)); }
  .room-select > .family-switch,.room-protected { grid-row:1; grid-column:var(--room-end-column); justify-self:end; margin-top:1px; }
  .room-protected { display:grid; place-items:center; width:36px; height:26px; color:var(--robot-muted); }
  .room-protected ha-icon { width:18px; height:18px; --mdc-icon-size:18px; }
  .room-cog { position:absolute; inset-inline-end:var(--room-cog-end); top:4px; }
  /* Nothing to switch in the whole list: the cog takes the end of the tile, after the mark. */
  .rooms:not(:has(.family-switch)) .room { --room-order:auto 36px 33px; --room-end-column:4; --room-cog-end:1px; }
  @container (min-width:440px) {
    .room-select { grid-template-rows:auto auto; min-height:72px; padding-block:8px; }
    .room-settings-line { grid-column-end:auto; }
    .order,.room-select > .family-switch,.room-protected { grid-row:1 / span 2; align-self:center; margin-top:0; }
    .room-cog { inset-block:0; margin-block:auto; }
  }
  @container (max-width:350px) {
    .room { --room-order:auto 44px 38px; --room-cog-end:46px; }
    .room-select { padding-inline-end:8px; }
    .room-select > .family-switch { --family-switch-width:38px; --family-switch-height:24px; margin-top:2px; }
    .rooms:not(:has(.family-switch)) .room { --room-order:auto 30px 37px; }
  }
  /* The disc fills with the colour of the glow under the room. */
  .room.unavailable .room-name,.room.unavailable .room-icon { color:var(--family-unavailable); }
  .room.selected,.room.active { background:var(--tile-face-active); }
  .room.selected .room-icon { background:var(--robot-accent); color:var(--text-primary-color,var(--primary-background-color)); }
  .room.active .room-icon { background:var(--family-active); color:var(--icon-on-fill); }
  .room.done .room-state,.room.done .room-protected { color:var(--family-success-text); }
  .room.water-short .room-state,.room.water-short .room-protected { color:var(--family-warning-text); }
  /* The disc carries the colour; a coloured word is too faint on the brighter face. */
  .room.selected :is(.room-state,.room-settings-line),.room.active :is(.room-state,.room-settings-line) { color:var(--family-muted-active); }
  .room.active .order { background:var(--family-active); color:var(--icon-on-fill); }
  .room.done .order { background:color-mix(in srgb,var(--family-success) 10%,transparent); color:var(--family-success-text); }

  /* Dialog pages: one row per setting, each with its disc; readings are plain text rows. */
  .device-body { display:grid; grid-auto-rows:max-content; align-content:start; gap:0; padding-bottom:8px; }
  .device-row { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:8px 0; border-bottom:1px solid var(--divider-color); border-radius:0; font-size:13px; min-height:44px; }
  .device-row:last-child { border-bottom:0; }
  .device-row.family-row { min-height:61px; }
  label.device-row > .family-control-row { flex:1; min-width:0; }
  .device-row.family-control-row,.device-row > .family-control-row { flex-wrap:nowrap; }
  .device-row .family-control-copy { flex-basis:0; }
  .device-row .family-control-end { flex:0 1 auto; flex-wrap:nowrap; min-width:0; max-width:62%; }
  .device-row .family-input { width:auto; max-width:100%; }
  .volume-row > .family-control-row { flex-wrap:wrap; row-gap:0; }
  .volume-row .family-control-end { flex:1 1 100%; max-width:none; padding-inline-start:48px; }
  .volume-row input { width:100%; min-height:44px; margin:0; accent-color:var(--robot-accent); }
  .device-row + .hint { margin-top:12px; }
  .family-async-state { padding-inline:4px; }
  .care-row strong { font-size:12px; text-align:right; color:var(--secondary-text-color); }
  .care-row .overdue { color:var(--family-warning-text); }
  .dock-cleanup { margin:12px 0; padding:12px; border-radius:var(--tile-border-radius); background:color-mix(in srgb,var(--primary-text-color) 5%,transparent); font-size:12px; line-height:1.4; }
  .dock-cleanup-heading { display:flex; align-items:center; gap:8px; }
  .dock-cleanup-heading > ha-icon { color:var(--robot-accent); }
  .dock-cleanup[data-cleanup-state="attention"] .dock-cleanup-heading > ha-icon { color:var(--family-warning); }
  .dock-cleanup[data-cleanup-state="completed"] .dock-cleanup-heading > ha-icon { color:var(--family-success); }
  .dock-cleanup-steps { display:grid; gap:9px; margin-top:12px; }
  .dock-cleanup-step { --family-row-disc-size:30px; --family-row-icon-size:18px; display:flex; align-items:center; gap:10px; min-width:0; }
  .dock-cleanup-step > span:not(.family-row-disc) { flex:1; min-width:0; }
  .dock-cleanup-step small { display:block; font-size:12px; color:var(--family-muted-active); margin-top:2px; }
  .dock-cleanup-heading > ha-icon,.dock-cleanup .family-action ha-icon { width:18px; height:18px; --mdc-icon-size:18px; flex-basis:18px; }
  .dock-cleanup .hint { margin:12px 0 0; color:var(--family-muted-active); }
  .dock-cleanup .family-action { width:100%; margin-top:12px; }
  .map-view { margin:0; }
  .map-view img { display:block; width:100%; height:auto; border-radius:var(--tile-border-radius); }
  .map-view figcaption { font-size:12px; color:var(--secondary-text-color); margin-top:10px; }
  .setting-rows { margin-bottom:12px; }
  .room-settings-content .family-notice { margin-bottom:12px; }
  .room-settings-content .hint { margin:0 0 12px; }
  .defaults-actions { display:flex; flex-wrap:wrap; align-items:center; gap:4px 8px; padding-bottom:8px; }
  .defaults-actions ha-icon { width:18px; height:18px; --mdc-icon-size:18px; flex:0 0 18px; }
  .zone-report { margin:4px 0 14px; padding-bottom:0; }
  .zone-report > :not(summary) { margin-inline:12px; }
  .zone-report > :last-child:not(summary) { padding-bottom:12px; }
  .zone-groups { list-style:none; margin-block:4px 0; padding:0; display:grid; gap:6px; }
  .zone-groups li { display:flex; gap:10px; align-items:baseline; justify-content:space-between; font-size:12px; }
  .zone-area { font-weight:500; }
  .zone-rooms { color:var(--secondary-text-color); text-align:right; }
  .zone-note { margin-block:10px 0; font-size:12px; line-height:1.5; color:var(--secondary-text-color); }

  .sequence-activity { min-width:0; }
  .activity-body { padding:0 12px 12px; }
  .activity-run-select { display:block; margin-top:4px; }
  .activity-run-select select { width:100%; min-height:44px; min-width:0; padding:8px 10px; border-radius:12px; border:1px solid var(--divider-color); font:inherit; font-size:16px; background:var(--robot-surface); color:inherit; }
  .activity-run-select select:focus-visible { outline:3px solid var(--robot-accent); outline-offset:2px; }
  .activity-meta { display:flex; flex-wrap:wrap; justify-content:space-between; gap:4px 12px; padding:4px 0 12px; font-size:12px; color:var(--robot-muted); font-variant-numeric:tabular-nums; }
  .activity-run-select + .activity-meta { padding-top:12px; }
  .activity-rooms { display:grid; gap:14px; list-style:none; margin:0; padding:0; }
  .activity-room { min-width:0; }
  .activity-room-heading { display:flex; align-items:center; gap:7px; margin-bottom:7px; font-size:12px; }
  .activity-room-heading strong { min-width:0; overflow-wrap:anywhere; font-weight:600; }
  .activity-room-heading ha-icon { width:16px; height:16px; --mdc-icon-size:16px; flex-basis:16px; color:var(--robot-muted); }
  .activity-room-heading .activity-room-done { color:var(--family-success-text); }
  .activity-order { display:grid; place-items:center; width:20px; height:20px; border-radius:50%; flex:0 0 20px; background:color-mix(in srgb,var(--robot-accent) 10%,transparent); color:var(--family-muted-active); font-size:11px; font-weight:600; }
  .activity-stages { display:flex; flex-wrap:wrap; gap:6px; }
  .activity-stage { gap:6px; padding:7px 9px; max-width:100%; min-width:0; }
  .activity-stage ha-icon { width:15px; height:15px; --mdc-icon-size:15px; flex:0 0 15px; }
  .activity-stage-text { display:grid; gap:2px; min-width:0; overflow-wrap:anywhere; }
  .activity-stage time,.activity-time-unknown { font-size:11px; color:var(--family-muted-active); font-variant-numeric:tabular-nums; }
  .activity-water { font-size:11px; font-weight:600; }
  .activity-water time { color:inherit; font-weight:400; }
  .activity-interruptions { margin-top:12px; font-size:12px; color:var(--robot-muted); }
  .activity-interruptions + .activity-rooms { margin-top:14px; }
  .activity-interruptions > summary { display:flex; align-items:center; gap:7px; min-height:44px; }
  .activity-interruptions ha-icon { width:16px; height:16px; --mdc-icon-size:16px; flex-basis:16px; }
  .activity-interruptions > summary > ha-icon:last-child { margin-left:auto; transition:transform .15s; }
  .activity-interruptions[open] > summary > ha-icon:last-child { transform:rotate(180deg); }
  .activity-interruptions ol { list-style:none; margin:0; padding:0; display:grid; gap:10px; }
  .activity-interruptions li { display:grid; gap:4px; line-height:1.5; overflow-wrap:anywhere; }
  .activity-note { margin-top:12px; font-size:12px; color:var(--robot-muted); line-height:1.45; }
  @media (prefers-reduced-motion:reduce) { *, .glow-under { animation:none!important; transition:none!important; } }
`;
