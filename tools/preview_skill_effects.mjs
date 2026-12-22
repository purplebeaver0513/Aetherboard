/** Render the shipped vector animation code into standalone review sheets (no browser). */
import fs from 'node:fs';
import '../public/rules.js';import '../public/skill-catalog.js';import '../public/skill-effects.js';
const FX=globalThis.AetherSkillFX;
const directory=new URL('../docs/skills-c/',import.meta.url);fs.mkdirSync(directory,{recursive:true});
const grid=()=>Array.from({length:48},(_,i)=>`<rect x="${i%8*32}" y="${Math.floor(i/8)*32}" width="31" height="31" fill="${(Math.floor(i/8)+i)%2?'#203d41':'#244548'}"/>`).join('');
const unit=(x,y,c)=>`<rect x="${x*32+9}" y="${y*32+12}" width="14" height="12" fill="${c}"/><rect x="${x*32+12}" y="${y*32+6}" width="8" height="8" fill="#e2ddbf"/>`;
function board(event,now){return grid()+unit(event.source.x,event.source.y,'#81c9de')+event.targets.map(p=>unit(p.x,p.y,p.team==='player'?'#81c9de':'#e39880')).join('')+FX.draw(event,now);}
const event=(pattern,element)=>{
 const source={x:2,y:4,team:'player'},ally={x:3,y:4,team:'player'},enemies=[{x:5,y:1,team:'enemy'},{x:4,y:2,team:'enemy'},{x:6,y:2,team:'enemy'}];
 const spec=Object.values(AetherSkills.roster).flatMap(set=>Object.values(set)).find(s=>s.pattern===pattern),points=[];
 for(const op of spec?.ops||[]){
  const pool=op.target==='self'?[source]:op.target.endsWith('Allies')?[ally,source]:enemies;
  pool.slice(0,op.count||pool.length).forEach(p=>points.push({...p,damage:!!op.damage,heal:!!(op.heal||op.healPct||op.regen),shield:!!(op.shield||op.shieldPct),buff:!!(op.buff||op.mana||op.cleanse)}));
  if(op.leech)points.push({...source,heal:true});
 }
 if(spec?.drainHeal)points.push({...ally,heal:true});
 const supportive=['bastion','aegis','ward-ring','sanctuary','rain','life-link','bloom','renewal','pulse','war-banner','conduit','spiral'].includes(pattern);
 const fallback=supportive?[{...ally,heal:true}]:enemies;
 return {start:0,duration:1600,expires:1600,source,targets:points.length?[...new Map(points.map(p=>[p.team+':'+p.x+':'+p.y,p])).values()]:fallback,pattern,element,ultimate:pattern.startsWith('ultimate')};
};
const ult=Object.entries(AetherSkills.ultimates);
for(let frame=0;frame<20;frame++){
 const cells=ult.map(([element,spec],i)=>`<g transform="translate(${i%4*264},${Math.floor(i/4)*224})"><text x="8" y="19" fill="#efdcaa" font-size="12" font-family="DejaVu Sans">${spec.name}</text><g transform="translate(4,28)">${board(event(spec.pattern,element),frame*75)}</g></g>`).join('');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1056" height="448" viewBox="0 0 1056 448" shape-rendering="crispEdges"><rect width="1056" height="448" fill="#10252d"/>${cells}</svg>`;
 fs.writeFileSync(new URL(`ultimate-frame-${String(frame).padStart(2,'0')}.svg`,directory),svg);
}
const elementFor=pattern=>Object.entries(AetherSkills.roster).find(([,set])=>Object.values(set).some(s=>s.pattern===pattern))?.[0];
const cells=FX.patterns.map((pattern,i)=>`<g transform="translate(${i%4*264},${Math.floor(i/4)*224})"><text x="8" y="19" fill="#efdcaa" font-size="12" font-family="DejaVu Sans">${pattern}</text><g transform="translate(4,28)">${board(event(pattern,AetherRules.units[elementFor(pattern)]?.element||'Nature'),650)}</g></g>`).join('');
fs.writeFileSync(new URL('all-effects.svg',directory),`<svg xmlns="http://www.w3.org/2000/svg" width="1056" height="${Math.ceil(FX.patterns.length/4)*224}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#10252d"/>${cells}</svg>`);
console.log('Rendered 44 effect families and 20 frames of the eight ultimates from shipped code.');
