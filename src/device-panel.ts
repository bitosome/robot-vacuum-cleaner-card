import {html, nothing} from 'lit';
import {live} from 'lit/directives/live.js';
import {asyncState,controlRow,factRow,formatHassDateTime,notice,pendingIndicator,rangeControl,stateChip,switchRow} from './shared/card-primitives';
import {available, humanize, numeric, type Hass} from './types';
import {DOCK_ACTIONS,type DockAction,type DockControls,type DockCleanup} from './dock-cleanup';
import {renderDockCleanup} from './dock-cleanup-view';
export type DevicePanel = 'dock'|'map'|'settings'|'care'|'status';
export const panelTitles = {dock:'Dock',map:'Home map',settings:'Robot settings',care:'Care & maintenance',status:'Robot details'};
const labels:Record<string,string> = {selected_map:'Current map',off_peak:'Off-peak charging',off_peak_start:'Off-peak begins',off_peak_end:'Off-peak ends',mop_attached:'Mops attached',water_box_attached:'Water box attached',clean_water_empty:'Clean-water tank empty',dirty_water_full:'Dirty-water tank full',drying_remaining:'Drying remaining',last_clean_begin:'Last clean started',last_clean_end:'Last clean ended',total_cleaning_time:'Lifetime cleaning time',total_cleaning_area:'Lifetime cleaned area',total_cleaning_count:'Completed cleans',dust_emptying:'Empty dustbin',mop_washing:'Wash mops',mop_drying:'Dry mops',child_lock:'Child lock',dnd:'Do not disturb',dnd_start:'Quiet hours begin',dnd_end:'Quiet hours end',volume:'Voice volume',empty_mode:'Dust emptying mode',main_brush_time_left:'Main brush',side_brush_time_left:'Side brush',filter_time_left:'Filter',sensor_time_left:'Sensors',strainer_time_left:'Dock strainer',cleaning_brush_time_left:'Dock cleaning brush'};
/** Every setting has its disc, so the rows of the page line up. Readings (Care, Details) are plain facts. */
const icons:Record<string,string> = {volume:'mdi:volume-high',dnd:'mdi:bell-sleep-outline',dnd_start:'mdi:clock-start',dnd_end:'mdi:clock-end',child_lock:'mdi:lock-outline',empty_mode:'mdi:delete-variant',selected_map:'mdi:map-outline',off_peak:'mdi:battery-clock-outline',off_peak_start:'mdi:clock-start',off_peak_end:'mdi:clock-end'};
export const PANEL_KEYS:Record<DevicePanel,string[]> = {dock:['dust_emptying','mop_washing','mop_drying'],map:[],settings:['volume','dnd','dnd_start','dnd_end','child_lock','empty_mode','selected_map','off_peak','off_peak_start','off_peak_end'],status:['mop_attached','water_box_attached','clean_water_empty','dirty_water_full','drying_remaining','last_clean_begin','last_clean_end','total_cleaning_time','total_cleaning_area','total_cleaning_count'],care:['main_brush_time_left','side_brush_time_left','filter_time_left','sensor_time_left','strainer_time_left','cleaning_brush_time_left']};
export function panelKeys(panel:DevicePanel, entities:Record<string,string>, hass:Hass,dockControls?:DockControls) {
  if(panel==='dock')return PANEL_KEYS.dock.filter(key=>dockControls?.[key as DockAction]?dockControls[key as DockAction]!.supported===true:!!entities[key]);
  return (panel==='map' ? Object.keys(entities).filter(key=>key.startsWith('map_')) : PANEL_KEYS[panel]).filter(key=>available(hass.states[entities[key]]) && (panel!=='care' || numeric(hass.states[entities[key]])!==undefined));
}
export function renderDevicePanel(model:{panel:DevicePanel;hass:Hass;entities:Record<string,string>;dockControls?:DockControls;cleanup?:DockCleanup;cleanupDisabled?:boolean;cleanupPending?:boolean;resumeCleanup?():void;skipCleanup?():void;skipDisabled?:boolean;skipping?:boolean;busy:boolean;sending?:string;motionBlocked?:boolean;motionReason?:string;robotDocked:boolean;waterEmpty:boolean;fault:boolean;error:string;pending:boolean;volumeDraft?:number;draftVolume?(value:number):void;send(key:string,value:string|number):void}) {
  const {panel,hass,entities}=model;
  const keys=panelKeys(panel,entities,hass,model.dockControls);
  const waiting='Waiting for the robot to confirm…';
  const rows=keys.map(key=>{
      const state=hass.states[entities[key]], value=state?.state??'unavailable', label=labels[key]??humanize(key), icon=icons[key]??'mdi:tune-variant';
      // The control that sent the command shows the wait itself; the others wait with it.
      const pending=model.sending===key;
      if(panel==='dock') {
        const action=key as DockAction,copy=DOCK_ACTIONS[action],control=model.dockControls?.[action];
        const supported=control?.supported??true,online=supported&&(control?.available??available(state));
        const on=(control?.state??value)==='on';
        const canControl=on?(control?.can_stop??true):(control?.can_start??(model.robotDocked&&!model.fault&&!(action==='mop_washing'&&model.waterEmpty)));
        // An explicitly supported stop can interrupt dock care without discarding
        // its checkpoint. Queue-owned work must not remove that control.
        const disabled=(on&&control?.can_stop===true?!!model.sending:model.busy||!!model.motionBlocked)||!online||!canControl;
        const suppliedReason=control?.reason??'';
        const careReason=model.cleanup?.armed&&['pending','returning','waiting','running','attention'].includes(model.cleanup.state);
        const sharedReason=careReason&&(!suppliedReason||['dock_cleanup','busy'].includes(control?.reason_code??'')||suppliedReason===model.cleanup?.reason||suppliedReason===model.motionReason||/^(required dock care is incomplete|wait for the active sequence|(finish|complete|wait for) (the )?(retained |required |active )?dock care\b)/i.test(suppliedReason));
        const reason=!online?'Unavailable':sharedReason?'Waiting for dock care':suppliedReason||(!canControl?(action==='mop_washing'&&model.waterEmpty?'Refill the clean-water tank':!model.robotDocked?'Available at the dock':'Waiting for the robot'):'');
        return controlRow({label:copy.label,icon:copy.icon,on,activeTone:'active',className:'dock-control',secondary:html`<span role="status">${on?copy.running:reason||'Idle'}</span>`,control:html`<button class="family-action" data-device=${key} aria-label=${on?copy.stop:copy.start} title=${disabled&&reason?reason:on?copy.stop:copy.start} aria-busy=${pending?'true':'false'} ?disabled=${disabled} @click=${()=>model.send(key,on?'off':'on')}>${pending?pendingIndicator():html`<ha-icon .icon=${on?'mdi:stop':'mdi:play'} aria-hidden="true"></ha-icon>`}${on?'Stop':'Start'}</button>`});
      }
      if(panel==='map') {
        const picture=state.attributes.entity_picture;
        // Only HA image proxy paths; never fetch arbitrary URLs from attributes.
        const src=typeof picture==='string' && /^\/api\/image_proxy\//.test(picture) ? hass.hassUrl?.(picture)??picture : '';
        return html`<figure class="map-view">${src ? html`<img src=${src} alt=${state.attributes.friendly_name??'Robot home map'} />`:asyncState({state:'empty',message:'The map image is not available yet.'})}<figcaption class="family-hint">${state.attributes.friendly_name??'Map'} · View only</figcaption></figure>`;
      }
      if(panel==='status') return entities[key].startsWith('binary_sensor.')||key.startsWith('last_clean_')
        ? factRow({label,value:key.startsWith('last_clean_')?formatHassDateTime(hass,value):value==='on'?'Yes':'No'})
        : factRow({label,value,unit:state.attributes.unit_of_measurement});
      if(panel==='care') {
        const hours=numeric(state)!;
        return factRow({label,value:hours<=0?stateChip({label:'Maintenance due',tone:'warning'}):`${Math.round(hours)} ${state.attributes.unit_of_measurement??'h'} left`});
      }
      if(entities[key].startsWith('switch.')) return switchRow({label,icon,checked:value==='on',disabled:model.busy&&!pending,pending,onChange:next=>model.send(key,next?'on':'off')});
      if(key==='volume') {
        // The thumb and the percentage follow the finger; one command goes out when it lifts.
        const volume=model.volumeDraft??numeric(state)??0;
        return rangeControl({label,icon,className:'volume-control',value:volume,valueText:`${volume}%`,min:Number(state.attributes.min??0),max:Number(state.attributes.max??100),step:Number(state.attributes.step??1),
          disabled:model.busy&&!pending,pending,onInput:next=>model.draftVolume?.(next),onChange:next=>model.send(key,next)});
      }
      const id=`robot-setting-${key}`;
      if(entities[key].startsWith('time.')) return controlRow({label,icon,for:id,control:html`<input class="family-input" id=${id} type="time" data-device=${key} .value=${live(value.slice(0,5))} ?disabled=${model.busy} @change=${(event:Event)=>model.send(key,(event.target as HTMLInputElement).value)}>`});
      const options=(state.attributes.options??[]).filter((v:string)=>!['unknown','unavailable'].includes(v));
      return options.length>1 ? controlRow({label,icon,for:id,control:html`<select class="family-input" id=${id} data-device=${key} .value=${live(value)} ?disabled=${model.busy || key==='selected_map'&&(!model.robotDocked||!!model.motionBlocked)} @change=${(event:Event)=>model.send(key,(event.target as HTMLSelectElement).value)}>${options.map((option:string)=>html`<option .value=${option} .selected=${live(option===value)}>${humanize(option)}</option>`)}</select>`}):nothing;
    });
  return html`<div class="dialog-page">
    ${model.error ? notice({message:model.error,tone:'error'}):nothing}
    ${panel==='dock' ? model.pending&&!model.sending ? notice({message:waiting}) : html`<span class="family-visually-hidden" role="status">${model.sending?waiting:''}</span>`:nothing}
    ${panel==='dock'&&model.cleanup?renderDockCleanup(model.cleanup,{hass,retry:model.resumeCleanup,disabled:model.cleanupDisabled,pending:model.cleanupPending,skip:model.skipCleanup,skipDisabled:model.skipDisabled,skipping:model.skipping}):nothing}
    ${(panel==='dock' || panel==='settings' && keys.includes('selected_map')) && model.motionBlocked && !(panel==='dock'&&model.cleanup?.reason&&model.cleanup.reason===model.motionReason) ? notice({message:model.motionReason || 'Waiting for the robot to be ready for this action.'}):nothing}
    ${panel==='dock' && model.waterEmpty ? notice({tone:'warning',icon:'mdi:water-alert-outline',message:'Refill and reseat the clean-water tank to wash mops. Dust emptying and drying do not need water.'}):nothing}
    ${panel==='dock' && !model.robotDocked ? notice({message:'Dock actions can start when the robot is docked and its cleaning job has finished.'}):nothing}
    ${!keys.length ? html`<section class="family-surface family-group">${asyncState({state:'empty',message:'No available controls in this section.'})}</section>`
      : panel==='map' ? rows
      : html`<section class="family-surface family-group">${panel==='care'||panel==='status'?html`<div class="family-facts">${rows}</div>`:rows}</section>`}
    ${panel==='settings'&&keys.length ? html`<p class="family-hint" role="status">${model.pending?waiting:'Changes apply to the robot immediately.'}</p>`:nothing}
    ${panel==='care' ? html`<p class="family-hint">Usage-based reminders from the robot. Service the parts before resetting their counters in the Roborock app.</p>`:nothing}
    </div>`;
}
