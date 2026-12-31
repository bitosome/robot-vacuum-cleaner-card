import {html,nothing} from 'lit';
import {formatHassDateTime,pendingIndicator,rowCopy,rowDisc,type FormatHass} from './shared/card-primitives';
import {DOCK_ACTIONS,cleanupActions,cleanupComplete,cleanupLabel,cleanupSkipped,type DockCleanup} from './dock-cleanup';

/** The checkpoint of the care the dock owes: a tile of the Dock page, or `inset`: a part of the activity's tile, with its face and edges. */
export function renderDockCleanup(cleanup:DockCleanup,options:{hass?:FormatHass;inset?:boolean;retry?():void;disabled?:boolean;pending?:boolean;skip?():void;skipDisabled?:boolean;skipping?:boolean}={}) {
  const format=(value:number)=>formatHassDateTime(options.hass,value*1000,{year:false});
  const skipped=cleanupSkipped(cleanup),actions=cleanupActions(cleanup);
  // The step that waits for the owner is the first one the dock has not confirmed.
  const stuck=cleanup.state==='attention'?actions.find(key=>cleanup.actions[key]?.state!=='completed'):undefined;
  return html`<section class=${options.inset?'family-group dock-cleanup':'family-surface family-group dock-cleanup'} aria-label="Dock care" data-cleanup-state=${cleanup.state}>
    <h3>${cleanupLabel(cleanup)}</h3>
    ${actions.map(key=>{
      const step=cleanup.actions[key],copy=DOCK_ACTIONS[key],done=step?.state==='completed',busy=['running','commanded'].includes(step?.state??'')&&!skipped;
      return html`<div class="family-control-row" data-cleanup-action=${key}>${rowDisc({icon:copy.icon,tone:done?'success':key===stuck?'warning':'neutral',on:busy&&key!==stuck,activeTone:'active'})}${rowCopy(done?copy.done:copy.label,
        done&&step.completed_at?html`<time datetime=${new Date(step.completed_at*1000).toISOString()}>${format(step.completed_at)}</time>`:done?'Confirmed':skipped?'Skipped':step?.state==='running'?'In progress':step?.state==='commanded'?'Waiting for confirmation':'Not yet confirmed')}</div>`;
    })}
    ${cleanup.reason&&!cleanupComplete(cleanup)?html`<p class="family-hint" role="status">${cleanup.reason}</p>`:nothing}
    ${options.retry&&cleanup.armed&&cleanup.state==='attention'?html`<button class="family-action primary" data-action="resume-dock-cleanup" aria-busy=${options.pending?'true':'false'} ?disabled=${options.disabled||!cleanup.retry_allowed} @click=${options.retry}>${options.pending?pendingIndicator():html`<ha-icon icon="mdi:restart" aria-hidden="true"></ha-icon>`}${options.pending?'Resuming…':'Resume dock care'}</button>`:nothing}
    ${options.skip&&!cleanupComplete(cleanup)&&!skipped?html`<button class="family-action quiet" data-action="skip-dock-cleanup" aria-busy=${options.skipping?'true':'false'} ?disabled=${options.skipDisabled} @click=${options.skip}>${options.skipping?pendingIndicator():html`<ha-icon icon="mdi:debug-step-over" aria-hidden="true"></ha-icon>`}${options.skipping?'Skipping…':'Skip dock care'}</button><p class="family-hint">Skipping releases the robot for new cleaning. It does not stop the dock or mark the bin and mops as clean.</p>`:nothing}
  </section>`;
}
