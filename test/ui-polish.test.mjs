import {openSettings,closeSettings} from './settings-navigation.mjs';
import assert from 'node:assert/strict';
import { after, afterEach, test } from 'node:test';
import { Window } from 'happy-dom';

// Public synthetic fixtures only. Exercise the shipped card without robot traffic.
const browser = new Window({url: 'http://robot-ui-polish.test/'});
for (const key of ['window', 'document', 'HTMLElement', 'Element', 'ShadowRoot', 'Document', 'CSSStyleSheet', 'customElements', 'Event', 'CustomEvent', 'MutationObserver', 'Node', 'HTMLInputElement', 'HTMLSelectElement', 'KeyboardEvent']) {
  Object.defineProperty(globalThis, key, {configurable: true, value: key === 'window' ? browser : browser[key]});
}
await import('../dist/robot-vacuum-cleaner-card.js');
const entity = (state, attributes = {}) => ({state, attributes});
const defaults = {mode: 'vacuum_mop', suction: 'balanced', water: 'medium', route: 'standard', repeat: 1};
const upstairs = {mode: 'mop', water: 'high', route: 'deep', repeat: 2};
const savedPlan = () => ({source: 'rooms', revision: 4, map_id: 0, presets: [], setup: {}, rooms: [
  {id: '0_5', mode: 'vacuum', suction: 'max_plus', repeat: 2},
  {id: '0_12', mode: 'mop', water: 'high', route: 'deep', repeat: 1},
]});
function capabilities() {
  return {supported: true, current_map: 0, rooms_complete: true,
    robot_maps: [{flag: 0, name: 'Ground floor'}, {flag: 1, name: 'Upstairs'}],
    robot_rooms: [{id: '0_5', name: 'Hall'}, {id: '0_12', name: 'Kitchen'}, {id: '0_13', name: 'Dining room'}, {id: '1_7', name: 'Bedroom'}],
    modes: ['vacuum', 'mop', 'vacuum_mop', 'vacuum_then_mop'].map(value => ({value, label: value})),
    suction: ['quiet', 'balanced', 'turbo', 'max', 'max_plus'], water: ['low', 'medium', 'high', 'custom_water_flow'],
    routes: ['standard', 'deep', 'deep_plus'], routes_by_mode: {vacuum: [], vacuum_mop: ['standard'], mop: ['standard', 'deep', 'deep_plus'], vacuum_then_mop: ['standard', 'deep', 'deep_plus']},
    repeats: [1, 2], room_targets: [], defaults: {...defaults}, saved_preset: savedPlan(),
    preferences: {revision: 2, defaults: {...defaults}, rooms: {'0_5': {mode: 'vacuum', suction: 'quiet', repeat: 1}, '1_7': {...upstairs}}}};
}
async function settle(card) { for (let i = 0; i < 12; i++) { await card.updateComplete; await Promise.resolve(); } }
const root = card => card.shadowRoot;
const action = (card, name) => root(card).querySelector(`[data-action="${name}"]`);
/** The values in the settings line of a room's tile. */
const values = (card, id) => [...root(card).querySelectorAll(`[data-room-editor="${id}"] > span`)];
async function fixture(options = {}) {
  let caps = structuredClone(options.capabilities ?? capabilities());
  const calls = [], card = document.createElement('robot-vacuum-cleaner-card');
  card.setConfig({type: 'custom:robot-vacuum-cleaner-card', entity: 'vacuum.rover', queue_entity: 'sensor.robot_cleaner_queue',
    cleaning_entity: 'binary_sensor.rover_cleaning', status_entity: 'sensor.rover_status'});
  card.hass = {states: {
    'vacuum.rover': entity('docked', {supported_features: 8192 | 4 | 8 | 16, battery_level: 82}),
    'sensor.robot_cleaner_queue': entity('idle', {vacuum: 'vacuum.rover', control_version: 6, current_index: 0, completed: 0}),
    'binary_sensor.rover_cleaning': entity('off'), 'sensor.rover_status': entity('charging'),
  }, services: {robot_cleaner_queue: {get_capabilities: {}, control: {}, save_preferences: {}, save_preset: {}}},
  async callWS() { return {response: structuredClone(caps)}; },
  async callService(domain, service, data) {
    calls.push({domain, service, data: structuredClone(data)});
    if (options.failSave) throw new Error('Storage unavailable');
    if (service === 'save_preferences') caps.preferences = {revision: caps.preferences.revision + 1,
      defaults: structuredClone(data.defaults), rooms: {'1_7': {...upstairs}, ...structuredClone(data.rooms)}};
    if (service === 'save_preset') caps.saved_preset = {source: data.source, revision: caps.saved_preset.revision + 1,
      map_id: 0, presets: [], rooms: structuredClone(data.rooms), setup: structuredClone(data.setup)};
  }};
  document.body.append(card); await settle(card);
  return {card, calls};
}
async function click(card, control) { assert.ok(control); assert.equal(control.disabled, false); if(control.closest&&!control.closest('dialog'))await closeSettings(card); control.click(); await settle(card); }
async function edit(card, id, key, value) {
  await openSettings(card,id);
  const control = root(card).querySelector(`[data-room-id="${id}"][data-room-setting="${key}"]`);
  assert.ok(control); assert.equal(control.disabled, false); control.value = String(value);
  control.dispatchEvent(new Event('change', {bubbles: true})); await settle(card);
}
afterEach(() => { for (const card of [...document.body.children]) card.remove(); });
after(async () => { await browser.happyDOM.abort(); browser.close(); });

