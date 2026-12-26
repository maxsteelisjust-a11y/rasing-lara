import sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd
src,out,*N=sys.argv[1:]
m=Image.open(src).convert('RGB');a=np.asarray(m).astype(int)
g=a[...,1]-np.maximum(a[...,0],a[...,2])
bg=g>95                                   # the screen green only: soft olive grass stays
soft=nd.binary_dilation(bg,iterations=3)  # edge next to it
al=np.where(bg,0,np.where(soft,np.clip(255-(g-12)*3,0,255),255)).astype('uint8')
b=a.copy();lim=np.maximum(b[...,0],b[...,2]);b[...,1]=np.where(soft,np.minimum(b[...,1],lim),b[...,1])
o=Image.fromarray(np.dstack([b.astype('uint8'),al]));W=o.width//3;ic=[]
for i,n in enumerate(N):
    c=o.crop((W*(i%3),W*(i//3),W*(i%3)+W,W*(i//3)+W));c=c.crop(c.getchannel('A').point(lambda v:255*(v>40)).getbbox())
    k=236/max(c.size);c=c.resize((int(c.width*k),int(c.height*k)),Image.LANCZOS);q=Image.new('RGBA',(256,256));q.paste(c,((256-c.width)//2,(256-c.height)//2));q.save(f'{out}/{n}.png');ic.append(q)
s=Image.new('RGB',(990,250),(255,255,255))
for y,h in((5,105),(125,52),(195,34)):
    for i,q in enumerate(ic):
        t=q.copy();t.thumbnail((h,h),Image.LANCZOS);s.paste(t,(110*i+3,y),t)
s.resize((1485,375),Image.LANCZOS).save('/tmp/ic2.png')
