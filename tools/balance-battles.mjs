/** Paired full battles on the shipped client, with mirrored side order. No browser UI. */
import fs from 'node:fs';
import {createClient} from '../tests/helpers/client-harness.mjs';
const c=createClient();
c.evaluate(`
 var originalBalanceCast=castSelectedAbility;
 castSelectedAbility=function(caster,target){var result=originalBalanceCast(caster,target);if(result&&caster.sourceId===combat.observedId){combat.observedCasts++;if(caster.lastSkillName===SKILLS.roster[caster.defKey].ultimate.name)combat.observedUltimates++;}return result;};
 function balanceBattle(key,choice,layout,side,charged=false,awakening=null){
  state=createFreshState();state.phase='battle';state.mapState={round:1,mapKey:'verdantChasm',weatherKey:'clear',blocked:[],lava:[],brush:[],ice:[],current:[],nodes:{}};
  els.battleTimer={};dismissArenaAnnouncement=()=>{};
  var keys=[key,...['thornling','prismtail','runelet','cinderCub','tideNurse','frosthorn','rootfox'].filter(x=>x!==key)].slice(0,layout==='small'?4:8);
  var roster=keys.map((defKey,i)=>({id:'p'+i,defKey,star:layout==='small'?1:2,awakening:i===0?awakening:null,skillChoice:i===0?choice:'primary',items:[],pos:(layout==='small'?[27,28,35,36]:[27,28,35,36,26,34,43,44])[i]}));
  var opponent=roster.map((u,i)=>({...u,id:'e'+i,awakening:null,skillChoice:'primary',pos:(5-Math.floor(u.pos/8))*8+u.pos%8}));
  if(side==='enemy'){
   roster=roster.map(u=>({...u,id:u.id.replace('p','e'),pos:(5-Math.floor(u.pos/8))*8+u.pos%8}));
   opponent=opponent.map(u=>({...u,id:u.id.replace('e','p'),pos:(5-Math.floor(u.pos/8))*8+u.pos%8}));
  }
  beginCombatFromEntries(side==='player'?roster:opponent,side==='player'?opponent:roster,[],[],{seed:layout==='small'?31337:98217,mapState:state.mapState});
  combat.units.forEach(u=>{u.combatId=u.sourceId;u.targetId=null;if(charged&&u.sourceId.endsWith('0'))u.mana=u.manaMax;});
  combat.observedId=(side==='player'?'p':'e')+'0';combat.observedCasts=0;combat.observedUltimates=0;
  finishBattle=(won,timedOut)=>{combat.ended=true;combat.result={won,timedOut};};
  for(var frame=0;frame<1000&&!combat.ended;frame++){combat.elapsed+=50;updateBattle(50);}
  var friendly=combat.units.filter(u=>u.team===side),enemy=combat.units.filter(u=>u.team!==side);
  return {key,choice,layout,side,charged,awakening,ended:combat.ended,elapsed:combat.elapsed,won:side==='player'?combat.result?.won:!combat.result?.won,timedOut:combat.result?.timedOut,
   casts:combat.observedCasts,ultimates:combat.observedUltimates,
   hpMargin:friendly.reduce((s,u)=>s+u.hp/u.maxHp,0)-enemy.reduce((s,u)=>s+u.hp/u.maxHp,0),finite:combat.units.every(u=>[u.hp,u.maxHp,u.mana,u.shield].every(Number.isFinite))};
 }
`);
const keys=process.argv[3]?[process.argv[3]]:c.json('Object.keys(UNIT_DEFS)'),rows=[];
for(const key of keys)for(const layout of ['small','large'])for(const side of ['player','enemy'])for(const charged of [false,true])for(const choice of ['primary','alternate']){
 const row=c.json(`balanceBattle('${key}','${choice}','${layout}','${side}',${charged})`);if(!row.ended||!row.finite)throw Error('Invalid battle: '+JSON.stringify(row));rows.push(row);
}
fs.writeFileSync(process.argv[2]||'docs/balance-d/paired-battles.json',JSON.stringify({revision:c.evaluate('SKILLS.revision'),method:'Mirror rosters; one observed spirit changes skill; four/eight units, one/two stars, both side orders, two fixed seeds, natural starts and a charged-caster stress case on both mirrored teams. This is a reproducible smoke/balance screen, not a representative ladder win rate.',rows},null,2)+'\n');
console.log('Completed '+rows.length+' paired full battles with finite results.');
