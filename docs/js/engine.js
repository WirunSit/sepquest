/* เอนจินแพลตฟอร์ม 2D: ฟิสิกส์ + วาดภาพ (step ไม่แตะ DOM จึงทดสอบใน Node ได้) */
(function(){
const GY=440, GRAV=1900, RUN=275, JV=712, JV2=640;
const G=window.G={GY, keys:{l:0,r:0,j:0,f:0}, press:{}, on:{}, abil:{dj:false,glide:false}, maxHp:5, paused:true, L:null, P:null, img:{}, t:0, view:{}};
const ev=(k,...a)=>{ if(G.on[k]) G.on[k](...a) };
const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const rnd=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>v<a?a:v>b?b:v;
let parts=[], shots=[], texts=[], cam={x:0,y:0}, shake=0;

G.load=function(L,keepHp){
  G.L=L; G.t=0; parts=[]; shots=[]; texts=[]; shake=0; L.hot=false; L.got=0;
  const hp=keepHp&&G.P?G.P.hp:G.maxHp;
  G.P={x:L.sx,y:GY-74,w:36,h:72,vx:0,vy:0,face:1,ground:null,coy:0,buf:0,air:0,inv:0,shootT:0,castT:0,hp,sol:L.sol||null,has:{},safe:{x:L.sx,y:GY-74},cp:{x:L.sx,y:GY-74},anim:0,glide:false};
  cam={x:0,y:0}; G.dx=L.sx-60; G.dy=GY-170; ev('hud');
};
G.shots=()=>shots; 

/* ---------- ของแข็ง ---------- */
function active(s){
  if(s.k==='crystal') return !G.L.hot;
  if(s.k==='ice') return !G.L.hot;
  if(s.k==='crust') return s.pool.dry>=1;
  if(s.k==='salt'||s.k==='tur') return s.hp>0;
  return true;
}
G.active=active;
function moveSolids(dt){
  for(const s of G.L.s){ s.dx=s.dy=0;
    if(s.k==='mover'){ const a=Math.sin(G.t*s.sp+s.ph); const nx=s.bx+a*s.rx, ny=s.by+a*s.ry; s.dx=nx-s.x; s.dy=ny-s.y; s.x=nx; s.y=ny; }
    if(s.k==='strip'){ const T=6.2,p=((G.t+s.ph)%T); let u; if(p<2.6)u=p/2.6; else if(p<4.4)u=1; else if(p<5.6)u=1-(p-4.4)/1.2; else u=0; u=u*u*(3-2*u); const ny=s.by-u*s.rise; s.dy=ny-s.y; s.y=ny; }
  }
}
function collide(P,dt){
  const S=G.L.s; 
  if(P.ground&&active(P.ground)){ P.x+=P.ground.dx||0; P.y+=P.ground.dy||0; }
  P.x+=P.vx*dt;
  for(const s of S){ if(!s.full||!active(s)) continue; if(hit(P,s)&&P.y+P.h>s.y+6){ if(P.x+P.w/2<s.x+s.w/2) P.x=s.x-P.w; else P.x=s.x+s.w; P.vx=0; } }
  P.x=clamp(P.x,0,G.L.w-P.w);
  const oy=P.y; P.y+=P.vy*dt; const was=P.ground; P.ground=null;
  for(const s of S){ if(!active(s)) continue; const inX=P.x+P.w>s.x+2&&P.x<s.x+s.w-2; if(!inX) continue;
    if(P.vy>=0&&oy+P.h<=s.y+7+Math.max(0,-(s.dy||0))&&P.y+P.h>=s.y){ P.y=s.y-P.h; P.vy=0; P.ground=s; }
    else if(s.full&&P.vy<0&&oy>=s.y+s.h-6&&P.y<s.y+s.h){ P.y=s.y+s.h; P.vy=20; } }
  if(P.ground&&!was){ dust(P.x+P.w/2,P.y+P.h,5); }
}

/* ---------- เอฟเฟกต์ ---------- */
function part(x,y,vx,vy,c,r,life,g=0){ if(parts.length<260) parts.push({x,y,vx,vy,c,r,life,t:life,g}) }
function dust(x,y,n){ for(let i=0;i<n;i++) part(x+rnd(-14,14),y-2,rnd(-60,60),rnd(-50,-10),'#fff',rnd(2,5),.4) }
function burst(x,y,c,n=14,sp=220){ for(let i=0;i<n;i++){const a=Math.random()*6.28,v=rnd(sp*.3,sp); part(x,y,Math.cos(a)*v,Math.sin(a)*v,Array.isArray(c)?c[i%c.length]:c,rnd(3,7),rnd(.4,.9),300)} }
G.burst=burst;
G.say=(txt,x,y)=>texts.push({txt,x,y,t:1.8});
const sfx=n=>ev('sfx',n);

/* ---------- ความเสียหาย ---------- */
function hurt(dir,why){ const P=G.P; if(P.inv>0||G.god) return; P.hp--; P.inv=1.5; P.hurtT=.4; P.vy=-330; P.vx=dir*300; shake=.25; sfx('hurt'); ev('hud'); if(P.hp<=0) faint(); }
G.hurt=hurt;
function faint(){ const P=G.P; ev('faint'); P.hp=G.maxHp; P.x=P.cp.x; P.y=P.cp.y; P.vx=P.vy=0; P.inv=2; P.ground=null; if(G.L.boss){ shots=[]; G.L.boss.haz=[]; } ev('hud'); }
function fall(){ const P=G.P; P.hp--; shake=.2; sfx('splash'); if(P.hp<=0) return faint(); P.x=P.safe.x; P.y=P.safe.y; P.vx=P.vy=0; P.inv=1.6; P.ground=null; ev('hud'); }

/* ---------- อัปเดต ---------- */
G.step=function(dt){
  const L=G.L,P=G.P,K=G.keys; if(!L||G.paused) return; G.t+=dt;
  moveSolids(dt);
  // วิ่ง
  const ice=P.ground&&L.world===1&&P.ground.k==='g'; const dir=(K.r?1:0)-(K.l?1:0);
  P.hurtT=Math.max(0,(P.hurtT||0)-dt); P.inv=Math.max(0,P.inv-dt); P.shootT-=dt; P.castT-=dt;
  if(P.hurtT<=0){ const acc=(ice?1000:P.ground?2600:1900)*dt; const tv=dir*RUN; P.vx+=clamp(tv-P.vx,-acc,acc); if(dir) P.face=dir; }
  // กระโดด
  if(G.press.j) P.buf=.13; else P.buf-=dt;
  if(P.ground){ P.coy=.1; P.air=G.abil.dj?1:0; } else P.coy-=dt;
  if(P.buf>0){ if(P.coy>0){ P.vy=-JV; P.coy=0; P.buf=0; P.ground=null; P.jumped=true; sfx('jump'); }
    else if(P.air>0&&G.press.j){ P.vy=-JV2; P.air--; P.buf=0; P.jumped=true; sfx('jump2'); for(let i=0;i<8;i++) part(P.x+P.w/2+rnd(-14,14),P.y+P.h,rnd(-50,50),rnd(20,90),'#ffffffcc',rnd(4,8),.5); } }
  if(!K.j&&P.vy<-260&&P.jumped) P.vy+=2600*dt; if(P.vy>=0) P.jumped=false;
  P.glide=G.abil.glide&&K.j&&P.vy>60&&!P.ground;
  P.vy+=GRAV*dt*(P.vy>0?1.08:1); if(P.glide) P.vy=Math.min(P.vy,120); P.vy=Math.min(P.vy,820);
  // ลำไอน้ำ
  for(const e of L.e) if(e.k==='vent'){ e.act=((G.t+e.ph)%(e.on+e.off))<e.on; if(e.act){ if(P.x+P.w>e.x+6&&P.x<e.x+e.w-6&&P.y+P.h>GY-e.up-e.h0&&P.y+P.h<=GY-e.h0+8){ P.vy+=(-440-P.vy)*Math.min(1,dt*9); P.air=G.abil.dj?1:0; P.jumped=false; P.ground=null; } if(Math.random()<dt*26) part(e.x+rnd(8,e.w-8),GY-e.h0,rnd(-14,14),rnd(-460,-320),'#ffffff99',rnd(6,14),e.up/420); } }
  collide(P,dt);
  if(P.ground&&(P.ground.k==='g')){ P.safe={x:clamp(P.x,P.ground.x+24,P.ground.x+P.ground.w-P.w-24),y:P.ground.y-P.h}; }
  if(P.y>GY+190) fall();
  P.anim+=Math.abs(P.vx)*dt/34;
  // เพื่อนคู่หู
  const tx=P.x-P.face*52, ty=P.y-34+Math.sin(G.t*3)*8; G.dx+=(tx-G.dx)*Math.min(1,dt*5); G.dy+=(ty-G.dy)*Math.min(1,dt*5);
  // ยิง
  if(K.f&&P.shootT<=0){ P.shootT=.32; P.castT=.22; sfx('shoot'); shots.push({me:1,x:P.x+P.w/2+P.face*26,y:P.y+26,vx:P.face*620,vy:0,g:0,r:9,t:.95,k:P.sol||'drop'}); }
  if(G.press.q&&P.has.water&&P.has.eth){ P.sol=P.sol==='water'?'eth':'water'; sfx('swap'); ev('hud'); }
  G.near=null;
  for(const e of L.e) ent(e,dt);
  if(G.near&&G.press.e) use(G.near);
  if(L.boss) boss(L.boss,dt);
  // กระสุน
  for(const b of shots){ b.t-=dt; b.vy+=b.g*dt; b.x+=b.vx*dt; b.y+=b.vy*dt;
    if(b.me){ for(const s of L.s){ if(!s.full||!active(s)) continue; if(b.x>s.x-4&&b.x<s.x+s.w+4&&b.y>s.y&&b.y<s.y+s.h){ b.t=0;
          if(s.k==='salt'||s.k==='tur'){ const need=s.k==='salt'?'water':'eth'; if(b.k===need){ s.hp--; burst(b.x,b.y,s.k==='salt'?'#fff':'#f0a020',8,140); sfx('dissolve'); if(s.hp<=0){ burst(s.x+s.w/2,s.y+s.h/2,s.k==='salt'?['#fff','#cfeaff']:['#f7a51c','#ffd35c'],30,300); G.say('ละลายแล้ว!',s.x+s.w/2,s.y-10); } } else { G.say(b.k==='drop'?'ต้องใช้ตัวทำละลาย':'ไม่ละลาย!',s.x+s.w/2,s.y-10); sfx('no'); ev('wrongsolvent',s.k); } }
          else burst(b.x,b.y,'#9bdcff',5,90); } }
      if(b.t>0&&L.boss&&!L.boss.dead&&Math.abs(b.x-L.boss.x)<L.boss.w*.36&&b.y>GY-L.boss.h){ b.t=0; burst(b.x,b.y,'#fff',6,140); L.boss.flash=.08; if(!L.boss.orb) L.boss.charge+=.05; sfx('tink'); }
    } else { if(b.bounce&&b.y>GY-b.r&&b.vy>0){ b.y=GY-b.r; b.vy=-b.bounce; } else if(!b.bounce&&b.g&&b.y>GY){ b.t=0; burst(b.x,GY-4,b.c||'#fff',6,110); }
      if(b.t>0&&Math.abs(b.x-(P.x+P.w/2))<b.r+P.w*.36&&Math.abs(b.y-(P.y+P.h/2))<b.r+P.h*.42){ hurt(Math.sign(P.x-b.x)||1); if(P.inv>1.4) b.t=0; } }
  }
  shots=shots.filter(b=>b.t>0);
  for(const p of parts){ p.t-=dt; p.vy+=p.g*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; } parts=parts.filter(p=>p.t>0);
  for(const p of texts){ p.t-=dt; p.y-=26*dt; } texts=texts.filter(p=>p.t>0);
  shake=Math.max(0,shake-dt); G.press={};
};

function ent(e,dt){
  const P=G.P,L=G.L; if(e.gone) return;
  const near=Math.abs((e.x+(e.w||0)/2)-(P.x+P.w/2))<(e.w||40)/2+42&&Math.abs((e.y+(e.h||0)/2)-(P.y+P.h/2))<100;
  switch(e.k){
   case 'coin': if(hit(P,e)){ e.gone=1; ev('coin'); burst(e.x+14,e.y+14,'#ffd447',5,100); sfx('coin'); } break;
   case 'heart': if(hit(P,e)&&P.hp<G.maxHp){ e.gone=1; P.hp++; sfx('heal'); ev('hud'); } break;
   case 'card': if(hit(P,e)){ e.gone=1; burst(e.x+20,e.y+20,['#fff','#7fd3ff','#ffd447'],16); sfx('card'); ev('card',e.i); } break;
   case 'item': if(hit(P,e)){ e.gone=1; L.got++; burst(e.x+25,e.y+25,['#fff','#ffd447'],20); sfx('item'); ev('item',e.i); ev('hud'); } break;
   case 'flag': if(!e.up&&hit(P,e)){ e.up=1; P.cp={x:e.x,y:e.y+e.h-P.h}; if(P.hp<G.maxHp) P.hp++; sfx('flag'); G.say('จุดบันทึก',e.x+20,e.y-6); ev('hud'); } break;
   case 'tip': if(!e.done&&P.x>e.x){ e.done=1; ev('tip',e.txt); } break;
   case 'spike': if(hit(P,{x:e.x+8,y:e.y+12,w:e.w-16,h:e.h-12})) hurt(-P.face); break;
   case 'spring': if(P.vy>0&&hit(P,{x:e.x+4,y:e.y,w:e.w-8,h:24})){ P.vy=-1040; P.jumped=false; P.air=G.abil.dj?1:0; e.sq=.25; sfx('spring'); } e.sq=Math.max(0,(e.sq||0)-dt); break;
   case 'lever': case 'mirror': if(near) G.near=e; if(e.k==='mirror'&&e.pool.run&&e.pool.dry<1){ const p=e.pool; p.dry=Math.min(1,p.dry+dt/2.2); if(Math.random()<dt*50) part(p.x+rnd(10,p.w-10),GY+16+p.dry*40,rnd(-10,10),rnd(-150,-70),'#ffffffaa',rnd(5,11),1.1); if(p.dry>=1){ sfx('item'); burst(p.x+p.w/2,GY,'#fff',26,260); ev('dried'); } } break;
   case 'potion': if(hit(P,e)&&P.sol!==e.s){ P.sol=e.s; if(!P.has[e.s]){ P.has[e.s]=1; ev('potion',e.s,P.has.water&&P.has.eth); } sfx('swap'); G.say(e.s==='water'?'น้ำ':'เอทานอล',e.x+20,e.y-8); ev('hud'); } break;
   case 'ici': if(e.st===0&&Math.abs(e.x+e.w/2-P.x-P.w/2)<85&&P.y>e.y){ e.st=1; e.tm=.45; } else if(e.st===1){ e.tm-=dt; if(e.tm<=0){ e.st=2; e.vy=0; } } else if(e.st===2){ e.vy+=1500*dt; e.y+=e.vy*dt; if(hit(P,e)) hurt(P.x<e.x?-1:1); if(e.y+e.h>e.floor){ burst(e.x+e.w/2,e.floor-8,'#bff4ff',14,200); sfx('tink'); e.st=3; e.tm=2.4; } } else if(e.st===3){ e.tm-=dt; if(e.tm<=0){ e.st=0; e.y=e.y0; } } break;
   case 'foe': { if(e.dead){ e.dead-=dt; if(e.dead<=0) e.gone=1; break; }
      e.x+=e.v*dt; if(e.x<e.a){ e.x=e.a; e.v=Math.abs(e.v); } if(e.x+e.w>e.b){ e.x=e.b-e.w; e.v=-Math.abs(e.v); } e.fl=Math.max(0,(e.fl||0)-dt);
      for(const b of shots) if(b.me&&b.x>e.x&&b.x<e.x+e.w&&b.y>e.y-6&&b.y<e.y+e.h){ b.t=0; e.hp--; e.fl=.12; burst(b.x,b.y,'#9bdcff',6,120); sfx('tink'); if(e.hp<=0) kill(e); }
      if(!e.dead&&hit(P,{x:e.x+8,y:e.y+8,w:e.w-16,h:e.h-8})){ if(P.vy>80&&P.y+P.h<e.y+e.h*.6){ P.vy=-520; P.jumped=false; kill(e); } else hurt(P.x<e.x?-1:1); } } break;
   case 'portal': if(near){ G.near=e; if(hit(P,{x:e.x+30,y:e.y,w:e.w-60,h:e.h})){ const need=L.need; if(L.got>=need){ if(!L.done){ L.done=1; sfx('portal'); ev('exit'); } } else if(!e.cool||G.t>e.cool){ e.cool=G.t+4; ev('tip','ยังเก็บอุปกรณ์ไม่ครบ '+L.got+'/'+need+' ลองย้อนกลับไปดูทางที่ผ่านมา'); } } } break;
  }
}
function kill(e){ e.dead=.35; G.on.sfx&&sfx('pop'); burst(e.x+e.w/2,e.y+e.h/2,['#fff','#ffd447','#9bdcff'],16,240); ev('coin'); ev('coin'); }
function use(e){ const L=G.L; if(e.k==='lever'){ L.hot=!L.hot; sfx('lever'); shake=.12; G.say(L.hot?'ร้อนขึ้น!':'เย็นลง!',e.x+25,e.y-14); for(const s of L.s) if((s.k==='crystal'||s.k==='ice')&&Math.abs(s.x-G.P.x)<900) burst(s.x+s.w/2,s.y+Math.min(s.h,60)/2,L.hot?'#ffb27a':'#b9f3ff',10,150); ev('heat',L.hot); }
  if(e.k==='mirror'&&!e.pool.run){ e.pool.run=1; sfx('sun'); ev('mirror'); } }

/* ---------- บอส ---------- */
function boss(B,dt){
  const P=G.P; B.t+=dt; B.flash=Math.max(0,B.flash-dt); B.hurtT=Math.max(0,B.hurtT-dt); B.atk=Math.max(0,B.atk-dt);
  if(B.dead){ B.dead+=dt; if(Math.random()<dt*22) burst(B.x+rnd(-90,90),GY-rnd(20,B.h),['#fff','#ffd447','#8fe3ff','#ff9ad5'],10,260); shake=.1; if(B.dead>2.4&&!B.sent){ B.sent=1; ev('win'); } return; }
  B.x=B.bx+Math.sin(B.t*.8)*B.sway;
  if(!B.orb){ B.charge+=dt*.115; if(B.charge>=1&&!B.wait){ B.charge=1; const o=[[225,170],[497,195],[330,60]][(B.n++)%3]; B.orb={x:o[0]-24,y:GY-o[1]-24,w:48,h:48}; sfx('orb'); ev('tip','ลูกแก้วความรู้โผล่แล้ว ไปเก็บเลย!'); } }
  else if(hit(P,B.orb)){ B.orb=null; B.wait=1; shots=[]; B.haz=[]; sfx('card'); ev('orb'); return; }
  if(!B.wait){ B.cd-=dt; if(B.cd<=0){ const slow=B.orb?1.5:1; B.cd=(B.id===6?1.35:1.75-(5-B.hp)*.09)*slow; B.atk=.55; attack(B); } }
  if(hit(P,{x:B.x-B.w*.3,y:GY-B.h*.72,w:B.w*.6,h:B.h*.72})) hurt(-1);
  for(const h of B.haz){ h.t+=dt; const live=h.t>h.warn&&h.t<h.warn+h.live; if(live&&!h.s){ h.s=1; sfx('rise'); }
    if(live){ const u=Math.min(1,(h.t-h.warn)/.12); h.hh=h.up*u; if(hit(P,{x:h.x+6,y:GY-h.hh,w:h.w-12,h:h.hh})) hurt(P.x<h.x?-1:1); } else h.hh=h.t<h.warn?0:Math.max(0,h.hh-dt*500); }
  B.haz=B.haz.filter(h=>h.t<h.warn+h.live+.4);
}
function lob(B,n,c,k,bounce){ const P=G.P; for(let i=0;i<n;i++){ const T=1.05+i*.16, tx=P.x+P.w/2+(i-(n-1)/2)*110, x=B.x-B.w*.3,y=GY-B.h*.55,g=1100; shots.push({x,y,vx:(tx-x)/T,vy:(GY-y-.5*g*T*T)/T,g,r:15,t:bounce?3.4:4,k,c,bounce}); } }
function wave(B,low,c,k){ shots.push({x:B.x-B.w*.35,y:low?GY-24:GY-132,vx:-340,vy:0,g:0,r:low?20:22,t:3,k,c}); }
function roots(n,k){ const P=G.P; for(let i=0;i<n;i++) G.L.boss.haz.push({x:clamp(P.x-30+(i?rnd(-260,260):0),10,560),w:74,t:-i*.12,warn:.85,live:.7,up:92,hh:0,k}); }
function icic(n){ const P=G.P; for(let i=0;i<n;i++){ const x=clamp(P.x+18+(i?rnd(-280,280):0),20,600); shots.push({x,y:GY-420,vx:0,vy:0,g:620+i*60,r:17,t:4,k:'ici',c:'#c8f7ff'}); } }
function attack(B){ sfx('roar'); const a=B.k++, m=B.id===6?(a%5)+1:B.id;
  if(m===1){ if(a%3===2) wave(B,true,'#fff','salt'); else lob(B,2,'#fff','salt'); }
  if(m===2){ if(a%3===2) wave(B,true,'#bff4ff','ice'); else icic(3); }
  if(m===3){ if(B.id===6||a%4!==3) wave(B,a%2===0,'#fff','steam'); else lob(B,2,'#ffb27a','fire'); }
  if(m===4){ if(a%3===2) roots(2,'tent'); else lob(B,1+a%2,'#3a2250','ink',430); }
  if(m===5){ if(a%2) roots(2,'root'); else lob(B,3,'#8a5a22','seed'); }
}
G.answer=function(ok){ const B=G.L.boss,P=G.P; B.wait=0; B.charge=0; B.cd=1.6;
  if(ok){ B.hp--; B.hurtT=.9; P.castT=.8; P.face=1; G.beam=.7; shake=.3; sfx('beam'); burst(B.x,GY-B.h*.5,['#fff','#8fe3ff','#ffd447'],34,360); if(B.hp<=0){ B.dead=.01; sfx('bossdie'); } }
  else { B.atk=.8; hurt(-1); }
  ev('hud'); };

/* ================= วาดภาพ ================= */
let cv,ctx; const tiles={};
G.attach=c=>{ cv=c; ctx=c.getContext('2d'); };
G.resize=function(w,h){ if(!cv) return; const d=Math.min(window.devicePixelRatio||1,1.6); cv.width=Math.round(w*d); cv.height=Math.round(h*d); const need=G.L&&G.L.boss?960:Math.min(720,w/h*900); const s=Math.min(h/540,w/need); G.view={d,s,w:w/s,h:h/s}; };
function tile(i){ if(tiles[i]) return tiles[i]; const im=G.img['ground_'+i]; if(!im) return null; const sc=.62,cap=34,mid=im.width-cap*2,c=document.createElement('canvas'); let ih; c.width=Math.round(mid*2*sc); ih=im.height-12; c.height=Math.round(ih*sc); const x=c.getContext('2d'); x.drawImage(im,cap,0,mid,ih,0,0,c.width/2,c.height); x.save(); x.translate(c.width,0); x.scale(-1,1); x.drawImage(im,cap,0,mid,ih,0,0,c.width/2,c.height); x.restore(); return tiles[i]={c,im,sc,cap}; }
function rr(x,y,w,h,r){ ctx.beginPath(); ctx.roundRect(x,y,w,h,r); }
function block(i,x,y,w,h,nl,nr){ const T=tile(i); if(!T) return; const top=11,ch=T.c.height,tw=T.c.width,p0=Math.floor(x/tw)*tw; ctx.save();
  if(h>ch-top){ // เนื้อดินด้านล่าง: ใช้ครึ่งล่างของภาพสลับกลับหัวต่อกันลงไป
    const by=Math.round(ch*.42),bh=ch-by,end=Math.min(y+h+300,cam.y+560); ctx.save(); ctx.beginPath(); ctx.rect(x,y+ch-top-6,w,2000); ctx.clip();
    for(let r=0,yy=y+ch-top-3;yy<end;r++,yy+=bh-1) for(let p=p0;p<x+w;p+=tw){ if(p+tw<x) continue; if(r%2===0){ ctx.save(); ctx.translate(p,yy+bh); ctx.scale(1,-1); ctx.drawImage(T.c,0,by,tw,bh,0,0,tw,bh); ctx.restore(); } else ctx.drawImage(T.c,0,by,tw,bh,p,yy,tw,bh); }
    ctx.restore(); }
  const thin=h<70; if(thin){ rr(x,y-top,w,h+top,[4,4,16,16]); ctx.clip(); } else { ctx.beginPath(); ctx.rect(x,y-top-4,w,ch+4); ctx.clip(); }
  for(let p=p0;p<x+w;p+=tw) ctx.drawImage(T.c,p,y-top);
  ctx.restore();
  if(thin){ ctx.strokeStyle='#241a33'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(x+1,y); ctx.lineTo(x+1,y+h-14); ctx.quadraticCurveTo(x+1,y+h,x+16,y+h); ctx.lineTo(x+w-16,y+h); ctx.quadraticCurveTo(x+w-1,y+h,x+w-1,y+h-14); ctx.lineTo(x+w-1,y); ctx.stroke(); } else { ctx.strokeStyle='#241a33'; ctx.lineWidth=3; ctx.beginPath(); if(!nl){ ctx.moveTo(x+1.5,y-2); ctx.lineTo(x+1.5,y+h+400); } if(!nr){ ctx.moveTo(x+w-1.5,y-2); ctx.lineTo(x+w-1.5,y+h+400); } ctx.stroke(); } }
function spr(n,cx,by,h,flip,rot=0,sx=1,sy=1){ const im=G.img[n]; if(!im) return; const w=im.width*h/im.height; ctx.save(); ctx.translate(cx,by); if(rot) ctx.rotate(rot); ctx.scale((flip?-1:1)*sx,sy); ctx.drawImage(im,-w/2,-h,w,h); ctx.restore(); }
function sprS(n,cx,by,sc,flip,rot,sx,sy){ const im=G.img[n]; if(im) spr(n,cx,by,im.height*sc,flip,rot,sx,sy); }
const LIQ=[['#7fd4ec','#2b88b8'],['#4fd6d8','#0f5d77'],['#ffb13d','#e2401a'],['#7a4ea8','#2a1740'],['#7ac77a','#1f6a4a'],['#b46ad8','#4c2a78']];
function liquid(i,x,y,w,b){ const g=ctx.createLinearGradient(0,y,0,b); g.addColorStop(0,LIQ[i][0]); g.addColorStop(1,LIQ[i][1]); ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(x,b); for(let k=0;k<=w;k+=20) ctx.lineTo(x+Math.min(k,w),y+Math.sin((x+k)*.03+G.t*2.4)*4); ctx.lineTo(x+w,b); ctx.fill(); ctx.strokeStyle='#ffffffb0'; ctx.lineWidth=3; ctx.beginPath(); for(let k=0;k<=w;k+=20) ctx.lineTo(x+Math.min(k,w),y+Math.sin((x+k)*.03+G.t*2.4)*4); ctx.stroke(); }
const STR={y:'#ffc21f',r:'#ee3e7c',b:'#2f8df0'};

G.draw=function(dt){
  const L=G.L,P=G.P,V=G.view; if(!L||!ctx) return; const B=L.boss;
  const wantX=L.w<=V.w?(L.w-V.w)/2:clamp(P.x+P.w/2-V.w*.42+P.face*40,0,L.w-V.w), wantY=Math.min(0,P.y-(V.h>600?150:170)-(540-V.h));
  cam.x+=(wantX-cam.x)*Math.min(1,dt*7); if(Math.abs(wantX-cam.x)>900) cam.x=wantX; cam.y+=(Math.min(0,wantY)-cam.y)*Math.min(1,dt*5);
  const ox=cam.x+(shake?rnd(-6,6):0), oy=540-V.h+cam.y+(shake?rnd(-4,4):0), k=V.d*V.s;
  // ฉากหลัง
  ctx.setTransform(k,0,0,k,0,0); const bg=G.img['bg'+(L.world+1)];
  if(bg){ const bh=V.h*1.14,bw=bg.width*bh/bg.height,off=cam.x*.28,n0=Math.floor(off/bw); for(let n=n0;n*bw-off<V.w;n++){ const x=n*bw-off; ctx.save(); if(n&1){ ctx.translate(x+bw,0); ctx.scale(-1,1); } else ctx.translate(x,0); ctx.drawImage(bg,0,-V.h*.1-cam.y*.12,bw+1,bh); ctx.restore(); } }
  if(L.world===1&&L.hot){ ctx.fillStyle='#ff7a2a26'; ctx.fillRect(0,0,V.w,V.h); }
  ctx.setTransform(k,0,0,k,-ox*k,-oy*k);
  const x0=ox-80,x1=ox+V.w+80,bot=oy+V.h+10, vis=o=>o.x<x1&&o.x+(o.w||60)>x0;
  for(const h of L.liq) if(vis(h)) liquid(h.i??L.world,h.x,GY+46,h.w,bot);
  for(const p of L.pools) if(vis(p)){ liquid(0,p.x,GY+14+p.dry*56,p.w,bot); if(p.dry>.15){ ctx.globalAlpha=Math.min(1,p.dry*1.1); ctx.fillStyle='#fff'; ctx.strokeStyle='#8aa6b8'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(p.x,GY+70); const y=GY+44-p.dry*44; ctx.lineTo(p.x,y+4); for(let q=0;q<p.w;q+=26) ctx.quadraticCurveTo(p.x+q+13,y-7,p.x+Math.min(q+26,p.w),y+3); ctx.lineTo(p.x+p.w,GY+70); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.globalAlpha=1; } }
  for(const e of L.e) if(e.k==='vent'&&vis(e)){ if(e.act){ const g=ctx.createLinearGradient(0,GY-e.h0-e.up,0,GY-e.h0); g.addColorStop(0,'#ffffff00'); g.addColorStop(1,'#ffffff9c'); ctx.fillStyle=g; ctx.fillRect(e.x+6,GY-e.h0-e.up,e.w-12,e.up); } spr('props_8',e.x+e.w/2,GY-e.h0+14,34); }
  for(const e of L.e) if(e.k==='track'&&vis(e)){ ctx.fillStyle='#fffefa'; ctx.strokeStyle='#4a3b5c'; ctx.lineWidth=2.5; ctx.fillRect(e.x,GY-e.up-40,e.w,e.up+40+90); ctx.strokeRect(e.x,GY-e.up-40,e.w,e.up+40+90); ctx.fillStyle=STR[e.c]+'55'; ctx.fillRect(e.x+2,GY-e.rise-34,e.w-4,34); ctx.setLineDash([7,6]); ctx.strokeStyle='#8c7da0'; ctx.beginPath(); ctx.moveTo(e.x,GY-18); ctx.lineTo(e.x+e.w,GY-18); ctx.stroke(); ctx.setLineDash([]); }
  for(const s of L.s){ if(!vis(s)) continue; const a=active(s);
    if(s.k==='g') block(L.world,s.x,s.y,s.w,s.h,s.nl,s.nr); else if(s.k==='p'||s.k==='mover') block(L.world,s.x,s.y,s.w,36);
    else if(s.k==='crystal'){ ctx.globalAlpha=a?1:.18; const g=ctx.createLinearGradient(0,s.y,0,s.y+34); g.addColorStop(0,'#eaffff'); g.addColorStop(1,'#35c3cf'); ctx.fillStyle=g; ctx.strokeStyle='#0c4a5c'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(s.x,s.y); ctx.lineTo(s.x+s.w,s.y); const n=Math.round(s.w/28); for(let q=n;q>=0;q--) ctx.lineTo(s.x+s.w*(q/n),s.y+(q%2?34:16)); ctx.closePath(); if(a) ctx.fill(); else ctx.setLineDash([6,6]); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha=1; }
    else if(s.k==='ice'){ ctx.globalAlpha=a?.92:.12; const g=ctx.createLinearGradient(s.x,0,s.x+s.w,0); g.addColorStop(0,'#e9ffff'); g.addColorStop(1,'#66cfe0'); ctx.fillStyle=g; ctx.strokeStyle='#0c4a5c'; ctx.lineWidth=3; rr(s.x,s.y,s.w,s.h,8); ctx.fill(); ctx.stroke(); ctx.strokeStyle='#ffffffd0'; ctx.beginPath(); ctx.moveTo(s.x+10,s.y+16); ctx.lineTo(s.x+10,s.y+s.h*.55); ctx.moveTo(s.x+22,s.y+16); ctx.lineTo(s.x+22,s.y+s.h*.3); ctx.stroke(); ctx.globalAlpha=1; }
    else if((s.k==='salt'||s.k==='tur')&&a){ const c=s.k==='salt'?['#ffffff','#d5e6f2','#7d97ab','เกลือ']:['#f8b02c','#e98a12','#7a3f08','ขมิ้น']; const bh=s.h/4; for(let r=0;r<4;r++){ if(r<4-Math.ceil(s.hp*4/3)) continue; ctx.fillStyle=r%2?c[1]:c[0]; ctx.strokeStyle=c[2]; ctx.lineWidth=2.5; rr(s.x+(r%2?3:0),s.y+r*bh,s.w-(r%2?6:0),bh-2,7); ctx.fill(); ctx.stroke(); } label(c[3],s.x+s.w/2,s.y+s.h-22,c[2]); }
    else if(s.k==='strip'){ ctx.fillStyle=STR[s.c]; ctx.strokeStyle='#241a33'; ctx.lineWidth=2.5; rr(s.x-6,s.y,s.w+12,22,11); ctx.fill(); ctx.stroke(); ctx.fillStyle='#ffffff80'; rr(s.x+4,s.y+4,s.w-8,5,3); ctx.fill(); }
  }
  for(const e of L.e){ if(e.gone||!vis(e)) continue; const cx=e.x+(e.w||0)/2, by=e.y+(e.h||0), bob=Math.sin(G.t*3+e.x)*5;
    switch(e.k){
     case 'coin': spr('props_0',cx,by,28,false,0,Math.max(.15,Math.abs(Math.cos(G.t*2.6+e.x*.01)))); break;
     case 'heart': spr('props_2',cx,by+bob,34); break;
     case 'card': glow(cx,by-20+bob,38,'#8fe0ff'); spr('props_1',cx,by+bob,40); break;
     case 'item': glow(cx,by-28+bob,50,'#ffe27a'); spr('items_'+e.pic,cx,by+bob,56); break;
     case 'flag': spr('props_3',cx+10,by,e.up?92:72); if(!e.up){ ctx.fillStyle='#ffffff66'; } break;
     case 'spike': for(let q=0;q<e.w;q+=60) spr('props_6',e.x+q+30,by+2,38); break;
     case 'spring': spr('props_7',cx,by+4,66,false,0,1+(e.sq||0)*.8,1-(e.sq||0)*1.4); break;
     case 'lever': spr('props_5',cx,by+3,62,L.hot); if(G.near===e) hint(cx,e.y-16,L.hot?'ทำให้เย็น':'ทำให้ร้อน'); break;
     case 'mirror': if(e.pool.run&&e.pool.dry<1){ ctx.fillStyle='#ffe98a66'; ctx.beginPath(); ctx.moveTo(cx,by-50); ctx.lineTo(e.pool.x,GY+30); ctx.lineTo(e.pool.x+e.pool.w,GY+30); ctx.fill(); } spr('props_9',cx,by+3,84); if(G.near===e&&!e.pool.run) hint(cx,e.y-16,'ฉายแสง'); break;
     case 'potion': glow(cx,by-24+bob,40,e.s==='water'?'#7cc8ff':'#ffb866'); spr(e.s==='water'?'props_12':'props_13',cx,by+bob,54); break;
     case 'ici': if(e.st<3){ const j=e.st===1?rnd(-2,2):0; ctx.fillStyle='#c4f6ff'; ctx.strokeStyle='#0c4a5c'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(e.x+j,e.y); ctx.lineTo(e.x+e.w+j,e.y); ctx.lineTo(cx+j,e.y+e.h); ctx.closePath(); ctx.fill(); ctx.stroke(); } break;
     case 'foe': ctx.globalAlpha=e.dead?Math.max(0,e.dead/.35):1; spr('enemies_'+L.world,cx,by+4,e.h+14,e.v>0,0,1,e.dead?.4:1+Math.sin(G.t*9+e.x)*.03); if(e.fl){ ctx.globalAlpha=.6; ctx.globalAlpha=1; } ctx.globalAlpha=1; break;
     case 'portal': { const ok=L.got>=L.need; ctx.globalAlpha=ok?1:.6; if(ok) glow(cx,by-80,110,'#7fd8ff'); spr('props_4',cx,by+6,170); ctx.globalAlpha=1; break; }
     case 'sign': spr('props_14',cx,by+3,70); break;
     case 'npc': spr('folk_'+e.i,cx,by+4,G.img['folk_0']?112*G.img['folk_'+e.i].height/G.img['folk_0'].height:112,false,0,1,1+Math.sin(G.t*2.4)*.015); break;
    } }
  if(B) drawBoss(B);
  for(const b of shots) drawShot(b);
  // ผู้เล่น
  if(!(P.inv>0&&P.hurtT<=0&&Math.floor(G.t*14)%2)){ let f=0; if(P.hurtT>0) f=7; else if(P.castT>0) f=6; else if(!P.ground) f=P.vy<60?4:5; else if(Math.abs(P.vx)>30) f=[1,2,3,2][Math.floor(P.anim)%4];
    const sq=P.ground&&f===0?1+Math.sin(G.t*3)*.012:1; sprS(G.hero+'_'+f,P.x+P.w/2,P.y+P.h+4,.43,P.face<0,0,1,sq); if(P.glide){ ctx.strokeStyle='#ffffffb0'; ctx.lineWidth=5; ctx.beginPath(); ctx.arc(P.x+P.w/2,P.y-4,34,Math.PI*1.1,Math.PI*1.9); ctx.stroke(); } }
  if(G.beam>0){ G.beam-=dt; const y=P.y+30,x=P.x+P.w/2+30; ctx.strokeStyle='#8fe3ff'; ctx.lineWidth=26*G.beam/.7; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(B?B.x:x+600,B?GY-B.h*.5:y); ctx.stroke(); ctx.strokeStyle='#fff'; ctx.lineWidth=11*G.beam/.7; ctx.stroke(); }
  spr(B&&B.orb?'drop_1':P.hp<=2?'drop_2':'drop_0',G.dx+18,G.dy+44,50,P.face<0);
  for(const p of parts){ ctx.globalAlpha=Math.max(0,p.t/p.life); ctx.fillStyle=p.c; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,7); ctx.fill(); } ctx.globalAlpha=1;
  for(const t of texts){ ctx.globalAlpha=Math.min(1,t.t); label(t.txt,t.x,t.y,'#241a33',20); ctx.globalAlpha=1; }
};
function glow(x,y,r,c){ const g=ctx.createRadialGradient(x,y,2,x,y,r); g.addColorStop(0,c+'cc'); g.addColorStop(1,c+'00'); ctx.fillStyle=g; ctx.fillRect(x-r,y-r,r*2,r*2); }
function label(t,x,y,c,sz=16){ ctx.font=`600 ${sz}px Mitr, "Leelawadee UI", Tahoma, sans-serif`; ctx.textAlign='center'; ctx.lineWidth=5; ctx.lineJoin='round'; ctx.strokeStyle='#fff'; ctx.strokeText(t,x,y); ctx.fillStyle=c; ctx.fillText(t,x,y); }
function hint(x,y,t){ const T=(G.touch?'':'E  ')+t; ctx.font='600 16px Mitr, "Leelawadee UI", Tahoma, sans-serif'; const w=ctx.measureText(T).width+26; ctx.fillStyle='#241a33'; rr(x-w/2,y-26,w,32,10); ctx.fill(); ctx.fillStyle='#ffd447'; ctx.textAlign='center'; ctx.fillText(T,x,y-4); }
function drawShot(b){ if(b.me){ ctx.fillStyle=b.k==='eth'?'#ff9a2e':b.k==='water'?'#3aa3ff':'#8fdcff'; ctx.strokeStyle='#fff'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,7); ctx.fill(); ctx.stroke(); return; }
  ctx.save(); ctx.translate(b.x,b.y); ctx.strokeStyle='#241a33'; ctx.lineWidth=2.5; ctx.fillStyle=b.c;
  if(b.k==='steam'){ for(let i=0;i<4;i++){ ctx.globalAlpha=.9; ctx.beginPath(); ctx.arc(i*13-6,Math.sin(G.t*12+i)*5,b.r-i*3,0,7); ctx.fillStyle='#fff'; ctx.fill(); } ctx.globalAlpha=1; }
  else if(b.k==='ici'){ ctx.beginPath(); ctx.moveTo(-14,-34); ctx.lineTo(14,-34); ctx.lineTo(0,22); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  else if(b.k==='salt'||b.k==='ice'){ ctx.rotate(G.t*6); ctx.beginPath(); ctx.rect(-b.r*.8,-b.r*.8,b.r*1.6,b.r*1.6); ctx.fill(); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(0,0,b.r,0,7); ctx.fill(); ctx.stroke(); ctx.fillStyle='#ffffff70'; ctx.beginPath(); ctx.arc(-5,-5,4,0,7); ctx.fill(); }
  ctx.restore(); }
function drawBoss(B){ for(const h of B.haz){ if(h.t<h.warn){ if(h.t>0&&Math.floor(h.t*10)%2){ ctx.fillStyle='#ff3b3b99'; ctx.beginPath(); ctx.ellipse(h.x+h.w/2,GY,h.w/2,8,0,0,7); ctx.fill(); } } else if(h.hh>2){ const c=h.k==='tent'?['#241533','#e63f97']:['#e2962a','#7a4210']; ctx.fillStyle=c[0]; ctx.strokeStyle=h.k==='tent'?'#0f0818':'#5a300a'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(h.x+8,GY+6); ctx.quadraticCurveTo(h.x+4,GY-h.hh*.6,h.x+h.w*.5,GY-h.hh); ctx.quadraticCurveTo(h.x+h.w-2,GY-h.hh*.6,h.x+h.w-8,GY+6); ctx.fill(); ctx.stroke(); ctx.fillStyle=c[1]; ctx.beginPath(); ctx.arc(h.x+h.w*.5,GY-h.hh+12,6,0,7); ctx.fill(); } }
  const f=B.atk>0||B.hurtT>0?1:0; let a=1; if(B.dead) a=Math.max(0,1-B.dead/2.4); ctx.globalAlpha=a; const j=B.hurtT>0?rnd(-9,9):0; const im=G.img[`boss${B.id}_${f}`]; if(im) spr(`boss${B.id}_${f}`,B.x+j,GY+8,im.height*B.h/520,false,0,1,1+Math.sin(G.t*3.4)*.018);
  if(B.flash>0||B.hurtT>.6){ ctx.globalAlpha=.35*a; glow(B.x,GY-B.h*.5,B.h*.7,'#ffffff'); } ctx.globalAlpha=1;
  if(B.orb){ const o=B.orb,b=Math.sin(G.t*4)*6; glow(o.x+24,o.y+24+b,70,'#9fe6ff'); spr('props_10',o.x+24,o.y+54+b,64); } }
})();
