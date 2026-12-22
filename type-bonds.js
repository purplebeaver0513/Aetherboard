/* Elemental team bonds: battle-local counters, fixed clock, no RNG or save fields. */
(function(root){
  'use strict';
  const element=u=>root.AetherRules.units[u.defKey].element;
  const point=u=>({x:u.x,y:u.y,team:u.team});
  const tier=count=>count>=5?2:count>=3?1:0;
  const catalog={
    Fire:{name:'Kindling',pattern:'bond-kindling',text:'Each Fire spirit’s third successful basic hit burns its target for 8 / 12 damage per second for 2 seconds.'},
    Water:{name:'Opening Tide',pattern:'opening-tide',text:'Once at 0.9 seconds, hit all opponents for 40 / 60 / 80 / 100 / 120 / 140 damage at 3 / 4 / 5 / 6 / 7 / 8 Water spirits, before defenses.'},
    Nature:{name:'Living Grove',pattern:'bond-grove',text:'Every 5 seconds, while a Nature spirit lives, heal the most injured living non-echo ally for 6% / 9% of its maximum HP. One pulse per team.'},
    Electric:{name:'Overload',pattern:'bond-overload',text:'Each Electric spirit’s fourth successful basic hit arcs to 2 / 3 other enemies for 18 / 24 damage each, before defenses.'},
    Ice:{name:'Frostguard',pattern:'bond-frostguard',text:'An Ice spirit’s mana cast grants itself a 6% / 9% maximum-HP shield and slows its nearest enemy for 1.5 / 2.5 seconds. 6-second cooldown per spirit.'},
    Shadow:{name:'Last Echo',pattern:'bond-echo',text:'Each Shadow spirit returns once after lethal damage with 40% maximum HP for 3 / 5 seconds, then is defeated. It can be killed sooner. Existing revive items trigger first; healing cannot extend the timer or reset its ultimate.'},
    Light:{name:'Dawn Ward',pattern:'bond-dawn',text:'Once per Light spirit, surviving a hit below 30% HP cleanses burn, slow and stun and grants a 12% / 18% maximum-HP shield. Cannot prevent a lethal hit.'},
    Arcane:{name:'Resonance',pattern:'bond-resonance',text:'Each Arcane spirit’s third successful mana cast restores 8 / 12 mana to the two living allies with the lowest mana percentage, excluding itself.'}
  };
  function description(type,count){const spec=catalog[type];if(!spec)return '';const t=tier(count);return `${spec.name} · ${t?'ACTIVE '+(t===2?'5+':'3–4'):'INACTIVE (needs 3)'}: ${spec.text}${type==='Water'?'':' Values shown for 3–4 / 5+ deployed '+type+' spirits.'}`;}
  function emit(battle,caster,type,targets,pattern=catalog[type].pattern){
    const duration=900;
    battle.skillEffects=(battle.skillEffects||[]).filter(e=>e.expires>battle.elapsed).slice(-47);
    battle.skillEffects.push({start:battle.elapsed,expires:battle.elapsed+duration,duration,source:point(caster),
      targets:targets.map(point),element:type,pattern,name:catalog[type].name,bond:true});
  }
  function start(battle){
    if(battle.typeBonds)return;
    battle.typeBonds={};
    for(const team of ['player','enemy']){
      const counts={};battle.units.filter(u=>u.alive&&u.team===team).forEach(u=>{const e=element(u);counts[e]=(counts[e]||0)+1;});
      battle.typeBonds[team]={counts,nextGrove:battle.elapsed+5000};
    }
  }
  const level=(battle,u)=>tier(battle.typeBonds?.[u.team]?.counts[element(u)]||0);
  function basic(battle,u,target,dealt,api){
    const t=level(battle,u);if(!t||!u.alive||dealt<=0)return;
    const e=element(u);if(e!=='Fire'&&e!=='Electric')return;
    u.bondHits=(u.bondHits||0)+1;
    if(e==='Fire'&&u.bondHits%3===0&&target.alive){api.burn(target,t===2?12:8,2000);emit(battle,u,e,[target]);}
    if(e==='Electric'&&u.bondHits%4===0){
      const foes=battle.units.filter(v=>v.alive&&v.team!==u.team&&v!==target).sort((a,b)=>Math.abs(a.x-target.x)+Math.abs(a.y-target.y)-Math.abs(b.x-target.x)-Math.abs(b.y-target.y)).slice(0,t===2?3:2);
      foes.forEach(v=>api.damage(v,t===2?24:18));if(foes.length)emit(battle,u,e,foes);
    }
  }
  function cast(battle,u,api){
    const t=level(battle,u);if(!t||!u.alive)return;
    const e=element(u);
    if(e==='Ice'&&battle.elapsed>=(u.bondFrostReady||0)){
      u.bondFrostReady=battle.elapsed+6000;api.shield(u,u.maxHp*(t===2?.09:.06));
      const foe=battle.units.filter(v=>v.alive&&v.team!==u.team).sort((a,b)=>Math.abs(a.x-u.x)+Math.abs(a.y-u.y)-Math.abs(b.x-u.x)-Math.abs(b.y-u.y))[0];
      if(foe)foe.slowUntil=Math.max(foe.slowUntil||0,battle.elapsed+(t===2?2500:1500));
      emit(battle,u,e,[u,...(foe?[foe]:[])]);
    }
    if(e==='Arcane'){
      u.bondCasts=(u.bondCasts||0)+1;if(u.bondCasts%3)return;
      const allies=battle.units.filter(v=>v.alive&&v.team===u.team&&v!==u&&v.mana<v.manaMax).sort((a,b)=>a.mana/a.manaMax-b.mana/b.manaMax).slice(0,2);
      allies.forEach(v=>{const gain=Math.min(t===2?12:8,v.manaMax-v.mana);v.mana+=gain;api.floating(v,'+'+gain+' mana','mana');});
      if(allies.length)emit(battle,u,e,allies);
    }
  }
  function hurt(battle,u,api){
    const t=level(battle,u);
    if(!t||element(u)!=='Light'||!u.alive||u.hp<=0||u.hp/u.maxHp>=.3||u.bondWardUsed)return;
    u.bondWardUsed=true;u.burnUntil=0;u.burnDps=0;u.burnAccumulator=0;u.slowUntil=0;u.stunnedUntil=0;
    api.shield(u,u.maxHp*(t===2?.18:.12));emit(battle,u,'Light',[u]);
  }
  function lastEcho(battle,u,api){
    const t=level(battle,u);
    if(!t||element(u)!=='Shadow'||u.bondEchoUsed||u.bondFinalDeath)return false;
    u.bondEchoUsed=true;u.bondEchoUntil=battle.elapsed+(t===2?5000:3000);
    u.hp=Math.max(1,u.maxHp*.4);u.shield=0;u.targetId=null;
    u.burnUntil=0;u.burnDps=0;u.burnAccumulator=0;u.stunnedUntil=0;u.slowUntil=0;
    // Preserve cast locks, counters, mana and ultimateUsed: returning grants no free extra cast.
    api.floating(u,'LAST ECHO','status');emit(battle,u,'Shadow',[u]);return true;
  }
  function endEcho(battle,u,api){
    u.bondEchoUntil=0;u.bondFinalDeath=true;u.hp=0;u.shield=0;
    emit(battle,u,'Shadow',[u],'bond-echo-end');api.kill(u,null);
  }
  function update(battle,api){
    for(const u of battle.units)if(u.alive&&u.bondEchoUntil&&battle.elapsed>=u.bondEchoUntil)endEcho(battle,u,api);
    if(!battle.typeBonds)return;
    for(const team of ['player','enemy']){
      const b=battle.typeBonds[team],t=tier(b.counts.Nature||0);
      // Advance past missed pulses, without burst-healing after a large offline delta.
      if(!t||battle.elapsed<b.nextGrove)continue;
      b.nextGrove+=5000*(Math.floor((battle.elapsed-b.nextGrove)/5000)+1);
      const source=battle.units.find(u=>u.alive&&u.team===team&&element(u)==='Nature');
      const target=battle.units.filter(u=>u.alive&&u.team===team&&!u.bondEchoUntil&&u.hp<u.maxHp).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
      if(source&&target){api.heal(target,target.maxHp*(t===2?.09:.06));emit(battle,source,'Nature',[target]);}
    }
  }
  function finish(battle,api){for(const u of battle.units)if(u.alive&&u.bondEchoUntil)endEcho(battle,u,api);}
  root.AetherBonds=Object.freeze({catalog:Object.freeze(catalog),tier,description,start,basic,cast,hurt,lastEcho,update,finish,level});
})(globalThis);
