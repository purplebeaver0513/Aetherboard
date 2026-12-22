/** Skill/awakening regression tests run the shipped combat code and shared catalog. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {createClient,projectRoot} from './helpers/client-harness.mjs';
import '../public/rules.js';
import '../public/skill-catalog.js';
const R=globalThis.AetherRules,S=globalThis.AetherSkills;
const read=p=>fs.readFileSync(path.join(projectRoot,p),'utf8');
const flatMap={round:1,mapKey:'verdantChasm',weatherKey:'clear',blocked:[],lava:[],brush:[],ice:[],current:[],nodes:{}};
function arena(key='cinderCub',awakening=null,choice='primary') {
 const c=createClient();
 c.evaluate(`state=createFreshState();state.phase='battle';state.mapState=${JSON.stringify(flatMap)};
  combat={units:[],elapsed:1000,rng:mulberry32(123),floating:[],mapState:state.mapState,skillEffects:[],skillEffectSequence:0,ended:false,maxTime:45000};
  var entries=[{id:'caster',defKey:${JSON.stringify(key)},star:2,awakening:${JSON.stringify(awakening)},skillChoice:${JSON.stringify(choice)},items:[],pos:27},
   {id:'ally1',defKey:'thornling',star:1,awakening:null,items:[],pos:28},
   {id:'ally2',defKey:'ripplefin',star:1,awakening:null,items:[],pos:35},
   {id:'ally3',defKey:'sparkit',star:1,awakening:null,items:[],pos:36}];
  var foes=[{id:'enemy1',defKey:'cinderCub',star:1,awakening:null,items:[],pos:19},
   {id:'enemy2',defKey:'thornling',star:1,awakening:null,items:[],pos:20},
   {id:'enemy3',defKey:'gloomimp',star:1,awakening:null,items:[],pos:11}];
  var bonuses=calculateTeamBonuses(entries),enemyBonuses=calculateTeamBonuses(foes);
  combat.units=[...entries.map(u=>buildCombatUnit(u,'player',u.pos,bonuses,()=>.5)),...foes.map(u=>buildCombatUnit(u,'enemy',u.pos,enemyBonuses,()=>.5))];
  combat.units.forEach((u,i)=>{u.combatId=u.sourceId;u.hp=u.maxHp*(i<4?.5:1);if(i>=4){u.hp=100000;u.maxHp=100000;}});
  var caster=combat.units[0],target=combat.units[4];caster.mana=caster.manaMax;
 `);
 return c;
}
function ready(c) {c.evaluate('combat.elapsed+=2000;caster.castLock=0;caster.stunnedUntil=0;caster.mana=caster.manaMax;');}

test('All 56 spirits have exactly two named mana skills and one elemental ultimate',()=>{
 assert.equal(Object.keys(S.roster).length,56);
 assert.equal(new Set(Object.values(S.roster).map(u=>u.alternate.name)).size,56);
 assert.ok(new Set(Object.values(S.roster).map(u=>u.alternate.recipe)).size>=24);
 for(const [key,loadout] of Object.entries(S.roster)) {
  assert.deepEqual(Object.keys(loadout),['primary','alternate','ultimate']);
  assert.equal(loadout.primary.name,R.units[key].ability);assert.equal(loadout.primary.text,R.units[key].abilityText);
  assert.notEqual(loadout.primary.name,loadout.alternate.name,key);
  for(const skill of Object.values(loadout)){assert.equal(skill.mana,R.units[key].manaMax);assert.ok(skill.pattern);assert.ok(skill.text);}
 }
 assert.deepEqual(Object.keys(S.awakenings),['force','guard','renewal','ascendance']);
});

test('New normalization accepts only supported choices and rejects one-star new awakenings',()=>{
 const c=createClient();c.evaluate(`state=createFreshState();state.units={a:{id:'a',defKey:'cinderCub',star:2,awakening:'renewal',skillChoice:'alternate',ultimateUsed:true,items:[]},b:{id:'b',defKey:'thornling',star:1,awakening:'ascendance',skillChoice:'hacked',items:[]}};normalizeUnitCollection(state);`);
 assert.equal(c.evaluate('state.units.a.awakening'),'renewal');assert.equal(c.evaluate('state.units.a.skillChoice'),'alternate');
 assert.equal(c.evaluate('"ultimateUsed" in state.units.a'),false);assert.equal(c.evaluate('state.units.b.awakening'),null);assert.equal(c.evaluate('"skillChoice" in state.units.b'),false);
 for(const old of ['force','guard'])assert.equal(S.normalizeAwakening(old,1),old);
 assert.equal(S.normalizeChoice(null),'primary');assert.equal(S.normalizeChoice('<script>'),'primary');
});

test('An equipped skill persists through V9 save, online snapshot and Local Duel snapshot normalization',()=>{
 const c=createClient();c.evaluate('state=createFreshState();var owned=makeUnit("cinderCub",2,{awakening:"renewal"});state.units[owned.id]=owned;state.board[35]=owned.id;renderSelected=()=>{};');
 const id=c.evaluate('owned.id');assert.equal(c.evaluate(`chooseUnitSkill('${id}','alternate')`),true);
 const reloaded=createClient(c.dump());reloaded.evaluate('state=loadGame();');
 assert.equal(reloaded.evaluate(`state.units['${id}'].skillChoice`),'alternate');assert.equal(reloaded.evaluate(`state.units['${id}'].awakening`),'renewal');
 assert.equal(c.evaluate(`snapshotOnlinePlayer().units['${id}'].skillChoice`),'alternate');
 assert.equal(c.evaluate(`normalizePlayerSnapshot(snapshotActiveDuelPlayer()).units['${id}'].skillChoice`),'alternate');
 for(const code of ['state.phase="battle"','state.phase="waiting"','state.phase="planning";state.mode="online";state.online={locked:true}','state.mode="duel";state.duel={active:0,ready:[true,false]}']){
  c.evaluate(code);assert.equal(c.evaluate(`chooseUnitSkill('${id}','primary')`),false);
 }
 c.evaluate('state.phase="planning";state.mode="expedition";');assert.equal(c.evaluate(`chooseUnitSkill('${id}','primary')`),true);assert.equal(c.evaluate(`'skillChoice' in state.units['${id}']`),false);
 assert.equal(c.evaluate('chooseUnitSkill("not-owned","alternate")'),false);
});

test('Unlocked online planning restores new loadouts from the existing private save when server snapshot is absent',()=>{
 const c=createClient();
 const setup=`state=createFreshState('online','Tester');state.runSeed=123;state.round=6;state.draftComplete=true;
 onlineNet.playerId='test-player';onlineNet.token='fixture-token';onlineNet.room={code:'ABCD23',environmentSeed:123,round:6,status:'planning',kind:'duel',hardcore:false,players:[{id:'test-player',name:'Tester',hp:30,alive:true,drafted:true,locked:false}]};
 state.online={roomCode:'ABCD23',playerId:'test-player',kind:'duel'};`;
 c.evaluate(setup+`var u=makeUnit('cinderCub',2,{awakening:'ascendance',skillChoice:'alternate'});state.units[u.id]=u;state.board[35]=u.id;saveOnlineGameState();`);
 const restored=createClient(c.dump());restored.evaluate(setup);
 assert.equal(restored.evaluate('restoreOnlineGameState(onlineNet.room,onlineNet.room.players[0],null,false)'),true);
 assert.deepEqual(restored.json('Object.values(state.units).map(u=>[u.awakening,u.skillChoice])'),[['ascendance','alternate']]);
 assert.equal(restored.evaluate('state.phase'),'planning');
});

test('Four awakening choices remain permanent, ownership-checked and reload-safe',()=>{
 for(const choice of Object.keys(S.awakenings)) {
  const c=createClient();c.evaluate('state=createFreshState();var owned=makeUnit("thornling",2);state.units[owned.id]=owned;state.bench[0]=owned.id;');
  assert.equal(c.evaluate(`chooseAwakening(owned.id,'${choice}')`),true);
  assert.equal(c.evaluate(`chooseAwakening(owned.id,'${choice==='force'?'guard':'force'}')`),false);
  const restored=createClient(c.dump());restored.evaluate('state=loadGame();');assert.equal(restored.evaluate('Object.values(state.units)[0].awakening'),choice);
 }
 const c=createClient();c.evaluate('state=createFreshState();var owned=makeUnit("thornling",1);state.units[owned.id]=owned;state.bench[0]=owned.id;');
 assert.equal(c.evaluate('chooseAwakening(owned.id,"ascendance")'),false);
});

test('Merging keeps the surviving spirit’s skill and does not replace a permanent awakening at three stars',()=>{
 const c=createClient();c.evaluate(`state=createFreshState();processAwakeningQueue=()=>{};var a=makeUnit('cinderCub',2,{awakening:'renewal',skillChoice:'alternate'}),b=makeUnit('cinderCub',2),d=makeUnit('cinderCub',2);[a,b,d].forEach((u,i)=>{state.units[u.id]=u;state.bench[i]=u.id;});checkMerges('cinderCub',2);`);
 assert.equal(c.evaluate('a.star'),3);assert.equal(c.evaluate('a.awakening'),'renewal');assert.equal(c.evaluate('a.skillChoice'),'alternate');assert.equal(c.evaluate('Object.keys(state.units).length'),1);
});

test('Every original mana skill has exactly the same combat outcome through the new dispatcher',()=>{
 for(const key of Object.keys(R.units)) {
  const c=arena(key);c.evaluate('var savedUnits=deepClone(combat.units);castAbility(caster,target);');
  const expected=c.json('combat.units');
  c.evaluate('combat.units=deepClone(savedUnits);combat.floating=[];combat.rng=mulberry32(123);caster=combat.units[0];target=combat.units[4];castSelectedAbility(caster,target);');
  const actual=c.json('combat.units.map(({lastSkillName,...rest})=>rest)');assert.deepEqual(actual,expected,key);
 }
});

test('All 56 alternate skills resolve on real combat units, consume mana and emit their correct animation',()=>{
 for(const key of Object.keys(R.units)) {
  const c=arena(key,null,'alternate');assert.equal(c.evaluate('castSelectedAbility(caster,target)'),true,key);
  assert.equal(c.evaluate('caster.castLock'),360);assert.ok(c.evaluate('caster.mana<caster.manaMax'),key);
  assert.equal(c.evaluate('caster.lastSkillName'),S.roster[key].alternate.name);
  assert.equal(c.evaluate('combat.skillEffects[0].pattern'),S.roster[key].alternate.pattern);
  assert.equal(c.evaluate('combat.units.every(u=>[u.hp,u.maxHp,u.mana,u.shield,u.x,u.y].every(Number.isFinite)&&u.hp>=0&&u.hp<=u.maxHp&&u.mana>=0&&u.mana<=u.manaMax)'),true,key);
 }
});

test('Renewal heals exactly the two most injured living allies after a successful cast',()=>{
 const c=arena('cinderCub','renewal');c.evaluate('caster.hp=caster.maxHp;combat.units[1].hp=combat.units[1].maxHp*.1;combat.units[2].hp=combat.units[2].maxHp*.2;combat.units[3].hp=combat.units[3].maxHp*.6;');
 const before=c.json('combat.units.slice(0,4).map(u=>({hp:u.hp,max:u.maxHp}))');
 assert.equal(c.evaluate('castSelectedAbility(caster,target)'),true);
 const after=c.json('combat.units.slice(0,4).map(u=>u.hp)');
 assert.equal(after[0],before[0].hp);assert.ok(Math.abs(after[1]-before[1].hp-before[1].max*.08)<1e-9);assert.ok(Math.abs(after[2]-before[2].hp-before[2].max*.08)<1e-9);assert.equal(after[3],before[3].hp);
 ready(c);c.evaluate('combat.units[1].alive=false;combat.units[1].hp=0;');c.evaluate('castSelectedAbility(caster,target)');assert.equal(c.evaluate('combat.units[1].hp'),0);
});

test('Failed, stunned or undercharged casts neither heal nor spend an ultimate',()=>{
 for(const awakening of ['renewal','ascendance'])for(const blocked of ['caster.mana=0','caster.stunnedUntil=combat.elapsed+500','caster.castLock=100','caster.alive=false','combat.ended=true','combat.units.filter(u=>u.team!==caster.team).forEach(u=>u.alive=false)']) {
  const c=arena('cinderCub',awakening);c.evaluate(blocked);const before=c.json('combat.units');
  assert.equal(c.evaluate('castSelectedAbility(caster,target)'),false,blocked);assert.deepEqual(c.json('combat.units'),before);assert.equal(c.evaluate('combat.skillEffects.length'),0);
 }
});

test('All eight elemental ultimates fire once; later casts use the selected skill',()=>{
 for(const element of R.elements) {
  const key=Object.keys(R.units).find(k=>R.units[k].element===element),c=arena(key,'ascendance','alternate');
  assert.equal(c.evaluate('castSelectedAbility(caster,target)'),true);assert.equal(c.evaluate('caster.ultimateUsed'),true);
  assert.equal(c.evaluate('caster.lastSkillName'),S.ultimates[element].name);assert.equal(c.evaluate('caster.castLock'),800);
  c.evaluate('globalThis.ultEvent=deepClone(combat.skillEffects[0]);');ready(c);
  assert.equal(c.evaluate('castSelectedAbility(caster,target)'),true);assert.equal(c.evaluate('caster.lastSkillName'),S.roster[key].alternate.name);
  assert.equal(c.evaluate('combat.skillEffects.filter(e=>e.ultimate).length'),0,'Expired ultimate event is pruned, not replayed');
  assert.equal(c.evaluate('caster.ultimateUsed'),true);
 }
});

test('Revival cannot recharge an ultimate; building the next battle does recharge it',()=>{
 const c=arena('cinderCub','ascendance');c.evaluate('castSelectedAbility(caster,target);caster.reviveAvailable=true;dealPureDamage(null,caster,999999);');
 assert.equal(c.evaluate('caster.alive'),true);assert.equal(c.evaluate('caster.ultimateUsed'),true);
 ready(c);c.evaluate('castSelectedAbility(caster,target);');assert.equal(c.evaluate('caster.lastSkillName'),S.roster.cinderCub.primary.name);
 c.evaluate('var next=buildCombatUnit({...entries[0],ultimateUsed:true},"player",27,bonuses,()=>.5);');assert.equal(c.evaluate('next.ultimateUsed'),false);
});

test('Two deterministic combat replays agree with mixed skills and all four awakenings',()=>{
 function run() {
  const c=createClient();c.evaluate(`state=createFreshState();state.mapState=${JSON.stringify(flatMap)};els.battleTimer={};dismissArenaAnnouncement=()=>{};
   var team=['cinderCub','tideNurse','thornling','voltDrake','frostFawn','voidseer','sunlion','aetherMaestro'].map((defKey,i)=>({id:'p'+i,defKey,star:2,awakening:['force','guard','renewal','ascendance'][i%4],skillChoice:i%2?'alternate':'primary',items:[],pos:32+i}));
   var enemy=team.map((u,i)=>({...u,id:'e'+i,pos:8+i}));beginCombatFromEntries(team,enemy,[],[],{seed:12345,mapState:state.mapState});
   combat.units.forEach(u=>{u.combatId=u.sourceId;u.targetId=null;u.mana=u.manaMax;});
   finishBattle=()=>{combat.ended=true;};for(var i=0;i<240&&!combat.ended;i++){combat.elapsed+=50;updateBattle(50);}
  `);
  return c.json('({units:combat.units,elapsed:combat.elapsed,effects:combat.skillEffects})');
 }
 assert.deepEqual(run(),run());
});

test('All skill animations render different frames, support reduced motion and never consume gameplay randomness',()=>{
 const context={};context.globalThis=context;vm.runInNewContext(read('public/pixel-text.js'),context);vm.runInNewContext(read('public/skill-effects.js'),context);
 const FX=context.AetherSkillFX;
 const used=new Set(['renewal',...Object.values(S.roster).flatMap(u=>[u.primary.pattern,u.alternate.pattern,u.ultimate.pattern])]);
 assert.ok(used.size>=40);for(const pattern of used)assert.ok(FX.patterns.includes(pattern),pattern);
 const hashes=new Set();
 for(const pattern of FX.patterns){
  const e={start:0,duration:1000,expires:1000,source:{x:2,y:4,team:'player'},targets:[{x:4,y:2,team:'enemy'},{x:3,y:4,team:'player'}],pattern,element:'Arcane',ultimate:pattern.startsWith('ultimate'),name:pattern};
  const early=FX.html([e],100),late=FX.html([e],650);assert.notEqual(early,late,pattern);assert.doesNotMatch(late,/NaN|Infinity|undefined/);assert.match(late,/shape-rendering="crispEdges"/);hashes.add(late);
  assert.equal(FX.html([e],500,true),'');assert.equal(FX.html([e],1001),'');assert.match(FX.icon(pattern,'Arcane'),/<svg/);
 }
 assert.equal(hashes.size,FX.patterns.length);
 assert.doesNotMatch(read('public/skill-effects.js'),/Math\.random|setInterval|setTimeout|localStorage|fetch\(/);
 const c=arena();c.evaluate('var seedBefore=combat.rng;');for(let i=0;i<100;i++){ready(c);c.evaluate('castSelectedAbility(caster,target);');}assert.ok(c.evaluate('combat.skillEffects.length<=48'));
});
