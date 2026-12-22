/** Actual shipped UI functions in a modeled DOM; this is not browser layout testing. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {createClient,projectRoot} from './helpers/client-harness.mjs';
import '../public/rules.js';
const read = p => fs.readFileSync(path.join(projectRoot,p),'utf8');
const html = read('public/index.html');
function restore(c, names) {
 for(const name of names){
  const match=html.match(new RegExp('  function '+name+'\\([^]*?\\n  }'));
  assert.ok(match,name);c.evaluate(match[0]);
 }
}
function model() {
 const nodes=new Map(),windowHandlers={};
 const element=(tag='DIV')=>{
  const classes=new Set();
  return {tagName:tag.toUpperCase(),className:'',dataset:{},value:'',checked:false,hidden:false,attrs:{},children:[],listeners:{},innerHTML:'',textContent:'',
   classList:{add:(...xs)=>xs.forEach(x=>classes.add(x)),remove:(...xs)=>xs.forEach(x=>classes.delete(x)),contains:x=>classes.has(x),toggle:(x,on)=>on?classes.add(x):classes.delete(x)},
   style:{setProperty(){}},setAttribute(k,v){this.attrs[k]=v;},getAttribute(k){return this.attrs[k];},
   addEventListener(k,fn){this.listeners[k]=fn;},appendChild(x){this.children.push(x);},
   insertAdjacentHTML(_,x){this.innerHTML+=x;},querySelector(){return this.children[0]||null;},querySelectorAll(){return [];},
   focus(){doc.activeElement=this;}
  };
 };
 const doc={body:element(),activeElement:null,querySelectorAll:()=>[],createElement:element,addEventListener(){},
  getElementById(id){if(!nodes.has(id)){const e=element(/Button|Toggle$/.test(id)?'BUTTON':'DIV');e.id=id;nodes.set(id,e);}return nodes.get(id);}
 };
 for(const id of ['openingScreen','titleScreen','modalBackdrop'])doc.getElementById(id).classList.add('hidden');
 const c=createClient({}, {document:doc,requestAnimationFrame:fn=>{fn();return 1;},addEventListener:(name,fn)=>{windowHandlers[name]=fn;}});
 c.evaluate(read('public/pixel-text.js'));
 c.evaluate(read('public/pixel-art.js'));
 c.evaluate('state=createFreshState();');
 restore(c,['cacheElements','showOpeningScreen','showTitleScreen','hideTitleScreen','setTitleMode','bindEvents','closeModal']);
 c.evaluate('cacheElements();');
 return {c,doc,nodes,element,windowHandlers};
}

test('Bitmap damage retains exact values and uses sharp integer-sized cells',()=>{
 const context={};context.globalThis=context;vm.runInNewContext(read('public/pixel-text.js'),context);
 for(const label of ['-125','+80','🛡 15','+30 mana','LAVA','FOCUS','FROZEN','DODGE','REVIVE','KO','BUFF','Stunned']){
  const result=context.AetherPixelText.html(label);
  assert.match(result,/shape-rendering="crispEdges"/);assert.ok(result.includes(`aria-label="${label}"`));assert.match(result,/height="14"/);assert.match(result,/<path fill="currentColor" d="M/);
 }
 assert.match(context.AetherPixelText.html('<x>"'),/aria-label="&lt;x&gt;&quot;"/);
 assert.doesNotMatch(context.AetherPixelText.html('<x>"'),/<x>/);
 assert.doesNotMatch(read('public/pixel-text.js'),/localStorage|fetch\(|setInterval|setTimeout|Math\.random/);
});

test('Popup renderer uses pixel text and keeps its age through successive board paints',()=>{
 const {c,doc}=model();
 c.evaluate('combat={elapsed:330,units:[],floating:[{kind:"crit",team:"enemy",text:"-125",x:2,y:3,createdAt:0,lastAt:0,expires:660}]};renderFloatingTexts();');
 const first=doc.getElementById('floatingLayer').innerHTML;
 assert.match(first,/aria-label="-125"/);assert.match(first,/--float-delay:-330ms/);
 c.evaluate('combat.elapsed=500;renderFloatingTexts();');assert.match(doc.getElementById('floatingLayer').innerHTML,/--float-delay:-500ms/);
 c.evaluate('combat.elapsed=661;renderFloatingTexts();');assert.equal(doc.getElementById('floatingLayer').innerHTML,'');
});

test('Opening Play reveals the existing mode selector without starting or saving a run',()=>{
 const {c,doc}=model();
 c.evaluate('titleHasSavedRun=true;state.mode="endless";setTitleMode("endless",true);showOpeningScreen();');
 const before=c.json('state');
 assert.equal(c.evaluate('openingScreenOpen()'),true);assert.equal(doc.getElementById('app').inert,true);
 c.evaluate('enterModeMenu();');
 assert.equal(c.evaluate('openingScreenOpen()'),false);assert.equal(doc.getElementById('titleScreen').classList.contains('hidden'),false);
 assert.equal(c.evaluate('titleSelectedMode'),'endless');assert.equal(doc.getElementById('titleContinueButton').hidden,false);
 assert.deepEqual(c.json('state'),before);assert.deepEqual(c.dump(),{});
 c.evaluate('hideTitleScreen();');assert.equal(c.evaluate('titleScreenOpen()'),false);assert.equal(doc.getElementById('app').inert,false);
 for(const mode of ['expedition','endless','hardcore','duel','online-queue','online-private'])assert.ok(html.includes(`data-title-mode="${mode}"`),mode);
});

test('Ordinary startup shows the splash; saved online sessions and invite links keep their existing flow',()=>{
 for(const kind of ['normal','resume','invite']){
  const {c}=model();
  c.evaluate(`loadGame=()=>null;loadOnlineSession=()=>(${kind==='resume'?'{roomCode:"ABC234"}':'null'});location.search=${JSON.stringify(kind==='invite'?'?room=ABC234&kind=party':'')};init();`);
  assert.equal(c.evaluate('openingScreenOpen()'),kind==='normal',kind);
  if(kind==='invite')assert.equal(c.evaluate('onlineNet.pendingJoinCode'),'ABC234');
 }
});

test('Settings use real audio toggles and changelog has a working Back action',()=>{
 const {c,doc}=model();
 c.evaluate('globalThis.musicStarts=0;globalThis.musicStops=0;startMusicLoop=()=>musicStarts++;stopMusicLoop=()=>musicStops++;showOpeningScreen();showOpeningSettings();');
 const music=doc.getElementById('openingMusicToggle'),sound=doc.getElementById('openingSoundToggle');
 music.listeners.click();assert.equal(c.evaluate('state.music'),false);assert.equal(music.attrs['aria-pressed'],'false');assert.equal(c.evaluate('musicStops'),1);
 music.listeners.click();assert.equal(c.evaluate('state.music'),true);assert.equal(c.evaluate('musicStarts'),1);
 sound.listeners.click();assert.equal(c.evaluate('state.sound'),false);assert.equal(sound.textContent,'Off');
 assert.deepEqual(c.dump(),{}); // Opening preferences must not create an unfinished save.
 c.evaluate('showOpeningChangelog();');assert.match(doc.getElementById('modalBody').innerHTML,/Frozen Pass/);
 const back=doc.getElementById('modalActions').children.at(-1);assert.equal(back.textContent,'Back');back.listeners.click();
 assert.equal(c.evaluate('openingScreenOpen()'),true);assert.equal(doc.getElementById('modalBackdrop').classList.contains('hidden'),true);
 c.evaluate('state.music=false;state.sound=false;');
 for(const mode of ['expedition','endless','hardcore','duel','online'])assert.deepEqual(c.json(`(({sound,music})=>({sound,music}))(createFreshState('${mode}'))`),{sound:false,music:false});
});

test('Keyboard Enter moves from splash to menu once and keeps focused button activation native',()=>{
 const {c,doc,windowHandlers}=model();c.evaluate('bindEvents();showOpeningScreen();globalThis.newRuns=0;beginFromTitle=()=>newRuns++;');
 doc.activeElement=doc.body;let prevented=0;
 windowHandlers.keydown({key:'Enter',preventDefault(){prevented++;}});
 assert.equal(c.evaluate('openingScreenOpen()'),false);assert.equal(c.evaluate('newRuns'),0);assert.equal(prevented,1);
 doc.activeElement=doc.getElementById('titleBackButton');windowHandlers.keydown({key:'Enter',preventDefault(){throw Error('Native button activation intercepted');}});
 assert.equal(c.evaluate('newRuns'),0);
});

test('Every spirit exposes its element on planning/combat sprites, benches and scouting',()=>{
 const {c,doc}=model();c.evaluate('combat={elapsed:0,focusTargets:{}};');
 for(const [key,def] of Object.entries(AetherRules.units)){
  const unit={defKey:key,star:1,combatId:key,team:'player',hp:100,maxHp:100,mana:0,manaMax:100,shield:0,alive:true};
  for(const expression of [`createPlanningUnitElement(${JSON.stringify(unit)})`,`createCombatUnitElement(${JSON.stringify(unit)})`]){
   const markup=c.evaluate(expression+'.innerHTML');assert.match(markup,/unit-type-badge/);assert.ok(markup.includes(def.element),key);
  }
 }
 c.evaluate('const testUnit=makeUnit("cinderCub");state.units[testUnit.id]=testUnit;state.bench[0]=testUnit.id;renderBench();state.enemyPreview=[{defKey:"cinderCub",star:1,pos:0}];renderEnemyList();');
 assert.match(doc.getElementById('benchList').children[0].innerHTML,/unit-type-badge/);
 assert.match(doc.getElementById('enemyList').innerHTML,/unit-type-badge/);
 assert.match(html,/commander-budget-note > span/);assert.doesNotMatch(html,/\.commander-budget-note span\s*\{/);
 assert.match(read('public/polish-theme.css'),/width:32px;height:32px;aspect-ratio:1/);
});

test('Biome-appropriate terrain/weather retain seed rotation, occupied cells, obstacles and buff nodes',()=>{
 const before={};before.globalThis=before;vm.runInNewContext(read('tests/fixtures/v9-rules-before-biome-polish.txt'),before);
 const terrains={emberFoundry:['lava'],verdantChasm:['brush','current'],frozenPass:['ice'],stormCoast:['current','brush'],moonlitRuins:['brush','current'],skyBastion:['current']};
 const weather={emberFoundry:['clear','night','solar','arcane'],verdantChasm:['clear','night','rain','arcane'],frozenPass:['clear','night','blizzard'],stormCoast:['clear','night','rain','arcane'],moonlitRuins:['night','arcane'],skyBastion:['clear','night','arcane']};
 const occupancy=a=>['lava','brush','ice','current'].flatMap(k=>a[k]).sort((a,b)=>a-b);
 const seen=new Set();
 for(let seed=1;seed<=100;seed++)for(let round=1;round<=30;round+=3){
  const old=JSON.parse(JSON.stringify(before.AetherRules.arenaForRound(round,seed))),a=AetherRules.arenaForRound(round,seed);seen.add(a.mapKey);
  assert.equal(a.mapKey,old.mapKey);assert.equal(a.segmentKey,old.segmentKey);assert.deepEqual(a.blocked,old.blocked);assert.deepEqual(a.nodes,old.nodes);assert.deepEqual(occupancy(a),occupancy(old));
  assert.ok(weather[a.mapKey].includes(a.weatherKey),`${a.mapKey}: ${a.weatherKey}`);
  for(const k of ['lava','brush','ice','current'])if(!terrains[a.mapKey].includes(k))assert.equal(a[k].length,0,`${a.mapKey}: ${k}`);
 }
 assert.equal(seen.size,6);
});
