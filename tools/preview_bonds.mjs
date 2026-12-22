/* Native effect preview, not a recording of gameplay or browser acceptance. */
import fs from 'node:fs';import {createRequire} from 'node:module';
import '../public/rules.js';import '../public/type-bonds.js';import '../public/skill-effects.js';
const require=createRequire(import.meta.url),sharp=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/sharp');
const dir='docs/bonds-f';fs.mkdirSync(dir,{recursive:true});
const grid=Array.from({length:48},(_,i)=>`<rect x="${i%8*32}" y="${Math.floor(i/8)*32}" width="31" height="31" fill="${(i+Math.floor(i/8))%2?'#244047':'#203941'}"/>`).join('');
const sprite=(key,x,y,opacity=1)=>`<image opacity="${opacity}" href="data:image/png;base64,${fs.readFileSync('public/assets/pixel/units/'+key+'.png').toString('base64')}" x="${x*32}" y="${y*32}" width="32" height="32"/>`;
const triggers={Fire:'THIRD HIT',Water:'BATTLE OPENING',Nature:'EVERY 5 SECONDS',Electric:'FOURTH HIT',Ice:'MANA CAST',Shadow:'AFTER DEFEAT',Light:'BELOW 30% HP',Arcane:'THIRD MANA CAST'};
for(let frame=0;frame<44;frame++){
 const now=frame*100;
 const panels=Object.entries(AetherBonds.catalog).map(([element,spec],i)=>{
  const key=Object.keys(AetherRules.units).find(k=>AetherRules.units[k].element===element);
  const source={x:2,y:4,team:'player'},ally={x:4,y:4,team:'player'},enemies=[{x:2,y:1,team:'enemy'},{x:4,y:1,team:'enemy'},{x:6,y:2,team:'enemy'}];
  const targets=['Nature','Light'].includes(element)?[ally]:element==='Shadow'?[source]:element==='Ice'?[source,enemies[0]]:element==='Arcane'?[ally,{x:6,y:4,team:'player'}]:element==='Fire'?[enemies[0]]:element==='Electric'?enemies.slice(0,2):enemies;
  const shadow=element==='Shadow',ending=shadow&&now>=3000,duration=element==='Water'?1400:900;
  const event={start:ending?3000:0,duration,expires:(ending?3000:0)+duration,pattern:ending?'bond-echo-end':spec.pattern,element,source,targets:element==='Water'&&now%1800<900?[]:targets,count:3};
  const at=shadow?now:now%1800;
  const effect=at>=event.start&&at<event.expires?AetherSkillFX.draw(event,at):'';
  const label=shadow?`<text x="8" y="174" fill="#ead0fc" font-family="DejaVu Sans" font-size="10">${ending?'FINAL DEFEAT':`LAST ECHO: ${(3-now/1000).toFixed(1)}s`}</text>`:'';
  return `<g transform="translate(${i%4*272+8},${Math.floor(i/4)*250+8})"><text x="0" y="13" fill="#f3e1ba" font-family="DejaVu Sans" font-size="12">${element.toUpperCase()} · ${spec.name}</text><text x="0" y="30" fill="#adc5c9" font-family="DejaVu Sans" font-size="9">${triggers[element]}</text><g transform="translate(0,40)">${grid}${ending?'':sprite(key,source.x,source.y,shadow?.6:1)}${sprite(key,ally.x,ally.y)}${sprite(key,6,4)}${enemies.map(p=>sprite('gloomimp',p.x,p.y)).join('')}${effect}${label}</g></g>`;
 }).join('');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1088" height="500" shape-rendering="crispEdges"><rect width="1088" height="500" fill="#10232c"/>${panels}</svg>`;
 await sharp(Buffer.from(svg)).png().toFile(`${dir}/bonds-${String(frame).padStart(2,'0')}.png`);
 if(frame===5)fs.writeFileSync(`${dir}/bond-effects.svg`,svg);
}
console.log('44 frames from shipped renderer: 8 type triggers including 3-second Shadow expiry.');
