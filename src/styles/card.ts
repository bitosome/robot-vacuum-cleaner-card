import { css } from 'lit';
/**
 * Only what this card adds: tiles, rows, groups, facts, discs, switches, fields and the header come
 * from @bitosome/ha-card-ui, and these rules follow it in the cascade.
 */
export const cardStyles = css`
  :host { --robot-accent: var(--primary-color); --robot-surface: var(--ha-card-background, var(--card-background-color)); color: var(--primary-text-color); }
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
  p { margin:0; }
  .family-notice { overflow-wrap:anywhere; }
  .battery { display:flex; align-items:center; gap:3px; color:var(--secondary-text-color); font-size:12px; font-weight:600; font-variant-numeric:tabular-nums; white-space:nowrap; }

  /* The job: its state, what is selected, how far it is, and the one thing to do next. */
  .hero { padding:12px; }
  h2 { font-size:clamp(20px,5cqw,22px); line-height:1.2; font-weight:600; margin:0 0 4px; overflow-wrap:anywhere; }
  .subline { color:var(--secondary-text-color); font-size:13px; line-height:1.5; overflow-wrap:anywhere; }
  .metric-caption { font-size:12px; line-height:1.4; color:var(--secondary-text-color); }
  .pass-readings { display:grid; gap:6px; margin-top:12px; }
  .progress-summary { display:flex; align-items:baseline; justify-content:space-between; gap:12px; margin-top:14px; font-size:12px; color:var(--secondary-text-color); }
  .progress-summary strong { color:var(--primary-text-color); font-weight:600; font-variant-numeric:tabular-nums; white-space:nowrap; }
  /* The bar is the shared levelMeter(); the card only places it and keeps the active colour. */
  .robot-progress { margin-top:14px; --family-level-color:var(--family-active); }
  .progress-summary + .robot-progress { margin-top:8px; }
  .robot-progress + .metric-caption { display:block; margin-top:6px; }
  .hero .family-hint { padding-inline:0; }
  .hero > .family-hint { margin-top:10px; }
  /* A fainter face inside a tile, as for its small readings; muted text on it is a little stronger. */
  .recovery-note,.dock-cleanup.inset { --secondary-text-color:var(--family-muted-active); border-radius:calc(var(--tile-border-radius) - 4px); background:color-mix(in srgb,var(--primary-text-color) 4%,transparent); }
  .recovery-note { margin-top:14px; font-size:12px; line-height:1.5; overflow-wrap:anywhere; }
  .recovery-heading { display:flex; flex-wrap:wrap; justify-content:space-between; gap:4px 12px; }
  .recovery-heading span { color:var(--secondary-text-color); }
  /* A wide action has a row of its own; the others share the next one. */
  .actions { display:flex; flex-wrap:wrap; gap:8px; }
  .actions:not(:has(button)) { display:none; }
  .actions > .family-action { flex:1 1 calc(50% - 4px); }
  .actions > .family-action:is(.primary,.wide) { flex-basis:100%; }
  .actions > .quiet { flex-basis:auto; padding-inline:8px; }
  .hero > .actions { margin-top:14px; }
  /* Too narrow for both names in one line: they still share the row. */
  @media (max-width:350px) { .dialog-page .actions > .quiet { flex-basis:calc(50% - 4px); } }

  /* The library's disclosure on a native <details>, whose content find-in-page can open. */
  summary { list-style:none; }
  summary::-webkit-details-marker { display:none; }
  details[open] > summary > .family-row-next { rotate:180deg; }
  .family-disclosure-content .family-hint { padding-inline:0; }

  .plan-section { display:grid; gap:var(--tile-gap); min-width:0; }
  .room-defaults .family-control-copy { flex-basis:auto; }
  .room-defaults .family-row-trailing { color:var(--secondary-text-color); }

  .room-section { min-width:0; }
  .section-heading { display:flex; flex-wrap:wrap; align-items:center; min-height:44px; margin-bottom:4px; gap:0 8px; padding-inline:4px; }
  .section-heading h3 { font-size:14px; line-height:20px; font-weight:600; margin:0; }
  .section-heading .family-action { margin-inline-start:auto; padding-inline:8px; }
  .room-section > .family-async-state { padding-inline:4px; }
  .plan-label { color:var(--secondary-text-color); font-size:12px; line-height:20px; padding-top:1px; }
  .plan-recovery { margin-bottom:var(--tile-gap); }
  .queue-edit-status { display:grid; justify-items:start; gap:8px; }
  .room-section > .queue-edit-status { margin-bottom:12px; }
  .queue-edit-status > .family-notice { justify-self:stretch; }
  .queue-edit-footer { display:flex; flex-wrap:wrap; align-items:center; gap:8px 12px; padding:12px 4px 0; }
  .queue-edit-footer > span { flex:1 1 130px; font-size:12px; color:var(--secondary-text-color); }
  .queue-edit-footer .family-action { flex:0 1 auto; }
  ha-sortable { display:block; }
  .rooms { display:grid; grid-template-columns:minmax(0,1fr); gap:var(--tile-gap); }
  /* HA's drag ghost and settling transforms create temporary room stacking
     contexts. Pause only the decorative underglows until those contexts clear. */
  .rooms:has(> .sortable-chosen, > .sortable-ghost, > .sortable-drag, > .room-item[style*="transform"]) > .room-item > .glow-under { visibility:hidden; }

  /* A room: handle, disc, name over its state and settings, then number, cog and switch. The last
     three stand in the middle of the tile, however many lines the text takes. */
  .room { --room-end:88px; --room-cog-end:56px; display:flex; min-width:0; transition:background .16s; }
  .room-drag { display:grid; place-items:center; flex:0 0 44px; width:44px; padding:0; border:0; border-radius:inherit; background:transparent; color:var(--secondary-text-color); cursor:grab; touch-action:none; user-select:none; -webkit-user-select:none; }
  .room-drag:active { cursor:grabbing; }
  .room-drag:focus-visible,.room-select:focus-visible { outline-offset:-3px; }
  .room-drag:disabled { opacity:.3; cursor:default; }
  .room-select { display:grid; grid-template-columns:auto minmax(0,1fr) auto var(--room-end); align-items:center; flex:1; min-width:0; min-height:72px; padding:8px 12px; border:0; border-radius:inherit; background:transparent; text-align:start; }
  .room-select:disabled { opacity:1; }
  .room-drag + .room-select { padding-inline-start:0; }
  /* Rooms that are done or under way have no handle: their discs stay in line with the others. */
  .rooms:has(.room-drag) .room-select:first-child { padding-inline-start:44px; }
  .room-title { display:grid; gap:1px; min-width:0; padding-inline:12px 6px; }
  .room-name { font-size:14px; font-weight:600; line-height:1.25; overflow-wrap:anywhere; }
  .room-state { font-size:12px; line-height:1.35; color:var(--secondary-text-color); }
  .room-settings-line { text-wrap:balance; font-size:12px; line-height:1.4; color:var(--secondary-text-color); }
  .room-settings-line > span { white-space:nowrap; }
  .order,.activity-order { width:26px; height:26px; border-radius:50%; display:grid; place-items:center; font-size:12px; font-weight:700; }
  .order { grid-column:3; background:var(--robot-accent); color:var(--text-primary-color,var(--primary-background-color)); }
  .room-select > .family-switch { grid-column:4; justify-self:end; }
  .room-cog { position:absolute; inset-inline-end:var(--room-cog-end); inset-block:0; margin-block:auto; }
  /* Nothing to switch in the whole list: the cog takes the end of the tile. */
  .rooms:not(:has(.family-switch)) .room { --room-end:33px; --room-cog-end:1px; }
  @container (max-width:350px) {
    .room { --room-end:82px; --room-cog-end:46px; }
    .room-select { padding-inline-end:8px; }
    .room-title { padding-inline:8px 4px; }
    .room-settings-line > span { white-space:normal; }
    .room-select > .family-switch { --family-switch-width:38px; --family-switch-height:24px; }
    .rooms:not(:has(.family-switch)) .room { --room-end:37px; }
  }
  .room.unavailable :is(.room-name,.family-row-disc) { color:var(--family-unavailable); }
  /* The disc and the number take the colour of the glow under the room. The disc carries it alone:
     a coloured word is too faint on the brighter face. */
  .room.selected:not(.active) .family-row-disc { background:var(--robot-accent); color:var(--text-primary-color,var(--primary-background-color)); }
  .room.active .order { background:var(--family-active); color:var(--icon-on-fill); }
  .room.done .order { background:color-mix(in srgb,var(--family-success) 10%,transparent); color:var(--family-success-text); }
  .room.done .room-state { color:var(--family-success-text); }
  .room.water-short .room-state { color:var(--family-warning-text); }

  /* A page of the dialog: a column of groups, each with its note under it. */
  .dialog-page { display:grid; grid-template-columns:minmax(0,1fr); gap:var(--tile-gap); }
  /* Short names, and one wide field: it stays beside its name on a phone. */
  .setting-rows .family-control-label { flex-basis:100px; }
  .dock-cleanup > .family-control-row { flex-wrap:nowrap; }
  .map-view { display:grid; gap:var(--tile-gap); margin:0; }
  .map-view img { display:block; width:100%; height:auto; border-radius:var(--tile-border-radius); }
  #recovery-description { font-size:14px; line-height:1.5; }

  .sequence-activity { min-width:0; }
  .sequence-activity > .family-disclosure-content { display:grid; grid-template-columns:minmax(0,1fr); gap:12px; }
  .activity-meta { display:flex; flex-wrap:wrap; justify-content:space-between; gap:4px 12px; font-size:12px; color:var(--secondary-text-color); font-variant-numeric:tabular-nums; }
  .activity-rooms { display:grid; gap:12px; list-style:none; margin:0; padding:0; }
  .activity-room { min-width:0; }
  .activity-room-heading { display:flex; align-items:center; gap:12px; font-size:14px; line-height:1.35; }
  .activity-room-heading strong { flex:1; min-width:0; overflow-wrap:anywhere; font-weight:600; }
  .activity-order { flex:none; background:var(--disc-rest); color:var(--family-muted-active); }
  /* What was done stands under the name of its room. */
  .activity-stages { display:flex; flex-wrap:wrap; gap:6px; margin-top:4px; padding-inline-start:48px; }
  .activity-stage { gap:6px; padding:6px 10px; max-width:100%; min-width:0; }
  .activity-stage ha-icon { width:16px; height:16px; --mdc-icon-size:16px; flex:0 0 16px; }
  .activity-stage-text { display:grid; gap:2px; min-width:0; overflow-wrap:anywhere; }
  .activity-stage time,.activity-time-unknown { font-size:11px; color:var(--family-muted-active); font-variant-numeric:tabular-nums; }
  .activity-water { font-size:11px; font-weight:600; }
  .activity-water time { color:inherit; font-weight:400; }
  .activity-list > ol { display:grid; gap:10px; list-style:none; margin:4px 0 0; padding:0 0 0 48px; font-size:12px; color:var(--secondary-text-color); }
  .activity-list li { display:grid; gap:2px; line-height:1.5; overflow-wrap:anywhere; }
  .recovery-details > p { padding-inline-start:48px; }
  @media (prefers-reduced-motion:reduce) { *, .glow-under { animation:none!important; transition:none!important; } }
`;
