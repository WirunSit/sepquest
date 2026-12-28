/* สร้างด่านแบบต่อชิ้น: seg = ชิ้นพื้นล่าสุด ตำแหน่ง dx นับจากขอบซ้ายของชิ้นนั้น, up = ความสูงจากพื้นปกติ */
(function(){
const GY=440;
function build(world,need,fn){
  const L={world,need,w:0,s:[],e:[],liq:[],pools:[],sx:90}; let x=0,seg={x:0,w:0,h:0};
  const at=(dx,up,w,h)=>({x:seg.x+dx,y:GY-up-h,w,h});
  const b={
   g(w,h=0){ seg={x,w,h}; const pv=L.s.findLast(s=>s.k==='g'&&s.x+s.w===x&&s.y===GY-h); if(pv) pv.nr=1; L.s.push({k:'g',full:true,x,y:GY-h,w,h:300+h,nl:!!pv}); x+=w; L.w=x; return b },
   gap(w){ seg={x,w,h:0}; L.liq.push({x,w}); x+=w; L.w=x; return b },
   plat(dx,up,w){ L.s.push({k:'p',x:seg.x+dx,y:GY-up,w,h:36}); return b },
   crystal(dx,up,w){ L.s.push({k:'crystal',x:seg.x+dx,y:GY-up,w,h:30}); return b },
   ice(dx,h){ L.s.push({k:'ice',full:true,x:seg.x+dx,y:GY-seg.h-h,w:46,h}); return b },
   wall(dx,k,h=190){ L.s.push({k,full:true,x:seg.x+dx,y:GY-seg.h-h,w:56,h,hp:3}); return b },
   mover(dx,up,w,rx,ry,sp=1.1,ph=0){ const X=seg.x+dx,Y=GY-up; L.s.push({k:'mover',x:X,y:Y,bx:X,by:Y,w,h:36,rx,ry,sp,ph}); return b },
   strip(dx,c,rise,ph=0,w=92){ const X=seg.x+dx; L.e.push({k:'track',x:X,y:GY,w,h:10,up:rise,rise,c}); L.s.push({k:'strip',x:X,y:GY-6,by:GY-6,w,h:22,c,rise,ph}); return b },
   pool(w){ const p={x,w,dry:0,run:0}; L.pools.push(p); const m=seg; L.e.push({k:'mirror',pool:p,x:m.x+m.w-86,y:GY-m.h-84,w:60,h:84}); L.s.push({k:'crust',pool:p,x,y:GY,w,h:60,full:true}); seg={x,w,h:0}; x+=w; L.w=x; return b },
   vent(dx,up,on=2.4,off=1.1,ph=0,h0=0){ L.e.push({k:'vent',x:seg.x+dx,y:GY-h0-20,w:92,h:20,up,on,off,ph,h0}); return b },
   coins(dx,up,n,arc=0){ for(let i=0;i<n;i++) L.e.push({k:'coin',x:seg.x+dx+i*42,y:GY-up-28-(arc?Math.sin(Math.PI*i/(n-1))*arc:0),w:28,h:28}); return b },
   foe(dx,a,c,v=70){ L.e.push({k:'foe',...at(dx,seg.h,70,56),a:seg.x+a,b:seg.x+c,v:-v,hp:2}); return b },
   card(i,dx,up){ L.e.push({k:'card',i,...at(dx,up+16,44,40)}); return b },
   item(i,dx,up=seg.h){ const pic=C.worlds[world].items[i][0]; L.e.push({k:'item',i,pic,...at(dx,up+14,52,56)}); return b },
   heart(dx,up){ L.e.push({k:'heart',...at(dx,up+14,34,34)}); return b },
   flag(dx){ L.e.push({k:'flag',...at(dx,seg.h,40,80)}); return b },
   spike(dx,w){ L.e.push({k:'spike',...at(dx,seg.h,w,36)}); return b },
   spring(dx,up=seg.h){ L.e.push({k:'spring',...at(dx,up,70,52)}); return b },
   lever(dx,up=seg.h){ L.e.push({k:'lever',...at(dx,up,54,60)}); return b },
   potion(s,dx,up=seg.h){ L.e.push({k:'potion',s,...at(dx,up+8,40,54)}); return b },
   ici(dx,n=1,gap=120){ for(let i=0;i<n;i++) L.e.push({k:'ici',x:seg.x+dx+i*gap,y:GY-400,y0:GY-400,w:34,h:70,st:0,floor:GY-seg.h}); return b },
   tip(dx,txt){ L.e.push({k:'tip',x:seg.x+dx,y:GY,txt}); return b },
   npc(dx){ L.e.push({k:'npc',i:C.worlds[world].npc,...at(dx,0,90,110)}); return b },
   portal(dx){ L.e.push({k:'portal',...at(dx,seg.h,150,165)}); return b },
  };
  fn(b); return L;
}
const LV=[
/* 1 ทะเลเกลือ: กระจกรวมแสงไล่น้ำ เหลือสะพานเกลือ (กระโดดจังหวะเดียว) */
()=>build(0,3,b=>{ b
 .g(900).npc(190).tip(60,'กด ← → เพื่อเดิน กด Space เพื่อกระโดด').coins(420,20,4).plat(620,95,150).coins(636,105,3)
 .gap(130).coins(0,60,4,60)
 .g(640).tip(20,'กด F เพื่อยิงหยดน้ำ หรือกระโดดเหยียบศัตรูก็ได้').foe(380,180,600).plat(200,100,140).card(0,248,100)
 .gap(150).coins(10,70,4,60)
 .g(520).tip(120,'น้ำเกลือขวางอยู่! ยืนใกล้กระจกแล้วกด E เพื่อฉายแสงไล่น้ำ').coins(140,20,4)
 .pool(470).coins(60,30,8)
 .g(620).item(0,170).foe(420,250,600).flag(60).plat(340,100,130).coins(350,110,3)
 .gap(420).plat(70,60,110).plat(250,105,110).coins(80,70,2).coins(262,115,2)
 .g(720,60).foe(300,120,480).foe(560,400,700,95).plat(220,165,130).plat(420,250,140).card(1,462,250)
 .g(300).heart(120,0).coins(80,20,4)
 .pool(560).coins(80,30,10)
 .g(620).item(1,420).spike(200,90).flag(60).coins(180,130,3,20)
 .gap(620).mover(60,40,120,60,0,1).mover(330,90,120,0,45,1.2).plat(480,70,110).coins(490,80,2)
 .g(560).foe(300,120,540,90).plat(180,100,120).plat(340,195,150).card(2,390,195)
 .gap(160).coins(10,70,4,60)
 .g(560).foe(260,120,440).item(2,360)
 .pool(430).coins(60,30,8)
 .g(900,40).flag(60).foe(300,180,560,100).plat(280,140,120).plat(440,230,140).card(3,488,230).coins(600,60,4).portal(720);
}),
/* 2 ถ้ำผลึก: คันโยกร้อน/เย็น สะพานผลึกกับกำแพงน้ำแข็ง พื้นลื่น */
()=>build(1,3,b=>{ b
 .g(860).npc(190).tip(60,'ได้รองเท้าไอน้ำแล้ว! กดกระโดดซ้ำกลางอากาศเพื่อกระโดดสองจังหวะ').coins(380,20,4).plat(520,180,160).coins(540,190,3)
 .gap(260).coins(40,90,5,70)
 .g(620).tip(20,'พื้นน้ำแข็งลื่น! กำแพงน้ำแข็งจะละลายเมื่อถ้ำร้อนขึ้น').lever(260).ice(480,300)
 .g(420).item(0,140).foe(260,120,400)
 .g(300).tip(0,'สะพานผลึกจะโผล่เมื่อเย็นลงเท่านั้น').lever(170)
 .gap(620).crystal(50,40,130).crystal(260,100,120).crystal(450,60,130).coins(70,50,2).coins(280,110,2).coins(470,70,2)
 .g(560).flag(60).ici(230,3,110).coins(210,20,6).card(0,480,0)
 .g(420,90).foe(220,60,400).plat(120,250,150).card(1,170,250)
 .gap(300).crystal(80,120,140).coins(90,130,3)
 .g(640).lever(150).ice(330,300).item(1,430).foe(520,400,630,60)
 .g(260).lever(100)
 .gap(760).crystal(60,60,120).crystal(270,130,110).crystal(450,200,110).crystal(610,110,110).coins(280,140,2).coins(460,210,2).card(2,480,290)
 .g(640).flag(50).ici(200,4,100).spike(330,60).coins(180,120,6,20).heart(560,0)
 .gap(280).mover(80,70,120,0,60,1.3)
 .g(700).foe(240,120,520,100).lever(130).ice(560,300).plat(300,120,130).plat(420,240,130).card(3,462,240)
 .g(860).flag(60).item(2,240).ici(360,2,110).coins(340,20,5).portal(660);
}),
/* 3 หุบเขาไอน้ำ: ขี่ลำไอน้ำขึ้นที่สูง */
()=>build(2,3,b=>{ b
 .g(820).npc(190).tip(60,'ยืนบนช่องลมเมื่อไอน้ำพุ่ง มันจะพาเธอลอยขึ้นไป').vent(520,330).plat(620,300,180).coins(640,310,3)
 .gap(240).coins(40,90,4,70)
 .g(560).foe(300,150,540).coins(120,20,4).plat(200,150,130).card(0,244,150)
 .g(300).vent(110,360,2.6,1)
 .g(520,250).item(0,320).foe(200,120,480,80).coins(130,270,4)
 .gap(300).plat(110,150,100).coins(120,160,2)
 .g(560).flag(50).spike(220,120).spike(420,60).coins(210,130,4,30)
 .gap(720).vent(80,220,2.8,.9,0,-10).plat(230,190,130).vent(420,260,2.8,.9,1.4,-10).plat(560,230,130).coins(245,200,3).coins(575,240,3)
 .g(520).item(1,220).foe(360,180,510,100).heart(440,0)
 .g(420).vent(120,420,2.4,1.2).plat(230,390,170).card(1,290,390)
 .gap(360).mover(120,80,130,90,0,1.2).coins(120,150,4)
 .g(620,60).flag(50).foe(260,140,420,110).foe(480,380,610,80).plat(300,210,140).card(2,348,210)
 .gap(300).plat(100,120,110)
 .g(560).tip(20,'รอจังหวะไอน้ำพุ่ง แล้วกระโดดต่อกลางอากาศ').vent(150,300,1.8,1.4).plat(270,280,120).coins(280,290,2).spike(420,120).item(2,310,280)
 .gap(520).vent(60,240,2.6,1,0.5,-10).plat(190,210,110).mover(370,150,110,0,60,1.4).coins(200,220,2)
 .g(900).flag(60).foe(300,180,640,120).plat(260,150,130).plat(420,270,140).card(3,468,270).coins(560,20,4).portal(700);
}),
/* 4 ป่ากระดาษ: แถบสีไต่ขึ้นสูงไม่เท่ากัน */
()=>build(3,3,b=>{ b
 .g(860).npc(190).tip(60,'กดกระโดดค้างไว้ขณะตก เพื่อร่อนลงช้า ๆ').coins(380,20,4).plat(560,160,160).coins(580,170,3)
 .gap(420).coins(60,110,7,60).plat(330,60,90)
 .g(620).tip(20,'แถบสีไต่กระดาษได้สูงไม่เท่ากัน แถบไหนไปได้ไกลสุด?').strip(180,'b',90).strip(310,'r',170,.8).strip(440,'y',300,1.6)
 .g(560,290).item(0,200).foe(320,120,540,80).coins(100,310,3)
 .gap(320).coins(40,240,5,-60)
 .g(560).flag(50).foe(280,140,540,100).plat(200,140,130).card(0,244,140)
 .gap(700).strip(90,'y',230,0).strip(300,'b',80,1).strip(500,'y',250,2).coins(110,260,2).coins(520,280,2)
 .g(420,220).coins(80,240,4).card(1,300,220)
 .gap(420).plat(150,160,110)
 .g(620).item(1,420).foe(240,120,400,110).spike(320,60).heart(540,0)
 .g(520).strip(120,'r',160).strip(260,'y',330,1.2).plat(380,320,140).card(2,430,320).coins(130,190,2)
 .gap(380).mover(130,90,120,80,0,1.3)
 .g(640,40).flag(50).foe(240,130,420,100).foe(500,360,630,120).plat(260,190,130).coins(270,200,3)
 .gap(620).strip(80,'b',70,.4).strip(260,'r',170,1).strip(440,'y',270,1.8)
 .g(480,230).item(2,240).foe(320,200,470,90)
 .g(860).flag(120).foe(400,260,620,130).plat(300,150,130).plat(440,270,140).card(3,486,270).coins(560,20,4).portal(680);
}),
/* 5 พงไพรสมุนไพร: เลือกตัวทำละลายให้ถูกกับกำแพง */
()=>build(4,3,b=>{ b
 .g(880).npc(190).tip(300,'หยิบขวดตัวทำละลาย แล้วกด F ยิงใส่กำแพง').potion('water',420).wall(640,'salt').coins(720,20,3)
 .gap(280).coins(40,100,5,70)
 .g(620).spring(180).plat(260,250,180).card(0,330,250).foe(420,300,600,90)
 .g(520).potion('eth',120).tip(60,'กำแพงขมิ้นไม่ละลายในน้ำ ต้องใช้เอทานอล').wall(320,'tur').item(0,420)
 .gap(320).plat(120,100,100).coins(130,110,2)
 .g(720).flag(50).tip(60,'มีครบสองขวดแล้ว กด Q เพื่อสลับตัวทำละลาย').wall(220,'salt').foe(420,290,480,80).wall(520,'tur').coins(600,20,3)
 .gap(520).spring(60,20).plat(40,20,110).plat(230,230,120).mover(410,160,110,0,60,1.3).coins(240,240,3)
 .g(560).foe(240,120,540,120).item(1,420).plat(180,150,130).plat(320,270,130).card(1,364,270)
 .gap(300).coins(40,110,5,60)
 .g(420,120).foe(220,60,400,100).spike(140,60).heart(340,120)
 .g(620).flag(60).spring(180).plat(280,270,140).wall(380,'tur').wall(500,'salt').card(2,328,270)
 .gap(640).plat(60,70,110).spring(80,70).plat(260,300,120).mover(460,190,120,70,0,1.2).coins(270,310,2)
 .g(520).item(2,280).foe(360,180,510,130)
 .gap(260)
 .g(980).flag(50).wall(260,'salt').foe(420,330,560,100).wall(600,'tur').spring(350).plat(420,270,130).card(3,464,270).coins(680,20,3).portal(800);
}),
/* 6 ปราสาท: รวมทุกกลไก */
()=>build(5,0,b=>{ b
 .g(760).npc(190).tip(60,'ปราสาทนี้รวมทุกกลไกที่เธอเคยผ่านมา ใช้ความรู้ให้ครบ!').coins(360,20,5)
 .pool(480).coins(60,30,8)
 .g(560).flag(50).foe(260,130,540,120).lever(160).ice(440,300)
 .gap(0).g(220).lever(100)
 .gap(560).crystal(60,60,120).crystal(250,130,120).crystal(430,70,110).coins(70,70,2).coins(260,140,2)
 .g(420).vent(200,330,2.4,1).foe(320,300,410,50)
 .g(380,250).coins(80,270,5).heart(300,250)
 .gap(520).strip(80,'b',70).strip(220,'r',150,.7).strip(360,'y',260,1.4)
 .g(420,220).flag(40).foe(200,100,410,110)
 .g(640).potion('water',90).potion('eth',170).tip(20,'กด Q สลับตัวทำละลาย').wall(300,'salt').wall(440,'tur').coins(510,20,2)
 .gap(420).mover(60,80,110,0,50,1.3).mover(260,130,110,0,50,1.3,2)
 .g(780).flag(50).foe(260,140,520,140).spike(330,60).coins(180,120,6,20).portal(580);
}),
];
window.LEVEL=i=>LV[i]();
window.ARENA=i=>{ const L={world:i,need:0,w:960,s:[{k:'g',full:true,x:0,y:GY,w:960,h:300},{k:'p',x:150,y:GY-110,w:150,h:36},{k:'p',x:420,y:GY-135,w:150,h:36}],e:[],liq:[],pools:[],sx:80};
  const h=[230,290,290,250,300,310][i]; L.boss={id:i+1,hp:5,bx:790,x:790,w:h*1.15,h,sway:i===2?14:34,t:0,cd:2.2,charge:.25,orb:null,n:0,k:0,wait:0,haz:[],flash:0,hurtT:0,atk:0,dead:0}; return L; };
})();
