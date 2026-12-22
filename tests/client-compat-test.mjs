import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { createClient } from './helpers/client-harness.mjs';

const setupSolo = (client, mode='expedition') => client.evaluate(`
 state = createFreshState(${JSON.stringify(mode)}, 'Tester');
 state.commander = RULES.normalizeCommander({aoeChoice:'meteor'});
 state.sound=false; state.music=false; saveGame();
`);
const setupOnline = client => client.evaluate(`
 state=createFreshState('online','Tester'); state.sound=false; state.music=false;
 state.runSeed=123; state.round=6; state.draftComplete=true; state.draftPicksRemaining=0;
 state.commander=RULES.normalizeCommander({aoeChoice:'meteor'});
 state.hardcore=createHardcoreData({banSeed:123});
 onlineNet.playerId='test-player'; onlineNet.token='fixture-token';
 onlineNet.room={code:'ABCD23',environmentSeed:123,round:6,status:'planning',kind:'duel',hardcore:true,
  players:[{id:'test-player',name:'Tester',hp:40,alive:true,drafted:true,locked:false,commander:state.commander}]};
 state.online={roomCode:'ABCD23',playerId:'test-player',hardcore:true,kind:'duel'};
`);

for (const mode of ['expedition','endless','hardcore']) {
 test(`${mode}: each unfinished draft pick survives save/reload`, () => {
  let c=createClient(); setupSolo(c,mode);
  const bans=c.json('state.hardcore?.bannedUnits || []');
  for (let n=1;n<=2;n++) {
   c.evaluate('chooseDraftSpirit(draftCandidates()[0])');
   const before=c.json('({board:state.board,bench:state.bench,units:state.units,history:state.draftHistory,commander:state.commander,seed:state.runSeed})');
   c=createClient(c.dump()); c.evaluate('state=loadGame()');
   assert.equal(c.evaluate('Object.keys(state.units).length'),n);
   assert.equal(c.evaluate('state.draftPicksRemaining'),3-n);
   assert.equal(c.evaluate('state.draftComplete'),false);
   assert.deepEqual(c.json('({board:state.board,bench:state.bench,units:state.units,history:state.draftHistory,commander:state.commander,seed:state.runSeed})'),before);
   assert.deepEqual(c.json('state.hardcore?.bannedUnits || []'),bans);
  }
 });
}
for (const hardcore of [false,true]) {
 test(`local ${hardcore?'Hardcore ':''}Duel: both private starter drafts persist independently`, () => {
  let c=createClient(); c.evaluate(`startLocalDuel('Alpha','Beta',${hardcore})`);
  for (const player of [0,1]) {
   c.evaluate(`applyDuelPlayer(${player}); state.commander=RULES.normalizeCommander({aoeChoice:'${player?'void':'meteor'}'}); saveGame()`);
   for (let n=1;n<=2;n++) {
    c.evaluate('chooseDraftSpirit(draftCandidates()[0])');
    const before=c.json('state.duel.players');
    c=createClient(c.dump());c.evaluate('state=loadGame()');
    assert.equal(c.evaluate('state.duel.active'),player);
    assert.equal(c.evaluate('Object.keys(state.units).length'),n);
    assert.equal(c.evaluate('state.draftPicksRemaining'),3-n);
    assert.deepEqual(c.json('state.duel.players.map(p=>({units:p.units,bench:p.bench,commander:p.commander,h:p.hardcore}))'), before.map(p=>({units:p.units,bench:p.bench,commander:p.commander,h:p.hardcore})));
   }
  }
 });
}
test('online draft continues using its existing private snapshot envelope',()=>{
 const c=createClient(); setupOnline(c);c.evaluate("state.draftComplete=false;state.draftPicksRemaining=3;chooseDraftSpirit('thornling')");
 const saved=c.json('JSON.parse(localStorage.getItem(ONLINE_GAME_STATE_KEY))');
 assert.equal(saved.version,2);assert.equal(saved.snapshot.draftPicksRemaining,2);
 assert.equal(Object.keys(saved.snapshot.units).length,1);
 assert.equal(c.evaluate('localStorage.getItem(SAVE_KEY)'),null);
});

