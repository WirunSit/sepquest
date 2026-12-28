// บอทค้นหาเส้นทาง: พิสูจน์ว่าด่านผ่านได้ และเก็บอุปกรณ์/การ์ดได้ครบ   node test/bot.cjs <world 0-5>
global.window=global; require('../docs/js/content.js'); require('../docs/js/engine.js'); require('../docs/js/levels.js');
const w=+process.argv[2], limit=+(process.argv[3]||75)*1000, BEAM=70, t0=Date.now();
G.maxHp=99; G.abil={dj:w>=1,glide:w>=3}; G.paused=false; let exit=false; G.on.exit=()=>exit=true;
G.load(LEVEL(w)); 
const snap=()=>structuredClone({L:G.L,P:G.P,t:G.t}), put=s=>{const c=structuredClone(s);G.L=c.L;G.P=c.P;G.t=c.t;G.shots().length=0;};
const A=[{r:1},{r:1,j:1},{l:1},{l:1,j:1},{},{j:1},{e:1},{r:1,f:1},{q:1}];
const targets=()=>G.L.e.filter(e=>(e.k==='item'||e.k==='card')&&!e.gone).map(e=>e.x);
function score(){ const T=targets(), n=T.length?Math.min(...T):1e9; const P=G.P; let s=P.x<n+40?P.x:n+40-(P.x-n-40)*.8; 
  const all=G.L.e.filter(e=>(e.k==='item'||e.k==='card')); s+=all.filter(e=>e.gone).length*260;
  const tg=G.L.e.find(e=>(e.k==='item'||e.k==='card')&&!e.gone&&e.x===n); if(tg&&Math.abs(P.x-n)<420) s+=Math.max(0,300-Math.abs(P.y-tg.y))*.35;
  for(const p of G.L.pools) if(p.run) s+=120; for(const o of G.L.s) if(o.hp!==undefined) s+=(3-Math.max(0,o.hp))*50;
  s-=(99-P.hp)*60; if(G.L.done) s+=9999; return s; }
const key=()=>{const P=G.P;return [Math.round(P.x/26),Math.round(P.y/34),G.L.hot|0,P.sol,G.L.got,Math.sign(Math.round(P.vy/250)),P.air].join()};
let last=Date.now(), beam=[{s:snap(),v:0,d:0,par:null,a:-1}],best=0,step=0,done=null;const seen=new Map();
while(!done&&Date.now()-t0<limit&&Date.now()-last<12000){ step++; const next=new Map();
  for(const n of beam) for(let a=0;a<A.length;a++){ if(a===8&&w<4) continue; put(n.s); exit=false; const k=A[a];
    for(let i=0;i<15&&!exit;i++){ G.keys={l:k.l|0,r:k.r|0,j:k.j|0,f:k.f|0}; if(i===0){ if(k.j)G.press.j=true; if(k.e)G.press.e=true; if(k.q)G.press.q=true; } G.step(1/60); }
    const v=score(), kk=key(); if(v>best+5){best=v;last=Date.now()} if(exit){ done={d:step,hp:G.P.hp,par:n,a}; break; }
    const visits=seen.get(kk)||0; const o={s:null,v:v-visits*6,d:step}; const old=next.get(kk); if(!old||old.v<o.v){ o.s=snap(); next.set(kk,o);} }
  beam=[...next.values()].sort((a,b)=>b.v-a.v).slice(0,BEAM); for(const b of beam){ const P=b.s.P; const kk=[Math.round(P.x/26),Math.round(P.y/34),b.s.L.hot|0,P.sol,b.s.L.got,Math.sign(Math.round(P.vy/250)),P.air].join(); seen.set(kk,(seen.get(kk)||0)+1); } }
const secs=((Date.now()-t0)/1000).toFixed(0);
if(done){ const left=targets().length; console.log(`world ${w+1}: PASS width ${G.L.w}px, bot play time ${(done.d*.25).toFixed(0)}s, items ${G.L.got}/${G.L.need}, missed ${left}, hearts lost ${99-done.hp} (${secs}s)`); process.exitCode=left?1:0; }
else { const b=beam[0].s; G.L=b.L; console.log(`world ${w+1}: STUCK at x=${b.P.x|0}/${b.L.w} y=${b.P.y|0} got ${b.L.got} next target x=${Math.min(...targets())} hot=${b.L.hot} sol=${b.P.sol} (${secs}s)`); process.exitCode=1; }
