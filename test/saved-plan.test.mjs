import {openSettings,closeSettings} from './settings-navigation.mjs';
import assert from 'node:assert/strict';
import { after, afterEach, test } from 'node:test';
import { Window } from 'happy-dom';

// Shipping-bundle regressions: a shared saved sequence must remain distinct
// from the persistent defaults/room preferences and the robot's live settings.
// All Home Assistant traffic is mocked; these tests never control a robot.
const browser = new Window({url: 'http://saved-plan.test/'});
for (const key of ['window', 'document', 'HTMLElement', 'Element', 'ShadowRoot', 'Document', 'CSSStyleSheet', 'customElements', 'Event', 'CustomEvent', 'MutationObserver', 'Node', 'HTMLInputElement', 'HTMLSelectElement', 'KeyboardEvent']) {
  Object.defineProperty(globalThis, key, {configurable: true, value: key === 'window' ? browser : browser[key]});
}
await import('../dist/robot-vacuum-cleaner-card.js');

const entity = (state, attributes = {}) => ({state, attributes});
const savedPlan = () => ({
  source: 'rooms', revision: 4, map_id: 0, presets: [], setup: {},
  rooms: [
    {id: '0_5', mode: 'vacuum', suction: 'max_plus', repeat: 2},
    {id: '0_12', mode: 'mop', water: 'high', route: 'deep', repeat: 1},
  ],
});
const preferences = () => ({revision: 2,
  defaults: {mode: 'vacuum_mop', suction: 'balanced', water: 'medium', route: 'standard', repeat: 1},
  rooms: {'0_5': {mode: 'vacuum', suction: 'quiet', repeat: 1}},
});
const capabilities = () => ({
  supported: true, current_map: 0, area_cleaning: true, rooms_complete: true,
  robot_maps: [{flag: 0, name: 'Ground floor'}],
  robot_rooms: [
    {id: '0_12', segment: 12, name: 'Kitchen', floor: 'Ground floor', area_id: 'kitchen', area_name: 'Kitchen'},
    {id: '0_13', segment: 13, name: 'Dining area', floor: 'Ground floor', area_id: 'dining', area_name: 'Dining area'},
    {id: '0_5', segment: 5, name: 'Hallway', floor: 'Ground floor', area_id: 'hall', area_name: 'Hallway'},
  ],
  modes: [{value: 'vacuum', label: 'Vacuum'}, {value: 'mop', label: 'Mop'},
    {value: 'vacuum_mop', label: 'Vacuum & mop'}, {value: 'vacuum_then_mop', label: 'Vacuum then mop'}],
  suction: ['quiet', 'balanced', 'turbo', 'max', 'max_plus'], water: ['low', 'medium', 'high'],
  routes: ['standard', 'deep', 'deep_plus', 'fast'],
  routes_by_mode: {vacuum: ['standard', 'deep', 'deep_plus', 'fast'], vacuum_mop: ['standard', 'deep', 'deep_plus', 'fast'], mop: ['standard', 'deep', 'deep_plus', 'fast'], vacuum_then_mop: ['standard', 'fast']},
  repeats: [1, 2], room_targets: [],
  defaults: {mode: 'vacuum', suction: 'balanced', repeat: 1},
  preferences: preferences(), saved_preset: savedPlan(),
});
const queue = (patch = {}) => entity('idle', {
  vacuum: 'vacuum.rover', control_version: 6, presets: [], current_index: 0, completed: 0,
  preferences_revisions: {'vacuum.rover': 2}, saved_plan_revisions: {'vacuum.rover': 4}, ...patch,
});
async function settle(card) {
  for (let index = 0; index < 12; index++) { await card.updateComplete; await Promise.resolve(); }
}
async function fixture(options = {}) {
  let current = structuredClone(options.capabilities ?? capabilities());
  const calls = [], reads = [];
  const card = document.createElement('robot-vacuum-cleaner-card');
  card.setConfig({type: 'custom:robot-vacuum-cleaner-card', entity: 'vacuum.rover', name: 'Rover',
    queue_entity: 'sensor.robot_cleaner_queue', queue_script: 'script.robot_cleaner_queue_control',
    cleaning_entity: 'binary_sensor.rover_cleaning', status_entity: 'sensor.rover_status',
    error_entity: 'sensor.rover_error', last_clean_end_entity: 'sensor.rover_last_clean_end'});
  card.hass = {
    states: {
      'vacuum.rover': entity('docked', {supported_features: 8192 | 4 | 16, battery_level: 84}),
      'sensor.robot_cleaner_queue': queue(), 'script.robot_cleaner_queue_control': entity('off'),
      'binary_sensor.rover_cleaning': entity('off'), 'sensor.rover_status': entity('charging'),
      'sensor.rover_error': entity('none'), 'sensor.rover_last_clean_end': entity('2026-01-01T12:00:00+00:00'),
    },
    services: {robot_cleaner_queue: {control: {}, get_capabilities: {}, save_preset: {}, save_preferences: {}}},
    async callWS(request) { reads.push(structuredClone(request)); return {response: structuredClone(current)}; },
    async callService(domain, action, data) {
      calls.push({domain, action, data: structuredClone(data)});
      if (options.service) return options.service(domain, action, data);
      if (action === 'save_preferences' && current.shared_plan_version) {
        current.preferences={revision:current.preferences.revision+1,defaults:structuredClone(data.defaults),rooms:structuredClone(data.rooms)};
      }
      if (action === 'save_preset') {
        current.saved_preset = {source: data.source, revision: (current.saved_preset?.revision ?? 0) + 1,
          map_id: current.current_map, ...(data.room_order?{room_order:structuredClone(data.room_order)}:{}), rooms: structuredClone(data.rooms), setup: structuredClone(data.setup), presets: []};
      }
    },
  };
  document.body.append(card); await settle(card);
  return {card, calls, reads, setCapabilities(value) { current = structuredClone(value); }};
}
const root = card => card.shadowRoot;
const action = (card, name) => root(card).querySelector(`[data-action="${name}"]`);
const room = (card, id) => root(card).querySelector(`[data-room="${id}"]`);
const select = (card, id, key) => root(card).querySelector(`[data-room-setting="${key}"][data-room-id="${id}"]`);
const order = (card, id) => room(card, id)?.querySelector('.order')?.textContent.trim();
async function click(card, control) {
  assert.ok(control, 'Expected control to be rendered'); assert.equal(control.disabled, false);
  if(control.closest&&!control.closest('dialog'))await closeSettings(card);
  control.click(); await settle(card);
}
async function edit(card, id, key, value) {
  await openSettings(card,id);
  const control = select(card, id, key);
  assert.ok(control, `Expected ${id} ${key} control`); assert.equal(control.disabled, false);
  assert.ok([...control.options].some(option => option.value === String(value)), `Expected ${value} option`);
  control.value = String(value); control.dispatchEvent(new Event('change', {bubbles: true})); await settle(card);
}
async function publishRevision(card, patch) {
  card.hass = {...card.hass, states: {...card.hass.states, 'sensor.robot_cleaner_queue': queue(patch)}};
  await settle(card);
}
afterEach(() => { for (const element of [...document.body.children]) element.remove(); });
after(async () => { await browser.happyDOM.abort(); browser.close(); });