for (const mode of ['expedition','hardcore','endless']) {
 for (const locked of [false,true]) test(`${mode}: a sold-out ${locked?'locked':'unlocked'} shop stays sold out on init`,()=>{
  let c=createClient();setupSolo(c,mode);
  c.evaluate(`state.round=2;state.draftComplete=true;state.shop=Array(5).fill(null);state.shopLocked=${locked};state.gold=7;saveGame()`);
  c=createClient(c.dump());c.evaluate('init()');
  assert.deepEqual(c.json('state.shop'),[null,null,null,null,null]);
  assert.equal(c.evaluate('state.shopLocked'),locked);assert.equal(c.evaluate('state.gold'),7);
 });
}
test('new installation still initializes its opening shop',()=>{
 const c=createClient();c.evaluate('init()');assert.equal(c.json('state.shop').filter(Boolean).length,5);
});
test('a partially purchased saved shop is unchanged',()=>{
 let c=createClient();setupSolo(c);c.evaluate("state.shop=['cinderCub',null,'thornling',null,'ripplefin'];saveGame()");
 c=createClient(c.dump());c.evaluate('init()');assert.deepEqual(c.json('state.shop'),['cinderCub',null,'thornling',null,'ripplefin']);
});

for (const [field,kind] of [['pendingItemRewards','item'],['pendingBlessingRewards','blessing'],['pendingBlackMarketRewards','market']]) {
 test(`${kind}: planning reconnect retains an unclaimed reward`,()=>{
  const c=createClient();setupOnline(c);c.evaluate(`state.${field}=1;saveOnlineGameState();processPendingRewards()`);
  assert.equal(c.evaluate('rewardViews.at(-1).kind'),kind);
  c.evaluate('enterOnlinePlanning(onlineNet.room,6,true,null,false)');
  assert.equal(c.evaluate(`state.${field}`),1);
  assert.equal(c.evaluate('rewardViews.length'),2,'reopens the pending reward after reconnect');
  assert.equal(c.evaluate('rewardViews.at(-1).kind'),kind);
  assert.equal(c.evaluate(`JSON.parse(localStorage.getItem(ONLINE_GAME_STATE_KEY)).snapshot.${field}`),1);
 });
 test(`${kind}: settlement consumes exactly one pending reward and persists it`,()=>{
  let c=createClient();setupSolo(c,'hardcore');
  c.evaluate(`state.draftComplete=true;state.round=6;state.${field}=1;saveGame();processPendingRewards()`);
  assert.equal(c.evaluate(`state.${field}`),1,'displaying a reward must not consume it');
  c.evaluate('globalThis.settle = rewardViews.at(-1).done; settle();');
  assert.equal(c.evaluate(`state.${field}`),0);
  assert.equal(c.evaluate(`JSON.parse(localStorage.getItem(SAVE_KEY)).${field}`),0);
  c.evaluate('settle()');assert.equal(c.evaluate(`state.${field}`),0,'duplicate completion must not go negative');
  c=createClient(c.dump());c.evaluate('state=loadGame();processPendingRewards()');assert.equal(c.evaluate('rewardViews.length'),0);
 });
}
test('reward sequence retains Black Market, Blessing, item order across reconnects',()=>{
 const c=createClient();setupOnline(c);
 c.evaluate('state.pendingBlackMarketRewards=1;state.pendingBlessingRewards=1;state.pendingItemRewards=1;saveOnlineGameState();processPendingRewards()');
 for(const kind of ['market','blessing','item']) {
  assert.equal(c.evaluate('rewardViews.at(-1).kind'),kind);
  c.evaluate('enterOnlinePlanning(onlineNet.room,6,true,null,false)');
  assert.equal(c.evaluate('rewardViews.at(-1).kind'),kind);
  c.evaluate('rewardViews.at(-1).done()');
 }
 assert.deepEqual(c.json('[state.pendingBlackMarketRewards,state.pendingBlessingRewards,state.pendingItemRewards]'),[0,0,0]);
});

