# ตัดสไปรต์จากรูปที่ Codex วาด -> docs/img/*.webp
import os, sys, json, glob
import numpy as np
from PIL import Image
from scipy import ndimage
from concurrent.futures import ThreadPoolExecutor
OUT='docs/img'; os.makedirs(OUT,exist_ok=True)
# sheet: cols, rows, prefix, scale mode ('same' = one scale for the sheet), target height, alpha floor
SH={'heroA':(4,2,'same',230,30),'heroB':(4,2,'same',230,30),'drop':(2,2,'same',220,30),'enemies':(3,2,'fit',170,30),'npcs':(3,2,'same',430,30),'folk':(3,2,'same',250,30),
    'items':(4,4,'fit',170,30),'props':(4,4,'fit',180,30),'ground':(2,3,'none',0,190)}
SH.update({'rware':(3,2,'fit',420,14),'rmatter':(3,2,'fit',260,14),'rtools':(4,3,'fit',170,14),'rmach':(3,2,'fit',240,14)})
# แก้ว เปลวไฟ ผลึก: วาดบนพื้นดำ แปลงความสว่างเป็นความโปร่งใส  cols, rows, target height
GL={'rglass':(3,2,430),'rcond':(1,1,330),'rflame':(4,1,220),'rcrys':(4,1,230)}
for i in range(1,7): SH[f'boss{i}']=(2,1,'same',520,30)
SC={'title':1536,'map':1536,'lab':1400,'ending':1536,'rlab':1500,'rbeach':1400,'rfact':1400,**{f'bg{i}':1536 for i in range(1,7)}}
def sheet(n):
    f=f'art/raw/{n}.png'
    if not os.path.exists(f): return n+' missing'
    cols,rows,mode,th,floor=SH[n]
    im=Image.open(f).convert('RGBA'); a=np.array(im); al=a[...,3].astype(int)
    if n=='rmatter': # ขมิ้นที่วาดมาออกส้มเหมือนแครอต เลื่อนสีไปทางเหลืองทอง
        h,s,v=Image.fromarray(a[...,:3]).convert('HSV').split(); h=np.asarray(h).astype(int); q=np.asarray(s)>120; h=np.where(q,np.clip(h+7,0,255),h).astype('uint8'); a[...,:3]=np.array(Image.merge('HSV',(Image.fromarray(h),s,v)).convert('RGB'))
    al=np.clip((al-floor)*255//(255-floor),0,255); al=np.where(al>150,255,al) if n=='ground' else al; a[...,3]=al
    H,W=al.shape; lab,k=ndimage.label(al>40, structure=np.ones((3,3)))
    boxes=ndimage.find_objects(lab); size=ndimage.sum(al>40,lab,range(1,k+1)); cells={}
    for i,b in enumerate(boxes):
        if size[i]<25: continue
        cy=(b[0].start+b[0].stop)/2; cx=(b[1].start+b[1].stop)/2
        c=min(rows-1,int(cy*rows/H))*cols+min(cols-1,int(cx*cols/W)); cells.setdefault(c,[]).append(i+1)
    crops=[]
    for c in range(cols*rows):
        ids=cells.get(c,[]); m=np.isin(lab,ids); m=ndimage.binary_dilation(m,iterations=3); b=ndimage.find_objects(m.astype(int))[0]
        s=a.copy(); s[...,3]=np.where(m,s[...,3],0); crops.append(Image.fromarray(s[b]))
    ref=crops[0].height if mode=='same' else None; r=[]
    for c,cr in enumerate(crops):
        if mode!='none':
            sc=th/(ref if mode=='same' else max(cr.height,cr.width*0.75)); cr=cr.resize((max(1,round(cr.width*sc)),max(1,round(cr.height*sc))),Image.LANCZOS)
        cr.save(f'{OUT}/{n}_{c}.webp',quality=88,method=5); r.append(cr.size)
    return f'{n} {r}'
def glow(n):
    f=f'art/raw/{n}.png'
    if not os.path.exists(f): return n+' missing'
    cols,rows,th=GL[n]; a=np.asarray(Image.open(f).convert('RGB')).astype(float); H,W,_=a.shape
    al=a.max(2); al=np.clip((al-10)/(255-10),0,1); rgb=np.where(al[...,None]>0,np.clip(a/np.maximum(a.max(2,keepdims=True),1),0,1)*255,0)
    o=np.dstack([rgb,al*255]).astype('uint8'); r=[]
    for c in range(cols*rows):
        x0,x1=W*(c%cols)//cols,W*(c%cols+1)//cols; y0,y1=H*(c//cols)//rows,H*(c//cols+1)//rows; k=o[y0:y1,x0:x1]
        m=k[...,3]>26; lab,q=ndimage.label(ndimage.binary_dilation(m,iterations=4)); z=ndimage.sum(m,lab,range(1,q+1)); keep=np.isin(lab,[i+1 for i,v in enumerate(z) if v>z.max()*.02]); b=ndimage.find_objects((keep&m).astype(int))[0]
        im=Image.fromarray(np.where(keep[...,None],k,0).astype('uint8')[b]); sc=min(1,th/im.height); im=im.resize((round(im.width*sc),round(im.height*sc)),Image.LANCZOS); im.save(f'{OUT}/{n}_{c}.webp',quality=88,method=5); r.append(im.size)
    return f'{n} {r}'
def scene(n):
    f=f'art/raw/{n}.png'
    if not os.path.exists(f): return n+' missing'
    im=Image.open(f).convert('RGB'); w=SC[n]; im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS); im.save(f'{OUT}/{n}.webp',quality=80,method=5); return f'{n} {im.size}'
want=sys.argv[1:]
with ThreadPoolExecutor(6) as ex:
    js=[ex.submit(sheet,n) for n in SH if not want or n in want]+[ex.submit(glow,n) for n in GL if not want or n in want]+[ex.submit(scene,n) for n in SC if not want or n in want]
    for j in js: print(j.result())
