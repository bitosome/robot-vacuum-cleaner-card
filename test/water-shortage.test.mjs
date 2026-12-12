import assert from 'node:assert/strict';
import {after,afterEach,test} from 'node:test';
import {Window} from 'happy-dom';

// Actual release bundle with synthetic server-owned evidence. A confirmed mopping pass
// proves floor coverage; only the robot's own tank report says whether water ran out.
// No physical robot commands or production identifiers are used.
const browser=new Window({url:'http://water-shortage.test/',width:390,height:844});
for(const key of ['window','document','HTMLElement','Element','ShadowRoot','Document','CSSStyleSheet','customElements','Event','CustomEvent','MutationObserver','Node','HTMLInputElement','HTMLSelectElement']) Object.defineProperty(globalThis,key,{configurable:true,value:key==='window'?browser:browser[key]});
await import('../dist/robot-vacuum-cleaner-card.js');
const vacuum='vacuum.rover',runId='synthetic-water-run';
const entity=(state,attributes={})=>({state,attributes});
const setup={mode:'vacuum_mop',suction:'balanced',water:'medium',route:'standard',repeat:1};
const plan=['Kitchen','Office','Hall'].map((name,index)=>({id:`0_${index+1}`,name,setup:{...setup}}));
const stages=plan.map((room,room_index)=>({target:room.id,mode:'vacuum_mop',room_index,pass_index:0,repeat_index:0}));
const capabilities={supported:true,current_map:0,robot_rooms:plan.map((room,index)=>({id:room.id,name:room.name,segment:index+1})),room_targets:[],
  modes:[{value:'vacuum'},{value:'vacuum_mop'}],suction:['balanced'],water:['medium'],routes:['standard'],repeats:[1],defaults:setup,
  saved_preset:{source:'rooms',revision:1,map_id:0,presets:[],setup:{},rooms:[]}};
const attrs={vacuum,run_id:runId,mode:'manual',control_version:6,execution_version:3,targets:plan.map(room=>room.id),setup:{rooms:plan},stages,current_index:2,completed:2,
  floor_cleaning_complete:false,waiting_for_dock:false,recovery_ready:false,pending_command:'',dock_status:'charging',
  run_history_version:1,history_revision:1,last_run:{run_id:runId,state:'attention',completed_count:2,stage_count:3}};
const shortageAt=1791872000;
const run=(marks={})=>({run_id:runId,vacuum,state:'attention',assigned_at:1791871200,rooms:plan.map(({id,name})=>({id,name})),
  stages:stages.map((stage,index)=>({...stage,index,state:index<2?'completed':'attention',...(index<2?{finished_at:1791871500+index*600}:{reason:'Clean-water tank empty.'}),...(marks[index]?{water_shortage_at:marks[index]}:{})})),
  faults:[{at:shortageAt,resolved_at:null,source:'water',code:'water_shortage',message:'Robot water tank empty',room_id:'0_2'}],interruptions:[]});
const settle=async card=>{for(let i=0;i<15;i++){await card.updateComplete;await Promise.resolve();}};
async function fixture({history=run({1:shortageAt}),attributes={},job=false,phase='attention'}={}) {
  const card=document.createElement('robot-vacuum-cleaner-card');card.style.width='390px';
  card.setConfig({type:'custom:robot-vacuum-cleaner-card',entity:vacuum,queue_entity:'sensor.queue',status_entity:'sensor.status',cleaning_entity:'binary_sensor.cleaning'});
  card.hass={locale:{language:'en-GB'},config:{time_zone:'Europe/Tallinn'},services:{robot_cleaner_queue:{control:{},get_capabilities:{},get_history:{},save_preset:{}}},states:{
    [vacuum]:entity(job?'cleaning':'docked',{supported_features:8192|4|8|16,battery_level:84}),
    'sensor.queue':entity(phase,{...attrs,...attributes}),'sensor.status':entity(job?'segment_cleaning':'charging'),'binary_sensor.cleaning':entity(job?'on':'off'),
  },async callWS(message){return {response:structuredClone(message.service==='get_history'?{history_revision:1,last_run:history,previous_runs:[]}:capabilities)};},async callService(){throw new Error('No motion or mutation expected');}};
  document.body.append(card);await settle(card);return card;
}
const root=card=>card.shadowRoot;
const room=(card,id)=>root(card).querySelector(`[data-room="${id}"]`);
const tile=(card,id)=>room(card,id).closest('.room');
const stage=(card,index)=>root(card).querySelector(`.sequence-activity [data-history-stage="${index}"]`);
afterEach(()=>{for(const card of [...document.body.children])card.remove();});
after(async()=>{await browser.happyDOM.abort();browser.close();});

