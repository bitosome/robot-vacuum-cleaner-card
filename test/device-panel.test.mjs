import assert from 'node:assert/strict';
import {after, afterEach, test} from 'node:test';
import {Window} from 'happy-dom';

// Exercise the shipped card using mock HA state only: no physical robot commands.
const browser = new Window({url: 'http://device-panel.test/'});
for (const key of ['window','document','HTMLElement','Element','ShadowRoot','Document','CSSStyleSheet','customElements','Event','CustomEvent','MutationObserver','Node','HTMLInputElement','HTMLSelectElement','KeyboardEvent']) {
  Object.defineProperty(globalThis, key, {configurable:true, value:key==='window' ? browser : browser[key]});
}
await import('../dist/robot-vacuum-cleaner-card.js');
const entity = (state, attributes={}) => ({state,attributes});
const caps = {
  supported:true, current_map:0, robot_rooms:[{id:'0_1',name:'Living room',segment:1}], room_targets:[],
  modes:[{value:'vacuum',label:'Vacuum'}], suction:['quiet','max'], water:[], routes:[], repeats:[1],
  defaults:{mode:'vacuum',suction:'quiet',repeat:1},
  device_entities:{volume:'number.robot_volume',selected_map:'select.robot_map',dnd_start:'time.robot_dnd_start',last_clean_end:'sensor.robot_last_clean_end'},
};
const settle = async card => {
  for (let i=0;i<8;i++) { await card.updateComplete; await Promise.resolve(); }
};
async function fixture(reject=true) {
  const calls=[];
  const card=document.createElement('robot-vacuum-cleaner-card');
  card.setConfig({type:'custom:robot-vacuum-cleaner-card',entity:'vacuum.robot'});
  card.hass={
    services:{robot_cleaner_queue:{control:{},get_capabilities:{},device_control:{}}},
    states:{
      'vacuum.robot':entity('docked'),
      'sensor.robot_cleaner_queue':entity('idle',{control_version:5}),
      'number.robot_volume':entity('40',{min:0,max:100,step:1}),
      'select.robot_map':entity('Ground floor',{options:['Ground floor','Upstairs']}),
      'time.robot_dnd_start':entity('22:00:00'),
      'sensor.robot_last_clean_end':entity('2026-10-13T06:05:00+00:00'),
    },
    callWS:async()=>({response:structuredClone(caps)}),
    callService:async(domain,service,data)=>{
      calls.push({domain,service,data:structuredClone(data)});
      if (reject) throw new Error('The robot rejected this setting.');
    },
  };
  document.body.append(card); await settle(card);
  card.shadowRoot.querySelector('[data-nav="settings"]').click(); await settle(card);
  return {card,calls};
}
afterEach(()=>{for(const card of [...document.body.children]) card.remove();});
after(async()=>{await browser.happyDOM.abort();browser.close();});

for (const [control,changed,expected] of [
  ['selected_map','Upstairs','Ground floor'],
  ['volume','80','40'],
  ['dnd_start','23:30','22:00'],
]) test(`a rejected ${control} change restores the confirmed setting`,async()=>{
  const {card,calls}=await fixture();
  const input=card.shadowRoot.querySelector(control==='volume'?'.volume-control input':`[data-device="${control}"]`);
  input.value=changed; input.dispatchEvent(new Event('change',{bubbles:true})); await settle(card);
  assert.equal(calls.length,1);
  assert.equal(calls[0].domain,'robot_cleaner_queue');
  assert.equal(calls[0].service,'device_control');
  assert.equal(calls[0].data.control,control);
  assert.equal(calls[0].data.value,control==='volume'?Number(changed):changed);
  assert.equal(input.value,expected);
  assert.match(card.shadowRoot.querySelector('.device-dialog').textContent,/robot rejected/);
});

