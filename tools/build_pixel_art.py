#!/usr/bin/env python3
"""Rebuild Aetherboard's original V10 pixel artwork. Development-only: Pillow.
All geometry is authored here; no downloaded sprites, font files or game ROMs.
This script never edits rules, consumes gameplay randomness, or touches saves.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import json, random, subprocess, math, hashlib
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/assets/pixel'
for sub in ('units','tiles','icons','ui'): (OUT/sub).mkdir(parents=True,exist_ok=True)
# Read the real catalog. No duplicate copy of balance data.
r=subprocess.run(['node','--input-type=module','-e',"import './public/rules.js'; console.log(JSON.stringify(AetherRules));"],cwd=ROOT,capture_output=True,text=True,check=True)
DATA=json.loads(r.stdout)
PAL={
'Fire':['#241c31','#722c37','#b74b37','#ec793a','#ffc66c','#fff0ad'],
'Water':['#172c44','#244e78','#317fa0','#5dbcc5','#a3e0db','#e0faf1'],
'Nature':['#1c3032','#284f44','#408356','#78ad5c','#b6d77e','#e8e4a0'],
'Electric':['#292442','#5a4570','#a77940','#dfb94d','#fae786','#fffbca'],
'Ice':['#222d4d','#455d8a','#6d97ba','#a4d8e2','#def3f3','#ffffff'],
'Shadow':['#1f203b','#423157','#705077','#a37599','#d1a2c9','#f9dbea'],
'Light':['#39304d','#7c5470','#b98c70','#e6c881','#fff0bc','#fffdf0'],
'Arcane':['#22233e','#423b75','#645bba','#928ee1','#bacafa','#edf5ff']}
INK='#172632'; GOLD='#f0c772';WHITE='#ffefca'

def sprite(key,unit,pose=None,write=True):
    # Optional pose controls extend the original editable geometry. The default
    # remains byte-for-byte identical to the Version 10 still artwork.
    pose=pose or {}
    p=PAL[unit['element']]; im=Image.new('RGBA',(32,32)); d=ImageDraw.Draw(im)
    def rect(box,c):d.rectangle(box,fill=c)
    def poly(pts,c,ol=None):d.polygon(pts,fill=c,outline=ol)
    def ell(box,c,ol=None):d.ellipse(box,fill=c,outline=ol)
    def line(pts,c,w=1):d.line(pts,fill=c,width=w)
    def eyes(x,y,space=6,angry=False):
        if pose.get('blink'):
            line([(x,y+1),(x+2,y+1)],p[0]);line([(x+space,y+1),(x+space+2,y+1)],p[0]);return
        rect((x,y,x+2,y+2),p[0]);rect((x+space,y,x+space+2,y+2),p[0]);rect((x,y,x,y),WHITE);rect((x+space,y,x+space,y),WHITE)
        if angry:line([(x-1,y-1),(x+2,y)],p[0]);line([(x+space,y),(x+space+3,y-1)],p[0])
    def body(x=8,y=12,w=17,h=14):
        y+=pose.get('breath',0);h-=pose.get('breath',0)
        ell((x,y,x+w,y+h),p[2]);ell((x+1,y,x+w-2,y+h-3),p[3]);ell((x+3,y+2,x+w-4,y+5),p[4])
    def gem(x,y,c=None):
        poly([(x,y-3),(x+3,y),(x,y+4),(x-3,y)],c or p[4],p[0]);line([(x,y-2),(x-1,y)],WHITE)
    def feet():
        gait=pose.get('gait',0)
        rect((8,25+gait,12,28+gait),p[1]);rect((20,25-gait,24,28-gait),p[1]);rect((8,26+gait,11,27+gait),p[4]);rect((21,26-gait,24,27-gait),p[4])
    def staff(x=26,y=7):
        x+=pose.get('staff',0);y+=pose.get('raise',0)
        rect((x,y,x+1,27),'#754c42');rect((x,y,x,26),GOLD);gem(x,y-2)
    def cross(x,y):rect((x,y-2,x+1,y+4),'#c0f2a0');rect((x-2,y,x+3,y+1),'#c0f2a0')
    def ears():poly([(8,13),(7,5),(14,9)],p[3],p[0]);poly([(20,9),(25,5),(25,14)],p[3],p[0]);poly([(9,10),(9,7),(12,10)],p[1]);poly([(22,10),(24,7),(24,12)],p[1])
    def wing(x,y,side=1):
        y+=pose.get('wing',0)
        poly([(x,y),(x+side*8,y-7),(x+side*9,y+2),(x+side*5,y+8),(x,y+5)],p[2],p[0]);line([(x,y+2),(x+side*7,y-4)],p[4]);line([(x,y+3),(x+side*6,y+2)],p[3])
    def flame(x,y):
        x+=pose.get('flicker',0);y+=pose.get('raise',0)
        poly([(x-4,y+4),(x-5,y),(x-2,y-4),(x-2,y),(x+1,y-7),(x+2,y-2),(x+5,y+1),(x+3,y+5)],'#f2873e',p[0]);poly([(x-2,y+3),(x-1,y-1),(x+2,y+1),(x+1,y+4)],'#ffe69b')
    def leaf(x,y):
        x+=pose.get('sway',0)
        poly([(x-4,y+3),(x-4,y-1),(x+4,y-5),(x+3,y+1),(x,y+4)],p[3],p[0]);line([(x-3,y+3),(x+3,y-4)],p[4])
    # Families vary in silhouette, proportions and accessories, not only color.
    cats={'cinderCub','sparkit','mosskit','rootfox','shadeclaw','sunlion','teslalynx','veilhound','lumenkit','mistotter'}
    birds={'ashwing','bloombeak','blizzardOwl','haloDove','prismtail','solara'}
    tanks={'thornling','magmole','runebear','coalback','frosthorn'}
    shells={'shellsprout','tideclaw','icecarapace','brambletoad'}
    mages={'coralSage','voidseer','starmage','emberMedic','tideNurse','runeOracle','aetherMaestro','voltConductor','currentCaller','dawnStandard','groveHerald'}
    if key in cats:
        if key in {'rootfox','mosskit','mistotter','veilhound'}:
            poly([(22,24),(28,22),(28,16),(25,13),(30,14),(30,24),(25,27),(21,27)],p[2],p[0]);rect((28,15,30,18),p[4])
        elif key=='cinderCub':flame(26,18)
        elif key in {'sparkit','teslalynx'}:poly([(24,25),(29,21),(26,18),(29,14),(31,15),(29,19),(31,22),(25,27)],p[4],p[0])
        else:poly([(23,25),(28,23),(29,18),(30,21),(28,27),(21,27)],p[2],p[0])
        feet();body(9,16,14,12)
        if key=='sunlion':ell((4,5,27,24),p[1]);poly([(7,5),(13,2),(19,3),(25,8),(27,15),(23,22),(6,21),(3,12)],p[3],p[0])
        ears();ell((6,9,25,23),p[2]);ell((7,8,24,20),p[3]);ell((9,9,21,13),p[4]);ell((12,17,20,21),p[4]);eyes(10,14,9,key in {'shadeclaw','veilhound'})
        rect((15,18,17,19),p[0]);line([(16,20),(14,21)],p[1]);
        if key=='mosskit':leaf(16,7)
        if key=='rootfox':poly([(7,12),(4,2),(13,7)],p[3],p[0]);poly([(20,7),(27,2),(24,13)],p[3],p[0])
        if key=='teslalynx':poly([(9,13),(13,16),(10,16),(13,20)],p[1]);poly([(23,13),(19,16),(22,16),(19,20)],p[1])
        if key=='lumenkit':gem(16,10);line([(11,4),(20,4)],GOLD)
        if key=='mistotter':rect((8,10,11,13),p[4]);line([(6,19),(3,18)],WHITE);line([(23,19),(26,18)],WHITE)
        if key=='shadeclaw':line([(7,26),(5,29)],WHITE);line([(10,26),(8,29)],WHITE)
    elif key in birds:
        if key=='prismtail':
            for x,y in [(5,10),(8,6),(14,3),(20,5),(26,10)]:
                ell((x-4,y-3,x+4,y+10),p[2],p[0]);gem(x,y+2,'#78bda4')
        wing(12,17,-1);wing(20,17,1);feet();body(10,10,13,17)
        ell((10,7,23,19),p[3]);ell((12,9,22,19),p[4]);eyes(12,12,7);poly([(16,16),(20,16),(17,20)],'#dd9952',p[0]);
        if key=='blizzardOwl':poly([(10,10),(9,4),(16,9)],p[2]);poly([(18,9),(24,4),(23,12)],p[2])
        if key=='bloombeak':
            for x,y in [(12,5),(16,3),(20,5),(16,8)]:ell((x-2,y-2,x+2,y+2),'#e4a5b1',p[0])
            rect((15,4,17,6),GOLD)
        if key in {'haloDove','solara'}:ell((10,2,23,6),GOLD);ell((12,3,21,5),p[0])
        if key=='ashwing':flame(17,6)
        if key=='haloDove':cross(24,25)
    elif key in tanks:
        feet();body(5,12,23,15);rect((5,15,9,24),p[2]);rect((24,15,28,24),p[1]);ell((9,6,24,22),p[3]);ell((10,7,22,13),p[4]);eyes(12,15,7,True)
        if key=='runebear':ell((7,5,13,11),p[2],p[0]);ell((21,5,27,11),p[2],p[0]);gem(17,24)
        if key=='thornling':
            for x,y in [(6,12),(11,7),(18,5),(24,11)]:leaf(x,y)
            rect((12,22,13,25),p[1]);rect((21,20,22,24),p[1])
        if key=='magmole':
            poly([(8,15),(11,3),(22,4),(25,16)],p[1],p[0]);poly([(11,5),(16,2),(21,4),(22,8),(17,7),(14,9)],'#f5a451');eyes(12,16,8,True);flame(17,7)
            for x in [5,8,24,27]:line([(x,22),(x-1,26)],WHITE)
        if key=='frosthorn':
            poly([(9,13),(5,7),(6,3),(10,8),(13,10)],p[4],p[0]);poly([(22,10),(25,2),(28,5),(26,12)],p[4],p[0]);poly([(15,14),(16,6),(19,15)],p[5],p[0])
        if key=='coalback':
            for x in [7,12,19,24]:poly([(x,16),(x+1,7),(x+4,10),(x+4,17)],p[1],p[0]);line([(8,16),(12,19),(10,23)],p[4]);line([(24,18),(20,20),(22,24)],p[4]);eyes(11,19,8)
    elif key in shells:
        if key in {'tideclaw','icecarapace'}:
            for x,s in [(6,-1),(26,1)]:
                line([(x,19),(x+s*4,23),(x+s*3,27)],p[2],2);ell((x-4,11,x+3,19),p[3],p[0]);poly([(x-4,11),(x-3,6),(x,11),(x+2,7),(x+3,15)],p[4],p[0])
        feet();body(6,11,21,16)
        if key!='brambletoad':
            ell((9,8,24,24),p[2],p[0]);poly([(12,10),(21,10),(25,17),(21,23),(13,23),(8,17)],p[3],p[0]);line([(12,11),(15,16),(21,13)],p[4]);line([(15,16),(13,22)],p[1]);line([(15,16),(22,20)],p[1]);ell((10,19,23,27),p[3]);eyes(12,21,7)
        else:
            ell((5,9,13,18),p[3],p[0]);ell((20,9,28,18),p[3],p[0]);eyes(8,12,14);line([(8,22),(23,22)],p[0]);
            for x,y in [(10,19),(18,17),(23,20),(16,11)]:ell((x,y,x+2,y+2),p[4])
            leaf(17,8)
        if key=='tideclaw':
            for x in [4,27]:
                ell((x-3,7,x+3,17),'#c6886d',p[0]);poly([(x-3,8),(x-2,3),(x,8),(x+2,3),(x+3,12)],'#f1b190',p[0])
        if key=='icecarapace':
            for x in [11,16,21]:poly([(x-2,16),(x,3),(x+3,14)],p[4],p[0])
        if key=='shellsprout':leaf(17,9);leaf(21,7)
    elif key in mages:
        robe=p[3]; poly([(11,12),(21,12),(25,28),(6,28)],p[1],p[0]);poly([(13,13),(19,13),(22,26),(9,26)],robe);line([(13,18),(12,25)],p[4]);line([(19,17),(21,26)],p[2]);rect((8,28,12,29),p[0]);rect((20,28,23,29),p[0]);staff(27,10)
        ell((9,7,23,20),p[3],p[0]);ell((11,11,21,19),p[0]);eyes(12,14,6)
        if key in {'starmage','voidseer','runeOracle','aetherMaestro'}:
            poly([(5,12),(11,9),(15,1),(22,4),(22,8),(26,12)],p[2],p[0]);line([(12,8),(15,4),(20,5)],p[4]);gem(18,9)
        elif key in {'emberMedic','tideNurse'}:
            rect((9,7,22,11),p[5]);rect((13,5,18,11),p[5]);cross(15,8);ell((10,12,21,19),'#b98772');eyes(12,14,6)
        elif key=='coralSage':
            for pts in [[(10,12),(7,5),(7,2)],[(16,9),(16,2),(20,4)],[(21,11),(24,4),(26,5)]]:line(pts,'#e794a2',2)
        elif key=='voltConductor':poly([(8,11),(12,2),(20,2),(24,11)],p[2],p[0]);rect((10,8,22,10),p[4]);gem(16,5)
        elif key=='groveHerald':leaf(10,9);leaf(18,6);leaf(23,10)
        elif key=='dawnStandard':poly([(28,4),(20,4),(21,15),(27,13)],p[4],p[0]);gem(24,8,p[2])
        elif key=='currentCaller':poly([(10,8),(12,3),(18,8),(23,4),(23,11)],p[4],p[0])
        if unit['role']=='Healer':cross(7,22)
        elif unit['role']=='Buffer':gem(7,22,GOLD)
    elif key in {'bloomDoe','frostFawn','pulseHare'}:
        feet();body(9,17,14,11);ell((7,10,24,22),p[3],p[0]);ell((9,12,22,21),p[4]);eyes(11,14,7);rect((15,19,17,20),p[1]);staff(27,9)
        if key=='pulseHare':
            for x in [9,19]:poly([(x,12),(x-2,3),(x+1,1),(x+4,4),(x+3,12)],p[3],p[0]);rect((x,4,x+1,9),p[1])
        else:
            for x,s in [(10,-1),(21,1)]:line([(x,11),(x+s*2,7),(x+s*2,2)],p[4],2);line([(x+s*2,6),(x+s*6,3)],p[4],2)
        cross(26,6)
        if key=='bloomDoe':leaf(17,8)
    elif key in {'voltDrake','emberWyrm','aetherion'}:
        wing(10,15,-1);wing(22,15,1);feet();poly([(21,26),(28,26),(31,21),(28,21),(26,23),(21,23)],p[2],p[0]);body(9,13,14,14);poly([(10,16),(7,11),(9,4),(15,8),(22,4),(25,11),(22,19)],p[3],p[0]);ell((11,14,24,22),p[3]);eyes(11,11,8,True);rect((16,19,22,20),p[0]);rect((18,19,18,21),WHITE);gem(17,23)
        if key=='emberWyrm':flame(28,21)
        if key=='aetherion':gem(16,6);poly([(4,14),(1,11),(3,6),(7,12)],p[4],p[0]);poly([(25,12),(29,5),(31,11),(29,16)],p[4],p[0])
    elif key in {'duskmoth','glimmerbug','glyphmantis'}:
        wing(12,15,-1);wing(20,15,1);body(12,12,8,14);ell((11,6,21,17),p[3]);eyes(12,10,5);line([(13,7),(10,2)],p[4]);line([(19,7),(22,2)],p[4]);
        if key=='glyphmantis':
            poly([(10,17),(4,15),(2,24),(7,20),(11,23)],p[4],p[0]);poly([(21,18),(27,14),(30,22),(25,20),(22,25)],p[4],p[0]);gem(16,21)
        elif key=='duskmoth':gem(5,16,p[4]);gem(27,16,p[4])
        else:ell((13,19,19,26),GOLD);line([(3,4),(3,8)],WHITE);line([(1,6),(5,6)],WHITE)
    elif key in {'ripplefin','zapfin','arcwhale'}:
        poly([(23,14),(30,8),(29,21),(24,21)],p[2],p[0]);body(3,10,23,16);poly([(8,11),(11,5),(17,10)],p[3],p[0]);poly([(15,23),(20,27),(22,21)],p[2],p[0]);ell((4,12,12,22),p[4]);rect((7,15,9,18),p[0]);rect((7,15,7,15),WHITE);line([(5,21),(10,22)],p[1]);
        if key=='arcwhale':line([(15,9),(15,3),(12,1)],p[4],2);line([(16,5),(20,2)],p[4],2)
        if key=='zapfin':poly([(16,12),(20,12),(17,16),(21,16),(15,22),(17,17),(14,17)],p[4])
    elif key in {'runelet','glacielle','snowpuff'}:
        if key=='runelet':
            for x,y in [(5,12),(25,9),(27,24),(6,25)]:gem(x,y)
            poly([(15,3),(24,11),(22,24),(14,29),(7,22),(7,11)],p[2],p[0]);poly([(15,5),(21,12),(15,19),(9,12)],p[4]);line([(15,19),(14,27)],p[3]);eyes(10,16,7)
        elif key=='glacielle':
            poly([(7,7),(23,4),(27,21),(21,28),(4,25),(3,12)],p[2],p[0]);poly([(7,7),(23,4),(20,12),(3,12)],p[4]);poly([(20,12),(23,4),(27,21),(21,28)],p[3]);eyes(7,16,7);line([(6,13),(5,23)],p[5]);gem(18,6)
        else:
            ell((5,13,27,28),p[3],p[0]);ell((8,5,24,21),p[4],p[0]);ell((9,7,22,17),p[5]);eyes(11,12,7);poly([(14,16),(20,17),(14,18)],'#dd9e69');line([(4,18),(1,14)],p[1],2);line([(27,19),(30,13)],p[1],2);rect((9,20,24,23),p[2])
    elif key=='gloomimp':
        wing(10,18,-1);wing(22,18,1);feet();body(10,13,13,15);ell((8,7,24,21),p[3]);poly([(9,10),(8,2),(15,8)],p[2],p[0]);poly([(19,8),(25,2),(23,13)],p[2],p[0]);eyes(10,13,9,True);line([(12,20),(21,20)],p[0]);rect((14,20,14,22),WHITE)
    elif key=='duskLeech':
        poly([(6,23),(3,18),(7,11),(15,7),(24,11),(28,18),(25,25),(12,28)],p[2],p[0]);ell((9,9,24,23),p[3]);ell((12,10,22,17),p[4]);eyes(13,14,5);line([(10,24),(22,24)],p[1],2);staff(28,9);cross(27,6)
    elif key in {'warflare','rimeBell','nightDrummer'}:
        feet();body(9,14,14,13);ell((8,7,23,20),p[3],p[0]);eyes(10,12,8)
        if key=='warflare':staff(26,5);poly([(26,3),(16,3),(18,11),(24,9)],p[2],p[0]);flame(20,6);rect((8,19,22,22),GOLD)
        elif key=='rimeBell':poly([(10,19),(21,19),(23,25),(8,25)],p[4],p[0]);ell((14,24,18,28),GOLD);poly([(7,9),(11,1),(20,1),(24,9)],p[2],p[0]);rect((12,4,19,6),p[4])
        else:ell((6,20,25,29),p[1],p[0]);rect((7,20,24,25),'#ad815f');ell((6,18,25,23),GOLD,p[0]);line([(4,13),(10,21)],WHITE,2);line([(25,12),(19,20)],WHITE,2)
    else:
        raise ValueError('Missing sprite '+key)
    # One-pixel silhouette outline; no antialiasing.
    a=im.getchannel('A');expanded=a.filter(ImageFilter.MaxFilter(3));outline=Image.new('RGBA',im.size,p[0]);outline.putalpha(expanded);outline.alpha_composite(im)
    if write:outline.save(OUT/'units'/f'{key}.png',optimize=True)
    return outline

sprites={k:sprite(k,u) for k,u in DATA['units'].items()}
# Theme-specific 32px floors, seams, small masonry imperfections; all randomness is build-time.
THEMES={
'emberFoundry':['#443e42','#514744','#716051','#948064','#e2a76c'],
'verdantChasm':['#435d45','#547249','#75905b','#9fad74','#c5c387'],
'frozenPass':['#5b788e','#6e98ad','#94bdc9','#c1dddd','#e4f5e9'],
'stormCoast':['#536c70','#607e7c','#849b8b','#b2b6a0','#dacda3'],
'moonlitRuins':['#363c59','#454f6d','#65728c','#9299ae','#b9bfd1'],
'skyBastion':['#687a8d','#89979f','#b2bcb5','#d5d6bf','#f3e6b8']}

def tile(key,p,variant=0):
    rr=random.Random(key+str(variant));im=Image.new('RGB',(32,32),p[1]);d=ImageDraw.Draw(im)
    d.rectangle((0,0,31,31),outline=p[0]);d.line([(1,30),(1,1),(30,1)],fill=p[3]);d.line([(31,1),(31,31),(1,31)],fill=p[0],width=2)
    d.line([(3,28),(28,28),(28,4)],fill=p[2]);d.line([(2,2),(29,2)],fill=p[2]);
    for _ in range(25):
        x,y=rr.randint(3,27),rr.randint(3,27);d.rectangle((x,y,x+rr.randint(0,2),y),fill=rr.choice(p[:3]))
    d.line([(19,1),(19,5),(17,6),(18,10)],fill=p[0]);d.point((20,5),fill=p[3])
    if 'verdant' in key:
        for x,y in [(3,25),(25,4),(26,26)]:d.line([(x,y+3),(x,y),(x+1,y+2),(x+3,y)],fill='#9aba62');d.point((x+3,y-1),fill='#ccca89')
    im.save(OUT/'tiles'/f'{key}-{variant}.png',optimize=True);return im
for k,p in THEMES.items():
    for v in range(3):tile(k,p,v)

def hazard(k):
    rr=random.Random(k);im=Image.new('RGB',(32,32),'#344656');d=ImageDraw.Draw(im)
    if k=='lava':
        d.rectangle((0,0,31,31),fill='#702f32');
        for pts in [[(0,6),(10,8),(14,3),(23,6),(31,2)],[(0,25),(7,23),(10,27),(18,22),(31,25)],[(18,0),(15,11),(23,17),(18,22),(22,31)]]:
            d.line(pts,fill='#d76637',width=5);d.line(pts,fill='#ffc35b',width=2)
        for x,y in [(6,10),(22,8),(9,19),(27,29)]:d.rectangle((x,y,x+3,y+2),fill='#3d3339');d.point((x,y),fill='#946357')
    elif k in {'current','ice'}:
        base='#3c849f' if k=='current' else '#7fafc4';d.rectangle((0,0,31,31),fill=base)
        for y in [3,12,22]:
            d.line([(0,y),(6,y),(9,y+2),(18,y+2),(20,y),(31,y)],fill='#8fd2dc',width=2);d.line([(2,y+4),(7,y+4),(10,y+5)],fill='#d8ecdf')
        if k=='ice':
            for pts in [[(4,0),(8,10),(6,19),(10,31)],[(8,10),(19,9),(27,16),(32,14)],[(6,19),(21,25),(32,24)]]:d.line(pts,fill='#dbf2eb')
    elif k=='brush':
        d.rectangle((0,0,31,31),fill='#304d40')
        for y in [7,16,26]:
            for x in range(-2,34,8):
                d.polygon([(x,y+5),(x-1,y-4),(x+2,y),(x+5,y-7),(x+5,y+2),(x+8,y-3),(x+7,y+6)],fill=rr.choice(['#527c48','#679a51','#84b45c']),outline='#293d35');d.line([(x+3,y+3),(x+4,y-2)],fill='#bad179')
    elif k=='pillar':
        d.rectangle((0,0,31,31),fill='#3b5148');d.ellipse((2,23,30,31),fill='#263934');d.rectangle((7,8,24,26),fill='#829583',outline=INK);d.rectangle((9,8,12,25),fill='#bac1a0');d.rectangle((20,8,23,26),fill='#536d67');d.rectangle((5,4,26,9),fill='#aeb996',outline=INK);d.line([(7,5),(24,5)],fill='#e1d4a6');d.rectangle((5,25,27,28),fill='#667e6b',outline=INK);d.line([(14,10),(14,14),(17,17),(15,21)],fill='#486257')
    elif k=='void':
        d.rectangle((0,0,31,31),fill='#192e44');d.rectangle((2,2,29,29),outline='#5e7786');d.line([(3,4),(28,4)],fill='#93a7a9');d.rectangle((5,5,27,26),fill='#0f2033');d.line([(4,26),(4,5),(26,5)],fill='#324559')
    elif k in {'speed','ward','mana'}:
        color={'speed':'#a3c86e','ward':'#dfb767','mana':'#8ccfe1'}[k];im=Image.open(OUT/'tiles/verdantChasm-0.png').convert('RGB');d=ImageDraw.Draw(im)
        d.rectangle((2,2,29,29),outline=color,width=2);d.rectangle((5,5,26,26),outline='#304944');d.polygon([(16,6),(26,16),(16,26),(6,16)],fill='#38575a',outline=color)
        if k=='speed':d.polygon([(13,8),(21,8),(17,14),(22,14),(11,25),(14,18),(10,18)],fill=color)
        elif k=='ward':d.polygon([(10,10),(22,10),(21,19),(16,23),(11,19)],fill=color);d.line([(16,11),(16,20)],fill='#fff0b2')
        else:d.polygon([(16,8),(21,16),(16,23),(11,16)],fill=color);d.line([(16,11),(14,16)],fill='#eafff8')
    im.save(OUT/'tiles'/f'{k}.png',optimize=True)
for k in ['lava','current','ice','brush','pillar','void','speed','ward','mana']:hazard(k)

# Small 20x20 inventory/type/role/command icons, drawn as real transparent raster art.
def icon(kind,base='#90b9c3'):
    im=Image.new('RGBA',(20,20));d=ImageDraw.Draw(im)
    def poly(p,c,ol=INK):d.polygon(p,fill=c,outline=ol)
    def rect(b,c):d.rectangle(b,fill=c)
    def line(p,c,w=1):d.line(p,fill=c,width=w)
    def gem(c):poly([(10,2),(17,9),(11,18),(3,11)],c);poly([(10,4),(14,9),(10,12),(5,10)],'#e4f4e3')
    if kind in {'fire','meteor'}:
        poly([(4,15),(3,10),(7,5),(8,8),(12,1),(14,9),(17,12),(15,18),(7,18)],'#e96a38');poly([(7,15),(9,9),(12,12),(12,16)],'#ffe292')
    elif kind in {'water','mana','void','arcane','prism'}:gem(base)
    elif kind in {'ice','freeze'}:
        for pts in [[(10,2),(10,18)],[(3,5),(17,15)],[(3,15),(17,5)]]:line(pts,'#94dbe8',2)
        for x,y in [(10,5),(6,8),(14,8),(6,13),(14,13)]:rect((x,y,x+1,y+1),'#fff6cf')
    elif kind in {'nature','feather','seed'}:
        poly([(4,16),(3,10),(7,4),(17,2),(16,11),(10,17)],base);line([(3,18),(14,6)],WHITE);line([(7,13),(7,9)],WHITE);line([(10,10),(14,10)],INK)
    elif kind in {'electric','speed'}:poly([(9,1),(17,1),(12,8),(16,8),(5,19),(8,11),(4,11)],'#f9d46f')
    elif kind=='shadow':
        d.ellipse((2,2,17,17),fill=base,outline=INK);d.ellipse((9,0,20,13),fill='#162e34');rect((2,4,3,5),WHITE)
    elif kind in {'light','sun'}:
        for a in range(8):
            x,y=10+int(math.cos(a*math.pi/4)*8),10+int(math.sin(a*math.pi/4)*8);line([(10,10),(x,y)],GOLD)
        d.ellipse((5,5,15,15),fill=GOLD,outline=INK);rect((7,7,9,9),WHITE)
    elif kind in {'shield','plate','vanguard'}:
        poly([(3,3),(10,1),(17,3),(16,13),(10,18),(4,13)],base);poly([(5,5),(10,3),(15,5),(14,12),(10,15),(6,12)],'#537786');line([(10,4),(10,14)],GOLD)
    elif kind in {'sword','striker','assassin'}:
        poly([(4,14),(13,2),(17,1),(17,5),(7,16)],base);line([(7,13),(14,5)],WHITE);line([(3,12),(9,18)],GOLD,2);line([(5,16),(2,19)],'#895344',2)
    elif kind in {'healer','heart'}:
        if kind=='healer':rect((7,2,12,17),base);rect((2,7,17,12),base);rect((8,4,10,15),WHITE)
        else:poly([(2,5),(6,2),(10,5),(14,2),(18,5),(18,10),(10,18),(2,10)],base);rect((4,5,7,7),WHITE)
    elif kind in {'buffer','flag'}:
        rect((4,2,5,18),GOLD);poly([(6,3),(17,3),(14,7),(17,11),(6,11)],base);rect((8,5,11,7),WHITE)
    elif kind in {'ranger','scope','focus'}:
        d.ellipse((3,3,17,17),outline=base,width=2);d.ellipse((7,7,13,13),outline=GOLD);line([(10,0),(10,5)],WHITE);line([(10,15),(10,19)],WHITE);line([(0,10),(5,10)],WHITE);line([(15,10),(19,10)],WHITE)
    elif kind in {'scroll','mystic'}:
        rect((4,4,14,16),'#dfc489');d.ellipse((2,2,8,7),fill=GOLD,outline=INK);rect((5,4,16,14),'#dfc489');d.ellipse((12,12,18,17),fill=GOLD,outline=INK);line([(7,7),(13,7)],'#88664c');line([(7,10),(11,10)],'#88664c')
    elif kind=='bell':
        poly([(4,13),(6,10),(6,5),(9,2),(13,3),(15,6),(15,11),(18,14),(3,14)],GOLD);d.ellipse((9,14,12,18),fill=GOLD,outline=INK);line([(8,5),(8,10)],WHITE)
    elif kind=='crown':poly([(2,4),(6,8),(10,2),(14,8),(18,4),(16,16),(4,16)],GOLD);rect((5,13,15,14),'#b07954');rect((9,9,11,11),base)
    elif kind=='hourglass':
        rect((4,2,16,3),GOLD);rect((4,17,16,18),GOLD);poly([(6,4),(14,4),(13,8),(10,10),(14,14),(14,16),(6,16),(6,14),(10,10),(7,8)],base);line([(8,5),(9,7)],WHITE)
    elif kind=='idol':d.rounded_rectangle((4,2,16,17),radius=4,fill=base,outline=INK);rect((2,16,18,18),'#42566b');rect((9,6,11,13),GOLD);rect((7,8,13,9),GOLD)
    elif kind=='fang':poly([(4,3),(10,2),(16,6),(13,13),(7,18),(9,10),(5,9)],'#eddbaf');line([(11,5),(13,7),(9,14)],'#b19984')
    elif kind=='shell':
        d.ellipse((2,3,18,16),fill=base,outline=INK);line([(7,15),(6,8),(10,5),(15,8),(14,12),(10,13),(9,9),(12,9)],WHITE)
    elif kind=='battery':
        rect((7,1,12,3),GOLD);rect((4,3,16,18),INK);rect((5,4,15,17),base);rect((8,6,12,14),WHITE);rect((6,9,14,11),WHITE)
    elif kind=='coin':
        d.ellipse((3,2,17,18),fill='#bb7f47',outline=INK);d.ellipse((4,2,15,17),fill=GOLD,outline=INK);line([(9,5),(9,14)],WHITE)
    elif kind=='chest':
        rect((2,7,18,17),'#7a5244');d.rounded_rectangle((2,3,18,12),radius=3,fill='#a8794d',outline=INK);rect((4,4,6,17),GOLD);rect((14,4,16,17),GOLD);rect((2,10,18,11),INK);rect((9,10,11,14),GOLD)
    elif kind=='skull':
        d.ellipse((3,1,17,15),fill='#d9dfc7',outline=INK);rect((6,12,14,18),'#d9dfc7');rect((6,6,8,9),INK);rect((12,6,14,9),INK);rect((10,11,11,13),INK);line([(8,15),(8,18)],INK);line([(12,15),(12,18)],INK)
    else:gem(base)
    a=im.getchannel('A');o=Image.new('RGBA',im.size,INK);o.putalpha(a.filter(ImageFilter.MaxFilter(3)));o.alpha_composite(im);return o
icons={}
def saveicon(k,kind,c='#a4d5d7'):
    f=OUT/'icons'/f'{k}.png';icon(kind,c).save(f,optimize=True);icons[k]=f'assets/pixel/icons/{k}.png'
for el in PAL:saveicon(el,el.lower(),PAL[el][3])
for ro in ['Vanguard','Ranger','Mystic','Striker','Assassin','Healer','Buffer']:saveicon(ro,ro.lower(),'#a9cda9')
ITEMS={
'swiftFeather':('feather','#bedfd5'),'vitalSeed':('seed','#8ab968'),'arcCrystal':('arcane','#989de1'),'ironPlate':('plate','#8cabb4'),'razorFang':('fang',WHITE),'echoShell':('shell','#b799c5'),'titanHeart':('heart','#e77670'),'scholarScroll':('scroll',GOLD),'manaBattery':('battery','#72c5b5'),'guardianBell':('bell',GOLD),'hunterScope':('scope','#d5ad6a'),'drainRune':('heart','#a75784'),'nullPrism':('prism','#66b9e5'),'stormCoil':('shell','#81aecb'),'frostSigil':('freeze','#b7eef2'),'emberCharm':('fire','#e69a51'),'phoenixAsh':('feather','#f09658'),'voidCrown':('crown','#a078c9'),'bloodEngine':('heart','#b95566'),'chaosLens':('focus','#b781c1'),'graveIdol':('idol','#777ea4'),'forbiddenHourglass':('hourglass','#9bcae2')}
for k,(kind,c) in ITEMS.items():saveicon(k,kind,c)
for k,kind in {'freeze':'freeze','aoe':'meteor','shield':'shield','focus':'focus','meteor':'meteor','tempest':'electric','void':'void','coin':'coin','heart':'heart','chest':'chest','skull':'skull','flag':'flag'}.items():saveicon(k,kind)
# Landscape: 480x270 tile-based plateau, distant mountains, waterfalls and forest canopy.
def landscape():
    im=Image.new('RGB',(480,270),'#6b9ea5');d=ImageDraw.Draw(im);rng=random.Random(193)
    for box,c in [((0,0,479,32),'#486987'),((0,33,479,60),'#719ca2'),((0,61,479,89),'#99bca8')]:d.rectangle(box,fill=c)
    for x,y,w in [(30,28,72),(175,15,54),(297,31,82),(392,12,65)]:
        d.rectangle((x,y,x+w,y+6),fill='#c5dac1');d.rectangle((x+12,y-5,x+w-11,y+4),fill='#c5dac1');d.rectangle((x+23,y-10,x+w-22,y+3),fill='#c5dac1')
    d.polygon([(0,115),(0,80),(35,48),(66,89),(102,48),(155,91),(193,45),(233,88),(279,53),(309,93),(355,53),(387,82),(430,42),(480,81),(480,140)],fill='#658a89')
    d.polygon([(0,147),(0,115),(42,81),(65,112),(97,80),(143,110),(185,81),(225,113),(270,86),(313,117),(357,80),(399,120),(443,85),(479,112),(479,160)],fill='#426f71')
    d.rectangle((0,140,479,269),fill='#305663')
    for i in range(90):
        x,y=rng.randrange(480),rng.randrange(140,270);d.line([(x,y),(x+rng.randrange(4,15),y)],fill=rng.choice(['#447681','#56919a','#659e9f']))
    # Castle silhouettes on distant ledge; not a copy of any existing layout.
    d.rectangle((345,96,417,113),fill='#9aab8c')
    for x,y in [(350,66),(388,50),(407,73)]:
        d.rectangle((x,y,x+10,106),fill='#a6b18b');d.polygon([(x-2,y),(x+5,y-14),(x+12,y)],fill='#4c6984');d.rectangle((x+4,y+8,x+6,y+15),fill='#496673')
    # Stone plateau with cut cliffs.
    d.polygon([(70,129),(108,102),(346,102),(412,135),(396,219),(335,246),(139,246),(66,217)],fill='#40584e')
    d.polygon([(68,124),(108,97),(346,97),(413,130),(395,199),(337,222),(138,222),(63,194)],fill='#7e9670',outline='#263b39')
    for x in range(77,390,13):
        y=209+int(12*math.sin(x/58));d.line([(x,188),(x,y+21)],fill=rng.choice(['#7a8867','#536d5c','#a1a57c']),width=rng.choice([2,3,5]))
    d.polygon([(68,123),(108,97),(346,97),(412,130),(394,192),(337,215),(138,215),(63,187)],fill='#648654',outline='#aec27b')
    # Scene's arena has an eight by six grid, decorative only.
    floor=Image.open(OUT/'tiles/verdantChasm-0.png').resize((22,18),Image.Resampling.NEAREST)
    for row in range(6):
        for col in range(8):im.paste(floor,(151+col*22,103+row*15))
    d=ImageDraw.Draw(im)
    for x in [143,329]:
        for y in [106,144,186]:
            pillar=Image.open(OUT/'tiles/pillar.png').resize((20,25),Image.Resampling.NEAREST);im.paste(pillar,(x-11,y-17))
    d=ImageDraw.Draw(im)
    # Waterfalls with stepped foam.
    for x,y in [(96,169),(366,168)]:
        d.polygon([(x,y),(x+9,y),(x+7,231),(x+15,240),(x-5,240),(x+2,231)],fill='#83c4c3');d.line([(x+5,y),(x+4,231)],fill='#d3ebd0',width=2);d.rectangle((x-6,239,x+15,242),fill='#bedcca')
    def tree(x,y,s=1):
        d.rectangle((x-2,y-3,x+3,y+12),fill='#644e44')
        for dx,dy,rad in [(0,-9,13),(-8,-2,11),(8,1,10),(0,3,12)]:
            d.ellipse((x+dx-rad,y+dy-rad,x+dx+rad,y+dy+rad),fill='#294c3c',outline='#1e3832');d.ellipse((x+dx-rad+2,y+dy-rad+1,x+dx+rad-3,y+dy+rad-5),fill='#47794b');d.arc((x+dx-rad+3,y+dy-rad+2,x+dx+rad-3,y+dy+rad-5),180,315,fill='#7bab5b',width=2)
    for x,y in [(61,140),(83,124),(105,107),(130,101),(345,107),(386,126),(408,158),(89,193),(119,203),(373,203),(60,197),(415,189),(39,171),(449,174)]:tree(x,y)
    for _ in range(55):
        x,y=rng.randrange(70,404),rng.randrange(105,209)
        if 140<x<337:continue
        d.point((x,y),fill='#c3ca7c');d.point((x+1,y-1),fill='#abc771')
    # Familiar roster, original creatures.
    for k,x,y in [('cinderCub',173,141),('magmole',199,125),('ashwing',226,153),('emberMedic',255,128),('emberWyrm',282,166),('ripplefin',305,132)]:
        s=sprites[k].resize((28,28),Image.Resampling.NEAREST);im.paste(s,(x-14,y-14),s)
    im.save(OUT/'ui/arena-landscape.png',optimize=True)
landscape()
# Decorative side strips sit outside the playable 8x6 board. They have no collision.
for theme,colors in THEMES.items():
    edge=Image.new('RGBA',(40,96));ed=ImageDraw.Draw(edge);rr=random.Random(theme)
    if theme=='emberFoundry':
        ed.polygon([(4,96),(7,0),(13,0),(12,35),(18,49),(12,66),(17,96)],fill='#ab5638');ed.line([(10,0),(9,35),(15,51),(9,69),(13,96)],fill='#ec9c4e',width=2)
        for x,y in [(24,13),(18,43),(27,75)]:
            ed.polygon([(x-9,y+6),(x-8,y-5),(x,y-10),(x+8,y-5),(x+10,y+5),(x+4,y+9)],fill='#514247',outline='#243538');ed.line([(x-6,y-3),(x,y-7),(x+5,y-3)],fill='#977367')
    elif theme=='skyBastion':
        for y in [5,53]:
            ed.rectangle((13,y+7,27,y+32),fill='#8eaaa5',outline=INK);ed.rectangle((15,y+8,17,y+32),fill='#dae1ba');ed.rectangle((10,y+4,30,y+9),fill='#c6cfa5',outline=INK);ed.rectangle((10,y+32,30,y+37),fill='#91aaa1',outline=INK)
    else:
        canopy={'verdantChasm':('#263f35','#456b40','#78a854'),'moonlitRuins':('#242e43','#414c67','#6c799a'),'frozenPass':('#4a6874','#8eafb3','#d0e7d8'),'stormCoast':('#214541','#477564','#8aac6f')}[theme]
        for x,y in [(19,17),(20,58)]:
            ed.rectangle((x-2,y+10,x+3,y+26),fill='#655044')
            for dx,dy,rad in [(0,-5,12),(-7,2,10),(7,5,10),(0,9,11)]:
                ed.ellipse((x+dx-rad,y+dy-rad,x+dx+rad,y+dy+rad),fill=canopy[0],outline=INK);ed.ellipse((x+dx-rad+2,y+dy-rad+1,x+dx+rad-2,y+dy+rad-4),fill=canopy[1]);ed.arc((x+dx-rad+3,y+dy-rad+2,x+dx+rad-3,y+dy+rad-4),185,310,fill=canopy[2],width=2)
        for x,y in [(4,42),(30,90),(8,87)]:ed.line([(x,y),(x,y-3),(x+2,y-1),(x+4,y-4)],fill=canopy[2])
    edge.save(OUT/'ui'/f'edge-{theme}.png',optimize=True)
# An authored 5x7 bitmap title; no distributed font assets.
GLYPHS={
'A':['01110','11011','11011','11111','11011','11011','11011'],'B':['11110','11011','11011','11110','11011','11011','11110'],
'E':['11111','11000','11000','11110','11000','11000','11111'],'H':['11011','11011','11011','11111','11011','11011','11011'],
'O':['01110','11011','11011','11011','11011','11011','01110'],'R':['11110','11011','11011','11110','11100','11010','11011'],
'T':['11111','00110','00110','00110','00110','00110','00110'],'D':['11110','11011','11011','11011','11011','11011','11110']}
logo=Image.new('RGBA',(274,40));ld=ImageDraw.Draw(logo)
# Each letter uses true integer pixel blocks and a stepped depth shadow.
for i,ch in enumerate('AETHERBOARD'):
    x=7+i*24
    for yy,row in enumerate(GLYPHS[ch]):
        for xx,b in enumerate(row):
            if b=='1':ld.rectangle((x+xx*4+2,5+yy*4+4,x+xx*4+5,5+yy*4+7),fill='#2b2c31')
    for yy,row in enumerate(GLYPHS[ch]):
        for xx,b in enumerate(row):
            if b=='1':ld.rectangle((x+xx*4,5+yy*4,x+xx*4+3,5+yy*4+3),fill=['#fff0b3','#f4dd90','#e6c271','#ddb15e','#c59951','#b08047','#987047'][yy])
logo.save(OUT/'ui/logo.png',optimize=True)
# Pixel frame strip / decoration.
crest=Image.new('RGBA',(32,32));cd=ImageDraw.Draw(crest)
cd.polygon([(16,1),(30,9),(27,24),(16,31),(5,24),(2,9)],fill='#254d4d',outline=GOLD)
cd.polygon([(16,4),(26,10),(24,22),(16,27),(8,22),(6,10)],outline='#709776')
cd.polygon([(16,6),(23,15),(16,25),(9,15)],fill='#8ecbc5',outline=INK);cd.polygon([(16,8),(20,14),(16,17),(12,14)],fill='#e4f2d5')
crest.save(OUT/'ui/crest.png',optimize=True)
# Contact sheets for actual asset review.
font=ImageFont.load_default()
sheet=Image.new('RGB',(7*124,8*99),'#132e32');sd=ImageDraw.Draw(sheet)
for row,el in enumerate(PAL):
    units=[(k,u) for k,u in DATA['units'].items() if u['element']==el]
    for col,(k,u) in enumerate(units):
        x,y=col*124,row*99;sd.rectangle((x+2,y+2,x+121,y+96),outline=PAL[el][2]);a=sprites[k].resize((64,64),Image.Resampling.NEAREST);sheet.paste(a,(x+30,y+4),a);sd.text((x+5,y+71),u['name'],fill=WHITE,font=font);sd.text((x+5,y+84),f"{el} / {u['role']} / {u['cost']}g",fill='#98b8a4',font=font)
sheet.save(ROOT/'docs/v10/sprite-catalog.png')
manifest={'version':'1.0.1','edition':10,'units':{k:f'assets/pixel/units/{k}.png' for k in sprites},'icons':icons,'themes':list(THEMES),'sourceGrid':32}
(OUT/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
(ROOT/'public/pixel-art.js').write_text('''/* V10 presentation assets. No access to combat state, RNG, networking, or storage. */\n(function(root){\n  "use strict";\n  const art = '''+json.dumps(manifest,ensure_ascii=False)+''';
  root.AetherArt = Object.freeze(art);
  // A failed custom URL falls back to the bundled sprite, then to its old symbol.
  document.addEventListener('error', function(event) {
    const img=event.target;
    if (!img || img.tagName !== 'IMG' || !img.hasAttribute('data-art-fallback')) return;
    const builtin=art.units[img.dataset.spirit];
    if (builtin && !img.dataset.artRetried && img.getAttribute('src')!==builtin) {
      img.dataset.artRetried='1'; img.src=builtin; return;
    }
    const span=document.createElement('span');span.textContent=img.dataset.artFallback || '✦';span.setAttribute('aria-hidden','true');img.replaceWith(span);
  }, true);
})(globalThis);\n''')
print('Built',len(sprites),'sprites,',len(icons),'icons, 27 tiles, landscape, logo, crest.')