test('a confirmed mopping pass that ran out of water says so on its room tile and in the activity log',async()=>{
  const card=await fixture();
  assert.deepEqual(plan.map(({id})=>room(card,id).querySelector('.room-state').textContent.trim()),['Cleaned','Cleaned · water ran out','Not completed']);
  assert.equal(tile(card,'0_2').classList.contains('water-short'),true);
  assert.equal(tile(card,'0_2').classList.contains('done'),true,'The pass is still confirmed');
  assert.equal(room(card,'0_2').querySelector('.room-protected ha-icon').icon,'mdi:water-alert-outline');
  assert.match(room(card,'0_2').getAttribute('aria-label'),/cleaned · water ran out/);
  assert.equal(tile(card,'0_1').classList.contains('water-short'),false);
  assert.equal(room(card,'0_1').querySelector('.room-protected ha-icon').icon,'mdi:check');
  assert.match(stage(card,1).textContent,/Vacuum & mop · Done/);
  assert.match(stage(card,1).querySelector('.activity-water').textContent,/Water ran out/);
  assert.match(stage(card,1).querySelector('.activity-water time').title,/Robot water tank empty: 13 Oct 2026, 0?9:13/);
  assert.equal(stage(card,1).dataset.tone,'warning');
  assert.equal(stage(card,1).querySelector('.activity-status-icon').icon,'mdi:water-alert-outline');
  assert.match(stage(card,1).title,/Mopping after that ran without water/);
  assert.equal(stage(card,0).dataset.tone,'success');
  assert.equal(stage(card,0).querySelector('.activity-water'),null);
  assert.match(root(card).querySelector('.activity-faults').textContent,/Robot water tank empty · Office/);
});

test('rooms without a server-recorded shortage are never marked, and a vacuum pass needs no water',async()=>{
  const plain=await fixture({history:run()});
  assert.equal(root(plain).querySelectorAll('.water-short,.activity-water').length,0);
  plain.remove();
  const history=run({0:shortageAt});history.stages[0].mode='vacuum';
  const vacuumOnly=await fixture({history});
  assert.equal(root(vacuumOnly).querySelectorAll('.water-short,.activity-water').length,0);
  vacuumOnly.remove();
  const other=await fixture({attributes:{run_id:'a-later-run'}});
  assert.equal(root(other).querySelectorAll('.room.water-short').length,0,'An earlier run cannot mark the rooms of the sequence on screen');
});

test('a live warning appears only while the robot mops with an empty tank',async()=>{
  const notice=card=>root(card).querySelector('.robot-water');
  const settings=mode=>({robot_water_shortage:true,robot_settings:{mode,suction:'max',water:'high',route:'standard'}});
  const mopping=await fixture({job:true,attributes:settings('vac_and_mop')});
  assert.match(notice(mopping).textContent,/water tank is empty, so it is mopping without water/);
  mopping.remove();
  for(const [name,options] of Object.entries({
    'vacuum only':{job:true,attributes:settings('vacuum')},
    'docked':{job:false,attributes:settings('vac_and_mop')},
    'tank has water':{job:true,attributes:{...settings('vac_and_mop'),robot_water_shortage:false}},
    'older companion':{job:true,attributes:{robot_settings:{mode:'vac_and_mop'}}}})) {
    const card=await fixture(options);
    assert.equal(notice(card),null,name);card.remove();
  }
});
