/* Version 10 animation revision A. Presentation reads snapshots only.
   No storage, networking, gameplay RNG, balance data, or simulation writes. */
(function(root){
  'use strict';
  const data=root.AetherAnimationData;
  if(!data)return;
  const escape=s=>String(s??'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const hash=s=>Array.from(String(s)).reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,0);
  const reduced=()=>Boolean(root.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  let battle=null;
  const tracks=new Map();
  function begin(next){if(battle!==next){tracks.clear();battle=next;}}
  function pose(unit,now){
    let track=tracks.get(unit.combatId);
    if(!track){track={x:unit.x,y:unit.y,movedAt:-Infinity,deadAt:null};tracks.set(unit.combatId,track);}
    if(unit.x!==track.x||unit.y!==track.y){
      track.dx=track.x-unit.x;track.dy=track.y-unit.y;track.x=unit.x;track.y=unit.y;track.movedAt=now;
    }
    if(!unit.alive&&track.deadAt===null)track.deadAt=now;
    const moving=now-track.movedAt<240;
    let action=unit.alive?(unit.actionUntil>now?unit.actionClass:moving?'walk':'idle'):'defeat';
    if(!data.states.includes(action))action='idle';
    let f;
    if(action==='defeat')f=Math.min(5,Math.floor((now-track.deadAt)/90));
    else if(action==='attack'||action==='cast'||action==='hit'){
      const duration={attack:260,cast:470,hit:170}[action];f=Math.max(0,Math.min(5,Math.floor((1-(unit.actionUntil-now)/duration)*6)));
    }else f=Math.floor((now+hash(unit.combatId)%500)/(action==='walk'?65:170))%6;
    const stopped=unit.stunnedUntil>now;
    if(stopped){action='idle';f=0;}
    if(reduced())f=0;
    const progress=reduced()||stopped?0:Math.max(0,1-(now-track.movedAt)/220);
    return {action,frame:f,x:(track.dx||0)*progress*100||0,y:(track.dy||0)*progress*100||0,hidden:action==='defeat'&&now-track.deadAt>=540,stunned:stopped};
  }
  function unitHtml(key,still,visual){
    const sheet=data.units[key];if(!sheet)return still;
    const row=visual?data.states.indexOf(visual.action):0;
    const column=visual?.frame||0;
    const style=`--sprite-sheet:url('${sheet}');--sprite-row:${Math.max(0,row)*20}%;--sprite-col:${column*20}%;--sprite-delay:-${(hash(key)+(root.performance?.now?.()||0))%1020}ms;--sprite-x:${visual?.x||0}%;--sprite-y:${visual?.y||0}%`;
    return `<span class="animated-unit${visual?' battle-pose':''}" data-pose="${visual?.action||'idle'}" style="${style}" aria-hidden="true"><span class="motion-frame"></span><span class="motion-still">${still}</span><img class="motion-loader" src="${sheet}" alt="" loading="eager" /></span>`;
  }
  function iconHtml(key,fallback='✦'){
    const sheet=data.icons[key];if(!sheet)return escape(fallback);
    const still=sheet.replace(/\.png$/,'-still.png');
    return `<span class="animated-icon" style="--icon-sheet:url('${sheet}');--icon-delay:-${(hash(key)+(root.performance?.now?.()||0))%1800}ms" aria-hidden="true"><span class="icon-frame"></span><span class="motion-still"><img class="pixel-icon" src="${still}" data-art-fallback="${escape(fallback)}" alt="" width="20" height="20"/></span><img class="motion-loader" src="${sheet}" alt="" /></span>`;
  }
  function effectHtml(key,frame=0){
    const sheet=data.effects[key];if(!sheet||reduced())return '';
    return `<span class="pixel-effect" aria-hidden="true" style="background-image:url('${sheet}');background-position:${Math.max(0,Math.min(5,frame))*20}% 0"></span>`;
  }
  // Asset loading promotes each wrapper only after its atlas succeeds. The
  // original still and its V10 custom-image fallback remain available on error.
  document.addEventListener('load',e=>{
    if(e.target?.classList?.contains('motion-loader'))e.target.parentElement?.classList.add('motion-ready');
  },true);
  document.addEventListener('error',e=>{
    if(e.target?.classList?.contains('motion-loader'))e.target.parentElement?.classList.remove('motion-ready');
  },true);
  const glyphs=Object.keys(data.glyphs).sort((a,b)=>b.length-a.length);
  const pattern=new RegExp(glyphs.map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'gu');
  function textArt(node){
    if(!node.parentElement||node.parentElement.closest('script,style,textarea,input,option,.animated-icon,.animated-unit,[data-keep-text],.brand-copy,.online-player-name'))return;
    const value=node.textContent;pattern.lastIndex=0;
    if(!pattern.test(value))return;
    pattern.lastIndex=0;const fragment=document.createDocumentFragment();let from=0;
    for(const match of value.matchAll(pattern)){
      if(match.index>from)fragment.append(document.createTextNode(value.slice(from,match.index)));
      const span=document.createElement('span');span.className='pixel-glyph';span.setAttribute('role','img');span.setAttribute('aria-label',match[0]);
      span.innerHTML=iconHtml(data.glyphs[match[0]],match[0]);fragment.append(span);
      from=match.index+match[0].length;
      if(value[from]==='\ufe0f'||value[from]==='\ufe0e')from++;
    }
    if(from<value.length)fragment.append(document.createTextNode(value.slice(from)));
    node.replaceWith(fragment);
  }
  function enhance(node){
    if(node.nodeType===3){textArt(node);return;}
    if(node.nodeType!==1||node.closest('.animated-unit,.animated-icon'))return;
    const walker=document.createTreeWalker(node,4);const texts=[];while(walker.nextNode())texts.push(walker.currentNode);
    texts.forEach(textArt);
  }
  function mount(){
    document.querySelectorAll('img.pixel-icon').forEach(img=>{
      const key=img.getAttribute('src')?.match(/\/pixel\/icons\/(\w+)\.png$/)?.[1];
      if(key&&data.icons[key]){const host=document.createElement('span');host.innerHTML=iconHtml(key);img.replaceWith(host.firstElementChild);}
    });
    document.querySelectorAll('#helpButton,#titleHelpButton').forEach(button=>{button.innerHTML=iconHtml('help','?');});
    // The original title's exact roster stays the same; only presentation changes.
    document.querySelectorAll('.title-orb img,.preview-spirit img').forEach(img=>{
      const key=img.getAttribute('src')?.match(/\/units\/(\w+)\.png$/)?.[1];
      if(key){const host=document.createElement('span');host.innerHTML=unitHtml(key,img.outerHTML);img.replaceWith(host.firstElementChild);}
    });
    const observer=new MutationObserver(changes=>{
      observer.disconnect();
      for(const change of changes){if(change.type==='characterData')enhance(change.target);else change.addedNodes.forEach(enhance);}
      observer.observe(document.body,{childList:true,subtree:true,characterData:true});
    });
    enhance(document.body);observer.observe(document.body,{childList:true,subtree:true,characterData:true});
    // Square fireflies/cloud wisps use CSS steps and obey reduced motion.
    document.querySelectorAll('.title-arena-preview,.board-area').forEach(el=>{
      const motes=document.createElement('span');motes.className='arena-motes';motes.setAttribute('aria-hidden','true');el.append(motes);
    });
  }
  root.AetherMotion=Object.freeze({data,begin,pose,unitHtml,iconHtml,effectHtml});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})(globalThis);
