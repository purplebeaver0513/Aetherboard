"""V10 real DOM/art checks. Browser navigation is policy-blocked; use the
shipped source plus embedded asset bytes and explicit in-memory storage.
Separately, npm test validates HTTP delivery and real online protocol messages.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json,os,shutil
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'tests/helpers'))
from browser_source import load_source
out=root/'docs/v10';shots=out/'screenshots';shots.mkdir(parents=True,exist_ok=True)
results={};errors=[]
html=load_source(root)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE') or shutil.which('chromium'),headless=True,args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1440,'height':900});page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(html);page.wait_for_timeout(200);page.evaluate('state.sound=false;state.music=false;stopMusicLoop();document.activeElement.blur()')
 sizes=[(1920,1080),(1440,900),(1366,768),(1280,720),(1024,768),(768,1024),(390,844),(360,740),(844,390)]
 results['titleLayouts']=[]
 for w,h in sizes:
  page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(100)
  geo=page.evaluate('''()=>{const r=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height,right:b.right,bottom:b.bottom}};return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,menu:r(document.querySelector('.title-menu-card')),play:r(els.titlePlayButton),logo:r(document.querySelector('.title-logo>img')),hiddenContinue:getComputedStyle(els.titleContinueButton).display,missingImages:[...document.images].filter(i=>!i.complete||!i.naturalWidth).length}}''')
  assert geo['scrollWidth']<=w+1,geo
  assert geo['menu']['x']>=0 and geo['menu']['right']<=w+1,geo
  assert geo['logo']['right']<=w+1,geo
  assert geo['missingImages']==0,geo
  if w>=981:
   assert geo['scrollHeight']<=h+1,geo
   assert geo['play']['bottom']<=h+1,geo
  assert geo['hiddenContinue']=='none',geo
  results['titleLayouts'].append(geo)
  if w in [1440,1366,390]:page.screenshot(path=str(shots/f'v10-title-{w}.png'),full_page=w<981)
 # Real draft and shop interaction, not a static mockup.
 page.set_viewport_size({'width':1440,'height':900});page.evaluate('startNewRun("hardcore","Art Test");state.music=false;state.sound=false;stopMusicLoop()')
 assert page.locator('[data-aoe-choice]').count()==3
 page.screenshot(path=str(shots/'v10-choose-area-attack.png'))
 page.locator('[data-aoe-choice="meteor"]').click()
 assert page.locator('[data-draft-key] img.pixel-unit-art').count()==4
 page.screenshot(path=str(shots/'v10-starter-draft.png'))
 for _ in range(3):page.locator('[data-draft-key]').first.click()
 page.wait_for_timeout(500);page.evaluate('closeModal(true);dismissArenaAnnouncement();')
 assert page.evaluate('state.draftComplete')
 results['draft']={'images':4,'threePicksCompleted':True,'automaticBans':page.evaluate('state.hardcore.bannedUnits')}
 # Review an eight-spirit team with actual inventory; this is test fixture data.
 page.evaluate('''()=>{closeModal(true);hideTitleScreen();state.mode='expedition';state.hardcore=null;state.round=4;state.runSeed=7;AetherboardDebug.seedTeam(['coalback','cinderCub','ashwing','emberMedic','warflare','tideNurse','lumenkit','glyphmantis']);state.mapState=RULES.arenaForRound(4,7);state.inventory=['ironPlate','swiftFeather','arcCrystal','phoenixAsh','drainRune','frostSigil'];state.tutorialSeen=true;state.arenaIntroSeen=state.mapState.segmentKey;render();selectPlayerUnit('board',state.board.findIndex(Boolean));dismissArenaAnnouncement();els.toastLayer.innerHTML='';}''')
 page.wait_for_timeout(200)
 # Cover all map visual keys without modifying their generation rule.
 results['mapSkins']=[]
 for k in page.evaluate('Object.keys(MAP_DEFS)'):
  page.evaluate('''key=>{for(let seed=1;seed<200;seed++){let map=RULES.arenaForRound(4,seed);if(map.mapKey===key){state.runSeed=seed;state.mapState=map;state.arenaIntroSeen=map.segmentKey;prepareEnemy();render();dismissArenaAnnouncement();break;}}}''',k)
  page.wait_for_timeout(50)
  actual=page.evaluate('({map:state.mapState.mapKey,skin:els.boardWrap.dataset.artMap,cells:els.boardGrid.children.length})')
  assert actual['map']==k and actual['skin']==k and actual['cells']==48,actual
  results['mapSkins'].append(actual)
  page.screenshot(path=str(shots/f'v10-map-{k}.png'))
 # Choose a forest board for the layout matrix.
 page.evaluate('''()=>{for(let seed=1;seed<200;seed++){let map=RULES.arenaForRound(4,seed);if(map.mapKey==='verdantChasm'){state.runSeed=seed;state.mapState=map;state.arenaIntroSeen=map.segmentKey;prepareEnemy();render();dismissArenaAnnouncement();break;}}els.toastLayer.innerHTML='';}''')
 results['boardLayouts']=[]
 for w,h in sizes:
  page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(60)
  geo=page.evaluate('''()=>{const r=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height,right:b.right,bottom:b.bottom}};return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,arena:r(document.querySelector('.arena-panel')),board:r(els.boardWrap),battle:r(els.battleButton),commands:[els.freezeSpellButton,els.aoeSpellButton,els.shieldSpellButton,els.focusBannerButton].map(r),side:[...document.querySelectorAll('.right-panel>.panel-section')].map(r),hiddenCancel:getComputedStyle(els.cancelCommandButton).display}}''')
  assert geo['scrollWidth']<=w+1,geo
  assert geo['board']['right']<=geo['arena']['right'] and geo['board']['x']>=geo['arena']['x'],geo
  assert geo['battle']['right']<=w+1,geo
  assert all(c['x']>=geo['arena']['x'] and c['right']<=geo['arena']['right']+1 for c in geo['commands']),geo
  assert all(geo['side'][i]['bottom']<=geo['side'][i+1]['y']+1 for i in range(len(geo['side'])-1)),geo
  assert geo['hiddenCancel']=='none',geo
  if w>=981:assert geo['scrollHeight']<=h+1 and geo['battle']['bottom']<=h+1,geo
  results['boardLayouts'].append(geo)
  if w in [1440,1366,390,360]:page.screenshot(path=str(shots/f'v10-board-{w}.png'),full_page=w<981)
 # Check hover/click still reaches the spirit, then equip an actual item.
 page.set_viewport_size({'width':1440,'height':900})
 page.locator('.inventory-item').first.click()
 assert page.evaluate('selectedUnit().items.includes("ironPlate")')
 results['equipmentClick']=True
 # All sprites load as 32px native source art; names retain their existing labels.
 info=page.evaluate('''()=>{const c=document.createElement('div');c.id='assetProbe';c.innerHTML=Object.keys(UNIT_DEFS).map(k=>unitVisualHtml(k,UNIT_DEFS[k].icon)).join('');c.style.cssText='position:fixed;left:-1000px;top:0';document.body.append(c);return Object.keys(UNIT_DEFS).length;}''')
 page.wait_for_function('[...document.querySelectorAll("#assetProbe img")].every(i=>i.complete&&i.naturalWidth===32)')
 assert info==56;results['all56SpritesDecoded']=True;page.evaluate('document.querySelector("#assetProbe").remove()')
 # Target the art image itself. Bubbling must reach the existing unit click handler.
 page.evaluate('''()=>{state.commander=RULES.normalizeCommander({aoeChoice:'meteor'});const m={...state.mapState,blocked:[],lava:[],ice:[],brush:[],current:[],nodes:{},weatherKey:'clear'};beginCombatFromEntries([{...makeUnit('thornling',3),pos:35}],[{...makeUnit('runebear',3),pos:11}],[],[],{mapState:m,seed:2});cancelAnimationFrame(combat.raf);render();beginCommanderTargeting('focus');}''')
 page.evaluate('''()=>{const img=document.querySelector('.board-unit.enemy .pixel-unit-art');if(!img)throw new Error('No sprite target');img.dispatchEvent(new MouseEvent('click',{bubbles:true}));}''')
 assert page.evaluate('Boolean(combat.focusTargets.player)')
 results['focusViaSpriteImage']=True
 page.evaluate('''()=>{combat.elapsed+=3600;beginCommanderTargeting('freeze');const img=document.querySelector('.board-unit.enemy .pixel-unit-art');img.dispatchEvent(new MouseEvent('click',{bubbles:true}));render();}''')
 assert page.evaluate('state.commander.freezeLeft')==4
 results['freezeViaSpriteImage']=True
 page.screenshot(path=str(shots/'v10-combat-targeting.png'))
 # Disable costly art motion when user requests reduced motion.
 page.emulate_media(reduced_motion='reduce')
 assert page.evaluate('getComputedStyle(document.querySelector(".board-unit")).animationName')=='none'
 results['reducedMotion']=True
 results['pageErrors']=errors;assert not errors,errors
 b.close()
(out/'evidence/browser-pixel.json').write_text(json.dumps(results,indent=2))
print('PASS: title and battlefield at 9 viewport sizes, 6 map skins, 56 decoded sprites, draft/equip/focus/freeze, hidden controls, reduced motion. No page errors.')
