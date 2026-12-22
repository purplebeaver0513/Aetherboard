/** Cast screening on shipped combat functions. Scores are a diagnostic, not win rates. */
import {createClient} from './client-harness.mjs';
export function createBalanceClient(){
 const c=createClient();
 c.evaluate(`
 var balanceScenarios=[
  {id:'duel',n:1,formation:'spread',injury:'all',weak:false},
  {id:'rescue',n:4,formation:'spread',injury:'one',weak:false},
  {id:'skirmish',n:4,formation:'cluster',injury:'all',weak:false},
  {id:'spread8',n:8,formation:'spread',injury:'all',weak:false},
  {id:'cluster8',n:8,formation:'cluster',injury:'all',weak:false},
  {id:'execute',n:4,formation:'spread',injury:'all',weak:true}
 ];
 function balanceCast(key,choice,star,scenarioId,awakening=null){
  var scenario=balanceScenarios.find(s=>s.id===scenarioId);
  state=createFreshState();state.phase='battle';state.mapState={round:1,mapKey:'verdantChasm',weatherKey:'clear',blocked:[],lava:[],brush:[],ice:[],current:[],nodes:{}};
  combat={units:[],elapsed:1000,rng:mulberry32(1337),floating:[],mapState:state.mapState,skillEffects:[],skillEffectSequence:0,ended:false,maxTime:45000};
  var allyKeys=[key,'thornling','prismtail','runelet','cinderCub','tideNurse','frosthorn','rootfox'];
  var foeKeys=['coalback','mosskit','arcwhale','rootfox','snowpuff','cinderCub','glacielle','warflare'];
  var ap=[27,28,35,36,26,34,43,44],ep=scenario.formation==='cluster'?[19,18,20,11,17,21,10,12]:[19,0,7,9,14,2,5,16];
  var entries=allyKeys.slice(0,scenario.n).map((defKey,i)=>({id:'p'+i,defKey,star,items:[],pos:ap[i],awakening:i===0?awakening:null,skillChoice:i===0?choice:'primary'}));
  var foes=foeKeys.slice(0,scenario.n).map((defKey,i)=>({id:'e'+i,defKey,star,items:[],pos:ep[i]}));
  var bonuses=calculateTeamBonuses(entries),foeBonuses=calculateTeamBonuses(foes);
  combat.units=[...entries.map(u=>buildCombatUnit(u,'player',u.pos,bonuses,()=>.5)),...foes.map(u=>buildCombatUnit(u,'enemy',u.pos,foeBonuses,()=>.5))];
  combat.units.forEach((u,i)=>{u.combatId=u.sourceId;u.mana=u.manaMax*.15;
   u.hp=u.maxHp*(u.team==='player'?(scenario.injury==='one'?(i===Math.min(1,scenario.n-1)?.15:1):.35+(i%3)*.1):(scenario.weak&&i===scenario.n?.25:.85));
  });
  var caster=combat.units[0];caster.mana=caster.manaMax;
  var before=combat.units.map(u=>({hp:u.hp,shield:u.shield,mana:u===caster?0:u.mana,attack:effectiveAttack(u),speed:effectiveAttackSpeed(u),crit:effectiveCritChance(u),power:effectiveAbilityPower(u)}));
  castSelectedAbility(caster,combat.units[scenario.n]);
  var m={damage:0,heal:0,shield:0,burn:0,regen:0,control:0,buff:0,mana:0};
  combat.units.forEach((u,i)=>{
   var b=before[i],dps=b.attack*b.speed*(1+b.crit*(u.critMult-1))*.72;
   if(u.team==='enemy'){
    m.damage+=Math.max(0,b.hp-u.hp)+Math.max(0,b.shield-u.shield);
    m.burn+=Math.min(u.hp,Math.max(0,Math.floor((u.burnUntil-combat.elapsed)/500))*u.burnDps*.5);
    var stun=Math.max(0,u.stunnedUntil-combat.elapsed)/1000,slow=Math.max(0,u.slowUntil-Math.max(combat.elapsed,u.stunnedUntil))/1000;
    m.control+=dps*(stun*.8+slow*.2);
   }else{
    m.heal+=Math.max(0,u.hp-b.hp);m.shield+=Math.max(0,u.shield-b.shield);
    var regen=Math.max(u.temporaryRegen||0,supportBuffValue(u,'regen'));
    var regenDuration=Math.max(0,(u.temporaryRegenUntil||0)-combat.elapsed,(u.supportBuffs.regen?.expires||0)-combat.elapsed)/1000;
    m.regen+=Math.min(u.maxHp-u.hp,regen*regenDuration);
    var duration=Math.max(0,...Object.values(u.supportBuffs).map(x=>x.expires-combat.elapsed))/1000;
    var newDps=effectiveAttack(u)*effectiveAttackSpeed(u)*(1+effectiveCritChance(u)*(u.critMult-1))*.72;
    var spell=(130*b.power+b.attack*.4)*1.5;
    m.buff+=Math.max(0,newDps-dps)*duration;
    m.buff+=spell*Math.max(0,effectiveAbilityPower(u)/b.power-1)*duration/7;
    m.buff+=dps*duration*(Math.max(0,1-armorMultiplier(effectiveArmor(u))/armorMultiplier(u.armor))+supportBuffValue(u,'damageReduction'));
    m.mana+=Math.max(0,u.mana-b.mana)*spell/u.manaMax;
   }
  });
  var score=m.damage+m.heal+m.shield*.65+m.burn*.8+m.regen*.8+m.control+m.buff+m.mana;
  return {key,choice,star,scenario:scenarioId,awakening,score,...m};
 }
 `);
 return c;
}
export const scenarios=['duel','rescue','skirmish','spread8','cluster8','execute'];
