import "../public/rules.js";
const RULES=globalThis.AetherRules;
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import process from "node:process";

const PORT = 18118;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const SOCKET_URL = `ws://127.0.0.1:${PORT}/socket`;
const projectRoot = new URL("../", import.meta.url);

class TestClient {
  constructor(name) {
    this.name = name;
    this.socket = null;
    this.queue = [];
    this.waiters = [];
  }

  async connect() {
    this.socket = new WebSocket(SOCKET_URL);
    this.socket.addEventListener("message", event => {
      const message = JSON.parse(String(event.data));
      const waiterIndex = this.waiters.findIndex(waiter => waiter.type === message.type);
      if (waiterIndex >= 0) {
        const [waiter] = this.waiters.splice(waiterIndex, 1);
        clearTimeout(waiter.timer);
        waiter.resolve(message);
      } else {
        this.queue.push(message);
      }
    });
    this.socket.addEventListener("error", event => {
      for (const waiter of this.waiters.splice(0)) {
        clearTimeout(waiter.timer);
        waiter.reject(new Error(`${this.name} WebSocket error: ${event.message || "unknown"}`));
      }
    });
    await this.waitFor("connected");
  }

  send(type, payload = {}) {
    assert.equal(this.socket?.readyState, WebSocket.OPEN, `${this.name} socket is not open`);
    this.socket.send(JSON.stringify({ type, ...payload }));
  }

  waitFor(type, timeoutMs = 5000) {
    const queuedIndex = this.queue.findIndex(message => message.type === type);
    if (queuedIndex >= 0) return Promise.resolve(this.queue.splice(queuedIndex, 1)[0]);
    return new Promise((resolve, reject) => {
      const waiter = { type, resolve, reject, timer: null };
      waiter.timer = setTimeout(() => {
        const index = this.waiters.indexOf(waiter);
        if (index >= 0) this.waiters.splice(index, 1);
        reject(new Error(`${this.name} timed out waiting for ${type}. Queued: ${this.queue.map(item => item.type).join(", ")}`));
      }, timeoutMs);
      this.waiters.push(waiter);
    });
  }

  close() {
    try { this.socket?.close(); } catch {}
  }
}

async function waitForServer(child) {
  const deadline = Date.now() + 8000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`Server exited early with code ${child.exitCode}`);
    try {
      const response = await fetch(`${BASE_URL}/health`);
      const health = await response.json();
      if (health.ok) return;
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 80));
  }
  throw new Error("Server did not become healthy in time");
}


