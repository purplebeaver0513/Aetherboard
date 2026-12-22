/* Pixel-cell SVG animation, driven only by the battle clock. No simulation RNG or timers. */
(function(root) {
  'use strict';
  const palettes={Fire:['#ff713f','#ffd46a','#9c2d43'],Water:['#4abedc','#cef6ec','#25668b'],Nature:['#6ac768','#e8efa1','#277253'],Electric:['#f5d95d','#fcffe0','#748ef1'],Ice:['#8dd8f3','#efffff','#6584c9'],Shadow:['#b889da','#ead0fc','#493876'],Light:['#ffe49a','#fffce4','#c99852'],Arcane:['#a69af5','#dffbff','#635bb7']};
  const patterns=['bond-kindling','bond-grove','bond-overload','bond-frostguard','bond-echo','bond-echo-end','bond-dawn','bond-resonance','elemental-strike','opening-tide','crescent','eruption','lance','barrage','comet','double-slash','reaper','crossfire','chain','thunder','orbit','nova','cage','vines','drain','wave','bastion','shockwave','aegis','sanctuary','rain','life-link','bloom','soul-stream','pulse','war-banner','ward-ring','conduit','spiral','hex','sunburst','starfall','meteor','snow','beam','renewal','ultimate-inferno','ultimate-deluge','ultimate-worldtree','ultimate-tempest','ultimate-glacier','ultimate-eclipse','ultimate-dawn','ultimate-cosmos'];
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const loc=p=>({...p,x:Math.round((p.x+.5)*32),y:Math.round((p.y+.5)*32),team:p.team});
  function draw(event,now) {
    const t=clamp(Math.floor((now-event.start)/event.duration*20)/20,0,1);
    const phase=clamp(t/.45,0,1),impact=clamp((t-.2)/.8,0,1);
    const [color,light,dark]=event.pattern==='renewal'?palettes.Nature:(palettes[event.element]||palettes.Arcane);
    const source=loc(event.source),allTargets=(event.targets||[]).map(loc),out=[];
    const allies=allTargets.filter(p=>p.team===source.team),enemies=allTargets.filter(p=>p.team!==source.team);
    const supportPatterns=['bastion','aegis','ward-ring','sanctuary','rain','life-link','bloom','renewal','pulse','war-banner','conduit','spiral'];
    const isUltimate=event.pattern.startsWith('ultimate-');
    const targets=isUltimate?allTargets:enemies.length?(supportPatterns.includes(event.pattern)&&allies.length?allies:enemies):allTargets;
    const rect=(x,y,w,h,c=color,alpha=1)=>out.push(`<rect x="${Math.round(x)}" y="${Math.round(y)}" width="${Math.max(1,Math.round(w))}" height="${Math.max(1,Math.round(h))}" fill="${c}" opacity="${alpha}"/>`);
    const star=(p,r=7,c=light)=>{rect(p.x-1,p.y-r,3,r*2,c);rect(p.x-r,p.y-1,r*2,3,c);rect(p.x-3,p.y-3,6,6,c);};
    const ring=(p,r,c=color,n=12)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2;rect(p.x+Math.cos(a)*r-1,p.y+Math.sin(a)*r-1,3,3,c);}};
    const burst=(p,r=20,c=color)=>{ring(p,3+impact*r,c,10);for(let i=0;i<6;i++){const a=i*Math.PI/3+.3;rect(p.x+Math.cos(a)*(6+impact*r*1.3),p.y+Math.sin(a)*(6+impact*r*1.3),2,2,light);}};
    const trace=(a,b,c=color,width=2,progress=1,zig=0)=>{
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(b.x-a.x),Math.abs(b.y-a.y))/3));
      for(let i=0;i<=n*progress;i++){const f=i/n,z=zig?(i%4<2?zig:-zig):0;rect(a.x+(b.x-a.x)*f-width/2+z,a.y+(b.y-a.y)*f-width/2-z,width,width,c);}
    };
    const projectile=(a,b,c=color,offset=0)=>{const f=clamp(phase-offset,0,1),p={x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};trace({x:p.x-(b.x-a.x)*.1,y:p.y-(b.y-a.y)*.1},p,dark,3);star(p,4,c);if(f===1)burst(b,12,c);};
    const shield=(p,r=13)=>{out.push(`<path d="M${p.x-r} ${p.y-r}h${r*2}v${r*1.2}l-${r} ${r}l-${r} -${r}z" fill="${dark}" fill-opacity=".45" stroke="${color}" stroke-width="2"/>`);star(p,5,light);};
    const heal=(p,r=10)=>{rect(p.x-2,p.y-r-4*phase,5,r*2,light);rect(p.x-r+3,p.y-3-4*phase,r*2-5,5,light);ring(p,8+impact*12,color,6);};
    const slash=(p,mirror=false)=>{for(let i=0;i<7;i++)rect(p.x+(mirror?-1:1)*(i-3)*3,p.y-10+i*3,6,3,i<4?light:color);};
    const rune=(p,r=17)=>{ring(p,r,color,8);trace({x:p.x-r,y:p.y},{x:p.x,y:p.y-r},light);trace({x:p.x,y:p.y-r},{x:p.x+r,y:p.y},color);trace({x:p.x+r,y:p.y},{x:p.x,y:p.y+r},light);trace({x:p.x,y:p.y+r},{x:p.x-r,y:p.y},color);};
    const meteor=(p,offset=0)=>{const f=clamp(phase-offset,0,1),q={x:p.x-30*(1-f),y:p.y-65*(1-f)};trace({x:q.x-12,y:q.y-24},q,color,5);star(q,7,light);if(f===1){burst(p,24);rect(p.x-6,p.y-3,12,6,light);}};
    const icicle=(p,r=16)=>{for(let i=0;i<6;i++)rect(p.x-i,p.y-r+i*4,i*2+2,4,i<3?light:color);};
    const vine=(a,b)=>{trace(a,b,dark,4,phase,2);trace(a,b,color,2,phase,2);if(phase>.8){ring(b,10+impact*4,color,8);rect(b.x-10,b.y-5,5,3,light);rect(b.x+5,b.y+7,5,3,light);}};
    const flag=(p)=>{rect(p.x-8,p.y-17,2,32,light);rect(p.x-6,p.y-17,19,12,color);rect(p.x+9,p.y-5,4,4,dark);star({x:p.x+2,y:p.y-11},3,light);};
    // Rolling crest: stepped translucent body, curled foam lip and deterministic spray.
    // Forward follows the actual source/target coordinates, never the viewer's faction label.
    const crest=(cx,cy,width,height,forward=-1,progress=t)=>{
      for(let x=-width/2;x<width/2;x+=4){
        const bend=Math.round(Math.sin(x/13+progress*6)*3);
        const edge=cy+forward*bend;
        rect(cx+x,Math.min(edge,edge-forward*height),4,height,dark,.35);
        rect(cx+x,Math.min(edge,edge-forward*height*.55),4,height*.55,color,.65);
        rect(cx+x,edge,4,3,light,.95);
        if(Math.floor((x+width)/4)%4===0){
          rect(cx+x+2,edge+forward*4,4,3,light);
          rect(cx+x+4,edge+forward*7,4,3,color);
          rect(cx+x+6,edge+forward*7,3,3,light);
          rect(cx+x+6,edge+forward*3,3,3,light);
        }
      }
      for(let i=0;i<Math.ceil(width/12);i++){
        const x=cx-width/2+((i*19+progress*21)%width),lift=5+((i*7+progress*18)%16);
        rect(x,cy+forward*lift,2,3,i%2?light:color,.8);
      }
    };
    const elementalStrike=(p,element=event.element)=>{
      const f=clamp(t/.55,0,1),q={x:source.x+(p.x-source.x)*f,y:source.y+(p.y-source.y)*f};
      const end=f===1,dir=p.y>=source.y?1:-1;
      switch(element){
        case 'Water':
          crest(q.x,q.y,end?25:14,end?12:7,dir);
          if(end){ring(p,5+impact*14,light,8);for(let i=0;i<4;i++)rect(p.x-12+i*8,p.y-10-impact*12+i%2*5,2,4,color);}break;
        case 'Fire':
          for(let i=4;i>=0;i--){const z=Math.max(0,f-i*.04);rect(source.x+(p.x-source.x)*z-3,source.y+(p.y-source.y)*z-3,6-i,6-i,i<2?light:color);}
          if(end)for(let i=0;i<5;i++)rect(p.x-10+i*5,p.y-3-(i%2?14:9)*impact,3,7,color);break;
        case 'Nature':
          trace(source,q,dark,2,1,2);for(let i=0;i<3;i++){const a=t*6+i*2.1;rect(q.x+Math.cos(a)*7,q.y+Math.sin(a)*7,5,2,color);}
          if(end)vine({x:p.x-13,y:p.y+10},p);break;
        case 'Electric':
          trace(source,q,color,3,1,3);trace(source,q,light,1,1,3);
          if(end){star(p,9);trace(p,{x:p.x+14,y:p.y-13},light,2,1,2);}break;
        case 'Ice':
          icicle(q,9);if(end)for(let i=0;i<5;i++){const a=i*1.26;icicle({x:p.x+Math.cos(a)*impact*19,y:p.y+Math.sin(a)*impact*16},5);}break;
        case 'Shadow':
          ring(q,6,dark,8);slash(q,true);if(end){ring(p,16*(1-impact)+3,color,8);rect(p.x-5,p.y-4,3,2,light);rect(p.x+3,p.y-4,3,2,light);}break;
        case 'Light':
          trace(source,q,dark,3);star(q,6);if(end){star(p,11);ring(p,6+impact*15,color,8);}break;
        default:
          rune(q,6);if(end){ring(p,7+impact*12,color,8);for(let i=0;i<3;i++){const a=t*5+i*2.1;star({x:p.x+Math.cos(a)*14,y:p.y+Math.sin(a)*14},3);}}break;
      }
      if(event.crit&&end)star({x:p.x+9,y:p.y-12},4,light);
      if(event.role==='Assassin'&&end)slash(p,true);
      if(event.role==='Vanguard'&&end)ring(p,7+impact*15,dark,8);
      if(event.role==='Ranger')rect(q.x-1,q.y-5,2,8,light);
    };
    switch(event.pattern) {
      case 'bond-kindling':targets.forEach(p=>{ring(p,4+phase*17,dark,10);for(let i=0;i<7;i++){const h=8+(i%3)*5+impact*12;rect(p.x-15+i*5,p.y+5-h,4,h,i%2?color:light);rect(p.x-15+i*5,p.y-h-3,2,3,light);}});break;
      case 'bond-grove':allTargets.forEach(p=>{for(let i=0;i<5;i++){const x=p.x-18+i*9,h=8+phase*(i%2?15:10);rect(x,p.y+12-h,2,h,dark);rect(x-4,p.y+12-h,5,3,color);rect(x+2,p.y+8-h,5,3,light);}heal(p,7);ring(p,12+impact*9,color,10);});break;
      case 'bond-overload':{let last=source;rune(source,10);enemies.forEach((p,i)=>{trace(last,p,dark,5,clamp(phase*3-i,0,1),4);trace(last,p,light,2,clamp(phase*3-i,0,1),4);star(p,4+phase*7);last=p;});break;}
      case 'bond-frostguard':allTargets.forEach(p=>{if(p.team===source.team){shield(p,13);for(let i=0;i<4;i++)icicle({x:p.x-15+i*10,y:p.y+12},8+phase*8);}else{ring(p,9+impact*10,light,8);for(let i=0;i<3;i++)icicle({x:p.x-8+i*8,y:p.y+10},7);}});break;
      case 'bond-echo':allTargets.forEach(p=>{const rise=phase*18;ring({x:p.x,y:p.y+12},10+impact*7,dark,12);rect(p.x-7,p.y+10-rise,14,15,dark,.7);rect(p.x-4,p.y+6-rise,8,6,color,.85);rect(p.x-3,p.y+8-rise,2,2,light);rect(p.x+2,p.y+8-rise,2,2,light);for(let i=0;i<5;i++)rect(p.x-13+i*6,p.y+12-((t*35+i*7)%29),2,4,color);});break;
      case 'bond-echo-end':allTargets.forEach(p=>{for(let i=0;i<12;i++){const a=i*Math.PI/6,r=3+phase*22;rect(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r-impact*16,3,4,i%3?dark:color,1-impact*.7);}ring(p,18*(1-impact)+2,light,8);});break;
      case 'bond-dawn':allTargets.forEach(p=>{shield(p,12);for(const side of [-1,1])for(let i=0;i<5;i++)rect(p.x+side*(12+i*3),p.y+6-i*4-phase*6,3,8+(4-i)*2,i%2?color:light);ring({x:p.x,y:p.y-16},8+impact*6,light,12);});break;
      case 'bond-resonance':allTargets.forEach((p,i)=>{rune(source,12+impact*3);const f=clamp(phase-i*.12,0,1),q={x:source.x+(p.x-source.x)*f,y:source.y+(p.y-source.y)*f-12*Math.sin(f*Math.PI)};rune(q,5);trace(source,q,dark,1);if(f===1){rune(p,13);for(let j=0;j<3;j++)rect(p.x-7+j*6,p.y-7-impact*8,3,7,light);}});break;
      case 'elemental-strike': enemies.forEach(p=>elementalStrike(p));break;
      case 'opening-tide': {
        const count=clamp(event.count||3,3,8),dir=source.team==='player'?-1:1;
        const sweep=clamp(t/(900/1400),0,1);
        const y=dir<0?208-sweep*224:-16+sweep*224;
        crest(128,y,256,12+(count-3)*6,dir);
        if(count>=5)crest(128,y-dir*18,256,8+(count-5)*3,dir,t+.2);
        if(sweep===1)enemies.forEach(p=>{crest(p.x,p.y,22+(count-3)*3,12,dir);burst(p,9+count*2);});
        break;
      }
      case 'crescent': targets.forEach(p=>{slash(p);ring(p,16+impact*8,color,8);});break;
      case 'double-slash': targets.forEach(p=>{projectile(source,p,dark);slash(p);if(t>.2)slash(p,true);});break;
      case 'reaper': targets.forEach(p=>{trace({x:p.x-10,y:p.y-17},{x:p.x+10,y:p.y+13},dark,5,phase);slash(p);star({x:p.x+8,y:p.y-8},5,light);});break;
      case 'lance':targets.forEach(p=>{trace(source,p,color,4,phase);trace(source,p,light,1,phase);if(phase===1){slash(p);burst(p,12);}});break;
      case 'barrage':targets.forEach(p=>{[-.12,0,.12].forEach((k,i)=>projectile({x:source.x+k*80,y:source.y+k*35},p,i===1?light:color,i*.08));});break;
      case 'comet':targets.forEach(p=>{trace(source,p,dark,8,phase);projectile(source,p,light);ring(p,5+impact*18);});break;
      case 'crossfire':targets.forEach(p=>{projectile({x:source.x-14,y:source.y},p);projectile({x:source.x+14,y:source.y},p,light,.1);if(t>.25){slash(p);slash(p,true);}});break;
      case 'chain':case 'ultimate-tempest': {
        let last=source;targets.forEach((p,i)=>{const progress=clamp(phase*targets.length-i,0,1);trace(last,p,dark,6,progress,2);trace(last,p,light,2,progress,2);if(progress===1)star(p,event.ultimate?12:7,color);last=p;});
        if(event.ultimate){ring(source,30+impact*20,color,16);targets.forEach(p=>trace({x:p.x-8,y:0},p,light,2,phase,3));}break;
      }
      case 'thunder':targets.forEach(p=>{trace({x:p.x-5,y:p.y-48},p,light,3,phase,3);rect(p.x-10,p.y-45,20,5,dark);if(t>.2)burst(p,18);});break;
      case 'orbit':targets.forEach(p=>{for(let i=0;i<3;i++){const a=t*Math.PI*3+i*Math.PI*2/3;const q={x:p.x+Math.cos(a)*18*(1-impact),y:p.y+Math.sin(a)*18*(1-impact)};star(q,5,i===0?light:color);}ring(p,22,dark,8);});break;
      case 'nova':targets.forEach(p=>{ring(p,3+phase*22,color,16);ring(p,2+impact*16,light,8);star(p,5);});break;
      case 'cage':targets.forEach(p=>{[-12,0,12].forEach(x=>icicle({x:p.x+x,y:p.y+8},12+phase*8));trace({x:p.x-14,y:p.y+13},{x:p.x+14,y:p.y+13},light);});break;
      case 'vines':targets.forEach(p=>vine(source,p));break;
      case 'drain':case 'soul-stream':targets.forEach(p=>{trace(p,source,dark,4,phase,event.pattern==='soul-stream'?3:0);projectile(p,source,light);ring(p,14-7*impact);});heal(source,7);break;
      case 'wave':targets.forEach(p=>{const f=clamp(t/.6,0,1);crest(source.x+(p.x-source.x)*f,source.y+(p.y-source.y)*f,36,19,p.y>=source.y?1:-1);if(f===1)burst(p,21);});break;
      case 'bastion':targets.forEach(p=>{shield(p,14+phase*2);rect(p.x-19,p.y+15,38,3,color);rect(p.x-19,p.y-12,4,27,dark);rect(p.x+15,p.y-12,4,27,dark);});break;
      case 'aegis':targets.forEach(p=>{shield(p,11+Math.round(phase*4));for(let i=0;i<4;i++)star({x:p.x+(i%2?16:-16),y:p.y+(i<2?-15:15)},3,light);});break;
      case 'ward-ring':targets.forEach(p=>{shield(p,9);ring(p,17+impact*6,color,16);});break;
      case 'sanctuary':targets.forEach(p=>{rune(p,20);heal(p);rect(p.x-12,p.y-25,24,2,light);trace({x:p.x,y:p.y-25},p,color,2,phase);});break;
      case 'rain':targets.forEach(p=>{for(let i=0;i<5;i++){const y=p.y-28+((t*40+i*7)%32);rect(p.x-15+i*7,y,2,6,i%2?light:color);}heal(p,7);});break;
      case 'life-link':targets.forEach(p=>{trace(source,p,color,2,phase);heal(p,7);projectile(source,p,light);});break;
      case 'bloom':case 'renewal':targets.forEach(p=>{for(let i=0;i<6;i++){const a=i*Math.PI/3;rect(p.x+Math.cos(a)*12-3,p.y+Math.sin(a)*12-3,6,6,color);}heal(p,7);if(event.pattern==='renewal')trace(source,p,dark,2,phase);});break;
      case 'pulse':targets.forEach(p=>{ring(p,5+phase*17,light,12);ring(p,5+impact*13,color,12);heal(p,6);});break;
      case 'war-banner':targets.forEach(p=>{flag(p);ring(p,20+impact*5,color,8);});break;
      case 'conduit':targets.forEach(p=>{rune(p,13);trace(source,p,color,2,phase,2);for(let i=0;i<3;i++)rect(p.x-7+i*7,p.y-10-((t*20+i*5)%12),3,5,light);});break;
      case 'spiral':targets.forEach(p=>{for(let i=0;i<16;i++){const a=i*.6+t*5,r=3+i;rect(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r,3,3,i%3?color:light);}star(p,4);});break;
      case 'hex':targets.forEach(p=>{rune(p,14+Math.round(phase*5));rect(p.x-9,p.y-5,5,3,light);rect(p.x+4,p.y-5,5,3,light);trace({x:p.x-5,y:p.y+5},{x:p.x+5,y:p.y+5},color,3);});break;
      case 'sunburst':targets.forEach(p=>{for(let i=0;i<8;i++){const a=i*Math.PI/4;trace({x:p.x+Math.cos(a)*6,y:p.y+Math.sin(a)*6},{x:p.x+Math.cos(a)*(15+impact*10),y:p.y+Math.sin(a)*(15+impact*10)},color,3);}star(p,8,light);});break;
      case 'starfall':targets.forEach((p,i)=>{const f=clamp(phase-i*.1,0,1);star({x:p.x+20*(1-f),y:p.y-45*(1-f)},8,light);if(f===1)burst(p,18);});break;
      case 'meteor':case 'eruption':targets.forEach((p,i)=>{if(event.pattern==='meteor')meteor(p,i*.05);else{for(let j=0;j<4;j++)rect(p.x-10+j*6,p.y-5-phase*(j%2?20:14),5,8+phase*14,j%2?color:light);burst(p,20);}});break;
      case 'snow':targets.forEach((p,j)=>{ring(p,20,dark,12);for(let i=0;i<5;i++)star({x:p.x-16+i*8,y:p.y-18+((t*25+i*5+j*3)%30)},3,i%2?light:color);});break;
      case 'beam':targets.forEach(p=>{trace(source,p,dark,11,phase);trace(source,p,color,7,phase);trace(source,p,light,3,phase);if(t>.2)rune(p,19);});break;
      case 'shockwave':targets.forEach(p=>{for(let i=0;i<3;i++)ring(p,6+impact*20+i*5,i===1?light:color,12);rect(p.x-5,p.y-6,10,12,light);});break;
      case 'ultimate-inferno':enemies.forEach((p,i)=>{meteor(p,(i%3)*.07);for(let j=0;j<3;j++)rect(p.x-11+j*8,p.y+5-phase*(20+j*4),5,12+phase*20,j%2?light:color);burst(p,35);});rune(source,24);break;
      case 'ultimate-deluge': {
        const dir=source.team==='player'?-1:1,y=dir<0?208-phase*224:-16+phase*224;
        crest(128,y,256,42,dir);crest(128,y-dir*21,256,24,dir,t+.3);
        targets.forEach(p=>{if(p.team===source.team)heal(p,10);else if(phase===1){crest(p.x,p.y,38,18,dir);burst(p,22);}});break;
      }
      case 'ultimate-worldtree': {
        const trunk={x:128,y:96};rect(124,96-phase*50,8,50*phase+25,dark);rect(127,96-phase*50,3,50*phase+25,color);
        targets.forEach(p=>{vine(trunk,p);if(p.team===source.team)heal(p,9);else ring(p,19,color,12);});for(let i=0;i<7;i++){const a=i/7*6.28;star({x:128+Math.cos(a)*22,y:51+Math.sin(a)*15},7,color);}break;
      }
      case 'ultimate-glacier':targets.forEach(p=>{if(p.team===source.team)shield(p,17);else{[-12,0,12].forEach((x,i)=>icicle({x:p.x+x,y:p.y+10},25+phase*10-i*3));ring(p,25,light,16);}});rune(source,24);break;
      case 'ultimate-eclipse': {
        const p={x:128,y:70};for(let i=-7;i<=7;i++){const w=Math.round(Math.sqrt(49-i*i)*3);rect(p.x-w,p.y+i*3,w*2,3,dark,.8);}ring(p,25+phase*6,color,20);
        enemies.forEach(p=>{trace(p,source,color,3,phase,2);rune(p,20-impact*8);projectile(p,source,light);});allies.forEach(p=>heal(p,10));break;
      }
      case 'ultimate-dawn':targets.forEach(p=>{rect(p.x-4,0,8,p.y,light,.4);rect(p.x-9,0,3,p.y,color,.4);if(p.team===source.team){shield(p,16);heal(p,11);}else{star(p,16);burst(p,25);}});ring(source,32+impact*12,light,20);break;
      case 'ultimate-cosmos':rune({x:128,y:96},45);ring({x:128,y:96},53,color,20);enemies.forEach((p,i)=>{meteor(p,i*.03);star(p,11,light);burst(p,27);});allies.forEach(p=>shield(p,16));for(let i=0;i<8;i++){const a=i*Math.PI/4+t;star({x:128+Math.cos(a)*45,y:96+Math.sin(a)*40},4,color);}break;
      default:throw new Error('Missing animation pattern: '+event.pattern);
    }
    if(!isUltimate&&!event.pattern.startsWith('bond-')&&!['elemental-strike','opening-tide','wave','renewal'].includes(event.pattern))enemies.forEach(p=>elementalStrike(p));
    if(!isUltimate)allTargets.filter(p=>!targets.includes(p)).forEach(p=>{
      if(p.team!==source.team) {projectile(source,p);burst(p,10);}
      else {if(p.heal)heal(p,7);if(p.shield)shield(p,10);if(p.buff&&!p.heal&&!p.shield)ring(p,12+impact*8,light,8);}
    });
    return `<g opacity="${t>.8?Math.max(.15,(1-t)*5):1}">${out.join('')}</g>`;
  }
  function html(events,now,reduce=Boolean(root.matchMedia?.('(prefers-reduced-motion: reduce)').matches)) {
    if(reduce)return '';
    const active=(events||[]).filter(e=>e.start<=now&&e.expires>now).slice(-48);
    if(!active.length)return '';
    const ultimate=[...active].reverse().find(e=>e.ultimate||e.opening);
    const banner=ultimate?`<div class="skill-ultimate-banner">${root.AetherPixelText?.html(ultimate.name,1)||esc(ultimate.name)}</div>`:'';
    return `<svg class="skill-field-svg" viewBox="0 0 256 192" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true">${active.map(e=>draw(e,now)).join('')}</svg>${banner}`;
  }
  function icon(pattern,element) {
    const e={start:0,duration:800,source:{x:3,y:2.5,team:'player'},targets:[{x:3.75,y:2.5,team:'enemy'}],pattern,element};
    return `<svg class="skill-glyph" viewBox="96 64 64 64" shape-rendering="crispEdges" aria-hidden="true">${draw(e,320)}</svg>`;
  }
  root.AetherSkillFX=Object.freeze({patterns:Object.freeze(patterns),palettes:Object.freeze(palettes),draw,html,icon});
})(globalThis);
