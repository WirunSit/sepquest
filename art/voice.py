# สร้างเสียงพากย์จากบทใน docs/js/voices.js + content.js -> docs/voice/*.mp3 และ docs/js/voicelist.js
# ใช้ edge-tts (เสียงอ่านออนไลน์ของ Microsoft Edge)   python art/voice.py [--female ชื่อเสียง] [รหัส ...]
import asyncio, edge_tts, json, os, re, subprocess, sys, hashlib
F='th-TH-PremwadeeNeural'; M='th-TH-NiwatNeural'; a=sys.argv[1:]
if a[:1]==['--female']: F=a[1]; a=a[2:]  # เสียงผู้หญิงสำรองเมื่อเสียงหลักใช้ไม่ได้
SPARE=F!='th-TH-PremwadeeNeural'
# ผู้พูด: เสียง, ระดับเสียง, ความเร็ว
ROLE={'drop':(F,'+18Hz','+4%'),'heroA':(M,'+28Hz','+6%'),'heroB':(F,'+8Hz','+4%'),'npc0':(M,'-6Hz','+0%'),'npc1':(F,'-22Hz','-8%'),'npc2':(F,'-6Hz','+6%'),'npc3':(M,'+10Hz','+4%'),'npc4':(M,'-18Hz','-8%'),'npc5':(F,'-10Hz','-3%'),'king':(M,'-30Hz','-6%')}
if SPARE: ROLE['drop']=(M,'+40Hz','+3%')  # หยดใสพูดมากที่สุด ใช้เสียงที่พูดไทยเป็นภาษาแม่ไว้ก่อน
def clean(t):
    t=t.replace('**','').replace('Rf','อาร์เอฟ').replace('÷','หารด้วย').replace('=','เท่ากับ').replace('…',' ').replace('KNO₃','โพแทสเซียมไนเตรต').replace('“','').replace('”','')
    return re.sub(r'[()→←]',' ',t).strip()
src=json.loads(subprocess.run(['node','-e',"global.window=global;require('./docs/js/content.js');global.C=C;require('./docs/js/voices.js');console.log(JSON.stringify(VOICE.list()))"],capture_output=True,encoding='utf8',check=True).stdout)
jobs=[]
for i,who,t in src:
    who='npc5' if who=='npc5' else who
    for r,s in ([('heroA','A'),('heroB','B')] if who=='hero' else [(who,'')]): jobs.append((i+s,r,clean(t)))
os.makedirs('docs/voice',exist_ok=True); H='art/voice.json'; done=json.load(open(H)) if os.path.exists(H) else {}
sem=asyncio.Semaphore(8); bad=[]
async def one(i,r,t):
    v,p,s=ROLE[r]; f=f'docs/voice/{i}.mp3'; h=hashlib.md5(f'{v}{p}{s}{t}'.encode()).hexdigest()
    if done.get(i)==h and os.path.exists(f): return
    async with sem:
        for k in range(3):
            try:
                b=b''; end=0
                async for c in edge_tts.Communicate(t,v,pitch=p,rate=s).stream():
                    if c['type']=='audio': b+=c['data']
                    elif 'offset' in c: end=max(end,(c['offset']+c['duration'])/1e7)
                n=int((end+.3)/.024)*144  # 48 kbps, 24 kHz: เฟรมละ 144 ไบต์ = 24 ms  ตัดความเงียบท้ายคลิป
                if end>.3 and n<len(b): b=b[:n]
                open(f,'wb').write(b); done[i]=h; json.dump(done,open(H,'w')); return
            except Exception as e: err=e; await asyncio.sleep(1+k)
        bad.append((i,v,type(err).__name__))
async def main():
    await asyncio.gather(*[one(*j) for j in jobs if not a or j[0] in a])
asyncio.run(main()); json.dump(done,open(H,'w'))
ids={j[0] for j in jobs}; L={i:round(os.path.getsize(f'docs/voice/{i}.mp3')/6000,1) for i in sorted(ids) if os.path.exists(f'docs/voice/{i}.mp3')}
open('docs/js/voicelist.js','w',encoding='utf8',newline='\n').write('/* สร้างโดย art/voice.py: รหัสคลิป -> ความยาว (วินาที) */\nwindow.VLIST='+json.dumps(L,separators=(',',':'))+';\n')
print('คลิป',len(L),'จาก',len(jobs),'รวม',round(sum(L.values())),'วินาที',round(sum(L.values())*6000/1e6,2),'MB','พลาด',len(bad),bad[:4])