test('Apply defaults replaces current-floor room and saved-plan overlays without selecting or starting anything', async () => {
  const {card, calls} = await fixture();
  const stored = structuredClone(card.savedPreset), selection = [...card.manualSelected];
  await edit(card, 'defaults', 'suction', 'turbo');
  await openSettings(card);
  await click(card, action(card, 'apply-defaults'));
  assert.deepEqual(card.manualSelected, selection);
  for (const id of ['0_5', '0_12', '0_13']) {
    assert.equal(card.roomSetups[id], undefined);
    assert.equal(card.planSetups[id], undefined);
    assert.deepEqual(card.setupFor(id), {...defaults, suction: 'turbo'});
  }
  assert.deepEqual(card.roomSetups['1_7'], upstairs);
  assert.deepEqual(card.savedPreset, stored);
  assert.equal(card.preferencesDirty, true);
  assert.equal(action(card, 'save-preset').disabled, false);
  assert.deepEqual(calls, []);
});

test('Save room settings after Apply defaults leaves the wall-switch plan unchanged until Save plan', async () => {
  const {card, calls} = await fixture();
  await openSettings(card);
  await click(card, action(card, 'apply-defaults'));
  await click(card, action(card, 'save-preferences'));
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0], {domain: 'robot_cleaner_queue', service: 'save_preferences', data: {
    vacuum: 'vacuum.rover', revision: 2, map_id: 0, defaults, rooms: {},
  }});
  assert.deepEqual(card.savedPreset, savedPlan());
  assert.equal(card.preferencesDirty, false);
  assert.equal(action(card, 'save-preset').disabled, false);
  assert.deepEqual(card.startPlan().map(room => room.setup), [defaults, defaults]);
  await click(card, action(card, 'save-preset'));
  assert.equal(calls.length, 2);
  assert.equal(calls[1].service, 'save_preset');
  assert.deepEqual(calls[1].data.rooms, [{id: '0_5', ...defaults}, {id: '0_12', ...defaults}]);
  assert.equal(action(card, 'save-preset').disabled, true);
  assert.ok(!calls.some(call => call.service === 'control'));
});

test('a failed preference save retains the applied draft and the old saved plan', async () => {
  const {card, calls} = await fixture({failSave: true});
  await openSettings(card);
  await click(card, action(card, 'apply-defaults'));
  await click(card, action(card, 'save-preferences'));
  assert.equal(card.preferencesDirty, true);
  assert.deepEqual(card.setupFor('0_5'), defaults);
  assert.deepEqual(card.savedPreset, savedPlan());
  assert.match(root(card).textContent, /Storage unavailable/);
  assert.deepEqual(calls.map(call => call.service), ['save_preferences']);
});

