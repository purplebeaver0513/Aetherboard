import "../public/rules.js";
const RULES=globalThis.AetherRules;
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import process from "node:process";

const PORT = 18117;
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

function hardcoreSnapshot(name, unitId, defKey) {
  const board = Array(48).fill(null);
  board[35] = unitId;
  const bannedUnits = [];
  return {
    commanderName: name,
    commander:{aoeChoice:"meteor",freezeLeft:999,aoeLeft:999},
    hp: 40,
    gold: 12,
    level: 3,
    xp: 0,
    runSeed: 1234,
    board,
    bench: Array(12).fill(null),
    units: {
      [unitId]: { id: unitId, defKey, star: 1, awakening: null, items: ["graveIdol"] }
    },
    shop: [defKey, null, null, null, null],
    shopLocked: false,
    inventory: ["voidCrown"],
    blessings: [],
    pendingItemRewards: 0,
    pendingBlessingRewards: 0,
    pendingBlackMarketRewards: 0,
    streak: 0,
    battleLog: [],
    tutorialSeen: true,
    draftComplete: true,
    draftPicksRemaining: 0,
    draftHistory: [defKey],
    hardcore: {
      setupComplete: true,
      bannedUnits,

      graveyard: [],
      blackMarketVisits: 0,
      blackMarketPasses: 1,
      totalDeaths: 0,
      lastAppliedHardcoreRound: 0
    }
  };
}

const server = spawn(process.execPath, ["server.js"], {
  cwd: projectRoot,
  env: { ...process.env, PORT: String(PORT), HOST: "127.0.0.1" },
  stdio: ["ignore", "pipe", "pipe"]
});
let serverOutput = "";
server.stdout.on("data", chunk => { serverOutput += chunk.toString(); });
server.stderr.on("data", chunk => { serverOutput += chunk.toString(); });

const queueAlpha = new TestClient("Queue Alpha");
const queueBeta = new TestClient("Queue Beta");
const queueCancel = new TestClient("Queue Cancel");
const hardcoreQueueAlpha = new TestClient("Hardcore Queue Alpha");
const hardcoreQueueBeta = new TestClient("Hardcore Queue Beta");
const alpha = new TestClient("Alpha");
const beta = new TestClient("Beta");