test('a fresh dashboard preloads the saved native-room sequence and exact settings without a command', async () => {
  const {card, calls} = await fixture();
  assert.equal(order(card, '0_5'), '1'); assert.equal(order(card, '0_12'), '2');
  assert.equal(order(card, '0_13'), undefined);
  // HappyDOM selects the wrong option while detached Lit option fragments are
  // first inserted (also reproducible with a standalone native select). Verify
  // the visible settings summary and the exact executable payload here; later
  // edit/refresh tests exercise the select values after normal updates.
  assert.match(root(card).querySelector('[data-room-editor="0_5"]').textContent, /Vacuum\s+Suction Max\+\s+Route Standard\s+Passes ×2/);
  assert.match(root(card).querySelector('[data-room-editor="0_12"]').textContent, /Mop\s+Water flow High\s+Route Deep\s+Passes ×1/);
  assert.equal(action(card, 'save-preset').disabled, true);
  await openSettings(card);
  assert.equal(action(card, 'save-preferences').disabled, true);
  assert.equal(calls.length, 0);
  await click(card, action(card, 'start'));
  assert.equal(calls.length, 1); assert.equal(calls[0].action, 'control');
  assert.deepEqual(calls[0].data.rooms, [{...savedPlan().rooms[0], route: 'standard'}, savedPlan().rooms[1]]);
  assert.deepEqual(calls[0].data.setup, {});
});

