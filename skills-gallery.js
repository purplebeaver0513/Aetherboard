/* Standalone animation review; never reads or writes a game save. */
(function(){
  const $=id=>document.getElementById(id),S=globalThis.AetherSkills,R=globalThis.AetherRules;
  const select=$('spirit'),board=$('board'),effects=$('effects');
  for(const [key,def] of Object.entries(R.units).sort((a,b)=>a[1].name.localeCompare(b[1].name))){const o=document.createElement('option');o.value=key;o.textContent=`${def.name} · ${def.element} ${def.role}`;select.append(o);}
  select.value='cinderCub';let mode='primary',playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,time=0,last=null;
  const actors=[{x:2,y:4,team:'player'},{x:5,y:1,team:'enemy'},{x:4,y:2,team:'enemy'},{x:6,y:2,team:'enemy'},{x:3,y:4,team:'player'}];
  function sampleTargets(spec,def){
    const points=[];
    for(const op of spec.ops||[]){
      const friendly=op.target==='self'||op.target.endsWith('Allies');
      const pool=op.target==='self'?[actors[0]]:friendly?[actors[4],actors[0]]:actors.slice(1,4);
      pool.slice(0,op.count||pool.length).forEach(p=>points.push({...p,damage:!!op.damage,heal:!!(op.heal||op.healPct||op.regen),shield:!!(op.shield||op.shieldPct),buff:!!(op.buff||op.mana||op.cleanse)}));
      if(op.leech)points.push({...actors[0],heal:true});
    }
    if(spec.drainHeal)points.push({...actors[4],heal:true});
    if(points.length)return points;
    const supportive=def.abilityKey==='supportHeal'||def.abilityKey==='supportBuff'||['bastion','aegis','ward-ring','sanctuary','rain','life-link','bloom','conduit'].includes(spec.pattern);
    return (supportive?[actors[4],actors[0]]:actors.slice(1,4)).map(p=>({...p,heal:def.abilityKey==='supportHeal',buff:supportive,damage:!supportive}));
  }
  const bondMode=()=>mode.startsWith('bond');
  const durationFor=()=>bondMode()?(R.units[select.value].element==='Water'?1400:900):mode.startsWith('tide')?1400:mode==='basic'?360:mode==='ultimate'?1650:800;
  const specFor=()=>bondMode()?{...AetherBonds.catalog[R.units[select.value].element],mana:0}:mode.startsWith('tide')?{pattern:'opening-tide',name:'Opening Tide',mana:0,text:'3 Water: 40 damage; 5 Water: 80 damage to every enemy, before defenses. Once per battle at 0.9 seconds.'}:mode==='basic'?{pattern:'elemental-strike',name:'Elemental attack',mana:0,text:'Element-shaped basic attacks; combat damage and attack speed unchanged.'}:S.roster[select.value][mode];
  function draw(){
    const spec=specFor(),def=R.units[select.value],duration=durationFor();
    const event={start:0,duration,expires:duration,source:actors[0],targets:bondMode()?(def.element==='Water'?(time>=900?actors.slice(1,4):[]):def.element==='Nature'?[actors[4]]:['Shadow','Light'].includes(def.element)?[actors[0]]:def.element==='Ice'?[actors[0],actors[1]]:def.element==='Arcane'?[actors[4]]:def.element==='Fire'?[actors[1]]:def.element==='Electric'?actors.slice(1,mode==='bond5'?4:3):actors.slice(1,4)):mode.startsWith('tide')?(time>=900?actors.slice(1,4):[]):mode==='basic'?[actors[1]]:sampleTargets(spec,def),pattern:spec.pattern,name:spec.name,element:mode.startsWith('tide')?'Water':def.element,role:def.role,count:(mode==='tide5'||mode==='bond5')?5:3,opening:mode.startsWith('tide'),ultimate:mode==='ultimate'};
    effects.innerHTML=AetherSkillFX.html([event],Math.min(time,duration-1),false);
    $('frame').value=String(Math.min(19,Math.floor(time/duration*20)));$('frameValue').textContent=`${Number($('frame').value)+1} / 20`;
  }
  function load(){
    const spec=specFor(),def=R.units[select.value];
    $('name').textContent=spec.name;$('meta').textContent=bondMode()?`${def.element} · ${mode==='bond5'?'5+':'3–4'} deployed · no mana cost`:mode.startsWith('tide')?'Water team synergy · no mana cost':`${def.element} · ${def.role} · ${spec.mana} mana`;$('description').textContent=bondMode()?AetherBonds.description(def.element,mode==='bond5'?5:3):spec.text;
    $('unlock').textContent=bondMode()?'Activates at 3 matching deployed spirits; stronger at 5. Preview shows the trigger effect.':mode.startsWith('tide')?'Deploy at least 3 Water spirits. Both teams can trigger a tide.':mode==='basic'?'Every spirit attacks with its own element.':mode==='ultimate'?'Ascendance: replaces the first full-mana cast each battle. Cannot repeat after revival.':'Equip this skill in your spirit’s panel while planning.';
    const visibleActors=mode.startsWith('tide')?[...actors.slice(1,4),...Array.from({length:mode==='tide5'?5:3},(_,i)=>({x:i+1,y:4,team:'player'}))]:actors;
    board.querySelectorAll('img').forEach(x=>x.remove());visibleActors.forEach((p,i)=>{const img=document.createElement('img');img.src=`assets/pixel/units/${mode.startsWith('tide')?(p.team==='player'?'ripplefin':'gloomimp'):i===0?select.value:i===4?'thornling':['','gloomimp','frosthorn','ripplefin'][i]}.png`;img.className='preview-art '+(p.team==='player'?'ally':'enemy');img.alt=i===0?def.name:p.team==='player'?'Ally target':'Enemy target';img.style.left=`${(p.x+.5)/8*100}%`;img.style.top=`${(p.y+.5)/6*100}%`;board.insertBefore(img,effects);});
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));time=0;draw();
  }
  select.addEventListener('change',load);document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;load();}));
  function updateButton(){$('playPause').textContent=playing?'Pause':'Play';$('playPause').setAttribute('aria-pressed',String(playing));}
  $('playPause').addEventListener('click',()=>{playing=!playing;last=null;updateButton();});$('restart').addEventListener('click',()=>{time=0;draw();});
  $('frame').addEventListener('input',()=>{playing=false;updateButton();time=Number($('frame').value)/20*durationFor();draw();});
  function tick(now){if(playing&&last!==null){const duration=durationFor();time=(time+Math.min(100,now-last))%(duration+350);draw();}last=now;requestAnimationFrame(tick);}
  load();updateButton();requestAnimationFrame(tick);
})();
