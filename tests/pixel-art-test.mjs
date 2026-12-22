/** V10 presentation-preservation tests. No replacement of the game engine. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { createClient, projectRoot } from './helpers/client-harness.mjs';
import '../public/rules.js';
const rules=globalThis.AetherRules;
const read=p=>fs.readFileSync(path.join(projectRoot,p));
const manifest=JSON.parse(read('public/assets/pixel/manifest.json'));
const pngSize=buffer=>{
 assert.equal(buffer.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 return [buffer.readUInt32BE(16),buffer.readUInt32BE(20)];
};

test('All 56 stable spirit IDs have unique 32x32 RGBA pixel assets',()=>{
 assert.deepEqual(Object.keys(manifest.units).sort(),Object.keys(rules.units).sort());
 const hashes=new Set();
 for(const [key,url] of Object.entries(manifest.units)){
  assert.match(url,/^assets\/pixel\/units\/[A-Za-z]+\.png$/);
  const bytes=read('public/'+url);
  assert.deepEqual(pngSize(bytes),[32,32],key);
  assert.equal(bytes[25],6,'RGBA sprite '+key);
  hashes.add(crypto.createHash('sha256').update(bytes).digest('hex'));
 }
 assert.equal(hashes.size,56);
});

test('Every element, class, item and commander ability has a bundled icon',()=>{
 const c=createClient();
 const keys=[...rules.elements,...c.json('ROLE_TYPES'),...c.json('Object.keys(ITEM_DEFS)'),...Object.keys(rules.aoe),'freeze','shield','focus'];
 for(const key of keys){assert.ok(manifest.icons[key],key);assert.deepEqual(pngSize(read('public/'+manifest.icons[key])),[20,20],key);}
});

test('All six existing maps have floors; all existing hazards/nodes have textures',()=>{
 assert.deepEqual(manifest.themes.sort(),Object.keys(rules.maps).sort());
 for(const key of manifest.themes)for(let i=0;i<3;i++)assert.deepEqual(pngSize(read(`public/assets/pixel/tiles/${key}-${i}.png`)),[32,32]);
 for(const key of ['lava','brush','ice','current','pillar','void','speed','ward','mana'])assert.deepEqual(pngSize(read(`public/assets/pixel/tiles/${key}.png`)),[32,32]);
});

test('Hosting and legacy rules stay intact; only documented biome and skill-field extensions differ',()=>{
 const hashes=JSON.parse(read('tests/fixtures/v9-preserved-hashes.json'));
 for(const [p,hash]of Object.entries(hashes)) {
  if(p==='server.js') {
   const original=read('tests/fixtures/server-before-skills-c.txt').toString();
   assert.equal(crypto.createHash('sha256').update(original).digest('hex'),hash,'Verified original server');
   const allowed=['sanitizeUnit','sanitizeSnapshot','applyHardcoreCasualties'];
   const strip=source=>allowed.reduce((text,name)=>{
     const pattern=new RegExp('^function '+name+'\\([^]*?^}', 'm');
     assert.ok(pattern.test(text),name);
     return text.replace(pattern,'APPROVED_SKILL_FIELDS_'+name);
   },source);
   const current=read(p).toString().replace('import "./public/skill-catalog.js";\nconst SKILLS = globalThis.AetherSkills;\n','');
   assert.equal(strip(current),strip(original),'All server code outside three skill-field adapters remains identical');
  } else if(p==='public/rules.js') {
   const original=read('tests/fixtures/v9-rules-before-biome-polish.txt').toString();
   assert.equal(crypto.createHash('sha256').update(original).digest('hex'),hash,'Verified V9 rules baseline');
   const before={};before.globalThis=before;vm.runInNewContext(original,before);
   assert.equal(read(p).toString().replace(rules.arenaForRound.toString(),'APPROVED_BIOME_GENERATOR'),original.replace(before.AetherRules.arenaForRound.toString(),'APPROVED_BIOME_GENERATOR'),'All shared code outside arenaForRound is unchanged');
  } else if(p==='.gitignore') {
   const restored=read(p).toString().replace('\n# Generated GitHub Pages build\n_site/\n','');
   assert.equal(crypto.createHash('sha256').update(restored).digest('hex'),hash,'Only generated Pages output is additionally ignored');
  } else if(p==='render.yaml') {
   const restored=read(p).toString().replace('buildCommand: npm ci --omit=dev','buildCommand: npm install --omit=dev');
   assert.equal(crypto.createHash('sha256').update(restored).digest('hex'),hash,'Only approved Hosting G lockfile install command differs');
  } else assert.equal(crypto.createHash('sha256').update(read(p)).digest('hex'),hash,p);
 }
});

test('Release 1.0.1 / edition 10 retains save and shared-rules schema 9',()=>{
 const c=createClient();assert.equal(c.evaluate('createFreshState().version'),9);
 assert.equal(c.evaluate('SAVE_KEY'),'aetherboard-auto-chess-v9-arena');
 assert.equal(c.evaluate('ONLINE_SESSION_KEY'),'aetherboard-online-session-v9');
 assert.equal(c.evaluate('ONLINE_GAME_STATE_KEY'),'aetherboard-online-game-state-v9');
 assert.equal(c.evaluate('PROFILE_KEY'),'aetherboard-arena-profile-v1');
 assert.equal(rules.version,9);assert.equal(JSON.parse(read('package.json')).version,'1.0.1');
 assert.equal(manifest.edition,10);
});

test('Bundled sprites are used without writing custom overrides or game state',()=>{
 const c=createClient();c.evaluate('globalThis.AetherArt='+JSON.stringify(manifest));
 const before=c.json('CUSTOM_ASSETS');
 assert.match(c.evaluate("unitVisualHtml('cinderCub','🔥')"),/assets\/pixel\/units\/cinderCub\.png/);
 assert.deepEqual(c.json('CUSTOM_ASSETS'),before);
 assert.deepEqual(c.dump(),{});
});

test('Existing user custom images take priority and are safely escaped',()=>{
 const c=createClient();c.evaluate('globalThis.AetherArt='+JSON.stringify(manifest));
 c.evaluate('CUSTOM_ASSETS.unitImages.cinderCub=\'assets/my-cub.png?name="test"&x=1\'');
 const html=c.evaluate("unitVisualHtml('cinderCub','🔥')");
 assert.match(html,/src="assets\/my-cub.png\?name=&quot;test&quot;&amp;x=1"/);
 assert.ok(!html.includes('src="assets/pixel/units/cinderCub.png"'));
 assert.match(html,/alt=""/);assert.match(html,/data-art-fallback=/);
});

test('The prior placeholder path remains valid when art module is unavailable',()=>{
 const c=createClient();assert.equal(c.evaluate("unitVisualHtml('cinderCub','🔥')"),'🔥');
 assert.equal(c.evaluate("pixelIconHtml('freeze','❄')"),'❄');
});

test('Presentation script neither accesses persistence nor installs timers/gameplay handlers',()=>{
 const source=read('public/pixel-art.js').toString();
 const handlers=[];
 const sandbox={document:{addEventListener:(...a)=>handlers.push(a)},};sandbox.globalThis=sandbox;
 vm.runInNewContext(source,sandbox);
 assert.equal(Object.keys(sandbox.AetherArt.units).length,56);
 assert.equal(handlers.length,1);assert.equal(handlers[0][0],'error');assert.equal(handlers[0][2],true);
 assert.doesNotMatch(source,/localStorage|sessionStorage|Math\.random|setInterval|WebSocket|fetch\(/);
});

test('Art module gracefully falls back from a failed custom sprite',()=>{
 let onerror;
 const sandbox={document:{addEventListener:(_,fn)=>{onerror=fn},createElement:()=>({setAttribute(){}})}};sandbox.globalThis=sandbox;
 vm.runInNewContext(read('public/pixel-art.js').toString(),sandbox);
 let replacement=null;
 const img={tagName:'IMG',dataset:{spirit:'cinderCub',artFallback:'🔥'},hasAttribute:()=>true,getAttribute:()=> 'missing.png',replaceWith:x=>{replacement=x}};
 onerror({target:img});assert.equal(img.src,manifest.units.cinderCub);assert.equal(img.dataset.artRetried,'1');
 onerror({target:img});assert.equal(replacement.textContent,'🔥');
});

test('Static HTML and CSS contain no missing bundled art references',()=>{
 for(const file of ['public/index.html','public/pixel-theme.css']){
  const text=read(file).toString();
  for(const m of text.matchAll(/assets\/pixel\/[\w/.-]+\.png/g))assert.ok(fs.existsSync(path.join(projectRoot,'public',m[0])),file+': '+m[0]);
 }
 assert.match(read('public/index.html').toString(),/pixel-theme\.css\?v=1\.0\.1/);
 assert.match(read('public/index.html').toString(),/pixel-art\.js\?v=1\.0\.1/);
});