test('Save plan tracks effective settings and becomes disabled when a selected-room edit is reverted', async () => {
  const {card, calls} = await fixture();
  await edit(card, '0_5', 'suction', 'turbo');
  assert.equal(action(card, 'save-preset').disabled, false);
  await edit(card, '0_5', 'suction', 'max_plus');
  assert.equal(action(card, 'save-preset').disabled, true);
  await edit(card, '0_12', 'repeat', 2);
  assert.equal(action(card, 'save-preset').disabled, false);
  await edit(card, '0_12', 'repeat', 1);
  assert.equal(action(card, 'save-preset').disabled, true);
  assert.equal(calls.length, 0);
});

test('Save plan detects room membership changes and their reversal', async () => {
  const {card} = await fixture();
  await click(card, room(card, '0_13'));
  assert.equal(order(card, '0_13'), '3');
  assert.equal(action(card, 'save-preset').disabled, false);
  await click(card, room(card, '0_13'));
  assert.equal(action(card, 'save-preset').disabled, true);
  await click(card, room(card, '0_12'));
  assert.equal(action(card, 'save-preset').disabled, false);
  await click(card, room(card, '0_12'));
  assert.equal(action(card, 'save-preset').disabled, true);
});

test('the same rooms in a different order are a plan change; restoring order clears it', async () => {
  const {card} = await fixture();
  root(card).querySelector('[data-drag-room="0_5"]').dispatchEvent(new browser.KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true,cancelable:true})); await settle(card);
  assert.equal(order(card, '0_12'), '1'); assert.equal(order(card, '0_5'), '2');
  assert.equal(action(card, 'save-preset').disabled, false);
  root(card).querySelector('[data-drag-room="0_5"]').dispatchEvent(new browser.KeyboardEvent('keydown',{key:'ArrowUp',bubbles:true,cancelable:true})); await settle(card);
  assert.equal(order(card, '0_5'), '1'); assert.equal(order(card, '0_12'), '2');
  assert.equal(action(card, 'save-preset').disabled, true);
});

test('an unselected room preference edit does not dirty the saved plan', async () => {
  const {card, calls} = await fixture();
  await edit(card, '0_13', 'suction', 'max');
  assert.equal(action(card, 'save-preferences').disabled, false);
  assert.equal(action(card, 'save-preset').disabled, true);
  assert.equal(order(card, '0_13'), undefined);
  assert.equal(calls.length, 0);
});

test('reloading a saved plan leaves the shared preference profile untouched and clean', async () => {
  const {card, calls} = await fixture();
  await click(card, room(card, '0_13'));
  await click(card, action(card, 'load-preset'));
  assert.equal(order(card, '0_13'), undefined);
  await openSettings(card,'0_5');
  assert.equal(select(card, '0_5', 'suction').value, 'max_plus');
  await openSettings(card,'defaults');
  assert.equal(select(card, 'defaults', 'suction').value, 'balanced');
  await openSettings(card);
  assert.equal(action(card, 'save-preferences').disabled, true);
  assert.equal(action(card, 'save-preset').disabled, true);
  assert.equal(calls.length, 0);
});

test('shared preference refresh updates defaults but preserves the saved sequence settings', async () => {
  const {card, calls, setCapabilities} = await fixture();
  const changed = capabilities();
  changed.preferences = {revision: 3, defaults: {mode: 'vacuum', suction: 'turbo', repeat: 1},
    rooms: {'0_5': {mode: 'vacuum', suction: 'balanced', repeat: 1},
      '0_12': {mode: 'vacuum', suction: 'quiet', repeat: 1}}};
  setCapabilities(changed);
  await publishRevision(card, {preferences_revisions: {'vacuum.rover': 3}});
  await openSettings(card,'defaults');
  assert.equal(select(card, 'defaults', 'suction').value, 'turbo');
  await openSettings(card,'0_5');
  assert.equal(select(card, '0_5', 'suction').value, 'max_plus');
  await openSettings(card,'0_12');
  assert.equal(select(card, '0_12', 'mode').value, 'mop');
  await openSettings(card,'0_12');
  assert.equal(select(card, '0_12', 'water').value, 'high');
  assert.equal(order(card, '0_5'), '1'); assert.equal(order(card, '0_12'), '2');
  assert.equal(action(card, 'save-preset').disabled, true);
  await openSettings(card);
  assert.equal(action(card, 'save-preferences').disabled, true);
  assert.equal(calls.length, 0);
});

