import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import {createClient,projectRoot} from './helpers/client-harness.mjs';
import '../public/rules.js';
const read=p=>fs.readFileSync(path.join(projectRoot,p));
const data=JSON.parse(read('public/assets/animated/manifest.json'));
function runtime(reduce=false){
 const handlers={};const sandbox={document:{readyState:'loading',addEventListener:(event,fn)=>{handlers[event]=fn;}},matchMedia:()=>({matches:reduce}),performance:{now:()=>1900}};
 sandbox.globalThis=sandbox;vm.runInNewContext(read('public/animated-art-data.js').toString(),sandbox);vm.runInNewContext(read('public/animated-art.js').toString(),sandbox);
 return {motion:sandbox.AetherMotion,handlers};
}
function size(url){const b=read('public/'+url);assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');return [b.readUInt32BE(16),b.readUInt32BE(20)];}
test('Every roster ID has a 6-state, 6-frame RGBA animation sheet',()=>{
 assert.deepEqual(Object.keys(data.units).sort(),Object.keys(AetherRules.units).sort());assert.equal(data.states.length,6);
 for(const [key,url] of Object.entries(data.units)){assert.deepEqual(size(url),[240,240],key);assert.equal(read('public/'+url)[25],6,key);}
});
test('All inventory, elements, roles, commands and maps retain matching art',()=>{
 const c=createClient();const keys=[...Object.keys(c.json('ITEM_DEFS')),...AetherRules.elements,...c.json('ROLE_TYPES'),'freeze','shield','focus',...Object.keys(AetherRules.aoe)];
 for(const key of keys){assert.ok(data.icons[key],key);assert.deepEqual(size(data.icons[key]),[120,20],key);assert.deepEqual(size(data.icons[key].replace(/\.png$/,'-still.png')),[20,20]);}
 for(const url of Object.values(data.effects))assert.deepEqual(size(url),[240,40]);
 for(const url of Object.values(data.tiles))assert.deepEqual(size(url),[192,32]);
 for(const key of Object.keys(AetherRules.maps))assert.deepEqual(size('assets/pixel/tiles/'+key+'-0.png'),[32,32]);
 for(const key of Object.values(data.glyphs))assert.ok(data.icons[key],key);
});
test('Clock-driven actions do not restart at frame zero each board paint',()=>{
 const {motion}=runtime();motion.begin({});
 const u=Object.freeze({combatId:'a',x:2,y:3,alive:true,actionClass:'cast',actionUntil:1470});
 assert.equal(motion.pose(u,1000).frame,0);assert.equal(motion.pose(u,1240).frame,3);assert.equal(motion.pose(u,1460).frame,5);assert.equal(motion.pose(u,1500).action,'idle');
});
test('Movement interpolation is visual; snapshots and battle data stay unchanged',()=>{
 const {motion}=runtime();const battle=Object.freeze({elapsed:0});motion.begin(battle);
 const a=Object.freeze({combatId:'a',x:2,y:3,alive:true});const b=Object.freeze({...a,x:3});
 motion.pose(a,0);assert.equal(motion.pose(b,100).x,-100);const half=motion.pose(b,210);assert.equal(half.action,'walk');assert.equal(half.x,-50);assert.equal(motion.pose(b,350).x,0);
 assert.deepEqual(b,{combatId:'a',x:3,y:3,alive:true});assert.deepEqual(battle,{elapsed:0});motion.begin({});assert.equal(motion.pose(b,400).x,0);
});
test('Defeat frames expire without keeping a dead unit interactive',()=>{
 const {motion}=runtime();motion.begin({});const dead=Object.freeze({combatId:'d',x:0,y:0,alive:false});
 assert.equal(motion.pose(dead,100).action,'defeat');assert.equal(motion.pose(dead,550).frame,5);assert.equal(motion.pose(dead,650).hidden,true);
 assert.match(read('public/index.html').toString(),/ghost = document.createElement\("span"\)/);
 assert.match(read('public/animated-theme.css').toString(),/defeated-visual\{pointer-events:none/);
});
test('Reduced motion freezes frames, removes interpolation and omits effects',()=>{
 const {motion}=runtime(true);motion.begin({});motion.pose({combatId:'a',x:0,y:0,alive:true},0);
 const v=motion.pose({combatId:'a',x:1,y:1,alive:true,actionClass:'cast',actionUntil:800},700);
 assert.equal(v.frame,0);assert.equal(v.x,0);assert.equal(v.y,0);assert.equal(motion.effectHtml('Fire',3),'');
});
test('Loaded sheets activate animation; failed sheets leave the original still',()=>{
 const {handlers}=runtime();const classes=new Set();const target={classList:{contains:c=>c==='motion-loader'},parentElement:{classList:{add:c=>classes.add(c),remove:c=>classes.delete(c)}}};
 handlers.load({target});assert.ok(classes.has('motion-ready'));handlers.error({target});assert.ok(!classes.has('motion-ready'));
 assert.match(runtime().motion.unitHtml('cinderCub','ORIGINAL'),/motion-still">ORIGINAL/);
});
test('Actual client helper keeps custom-image priority and no save writes',()=>{
 const c=createClient();c.evaluate('globalThis.AetherArt='+read('public/assets/pixel/manifest.json'));c.evaluate('globalThis.AetherMotion={unitHtml:()=>"ANIMATED",data:{icons:{}}}');
 assert.equal(c.evaluate("unitVisualHtml('cinderCub','🔥')"),'ANIMATED');
 c.evaluate('CUSTOM_ASSETS.unitImages.cinderCub="my-art.png"');assert.match(c.evaluate("unitVisualHtml('cinderCub','🔥')"),/src="my-art.png"/);assert.deepEqual(c.dump(),{});
});
test('Actual combat markup retains team identity, health, mana and the clickable unit',()=>{
 const elements=[];
 const document={querySelectorAll:()=>[],getElementById:()=>null,createElement:tag=>{
  const element={tag,dataset:{},style:{setProperty(){}},innerHTML:'',listeners:{},addEventListener(name,fn){this.listeners[name]=fn;},insertAdjacentHTML(_,html){this.innerHTML+=html;}};elements.push(element);return element;
 }};
 const c=createClient({}, {document});c.evaluate('globalThis.AetherArt='+read('public/assets/pixel/manifest.json'));
 c.evaluate('state=createFreshState();combat={elapsed:1000,focusTargets:{}};');
 // Inject only the presentation interface. Run the shipped rendering function.
 const u={combatId:'render-test',defKey:'cinderCub',team:'player',sourceId:'p1',star:2,hp:80,maxHp:100,mana:25,manaMax:100,shield:10,alive:true,actionClass:'attack',actionUntil:1260};
 c.evaluate('globalThis.AetherMotion={data:{icons:{}},unitHtml:(_key,still)=>still,effectHtml:()=>"<span class=verified-effect></span>"}');
 c.evaluate('createCombatUnitElement('+JSON.stringify(u)+', {action:"attack",frame:2})');
 const element=elements.at(-1);assert.equal(element.tag,'button');assert.equal(element.dataset.combatId,'render-test');assert.equal(typeof element.listeners.click,'function');
 assert.match(element.innerHTML,/YOU/);assert.match(element.innerHTML,/health-bar player-health/);assert.match(element.innerHTML,/width:80%/);assert.match(element.innerHTML,/width:25%/);assert.match(element.innerHTML,/verified-effect/);
});
test('Protected client functions match the baseline or documented polish and skill changes',()=>{
 const protectedFunctions=JSON.parse(read('tests/fixtures/v10-animation-protected-functions.json'));
 const c=createClient();
 const hosting=JSON.parse(read('tests/fixtures/v10-hosting-approved-functions.json'));
 assert.deepEqual(Object.keys(hosting).sort(),['onlineServerUrl','connectOnline'].sort());
 const bonds=JSON.parse(read('tests/fixtures/v10-bonds-approved-functions.json'));
 assert.deepEqual(Object.keys(bonds).sort(),['renderTraits','typeBondDetailHtml','applyBattleStartEffects','updateBattle','performBasicAttack','applyDamageAmount','killUnit','finishBattle'].sort());
 const elemental=JSON.parse(read('tests/fixtures/v10-elemental-approved-functions.json'));
 assert.deepEqual(Object.keys(elemental).sort(),['applyBattleStartEffects','updateBattle','performBasicAttack','typeBondDetailHtml'].sort());
 const approved=JSON.parse(read('tests/fixtures/v10-polish-approved-functions.json'));
 const skills=JSON.parse(read('tests/fixtures/v10-skills-approved-functions.json'));
 assert.deepEqual(Object.keys(skills).sort(),['makeUnit','normalizeUnitCollection','generateEnemy','createPlanningUnitElement','renderSelected','unitDetailHtml','inspectCombatUnit','applyHardcoreCasualtiesToSnapshot','showAwakening','buildCombatUnit','beginCombatFromEntries','updateBattle'].sort());
 assert.deepEqual(Object.keys(approved).sort(),['createFreshState','titleScreenOpen','showCommanderChoice','createPlanningUnitElement','renderFloatingTexts','renderBench','renderEnemyList','init'].sort());
 for(const [name,hash] of Object.entries(protectedFunctions)) {
  if(approved[name]) {assert.equal(approved[name].before,hash,name+' original hash');assert.ok(approved[name].reason);}
  const baselineHash=approved[name]?.after || hash;
  if(skills[name]) {assert.equal(skills[name].before,baselineHash,name+' polish-B hash');assert.ok(skills[name].reason);}
  const previous=skills[name]?.after || baselineHash;
  if(elemental[name]){assert.equal(elemental[name].before,previous,name+' balance-D hash');assert.ok(elemental[name].reason);}
  const previousE=elemental[name]?.after || previous;
  if(bonds[name]){assert.equal(bonds[name].before,previousE,name+' elemental-E hash');assert.ok(bonds[name].reason);}
  const previousF=bonds[name]?.after || previousE;
  if(hosting[name]){assert.equal(hosting[name].before,previousF,name+' bonds-F hash');assert.ok(hosting[name].reason);}
  assert.equal(crypto.createHash('sha256').update(c.evaluate(name+'.toString()')).digest('hex'),hosting[name]?.after || previousF,name);
 }
});
test('Animation code installs no network, storage or simulation timers',()=>{
 assert.doesNotMatch(read('public/animated-art.js').toString(),/localStorage|sessionStorage|Math\.random|setInterval|setTimeout|WebSocket|fetch\(/);
});
test('New stylesheet, catalog, gallery and local asset references are complete',()=>{
 for(const file of ['public/animated-theme.css','public/animated-art.js','public/art-gallery.html','public/index.html']){
  for(const match of read(file).toString().matchAll(/assets\/(?:animated|pixel)\/[\w/.-]+\.png/g))assert.ok(fs.existsSync(path.join(projectRoot,'public',match[0])),match[0]);
 }
});
