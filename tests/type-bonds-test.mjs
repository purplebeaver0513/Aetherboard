import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import {createClient} from './helpers/client-harness.mjs';
const map={round:1,mapKey:'verdantChasm',weatherKey:'clear',blocked:[],lava:[],brush:[],ice:[],current:[],nodes:{}};
function arena(element,n=3,m=4){const c=createClient();c.evaluate(`state=createFreshState();state.mapState=${JSON.stringify(map)};els.battleTimer={};dismissArenaAnnouncement=()=>{};
var key=Object.keys(UNIT_DEFS).find(k=>UNIT_DEFS[k].element===${JSON.stringify(element)});
var entries=Array.from({length:${n}},(_,i)=>({id:'p'+i,defKey:key,star:2,items:[],pos:32+i}));
var foes=Array.from({length:${m}},(_,i)=>({id:'e'+i,defKey:'cinderCub',star:1,items:[],pos:8+i}));
beginCombatFromEntries(entries,foes,[],[],{seed:12345,mapState:state.mapState});
combat.units.forEach(u=>{u.combatId=u.sourceId;u.targetId=null;u.attackCooldown=999999;u.moveCooldown=999999;u.regenPerSecond=0;u.mana=0;});
var caster=combat.units[0],target=combat.units[${n}];caster.range=99;
`);return c;}
const advance=(c,ms)=>c.evaluate(`combat.elapsed=${ms};updateBattle(0);`);
test('All eight bonds snapshot deployed counts at 3 and 5, ignoring bench and later casualties',()=>{
for(const e of ['Fire','Water','Nature','Electric','Ice','Shadow','Light','Arcane'])for(const n of [2,3,4,5,8]){const c=arena(e,n);assert.equal(c.evaluate('AetherBonds.level(combat,caster)'),n<3?0:n<5?1:2);assert.equal(c.evaluate('combat.skillEffects.filter(e=>e.bond).length'),0);c.evaluate("state.units.bench={defKey:key};state.bench=['bench'];combat.units[1].alive=false;applyBattleStartEffects();");assert.equal(c.evaluate('AetherBonds.level(combat,caster)'),n<3?0:n<5?1:2);}
});
test('Fire burns on each third actual hit; zero damage does not advance it',()=>{
for(const n of [3,5]){const c=arena('Fire',n);c.evaluate('target.hp=100000;target.maxHp=100000;performBasicAttack(caster,target);performBasicAttack(caster,target);');assert.equal(c.evaluate('target.burnDps'),0);c.evaluate('AetherBonds.basic(combat,caster,target,0,bondApi());');assert.equal(c.evaluate('caster.bondHits'),2);c.evaluate('performBasicAttack(caster,target);');assert.equal(c.evaluate('target.burnDps'),n===3?8:12);assert.equal(c.evaluate('target.burnUntil'),2000);}
});
test('Electric fourth attack chains to distinct other foes with a tier target cap',()=>{
for(const n of [3,5]){const c=arena('Electric',n,5);c.evaluate('target.hp=100000;target.maxHp=100000;for(let i=0;i<3;i++)performBasicAttack(caster,target);var hp=combat.units.filter(u=>u.team==="enemy"&&u!==target).map(u=>u.hp);performBasicAttack(caster,target);');assert.equal(c.evaluate('combat.units.filter(u=>u.team==="enemy"&&u!==target).filter((u,i)=>u.hp<hp[i]).length'),n===3?2:3);assert.equal(c.evaluate('caster.bondHits'),4);}
});
test('Nature pulses once per team every five seconds, chooses injured ally and needs a living source',()=>{
for(const n of [3,5]){const c=arena('Nature',n);c.evaluate('caster.hp=caster.maxHp*.3;combat.units[1].hp=combat.units[1].maxHp*.7;var hp=caster.hp;');advance(c,4999);assert.equal(c.evaluate('caster.hp-hp'),0);advance(c,5000);assert.ok(Math.abs(c.evaluate(`caster.hp-hp-caster.maxHp*${n===3?.06:.09}`))<1e-9);const hp=c.evaluate('caster.hp');advance(c,5001);assert.equal(c.evaluate('caster.hp'),hp);c.evaluate('combat.units.filter(u=>u.team==="player").forEach(u=>u.alive=false);var emitted=combat.skillEffects.length;combat.elapsed=10000;AetherBonds.update(combat,bondApi());');assert.equal(c.evaluate('combat.skillEffects.length'),c.evaluate('emitted'));}
});
test('Ice triggers from successful casts only, with six-second cooldown and stronger slow/shield at five',()=>{
for(const n of [3,5]){const c=arena('Ice',n);c.evaluate('caster.mana=0;castSelectedAbility(caster,target);');assert.equal(c.evaluate('caster.bondFrostReady||0'),0);c.evaluate('caster.mana=caster.manaMax;castSelectedAbility(caster,target);');assert.equal(c.evaluate('caster.bondFrostReady'),6000);assert.ok(c.evaluate(`caster.shield>=caster.maxHp*${n===3?.06:.09}`));assert.ok(c.evaluate(`combat.units.some(u=>u.team==='enemy'&&u.slowUntil>=${n===3?1500:2500})`));c.evaluate('combat.elapsed=1000;caster.castLock=0;caster.mana=caster.manaMax;castSelectedAbility(caster,target);');assert.equal(c.evaluate('caster.bondFrostReady'),6000);}
});
test('Light wards once after nonlethal injury, cleanses, and never rescues a lethal hit',()=>{
for(const n of [3,5]){const c=arena('Light',n);c.evaluate('caster.hp=caster.maxHp*.29;caster.burnUntil=9999;caster.burnDps=20;caster.slowUntil=9999;caster.stunnedUntil=9999;applyDamageAmount(null,caster,1,"damage",false);');assert.equal(c.evaluate('caster.bondWardUsed'),true);assert.equal(c.evaluate('caster.burnDps+caster.slowUntil+caster.stunnedUntil'),0);assert.equal(c.evaluate('caster.shield'),c.evaluate(`caster.maxHp*${n===3?.12:.18}`));c.evaluate('caster.shield=0;applyDamageAmount(null,caster,1,"damage",false);');assert.equal(c.evaluate('caster.shield'),0);}
const c=arena('Light');c.evaluate('applyDamageAmount(null,caster,999999,"damage",false);');assert.equal(c.evaluate('caster.alive'),false);assert.equal(c.evaluate('caster.bondWardUsed||false'),false);
});
test('Arcane counts successful casts, feeds two other allies and clamps mana without recursive casts',()=>{
for(const n of [3,5]){const c=arena('Arcane',n);c.evaluate('target.hp=100000;target.maxHp=100000;caster.mana=0;castSelectedAbility(caster,target);');assert.equal(c.evaluate('caster.bondCasts||0'),0);c.evaluate('for(let i=0;i<3;i++){combat.elapsed+=2000;caster.castLock=0;caster.mana=caster.manaMax;castSelectedAbility(caster,target);}');assert.equal(c.evaluate('caster.bondCasts'),3);assert.equal(c.evaluate('combat.units[1].mana'),n===3?8:12);assert.equal(c.evaluate('combat.units[2].mana'),n===3?8:12);assert.equal(c.evaluate('combat.units[1].bondCasts||0'),0);c.evaluate('combat.units.filter(u=>u.team===caster.team&&u!==caster).forEach(u=>u.mana=u.manaMax-2);caster.bondCasts=5;AetherBonds.cast(combat,caster,bondApi());');assert.equal(c.evaluate('combat.units[1].mana'),c.evaluate('combat.units[1].manaMax'));assert.equal(c.evaluate('combat.units.some(u=>u.mana>u.manaMax)'),false);}
});
test('Shadow spends item revival first, returns once for 3/5 seconds, and preserves ultimate use',()=>{
for(const n of [3,5]){const c=arena('Shadow',n);c.evaluate('caster.reviveAvailable=true;caster.ultimateUsed=true;caster.hp=0;killUnit(caster,null);');assert.equal(c.evaluate('caster.reviveAvailable'),false);assert.equal(c.evaluate('caster.bondEchoUsed||false'),false);c.evaluate('caster.hp=0;killUnit(caster,null);');assert.equal(c.evaluate('caster.hp'),c.evaluate('caster.maxHp*.4'));assert.equal(c.evaluate('caster.bondEchoUntil'),n===3?3000:5000);assert.equal(c.evaluate('caster.ultimateUsed'),true);c.evaluate('healUnit(caster,99999);caster.reviveAvailable=true;');advance(c,n===3?2999:4999);assert.equal(c.evaluate('caster.alive'),true);advance(c,n===3?3000:5000);assert.equal(c.evaluate('caster.alive'),false);assert.equal(c.evaluate('caster.hp'),0);assert.equal(c.evaluate('caster.bondEchoUntil'),0);}
});
test('Echo can be killed early, never loops; at two Shadow no return occurs',()=>{
const c=arena('Shadow');c.evaluate('caster.hp=0;killUnit(caster,null);caster.hp=0;killUnit(caster,null);');assert.equal(c.evaluate('caster.alive'),false);assert.equal(c.evaluate('caster.bondEchoUntil'),0);
const low=arena('Shadow',2);low.evaluate('caster.hp=0;killUnit(caster,null);');assert.equal(low.evaluate('caster.alive'),false);
});
test('Battle cleanup finalizes active echoes before hardcore casualties; fresh combat resets transient state',()=>{
const c=arena('Shadow');c.evaluate('state.hardcore={};state.units=Object.fromEntries(entries.map(u=>[u.id,u]));caster.hp=0;killUnit(caster,null);finishBattle(true,false);var report=collectHardcoreCasualties(state,"player");');assert.ok(c.json('report.lostUnitIds').includes('p0'));assert.equal(c.evaluate('caster.alive'),false);
c.evaluate('beginCombatFromEntries(entries,foes,[],[],{seed:12345,mapState:state.mapState});');assert.equal(c.evaluate('combat.units[0].bondEchoUsed||false'),false);assert.equal(c.evaluate('Object.keys(state.units.p0).some(k=>k.startsWith("bond"))'),false);
});
test('Seeded replays match with each active bond, including death returns and effects',()=>{
for(const e of ['Fire','Water','Nature','Electric','Ice','Shadow','Light','Arcane']){const run=()=>{const c=arena(e,5,5);c.evaluate('combat.units.forEach(u=>{u.attackCooldown=0;u.moveCooldown=0;u.mana=u.manaMax;});finishBattle=()=>{AetherBonds.finish(combat,bondApi());combat.ended=true;};for(let i=0;i<600&&!combat.ended;i++){combat.elapsed+=40;updateBattle(40);}');return c.json('({units:combat.units,bonds:combat.typeBonds,elapsed:combat.elapsed,effects:combat.skillEffects})');};assert.deepEqual(run(),run(),e);}
});
test('Every bond has unique deterministic animation and reduced-motion suppression',()=>{
const s={};vm.runInNewContext(fs.readFileSync('public/skill-effects.js','utf8'),s);const FX=s.AetherSkillFX,patterns=FX.patterns.filter(p=>p.startsWith('bond-'));assert.equal(patterns.length,8);
const seen=new Set();for(const pattern of patterns){const e={pattern,element:'Shadow',start:0,duration:900,expires:900,source:{x:3,y:4,team:'player'},targets:[{x:4,y:2,team:'enemy'},{x:3,y:4,team:'player'}]};const a=FX.html([e],100),b=FX.html([e],650);assert.notEqual(a,b);seen.add(b);assert.equal(FX.html([e],650,true),'');assert.doesNotMatch(b,/NaN|undefined/);}assert.equal(seen.size,8);assert.doesNotMatch(fs.readFileSync('public/type-bonds.js','utf8'),/Math\.random|setTimeout|setInterval|localStorage|fetch\(/);
});
