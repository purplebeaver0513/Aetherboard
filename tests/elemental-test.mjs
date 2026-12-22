import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
import {createClient} from './helpers/client-harness.mjs';
const map={round:1,mapKey:'verdantChasm',weatherKey:'clear',blocked:[],lava:[],brush:[],ice:[],current:[],nodes:{}};
function arena(n=3,m=1){const c=createClient();c.evaluate(`state=createFreshState();state.mapState=${JSON.stringify(map)};els.battleTimer={};dismissArenaAnnouncement=()=>{};
var team=Array.from({length:${n}},(_,i)=>({id:'p'+i,defKey:'ripplefin',star:1,items:[],pos:32+i}));
var enemy=Array.from({length:${m}},(_,i)=>({id:'e'+i,defKey:'ripplefin',star:1,items:[],pos:8+i}));
beginCombatFromEntries(team,enemy,[],[],{seed:12345,mapState:state.mapState});`);return c;}
test('Opening tide counts deployed Water, scales from 3 through 8 and launches only once',()=>{
for(let n=1;n<=8;n++){const c=arena(n);assert.equal(c.evaluate('combat.openingTides.length'),n>=3?1:0);if(n>=3){assert.equal(c.evaluate('combat.openingTides[0].damage'),40+(n-3)*20);assert.equal(c.evaluate('combat.openingTides[0].count'),n);}
c.evaluate('applyBattleStartEffects();');assert.equal(c.evaluate('combat.skillEffects.filter(e=>e.opening).length'),n>=3?1:0);}
const c=arena(2);c.evaluate("state.bench=['bench'];state.units.bench={defKey:'ripplefin'};applyBattleStartEffects();");assert.equal(c.evaluate('combat.openingTides.length'),0);
});
test('Real combat applies tide after 900ms, respects armor/shields, and never repeats',()=>{
const c=arena(3);c.evaluate(`combat.units.forEach(u=>{u.attackCooldown=999999;u.moveCooldown=999999;u.mana=0;u.regenPerSecond=0;});var target=combat.units.at(-1);target.shield=10;var before=target.hp;var expected=Math.max(0,40*armorMultiplier(effectiveArmor(target))*(1-clamp(effectiveDamageReduction(target),0,.6))-10);combat.elapsed=899;updateBattle(0);`);
assert.equal(c.evaluate('target.hp'),c.evaluate('before'));c.evaluate('combat.elapsed=900;updateBattle(0);');assert.ok(Math.abs(c.evaluate('before-target.hp-expected'))<1e-9);const hp=c.evaluate('target.hp');c.evaluate('combat.elapsed=2000;updateBattle(0);');assert.equal(c.evaluate('target.hp'),hp);
});
test('Both teams launch; source deaths cannot cancel a committed tide; new battle resets it',()=>{
const c=arena(3,5);assert.deepEqual(c.json('combat.openingTides.map(w=>w.damage)'),[40,80]);c.evaluate(`combat.units.filter(u=>u.team==='player').forEach(u=>u.alive=false);combat.elapsed=900;var hits=[];AetherSkillEngine.updateTides(combat,(u,d)=>hits.push([u.team,d]));`);assert.equal(c.evaluate('hits.length'),5);assert.equal(c.evaluate('hits[0][1]'),40);c.evaluate('beginCombatFromEntries(team,enemy,[],[],{seed:12345,mapState:state.mapState});');assert.deepEqual(c.json('combat.openingTides.map(w=>w.done)'),[false,false]);
});
test('Seeded online rebuild/catchup produces the same Water combat state',()=>{
const run=()=>{const c=arena(5,3);c.evaluate(`combat.online={};combat.units.forEach(u=>{u.combatId=u.sourceId;u.targetId=null;});for(let i=0;i<100&&!combat.ended;i++){combat.elapsed+=40;updateBattle(40);}`);return c.json('({units:combat.units,tides:combat.openingTides,effects:combat.skillEffects,elapsed:combat.elapsed})');};assert.deepEqual(run(),run());
});
test('All eight elements have distinct attack geometry and waves scale/direction correctly',()=>{
const sandbox={};vm.runInNewContext(fs.readFileSync('public/skill-effects.js','utf8'),sandbox);const FX=sandbox.AetherSkillFX;
const e={pattern:'elemental-strike',source:{x:2,y:4,team:'player'},targets:[{x:4,y:1,team:'enemy'}],start:0,duration:360,expires:360};
const shape=element=>FX.draw({...e,element},160).replace(/#[a-f0-9]{6}/g,'COLOR');assert.equal(new Set(Object.keys(FX.palettes).map(shape)).size,8);
const wave={...e,element:'Water',pattern:'opening-tide',duration:1400,expires:1400,count:3};assert.notEqual(FX.draw(wave,500),FX.draw({...wave,count:5},500));assert.notEqual(FX.draw(wave,500),FX.draw({...wave,source:{x:2,y:0,team:'enemy'}},500));assert.equal(FX.html([wave],500,true),'');assert.doesNotMatch(FX.draw(wave,500),/NaN|undefined|Infinity/);
});
test('Basic effects use no simulation RNG and preserve skill/ultimate budgets',()=>{
const c=arena(2);c.evaluate(`var a=combat.units[0],b=combat.units.at(-1);var before=JSON.stringify([a,b]);var draws=0;combat.rng=()=>{draws++;return .5;};for(let i=0;i<100;i++)AetherSkillEngine.basicEffect(combat,a,b);`);assert.equal(c.evaluate('draws'),0);assert.equal(c.evaluate('JSON.stringify([a,b])===before'),true);assert.equal(c.evaluate('combat.skillEffects.length'),48);
});
