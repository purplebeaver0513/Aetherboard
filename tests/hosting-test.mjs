/** GitHub project-path delivery and actual client/server integration (no browser UI). */
import test,{before,after} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';import path from 'node:path';import os from 'node:os';import http from 'node:http';import {once} from 'node:events';import {spawn} from 'node:child_process';import vm from 'node:vm';
const get=(url)=>fetch(url,{signal:AbortSignal.timeout(5000)});
import {createClient,projectRoot} from './helpers/client-harness.mjs';import {buildPages} from '../tools/build-pages.mjs';import '../public/hosting.js';import {checkHost} from '../tools/check-host.mjs';
const H=globalThis.AetherHosting;let dir,staticServer,base,node,backend,output='';
before(async()=>{
 dir=await fs.mkdtemp(path.join(os.tmpdir(),'aetherboard-pages-'));await buildPages({outDir:dir,serverUrl:''});
 staticServer=http.createServer(async(req,res)=>{try{const u=new URL(req.url,'http://local');if(!u.pathname.startsWith('/Aetherboard/')){res.writeHead(404).end();return;}let rel=decodeURIComponent(u.pathname.slice('/Aetherboard/'.length));if(!rel||rel.endsWith('/'))rel+='index.html';const full=path.resolve(dir,rel);if(!full.startsWith(dir+path.sep))throw Error('outside');const data=await fs.readFile(full);res.writeHead(200).end(data);}catch{res.writeHead(404).end();}});
 staticServer.listen(0,'127.0.0.1');await once(staticServer,'listening');base=`http://127.0.0.1:${staticServer.address().port}/Aetherboard/`;
 const portProbe=http.createServer();portProbe.listen(0,'127.0.0.1');await once(portProbe,'listening');const port=portProbe.address().port;await new Promise(r=>portProbe.close(r));
 node=spawn(process.execPath,['server.js'],{cwd:projectRoot,env:{...process.env,PORT:String(port),HOST:'0.0.0.0'},stdio:['ignore','pipe','pipe']});node.stdout.on('data',x=>output+=x);node.stderr.on('data',x=>output+=x);backend=`http://127.0.0.1:${port}`;
 for(let i=0;i<100;i++){if(node.exitCode!==null)throw Error(output);try{if((await get(backend+'/health')).ok)return;}catch{}await new Promise(r=>setTimeout(r,30));}throw Error('Startup failed: '+output);
});
after(async()=>{if(node&&node.exitCode===null){const done=once(node,'exit');node.kill('SIGTERM');await done;}if(staticServer)await new Promise(r=>staticServer.close(r));if(dir)await fs.rm(dir,{recursive:true,force:true});});
test('Build delivers the complete game under a GitHub repository subpath with invite queries',async()=>{
 const response=await get(base+'?room=ABC234&kind=party');assert.equal(response.status,200);const html=await response.text();assert.match(html,/Aetherboard/);assert.match(html,/type-bonds\.js/);
 const refs=[...html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="([^"#]+)"/g)].map(m=>m[1]).filter(s=>!/^https?:/.test(s));
 for(const ref of refs)assert.equal((await get(new URL(ref,base))).status,200,ref);
 assert.ok(refs.includes('hosting-config.js?v=1.0.1-hosting-g'));
 for(const page of ['skills-gallery.html','art-gallery.html'])assert.equal((await get(base+page)).status,200,page);
});
test('Every deployed asset has unchanged bytes and stays inside the repository prefix',async()=>{
 let png=0;async function walk(folder){for(const d of await fs.readdir(folder,{withFileTypes:true})){const file=path.join(folder,d.name);if(d.isDirectory()){await walk(file);continue;}const relative=path.relative(path.join(projectRoot,'public'),file).split(path.sep).join('/');if(relative==='hosting-config.js')continue;const r=await get(new URL(relative,base));assert.equal(r.status,200,relative);assert.deepEqual(Buffer.from(await r.arrayBuffer()),await fs.readFile(file),relative);if(file.endsWith('.png'))png++;}}await walk(path.join(projectRoot,'public'));assert.equal(png,388);
});
test('Pages artifact omits server/source tools and disables same-origin WebSocket guessing',async()=>{
 for(const name of ['server.js','package.json','tests/client-compat-test.mjs'])assert.equal((await get(base+name)).status,404);
 const sandbox={};vm.runInNewContext(await fs.readFile(path.join(dir,'hosting-config.js'),'utf8'),sandbox);assert.equal(sandbox.AetherHostingConfig.staticHosting,true);
 assert.equal(H.endpoint('',{protocol:'https:',host:'mygame.example'},sandbox.AetherHostingConfig),'');
});
test('HTTP server addresses normalize to secure WebSocket paths; unsafe configurations fail clearly',()=>{
 assert.equal(H.normalizeServerUrl('https://game.onrender.com',{protocol:'https:'}),'wss://game.onrender.com/socket');
 assert.equal(H.normalizeServerUrl(' wss://game.onrender.com/socket ',{protocol:'https:'}),'wss://game.onrender.com/socket');
 assert.equal(H.normalizeServerUrl('http://localhost:8080',{protocol:'http:'}),'ws://localhost:8080/socket');
 for(const raw of ['ws://insecure.example/socket','https://user:password@example.com','javascript:alert(1)','https://example.com?token=secret','not a URL'])assert.throws(()=>H.normalizeServerUrl(raw,{protocol:'https:'}),undefined,raw);
});
test('Node hosting retains same-origin endpoints; unconfigured GitHub/custom static sites stay offline',()=>{
 assert.equal(H.endpoint('',{protocol:'https:',host:'arena.onrender.com'},{}),'wss://arena.onrender.com/socket');
 assert.equal(H.endpoint('',{protocol:'http:',host:'localhost:8080'},{}),'ws://localhost:8080/socket');
 assert.equal(H.endpoint('',{protocol:'https:',host:'owner.github.io'},{}),'');
 assert.equal(H.endpoint('',{protocol:'file:',host:''},{}),'');
 assert.equal(H.endpoint('wss://legacy.example/socket',{protocol:'https:',host:'owner.github.io'},{}),'wss://legacy.example/socket');
});
test('Unconfigured static client reports the missing host without touching saves or starting a socket',async()=>{
 let sockets=0;const c=createClient({save:'unchanged'},{location:{protocol:'https:',host:'owner.github.io',href:'https://owner.github.io/Aetherboard/',search:''},WebSocket:class{static OPEN=1;constructor(){sockets++;}}});
 await assert.rejects(c.evaluate('connectOnline()'),/connect a multiplayer server/);assert.equal(sockets,0);assert.deepEqual(c.dump(),{save:'unchanged'});
});
test('Actual client connects from a separate Pages-style origin and receives the Node greeting',async()=>{
 const c=createClient({}, {location:{protocol:'http:',host:new URL(base).host,href:base,search:''},WebSocket});c.evaluate(`AetherHostingConfig={serverUrl:${JSON.stringify(backend)},staticHosting:true};handleOnlineMessage=event=>{globalThis.greeting=JSON.parse(event.data);};`);
 try{await c.evaluate('connectOnline({resumeExisting:false})');for(let i=0;i<50&&!c.evaluate('globalThis.greeting');i++)await new Promise(r=>setTimeout(r,10));assert.equal(c.evaluate('greeting.type'),'connected');assert.equal(c.evaluate('onlineNet.connected'),true);}finally{c.evaluate('onlineNet.manualLeave=true;onlineNet.socket?.close();');}
});
test('Invite URLs preserve the project folder and select the same configured backend',()=>{
 const c=createClient({}, {location:{protocol:'https:',host:'owner.github.io',href:'https://owner.github.io/Aetherboard/',search:''}});c.evaluate('onlineNet.room={code:"ABC234",kind:"party"};AetherHostingConfig={serverUrl:"https://game.onrender.com",staticHosting:true};');
 const u=new URL(c.evaluate('onlineInviteUrl()'));assert.equal(u.pathname,'/Aetherboard/');assert.equal(u.searchParams.get('room'),'ABC234');assert.equal(u.searchParams.get('kind'),'party');assert.equal(c.evaluate('onlineServerUrl()'),'wss://game.onrender.com/socket');
});
test('A configured build embeds the backend without changing source and validates before writing',async()=>{
 const source=await fs.readFile(path.join(projectRoot,'public/hosting-config.js'),'utf8');await buildPages({outDir:dir,serverUrl:'https://game.onrender.com'});const s={};vm.runInNewContext(await fs.readFile(path.join(dir,'hosting-config.js'),'utf8'),s);assert.equal(s.AetherHostingConfig.serverUrl,'wss://game.onrender.com/socket');
 await assert.rejects(buildPages({outDir:dir,serverUrl:'ws://insecure.example'}),/secure/);assert.equal(await fs.readFile(path.join(projectRoot,'public/hosting-config.js'),'utf8'),source);
});
test('Node health and public hosting files are served by the existing production server',async()=>{
 assert.equal((await (await get(backend+'/health')).json()).ok,true);
 for(const file of ['hosting-config.js','hosting.js','type-bonds.js'])assert.equal((await get(backend+'/'+file)).status,200);
 assert.equal((await get(backend+'/server.js')).status,404);
});

test('The included live-host checker verifies static assets, health and a real WebSocket greeting',async()=>{
 const result=await checkHost(base,backend);assert.equal(result.game,true);assert.ok(result.assets>5);assert.equal(result.health,true);assert.equal(result.websocket,true);
});
