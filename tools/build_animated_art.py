#!/usr/bin/env python3
"""Animation revision A: extend the editable V10 pixel geometry, never game data.
Pillow is needed only by artists rebuilding the checked-in PNG sprite sheets.
The AI-generated title panorama is a separately preserved source asset.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import runpy, json, math, hashlib

ROOT=Path(__file__).resolve().parents[1]
base=runpy.run_path(str(ROOT/'tools/build_pixel_art.py'))
OUT=ROOT/'public/assets/animated'
for directory in ('units','icons','effects','tiles','ui'):(OUT/directory).mkdir(parents=True,exist_ok=True)
DOC=ROOT/'docs/art-animation';DOC.mkdir(parents=True,exist_ok=True)
PAL=base['PAL'];DATA=base['DATA'];INK=base['INK'];GOLD=base['GOLD'];WHITE=base['WHITE']
states=['idle','walk','attack','cast','hit','defeat']
manifest={'revision':'v10-animation-a','version':'1.0.1','edition':10,'frameCount':6,'unitFrameSize':40,'states':states,'units':{},'icons':{},'effects':{},'tiles':{},'glyphs':{}}

def save_sheet(group,key,frames,rows=1):
    w,h=frames[0].size
    sheet=Image.new('RGBA',(w*6,h*rows))
    for i,frame in enumerate(frames):sheet.alpha_composite(frame,((i%6)*w,(i//6)*h))
    sheet.save(OUT/group/(key+'.png'),optimize=True)
    return 'assets/animated/'+group+'/'+key+'.png'

def star(d,x,y,c,r=2):
    d.line((x-r,y,x+r,y),fill=c);d.line((x,y-r,x,y+r),fill=c)

all_frames={}
for key,unit in DATA['units'].items():
    frames=[];p=PAL[unit['element']]
    for state in states:
        for f in range(6):
            wave=[0,1,1,0,-1,-1][f]
            pose={'blink':state=='idle' and f==5,'breath':int(f in (2,3)),'wing':wave,'flicker':wave,'sway':wave}
            dx=dy=0
            if state=='walk':pose.update(gait=wave,wing=wave*2,staff=wave);dy=-int(f in (1,2,4,5))
            if state=='attack':pose.update(gait=wave,wing=-wave*2,staff=[0,-1,0,1,0,0][f]);dx=[0,-2,-1,3,2,0][f];dy=[1,1,0,-1,0,0][f]
            if state=='cast':pose.update({'raise':-int(f in (1,2,3)),'wing':-2,'staff':-int(f in (2,3))});dy=[0,-1,-2,-2,-1,0][f]
            if state=='hit':pose.update(blink=True);dx=[-2,2,-1,1,0,0][f]
            if state=='defeat':pose.update(blink=True,wing=2,breath=2);dy=min(4,f)
            art=base['sprite'](key,unit,pose,write=False)
            frame=Image.new('RGBA',(40,40));frame.alpha_composite(art,(4+dx,4+dy));d=ImageDraw.Draw(frame)
            # Small frame-authored elemental motes; different positions every frame.
            if state=='cast':
                for a in range(3):
                    theta=(a*2*math.pi/3)+f*.55
                    x,y=round(20+16*math.cos(theta)),round(20+16*math.sin(theta))
                    star(d,x,y,p[4],1+int(f in (2,3)))
            if state=='hit' and f<3:star(d,30-f*2,12-f,p[5],3-f)
            if state=='defeat':
                for y in range(40):
                    for x in range(40):
                        if (x*7+y*11)%6<f:d.point((x,y),fill=(0,0,0,0))
                if f==5:d.rectangle((0,0,39,39),fill=(0,0,0,0))
            frames.append(frame)
    all_frames[key]=frames
    manifest['units'][key]=save_sheet('units',key,frames,6)

# Existing icon silhouettes remain recognizable; new UI symbols extend that set.
extras={
 'trophy':'trophy','music':'music','mutedMusic':'mutedMusic','sound':'sound','muted':'muted',
 'help':'help','map':'map','lock':'lock','unlock':'unlock','network':'network','keyboard':'keyboard',
 'play':'play','refresh':'refresh','star':'star','stun':'stun','wind':'wind','rainbow':'rainbow',
 'castle':'castle','door':'door','handshake':'handshake','warning':'warning','check':'check',
 'cards':'cards','candle':'candle','grave':'grave','up':'up','link':'link','eye':'eye','board':'board',
 'spirit':'spirit','confetti':'confetti','cloud':'cloud','bow':'bow','hourglass':'hourglass'}
def ui_icon(kind):
    im=Image.new('RGBA',(20,20));d=ImageDraw.Draw(im)
    def rect(b,c=GOLD):d.rectangle(b,fill=c,outline=INK)
    def line(p,c=WHITE,w=1):d.line(p,fill=c,width=w)
    def poly(p,c=GOLD):d.polygon(p,fill=c,outline=INK)
    if kind=='trophy':
        rect((5,2,14,9));poly([(5,8),(8,13),(12,13),(15,8)]);rect((9,12,11,16));rect((5,16,15,18));line([(5,4),(2,4),(2,8),(6,10)],GOLD,2);line([(14,4),(18,4),(18,8),(14,10)],GOLD,2)
    elif kind in ('sound','muted'):
        poly([(2,7),(6,7),(11,3),(11,17),(6,13),(2,13)],'#b6d8c9')
        if kind=='sound':line([(14,6),(16,8),(16,12),(14,14)],GOLD);line([(17,3),(19,7),(19,13),(17,17)],GOLD)
        else:line([(14,7),(19,13)],'#ef907d',2);line([(19,7),(14,13)],'#ef907d',2)
    elif kind in ('music','mutedMusic'):
        line([(7,15),(7,5),(16,2),(16,12)],GOLD,2);line([(7,8),(16,5)],GOLD,2);d.ellipse((2,13,7,18),fill=WHITE);d.ellipse((11,10,16,15),fill=WHITE)
        if kind=='mutedMusic':line([(2,2),(18,18)],'#ef907d',2)
    elif kind=='help':
        d.ellipse((1,1,18,18),fill='#3c6671',outline=GOLD);line([(7,6),(9,4),(12,5),(13,7),(10,10),(10,12)],WHITE,2);rect((9,14,11,16),WHITE)
    elif kind=='map':
        poly([(1,4),(6,2),(12,5),(18,2),(18,16),(12,18),(6,15),(1,17)],'#d9c294');line([(6,3),(6,14)],'#947950');line([(12,6),(12,16)],'#947950');line([(3,12),(8,9),(11,12),(16,7)],'#4d8983',2);star(d,15,6,'#b6574c',2)
    elif kind in ('lock','unlock'):
        d.arc((5,1,14,13),180,360,fill='#ccdacb',width=2);rect((3,8,17,18),'#b49457');rect((9,11,11,15),INK)
        if kind=='unlock':rect((13,5,16,8),'#143136')
    elif kind in ('network','link','handshake'):
        if kind=='network':
            d.ellipse((1,1,18,18),outline='#a9d6d9',width=2);d.ellipse((6,1,13,18),outline='#88adb9');line([(2,7),(17,7)],GOLD);line([(2,12),(17,12)],GOLD)
        else:
            d.rounded_rectangle((1,7,12,14),radius=3,outline='#b2d5c6',width=2);d.rounded_rectangle((8,3,18,11),radius=3,outline=GOLD,width=2)
    elif kind=='keyboard':
        rect((1,4,18,16),'#55797b')
        for y in (7,10):
            for x in (4,7,10,13,16):d.point((x,y),fill=WHITE)
        line([(6,13),(14,13)],WHITE)
    elif kind in ('play','up'):
        poly([(4,2),(17,10),(4,18)] if kind=='play' else [(2,10),(10,2),(18,10),(13,10),(13,18),(7,18),(7,10)])
    elif kind=='refresh':d.arc((2,2,17,17),35,320,fill=GOLD,width=2);poly([(17,2),(19,8),(13,7)])
    elif kind in ('star','stun','confetti'):
        poly([(10,1),(12,7),(18,7),(13,11),(15,18),(10,14),(5,18),(7,11),(2,7),(8,7)])
        if kind!='star':star(d,2,2,'#a7d9e4',1);star(d,17,16,'#ed9f9b',1)
    elif kind in ('wind','cloud'):
        for x,y in [(1,5),(4,10),(1,15)]:line([(x,y),(15,y),(17,y-2),(15,y-3)],'#bce2d7',2)
    elif kind=='rainbow':
        for i,c in enumerate(['#e78979','#e4bc6e','#97bc74','#80bbca','#a09ed8']):d.arc((1+i,2+i,18-i,20-i),180,360,fill=c)
    elif kind=='castle':
        rect((2,6,17,18),'#8fa597');rect((1,2,6,8),'#b9c7a6');rect((13,2,18,8),'#b9c7a6');rect((8,11,11,18),INK);rect((4,9,5,11),INK);rect((14,9,15,11),INK)
    elif kind=='door':rect((3,1,16,18),'#c39e6e');rect((5,3,14,18),'#4c5260');rect((11,10,12,11),GOLD)
    elif kind=='warning':poly([(10,1),(19,18),(1,18)],'#e2b765');line([(10,6),(10,12)],INK,2);rect((9,14,11,16),INK)
    elif kind=='check':line([(3,10),(8,15),(17,4)],'#a8d69f',3)
    elif kind=='cards':rect((2,1,13,15),'#826d97');rect((6,4,17,18),'#c5b58b');star(d,11,10,'#5f6589',3)
    elif kind=='candle':rect((7,7,13,17),WHITE);rect((4,17,16,19),GOLD);poly([(10,1),(13,4),(10,7),(8,5)],'#efa156')
    elif kind=='grave':d.rounded_rectangle((4,2,16,17),radius=4,fill='#85989e',outline=INK);rect((2,16,18,18),'#506b62');line([(10,5),(10,13)],WHITE);line([(7,8),(13,8)],WHITE)
    elif kind=='eye':poly([(1,10),(6,5),(14,5),(19,10),(14,15),(6,15)],WHITE);d.ellipse((7,6,13,14),fill='#658dad');rect((9,8,11,12),INK)
    elif kind=='board':
        rect((1,1,18,18),'#c9bb8d')
        for y in range(3):
            for x in range(3):
                if (x+y)%2==0:rect((2+x*5,2+y*5,6+x*5,6+y*5),'#4c7371')
    elif kind=='spirit':poly([(4,17),(3,9),(6,3),(14,3),(17,9),(16,17),(13,15),(10,18),(7,15)],'#afa5df');rect((6,7,8,10),INK);rect((12,7,14,10),INK)
    elif kind=='bow':d.arc((3,1,17,18),260,460,fill=GOLD,width=2);line([(9,2),(9,18)],WHITE);line([(1,10),(18,10)],'#b1d5bd');poly([(14,7),(19,10),(14,13)],'#b1d5bd')
    else:return base['icon'](kind)
    return im

icon_sources={}
for key in base['icons']:
    if key in PAL:icon_sources[key]=lambda key=key:base['icon'](key.lower(),PAL[key][3])
    elif key in base['ITEMS']:
        kind,c=base['ITEMS'][key];icon_sources[key]=lambda kind=kind,c=c:base['icon'](kind,c)
    else:icon_sources[key]=lambda key=key:base['icon']({'aoe':'meteor','tempest':'electric'}.get(key,key.lower()),'#a4d5d7' if key not in ['Vanguard','Ranger','Mystic','Striker','Assassin','Healer','Buffer'] else '#a9cda9')
for key in extras:icon_sources[key]=lambda key=key:ui_icon(key)
for key,make in icon_sources.items():
    frames=[]
    for f in range(6):
        im=make();d=ImageDraw.Draw(im)
        # Ink-safe glint is authored into the icon rather than a blurred CSS glow.
        x,y=[(4,4),(7,3),(10,3),(13,5),(15,8),(7,13)][f]
        if f in (1,2,3):star(d,x,y,WHITE,1)
        if key=='coin':
            im=Image.new('RGBA',(20,20));d=ImageDraw.Draw(im);radius=[7,5,2,1,3,6][f]
            d.ellipse((10-radius,2,10+radius,18),fill='#b37f4c',outline=INK);d.ellipse((10-radius,2,9+radius,17),fill=GOLD,outline=INK);d.line((9,5,9,14),fill=WHITE)
        if key=='chest' and f in (2,3,4):
            d.rectangle((3,7,17,10),fill=INK);d.line((4,6,16,6),fill=GOLD);star(d,10,3,WHITE,2)
        frames.append(im)
    manifest['icons'][key]=save_sheet('icons',key,frames)
    frames[0].save(OUT/'icons'/(key+'-still.png'),optimize=True)

glyphs={
 '🔥':'Fire','💧':'Water','🌿':'Nature','🌱':'Nature','⚡':'Electric','ϟ':'Electric','❄':'Ice','🌙':'Shadow','☀':'Light','✨':'star','✦':'star','✹':'star','★':'star',
 '⚔':'Striker','🗡':'Assassin','🏹':'bow','🛡':'shield','❤️':'heart','♥':'heart','💚':'heart','🫀':'titanHeart','💰':'coin','●':'coin','🎁':'chest','☠':'skull',
 '🎯':'focus','🔮':'Arcane','🔷':'nullPrism','💠':'arcCrystal','◆':'arcCrystal','🩸':'drainRune','🧿':'chaosLens','🐚':'echoShell','🦷':'razorFang','🪶':'swiftFeather',
 '🔋':'manaBattery','🔔':'guardianBell','👑':'voidCrown','🪦':'grave','⌛':'hourglass','🌀':'stormCoil','📜':'scholarScroll','🕯':'candle','🏰':'castle',
 '🌐':'network','📡':'network','🔗':'link','🤝':'handshake','🚪':'door','⌨':'keyboard','▶':'play','↻':'refresh','♫':'music','♪':'music','🔊':'sound','🔇':'muted',
 '🏆':'trophy','🗺':'map','♟':'board','▦':'board','👾':'spirit','🌌':'Arcane','🌈':'rainbow','💨':'wind','🌬':'wind','💫':'stun','🎉':'confetti',
 '🔒':'lock','🔓':'unlock','👁':'eye','📣':'Buffer','🎴':'cards','⚠':'warning','✅':'check','✓':'check','⬆':'up','♧':'Nature','♨':'Fire','≈':'Water'}
manifest['glyphs']=glyphs

# Six-frame effects. Elemental sheets differentiate all eight ability families.
for key in list(PAL)+['slash','impact','heal','shield','freeze','stun','defeat','reward']:
    p=PAL.get(key,PAL[{'heal':'Nature','shield':'Light','freeze':'Ice','stun':'Electric','defeat':'Arcane','reward':'Light','slash':'Light','impact':'Fire'}[key]] if key not in PAL else PAL[key])
    frames=[]
    for f in range(6):
        im=Image.new('RGBA',(40,40));d=ImageDraw.Draw(im);r=3+f*3
        if key=='slash':
            for j in range(3):d.arc((3+j,3+j,35-j,35-j),210+f*18,275+f*18,fill=[WHITE,GOLD,'#b7835b'][j],width=2)
        elif key in ('heal','shield','freeze','stun'):
            if key=='shield':d.polygon([(20,4-f//2),(33,9),(31,25),(20,35),(9,25),(7,9)],outline=p[4],width=2)
            elif key=='heal':d.rectangle((18,9-f,21,28-f),fill=p[4]);d.rectangle((11,16-f,28,19-f),fill=p[4])
            elif key=='freeze':
                for a in range(6):
                    theta=a*math.pi/3;d.line((20,20,20+int(r*math.cos(theta)),20+int(r*math.sin(theta))),fill=p[4],width=2)
            else:
                for a in range(3):star(d,20+round(13*math.cos(a*2.1+f)),10+round(4*math.sin(a*2.1+f)),GOLD,2)
        else:
            for a in range(8):
                theta=a*math.pi/4+f*.18;x=20+round(r*math.cos(theta));y=20+round(r*math.sin(theta))
                star(d,x,y,p[4 if a%2 else 5],max(1,3-f//2))
            if f<4:d.ellipse((20-r,20-r,20+r,20+r),outline=p[3],width=1)
        frames.append(im)
    manifest['effects'][key]=save_sheet('effects',key,frames)

# Animated ground overlays leave the map's real floor/hazard layout intact.
for key in ['lava','current','ice','brush','speed','ward','mana']:
    frames=[]
    for f in range(6):
        im=Image.new('RGBA',(32,32));d=ImageDraw.Draw(im)
        if key in ('current','ice'):
            for j in range(3):
                x=(f*3+j*11)%32;y=5+j*9;d.line((x,y,min(31,x+6),y),fill='#c3efdfaa')
        elif key=='lava':
            for j in range(3):
                x=6+j*9;y=24-((f*3+j*7)%22);d.rectangle((x,y,x+1,y+1),fill='#ffc471cc')
        elif key=='brush':
            for x,y in [(6,16),(16,9),(26,25)]:d.line((x,y,x+[0,1,2,1,0,-1][f],y-4),fill='#b4d67a99')
        else:
            color={'speed':'#c8ed91bb','ward':'#ffe7a1bb','mana':'#b9f5f1bb'}[key];r=3+f*2;d.polygon([(16,16-r),(16+r,16),(16,16+r),(16-r,16)],outline=color)
        frames.append(im)
    manifest['tiles'][key]=save_sheet('tiles',key,frames)

# Transparent stepped particle field used on title and arena borders.
im=Image.new('RGBA',(192,128));d=ImageDraw.Draw(im)
for i in range(32):
    x=(i*47+13)%192;y=(i*31+7)%128;d.rectangle((x,y,x+int(i%3==0),y+int(i%3==0)),fill=['#e2cf8677','#97d9c855','#ffffff44'][i%3])
im.save(OUT/'ui/motes.png',optimize=True)
(OUT/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
(ROOT/'public/animated-art-data.js').write_text('/* Generated presentation catalog. */\nglobalThis.AetherAnimationData = Object.freeze('+json.dumps(manifest)+');\n')

# Actual animation preview: all 56 characters, 6 actions, not a mock screenshot.
font=ImageFont.load_default();preview=[]
for state_i,state in enumerate(states):
    for f in range(6):
        sheet=Image.new('RGB',(896,616),'#112b32');d=ImageDraw.Draw(sheet)
        d.text((16,10),'AETHERBOARD ARENA / '+state.upper()+' / ALL 56 SPIRITS',font=font,fill=WHITE)
        for row,el in enumerate(PAL):
            roster=[(k,u) for k,u in DATA['units'].items() if u['element']==el]
            for col,(k,u) in enumerate(roster):
                x,y=col*128,row*72+32;d.rectangle((x+2,y,x+124,y+68),outline=PAL[el][1]);frame=all_frames[k][state_i*6+f].resize((56,56),Image.Resampling.NEAREST);sheet.paste(frame,(x+35,y-1),frame);d.text((x+5,y+54),u['name'],font=font,fill=WHITE)
        preview.append(sheet)
preview[0].save(DOC/'all-characters-animated.gif',save_all=True,append_images=preview[1:],duration=130,loop=0,optimize=False)
preview[0].save(DOC/'character-catalog.png')
print('Built',len(manifest['units']),'character sheets (2016 frames),',len(manifest['icons']),'animated icons,',len(manifest['effects']),'effects,',len(manifest['tiles']),'terrain overlays.')
