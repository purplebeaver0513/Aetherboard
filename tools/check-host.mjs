/** Check a deployed game and optional separate multiplayer service; never creates a room. */
import {pathToFileURL} from 'node:url';import path from 'node:path';
import '../public/hosting.js';
export async function checkHost(gameAddress,serverAddress='') {
  if(!gameAddress)throw new Error('Usage: npm run check:host -- https://YOUR-GAME/ [https://YOUR-SERVER]');
  const game=new URL(gameAddress);if(!['https:','http:'].includes(game.protocol))throw new Error('Use an HTTP(S) game URL.');
  const page=await fetch(game,{signal:AbortSignal.timeout(70000)});if(!page.ok)throw new Error(`Game returned HTTP ${page.status}`);
  const html=await page.text();if(!html.includes('Aetherboard')||!html.includes('const RULES = globalThis.AetherRules;'))throw new Error('URL did not return the game. Use its final game URL, not a repository/settings/redirect page.');
  let assets=0;for(const match of html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="([^"#]+)"/g)) {
    const url=new URL(match[1],page.url);const r=await fetch(url,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw new Error(`Missing asset: ${url.pathname} (HTTP ${r.status})`);assets++;
  }
  if(!serverAddress)return {game:true,assets,multiplayer:'Not checked; supply the multiplayer server URL as the second argument.'};
  const socketUrl=globalThis.AetherHosting.normalizeServerUrl(serverAddress,{protocol:game.protocol});
  const health=new URL(socketUrl);health.protocol=health.protocol==='wss:'?'https:':'http:';health.pathname='/health';
  const r=await fetch(health,{signal:AbortSignal.timeout(70000)});if(!r.ok||(await r.json()).ok!==true)throw new Error('Multiplayer /health failed.');
  await new Promise((resolve,reject)=>{
    const ws=new WebSocket(socketUrl);const timer=setTimeout(()=>{ws.close();reject(new Error('WebSocket greeting timed out.'));},15000);
    const finish=error=>{clearTimeout(timer);ws.close();error?reject(error):resolve();};
    ws.addEventListener('message',e=>{try{if(JSON.parse(String(e.data)).type==='connected')finish();else finish(new Error('Unexpected multiplayer greeting.'));}catch(error){finish(error);}},{once:true});
    ws.addEventListener('error',()=>finish(new Error('WebSocket connection failed.')),{once:true});
  });
  return {game:true,assets,health:true,websocket:true};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 try{console.log(JSON.stringify(await checkHost(process.argv[2],process.argv[3]),null,2));}
 catch(error){console.error(error.message);process.exitCode=1;}
}