for (const reason of ['queue', 'robot', 'request']) test(`Apply defaults cannot change a draft while ${reason} is busy`, async () => {
  const {card, calls} = await fixture();
  if (reason === 'queue') card.hass = {...card.hass, states: {...card.hass.states,
    'sensor.robot_cleaner_queue': entity('running', {vacuum: 'vacuum.rover', control_version: 6, mode: 'manual', targets: ['0_5'],
      stages: [{target: '0_5', mode: 'vacuum', room_index: 0, repeat_index: 0}], current_index: 0, completed: 0})}};
  if (reason === 'robot') card.hass = {...card.hass, states: {...card.hass.states,
    'vacuum.rover': entity('cleaning', {supported_features: 8192 | 4 | 8 | 16})}};
  if (reason === 'request') { await openSettings(card); card.savingPreferences = true; }
  await settle(card);
  const before = structuredClone({rooms: card.roomSetups, overlays: card.planSetups, defaults: card.setup});
  if(reason==='request') assert.equal(action(card, 'apply-defaults').disabled, true);
  else assert.equal(root(card).querySelector('.plan-section'),null);
  card.applyDefaultsToRooms(); await settle(card);
  assert.deepEqual({rooms: card.roomSetups, overlays: card.planSetups, defaults: card.setup}, before);
  assert.deepEqual(calls, []);
});

test('a room says its mode-relevant settings in one line of text and preserves the Max+ distinction', async () => {
  const {card} = await fixture();
  const line = id => values(card, id).map(value => value.textContent).join(' ');
  assert.ok(values(card, '0_5').length >= 3); assert.ok(values(card, '0_12').length >= 4);
  assert.match(line('0_5'), /Vacuum.*Max\+.*×2/);
  assert.doesNotMatch(line('0_5'), /Water|Route|Medium|Standard/);
  assert.match(line('0_12'), /Mop.*High.*Deep.*×1/);
  assert.doesNotMatch(line('0_12'), /Suction|Balanced|Max/);
  await edit(card, '0_5', 'suction', 'max');
  assert.match(line('0_5'), /Max/);
  assert.doesNotMatch(line('0_5'), /Max\+/);
  // The line has no icons; the rows that change these values do, each in its disc before the name.
  assert.equal(root(card).querySelector('[data-room-editor] ha-icon'), null);
  const rows = [...root(card).querySelectorAll('dialog[open] .setting-rows .family-control-row')];
  assert.ok(rows.length >= 3);
  for (const row of rows) assert.ok(row.firstElementChild.querySelector(':scope > .family-row-disc:first-child ha-icon').icon);
});

test('the header stands on the card, the tools share one grid of tiles, and rows start with their disc', async () => {
  const device_entities = {dust_emptying:'switch.rover_empty',map_0:'image.rover_map',dnd:'switch.rover_dnd',main_brush_time_left:'sensor.rover_brush',total_cleaning_count:'sensor.rover_cleans'};
  const {card} = await fixture({capabilities: {...capabilities(), device_entities}});
  card.hass = {...card.hass, services: {robot_cleaner_queue: {...card.hass.services.robot_cleaner_queue, device_control: {}}}, states: {...card.hass.states, 'switch.rover_empty': entity('off'), 'image.rover_map': entity('2026-01-01T00:00:00Z', {entity_picture: '/map'}),
    'switch.rover_dnd': entity('off'), 'sensor.rover_brush': entity('180'), 'sensor.rover_cleans': entity('214'),
    'vacuum.rover': entity('docked', {supported_features: 8192 | 4 | 8 | 16 | 512})}};
  await settle(card);
  const sections = [...root(card).querySelector('.root').children];
  assert.ok(sections[0].matches('header.family-header'), 'The header is the first thing on the card');
  assert.equal(root(card).querySelector('.hero .family-header, .hero .family-brand, .hero .battery'), null);
  assert.ok(sections[1].querySelector(':scope > .hero h2'), 'The hero follows, with the state as its heading');
  assert.equal(root(card).querySelector('.hero [data-nav], .hero [data-action="locate"]'), null, 'The tools left the hero');

  const grids = root(card).querySelectorAll('.family-tile-grid');
  assert.equal(grids.length, 1);
  const tools = [...grids[0].querySelectorAll('button')];
  assert.equal(tools.length, grids[0].children.length);
  assert.deepEqual(tools.map(tool => tool.dataset.nav ?? tool.dataset.action), ['locate','dock','map','settings','care','status']);
  for (const tool of tools) {
    const [disc, text] = tool.querySelector('.family-device-layout').children;
    assert.ok(disc.matches('.family-device-disc') && text.matches('.family-device-text'), 'A tool is a disc with its name beside it');
    assert.ok(text.textContent.trim());
  }

  const defaults = root(card).querySelector('.room-defaults');
  assert.ok(defaults.firstElementChild.matches('.family-row-disc'));
  assert.match(defaults.querySelector('.family-row-trailing').textContent, /\w/, 'The row ends with the current default');
});

