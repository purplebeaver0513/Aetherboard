/** Real HTTP delivery checks against an isolated copy of the existing Node service. */
import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import net from 'node:net';
import fs from 'node:fs/promises';
import path from 'node:path';
import { projectRoot } from './helpers/client-harness.mjs';

let child, base, output='';
before(async()=>{
 const probe=net.createServer();probe.listen(0,'127.0.0.1');await once(probe,'listening');
 const port=probe.address().port;await new Promise(resolve=>probe.close(resolve));base=`http://127.0.0.1:${port}`;
 child=spawn(process.execPath,['server.js'],{cwd:projectRoot,env:{...process.env,HOST:'127.0.0.1',PORT:String(port)},stdio:['ignore','pipe','pipe']});
 child.stdout.on('data',x=>output+=x);child.stderr.on('data',x=>output+=x);
 const deadline=Date.now()+8000;
 while(Date.now()<deadline){
  if(child.exitCode!==null)throw new Error(`Server exited: ${output}`);
  try{if((await fetch(`${base}/health`)).ok)return;}catch{}
  await new Promise(r=>setTimeout(r,50));
 }
 throw new Error(`Server failed to start: ${output}`);
});
after(async()=>{if(child && child.exitCode===null){const stopped=once(child,'exit');child.kill('SIGTERM');await stopped;}});

test('/health keeps its JSON contract and no-store response',async()=>{
 const r=await fetch(`${base}/health`);assert.equal(r.status,200);
 assert.match(r.headers.get('content-type'),/application\/json/);assert.equal(r.headers.get('cache-control'),'no-store');
 const b=await r.json();assert.equal(b.ok,true);assert.equal(b.rooms,0);assert.equal(typeof b.uptime,'number');
 assert.deepEqual(b.matchmaking,{standard:0,hardcore:0});
});
for(const [url,file,type] of [['/','public/index.html','text/html'],['/index.html','public/index.html','text/html'],['/rules.js','public/rules.js','javascript']]) {
 test(`${url} serves the shipped file, not stale content or a replacement entrypoint`,async()=>{
  const r=await fetch(base+url);assert.equal(r.status,200);assert(r.headers.get('content-type').includes(type));
  assert.equal(r.headers.get('cache-control'),'no-store');
  assert.equal(await r.text(),await fs.readFile(path.join(projectRoot,file),'utf8'));
 });
}
test('invite query keeps the same game entrypoint',async()=>{
 const r=await fetch(base+'/?room=ABCD23&kind=duel');assert.equal(r.status,200);
 assert.equal(await r.text(),await fs.readFile(path.join(projectRoot,'public/index.html'),'utf8'));
});
for(const url of ['/server.js','/package.json','/missing-file.js'])test(`${url} is not exposed as a public file`,async()=>{
 assert.equal((await fetch(base+url)).status,404);
});
test('malformed encoded path is rejected without crashing the server',async()=>{
 assert.equal((await fetch(base+'/%ZZ')).status,400);
 assert.equal((await fetch(base+'/health')).status,200);
});
test('encoded directory traversal cannot read a repository file',async()=>{
 const r=await fetch(base+'/%2e%2e%2fpackage.json');assert.equal(r.status,403);
 assert.equal((await fetch(base+'/health')).status,200);
});
test('/socket keeps the existing WebSocket greeting',async()=>{
 const ws=new WebSocket(base.replace('http:','ws:')+'/socket');
 const greeting=await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{ws.close();reject(new Error('WebSocket greeting timeout'));},5000);
  ws.addEventListener('message',e=>{clearTimeout(timer);resolve(JSON.parse(String(e.data)));},{once:true});
  ws.addEventListener('error',()=>{clearTimeout(timer);reject(new Error('WebSocket connection failed'));},{once:true});
 });
 assert.equal(greeting.type,'connected');assert.equal(typeof greeting.serverTime,'number');ws.close();
});

// V10 keeps the same static server; prove it delivers all new presentation files.
test('V10 CSS and art manifest JS are served with matching bytes and MIME',async()=>{
 for(const [url,type]of [['pixel-theme.css?v=1.0.1','text/css'],['pixel-art.js?v=1.0.1','javascript'],['polish-theme.css?v=1.0.1-polish-b','text/css'],['pixel-text.js?v=1.0.1-polish-b','javascript'],['skill-catalog.js?v=1.0.1-skills-c','javascript'],['skill-engine.js?v=1.0.1-skills-c','javascript'],['skill-effects.js?v=1.0.1-skills-c','javascript'],['skills-theme.css?v=1.0.1-skills-c','text/css']]){
  const r=await fetch(`${base}/${url}`);assert.equal(r.status,200);assert.ok(r.headers.get('content-type').includes(type));
  assert.equal(await r.text(),await fs.readFile(path.join(projectRoot,'public',url.split('?')[0]),'utf8'));
 }
});
test('Every bundled PNG is reachable through the unchanged public server',async()=>{
 let count=0;
 async function walk(dir){
  for(const entry of await fs.readdir(dir,{withFileTypes:true})){
   const full=path.join(dir,entry.name);
   if(entry.isDirectory()){await walk(full);continue;}
   if(!entry.name.endsWith('.png'))continue;
   const relative=path.relative(path.join(projectRoot,'public'),full).split(path.sep).join('/');
   const response=await fetch(`${base}/${relative}`);assert.equal(response.status,200,relative);assert.match(response.headers.get('content-type'),/image\/png/);
   assert.deepEqual(Buffer.from(await response.arrayBuffer()),await fs.readFile(full),relative);count++;
  }
 }
 await walk(path.join(projectRoot,'public/assets/pixel'));assert.equal(count,141);
});

test('Every animation asset and the gallery are served intact by the existing server',async()=>{
 const manifest=JSON.parse(await fs.readFile(path.join(projectRoot,'public/assets/animated/manifest.json'),'utf8'));
 const urls=[...Object.values(manifest.units),...Object.values(manifest.icons),...Object.values(manifest.icons).map(p=>p.replace(/\.png$/,'-still.png')),...Object.values(manifest.effects),...Object.values(manifest.tiles),'assets/animated/ui/title-panorama.png','assets/animated/ui/motes.png','animated-art.js','animated-art-data.js','animated-theme.css','art-gallery.html','skills-gallery.html','skills-gallery.js'];
 for(const url of urls){
  const response=await fetch(`${base}/${url}`);assert.equal(response.status,200,url);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),await fs.readFile(path.join(projectRoot,'public',url)),url);
 }
});