try {
  await waitForServer(server);

  // Public main-server queue: two compatible players should be matched and
  // moved directly into a standard Duel without a lobby code or ready step.
  await Promise.all([queueAlpha.connect(), queueBeta.connect(), queueCancel.connect()]);

  queueCancel.send("join-queue", { hardcore: true, name: "Cancel Me" });
  const cancelQueueState = await queueCancel.waitFor("queue-state");
  assert.equal(cancelQueueState.queue.hardcore, true);
  assert.equal(cancelQueueState.queue.position, 1);
  queueCancel.send("leave-queue");
  const queueLeft = await queueCancel.waitFor("queue-left");
  assert.equal(queueLeft.reason, "cancelled");

  queueAlpha.send("join-queue", { hardcore: false, name: "Queue Alpha" });
  const firstQueueState = await queueAlpha.waitFor("queue-state");
  assert.equal(firstQueueState.queue.position, 1);
  assert.equal(firstQueueState.queue.hardcore, false);

  queueBeta.send("join-queue", { hardcore: false, name: "Queue Beta" });
  const [queueAlphaFound, queueBetaFound] = await Promise.all([
    queueAlpha.waitFor("match-found"),
    queueBeta.waitFor("match-found")
  ]);
  assert.equal(queueAlphaFound.room.access, "matchmaking");
  assert.equal(queueBetaFound.room.access, "matchmaking");
  assert.equal(queueAlphaFound.room.kind, "duel");
  assert.equal(queueAlphaFound.room.hardcore, false);
  assert.equal(queueAlphaFound.room.players.length, 2);
  assert.equal(queueAlphaFound.room.code, queueBetaFound.room.code);

  const [queueAlphaStart, queueBetaStart] = await Promise.all([
    queueAlpha.waitFor("match-start"),
    queueBeta.waitFor("match-start")
  ]);
  assert.equal(queueAlphaStart.room.access, "matchmaking");
  assert.equal(queueBetaStart.room.status, "draft");

  const healthAfterQueue = await (await fetch(`${BASE_URL}/health`)).json();
  assert.equal(healthAfterQueue.matchmaking.standard, 0);
  assert.equal(healthAfterQueue.matchmaking.hardcore, 0);

  queueAlpha.close();
  queueBeta.close();
  queueCancel.close();

  // Hardcore matchmaking is isolated from Standard and preserves Hardcore rules.
  await Promise.all([hardcoreQueueAlpha.connect(), hardcoreQueueBeta.connect()]);
  hardcoreQueueAlpha.send("join-queue", { hardcore: true, name: "HC Alpha" });
  await hardcoreQueueAlpha.waitFor("queue-state");
  hardcoreQueueBeta.send("join-queue", { hardcore: true, name: "HC Beta" });
  const [hardcoreFoundA, hardcoreFoundB] = await Promise.all([
    hardcoreQueueAlpha.waitFor("match-found"),
    hardcoreQueueBeta.waitFor("match-found")
  ]);
  assert.equal(hardcoreFoundA.room.access, "matchmaking");
  assert.equal(hardcoreFoundA.room.hardcore, true);
  assert.equal(hardcoreFoundB.room.hardcore, true);
  assert.deepEqual(hardcoreFoundA.room.players.map(player => player.hp), [40, 40]);
  await Promise.all([
    hardcoreQueueAlpha.waitFor("match-start"),
    hardcoreQueueBeta.waitFor("match-start")
  ]);
  hardcoreQueueAlpha.close();
  hardcoreQueueBeta.close();

  // Private invite-code Hardcore Duel remains available as the second online path.
  await Promise.all([alpha.connect(), beta.connect()]);

  alpha.send("create-room", { kind: "duel", hardcore: true, name: "Alpha" });
  const alphaJoined = await alpha.waitFor("room-joined");
  assert.equal(alphaJoined.room.hardcore, true);
  assert.equal(alphaJoined.room.players[0].hp, 40);
  const roomCode = alphaJoined.room.code;

  beta.send("join-room", { code: roomCode, name: "Beta" });
  const betaJoined = await beta.waitFor("room-joined");
  assert.equal(betaJoined.room.players.length, 2);
  assert.equal(betaJoined.room.hardcore, true);

  alpha.send("set-ready", { ready: true });
  await Promise.all([alpha.waitFor("room-state"), beta.waitFor("room-state")]);
  beta.send("set-ready", { ready: true });
  let readyRoom = null;
  for (let attempt = 0; attempt < 4 && !readyRoom?.canStart; attempt += 1) {
    readyRoom = (await alpha.waitFor("room-state")).room;
  }
  assert.equal(readyRoom?.canStart, true, "Hardcore Duel lobby did not become startable");

  alpha.send("start-match");
  const [alphaStart, betaStart] = await Promise.all([
    alpha.waitFor("match-start"),
    beta.waitFor("match-start")
  ]);
  assert.equal(alphaStart.room.hardcore, true);
  assert.deepEqual(alphaStart.room.players.map(player => player.hp), [40, 40]);
  assert.equal(betaStart.room.hardcore, true);

  alpha.send("draft-complete",{commander:{aoeChoice:"meteor"}});
  beta.send("draft-complete",{commander:{aoeChoice:"tempest"}});
  await Promise.all([alpha.waitFor("planning-start"), beta.waitFor("planning-start")]);

  const available=Object.keys(RULES.units).filter(k=>!alphaStart.room.bannedUnits.includes(k));
  const unitA=available[0], unitB=available[1];
  alpha.send("submit-formation", { snapshot: hardcoreSnapshot("Alpha", "unit-alpha", unitA) });
  beta.send("submit-formation", { snapshot: hardcoreSnapshot("Beta", "unit-beta", unitB) });
  const [alphaBattle, betaBattle] = await Promise.all([
    alpha.waitFor("battle-start"),
    beta.waitFor("battle-start")
  ]);
  assert.equal(alphaBattle.battle.a.snapshot.units["unit-alpha"].defKey, unitA);
  assert.equal(betaBattle.battle.b.snapshot.units["unit-beta"].defKey, unitB);

  assert.deepEqual(alphaBattle.battle.a.snapshot.commander,{aoeChoice:"meteor",freezeLeft:5,aoeLeft:3});
  assert.equal(alphaBattle.battle.environmentSeed,alphaStart.room.environmentSeed);
  assert.deepEqual(alphaBattle.battle.a.snapshot.hardcore.bannedUnits,alphaStart.room.bannedUnits);
  assert.equal("factionDeck" in alphaBattle.battle.a.snapshot.hardcore,false);

  alpha.send("combat-action", {
    battleId: alphaBattle.battle.id,
    actionType: "shield",
    cellIndex: 35,
    clientActionId: "smoke-shield"
  });
  const shieldRelay = await beta.waitFor("combat-action");
  assert.equal(shieldRelay.action.type, "shield");

  alpha.send("battle-result", {
    battleId: alphaBattle.battle.id,
    winnerSide: "a",
    survivorPower: 1,
    timedOut: false,
    hardcoreCasualties: {
      a: { lostUnitIds: [], protectedUnitIds: ["unit-alpha"] },
      b: { lostUnitIds: ["unit-beta"], protectedUnitIds: [] }
    }
  });

  const [resolved, ended] = await Promise.all([
    alpha.waitFor("battle-resolved"),
    alpha.waitFor("match-ended")
  ]);
  assert.deepEqual(resolved.result.hardcoreCasualties.a.protectedUnitIds, ["unit-alpha"]);
  assert.deepEqual(resolved.result.hardcoreCasualties.b.lostUnitIds, ["unit-beta"]);
  assert.equal(ended.winnerId, alphaJoined.playerId);
  const betaFinal = ended.room.players.find(player => player.id === betaJoined.playerId);
  assert.equal(betaFinal.hp, 0);
  assert.equal(betaFinal.alive, false);

  console.log("Aetherboard V9 matchmaking and private-lobby server smoke test passed.");
} catch (error) {
  console.error(error);
  if (serverOutput) console.error("\nServer output:\n" + serverOutput);
  process.exitCode = 1;
} finally {
  queueAlpha.close();
  queueBeta.close();
  queueCancel.close();
  hardcoreQueueAlpha.close();
  hardcoreQueueBeta.close();
  alpha.close();
  beta.close();
  server.kill("SIGTERM");
  await new Promise(resolve => {
    if (server.exitCode !== null) return resolve();
    server.once("exit", resolve);
    setTimeout(() => { try { server.kill("SIGKILL"); } catch {} resolve(); }, 2000).unref();
  });
}
