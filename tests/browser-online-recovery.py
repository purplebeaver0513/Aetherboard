"""Actual two-client WebSocket reconnects; DOM loaded from source with a storage shim.

Unclaimed rewards are seeded to isolate recovery (not claimed as battle-earned).
Does not test a public tunnel, HTTPS, native navigation, or browser disk storage.
"""
from pathlib import Path
import argparse, json, os, shutil, socket, subprocess, time, urllib.request, sys
sys.path.insert(0,str(Path(__file__).resolve().parent/'helpers'))
from browser_source import load_source
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser()
parser.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1])
parser.add_argument('--output',type=Path)
args=parser.parse_args();root=args.root.resolve()
out=args.output or root/'docs'/'patch-9.0.1'/'evidence'/'browser-online-recovery.json'
out.parent.mkdir(parents=True,exist_ok=True)
with socket.socket() as probe:
 probe.bind(('127.0.0.1',0));port=probe.getsockname()[1]
with open(out.with_suffix('.server.log'),'w') as log:
 server=subprocess.Popen(['node','server.js'],cwd=root,env={**os.environ,'HOST':'127.0.0.1','PORT':str(port)},stdout=log,stderr=subprocess.STDOUT)
 try:
  for _ in range(100):
   try:
    with urllib.request.urlopen(f'http://127.0.0.1:{port}/health',timeout=.3) as response:
     if json.load(response)['ok']:break
   except (OSError,ValueError):time.sleep(.05)
  else:raise RuntimeError('Test server did not start')
  html=(root/'public/index.html').read_text();rules=(root/'public/rules.js').read_text()
  shim="""<script>window.__store={};Object.defineProperty(window,'localStorage',{value:{getItem:k=>window.__store[k]??null,setItem:(k,v)=>{window.__store[k]=String(v)},removeItem:k=>{delete window.__store[k]}}});</script>"""
  html=load_source(root)
  results=[];errors=[]
  with sync_playwright() as p:
   b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE') or shutil.which('chromium') or None,headless=True,args=['--no-sandbox','--disable-background-timer-throttling'])
   pages=[b.new_page(),b.new_page()]
   try:
    for i,page in enumerate(pages):
     page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html)
     page.evaluate('([url,name])=>{state.music=false;state.sound=false;ONLINE_CONFIG.serverUrl=url;els.titleNameInput.value=name;showPublicQueueEntry(true)}',[f'ws://127.0.0.1:{port}/socket',f'Recovery {i}'])
    for page in pages:
     page.locator('[data-aoe-choice="meteor"]').click(timeout=10000)
     for _ in range(3):page.locator('[data-draft-key]').first.click()
    for page in pages:page.wait_for_function('state.phase==="planning" && state.draftComplete && onlineNet.room?.status==="planning"',timeout=10000)
    a,peer=pages
    identity=a.evaluate('({code:onlineNet.room.code,id:onlineNet.playerId})')
    a.evaluate('state.pendingBlackMarketRewards=1;state.pendingBlessingRewards=1;state.pendingItemRewards=1;saveGame();processPendingRewards()')
    for field,selector,titlepart in [('pendingBlackMarketRewards','#blackMarketPassButton','Black Market'),('pendingBlessingRewards','[data-blessing-key]','Team Blessing'),('pendingItemRewards','[data-item-key]','reward')]:
     assert titlepart in a.locator('#modalTitle').inner_text()
     a.evaluate('onlineNet.socket.close()')
     a.wait_for_function('!onlineNet.connected',timeout=3000)
     a.wait_for_function('(part)=>onlineNet.connected && els.modalTitle.textContent.includes(part)',arg=titlepart,timeout=10000)
     peer.wait_for_function('(id)=>onlineNet.room.players.find(p=>p.id===id)?.connected',arg=identity['id'],timeout=5000)
     assert a.evaluate('({code:onlineNet.room.code,id:onlineNet.playerId})')==identity
     assert a.evaluate('(field)=>state[field]',field)==1
     before=a.evaluate('({hp:state.hp,items:state.inventory.length,blessings:state.blessings.length,passes:state.hardcore.blackMarketPasses})')
     a.locator(selector).first.click()
     after=a.evaluate('(field)=>({pending:state[field],saved:JSON.parse(localStorage.getItem(ONLINE_GAME_STATE_KEY)).snapshot[field],hp:state.hp,items:state.inventory.length,blessings:state.blessings.length,passes:state.hardcore.blackMarketPasses})',field)
     assert after['pending']==0 and after['saved']==0
     if field=='pendingBlackMarketRewards':assert after['passes']==before['passes']+1 and after['hp']==before['hp']
     if field=='pendingBlessingRewards':assert after['blessings']==before['blessings']+1
     if field=='pendingItemRewards':assert after['items']==before['items']+1
     results.append({'reward':field,'sameSeat':True,'peerConfirmsConnected':True,'pendingBeforeSelection':1,'afterSelection':after})
    assert not errors,errors
    out.write_text(json.dumps({'transport':'real local WebSockets; seeded reward entitlement; source-loaded DOM and in-memory storage','results':results,'pageErrors':errors},indent=2))
    print(f'Three actual socket reconnects preserved the same seat and all three reward decisions. Evidence: {out}')
   finally:
    for page in pages:
     if not page.is_closed():page.evaluate('onlineNet.manualLeave=true;onlineNet.socket?.close()')
    b.close()
 finally:
  server.terminate()
  try:server.wait(timeout=5)
  except subprocess.TimeoutExpired:server.kill();server.wait()