test('a room is one compact tile whose controls stay separate buttons', async () => {
  const {card} = await fixture();
  for (const tile of root(card).querySelectorAll('[data-room-item]')) {
    const id = tile.dataset.roomItem, face = tile.querySelector(':scope > .room');
    assert.deepEqual([...face.children].map(child => child.className.split(' ').find(name => name.startsWith('room-'))), ['room-drag','room-select','room-cog']);
    const select = face.querySelector('.room-select');
    assert.equal(select.getAttribute('role'), 'switch');
    assert.equal(select.querySelector('button'), null, 'No button inside the switch');
    assert.ok(select.firstElementChild.matches('.family-row-disc'));
    assert.ok(select.querySelector('.room-name').textContent.trim());
    assert.equal(select.querySelectorAll('.room-settings-line').length, 1);
    assert.equal(face.querySelector('.room-cog').dataset.openRoom, id);
  }
  const css = card.constructor.elementStyles.map(sheet => sheet.cssText).join('\n');
  // Rooms, tools and rows share the edges of the card's grid.
  for (const name of ['rooms','room-section','plan-section'])
    assert.doesNotMatch(css, new RegExp(`\\.${name}\\s*\\{[^}]*(padding|margin)(-inline)?\\s*:\\s*[1-9]`), `.${name} has no inset of its own`);
});

test('main view has one Start action and moves default editing out of the status hero', async () => {
  const {card} = await fixture();
  assert.equal(root(card).querySelectorAll('[data-action="start"]').length, 1);
  assert.equal(root(card).querySelector('.hero .default-settings'), null);
  assert.equal(action(card,'apply-defaults'),null);
  await openSettings(card);
  assert.ok(root(card).querySelector('dialog [data-action="apply-defaults"]'));
});


test('room progress ignores native percentage and separates final dock confirmation', async () => {
  const {card} = await fixture();
  const stages = [{target:'0_5',mode:'vacuum'},{target:'0_5',mode:'mop'},{target:'0_12',mode:'vacuum'},{target:'0_12',mode:'mop'}];
  card.setConfig({...card.config, progress_entity:'sensor.rover_progress'});
  const publish=async (phase,completed,nativeProgress,robotState='cleaning')=>{
    card.hass={...card.hass,states:{...card.hass.states,
      'vacuum.rover':entity(robotState,{supported_features:8192|4|8|16}),
      'sensor.rover_status':entity(robotState==='cleaning'?'cleaning':'charging'),
      'binary_sensor.rover_cleaning':entity(robotState==='cleaning'?'on':'off'),
      'sensor.rover_progress':entity(String(nativeProgress)),
      'sensor.robot_cleaner_queue':entity(phase,{vacuum:'vacuum.rover',mode:'manual',control_version:6,stages,targets:['0_5','0_12'],completed,current_index:completed,floor_cleaning_complete:completed===4})}};
    await settle(card);
  };
  await publish('running',2,95);
  assert.equal(root(card).querySelector('[role="progressbar"]').getAttribute('aria-valuenow'),'50');
  assert.match(root(card).querySelector('.progress-summary').textContent,/1 \/ 2 rooms/);
  await publish('running',2,1);
  assert.equal(root(card).querySelector('[role="progressbar"]').getAttribute('aria-valuenow'),'50');
  await publish('finishing',4,100,'returning');
  assert.equal(root(card).querySelector('[role="progressbar"]').getAttribute('aria-valuenow'),'100');
  await publish('completed',4,100,'docked');
  assert.equal(root(card).querySelector('[role="progressbar"]').getAttribute('aria-valuenow'),'100');
});

