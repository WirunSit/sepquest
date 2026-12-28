/* ภาพอุปกรณ์ห้องทดลองแบบสมจริง: ภาพถ่ายจำลอง (webp) ซ้อนกับของเหลว เปลวไฟ และผลึกที่ขยับได้ใน SVG
   แก้วทุกใบเป็นภาพโปร่งใส ของเหลวจึงวาดไว้ข้างหลังแก้วเสมอ  ตัวเลขสัดส่วนวัดจากขอบในของภาพจริง */
(function(){
const cl=(v,a,b)=>v<a?a:v>b?b:v, f1=v=>(+v).toFixed(1);
const IMG=['rlab','rbeach','rfact','rcond_0',...[0,1,2,3,4].map(i=>'rglass_'+i),...[0,1,2,3,4,5].flatMap(i=>['rware_'+i,'rmatter_'+i,'rmach_'+i]),...[0,1,2,3].flatMap(i=>['rflame_'+i,'rcrys_'+i]),...Array.from({length:12},(_,i)=>'rtools_'+i)];
let ready=null; const keep={}; // เก็บภาพไว้ในหน่วยความจำ เปลี่ยนฉากแล้วไม่วาบ
const A=window.LA={
 /* โหลดภาพล่วงหน้าครั้งเดียว */
 load(){ return ready=ready||Promise.all(IMG.map(n=>new Promise(r=>{ const i=new Image(); i.onload=i.onerror=()=>r(); i.src=UI.src(n); keep[n]=i }))) },
 wait(ms=6000){ return Promise.race([A.load(),new Promise(r=>setTimeout(r,ms))]) },
 decoded:n=>Promise.race([(keep[n]?.decode?.()||Promise.resolve()).catch(()=>{}),new Promise(r=>setTimeout(r,600))]),
 defs:`<defs>
  <radialGradient id="gSh"><stop offset="0" stop-color="#000" stop-opacity=".62"/><stop offset=".55" stop-color="#000" stop-opacity=".34"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <radialGradient id="gHot"><stop offset="0" stop-color="#ffb347" stop-opacity=".75"/><stop offset=".5" stop-color="#ff8a2a" stop-opacity=".25"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient>
  <radialGradient id="gSt"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".6" stop-color="#eef8fb" stop-opacity=".26"/><stop offset="1" stop-color="#eef8fb" stop-opacity="0"/></radialGradient>
  <radialGradient id="gDr" cx=".38" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#bfe6f7"/><stop offset="1" stop-color="#5fa9cf"/></radialGradient>
  <radialGradient id="gSun"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffe680"/><stop offset=".6" stop-color="#ffd447" stop-opacity=".45"/><stop offset="1" stop-color="#ffd447" stop-opacity="0"/></radialGradient>
  <linearGradient id="gW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe9fa" stop-opacity=".62"/><stop offset="1" stop-color="#4fa9d8" stop-opacity=".8"/></linearGradient>
  <linearGradient id="gSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".22" stop-color="#fff" stop-opacity=".16"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".26"/></linearGradient>
  <linearGradient id="gPap" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9e5da"/><stop offset=".12" stop-color="#fbf9f2"/><stop offset=".8" stop-color="#fffdf7"/><stop offset="1" stop-color="#ddd8ca"/></linearGradient>
  <linearGradient id="gRul" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9ad"/><stop offset=".5" stop-color="#f7cf74"/><stop offset="1" stop-color="#d9a544"/></linearGradient>
  <linearGradient id="gMet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f7f9"/><stop offset=".45" stop-color="#9aa6ae"/><stop offset="1" stop-color="#dfe5e8"/></linearGradient>
  <linearGradient id="gFoam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfdfb"/><stop offset="1" stop-color="#cfd3d2"/></linearGradient>
  <linearGradient id="gWood" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#8a5a2c"/><stop offset=".3" stop-color="#b98146"/><stop offset=".55" stop-color="#9c6a35"/><stop offset="1" stop-color="#6f451f"/></linearGradient>
  <linearGradient id="gPane" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9fbff" stop-opacity=".9"/><stop offset=".4" stop-color="#bfeaf6" stop-opacity=".45"/><stop offset=".6" stop-color="#ffffff" stop-opacity=".85"/><stop offset="1" stop-color="#bfe6f0" stop-opacity=".6"/></linearGradient>
  <filter id="fSoft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3"/></filter></defs>`,
 im:(n,x,y,w,h,a='')=>`<image href="${UI.src(n)}" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" preserveAspectRatio="none" ${a}/>`,
 shade:(x,y,rx,ry=rx*.17)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#gSh)"/>`,
 /* ฉากหลัง: เส้นขอบโต๊ะอยู่ที่ y=300 */
 bg:n=>({rlab:[-470,-505,1900,1267],rbeach:[-470,-523,1900,1267],rfact:[-470,-485,1900,1267]})[n],
 /* ตะเกียง: x กึ่งกลาง, yb ก้นตะเกียง, h สูง, fh ความสูงเปลวไฟเต็มที่ */
 lamp(x,yb,h,fh,id='fl'){ const w=h*.705, y=yb-h, fw=fh*.36; return A.shade(x,yb-3,w*.62)+A.im('rware_1',x-w/2,y,w,h)+`<g transform="translate(${x} ${y+h*.075})"><g id="${id}" transform="scale(0)"><ellipse cx="0" cy="${-fh*.5}" rx="${fh*.9}" ry="${fh*.9}" fill="url(#gHot)"/><g class="flm">${[0,1,2,3].map(i=>A.im('rflame_'+i,-fw/2,-fh,fw,fh,`style="animation-delay:${-i*.13}s"`)).join('')}</g></g></g>`; },
 flame(U,h,id='#fl'){ const f=U.$(id); if(f){ const s=h<=1?0:.42+h/100*.58; f.setAttribute('transform',`scale(${f1(s*10)/10} ${f1(s*10)/10})`); } },
 tripod(x,yb,w){ const y=yb-w; return A.shade(x,yb-4,w*.56,w*.1)+A.im('rware_2',x-w/2,y,w,w); },
 stand:(px,yb,h,flip)=>{ const w=h*.688,x=px-w*.31; return A.shade(px+w*.12,yb-4,w*.52,w*.09)+A.im('rware_5',x,yb-h,w,h); },
 /* ถ้วยกระเบื้อง: มีเกลือ (slt) และผิวน้ำ (wat) ที่เปลี่ยนได้ */
 dish(cx,yb,w){ const h=w*.548,x=cx-w*.515,y=yb-h; A._d={cx,x,y,w,h};
   return A.im('rware_0',x,y,w,h)+`<clipPath id="cDish"><ellipse cx="${x+w*.53}" cy="${y+h*.32}" rx="${w*.435}" ry="${h*.285}"/></clipPath><g clip-path="url(#cDish)"><g id="slt" opacity="0"><ellipse cx="${x+w*.525}" cy="${y+h*.42}" rx="${w*.3}" ry="${h*.13}" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="3 5 9 4" opacity=".7"/>${A.im('rmatter_0',x+w*.27,y+h*.2,w*.5,h*.36)}</g><g id="wat"></g></g>`; },
 dishWater(U,p){ const {x,y,w,h}=A._d, g=U.$('#wat'); if(!g) return; if(p<=0){ if(g.innerHTML) g.innerHTML=''; return } const k=Math.pow(p/100,.62), rx=w*(.12+.31*k), ry=h*(.07+.2*k), cy=y+h*(.45-.12*k), cx=x+w*.528;
   if(!g.firstChild) g.innerHTML=`<ellipse fill="url(#gW)"/><ellipse fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2"/><ellipse fill="url(#gSt)"/>`;
   const [a,b,c]=g.children, S=(e,X,Y,R,r)=>{ e.setAttribute('cx',f1(X)); e.setAttribute('cy',f1(Y)); e.setAttribute('rx',f1(R)); e.setAttribute('ry',f1(r)) }; S(a,cx,cy,rx,ry); S(b,cx,cy,rx,ry); S(c,cx-rx*.35,cy-ry*.35,rx*.42,ry*.3); },
 rod:(x1,y1,x2,y2)=>`<g stroke-linecap="round"><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#9fc3cf" stroke-width="9" opacity=".75"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#e9f8fc" stroke-width="5" opacity=".8"/><path d="M${x1-1.5} ${y1-1.5}L${x2-1.5} ${y2-1.5}" stroke="#fff" stroke-width="2"/></g>`,
 /* บีกเกอร์: กรอบใน x 12.5–94.5% ก้น 97% */
 beaker(cx,yb,w){ const h=w*1.213,x=cx-w*.535,y=yb-h; A._b={x,y,w,h,l:x+w*.128,r:x+w*.944,b:y+h*.965}; const {l,r,b}=A._b, m=(l+r)/2, R=(r-l)/2, t=y+h*.3, e=h*.032;
   return A.shade(cx,yb-3,w*.55)+`<clipPath id="cBk"><path d="M${l} ${y}V${b-h*.08}Q${l} ${b} ${l+w*.09} ${b}H${r-w*.09}Q${r} ${b} ${r} ${b-h*.08}V${y}Z"/></clipPath><g clip-path="url(#cBk)"><path d="M${l} ${t}A${R} ${e} 0 0 0 ${r} ${t}V${b+4}H${l}Z" fill="url(#gW)"/><ellipse cx="${m}" cy="${t}" rx="${R}" ry="${e}" fill="#dff5fd" opacity=".75"/><g id="und"></g><g id="cry"></g><rect x="${l}" y="${t}" width="${r-l}" height="${b-t}" fill="url(#gSide)" opacity=".5"/></g>`+A.im('rglass_0',x,y,w,h); },
 meter:(x,y,px,py)=>`<path d="M${x+20} ${y+74}C${x-6} ${y+110} ${px+34} ${py-70} ${px} ${py-20}V${py+70}" fill="none" stroke="#1c2226" stroke-width="5" stroke-linecap="round"/><path d="M${px} ${py-10}V${py+80}" stroke="url(#gMet)" stroke-width="6" stroke-linecap="round"/><path d="M${px-1} ${py-10}V${py+80}" stroke="#dfe6ea" stroke-width="3" stroke-linecap="round"/><g id="tt"><rect x="${x}" y="${y}" width="130" height="80" rx="13" fill="#e9edef"/><rect x="${x}" y="${y}" width="130" height="80" rx="13" fill="url(#gSide)" opacity=".5"/><rect x="${x+9}" y="${y+9}" width="112" height="62" rx="7" fill="#0c2a2c"/><text x="${x+65}" y="${y+31}" class="gt" style="stroke:none;font-size:14px" text-anchor="middle">อุณหภูมิ</text><text x="${x+65}" y="${y+62}" class="gb tv" style="fill:#8ff5d2" text-anchor="middle">20 °C</text></g>`,
 /* ขวดรูปกรวย: คืนพิกัดขอบในที่ความสูงใด ๆ */
 cone(cx,yb,h){ const w=h*.6815; const o={cx,yb,h,w,y:yb-h,x:cx-w/2,b:yb-h*.03}; o.hw=Y=>{ const p=(Y-o.y)/h; return p<.27?w*.17:p>.9?w*.475:w*(.17+(p-.27)/.63*.305) }; return o; },
 conePath(o,Y){ const a=o.hw(Y),b=o.w*.475,e=Math.max(1.5,a*.09); return `M${f1(o.cx-a)} ${f1(Y)}A${f1(a)} ${f1(e)} 0 0 0 ${f1(o.cx+a)} ${f1(Y)}L${f1(o.cx+b)} ${f1(o.y+o.h*.9)}Q${f1(o.cx+b)} ${f1(o.b)} ${f1(o.cx+b*.8)} ${f1(o.b)}H${f1(o.cx-b*.8)}Q${f1(o.cx-b)} ${f1(o.b)} ${f1(o.cx-b)} ${f1(o.y+o.h*.9)}Z` },
 /* ขวดสกัด: id สำหรับเปลี่ยนสีและเอียง ผิวของเหลวอยู่ในแนวราบเสมอ */
 flask(cx,yb,h,c,lab,id='q',bits='rmatter_2'){ const o=A.cone(cx,yb,h), s=o.y+h*.56, py=yb; return A.shade(cx,yb-4,o.w*.6)+`<g id="${id}T"><clipPath id="${id}C"><path d="${A.conePath(o,o.y+h*.2)}"/></clipPath><g clip-path="url(#${id}C)"><g id="${id}L" data-p="${cx} ${s}"><rect x="${cx-h}" y="${s}" width="${h*2}" height="${h}" fill="${c}" id="${id}F" opacity=".86"/><rect x="${cx-h}" y="${s}" width="${h*2}" height="5" fill="#fff" opacity=".45"/></g><g id="${id}B">${A.im(bits,cx-o.w*.33,o.b-h*.17,o.w*.66,h*.18)}</g><rect x="${o.x}" y="${o.y}" width="${o.w}" height="${h}" fill="url(#gSide)" opacity=".7"/></g>${A.im('rglass_1',o.x,o.y,o.w,h)}</g>${lab?`<text x="${cx}" y="${yb+24}" class="gt" text-anchor="middle">${lab}</text>`:''}`; },
 flaskSet(U,cx,yb,c,t,id='q'){ U.$('#'+id+'T').setAttribute('transform',`rotate(${t} ${cx} ${yb})`); const l=U.$('#'+id+'L'); l.setAttribute('transform',`rotate(${-t} ${l.dataset.p})`); U.$('#'+id+'F').setAttribute('fill',c); },
 /* ชุดกลั่น */
 D:(()=>{ const a=15.5*Math.PI/180, s=[345,124], L=400, H=L*330/1107; const at=(u,v)=>[s[0]+u*L*Math.cos(a)-v*H*Math.sin(a), s[1]+u*L*Math.sin(a)+v*H*Math.cos(a)]; return {a:15.5,s,L,H,at,p1:at(.805,.5),p2:at(.173,-.5),end:at(1,0)} })(),
 distil(){ const D=A.D,[ex,ey]=D.end,[ax,ay]=D.p1,[bx,by]=D.p2, tube=(d,id)=>`<g fill="none" stroke-linecap="round"><path d="${d}" stroke="#7d5a34" stroke-width="13"/><path d="${d}" stroke="#d2a878" stroke-width="9"/><path d="${d}" stroke="#ffe9cc" stroke-width="2.5" opacity=".7"/><path id="${id}" d="${d}" stroke="#8fdcff" stroke-width="5" stroke-dasharray="10 16" opacity="0"/></g>`;
   const o=A.cone(760,394,132); A._r=o;
   const back=`<clipPath id="cBack"><rect x="-500" y="-500" width="2000" height="801"/></clipPath><g clip-path="url(#cBack)">${tube(`M${f1(bx)} ${f1(by+4)}C${f1(bx+12)} ${by-44} ${bx+70} ${by-46} ${bx+84} ${by+20}C${bx+100} ${by+100} ${bx+66} 230 ${bx+78} 320`,'hz2')}${tube(`M${f1(ax)} ${f1(ay-4)}C${ax-8} ${ay+22} ${ax-6} ${ay+30} ${ax-4} 330`,'hz1')}</g>`;
   return { base:A.stand(112,384,368)+A.stand(556,372,262),
    lamp:A.tripod(266,394,172)+A.lamp(266,394,88,44),
    cond:back+`<g transform="rotate(${D.a} ${D.s})"><rect x="${D.s[0]+D.L*.135}" y="${D.s[1]-D.H*.155}" width="${D.L*.72}" height="${D.H*.31}" rx="14" fill="#7fd0f5" opacity=".35" id="jk"/>${A.im('rcond_0',D.s[0],D.s[1]-D.H/2,D.L,D.H)}</g>`,
    recv:A.shade(760,391,56)+`<path id="dst" fill="url(#gW)"/><g fill="none" stroke-linecap="round"><path d="M${ex-10} ${ey-3}C${ex+18} ${ey+4} 760 ${ey+6} 760 ${ey+34}V${ey+66}" stroke="#bfe6f1" stroke-width="12" opacity=".5"/><path d="M${ex-10} ${ey-3}C${ex+18} ${ey+4} 760 ${ey+6} 760 ${ey+34}V${ey+66}" stroke="#0f3b40" stroke-width="7" opacity=".35"/><path d="M${ex-8} ${ey-8}C${ex+20} ${ey-2} 765 ${ey+2} 765 ${ey+34}V${ey+64}" stroke="#fff" stroke-width="2" opacity=".85"/></g>`+A.im('rglass_1',o.x,o.y,o.w,o.h),
    flask:`<clipPath id="cBulb"><circle cx="266" cy="199" r="51"/></clipPath><g clip-path="url(#cBulb)"><g id="brine"><rect x="210" y="190" width="112" height="80" fill="url(#gW)"/><ellipse cx="266" cy="190" rx="50" ry="6" fill="#e3f6fd" opacity=".8"/></g>${A.im('rmatter_5',247,232,38,17)}<g id="bub"></g></g>${A.im('rglass_2',211.6,62,151,190)}`,
    thermo:`<path d="M266 12V98" stroke="#fff" stroke-width="6" opacity=".35"/><path id="hg" d="M266 104V92" stroke="#e8202c" stroke-width="3.6" stroke-linecap="round"/><circle cx="266" cy="105.5" r="4.6" fill="#e8202c"/>${A.im('rglass_4',259,3,14,109)}<path d="M269 20h6M269 32h4M269 44h6" stroke="#fff" stroke-width="1.4" opacity=".9"/>${A.im('rmatter_4',253,47,26,28)}` }; },
 /* ถังโครมาโทกราฟี */
 tank:pap=>A.shade(480,378,160,18)+`<g id="lqb"></g><g id="pap">${pap}</g><g id="lqf"></g>`+A.im('rglass_3',342.5,82,275,297),
 tankLv(U,lv){ const y=366-lv; U.$('#lqb').innerHTML=lv?`<rect x="363" y="${y}" width="234" height="${lv}" fill="url(#gW)" opacity=".55"/>`:''; U.$('#lqf').innerHTML=lv?`<rect x="363" y="${y}" width="234" height="${lv}" fill="#7cc7ea" opacity=".34"/><path d="M363 ${y}H597" stroke="#fff" stroke-width="2.5" opacity=".85"/>`:''; },
 paper:(x,y,w,h)=>`<rect x="${x+4}" y="${y+5}" width="${w}" height="${h}" fill="#000" opacity=".16" rx="3"/><rect x="${x+2}" y="${y+2}" width="${w}" height="${h}" fill="#000" opacity=".16"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#gPap)"/>`,
 clip:(x,y)=>`<rect x="${x-13}" y="${y-9}" width="26" height="17" rx="3" fill="url(#gMet)" stroke="#5c676d" stroke-width="1"/>`,
 spot(cx,cy,rx,ry,c,o=1){ const id='s'+c.slice(1); return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}"/><stop offset=".55" stop-color="${c}" stop-opacity=".88"/><stop offset=".82" stop-color="${c}" stop-opacity=".45"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx*1.25)}" ry="${f1(ry*1.25)}" fill="url(#${id})" opacity="${o}"/>`; },
 /* โกร่งบดยา: ชิ้นขมิ้นเปลี่ยนจากชิ้นใหญ่ → ชิ้นเล็ก → เนื้อละเอียด */
 mortar:()=>A.shade(480,382,150,20)+A.im('rware_3',335,150,290,236)+`<clipPath id="cMo"><path d="M364 197V-60H740V110H596V197A116 39 0 0 1 364 197Z"/></clipPath><g clip-path="url(#cMo)"><g id="m0">${A.im('rmatter_1',400,128,160,95)}</g><g id="m1">${A.im('rmatter_2',392,148,176,86)}</g><g id="m2">${A.im('rmatter_3',388,166,184,72)}</g></g><g clip-path="url(#cMo)"><g id="pes"><g transform="rotate(27 496 226)">${A.im('rware_4',462,18,68,210)}</g></g></g>`,
 mortarSet(U,g){ const a=cl(1-(g-.2)/.22,0,1), c=cl((g-.62)/.25,0,1), b=Math.min(1-a*.9,1-c); [a,g<.05?0:b,c].forEach((o,i)=>U.$('#m'+i).setAttribute('opacity',f1(o*10)/10)); },
 /* ฟองเดือด */
 bubbles(U,n,cx,rx,y0,y1,dt,rate){ const g=U.$('#bub'); if(!g) return; const T=(A._t=(A._t||0)+dt*(.5+rate)); let h=''; if(rate>.02) for(let i=0;i<n*rate;i++){ const p=(T*(.7+(i*37%10)/14)+i*.37)%1, x=cx+Math.sin(i*12.9)*rx*(.35+.5*p); h+=`<circle cx="${f1(x)}" cy="${f1(y1+(y0-y1)*p)}" r="${f1(1.5+p*3.2)}" fill="#fff" fill-opacity=".28" stroke="#fff" stroke-opacity=".8"/>`; } g.innerHTML=h; }
};
})();