test('a setting changes its display only when Home Assistant confirms the new value',async()=>{
  const {card,calls}=await fixture(false);
  const input=card.shadowRoot.querySelector('[data-device="selected_map"]');
  input.value='Upstairs';input.dispatchEvent(new Event('change',{bubbles:true}));await settle(card);
  assert.equal(calls.length,1);
  assert.equal(input.value,'Ground floor');
  card.hass={...card.hass,states:{...card.hass.states,'select.robot_map':entity('Upstairs',{options:['Ground floor','Upstairs']})}};
  await settle(card);
  assert.equal(input.value,'Upstairs');
});

test('device panel X restores its opener, keeps native dialog semantics and does not send a command',async()=>{
  const {card,calls}=await fixture();
  const root=card.shadowRoot,dialog=root.querySelector('.device-dialog');
  const close=root.querySelector('[title="Close"]');
  assert.equal(dialog.classList.contains('family-dialog'),true);
  assert.equal(close.querySelector('ha-icon').icon,'mdi:close');
  assert.equal(close.title,'Close');
  close.click();await settle(card);
  assert.equal(dialog.open,false);
  assert.equal(root.activeElement,root.querySelector('[data-nav="settings"]'));
  assert.equal(calls.length,0);
});

test('device panel closes on removal and cannot reopen after a pending render',async()=>{
  const {card,calls}=await fixture();
  const root=card.shadowRoot,dialog=root.querySelector('.device-dialog');
  card.remove();await settle(card);
  assert.equal(dialog.open,false);
  document.body.append(card);await settle(card);
  root.querySelector('[data-nav="settings"]').click();card.remove();await settle(card);
  assert.equal(dialog.open,false);
  assert.equal(calls.length,0);
});

test('telemetry keeps the shared dialog and focus stable; a late setting response cannot close a reopened panel',async()=>{
  const {card,calls}=await fixture(false),root=card.shadowRoot;
  const dialog=root.querySelector('dialog'),input=root.querySelector('.volume-control input');
  input.focus();
  card.hass={...card.hass,states:{...card.hass.states,'number.robot_volume':entity('45',{min:0,max:100,step:1})}};
  await settle(card);
  assert.equal(root.querySelector('dialog'),dialog);
  assert.equal(root.activeElement,input);
  let reject;
  card.hass={...card.hass,callService:()=>new Promise((_,no)=>{reject=no;})};
  input.value='80';input.dispatchEvent(new Event('change',{bubbles:true}));await settle(card);
  root.querySelector('dialog [title=Close]').click();await settle(card);
  assert.equal(root.querySelector('dialog'),null);
  root.querySelector('[data-nav="settings"]').click();await settle(card);
  const reopened=root.querySelector('dialog');
  // The slider that waits keeps its focus, says that it is unavailable and takes no second command.
  const waiting=root.querySelector('.volume-control input');
  assert.equal(waiting.getAttribute('aria-disabled'),'true');
  waiting.value='10';waiting.dispatchEvent(new Event('change',{bubbles:true}));await settle(card);
  assert.equal(waiting.value,'45');
  assert.equal(root.querySelector('[data-device="selected_map"]').disabled,true,'The other settings wait with it');
  reject(new Error('Setting refused'));await settle(card);
  assert.equal(root.querySelector('dialog'),reopened);
  assert.equal(root.querySelector('.volume-control input').disabled,false);
  assert.equal(root.querySelector('.volume-control input').getAttribute('aria-disabled'),'false');
  assert.equal(root.querySelector('.volume-control input').value,'45');
  assert.match(reopened.textContent,/Setting refused/);
  assert.equal(calls.length,0);
});

test('the last clean time follows the HA profile clock and server time zone, not the browser',async()=>{
  const {card,calls}=await fixture(false);
  card.hass={...card.hass,locale:{language:'en-GB',time_format:'12'},config:{time_zone:'Europe/Tallinn'}};
  card.shadowRoot.querySelector('dialog [title=Close]')?.click(); await settle(card);
  card.shadowRoot.querySelector('[data-nav="status"]').click(); await settle(card);
  const row=[...card.shadowRoot.querySelectorAll('dialog .family-group .family-fact')].find(row=>/Last clean ended/.test(row.textContent));
  assert.ok(row); assert.match(row.textContent,/13 Oct 2026, 9:05\s?am/i);
  assert.equal(calls.length,0);
});

