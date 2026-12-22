import fs from 'node:fs';import {createRequire} from 'node:module';import '../public/skill-effects.js';
const require=createRequire(import.meta.url),sharp=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/sharp');
const dir='docs/elemental-e';fs.mkdirSync(dir,{recursive:true});
const grid=Array.from({length:48},(_,i)=>`<rect x="${i%8*32}" y="${Math.floor(i/8)*32}" width="31" height="31" fill="${(i+Math.floor(i/8))%2?'#244047':'#203941'}"/>`).join('');
const sprite=(key,x,y)=>`<image href="data:image/png;base64,${fs.readFileSync('public/assets/pixel/units/'+key+'.png').toString('base64')}" x="${x*32}" y="${y*32}" width="32" height="32"/>`;
const source={x:3,y:4,team:'player'},targets=[{x:2,y:1,team:'enemy'},{x:4,y:1,team:'enemy'},{x:6,y:2,team:'enemy'}];
const foes=targets.map((p,i)=>sprite(['cinderCub','thornling','gloomimp'][i],p.x,p.y)).join('');
const water=count=>Array.from({length:count},(_,i)=>sprite('ripplefin',i+1,4)).join('');
for(let frame=0;frame<28;frame++){
 const now=frame*60;
 const panels=[3,5].map((count,i)=>{const event={start:0,duration:1400,expires:1400,pattern:'opening-tide',element:'Water',count,source,targets:now>=900?targets:[]};return `<g transform="translate(${i*272+8},8)"><text x="0" y="16" fill="#def7f2" font-family="DejaVu Sans" font-size="13">${count} WATER · ${count===3?40:80} DAMAGE</text><g transform="translate(0,28)">${grid}${water(count)}${foes}${now<1400?AetherSkillFX.draw(event,now):''}</g></g>`;}).join('');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1088" height="464" viewBox="0 0 544 232" shape-rendering="crispEdges"><rect width="544" height="232" fill="#10232c"/>${panels}</svg>`;
 await sharp(Buffer.from(svg)).png().toFile(`${dir}/tide-${String(frame).padStart(2,'0')}.png`);
 if(frame===9)fs.writeFileSync(`${dir}/tide-preview.svg`,svg);
}
const elements=Object.keys(AetherSkillFX.palettes);
for(let frame=0;frame<12;frame++){
 const panels=elements.map((element,i)=>{const event={start:0,duration:360,expires:360,pattern:'elemental-strike',element,source:{x:2,y:3,team:'player'},targets:[{x:5,y:1,team:'enemy'}]};return `<g transform="translate(${i%4*264},${Math.floor(i/4)*224})"><text x="8" y="18" fill="#def7f2" font-family="DejaVu Sans" font-size="13">${element.toUpperCase()}</text><g transform="translate(4,28)">${grid}${sprite('ripplefin',2,3)}${sprite('gloomimp',5,1)}${AetherSkillFX.draw(event,frame*30)}</g></g>`;}).join('');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1056" height="448" shape-rendering="crispEdges"><rect width="1056" height="448" fill="#10232c"/>${panels}</svg>`;
 await sharp(Buffer.from(svg)).png().toFile(`${dir}/attacks-${String(frame).padStart(2,'0')}.png`);
}
console.log('Rendered shipped effects: 28 tide frames, 12 elemental strike frames.');