const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function snapshot(name,id) {
 const board=Array(48).fill(null);board[35]=id;
 return {commanderName:name,hp:30,gold:20,level:3,xp:0,runSeed:99,board,bench:Array(12).fill(null),
 units:{[id]:{id,defKey:"thornling",star:1,awakening:null,items:[]}},shop:["thornling",null,null,null,null],
 inventory:[],blessings:[],draftComplete:true,draftPicksRemaining:0,draftHistory:["thornling"],
 commander:{aoeChoice:"void",freezeLeft:999,aoeLeft:999},battleLog:[],streak:0};
}
const server=spawn(process.execPath,["server.js"],{cwd:projectRoot,env:{...process.env,PORT:String(PORT),HOST:"127.0.0.1"},stdio:["ignore","pipe","pipe"]});
let log="";server.stdout.on("data",b=>log+=b);server.stderr.on("data",b=>log+=b);
let a=new TestClient("A"),b=new TestClient("B"),rejoined=null;
try {
 await waitForServer(server);await Promise.all([a.connect(),b.connect()]);
 a.send("join-queue",{name:"A",hardcore:false});await a.waitFor("queue-state");
 b.send("join-queue",{name:"B",hardcore:false});
 const [foundA,foundB]=await Promise.all([a.waitFor("match-found"),b.waitFor("match-found")]);
 await Promise.all([a.waitFor("match-start"),b.waitFor("match-start")]);
 a.send("draft-complete",{commander:{aoeChoice:"meteor"}});b.send("draft-complete",{commander:{aoeChoice:"tempest"}});
 await Promise.all([a.waitFor("planning-start"),b.waitFor("planning-start")]);
 const history=[];
 for(let round=1;round<=6;round++) {
   a.send("submit-formation",{snapshot:snapshot("A","a-unit")});b.send("submit-formation",{snapshot:snapshot("B","b-unit")});
   const [start]=await Promise.all([a.waitFor("battle-start"),b.waitFor("battle-start")]);
   const battle=start.battle;
   assert.equal(battle.a.snapshot.commander.aoeChoice,"meteor","cannot change AOE through a formation");
   assert.equal(battle.a.snapshot.commander.freezeLeft,Math.max(0,6-round),"no charge refill on formation");
   assert.equal(battle.a.snapshot.commander.aoeLeft,Math.max(0,4-round));
   const map=RULES.arenaForRound(round,start.room.environmentSeed);
   const cell=Array.from({length:48},(_,i)=>i).find(i=>!map.blocked.includes(i));
   // Malformed/blocked targeting must not consume a use.
   a.send("combat-action",{battleId:battle.id,actionType:"freeze",cellIndex:999,clientActionId:`invalid-${round}`});
   const bad=await a.waitFor("error");assert.ok(["BAD_TARGET","NO_CHARGES"].includes(bad.code));
   const freeze={battleId:battle.id,actionType:"freeze",cellIndex:cell,clientActionId:`freeze-${round}`};
   a.send("combat-action",freeze);
   if(round<=5) {
     const [own,other]=await Promise.all([a.waitFor("combat-action"),b.waitFor("combat-action")]);
     assert.equal(own.action.remaining.freezeLeft,5-round);assert.deepEqual(own,other);
     // A duplicate transport message is idempotent even while the cooldown runs.
     a.send("combat-action",freeze);const duplicate=await a.waitFor("combat-action");
     assert.deepEqual(duplicate.action,own.action);
     // Another cast in the same round is rejected rather than spending twice.
     a.send("combat-action",{...freeze,clientActionId:`double-${round}`});
     assert.ok(["ROUND_LIMIT","COMMAND_COOLDOWN"].includes((await a.waitFor("error")).code));
   } else assert.equal((await a.waitFor("error")).code,"NO_CHARGES");
   // Reclaim the seat from a second connection. Room budgets keep spent uses;
   // immutable initial snapshots + the action log support deterministic replay.
   if(round===1) {
     rejoined=new TestClient("A resumed");await rejoined.connect();
     rejoined.send("resume-room",{code:foundA.room.code,playerId:foundA.playerId,token:foundA.token});
     const resumed=await rejoined.waitFor("room-resumed");
     assert.equal(resumed.room.players.find(p=>p.id===foundA.playerId).commander.freezeLeft,4);
     const replay=await rejoined.waitFor("battle-start");
     assert.equal(replay.battle.a.snapshot.commander.freezeLeft,5);
     assert.equal(replay.battle.actionLog.length,1);
     assert.equal(replay.battle.actionLog[0].remaining.freezeLeft,4);
     a.close();a=rejoined;
   }
   if(round<=5) await sleep(3550);
   a.send("combat-action",{battleId:battle.id,actionType:"aoe",cellIndex:cell,clientActionId:`aoe-${round}`});
   if(round<=3) {
     const [cast,relay]=await Promise.all([a.waitFor("combat-action"),b.waitFor("combat-action")]);
     assert.equal(cast.action.aoeChoice,"meteor");assert.equal(cast.action.remaining.aoeLeft,3-round);
     assert.deepEqual(cast.action,relay.action);
   } else assert.equal((await a.waitFor("error")).code,"NO_CHARGES");
   // The other commander has an independent budget and can act immediately.
   if(round===1) {
     b.send("combat-action",{battleId:battle.id,actionType:"aoe",cellIndex:cell,clientActionId:"b-aoe"});
     const [other]=await Promise.all([b.waitFor("combat-action"),a.waitFor("combat-action")]);
     assert.equal(other.action.aoeChoice,"tempest");assert.equal(other.action.remaining.aoeLeft,2);assert.equal(other.action.remaining.freezeLeft,5);
   }
   history.push({round,freezeLeft:Math.max(0,5-round),aoeLeft:Math.max(0,3-round)});
   a.send("battle-result",{battleId:battle.id,winnerSide:round%2?"a":"b",survivorPower:1,timedOut:false});
   await Promise.all([a.waitFor("battle-resolved"),b.waitFor("battle-resolved")]);
   const [next]=await Promise.all([a.waitFor("round-complete"),b.waitFor("round-complete")]);
   const me=next.room.players.find(p=>p.id===foundA.playerId);
   assert.equal(me.commander.freezeLeft,Math.max(0,5-round));assert.equal(me.commander.aoeLeft,Math.max(0,3-round));
 }
 console.log("V9 commander server validation passed: 6 rounds, per-round/match caps, independent players, idempotence, locked AOE, reconnect replay.");
 console.log(JSON.stringify(history));
} catch(error) {console.error(error);console.error(log);process.exitCode=1;}
finally {
 a.close();b.close();rejoined?.close();server.kill("SIGTERM");
 await new Promise(resolve=>{if(server.exitCode!==null)return resolve();server.once("exit",resolve);setTimeout(()=>{server.kill("SIGKILL");resolve();},2000).unref();});
}