test('every setting is a row with its disc first, and an on/off setting is a switch',async()=>{
  const {card,calls}=await fixture(false);
  caps.device_entities.child_lock='switch.robot_child_lock';
  try {
    card.hass={...card.hass,states:{...card.hass.states,'switch.robot_child_lock':entity('off')}};
    await card.readCapabilities(); await settle(card);
    const rows=[...card.shadowRoot.querySelectorAll('dialog[open] .family-group > *')];
    assert.equal(rows.length,4);
    for(const row of rows) assert.ok(row.querySelector('.family-row-disc ha-icon').icon,'Every row has an icon');
    const toggle=rows.find(row=>/Child lock/.test(row.textContent));
    assert.ok(toggle.matches('button[role="switch"]')); assert.equal(toggle.getAttribute('aria-checked'),'false');
    assert.doesNotMatch(toggle.textContent,/\b(On|Off)\b/);
    toggle.click(); await settle(card);
    assert.deepEqual(calls.map(call=>[call.data.control,call.data.value]),[['child_lock','on']]);
  } finally { delete caps.device_entities.child_lock; }
});

test('the volume follows the thumb, sends one command when it is let go and keeps its bounds',async()=>{
  const {card,calls}=await fixture(false),root=card.shadowRoot;
  const input=root.querySelector('.volume-control input'),shown=()=>root.querySelector('.volume-control .family-range-value').textContent.trim();
  assert.deepEqual([input.min,input.max,input.step],['0','100','1']);
  assert.ok(root.querySelector('.volume-control .family-row-disc ha-icon').icon);
  let answer;
  card.hass={...card.hass,callService:(domain,service,data)=>{calls.push(data);return new Promise(done=>{answer=done;});}};await settle(card);
  for(const step of ['50','60','70']){input.value=step;input.dispatchEvent(new Event('input',{bubbles:true}));await settle(card);assert.equal(shown(),`${step}%`);}
  assert.equal(calls.length,0,'Dragging sends nothing');
  input.value='70';input.dispatchEvent(new Event('change',{bubbles:true}));await settle(card);
  assert.deepEqual(calls.map(data=>[data.control,data.value]),[['volume',70]]);
  assert.equal(shown(),'70%','The chosen value stays while the robot confirms it');
  assert.equal(input.closest('.family-range').getAttribute('aria-busy'),'true');
  input.value='20';input.dispatchEvent(new Event('change',{bubbles:true}));await settle(card);
  assert.equal(calls.length,1);
  card.hass={...card.hass,states:{...card.hass.states,'number.robot_volume':entity('70',{min:0,max:100,step:1})}};
  answer();await settle(card);
  assert.equal(shown(),'70%');assert.equal(input.closest('.family-range').getAttribute('aria-busy'),'false');
});

test('a dialog page has its rows on a group, its note under them and no footer without a button',async()=>{
  const {card}=await fixture(false),root=card.shadowRoot;
  const page=()=>root.querySelector('dialog[open] .dialog-page');
  assert.ok(page().querySelector(':scope > .family-surface.family-group'));
  assert.equal(page().querySelector(':scope > .family-group + .family-hint').textContent,'Changes apply to the robot immediately.');
  assert.equal(root.querySelector('dialog[open] footer'),null);
  // A tap on the name reaches its field.
  for(const field of root.querySelectorAll('dialog[open] [data-device]')){
    assert.ok(field.matches('.family-input'));
    assert.ok(page().querySelector(`label[for="${field.id}"]`),`${field.id} has its row as label`);
  }
  root.querySelector('dialog [title=Close]').click();await settle(card);
  root.querySelector('[data-nav="status"]').click();await settle(card);
  assert.ok(page().querySelector(':scope > .family-surface.family-group .family-facts .family-fact'));
  assert.equal(root.querySelector('dialog[open] footer'),null);
  assert.doesNotMatch(root.querySelector('dialog[open]').textContent,/Live state from Home Assistant/);
});