test('an app-started clean after a completed sequence keeps its own metrics and progress', async () => {
  const {card} = await fixture();
  card.setConfig({...card.config,progress_entity:'sensor.rover_progress',area_entity:'sensor.rover_area',time_entity:'sensor.rover_time'});
  card.hass={...card.hass,states:{...card.hass.states,
    'vacuum.rover':entity('cleaning',{supported_features:8192|4|8|16}),
    'binary_sensor.rover_cleaning':entity('on'),'sensor.rover_status':entity('cleaning'),
    'sensor.rover_progress':entity('35'), 'sensor.rover_area':entity('12.5',{unit_of_measurement:'m²'}),'sensor.rover_time':entity('9',{unit_of_measurement:'min'}),
    'sensor.robot_cleaner_queue':entity('completed',{vacuum:'vacuum.rover',mode:'manual',control_version:6,stages:[{target:'0_5',mode:'vacuum'}],completed:1,floor_cleaning_complete:true})}};
  await settle(card);
  assert.equal(root(card).querySelector('.progress-summary'),null);
  assert.match(root(card).querySelector('.hero .pass-readings').textContent,/12.5 m²[\s\S]*9 min[\s\S]*35%/);
  const progress=root(card).querySelector('[role="progressbar"]');
  assert.equal(progress.getAttribute('aria-label'),'Current cleaning progress');
  assert.equal(progress.getAttribute('aria-valuenow'),'35');
  // The bar is the shared family level meter, the same as the battery, fan and print bars.
  assert.ok(progress.classList.contains('family-level-meter') && progress.classList.contains('robot-progress'));
  assert.match(progress.querySelector('.family-level-fill').getAttribute('style'),/width:\s*35%/);
  const css=customElements.get('robot-vacuum-cleaner-card').elementStyles.map((sheet)=>sheet.cssText).join('\n');
  assert.match(css,/\.robot-progress\s*\{[^}]*--family-level-color:\s*var\(--family-active\)/);
  assert.doesNotMatch(css,/\.progress\s*>\s*span/);
});

test('collapsed room settings expose their selected values in the accessible name', async () => {
  const {card} = await fixture();
  const summary=root(card).querySelector('[data-open-room="0_5"]');
  assert.match(summary.getAttribute('aria-label'),/Settings for Hall: Vacuum.*Suction Max\+.*×2/);
});

test('room and defaults cogs launch one shared modal while selected pills stay inline', async()=>{
  const {card,calls}=await fixture();
  assert.equal(root(card).querySelector('[data-room-setting]'),null);
  assert.equal(root(card).querySelector('details.default-settings'),null);
  const opener=root(card).querySelector('[data-open-room="0_5"]');
  const defaultsButton=root(card).querySelector('.room-defaults');
  for(const button of [opener,defaultsButton]){
    assert.equal(button.getAttribute('aria-haspopup'),'dialog');
    assert.equal(button.hasAttribute('aria-expanded'),false);
    assert.equal(button.querySelector('ha-icon').icon,'mdi:cog-outline');
  }
  opener.click();await settle(card);
  const dialog=root(card).querySelector('dialog[open]');
  assert.match(dialog.textContent,/Hall settings/);
  const field=dialog.querySelector('[data-room-setting="suction"]');field.focus();
  card.hass={...card.hass,states:{...card.hass.states,'sensor.unrelated':entity('on')}};await settle(card);
  assert.equal(root(card).querySelector('dialog[open]'),dialog);
  assert.equal(root(card).activeElement,field);
  field.value='max';field.dispatchEvent(new Event('change',{bubbles:true}));await settle(card);
  dialog.querySelector('[aria-label="Close Hall settings"]').click();await settle(card);
  assert.equal(root(card).querySelector('dialog'),null);
  assert.equal(root(card).activeElement,opener,'Touch opening has an explicit focus return target');
  assert.equal(card.setupFor('0_5').suction,'max');
  assert.equal(calls.length,0,'Opening/editing/closing must not start physical cleaning');
});

