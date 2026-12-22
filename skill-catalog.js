/* Version 10 balance D. Shared by the client and the existing Node server. */
(function(root) {
  'use strict';
  const rules = root.AetherRules;
  if (!rules) throw new Error('AetherRules must load before the skill catalog.');
  const awakenings = {
    force:{name:'Primal Force',icon:'Striker',mark:'F',description:'+20% attack and +22% ability power.'},
    guard:{name:'Adaptive Guard',icon:'shield',mark:'G',description:'+25% maximum health, +12 armour and at least 10 starting mana.'},
    renewal:{name:'Renewal',icon:'heart',mark:'R',description:'After each successful mana skill, heal the two most injured living allies for 8% of their own maximum health. The caster can be one of them.'},
    ascendance:{name:'Ascendance',icon:'Arcane',mark:'U',description:'At full mana, replace the first mana skill of each battle with an elemental ultimate. Later casts use the selected skill. One ultimate per spirit per battle, even after revival.'}
  };
  // Damage/healing pairs are [flat × ability power, attack multiplier].
  // Percent healing/shield values use the recipient's maximum HP.
  const recipes = {
    cleave:{pattern:'crescent',text:'Strike the target and enemies within 1 tile for 100 × power + 0.7 × attack damage. Gain 18% attack for 3 seconds.',ops:[{target:'cluster',radius:1,damage:[100,.7]},{target:'self',buff:{attackPct:.18},duration:3000}]},
    eruption:{pattern:'eruption',text:'Hit the densest enemy cluster within 1 tile for 130 × power + 0.35 × attack damage; burn for 16 × power damage/second for 3 seconds.',ops:[{target:'denseCluster',radius:1,damage:[130,.35],burn:[16,3000]}]},
    piercing:{pattern:'lance',text:'Pierce enemies in a straight line toward the current target for 145 × power + 0.55 × attack damage each.',ops:[{target:'line',damage:[145,.55]}]},
    barrage:{pattern:'barrage',text:'Strike the three nearest enemies for 105 × power + 0.4 × attack damage each. The caster gains 20% attack speed for 3 seconds.',ops:[{target:'nearestEnemies',count:3,damage:[105,.4]},{target:'self',buff:{speedPct:.2},duration:3000}]},
    rush:{pattern:'comet',text:'Blink beside the weakest enemy, hit it for 140 × power + 0.8 × attack damage, then shield yourself for 110 × power.',ops:[{target:'weakEnemies',count:1,blink:true,damage:[140,.8]},{target:'self',shield:[110,0]}]},
    twinFang:{pattern:'double-slash',text:'Blink beside the weakest enemy and strike twice for 75 × power + 0.55 × attack per hit. Heal yourself for 20% of damage dealt.',ops:[{target:'weakEnemies',count:1,blink:true,hits:2,damage:[75,.55],leech:.2}]},
    execution:{pattern:'reaper',text:'Strike the weakest enemy for 155 × power + 0.65 × attack damage, increased by 40% if it is below 40% health.',ops:[{target:'weakEnemies',count:1,damage:[155,.65],execute:1.4}]},
    crossfire:{pattern:'crossfire',text:'Strike the weakest and strongest enemy for 145 × power + 0.45 × attack damage each. If there is one enemy, strike it once.',ops:[{target:'enemyExtremes',damage:[145,.45]}]},
    chain:{pattern:'chain',text:'Chain through up to four enemies for 125 × power + 0.35 × attack damage, losing 15% damage per jump. Slow them for 1.5 seconds.',ops:[{target:'chain',count:4,damage:[125,.35],falloff:.15,slow:1500}]},
    thunderhead:{pattern:'thunder',text:'Call lightning on the three highest-threat enemies for 125 × power + 0.3 × attack damage each; stun them for 0.6 seconds.',ops:[{target:'strongEnemies',count:3,damage:[125,.3],stun:600}]},
    orb:{pattern:'orbit',text:'Send three homing orbs into the current enemy for 65 × power + 0.3 × attack damage each. Refund 12 mana after casting.',ops:[{target:'current',hits:3,damage:[65,.3]}],refund:12},
    nova:{pattern:'nova',text:'Hit the densest cluster within 2 tiles for 105 × power + 0.3 × attack damage each. Slow victims for 2 seconds.',ops:[{target:'denseCluster',radius:2,damage:[105,.3],slow:2000}]},
    frostCage:{pattern:'cage',text:'Trap the current target and enemies within 1 tile: 95 × power + 0.3 × attack damage and a 1-second stun.',ops:[{target:'cluster',radius:1,damage:[95,.3],stun:1000}]},
    rootSnare:{pattern:'vines',text:'Entangle the three nearest enemies: 95 × power + 0.25 × attack damage, a 0.7-second stun and a 2.5-second slow.',ops:[{target:'nearestEnemies',count:3,damage:[95,.25],stun:700,slow:2500}]},
    siphon:{pattern:'drain',text:'Drain the two weakest enemies for 120 × power + 0.4 × attack damage each. Heal the most injured ally for 40% of total damage dealt.',ops:[{target:'weakEnemies',count:2,damage:[120,.4]}],drainHeal:.4},
    wave:{pattern:'wave',text:'Wash over the three nearest enemies for 110 × power + 0.4 × attack damage and slow them for 2 seconds. Heal yourself for 12% maximum HP.',ops:[{target:'nearestEnemies',count:3,damage:[110,.4],slow:2000},{target:'self',healPct:.12}]},
    bulwark:{pattern:'bastion',text:'Shield the two most injured allies for 155 × power + 6% of their maximum HP. Give both 10 armour for 4 seconds.',ops:[{target:'hurtAllies',count:2,shield:[155,0],shieldPct:.06,buff:{armor:10},duration:4000}]},
    retaliate:{pattern:'shockwave',text:'Shield yourself for 180 × power + 10% maximum HP. Strike the nearest enemy for 120 × power + 0.4 × attack and stun it for 0.8 seconds.',ops:[{target:'self',shield:[180,0],shieldPct:.1},{target:'nearestEnemies',count:1,damage:[120,.4],stun:800}]},
    aegis:{pattern:'aegis',text:'Cleanse burn, slow and stun from the two most injured allies and shield each for 150 × power + 5% maximum HP.',ops:[{target:'hurtAllies',count:2,cleanse:true,shield:[150,0],shieldPct:.05}]},
    sanctuary:{pattern:'sanctuary',text:'Heal the most injured ally for 140 × power + 8% of its maximum HP. Give it 15% damage reduction for 4 seconds.',ops:[{target:'hurtAllies',count:1,heal:[140,0],healPct:.08,buff:{damageReduction:.15},duration:4000}]},
    healingRain:{pattern:'rain',text:'Heal all living allies for 55 × power + 4% maximum HP, then grant 9 × power regeneration per second for 4 seconds.',ops:[{target:'allAllies',heal:[55,0],healPct:.04,regen:9,duration:4000}]},
    lifeLink:{pattern:'life-link',text:'Heal the three most injured allies for 90 × power + 3% maximum HP, then grant each 12 mana. The caster receives a refund if included.',ops:[{target:'hurtAllies',count:3,heal:[90,0],healPct:.03,mana:12}]},
    cleanse:{pattern:'bloom',text:'Cleanse burn, slow and stun from the two most injured allies, then heal each for 120 × power + 5% maximum HP.',ops:[{target:'hurtAllies',count:2,cleanse:true,heal:[120,0],healPct:.05}]},
    leechHeal:{pattern:'soul-stream',text:'Hit the weakest enemy for 145 × power + 0.3 × attack damage. Heal the most injured ally for 100 × power plus 45% of damage dealt.',ops:[{target:'weakEnemies',count:1,damage:[145,.3]},{target:'hurtAllies',count:1,heal:[100,0]}],drainHeal:.45},
    pulseHeal:{pattern:'pulse',text:'Heal the two most injured allies for 150 × power. Give each 20% attack speed for 3 seconds.',ops:[{target:'hurtAllies',count:2,heal:[150,0],buff:{speedPct:.2},duration:3000}]},
    battleHymn:{pattern:'war-banner',text:'Give the three highest-threat allies 20% attack and 15% attack speed for 4 seconds.',ops:[{target:'strongAllies',count:3,buff:{attackPct:.2,speedPct:.15},duration:4000}]},
    wardChorus:{pattern:'ward-ring',text:'Shield all allies for 70 × power and give 12% damage reduction for 4 seconds.',ops:[{target:'allAllies',shield:[70,0],buff:{damageReduction:.12},duration:4000}]},
    manaConduit:{pattern:'conduit',text:'Grant the three allies with the least mana 20 mana and 20% ability power for 4 seconds. If included, the caster receives a refund.',ops:[{target:'lowManaAllies',count:3,mana:20,buff:{abilityPct:.2},duration:4000}]},
    hasteField:{pattern:'spiral',text:'Give all allies 18% attack speed for 4 seconds. Slow the two nearest enemies for 2 seconds.',ops:[{target:'allAllies',buff:{speedPct:.18},duration:4000},{target:'nearestEnemies',count:2,slow:2000}]},
    dread:{pattern:'hex',text:'Damage the three strongest enemies for 85 × power + 0.2 × attack, slow them for 2.5 seconds, then give the two strongest allies 12% critical chance for 4 seconds.',ops:[{target:'strongEnemies',count:3,damage:[85,.2],slow:2500},{target:'strongAllies',count:2,buff:{crit:.12},duration:4000}]},
    radiantStrike:{pattern:'sunburst',text:'Strike the two nearest enemies for 120 × power + 0.5 × attack damage. Shield the most injured ally for 100 × power.',ops:[{target:'nearestEnemies',count:2,damage:[120,.5]},{target:'hurtAllies',count:1,shield:[100,0]}]},
    starShower:{pattern:'starfall',text:'Drop stars on the three highest-threat enemies for 135 × power + 0.3 × attack damage each. Grant yourself 18% ability power for 3 seconds.',ops:[{target:'strongEnemies',count:3,damage:[135,.3]},{target:'self',buff:{abilityPct:.18},duration:3000}]}
  };
  // Each entry is authored for a stable roster ID. No random generation or new unit IDs.
  const alternates = {
    cinderCub:['Cinder Cleave','cleave'],magmole:['Furnace Reprisal','retaliate'],ashwing:['Searing Pinion','piercing'],emberWyrm:['Volcanic Crown','eruption'],emberMedic:['Ember Sanctuary','sanctuary'],warflare:['March of Cinders','battleHymn'],coalback:['Coalheart Aegis','bulwark'],
    ripplefin:['Healing Rain','healingRain'],shellsprout:['Shell Reprisal','retaliate'],tideclaw:['Riptide Rush','rush'],coralSage:['Pearl Conduit','manaConduit'],tideNurse:['Purifying Tide','cleanse'],currentCaller:['Undertide Tempo','hasteField'],mistotter:['Mistfang Waltz','twinFang'],
    thornling:['Rootbound Snare','rootSnare'],mosskit:['Bramble Execution','execution'],bloombeak:['Petal Lifeline','lifeLink'],rootfox:['Briar Crossfire','crossfire'],bloomDoe:['Cleansing Bloom','cleanse'],groveHerald:['Grove Sanctuary','wardChorus'],brambletoad:['Living Bastion','bulwark'],
    sparkit:['Ion Lance','piercing'],zapfin:['Comet Pounce','rush'],arcwhale:['Stormfront','thunderhead'],voltDrake:['Voltaic Barrage','barrage'],pulseHare:['Resonant Hearts','pulseHeal'],voltConductor:['Overcharge Relay','manaConduit'],teslalynx:['Tesla Chain','chain'],
    snowpuff:['Rime Sanctuary','sanctuary'],frosthorn:['Glacier Reprisal','retaliate'],glacielle:['Crystal Crossfire','crossfire'],blizzardOwl:['Frozen Prison','frostCage'],frostFawn:['Snowmelt Rain','healingRain'],rimeBell:['Winter Aegis','aegis'],icecarapace:['Crystal Crescent','cleave'],
    gloomimp:['Dusk Siphon','siphon'],duskmoth:['Twin Moon Cuts','twinFang'],shadeclaw:['Last Eclipse','execution'],voidseer:['Orbit of Ruin','orb'],duskLeech:['Soul Transfusion','leechHeal'],nightDrummer:['Midnight Hex','dread'],veilhound:['Veil Crossfire','crossfire'],
    glimmerbug:['Dawn Sanctuary','sanctuary'],prismtail:['Prismatic Lance','piercing'],solara:['Cleansing Radiance','cleanse'],sunlion:['Solar Crescent','cleave'],haloDove:['Halo Lifeline','lifeLink'],dawnStandard:['Banner of Daybreak','battleHymn'],lumenkit:['Sunburst Pounce','radiantStrike'],
    runelet:['Orbiting Runes','orb'],runebear:['Runic Bastion','bulwark'],starmage:['Astral Barrage','barrage'],aetherion:['Astral Singularity','nova'],runeOracle:['Oracle Pulse','pulseHeal'],aetherMaestro:['Aether Tempo','hasteField'],glyphmantis:['Glyph Comet','rush']
  };

  // Authored per-spirit tuning: the first skill is the established baseline.
  // Same mana cost, different target/tempo/utility tradeoffs; no runtime auto-scaling.
  const tuning = {
    cinderCub:{ops:[{target:'cluster',radius:1,damage:[115,.75]},{target:'self',buff:{attackPct:.18},duration:3000}]},
    thornling:{ops:[{target:'nearestEnemies',count:3,damage:[70,.2],stun:500,slow:2000}]},
    ripplefin:{ops:[{target:'hurtAllies',count:3,heal:[50,0],healPct:.02,regen:6,duration:3000}]},
    sparkit:{ops:[{target:'line',count:3,damage:[195,.5]}]},
    gloomimp:{ops:[{target:'weakEnemies',count:2,damage:[65,.2]}],drainHeal:.25},
    glimmerbug:{ops:[{target:'hurtAllies',count:1,heal:[110,0],healPct:.055,buff:{damageReduction:.12},duration:3500}]},
    frosthorn:{ops:[{target:'self',shield:[95,0],shieldPct:.04},{target:'nearestEnemies',count:1,damage:[95,.45],stun:500}]},
    duskmoth:{ops:[{target:'weakEnemies',count:1,blink:true,hits:2,damage:[55,.5],leech:.12}]},
    magmole:{ops:[{target:'self',shield:[55,0],shieldPct:.02},{target:'nearestEnemies',count:1,damage:[105,.38],stun:500}]},
    mosskit:{ops:[{target:'weakEnemies',count:1,damage:[170,.85],execute:1.4}]},
    prismtail:{ops:[{target:'line',count:3,damage:[235,.85]}]},
    runebear:{ops:[{target:'hurtAllies',count:3,shield:[175,0],shieldPct:.085,buff:{armor:12},duration:4000}]},
    ashwing:{ops:[{target:'line',count:3,damage:[275,.8]}]},
    bloombeak:{ops:[{target:'hurtAllies',count:3,heal:[145,0],healPct:.055,mana:18}]},
    tideclaw:{ops:[{target:'weakEnemies',count:1,blink:true,damage:[210,1]},{target:'self',shield:[135,0]}]},
    rootfox:{ops:[{target:'enemyExtremes',damage:[235,.6]}]},
    arcwhale:{ops:[{target:'strongEnemies',count:3,damage:[115,.28],stun:500}]},
    coralSage:{ops:[{target:'lowManaAllies',count:3,mana:24,buff:{abilityPct:.26},duration:5000}]},
    glacielle:{ops:[{target:'enemyExtremes',damage:[245,.7]}]},
    shadeclaw:{ops:[{target:'weakEnemies',count:1,damage:[210,.9],execute:1.4}]},
    solara:{ops:[{target:'hurtAllies',count:3,cleanse:true,heal:[240,0],healPct:.12}]},
    voidseer:{ops:[{target:'current',hits:3,damage:[120,.5]}],refund:10},
    starmage:{ops:[{target:'nearestEnemies',count:3,damage:[155,.55]},{target:'self',buff:{speedPct:.2},duration:3000}]},
    voltDrake:{ops:[{target:'nearestEnemies',count:3,damage:[125,.45]},{target:'self',buff:{speedPct:.2},duration:3000}]},
    emberWyrm:{ops:[{target:'denseCluster',radius:1,damage:[270,.8],burn:[26,3000]}]},
    blizzardOwl:{ops:[{target:'cluster',radius:1,damage:[270,.65],stun:1250}]},
    sunlion:{ops:[{target:'cluster',radius:1,damage:[235,.85]},{target:'self',shield:[180,0],shieldPct:.08,buff:{attackPct:.2},duration:4000}]},
    aetherion:{ops:[{target:'denseCluster',radius:2,damage:[135,.45],slow:2000}]},
    warflare:{ops:[{target:'strongAllies',count:2,buff:{attackPct:.08,speedPct:.1},duration:4000}]},
    tideNurse:{ops:[{target:'hurtAllies',count:2,cleanse:true,heal:[65,0],healPct:.025}]},
    groveHerald:{ops:[{target:'hurtAllies',count:3,shield:[45,0],buff:{damageReduction:.06},duration:3500}]},
    pulseHare:{ops:[{target:'hurtAllies',count:2,heal:[110,0],healPct:.022,buff:{speedPct:.12},duration:3000}]},
    voltConductor:{ops:[{target:'lowManaAllies',count:4,mana:22,buff:{abilityPct:.3},duration:5500}]},
    frostFawn:{ops:[{target:'hurtAllies',count:3,heal:[45,0],healPct:.018,regen:6,duration:3000}]},
    rimeBell:{ops:[{target:'hurtAllies',count:2,cleanse:true,shield:[90,0],shieldPct:.065}]},
    dawnStandard:{ops:[{target:'strongAllies',count:3,buff:{attackPct:.2,speedPct:.15},duration:4000,shield:[30,0]}]},
    nightDrummer:{ops:[{target:'strongEnemies',count:2,damage:[30,.1],slow:1000},{target:'strongAllies',count:2,buff:{crit:.1},duration:4000}]},
    haloDove:{ops:[{target:'hurtAllies',count:3,heal:[200,0],healPct:.08,mana:18}]},
    runeOracle:{ops:[{target:'hurtAllies',count:2,heal:[185,0],healPct:.05,buff:{speedPct:.15},duration:4000}]},
    aetherMaestro:{ops:[{target:'allAllies',buff:{speedPct:.28},duration:6000,shield:[150,0],shieldPct:.025},{target:'nearestEnemies',count:2,slow:2000}]},
    coalback:{ops:[{target:'hurtAllies',count:2,shield:[195,0],shieldPct:.08,buff:{armor:10},duration:4000}]},
    mistotter:{ops:[{target:'weakEnemies',count:1,blink:true,hits:2,damage:[55,.38],leech:.2}]},
    brambletoad:{ops:[{target:'hurtAllies',count:2,shield:[185,0],shieldPct:.08,buff:{armor:10},duration:4000}]},
    teslalynx:{ops:[{target:'chain',count:4,damage:[120,.35],falloff:.15,slow:1200}]},
    veilhound:{ops:[{target:'enemyExtremes',damage:[80,.25]}]},
    lumenkit:{ops:[{target:'nearestEnemies',count:2,damage:[60,.2]},{target:'hurtAllies',count:1,shield:[50,0]}]}
  };
  // Exact descriptions are generated from the same operations the resolver uses.
  // This keeps inspector, preview, documentation and gameplay coefficients aligned.
  function describeSkill(spec) {
    const n=x=>String(Math.round(x*1000)/1000),pct=x=>n(x*100)+'%',seconds=x=>n(x/1000)+' seconds';
    const amount=(a,p=0)=>[a?.[0]?n(a[0])+' × power':'',a?.[1]?n(a[1])+' × attack':'',p?pct(p)+' recipient maximum HP':''].filter(Boolean).join(' + ');
    const labels={attackPct:'attack',speedPct:'attack speed',abilityPct:'ability power',armor:'armour',crit:'critical chance',damageReduction:'damage reduction'};
    const target=op=>({self:'Self',current:'Current enemy',allAllies:'All living allies',allEnemies:'All living enemies',
      hurtAllies:'Up to '+(op.count||8)+' most injured living allies',strongAllies:'Up to '+(op.count||8)+' highest-threat living allies',
      lowManaAllies:'Up to '+(op.count||8)+' allies with the lowest mana percentage',weakEnemies:'Up to '+(op.count||8)+' lowest-HP-percentage enemies',
      strongEnemies:'Up to '+(op.count||8)+' highest-threat enemies',nearestEnemies:'Up to '+(op.count||8)+' nearest enemies',
      enemyExtremes:'The weakest enemy and the highest-threat other enemy (one hit if only one enemy remains)',chain:'Chain through up to '+(op.count||4)+' enemies',
      cluster:'Enemies within '+op.radius+' tile'+(op.radius===1?'':'s')+' of the current target',
      denseCluster:'Enemies in the densest cluster within '+op.radius+' tile'+(op.radius===1?'':'s'),
      line:'Up to '+(op.count||8)+' enemies in a straight line toward the current target'})[op.target];
    const text=spec.ops.map(op=>{
      const parts=[];
      if(op.blink)parts.push('blink beside the first target');
      if(op.damage)parts.push((op.hits?'hit '+op.hits+' times for ':'deal ')+amount(op.damage)+' damage'+(op.hits?' per hit':'')+(op.falloff?', losing '+pct(op.falloff)+' of initial damage per jump':'')+(op.execute?', +'+pct(op.execute-1)+' damage below 40% HP':''));
      if(op.burn)parts.push('burn for '+n(op.burn[0])+' × power per second for '+seconds(op.burn[1]));
      if(op.stun)parts.push('stun for '+seconds(op.stun));if(op.slow)parts.push('slow for '+seconds(op.slow));
      if(op.cleanse)parts.push('cleanse burn, slow and stun');
      if(op.heal||op.healPct)parts.push('heal '+amount(op.heal,op.healPct));
      if(op.shield||op.shieldPct)parts.push('shield for '+amount(op.shield,op.shieldPct));
      if(op.regen)parts.push('regenerate '+n(op.regen)+' × power per second for '+seconds(op.duration));
      if(op.buff)parts.push(Object.entries(op.buff).map(([k,v])=>'+'+(k==='armor'?n(v):pct(v))+' '+labels[k]).join(', ')+' for '+seconds(op.duration));
      if(op.mana)parts.push('grant '+n(op.mana)+' mana (refund if the caster is included)');
      if(op.leech)parts.push('heal the caster for '+pct(op.leech)+' of damage dealt');
      return target(op)+': '+parts.join('; ')+'.';
    });
    if(spec.drainHeal)text.push('Heal the most injured living ally for '+pct(spec.drainHeal)+' of total damage dealt.');
    if(spec.refund)text.push('Refund '+spec.refund+' mana.');
    return text.join(' ');
  }

  const primaryPatterns = {
    flareBurst:'eruption',magmaPulse:'shockwave',fireVolley:'barrage',meteorBreath:'meteor',furnaceGuard:'bastion',
    tidalMend:'life-link',shellWard:'aegis',tidalCrash:'wave',coralWard:'ward-ring',undertow:'drain',
    barkBarrier:'bastion',vineAmbush:'vines',verdantSong:'bloom',thornVolley:'lance',brambleShelter:'sanctuary',
    chainSpark:'chain',staticDash:'comet',arcSurge:'chain',thunderArc:'thunder',capacitorBurst:'nova',
    snowBlessing:'rain',glacialRam:'shockwave',iceLance:'lance',blizzard:'snow',coldSnap:'cage',
    gloomBolt:'reaper',shadowDive:'double-slash',eclipseCut:'crescent',voidPulse:'soul-stream',veilBolt:'hex',
    sparkleWard:'conduit',prismVolley:'crossfire',sunrise:'sunburst',solarRoar:'sunburst',dawnPounce:'comet',
    runeNova:'nova',arcaneBulwark:'ward-ring',starfall:'starfall',aetherBeam:'beam',riftCut:'double-slash'
  };
  const healingPatterns=['sanctuary','rain','bloom','pulse','life-link','soul-stream','sunburst','orbit'];
  const buffPatterns=['war-banner','wave','vines','conduit','ward-ring','hex','aegis','spiral'];
  const ultimates = {
    Fire:{name:'Worldfire',pattern:'ultimate-inferno',ops:[{target:'denseCluster',radius:2,damage:[230,.62],burn:[22,3000]}]},
    Water:{name:'Sovereign Tide',pattern:'ultimate-deluge',ops:[{target:'allEnemies',damage:[135,.32],slow:1800},{target:'allAllies',heal:[55,0],healPct:.05}]},
    Nature:{name:'Worldtree Awakening',pattern:'ultimate-worldtree',ops:[{target:'allEnemies',damage:[125,.28],stun:700},{target:'allAllies',heal:[65,0],regen:10,duration:4000}]},
    Electric:{name:'Heavenstorm',pattern:'ultimate-tempest',ops:[{target:'chain',count:5,damage:[205,.48],falloff:.12,stun:550}]},
    Ice:{name:'Absolute Winter',pattern:'ultimate-glacier',ops:[{target:'allEnemies',damage:[125,.32],stun:850,slow:2000},{target:'allAllies',shield:[65,0]}]},
    Shadow:{name:'Total Eclipse',pattern:'ultimate-eclipse',ops:[{target:'allEnemies',damage:[145,.45],execute:1.25,leech:.12}]},
    Light:{name:'Dawn of Aether',pattern:'ultimate-dawn',ops:[{target:'allAllies',cleanse:true,heal:[100,0],healPct:.05,shield:[60,0]},{target:'allEnemies',damage:[90,.2]}]},
    Arcane:{name:'Celestial Collapse',pattern:'ultimate-cosmos',ops:[{target:'strongEnemies',count:4,damage:[195,.45]},{target:'self',shield:[110,0]}],refund:10}
  };
  Object.values(ultimates).forEach(spec=>{spec.text=describeSkill(spec);});
  function normalizeChoice(value) {return value === 'alternate' ? 'alternate' : 'primary';}
  function normalizeAwakening(value, star=2) {
    if (value==='force'||value==='guard') return value;
    return Number(star)>=2 && (value==='renewal'||value==='ascendance') ? value : null;
  }
  const roster={};
  for(const [key,def] of Object.entries(rules.units)) {
    const entry=alternates[key];if(!entry||!recipes[entry[1]])throw new Error('Missing alternate skill: '+key);
    const i=rules.elements.indexOf(def.element);
    const pattern=def.abilityKey==='supportHeal'?healingPatterns[i]:def.abilityKey==='supportBuff'?buffPatterns[i]:primaryPatterns[def.abilityKey];
    if(!pattern)throw new Error('Missing primary animation: '+def.abilityKey);
    const alternate={...recipes[entry[1]],...tuning[key],id:'alternate',recipe:entry[1],name:entry[0],mana:def.manaMax};
    alternate.text=describeSkill(alternate);
    roster[key]={
      primary:{id:'primary',name:def.ability,text:def.abilityText,mana:def.manaMax,pattern},
      alternate,
      ultimate:{...ultimates[def.element],mana:def.manaMax}
    };
  }
  function deepFreeze(value) {Object.values(value).forEach(v=>{if(v&&typeof v==='object')deepFreeze(v);});return Object.freeze(value);}
  root.AetherSkills=deepFreeze({revision:'balance-d',awakenings,recipes,roster,ultimates,describeSkill,normalizeChoice,normalizeAwakening,
    selected:(unit)=>roster[unit.defKey]?.[normalizeChoice(unit.skillChoice)]});
})(globalThis);