test('V9 save fixture retains roster, economy and charges; frozen terrain gets the approved biome correction',()=>{
 const fixture=JSON.parse(fs.readFileSync(new URL('./fixtures/v9-save.json',import.meta.url),'utf8'));
 const c=createClient({[fixture.saveKey]:JSON.stringify(fixture.state),[fixture.profileKey]:JSON.stringify(fixture.profile)});
 c.evaluate('init()');const original=fixture.state;
 const fields=['version','mode','hp','gold','level','xp','round','runSeed','commanderName','commander','arenaIntroSeen','board','bench','units','shop','shopLocked','inventory','blessings','hardcore','sound','music','speed','draftComplete','draftPicksRemaining','draftHistory','pendingBlackMarketRewards','pendingBlessingRewards','pendingItemRewards'];
 for(const field of fields) assert.deepEqual(c.json(`state[${JSON.stringify(field)}]`),original[field],field);
 assert.deepEqual(c.json('loadProfile()'),fixture.profile);
 // This preserved V9 fixture contains lava in Frozen Pass. Only that patch becomes ice.
 const correctedArena={...fixture.arena,lava:[],ice:[...fixture.arena.ice,...fixture.arena.lava]};
 assert.deepEqual(c.json('computeMapState(state.round,state.runSeed)'),correctedArena);
 c.evaluate('saveGame()');assert.deepEqual(c.json('JSON.parse(localStorage.getItem(SAVE_KEY)).commander'),{aoeChoice:'void',freezeLeft:0,aoeLeft:0});
});
test('save/profile/session namespace and snapshot fields retain the V9 contract',()=>{
 const c=createClient();assert.deepEqual(c.json('[SAVE_KEY,PROFILE_KEY,ONLINE_SESSION_KEY,ONLINE_GAME_STATE_KEY]'),[
  'aetherboard-auto-chess-v9-arena','aetherboard-arena-profile-v1','aetherboard-online-session-v9','aetherboard-online-game-state-v9']);
 setupOnline(c);c.evaluate('state.commander={aoeChoice:"void",freezeLeft:0,aoeLeft:0};saveOnlineSession();saveOnlineGameState()');
 assert.deepEqual(c.json('loadOnlineSession()'),{code:'ABCD23',playerId:'test-player',token:'fixture-token'});
 assert.equal(c.evaluate("readOnlineGameState({code:'WRONG'}, {id:'test-player'})"),null);
 assert.equal(c.evaluate("readOnlineGameState(onlineNet.room, {id:'someone-else'})"),null);
 const fields=c.json('DUEL_SNAPSHOT_FIELDS');const snap=c.json('snapshotOnlinePlayer()');assert.deepEqual(Object.keys(snap),fields);
 assert.deepEqual(snap.commander,{aoeChoice:'void',freezeLeft:0,aoeLeft:0});
});
test('malformed storage fails safely without erasing it; old V7/V8 saves remain untouched',()=>{
 const c=createClient({'aetherboard-auto-chess-v9-arena':'{broken','aetherboard-auto-chess-v8':'older-data','aetherboard-online-session-v9':'bad-json'});
 assert.equal(c.evaluate('loadGame()'),null);assert.equal(c.evaluate('loadOnlineSession()'),null);
 assert.equal(c.dump()['aetherboard-auto-chess-v9-arena'],'{broken');
 c.evaluate('clearSavedRun()');assert.equal(c.dump()['aetherboard-auto-chess-v8'],'older-data');
});

class FakeSocket {
 static OPEN=1;
 static instances=[];
 constructor(url){this.url=url;this.readyState=0;this.listeners={};this.sent=[];FakeSocket.instances.push(this);}
 addEventListener(type,fn){(this.listeners[type] ||= []).push(fn);}
 emit(type){for(const fn of this.listeners[type] || [])fn({});}
 open(){this.readyState=1;this.emit('open');}
 send(data){this.sent.push(JSON.parse(data));}
 close(){this.readyState=3;this.emit('close');}
}
for (const resume of [true,false]) test(`replacement socket ${resume?'reclaims its cached room seat':'does not resume when starting a new queue'}`,async()=>{
 FakeSocket.instances=[];
 const c=createClient({}, {WebSocket:FakeSocket});setupOnline(c);c.evaluate('saveOnlineSession()');
 const promise=c.evaluate(`connectOnline({resumeExisting:${resume}})`);
 const ws=FakeSocket.instances.at(-1);ws.open();await promise;
 assert.deepEqual(ws.sent,resume?[{type:'resume-room',code:'ABCD23',playerId:'test-player',token:'fixture-token'}]:[]);
 // Reusing a socket already attached to a room must not submit another resume.
 await c.evaluate('connectOnline()');assert.equal(ws.sent.length,resume?1:0);
});
test('new socket without saved credentials connects without fabricating a resume',async()=>{
 FakeSocket.instances=[];const c=createClient({}, {WebSocket:FakeSocket});
 const promise=c.evaluate('connectOnline()');const ws=FakeSocket.instances.at(-1);ws.open();await promise;
 assert.deepEqual(ws.sent,[]);
});
