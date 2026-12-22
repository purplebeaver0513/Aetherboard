import assert from 'node:assert/strict';
import '../public/rules.js';
const R=globalThis.AetherRules;
assert.equal(Object.keys(R.units).length,56);
assert.equal(R.elements.length,8);
for (const element of R.elements) {
 const units=Object.values(R.units).filter(u=>u.element===element);
 assert.equal(units.length,7,`seven units per ${element}`);
 assert(units.some(u=>u.role==='Healer'));
 assert(units.some(u=>u.role==='Buffer'));
 assert(R.weaknesses.some(([a])=>a===element),'each type has a strength');
 assert(R.weaknesses.some(([,b])=>b===element),'each type has a weakness');
}
assert(!Object.values(R.units).some(u=>['Earth','Wind'].includes(u.element)));
for (const [a,b] of R.weaknesses) {assert.equal(R.effectiveness(a,b),1.25);assert.equal(R.effectiveness(b,a),.8);}
assert.equal(R.effectiveness('Fire','Fire'),1);assert.equal(R.effectiveness(null,'Fire'),1);
assert.equal(R.effectiveness('Arcane','Water'),1);
assert.deepEqual(R.normalizeCommander(),{aoeChoice:null,freezeLeft:5,aoeLeft:3});
assert.deepEqual(R.normalizeCommander({aoeChoice:'meteor',freezeLeft:0,aoeLeft:0}),{aoeChoice:'meteor',freezeLeft:0,aoeLeft:0});
assert.deepEqual(R.normalizeCommander({aoeChoice:'bad',freezeLeft:100,aoeLeft:-3}),{aoeChoice:null,freezeLeft:5,aoeLeft:0});
const mapsSeen=new Set(), bansSeen=new Set(), allLayouts=new Set();
for (let seed=1;seed<=100;seed++) {
 let prior=null;
 const bans=R.randomBans(seed);
 assert.equal(new Set(bans).size,2);bansSeen.add(bans.join(','));
 assert(bans.every(k=>R.units[k]));assert.deepEqual(bans,R.randomBans(seed));
 for(let round=1;round<=30;round+=3) {
  const a=R.arenaForRound(round,seed),b=R.arenaForRound(round+1,seed),c=R.arenaForRound(round+2,seed);
  assert.deepEqual({...a,round:0},{...b,round:0});assert.deepEqual({...a,round:0},{...c,round:0});
  assert.equal(a.startRound,round);assert.equal(a.endRound,round+2);
  assert.notEqual(a.mapKey,prior);prior=a.mapKey;mapsSeen.add(a.mapKey);
  assert(R.connected(new Set(a.blocked)),'no disconnected walkable tiles');
  assert(a.blocked.filter(i=>i>=24).length<=8,'room to deploy eight');
  const occupied=new Set();
  for(const k of ['blocked','lava','ice','current','brush']) for(const i of a[k]) {
   assert(a[k].includes(R.mirror(i)),`mirrored ${k}`);assert(!occupied.has(i),'one terrain per cell');occupied.add(i);
  }
  for(const [i,node] of Object.entries(a.nodes)) {assert.equal(a.nodes[R.mirror(Number(i))],node);assert(!occupied.has(Number(i)));occupied.add(Number(i));}
  assert.equal(Object.keys(a.nodes).length,6);
  assert(new Set(Object.values(a.nodes)).size===3);
  allLayouts.add(JSON.stringify(a));
 }
}
assert.equal(mapsSeen.size,6);assert(bansSeen.size>80);assert(allLayouts.size>900);
console.log('V9 shared rules passed: 56 spirits; 8 types; 1,000 connected/mirrored three-round arenas; seeded bans; affinities; zero-safe charge limits.');
