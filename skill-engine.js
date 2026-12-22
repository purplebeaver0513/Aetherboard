/* Deterministic skill resolution. DOM, audio timing and animation do not drive combat. */
(function(root) {
  'use strict';
  const skills=root.AetherSkills;
  const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
  const ratio=u=>u.hp/Math.max(1,u.maxHp);
  const threat=u=>(u.attack||0)+(u.abilityPower||1)*40;
  const point=u=>({x:u.x,y:u.y,team:u.team});
  function targets(op,caster,current,battle) {
    const allies=battle.units.filter(u=>u.alive&&u.team===caster.team);
    const enemies=battle.units.filter(u=>u.alive&&u.team!==caster.team);
    const target=current?.alive&&current.team!==caster.team?current:[...enemies].sort((a,b)=>distance(caster,a)-distance(caster,b))[0];
    let list=[];
    switch(op.target) {
      case 'self':list=[caster];break;
      case 'current':list=target?[target]:[];break;
      case 'allAllies':list=allies;break;
      case 'allEnemies':list=enemies;break;
      case 'hurtAllies':list=[...allies].sort((a,b)=>ratio(a)-ratio(b));break;
      case 'strongAllies':list=[...allies].sort((a,b)=>threat(b)-threat(a));break;
      case 'lowManaAllies':list=[...allies].sort((a,b)=>a.mana/a.manaMax-b.mana/b.manaMax);break;
      case 'weakEnemies':list=[...enemies].sort((a,b)=>ratio(a)-ratio(b));break;
      case 'strongEnemies':list=[...enemies].sort((a,b)=>threat(b)-threat(a));break;
      case 'nearestEnemies':list=[...enemies].sort((a,b)=>distance(caster,a)-distance(caster,b));break;
      case 'enemyExtremes': {
        const sorted=[...enemies].sort((a,b)=>ratio(a)-ratio(b));
        const weakest=sorted[0];
        const other=[...enemies].filter(u=>u!==weakest).sort((a,b)=>threat(b)-threat(a))[0];
        list=weakest?[weakest,...(other?[other]:[])]:[];break;
      }
      case 'cluster':case 'denseCluster': {
        const center=op.target==='cluster'?target:[...enemies].sort((a,b)=>
          enemies.filter(u=>distance(u,b)<=op.radius).length-enemies.filter(u=>distance(u,a)<=op.radius).length)[0];
        list=center?enemies.filter(u=>distance(u,center)<=op.radius):[];break;
      }
      case 'line': {
        if(!target)break;
        const dx=target.x-caster.x,dy=target.y-caster.y,length=Math.hypot(dx,dy)||1;
        list=enemies.filter(u=>{
          const ux=u.x-caster.x,uy=u.y-caster.y;
          return ux*dx+uy*dy>=0 && Math.abs(ux*dy-uy*dx)/length<=.65;
        }).sort((a,b)=>distance(caster,a)-distance(caster,b));break;
      }
      case 'chain': {
        let next=target;const remaining=[...enemies];
        while(next&&list.length<(op.count||4)) {
          list.push(next);remaining.splice(remaining.indexOf(next),1);
          const anchor=next;next=[...remaining].sort((a,b)=>distance(anchor,a)-distance(anchor,b))[0];
        }break;
      }
      default:throw new Error('Unknown skill target selector: '+op.target);
    }
    return Number.isFinite(op.count)?list.slice(0,op.count):list;
  }
  function execute(spec,caster,current,api) {
    const battle=api.battle, power=api.power(caster), attack=api.attack(caster);
    const hpPotency=caster.healerPotency||1,buffPotency=caster.bufferPotency||1;
    let totalDamage=0;const affected=[];
    for(const op of spec.ops) {
      const list=targets(op,caster,current,battle);
      if(op.blink&&list[0])api.teleport(caster,list[0]);
      list.forEach((unit,index)=>{
        if(!unit.alive)return;
        affected.push({...point(unit),damage:Boolean(op.damage),heal:Boolean(op.heal||op.healPct||op.regen),shield:Boolean(op.shield||op.shieldPct),buff:Boolean(op.buff||op.mana||op.cleanse)});
        if(op.damage) {
          let dealt=0;
          for(let hit=0;hit<(op.hits||1)&&unit.alive;hit++) {
            const executeBonus=op.execute&&ratio(unit)<.4?op.execute:1;
            dealt+=api.damage(caster,unit,(op.damage[0]*power+op.damage[1]*attack)*Math.max(.1,1-index*(op.falloff||0))*executeBonus);
          }
          totalDamage+=dealt;
          if(op.leech && api.heal(caster,dealt*op.leech)>0)affected.push({...point(caster),heal:true});
        }
        if(!unit.alive)return;
        if(op.burn)api.burn(unit,op.burn[0]*power*(caster.damageMultiplier||1),op.burn[1]);
        if(op.stun)unit.stunnedUntil=Math.max(unit.stunnedUntil||0,battle.elapsed+op.stun);
        if(op.slow)unit.slowUntil=Math.max(unit.slowUntil||0,battle.elapsed+op.slow);
        if(op.cleanse) {unit.burnUntil=0;unit.burnDps=0;unit.burnAccumulator=0;unit.slowUntil=0;unit.stunnedUntil=0;}
        if(op.heal||op.healPct)api.heal(unit,((op.heal?.[0]||0)*power+(op.heal?.[1]||0)*attack+(op.healPct||0)*unit.maxHp)*hpPotency);
        if(op.shield||op.shieldPct)api.shield(unit,((op.shield?.[0]||0)*power+(op.shield?.[1]||0)*attack+(op.shieldPct||0)*unit.maxHp)*buffPotency);
        if(op.buff||op.regen) {
          const buff=Object.fromEntries(Object.entries(op.buff||{}).map(([key,value])=>[key,value*buffPotency]));
          if(op.regen)buff.regen=op.regen*power*hpPotency;
          api.buff(unit,buff,(op.duration||4000)*(caster.bufferDuration||1));
        }
        if(op.mana) {
          if(unit===caster)caster.manaRefundOnCast=Math.max(caster.manaRefundOnCast||0,op.mana);
          else unit.mana=Math.min(unit.manaMax,unit.mana+op.mana);
        }
      });
    }
    if(spec.drainHeal&&totalDamage>0) {
      const ally=targets({target:'hurtAllies',count:1},caster,current,battle)[0];
      if(ally) {api.heal(ally,totalDamage*spec.drainHeal*hpPotency);affected.push({...point(ally),heal:true});}
    }
    if(spec.refund)caster.manaRefundOnCast=Math.max(caster.manaRefundOnCast||0,spec.refund);
    return affected;
  }
  function finishCast(caster,api,ultimate) {
    caster.mana=caster.manaRefundOnCast||0;caster.manaRefundOnCast=0;
    if(caster.echoAvailable) {caster.mana=Math.min(caster.manaMax,caster.mana+30);caster.echoAvailable=false;api.floating(caster,'+30 mana','mana');}
    caster.castLock=ultimate?800:360;
    caster.attackCooldown=Math.max(caster.attackCooldown,ultimate?900:500);
    caster.actionClass='cast';caster.actionUntil=api.battle.elapsed+(ultimate?1100:470);
    api.sound('cast');
  }
  function emit(battle,caster,spec,source,affected,ultimate=false) {
    const duration=ultimate?1650:800;
    battle.skillEffects=(battle.skillEffects||[]).filter(e=>e.expires>battle.elapsed).slice(-47);
    const unique=new Map();
    for(const target of affected) {
      const key=`${target.team}:${target.x}:${target.y}`,previous=unique.get(key)||{};
      unique.set(key,{...target,damage:Boolean(previous.damage||target.damage),heal:Boolean(previous.heal||target.heal),shield:Boolean(previous.shield||target.shield),buff:Boolean(previous.buff||target.buff)});
    }
    battle.skillEffectSequence=(battle.skillEffectSequence||0)+1;
    battle.skillEffects.push({id:battle.skillEffectSequence,
      start:battle.elapsed,expires:battle.elapsed+duration,duration,source,targets:unique.size?[...unique.values()]:[point(caster)],
      element:root.AetherRules.units[caster.defKey].element,pattern:spec.pattern,name:spec.name,ultimate});
  }
  function cast(caster,current,api) {
    const battle=api.battle;
    if(!battle||battle.ended||!caster?.alive||caster.mana<caster.manaMax||caster.castLock>0||caster.stunnedUntil>battle.elapsed)return false;
    if(!battle.units.some(u=>u.alive&&u.team!==caster.team))return false;
    const loadout=skills.roster[caster.defKey];if(!loadout)return false;
    const ultimate=caster.awakening==='ascendance'&&caster.star>=2&&!caster.ultimateUsed;
    const spec=ultimate?loadout.ultimate:loadout[skills.normalizeChoice(caster.skillChoice)];
    const source=point(caster);let affected=[];
    if(!ultimate&&spec.id==='primary') {
      const before=new Map(battle.units.map(u=>[u,{hp:u.hp,shield:u.shield,mana:u.mana,stun:u.stunnedUntil,slow:u.slowUntil,burn:u.burnUntil,buffs:JSON.stringify(u.supportBuffs),regen:u.temporaryRegenUntil}]));
      api.legacy(caster,current);
      if(caster.castLock<=0||caster.actionClass!=='cast')return false;
      affected=battle.units.filter(u=>{
        const b=before.get(u);return !b||b.hp!==u.hp||b.shield!==u.shield||u.mana>b.mana||b.stun!==u.stunnedUntil||b.slow!==u.slowUntil||b.burn!==u.burnUntil||b.regen!==u.temporaryRegenUntil||b.buffs!==JSON.stringify(u.supportBuffs);
      }).map(u=>{
        const b=before.get(u)||{};
        return {...point(u),damage:u.hp<b.hp,heal:u.hp>b.hp,shield:u.shield>b.shield,buff:u.mana>b.mana||b.buffs!==JSON.stringify(u.supportBuffs)};
      });
    } else {
      affected=execute(spec,caster,current,api);
      if(ultimate)caster.ultimateUsed=true;
      finishCast(caster,api,ultimate);
    }
    caster.lastSkillName=spec.name;
    emit(battle,caster,spec,source,affected,ultimate);
    if(ultimate)api.floating(caster,'ULTIMATE','status');
    if(caster.awakening==='renewal'&&caster.star>=2) {
      const healed=targets({target:'hurtAllies',count:2},caster,current,battle).filter(u=>u.hp<u.maxHp);
      healed.forEach(u=>api.heal(u,u.maxHp*.08));
      if(healed.length)emit(battle,caster,{name:'Renewal',pattern:'renewal'},point(caster),healed.map(point));
    }
    return true;
  }
  // Team tide has its own fixed damage budget: no caster, crit, mana, item or bond multipliers.
  const tideDamage=count=>count<3?0:40+20*(Math.min(8,count)-3);
  function openingTides(battle) {
    if(battle.openingTides)return;
    battle.openingTides=['player','enemy'].map(team=>{
      const count=battle.units.filter(u=>u.alive&&u.team===team&&root.AetherRules.units[u.defKey].element==='Water').length;
      if(!tideDamage(count))return null;
      const wave={team,count,damage:tideDamage(count),at:battle.elapsed+900,done:false};
      const duration=1400;
      battle.skillEffects.push({start:battle.elapsed,expires:battle.elapsed+duration,duration,
        source:{x:3.5,y:team==='player'?5:0,team},targets:[],element:'Water',pattern:'opening-tide',
        count,name:`${count} WATER · OPENING TIDE`,opening:true});
      return wave;
    }).filter(Boolean);
  }
  function updateTides(battle,hit) {
    // Snapshot BOTH sides before applying damage; a defeated source team cannot cancel its launched tide.
    const due=(battle.openingTides||[]).filter(w=>!w.done&&battle.elapsed>=w.at);
    const impacts=due.map(w=>({wave:w,targets:battle.units.filter(u=>u.alive&&u.team!==w.team)}));
    due.forEach(w=>{w.done=true;});
    for(const {wave,targets} of impacts) {
      const effect=battle.skillEffects.find(e=>e.opening&&e.source.team===wave.team);
      if(effect)effect.targets=targets.map(point);
      targets.forEach(u=>hit(u,wave.damage));
    }
  }
  function basicEffect(battle,caster,target,crit=false) {
    const def=root.AetherRules.units[caster.defKey],duration=360;
    battle.skillEffects=(battle.skillEffects||[]).filter(e=>e.expires>battle.elapsed).slice(-47);
    battle.skillEffects.push({start:battle.elapsed,expires:battle.elapsed+duration,duration,
      source:point(caster),targets:[point(target)],element:def.element,pattern:'elemental-strike',
      role:def.role,crit,name:def.name});
  }
  root.AetherSkillEngine=Object.freeze({cast,targets,tideDamage,openingTides,updateTides,basicEffect});
})(globalThis);
