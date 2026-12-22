/** Real sockets: skill choices/new awakenings survive sanitization and reconnect replay. */
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import net from 'node:net';
const probe=net.createServer();probe.listen(0,'127.0.0.1');await once(probe,'listening');const port=probe.address().port;await new Promise(r=>probe.close(r));
const base=`http://127.0.0.1:${port}`,url=base.replace('http:','ws:')+'/socket';
class Client {
 constructor(){this.queue=[];this.waiters=[];}
 async connect(){this.ws=new WebSocket(url);this.ws.addEventListener('message',e=>{const m=JSON.parse(String(e.data)),i=this.waiters.findIndex(w=>w.type===m.type);if(i>=0){const w=this.waiters.splice(i,1)[0];clearTimeout(w.timer);w.resolve(m);}else this.queue.push(m);});this.ws.addEventListener('error',()=>{for(const w of this.waiters.splice(0)){clearTimeout(w.timer);w.reject(new Error('Socket failed'));}});await this.wait('connected');return this;}
 wait(type){const i=this.queue.findIndex(m=>m.type===type);if(i>=0)return Promise.resolve(this.queue.splice(i,1)[0]);return new Promise((resolve,reject)=>{const w={type,resolve,reject};w.timer=setTimeout(()=>{this.waiters=this.waiters.filter(x=>x!==w);reject(new Error(`Timeout ${type}; queued ${this.queue.map(x=>x.type)}`));},5000);this.waiters.push(w);});}
 send(type,fields={}){this.ws.send(JSON.stringify({type,...fields}));}
 close(){this.ws?.close();}
}
function snapshot(name){const board=Array(48).fill(null);['healer','ultimate','invalid'].forEach((id,i)=>board[35+i]=id);return {commanderName:name,hp:30,gold:20,level:3,xp:0,runSeed:99,board,bench:Array(12).fill(null),units:{
 healer:{id:'healer',defKey:'cinderCub',star:2,awakening:'renewal',skillChoice:'alternate',items:[]},
 ultimate:{id:'ultimate',defKey:'thornling',star:2,awakening:'ascendance',skillChoice:'alternate',ultimateUsed:true,items:['phoenixAsh']},
 invalid:{id:'invalid',defKey:'sparkit',star:1,awakening:'ascendance',skillChoice:'arbitrary-javascript',items:[]}},shop:[null,null,null,null,null],inventory:[],blessings:[],draftComplete:true,draftPicksRemaining:0,draftHistory:['cinderCub'],commander:{aoeChoice:'meteor',freezeLeft:5,aoeLeft:3},battleLog:[],streak:0};}
function verify(snapshot){assert.equal(snapshot.units.healer.awakening,'renewal');assert.equal(snapshot.units.healer.skillChoice,'alternate');assert.equal(snapshot.units.ultimate.awakening,'ascendance');assert.equal(snapshot.units.ultimate.skillChoice,'alternate');assert.ok(!('ultimateUsed'in snapshot.units.ultimate));assert.equal(snapshot.units.invalid.awakening,null);assert.ok(!('skillChoice'in snapshot.units.invalid));}
const child=spawn(process.execPath,['server.js'],{cwd:new URL('../',import.meta.url),env:{...process.env,HOST:'127.0.0.1',PORT:String(port)},stdio:['ignore','pipe','pipe']});let output='';child.stdout.on('data',x=>output+=x);child.stderr.on('data',x=>output+=x);
const clients=[];
try{
 let healthy=false;for(let i=0;i<80;i++){try{if((await fetch(base+'/health')).ok){healthy=true;break;}}catch{}await new Promise(r=>setTimeout(r,50));}assert.ok(healthy,output);
 const a=new Client(),b=new Client();clients.push(a,b);await Promise.all([a.connect(),b.connect()]);
 a.send('join-queue',{name:'Skills A',hardcore:false});await a.wait('queue-state');b.send('join-queue',{name:'Skills B',hardcore:false});
 const [found]=await Promise.all([a.wait('match-found'),b.wait('match-found')]);await Promise.all([a.wait('match-start'),b.wait('match-start')]);
 a.send('draft-complete',{commander:{aoeChoice:'meteor'}});b.send('draft-complete',{commander:{aoeChoice:'meteor'}});await Promise.all([a.wait('planning-start'),b.wait('planning-start')]);
 a.send('submit-formation',{snapshot:snapshot('Skills A')});b.send('submit-formation',{snapshot:snapshot('Skills B')});
 const [first,other]=await Promise.all([a.wait('battle-start'),b.wait('battle-start')]);
 verify(first.battle.a.snapshot);verify(first.battle.b.snapshot);assert.deepEqual(first.battle.a.snapshot,other.battle.a.snapshot);
 const reconnect=new Client();clients.push(reconnect);await reconnect.connect();reconnect.send('resume-room',{code:found.room.code,playerId:found.playerId,token:found.token});await reconnect.wait('room-resumed');const replay=await reconnect.wait('battle-start');
 assert.equal(replay.battle.id,first.battle.id);verify(replay.battle.a.snapshot);verify(replay.battle.b.snapshot);a.close();
 reconnect.send('battle-result',{battleId:replay.battle.id,winnerSide:'a',survivorPower:1,timedOut:false});await Promise.all([reconnect.wait('battle-resolved'),b.wait('battle-resolved')]);await Promise.all([reconnect.wait('round-complete'),b.wait('round-complete')]);
 const planning=new Client();clients.push(planning);await planning.connect();planning.send('resume-room',{code:found.room.code,playerId:found.playerId,token:found.token});await planning.wait('room-resumed');const restored=await planning.wait('planning-start');assert.equal(restored.selfSnapshot,null); // Existing server clears unlocked planning snapshots; the client keeps its private save.
 planning.send('submit-formation',{snapshot:snapshot('Skills A')});
 for(let i=0;i<20;i++){const m=await planning.wait('room-state');if(m.room.round===2&&m.room.players.find(p=>p.id===found.playerId)?.locked)break;}
 const locked=new Client();clients.push(locked);await locked.connect();locked.send('resume-room',{code:found.room.code,playerId:found.playerId,token:found.token});await locked.wait('room-resumed');const lockedState=await locked.wait('planning-start');assert.equal(lockedState.selfLocked,true);verify(lockedState.selfSnapshot);
 console.log('Skill socket validation passed: both formations, invalid fields, live replacement socket, battle replay and locked planning retain the skill/awakening contract.');
} finally {for(const c of clients)c.close();if(child.exitCode===null){const done=once(child,'exit');child.kill('SIGTERM');await done;}}
