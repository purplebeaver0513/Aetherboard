import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../public/rules.js';import '../public/skill-catalog.js';import '../public/skill-engine.js';
import {createBalanceClient,scenarios} from './helpers/balance-harness.mjs';
const S=AetherSkills,R=AetherRules,old=JSON.parse(fs.readFileSync(new URL('./fixtures/skills-c-catalog.json',import.meta.url),'utf8'));
const mechanics=s=>JSON.stringify({ops:s.ops,refund:s.refund,drainHeal:s.drainHeal});

test('Balance keeps all 56 original skills and mana costs; 46 alternatives receive explicit mechanical tuning',()=>{
 assert.deepEqual(Object.keys(S.roster),Object.keys(old.roster));
 let tuned=0;
 for(const [key,pair] of Object.entries(S.roster)){
  assert.deepEqual(pair.primary,old.roster[key].primary,key);
  for(const which of ['primary','alternate','ultimate']){
   assert.equal(pair[which].mana,R.units[key].manaMax,key);assert.equal(pair[which].name,old.roster[key][which].name,key);
   assert.equal(pair[which].pattern,old.roster[key][which].pattern,key);
  }
  if(mechanics(pair.alternate)!==mechanics(old.roster[key].alternate))tuned++;
  assert.ok(pair.alternate.text.length>30&&pair.alternate.text.length<1200,key);
 }
 assert.equal(tuned,46);assert.equal(S.revision,'balance-d');
});

test('All eight Ascendance ultimates reduce damage and utility against the shipped Skills C fixture',()=>{
 for(const [element,skill] of Object.entries(S.ultimates)){
  const previous=old.ultimates[element];assert.equal(skill.ops.length,previous.ops.length,element);
  skill.ops.forEach((op,i)=>{
   const before=previous.ops[i];
   if(op.damage)op.damage.forEach((v,j)=>assert.ok(v<before.damage[j]*.8,element+' direct damage'));
   for(const field of ['heal','shield','burn'])if(op[field])op[field].forEach((v,j)=>assert.ok(v<=before[field][j],element+' '+field));
   for(const field of ['healPct','shieldPct','regen','duration','stun','slow','leech','execute','count'])if(op[field]&&before[field])assert.ok(op[field]<=before[field],element+' '+field);
   if(op.falloff)assert.ok(op.falloff>before.falloff,element+' falloff');
  });
  if(skill.refund)assert.ok(skill.refund<previous.refund,element+' refund');
 }
 assert.equal(S.ultimates.Electric.ops[0].count,5);
 assert.equal(S.ultimates.Electric.ops[0].stun,550);
});

test('Crossfire selects two distinct enemies even when the weakest is also the strongest',()=>{
 const caster={team:'player',alive:true,x:0,y:0},weakStrong={team:'enemy',alive:true,x:1,y:0,hp:10,maxHp:100,attack:500,abilityPower:1},other={...weakStrong,x:2,hp:80,attack:40},dead={...weakStrong,x:3,alive:false};
 const pick=units=>AetherSkillEngine.targets({target:'enemyExtremes'},caster,weakStrong,{units:[caster,...units]});
 assert.deepEqual(pick([weakStrong,other,dead]),[weakStrong,other]);
 assert.deepEqual(pick([weakStrong,dead]),[weakStrong]);assert.deepEqual(pick([dead]),[]);
});

test('All 56 skill pairs stay within the declared cast-budget review bands at every star',()=>{
 const c=createBalanceClient();
 for(const key of Object.keys(R.units)){
  let primary=0,alternate=0;
  for(const star of [1,2,3]){
   let p=0,a=0;
   for(const scenario of scenarios){
    p+=c.json(`balanceCast('${key}','primary',${star},'${scenario}')`).score;
    a+=c.json(`balanceCast('${key}','alternate',${star},'${scenario}')`).score;
   }
   assert.ok(Number.isFinite(p)&&Number.isFinite(a)&&p>0&&a>0,key);
   assert.ok(a/p>=.7&&a/p<=1.35,`${key} star ${star}: ${a/p}`);primary+=p;alternate+=a;
  }
  assert.ok(alternate/primary>=.75&&alternate/primary<=1.25,`${key} aggregate: ${alternate/primary}`);
 }
});

test('Reduced support and ultimate target budgets are enforced by actual casts and shown in descriptions',()=>{
 const c=createBalanceClient();
 for(const [key,count] of [['ripplefin',3],['frostFawn',3],['groveHerald',3],['tideNurse',2]]){
  c.evaluate(`balanceCast('${key}','alternate',2,'spread8');`);
  const targets=c.json('combat.skillEffects[0].targets');assert.equal(targets.length,count,key);assert.ok(targets.every(p=>p.team==='player'),key);
  assert.match(S.roster[key].alternate.text,new RegExp('Up to '+count+' most injured living allies'));
 }
 c.evaluate("balanceCast('sparkit','primary',2,'spread8','ascendance');");
 assert.equal(c.json("combat.skillEffects[0].targets.filter(p=>p.team==='enemy')").length,5);
 assert.match(S.ultimates.Electric.text,/up to 5 enemies/);assert.match(S.ultimates.Electric.text,/0.55 seconds/);
});
