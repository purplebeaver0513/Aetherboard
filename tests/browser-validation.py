from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys,time,os,shutil
root=Path(__file__).resolve().parents[1]
output_root=Path(os.environ.get('AETHERBOARD_BROWSER_OUTPUT') or root/'docs')
out=output_root/'screenshots';out.mkdir(parents=True,exist_ok=True)
html=(root/'public/index.html').read_text();rules=(root/'public/rules.js').read_text()
# Chromium in this environment blocks navigation. Load the actual source into a document;
# sockets still connect to the real Node service. Isolate storage per emulated device.
storage="""<script>window.__store={};Object.defineProperty(window,'localStorage',{value:{getItem:k=>window.__store[k]??null,setItem:(k,v)=>{window.__store[k]=String(v)},removeItem:k=>{delete window.__store[k]}}});</script>"""
sys.path.insert(0,str(root/'tests/helpers'))
from browser_source import load_source
html=load_source(root)
errors=[];results={}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE') or shutil.which('chromium') or None,headless=True,args=['--no-sandbox','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
 def load(width=1440,height=900):
  pg=b.new_page(viewport={'width':width,'height':height});pg.set_default_timeout(12000);pg.on('pageerror',lambda e:errors.append(str(e)));pg.set_content(html);pg.evaluate('state.sound=false;state.music=false;stopMusicLoop();');return pg
 pg=load()
 pg.evaluate('startNewRun("hardcore","Test Commander");state.sound=false;state.music=false;stopMusicLoop();')
 assert pg.locator('[data-aoe-choice]').count()==3
 assert pg.locator('[data-hc-ban-unit]').count()==0 and pg.locator('#hcConfirmDeck').count()==0
 pg.screenshot(path=str(out/'v9-loadout.png'))
 pg.locator('[data-aoe-choice="meteor"]').click()
 for _ in range(3):pg.locator('[data-draft-key]').first.click()
 pg.wait_for_timeout(500);pg.evaluate('closeModal(true);')
 pg.wait_for_timeout(400);pg.screenshot(path=str(out/'v9-arena-arrival.png'))
 pg.wait_for_timeout(2700)
 assert pg.locator('#arenaArrival').is_hidden()
 results['solo_rules']=pg.evaluate('''() => {
    const check=(x,m)=>{if(!x)throw new Error(m)};
    closeModal(true);dismissArenaAnnouncement();
    const banned=[...state.hardcore.bannedUnits];
    check(banned.length===2,'random bans');
    check(eligibleUnitKeys().length===54,'full roster minus 2');
    for(let i=0;i<100;i++)check(!banned.includes(rollShopUnit(8)),'banned shop unit');
    const before=JSON.stringify(state.mapState);state.round=2;prepareRoundEnvironment();
    const r2=state.mapState;state.round=3;prepareRoundEnvironment();
    check(JSON.stringify({...r2,round:0})===JSON.stringify({...state.mapState,round:0}),'3-round terrain');
    const old=state.mapState.mapKey;state.round=4;prepareRoundEnvironment();check(old!==state.mapState.mapKey,'new map');
    state.mode='expedition';state.hardcore=null;state.commander=RULES.normalizeCommander({aoeChoice:'meteor'});
    const allies=[{...makeUnit('thornling'),pos:35}], enemies=[{...makeUnit('runebear'),pos:11}];
    const sampleMap={...computeMapState(1,3),blocked:[],lava:[],ice:[],brush:[],current:[],nodes:{},weatherKey:'clear'};
    const checks=[];
    for(let n=0;n<6;n++) {
      state.round=n+1;
      beginCombatFromEntries(allies,enemies,[],[],{mapState:sampleMap,seed:17});cancelAnimationFrame(combat.raf);
      const target=livingUnits('enemy')[0], cell=target.y*8+target.x;
      const freeze=submitCommanderAction('freeze',{cellIndex:cell});check(freeze===(n<5),'freeze lifetime cap');
      check(!submitCommanderAction('freeze',{cellIndex:cell}),'freeze cannot double-cast');
      combat.elapsed+=3600;
      const aoe=submitCommanderAction('aoe',{cellIndex:cell});check(aoe===(n<3),'aoe lifetime cap');
      combat.elapsed+=3600;
      check(!submitCommanderAction('aoe',{cellIndex:cell}),'aoe cannot double-cast or refill');
      check(submitCommanderAction('shield',{cellIndex:35}),'shield remains available after other spells');
      combat.elapsed+=3600;
      check(submitCommanderAction('focus',{targetSourceId:target.sourceId,fallbackX:target.x,fallbackY:target.y}),'focus cast');
      check(findBestTarget(livingUnits('player')[0]).sourceId===target.sourceId,'focus targets correct enemy');
      checks.push([state.commander.freezeLeft,state.commander.aoeLeft]);
    }
    const saved=JSON.parse(localStorage.getItem(SAVE_KEY));check(saved.commander.freezeLeft===0 && saved.commander.aoeLeft===0,'spent charges saved in battle');
    const normalized=normalizeLoadedState(saved);check(normalized.commander.freezeLeft===0 && normalized.commander.aoeLeft===0,'zero survives load');
    // New unit abilities execute and reset mana instead of falling through an unimplemented switch.
    const newKeys=['coalback','mistotter','brambletoad','teslalynx','icecarapace','veilhound','lumenkit','glyphmantis'];
    for(const k of newKeys) {
      beginCombatFromEntries([{...makeUnit(k),pos:35}],enemies,[],[],{mapState:sampleMap,seed:9});cancelAnimationFrame(combat.raf);
      const a=livingUnits('player')[0],e=livingUnits('enemy')[0];a.mana=a.manaMax;
      castAbility(a,e);check(a.castLock===360,'ability missing '+k);check(a.mana<a.manaMax,'mana not consumed '+k);
    }
    // Direct damage is affected by type, while untyped terrain stays neutral.
    beginCombatFromEntries(allies,[{...makeUnit('thornling'),pos:11}],[],[],{mapState:sampleMap,seed:5});cancelAnimationFrame(combat.raf);
    const t=livingUnits('enemy')[0];t.armor=0;t.baseArmor=0;t.armorBonus=0;t.damageReduction=0;t.hp=t.maxHp;t.shield=0;
    check(Math.abs(dealDamage({element:'Fire',team:'player'},t,100)-125)<.0001,'weakness damage');
    check(Math.abs(dealDamage({element:'Water',team:'player'},t,100)-100)<.0001,'neutral damage');
    return {randomBans:banned,chargesByRound:checks,newAbilities:newKeys.length,weaknessDamage:125,storageRestored:true};
 }''')
 # Show a representative eight-spirit planning screen, with actual item buttons and a selected unit.
 pg.evaluate('''()=>{if(combat?.raf)cancelAnimationFrame(combat.raf);combat=null;state.mode='expedition';state.hardcore=null;state.round=4;state.commander=RULES.normalizeCommander({aoeChoice:'tempest'});state.arenaIntroSeen=computeMapState().segmentKey;closeModal(true);hideTitleScreen();AetherboardDebug.seedTeam(['coalback','cinderCub','ashwing','emberMedic','warflare','emberWyrm','tideNurse','lumenkit']);state.inventory=['ironPlate','swiftFeather','arcCrystal','phoenixAsh','drainRune','frostSigil'];state.tutorialSeen=true;render();selectPlayerUnit('board',state.board.findIndex(Boolean));dismissArenaAnnouncement();}''')
 pg.evaluate('els.toastLayer.innerHTML="";state.battleLog=[];renderBattleLog();');pg.screenshot(path=str(out/'v9-board-desktop.png'))
 for width,height in [(1366,768),(1440,900),(1920,1080),(390,844)]:
  pg.set_viewport_size({'width':width,'height':height});pg.wait_for_timeout(100)
  geo=pg.evaluate('''()=>{const r=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,bottom:b.bottom}};return {width:innerWidth,scroll:document.documentElement.scrollWidth,overflow:document.documentElement.scrollHeight-innerHeight,items:r(document.querySelector('.inventory-section')),log:r(document.querySelector('.compact-log')),sections:[...document.querySelectorAll('.right-panel>.panel-section')].map(r)}}''')
  assert geo['scroll']<=width+1,geo
  assert all(geo['sections'][i]['bottom']<=geo['sections'][i+1]['y']+1 for i in range(len(geo['sections'])-1)),geo
  if width>=981: assert geo['overflow']<=1,geo
  results[f'layout_{width}']=geo
  if width==390:pg.screenshot(path=str(out/'v9-board-mobile.png'),full_page=True)
 print('local browser tests passed',results['solo_rules']);pg.close()
 # Two independent pages talk to the real Node server, including cross-device command relay.
 a=load();c=load();print('online pages loaded')
 def click_enemy(page):
  # Query and dispatch in one browser task. An element handle can be detached
  # between tasks because combat rebuilds its unit nodes every 80ms.
  page.evaluate("() => {const e=document.querySelector('.board-unit.enemy[data-combat-id]');if(!e)throw new Error('No live enemy target');e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0}));}")
 for page,name in [(a,'Caster A'),(c,'Caster B')]:
  page.evaluate('''name=>{ONLINE_CONFIG.serverUrl='ws://127.0.0.1:8099/socket';els.titleNameInput.value=name;showPublicQueueEntry(true)}''',name)
 for page,choice in [(a,'meteor'),(c,'tempest')]:
  page.locator('[data-aoe-choice]').first.wait_for(timeout=10000)
  page.locator(f'[data-aoe-choice="{choice}"]').click()
  for _ in range(3):page.locator('[data-draft-key]').first.click()
 for page in [a,c]:page.wait_for_function("state.mode==='online' && state.phase==='planning'",timeout=10000)
 da=a.evaluate('({seed:environmentSeed(),bans:state.hardcore.bannedUnits,map:state.mapState})');dc=c.evaluate('({seed:environmentSeed(),bans:state.hardcore.bannedUnits,map:state.mapState})')
 assert da==dc,(da,dc)
 for page in [a,c]:
  page.evaluate('''()=>{closeModal(true);state.tutorialSeen=true;state.sound=false;state.music=false;stopMusicLoop();const keys=['thornling','magmole','runebear','frosthorn','shellsprout'].filter(k=>!state.hardcore.bannedUnits.includes(k)).slice(0,3);AetherboardDebug.seedTeam(keys);Object.values(state.units).forEach(u=>{u.star=3;u.awakening='guard'});render();lockInOnlinePlayer();}''')
 for page in [a,c]:page.wait_for_function("state.phase==='battle' && combat?.online",timeout=10000)
 print('online battle started')
 a.evaluate("beginCommanderTargeting('freeze')")
 click_enemy(a)
 print('A sent Freeze',a.evaluate('({side:combat.online.localSide,elapsed:combat.elapsed,pending:combat.pendingCommand,commands:combat.commands,log:state.battleLog.slice(-3),targeting:commandTargeting})'));a.wait_for_function('localCommandState().used.freeze && !combat.pendingCommand',timeout=20000)
 c.wait_for_function('Object.values(combat.commands).some(c=>c.used.freeze)',timeout=20000)
 assert a.evaluate('state.commander.freezeLeft')==4
 assert c.evaluate('state.commander.freezeLeft')==5
 # Both devices can cast their chosen attack; A can cast AoE after Freeze this round.
 a.wait_for_function('combat.elapsed >= localCommandState().gcdUntil',timeout=15000)
 a.evaluate("beginCommanderTargeting('aoe')");click_enemy(a)
 a.wait_for_function('localCommandState().used.aoe',timeout=12000);c.wait_for_function('Object.values(combat.commands).some(c=>c.used.aoe)',timeout=12000)
 c.evaluate("beginCommanderTargeting('aoe')");click_enemy(c)
 c.wait_for_function('localCommandState().used.aoe',timeout=12000);a.wait_for_function('Object.values(combat.commands).every(c=>c.used.aoe)',timeout=12000)
 assert a.evaluate('state.commander.aoeLeft')==2 and c.evaluate('state.commander.aoeLeft')==2
 results['online']={'sameArenaAndBans':True,'freezeRelay':True,'bothAoeRelay':True,'a':a.evaluate('state.commander'),'b':c.evaluate('state.commander')}
 a.screenshot(path=str(out/'v9-online-battle.png'))
 print('online browser tests passed',results['online'])
 a.evaluate('onlineNet.manualLeave=true;onlineNet.socket.close()');c.evaluate('onlineNet.manualLeave=true;onlineNet.socket.close()')
 results['pageErrors']=errors
 assert not errors,errors
 b.close()
(output_root/'browser-validation.json').write_text(json.dumps(results,indent=2))
