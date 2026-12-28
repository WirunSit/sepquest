import sys
from PIL import Image
names=sys.argv[2:]; cols=2; W=760
ims=[]
for n in names:
    im=Image.open(f'art/raw/{n}.png'); print(n,im.size,im.mode, 'alpha0=%.2f'%((sum(1 for a in im.getchannel('A').resize((100,100)).getdata() if a<10))/10000) if im.mode=='RGBA' else 'NO ALPHA')
    im=im.convert('RGBA'); im.thumbnail((W,560)); bg=Image.new('RGBA',(W,im.height),(120,150,170,255)); bg.alpha_composite(im); ims.append(bg)
rows=[ims[i:i+cols] for i in range(0,len(ims),cols)]
H=sum(max(i.height for i in r) for r in rows); out=Image.new('RGB',(W*cols,H)); y=0
for r in rows:
    for k,i in enumerate(r): out.paste(i.convert('RGB'),(k*W,y))
    y+=max(i.height for i in r)
out.save(sys.argv[1],quality=85)
