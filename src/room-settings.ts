/** Room settings controls used inside the shared modal. Changes update plan preferences or a pending queue draft; they never start cleaning. */
import {html,nothing,type TemplateResult} from 'lit';
import {live} from 'lit/directives/live.js';
import {controlRow} from './shared/card-primitives';
import {MODE_LABELS,optionLabel,modeRoutes,modeSuction,restrictedMaxPlus,type ManualCapabilities,type ManualSetup} from './manual-setup';
export function settingsSummary(setup:ManualSetup): string {
  return [MODE_LABELS[setup.mode], setup.mode!=='mop'&&setup.suction?`Suction ${optionLabel(setup.suction)}`:'',
    setup.mode!=='vacuum'&&setup.water?`Water flow ${optionLabel(setup.water)}`:'',
    setup.route?`Route ${optionLabel(setup.route)}`:'',`×${setup.repeat}`].filter(Boolean).join(' · ');
}
/** The same values in one line of a room's tile. They wrap between two values. */
export function renderSettingsLine(setup:ManualSetup) {
  const values=[MODE_LABELS[setup.mode]??setup.mode,setup.mode!=='mop'&&setup.suction?optionLabel(setup.suction):'',
    setup.mode!=='vacuum'&&setup.water?optionLabel(setup.water):'',setup.route?optionLabel(setup.route):'',`×${setup.repeat}`].filter(Boolean);
  return values.map((value,index)=>html`<span>${value}${index<values.length-1?'\u00a0·':''}</span> `);
}
/** One icon per setting, whatever its value: a mopping mode and the water flow would show the same drop. */
const SETTING_ICONS:Record<keyof ManualSetup,string> = {mode:'mdi:robot-vacuum',suction:'mdi:fan',water:'mdi:water-outline',route:'mdi:map-marker-path',repeat:'mdi:repeat'};
/** `actions` act on the settings above them, so they stand in the same tile. */
export function renderRoomSettings(model:{id:string;name:string;setup:ManualSetup;caps:ManualCapabilities;disabled:boolean;change(patch:Partial<ManualSetup>):void;actions?:TemplateResult|typeof nothing}) {
  const {setup,caps}=model;
  const choice=(key:keyof ManualSetup,label:string,values:Array<string|number>)=>{
    if(!values.length)return nothing;
    const id=`room-setting-${key}`;
    return controlRow({label,icon:SETTING_ICONS[key],for:id,control:html`<select class="family-input" id=${id} aria-label=${`${label} for ${model.name}`} data-room-setting=${key} data-room-id=${model.id} .value=${live(String(setup[key]??''))} ?disabled=${model.disabled} @change=${(event:Event)=>model.change({[key]:key==='repeat'?Number((event.target as HTMLSelectElement).value):(event.target as HTMLSelectElement).value})}>${setup[key]!==undefined&&!values.includes(setup[key]!)?html`<option .value=${String(setup[key])} selected disabled>${optionLabel(String(setup[key]))} · unavailable in this mode</option>`:nothing}${values.map(value=>html`<option .value=${String(value)} .selected=${live(setup[key]===value)}>${key==='mode'?MODE_LABELS[value as ManualSetup['mode']]:key==='repeat'?`×${value}`:optionLabel(String(value))}</option>`)}</select>`});
  };
  return html`<section class="family-surface family-group setting-rows">${choice('mode','Mode',caps.modes.map(mode=>mode.value))}${setup.mode!=='mop'?choice('suction','Suction',modeSuction(caps,setup.mode)):nothing}${restrictedMaxPlus(setup)?html`<p class="family-hint" role="status">Max+ is available only in Vacuum mode. Choose another suction level or switch to Vacuum.</p>`:nothing}${setup.mode!=='vacuum'?choice('water','Water flow',caps.water):nothing}${choice('route','Route',modeRoutes(caps,setup.mode))}${choice('repeat','Passes',caps.repeats)}${model.actions??nothing}</section>`;
}
