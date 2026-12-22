/**
 * Execute the shipped client (not a rewritten game) for storage/flow tests.
 * Only presentation, timers and the initial automatic init() are stubbed.
 * The Map models browser storage; these are NOT disk durability or DOM tests.
 * Full DOM checks live in browser-compatibility.py.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

export const projectRoot = path.resolve(process.env.AETHERBOARD_SOURCE_ROOT || fileURLToPath(new URL('../../', import.meta.url)));
export function createClient(saved = {}, globals = {}) {
  const storage = new Map(Object.entries(saved));
  const warnings = [];
  const sandbox = {
    console: { log() {}, warn(...args) { warnings.push(args.map(String).join(' ')); } },
    localStorage: {
      getItem: key => storage.has(key) ? storage.get(key) : null,
      setItem: (key, value) => storage.set(key, String(value)),
      removeItem: key => storage.delete(key)
    },
    URL, URLSearchParams,
    location: { protocol: 'http:', host: 'localhost:8080', search: '' },
    document: { querySelectorAll: () => [], getElementById: () => null },
    setTimeout: () => 1, clearTimeout() {}, setInterval: () => 1, clearInterval() {},
    requestAnimationFrame: () => 1, cancelAnimationFrame() {},
    performance: { now: () => 0 },
    ...globals,
  };
  sandbox.window = sandbox;
  const context = vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(projectRoot, 'public/rules.js'), 'utf8'), context, { filename: 'rules.js' });
  for (const file of ['skill-catalog.js','skill-engine.js','type-bonds.js','hosting.js']) vm.runInContext(fs.readFileSync(path.join(projectRoot, 'public', file), 'utf8'), context, {filename:file});
  const html = fs.readFileSync(path.join(projectRoot, 'public/index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(match => match[1]);
  const main = scripts.find(script => script.includes('const RULES = globalThis.AetherRules;'));
  if (!main || !/\n  init\(\);\s*$/.test(main)) throw new Error('Client entrypoint changed; review test harness rather than silently omitting code.');
  vm.runInContext(main.replace(/\n  init\(\);\s*$/, '\n'), context, { filename: 'client-inline.js' });
  const evaluate = source => vm.runInContext(source, context, { timeout: 5000 });
  evaluate(`
    for (const name of ['cacheElements','bindEvents','render','renderControls','renderStats','renderBattleLog',
      'showOpeningScreen','prepareEnemy','prepareRoundEnvironment','hideTitleScreen','showTitleScreen','setTitleMode',
      'playSfx','startMusicLoop','stopMusicLoop','toast','closeModal','showOnlineWaiting']) {
      globalThis[name] = () => {};
    }
    globalThis.rewardViews = [];
    showLootChoice = (round, done) => rewardViews.push({kind:'item', round, done});
    showBlessingChoice = (round, done) => rewardViews.push({kind:'blessing', round, done});
    showBlackMarket = (round, done) => rewardViews.push({kind:'market', round, done});
    showStarterDraft = () => {};
    globalThis.draftCompletions = 0;
    finishDuelStarterDraft = () => { draftCompletions++; };
  `);
  return {
    evaluate,
    json: source => JSON.parse(evaluate(`JSON.stringify(${source})`)),
    dump: () => Object.fromEntries(storage),
    warnings,
  };
}