test('Escape and backdrop retain the same unsaved room preferences as X',async()=>{
  const {card,calls}=await fixture();
  for(const dismiss of ['escape','backdrop']){
    await openSettings(card,'0_5');
    await edit(card,'0_5','suction',dismiss==='escape'?'turbo':'max');
    const dialog=root(card).querySelector('dialog[open]');
    if(dismiss==='escape')dialog.dispatchEvent(new Event('cancel',{cancelable:true}));
    else for(const type of ['pointerdown','pointerup'])dialog.dispatchEvent(new browser.MouseEvent(type,{bubbles:true,clientX:-10,clientY:-10}));
    await settle(card);
    assert.equal(root(card).querySelector('dialog'),null);
    assert.equal(card.setupFor('0_5').suction,dismiss==='escape'?'turbo':'max');
    assert.equal(card.preferencesDirty,true);
  }
  assert.deepEqual(calls,[]);
});

test('a room removed from the map while its modal is open cannot be changed by a stale control',async()=>{
  const {card,calls}=await fixture();
  await openSettings(card,'0_5');
  const field=root(card).querySelector('[data-room-setting="suction"]');
  const before=structuredClone(card.roomSetups);
  card.caps={...card.caps,robot_rooms:card.caps.robot_rooms.filter(room=>room.id!=='0_5')};await settle(card);
  assert.match(root(card).querySelector('dialog').textContent,/no longer on the current map/);
  assert.equal(root(card).querySelector('dialog select'),null);
  field.value='turbo';field.dispatchEvent(new Event('change',{bubbles:true}));await settle(card);
  assert.deepEqual(card.roomSetups,before);assert.deepEqual(calls,[]);
});

test('every card action uses the shared family-action button, with no private button system',()=>{
  const css=customElements.get('robot-vacuum-cleaner-card').elementStyles.map(sheet=>sheet.cssText).join('\n');
  assert.doesNotMatch(css,/(^|[\s,}])\.(action|primary|secondary)\s*\{/m,'private .action/.primary/.secondary rules must not override family-action');
  assert.doesNotMatch(css,/\.family-action\s*\{[^}]*font-size:\s*12px/,'action labels keep the shared 13px size');
});