test('capability refresh cannot overwrite unsaved plan order, membership, or settings', async () => {
  const {card, calls, setCapabilities} = await fixture();
  await edit(card, '0_5', 'suction', 'turbo');
  root(card).querySelector('[data-drag-room="0_5"]').dispatchEvent(new browser.KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true,cancelable:true})); await settle(card);
  await click(card, room(card, '0_13'));
  const changed = capabilities(); changed.defaults.suction = 'quiet';
  setCapabilities(changed);
  await openSettings(card);
  await click(card, action(card, 'refresh-rooms'));
  await openSettings(card,'0_5');
  assert.equal(select(card, '0_5', 'suction').value, 'turbo');
  assert.equal(order(card, '0_12'), '1'); assert.equal(order(card, '0_5'), '2'); assert.equal(order(card, '0_13'), '3');
  assert.equal(action(card, 'save-preset').disabled, false);
  assert.equal(calls.length, 0);
});

test('saving a changed plan uses its server revision and makes the exact draft clean', async () => {
  const {card, calls} = await fixture();
  await edit(card, '0_12', 'water', 'low');
  await click(card, action(card, 'save-preset'));
  assert.equal(calls.length, 1); assert.equal(calls[0].action, 'save_preset');
  assert.equal(calls[0].data.revision, 4);
  // The stored vacuum room had no route; it is saved back on Standard, the route it always ran.
  assert.deepEqual(calls[0].data.rooms, [{...savedPlan().rooms[0], route: 'standard'}, {...savedPlan().rooms[1], water: 'low'}]);
  assert.equal(action(card, 'save-preset').disabled, true);
  assert.ok(!calls.some(call => call.action === 'save_preferences'), 'Saving a plan must not silently persist preferences');
});

test('a failed plan save preserves the local draft and remains saveable', async () => {
  const {card, calls} = await fixture({service: () => { throw new Error('Plan changed in another dashboard. Reload it before saving.'); }});
  await edit(card, '0_12', 'water', 'low');
  await click(card, action(card, 'save-preset'));
  assert.equal(calls.length, 1);
  await openSettings(card,'0_12');
  assert.equal(select(card, '0_12', 'water').value, 'low');
  assert.equal(action(card, 'save-preset').disabled, false);
  assert.match(root(card).textContent, /Plan changed in another dashboard/);
});

test('another user saving a plan reloads an unchanged dashboard without moving the robot', async () => {
  const {card, calls, reads, setCapabilities} = await fixture();
  const changed = capabilities();
  changed.saved_preset = {...savedPlan(), revision: 5, rooms: [savedPlan().rooms[1], savedPlan().rooms[0]]};
  const beforeReads = reads.length;
  setCapabilities(changed);
  await publishRevision(card, {saved_plan_revisions: {'vacuum.rover': 5}});
  assert.ok(reads.length > beforeReads, 'Plan revisions must trigger a capability refresh');
  assert.equal(order(card, '0_12'), '1'); assert.equal(order(card, '0_5'), '2');
  assert.equal(action(card, 'save-preset').disabled, true);
  await openSettings(card);
  assert.equal(action(card, 'save-preferences').disabled, true);
  assert.equal(calls.length, 0);
});

test('another user saving a plan cannot overwrite a locally changed sequence', async () => {
  const {card, calls, setCapabilities} = await fixture();
  await edit(card, '0_5', 'suction', 'turbo');
  const changed = capabilities(); changed.saved_preset = {...savedPlan(), revision: 5,
    rooms: [{id: '0_13', mode: 'vacuum', suction: 'quiet', repeat: 1}]};
  setCapabilities(changed);
  await publishRevision(card, {saved_plan_revisions: {'vacuum.rover': 5}});
  assert.equal(order(card, '0_5'), '1'); assert.equal(order(card, '0_12'), '2'); assert.equal(order(card, '0_13'), undefined);
  await openSettings(card,'0_5');
  assert.equal(select(card, '0_5', 'suction').value, 'turbo');
  assert.match(root(card).textContent, /another dashboard|another user|changed elsewhere/i);
  assert.equal(calls.length, 0);
});

