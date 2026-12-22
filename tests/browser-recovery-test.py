from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys, os, shutil, argparse
parser=argparse.ArgumentParser(description="Exercise the shipped client in Chromium with a carried-over storage shim. This is not a browser disk-durability test.")
parser.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1])
parser.add_argument('--output',type=Path)
args=parser.parse_args();root=args.root.resolve();output=args.output or root/'docs'/'patch-9.0.1'/'evidence'/'browser-recovery.json';output.parent.mkdir(parents=True,exist_ok=True)
html=(root/'public/index.html').read_text(); rules=(root/'public/rules.js').read_text()
sys.path.insert(0,str(Path(__file__).resolve().parent/'helpers'))
from browser_source import load_source
results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE') or shutil.which('chromium') or None,headless=True,args=['--no-sandbox'])
 def load(store=None):
  page=b.new_page(viewport={'width':1366,'height':768})
  storage='''<script>window.__store=SEED;Object.defineProperty(window,'localStorage',{value:{getItem:k=>window.__store[k]??null,setItem:(k,v)=>{window.__store[k]=String(v)},removeItem:k=>{delete window.__store[k]}}});</script>'''.replace('SEED',json.dumps(store or {}))
  page.set_content(load_source(root,store))
  page.evaluate('state.sound=false;state.music=false;stopMusicLoop()')
  return page
 for mode in ['expedition','endless','hardcore','duel']:
  page=load(); page.evaluate('(mode)=>{startNewRun(mode,"Tester");state.sound=false;state.music=false;stopMusicLoop()}',mode)
  page.locator('[data-aoe-choice="meteor"]').click()
  page.locator('[data-draft-key]').first.click()
  snap=page.evaluate('({live:Object.keys(state.units).length,store:window.__store})')
  page.close(); page=load(snap['store'])
  actual=page.evaluate('({owned:Object.keys(state.units).length,picks:state.draftPicksRemaining})')
  results.append({'case':'draft-first-pick-'+mode,'expected':{'owned':1,'picks':2},'actual':actual,'pass':actual=={'owned':1,'picks':2}}); page.close()
 page=load()
 page.evaluate('''()=>{state=createFreshState('expedition','Tester');state.sound=false;state.music=false;state.commander=RULES.normalizeCommander({aoeChoice:'meteor'});state.round=2;state.draftComplete=true;state.draftPicksRemaining=0;state.shop=Array(5).fill(null);state.shopLocked=true;saveGame()}''')
 store=page.evaluate('window.__store');page.close();page=load(store)
 actual=page.evaluate('({shop:state.shop,locked:state.shopLocked})')
 results.append({'case':'sold-out-shop-reload','expected':{'shop':[None]*5,'locked':True},'actual':actual,'pass':actual=={'shop':[None]*5,'locked':True}});page.close()
 for field in ['pendingItemRewards','pendingBlessingRewards','pendingBlackMarketRewards']:
  page=load()
  page.evaluate('''field=>{state=createFreshState('online','Tester');state.sound=false;state.music=false;state.phase='planning';state.runSeed=123;state.round=6;state.draftComplete=true;state.draftPicksRemaining=0;state.commander=RULES.normalizeCommander({aoeChoice:'meteor'});state.hardcore=createHardcoreData({banSeed:123});state[field]=1;
   onlineNet.playerId='test-player';onlineNet.room={code:'ABCD23',environmentSeed:123,round:6,status:'planning',kind:'duel',hardcore:true,players:[{id:'test-player',name:'Tester',hp:40,alive:true,drafted:true,locked:false,commander:state.commander}]};
   state.online={roomCode:'ABCD23',playerId:'test-player',hardcore:true};prepareEnemy();saveOnlineGameState();processPendingRewards();}''',field)
  before=page.locator('#modalTitle').inner_text()
  page.evaluate('enterOnlinePlanning(onlineNet.room,6,true,null,false)')
  actual=page.evaluate('field=>({pending:state[field],modalOpen:!els.modalBackdrop.classList.contains("hidden"),saved:JSON.parse(localStorage.getItem(ONLINE_GAME_STATE_KEY)).snapshot[field]})',field)
  reopened=actual=={'pending':1,'modalOpen':True,'saved':1}
  results.append({'case':'online-reconnect-'+field,'before':before,'expected':{'pending':1,'modalOpen':True,'saved':1},'actual':actual,'pass':reopened})
  if reopened:
   prior=page.evaluate('({hp:state.hp,items:state.inventory.length,blessings:state.blessings.length,passes:state.hardcore.blackMarketPasses})')
   selector={'pendingItemRewards':'[data-item-key]','pendingBlessingRewards':'[data-blessing-key]','pendingBlackMarketRewards':'#blackMarketPassButton'}[field]
   page.locator(selector).first.click()
   settled=page.evaluate('field=>({pending:state[field],saved:JSON.parse(localStorage.getItem(ONLINE_GAME_STATE_KEY)).snapshot[field],hp:state.hp,items:state.inventory.length,blessings:state.blessings.length,passes:state.hardcore.blackMarketPasses})',field)
   effect_ok=(settled['items']==prior['items']+1 if field=='pendingItemRewards' else settled['blessings']==prior['blessings']+1 if field=='pendingBlessingRewards' else settled['passes']==prior['passes']+1 and settled['hp']==prior['hp'])
   results.append({'case':'actual-choice-settles-'+field,'actual':settled,'pass':settled['pending']==0 and settled['saved']==0 and effect_ok})
  page.close()
 b.close()
output.write_text(json.dumps({'harness':'Actual client DOM with isolated in-memory localStorage carried into a new document; local HTTP browser navigation is blocked by runner policy. Reconnect uses actual client planning handler.','tests':results},indent=2))
print(f"Browser recovery: {sum(r['pass'] for r in results)}/{len(results)} scenarios passed. Evidence: {output}")
if not all(r['pass'] for r in results): sys.exit(1)