test('card styles use the shared status aliases, notices and quiet actions instead of private copies',()=>{
  const css=customElements.get('robot-vacuum-cleaner-card').elementStyles.map(sheet=>sheet.cssText).find(text=>text.includes('.room-select'));
  assert.ok(css);
  assert.match(css,/--robot-accent:\s*var\(--primary-color\)/,'focus, selection and toggles share the family primary colour');
  assert.doesNotMatch(css,/--status-(success|active|alert|warn)-color|--(success|warning|error)-color|#efb76a|#76c58a|#bba3f2/,'status colours resolve through --family-* aliases');
  assert.doesNotMatch(css,/\.(text-button|note|error|sr-only|pill|setting-pill|setting-chip)\s*[{,]/,'no private notice, chip or text-button styles');
});

/** A clean of two rooms: the first is done, the second under way. */
async function cleaning(options) {
  const {card, calls} = await fixture(options);
  card.hass = {...card.hass, states: {...card.hass.states, 'vacuum.rover': entity('cleaning', {supported_features: 8192 | 4 | 8 | 16}),
    'sensor.rover_status': entity('cleaning'), 'binary_sensor.rover_cleaning': entity('on'),
    'sensor.robot_cleaner_queue': entity('running', {vacuum: 'vacuum.rover', mode: 'manual', control_version: 6, completed: 1, current_index: 1,
      stages: [{target: '0_5', mode: 'vacuum'}, {target: '0_12', mode: 'mop'}], targets: ['0_5', '0_12']})}};
  await settle(card);
  return {card, calls};
}

test('the hero is lit while the robot cleans and at rest otherwise', async () => {
  assert.equal(root((await fixture()).card).querySelector('.hero').classList.contains('on'), false);
  const {card} = await cleaning();
  assert.equal(root(card).querySelector('.hero').classList.contains('on'), true);
  // Muted text has to follow the brighter face, so no copy of its colour may be taken outside of it.
  assert.doesNotMatch(card.constructor.elementStyles.map(sheet => sheet.cssText).join('\n'), /--robot-muted/);
});

test('during a clean a room says its state in words, with one icon and one number', async () => {
  const {card} = await cleaning();
  const rows = [...root(card).querySelectorAll('.room-select')];
  assert.deepEqual(rows.slice(0, 2).map(row => row.querySelector('.room-state').textContent.trim()), ['Cleaned', 'Cleaning']);
  for (const row of rows) assert.equal(row.querySelectorAll('ha-icon').length, 1, 'Only the icon of the room');
  assert.match(rows[0].getAttribute('aria-label'), /^Hall, cleaned, position 1/);
  assert.match(rows[1].getAttribute('aria-label'), /^Kitchen, cleaning, position 2/);
  assert.equal(rows[0].title, 'All assigned passes confirmed');
  assert.ok(root(card).querySelector('[data-room-item="0_12"] > .room').matches('.on.active'));
});

test('every setting of a room has an icon of its own', async () => {
  const {card} = await fixture();
  for (const mode of ['mop', 'vacuum_mop']) {
    await edit(card, '0_12', 'mode', mode);
    const icons = [...root(card).querySelectorAll('dialog[open] .setting-rows .family-row-disc ha-icon')].map(icon => icon.icon);
    assert.ok(icons.length >= 4); assert.equal(new Set(icons).size, icons.length, icons.join(', '));
  }
});

test('room defaults: settings, their actions and the note, one secondary action before two quiet ones', async () => {
  const {card} = await fixture();
  await openSettings(card);
  const dialog = root(card).querySelector('dialog[open]'), group = dialog.querySelector('.dialog-page > .family-surface.family-group');
  assert.ok(group.querySelector('.family-control-row .family-input'));
  assert.deepEqual([...group.querySelectorAll('.actions > .family-action')].map(button => [button.dataset.action, button.classList.contains('quiet')]),
    [['apply-defaults', false], ['reload-preferences', true], ['refresh-rooms', true]]);
  // An older companion saves by hand: only then the footer has something to press.
  assert.ok(group.nextElementSibling.matches('.family-hint'));
  assert.match(group.nextElementSibling.textContent, /Save room settings to share them/);
  assert.deepEqual([...dialog.querySelector('footer').querySelectorAll('button')].map(button => button.dataset.action), ['save-preferences']);
  card.caps = {...card.caps, shared_plan_version: 1};
  await settle(card);
  assert.match(root(card).querySelector('dialog[open] .family-group + .family-hint').textContent, /Changes save automatically for everyone/);
  assert.equal(root(card).querySelector('dialog[open] footer'), null);
});

test('native disclosures have the row and the content of the shared one', async () => {
  const {card} = await cleaning({capabilities: {...capabilities(), areas: [{id: 'hall', name: 'Hall', segments: ['0_5']}]}});
  const details = [...root(card).querySelectorAll('details')];
  assert.ok(details.length);
  for (const node of details) {
    assert.ok(node.matches('.family-disclosure'));
    assert.ok(node.querySelector(':scope > summary').matches('.family-row.family-disclosure-toggle'));
    assert.ok(node.querySelector(':scope > summary > .family-row-disc') && node.querySelector(':scope > summary > .family-row-next'));
    assert.ok(node.querySelector(':scope > .family-disclosure-content'));
  }
});