test('a saved plan from another map or with a missing room never preloads a guessed selection', async () => {
  for (const [plan, warning] of [
    [{...savedPlan(), map_id: 1}, /another map/i],
    [{...savedPlan(), rooms: [{id: '0_99', mode: 'vacuum', suction: 'quiet', repeat: 1}]}, /no longer on .*map/i],
  ]) {
    const {card, calls} = await fixture({capabilities: {...capabilities(), saved_preset: plan}});
    for (const id of ['0_5', '0_12', '0_13']) assert.equal(order(card, id), undefined);
    assert.equal(action(card, 'start').disabled, true);
    assert.equal(action(card, 'save-preset').disabled, true);
  await openSettings(card);
    assert.equal(action(card, 'save-preferences').disabled, true);
    assert.match(root(card).textContent, warning);
    assert.equal(calls.length, 0);
    card.remove();
  }
});

test('after an external sequence completes the saved plan is restored without sending a command', async () => {
  const {card, calls} = await fixture();
  // An independent sequence can differ from both this dashboard's draft and
  // the wall-switch plan. Its completion must not replace the saved plan.
  await click(card, room(card, '0_13'));
  const committed = {
    ...queue().attributes, mode: 'manual', targets: ['0_13'],
    setup: {rooms: [{id: '0_13', name: 'Dining area', setup: {mode: 'vacuum', suction: 'quiet', repeat: 1}}]},
    stages: [{target: '0_13', mode: 'vacuum', room_index: 0, repeat_index: 0}],
    current_index: 0, completed: 0,
  };
  card.hass = {...card.hass, states: {...card.hass.states,
    'sensor.robot_cleaner_queue': entity('running', committed),
    'vacuum.rover': entity('cleaning', {supported_features: 8192 | 4 | 16}),
    'binary_sensor.rover_cleaning': entity('on'),
  }};
  await settle(card);
  assert.equal(order(card, '0_13'), '1');
  await openSettings(card,'0_13');
  assert.equal(select(card, '0_13', 'suction').disabled, true);
  card.hass = {...card.hass, states: {...card.hass.states,
    'sensor.robot_cleaner_queue': entity('completed', {...committed, completed: 1}),
    'vacuum.rover': entity('docked', {supported_features: 8192 | 4 | 16}),
    'binary_sensor.rover_cleaning': entity('off'),
  }};
  await settle(card);
  assert.equal(order(card, '0_5'), '1'); assert.equal(order(card, '0_12'), '2');
  assert.equal(order(card, '0_13'), undefined);
  await openSettings(card,'0_5');
  assert.equal(select(card, '0_5', 'suction').value, 'max_plus');
  await openSettings(card,'0_12');
  assert.equal(select(card, '0_12', 'water').value, 'high');
  assert.equal(action(card, 'save-preset').disabled, true);
  await openSettings(card);
  assert.equal(action(card, 'save-preferences').disabled, true);
  assert.equal(calls.length, 0);
});

for (const [reason, invalid] of [
  ['missing room', {...savedPlan(), rooms:[{id:'0_99',mode:'vacuum',suction:'quiet',repeat:1}]}],
  ['retired routine', {...savedPlan(),source:'preset',rooms:[],presets:['button.rover_old_routine']}],
  ['another map', {...savedPlan(),map_id:1}],
]) test(`an unreadable saved plan (${reason}) can be replaced using its current revision`,async()=>{
  const {card,calls}=await fixture({capabilities:{...capabilities(),saved_preset:invalid}});
  assert.equal(action(card,'start').disabled,true);
  await click(card,room(card,'0_13'));
  assert.equal(action(card,'save-preset').disabled,false);
  await click(card,action(card,'save-preset'));
  assert.equal(calls.length,1);
  assert.equal(calls[0].action,'save_preset');
  assert.equal(calls[0].data.revision,4);
  assert.deepEqual(calls[0].data.rooms.map(entry=>entry.id),['0_13']);
  assert.equal(action(card,'save-preset').disabled,true);
});

test('replacing an unavailable saved option with its valid fallback is a saveable plan change',async()=>{
  const changed=capabilities();
  changed.preferences={revision:2,defaults:{mode:'vacuum',suction:'balanced',repeat:1},rooms:{}};
  changed.saved_preset={...savedPlan(),rooms:[{id:'0_5',mode:'vacuum',suction:'retired_power',repeat:1}]};
  const {card,calls}=await fixture({capabilities:changed});
  assert.match(root(card).textContent,/settings the robot no longer offers/);
  await click(card,room(card,'0_5'));
  assert.equal(action(card,'save-preset').disabled,false);
  await click(card,action(card,'save-preset'));
  assert.equal(calls[0].data.revision,4);
  assert.equal(calls[0].data.rooms[0].suction,'balanced');
  assert.equal(action(card,'save-preset').disabled,true);
});

for (const control of ['save-preferences','reload-preferences']) test(`${control} cannot publish stale feedback after switching robot during refresh`,async()=>{
  const {card}=await fixture();
  await edit(card,'0_13','suction','max');
  let completeRead;
  card.hass.callWS=()=>new Promise(resolve=>{completeRead=resolve;});
  if(control==='reload-preferences')await openSettings(card);
  action(card,control).click();
  await settle(card);
  assert.equal(typeof completeRead,'function','The capability refresh should be pending');
  card.setConfig({type:'custom:robot-vacuum-cleaner-card',entity:'vacuum.other'});
  await settle(card);
  completeRead({response:capabilities()});
  await settle(card);
  assert.equal(card.preferencesMessage,'');
  assert.equal(card.preferencesDirty,false);
  assert.doesNotMatch(root(card).textContent,/Room settings saved for everyone|Shared room settings loaded/);
});

const sharedCaps=()=>({...capabilities(),shared_plan_version:1});
const saved=async card=>{await new Promise(resolve=>setTimeout(resolve,380));await settle(card);};
test('shared order and selection autosave without CTA, restore on reload, and include disabled rooms',async()=>{
 const {card,calls}=await fixture({capabilities:sharedCaps()});
 assert.equal(action(card,'save-preset'),null);assert.deepEqual(calls,[]);
 await click(card,room(card,'0_12'));
 await card.reorderKey(new browser.KeyboardEvent('keydown',{key:'Home'}),'0_13');await settle(card);
 await saved(card);
 assert.equal(calls.length,1);assert.equal(calls[0].action,'save_preset');
 assert.deepEqual(calls[0].data.room_order,['0_13','0_5','0_12']);
 assert.deepEqual(calls[0].data.rooms.map(r=>r.id),['0_5']);
 await card.readCapabilities();await settle(card);
 assert.deepEqual(card.orderedRooms.map(r=>r.id),['0_13','0_5','0_12']);
 const fresh=await fixture({capabilities:{...sharedCaps(),saved_preset:structuredClone(card.savedPreset)}});
 assert.deepEqual(fresh.card.orderedRooms.map(r=>r.id),['0_13','0_5','0_12']);
 assert.deepEqual(fresh.card.manualSelected,['0_5']);assert.deepEqual(fresh.calls,[]);
});
test('shared plan saves empty selection and does not silently restore previously selected rooms',async()=>{
 const {card,calls}=await fixture({capabilities:sharedCaps()});
 await click(card,room(card,'0_5'));await click(card,room(card,'0_12'));await saved(card);
 assert.deepEqual(calls[0].data.rooms,[]);assert.deepEqual(card.manualSelected,[]);
 await card.readCapabilities();await settle(card);assert.deepEqual(card.manualSelected,[]);
 assert.equal(action(card,'start').disabled,true);
});
test('failed autosave stays visible and does not continuously retry or lose the local plan',async()=>{
 const {card,calls}=await fixture({capabilities:sharedCaps(),service:async()=>{throw new Error('Another user saved the cleaning plan.');}});
 await click(card,room(card,'0_12'));await saved(card);
 assert.match(root(card).textContent,/Plan not saved/);assert.match(root(card).textContent,/Reload shared plan/);
 const selection=[...card.manualSelected];await saved(card);
 assert.equal(calls.length,1);assert.deepEqual(card.manualSelected,selection);
});
test('other users receive the shared tile order and selection through the published revision',async()=>{
 const {card,calls,setCapabilities}=await fixture({capabilities:sharedCaps()});
 setCapabilities({...sharedCaps(),saved_preset:{...savedPlan(),revision:5,room_order:['0_13','0_12','0_5'],rooms:[savedPlan().rooms[1]]}});
 card.hass={...card.hass,states:{...card.hass.states,'sensor.robot_cleaner_queue':queue({saved_plan_revisions:{'vacuum.rover':5}})}};
 await settle(card);
 assert.deepEqual(card.orderedRooms.map(r=>r.id),['0_13','0_12','0_5']);assert.deepEqual(card.manualSelected,['0_12']);assert.deepEqual(calls,[]);
});

test('starting immediately flushes the shared plan before sending the cleaning command',async()=>{
 const {card,calls}=await fixture({capabilities:sharedCaps()});
 await click(card,room(card,'0_12'));
 await card.command('start_manual');await settle(card);
 assert.equal(calls[0].action,'save_preset');assert.equal(calls[1].action,'control');
 assert.equal(calls[1].data.command,'start_manual');
});


test('shared defaults and disabled room settings autosave and restore for a new user session',async()=>{
 const {card,calls}=await fixture({capabilities:sharedCaps()});
 assert.equal(action(card,'save-preferences'),null);
 await edit(card,'0_13','suction','max');await saved(card);
 assert.equal(calls[0].action,'save_preferences');
 assert.equal(calls[0].data.rooms['0_13'].suction,'max');
 assert.equal(card.preferencesDirty,false);
 const fresh=await fixture({capabilities:structuredClone(card.caps)});
 assert.equal(fresh.card.setupFor('0_13').suction,'max');
 assert.ok(!fresh.card.manualSelected.includes('0_13'));
 await card.editSetup(undefined,{water:'high'});await settle(card);await saved(card);
 assert.equal(card.caps.preferences.defaults.water,'high');
 assert.equal(action(card,'save-preferences'),null);
 await openSettings(card);
 assert.ok(action(card,'apply-defaults'));
});
test('selected room edit persists preferences before the shared plan',async()=>{
 const {card,calls}=await fixture({capabilities:sharedCaps()});
 await edit(card,'0_5','suction','turbo');await saved(card);await saved(card);
 assert.deepEqual(calls.map(c=>c.action),['save_preferences','save_preset']);
 assert.equal(card.savedPreset.rooms.find(r=>r.id==='0_5').suction,'turbo');
 assert.equal(card.preferencesDirty,false);
});
test('failed preference autosave retains edits and offers recovery without a retry loop',async()=>{
 const {card,calls}=await fixture({capabilities:sharedCaps(),service:async()=>{throw new Error('Settings changed elsewhere');}});
 await edit(card,'0_13','suction','max');await saved(card);await saved(card);
 assert.equal(calls.length,1);assert.equal(card.preferencesDirty,true);
 assert.equal(card.setupFor('0_13').suction,'max');
 assert.match(root(card).textContent,/Settings not saved/);assert.match(root(card).textContent,/Retry/);
});
test('apply to all remains explicit and autosaves the resulting shared defaults',async()=>{
 const {card,calls}=await fixture({capabilities:sharedCaps()});
 await openSettings(card);
 await click(card,action(card,'apply-defaults'));await saved(card);await saved(card);
 assert.deepEqual(calls[0].data.rooms,{});
 assert.equal(calls[0].action,'save_preferences');
 assert.deepEqual(card.manualSelected,['0_5','0_12']);
});

test('immediate start flushes room preferences and plan before control',async()=>{
 const {card,calls}=await fixture({capabilities:sharedCaps()});
 await edit(card,'0_5','suction','turbo');
 await card.command('start_manual');await settle(card);
 assert.deepEqual(calls.map(c=>c.action),['save_preferences','save_preset','control']);
});


test('leaving the dashboard during debounce still saves the selected shared plan',async()=>{
 const {card,calls}=await fixture({capabilities:sharedCaps()});
 await click(card,room(card,'0_12'));
 card.remove();
 await saved(card);
 assert.deepEqual(calls.map(call=>call.action),['save_preset']);
 assert.deepEqual(calls[0].data.rooms.map(room=>room.id),['0_5']);
 document.body.append(card);await settle(card);await saved(card);
 assert.equal(calls.length,1,'Reattaching the same card must not save the same plan twice');
});

test('leaving the dashboard flushes edited room preferences and its matching plan without cleaning',async()=>{
 const {card,calls}=await fixture({capabilities:sharedCaps()});
 await edit(card,'0_5','suction','turbo');
 card.remove();
 await saved(card);await saved(card);
 assert.deepEqual(calls.map(call=>call.action),['save_preferences','save_preset']);
 assert.equal(calls[0].data.rooms['0_5'].suction,'turbo');
 assert.equal(calls[1].data.rooms.find(room=>room.id==='0_5').suction,'turbo');
});

test('Max+ is selectable only for Vacuum, including with an older companion', async () => {
  const {card, calls} = await fixture();
  await openSettings(card,'0_5');
  const offered = () => [...select(card,'0_5','suction').options].filter(option=>!option.disabled).map(option=>option.value);
  assert.deepEqual(offered(), ['quiet','balanced','turbo','max','max_plus']);
  for (const mode of ['vacuum_mop','vacuum_then_mop']) {
    await edit(card,'0_5','mode',mode);
    assert.deepEqual(offered(), ['quiet','balanced','turbo','max']);
  await openSettings(card,'0_5');
    assert.equal(select(card,'0_5','suction').querySelector('option[value="max_plus"]')?.disabled, true);
    assert.equal(action(card,'start').disabled,true);
    assert.match(root(card).textContent,/Max\+ is available only in Vacuum mode/);
  }
  await edit(card,'0_5','suction','max');
  assert.equal(action(card,'start').disabled,false);
  await edit(card,'0_5','mode','mop');
  await openSettings(card,'0_5');
  assert.equal(select(card,'0_5','suction'),null);
  await openSettings(card,'0_5');
  assert.deepEqual([...select(card,'0_5','water').options].map(option=>option.textContent),['Low','Medium','High']);
  await openSettings(card,'0_5');
  assert.equal(select(card,'0_5','water').getAttribute('aria-label'),'Water flow for Hallway');
  assert.equal(calls.length,0);
});

test('saved mixed-mode Max+ rooms preload unchanged and require an explicit correction', async () => {
  const caps=capabilities();
  caps.saved_preset.rooms[0]={id:'0_5',mode:'vacuum_mop',suction:'max_plus',water:'high',route:'standard',repeat:2};
  const {card,calls}=await fixture({capabilities:caps});
  assert.equal(order(card,'0_5'),'1');
  assert.equal(order(card,'0_12'),'2');
  assert.match(root(card).querySelector('[data-room-editor="0_5"]').textContent,/Max\+/);
  assert.equal(action(card,'start').disabled,true);
  assert.equal(action(card,'save-preset').disabled,true);
  await edit(card,'0_5','water','low');
  assert.equal(action(card,'start').disabled,true,'unrelated edits cannot silently downgrade Max+');
  await edit(card,'0_5','suction','max');
  assert.equal(action(card,'start').disabled,false);
  await click(card,action(card,'start'));
  assert.deepEqual(calls[0].data.rooms[0],{id:'0_5',mode:'vacuum_mop',suction:'max',water:'low',route:'standard',repeat:2});
});

test('closing and reopening during autosave retains the new modal and reports a late save error there',async()=>{
  let reject;
  const {card,calls}=await fixture({capabilities:sharedCaps(),service:(_domain,action)=>action==='save_preferences'?new Promise((_resolve,fail)=>{reject=fail;}):undefined});
  await edit(card,'0_5','suction','turbo');await saved(card);
  assert.equal(card.savingPreferences,true);
  await closeSettings(card);await openSettings(card,'0_12');
  const dialog=root(card).querySelector('dialog[open]');
  assert.match(dialog.textContent,/Kitchen settings/);
  assert.ok([...dialog.querySelectorAll('select')].every(control=>control.disabled));
  reject(new Error('Shared storage temporarily unavailable'));await settle(card);
  assert.equal(root(card).querySelector('dialog[open]'),dialog);
  assert.match(dialog.textContent,/Shared storage temporarily unavailable/);
  assert.equal(card.setupFor('0_5').suction,'turbo');
  assert.equal(card.preferencesDirty,true);
  assert.equal(calls.filter(call=>call.action==='save_preferences').length,1);
  assert.ok(!calls.some(call=>call.action==='control'));
});
