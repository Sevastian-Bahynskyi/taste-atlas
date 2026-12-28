"""python prep.py <from> : takes the renders into the site, and clears the faint veil the shadow catcher leaves over the whole cut-out"""
import sys,glob,os,shutil;import numpy as np;from PIL import Image
src=sys.argv[1]
for f in glob.glob(src+'/*.webp')+glob.glob(src+'/*.json'):
    n=os.path.basename(f)
    if n.startswith(('solo-','wilt-')):
        a=np.asarray(Image.open(f).convert('RGBA')).astype(float)/255;h,w=a.shape[:2];al=a[...,3];dark=a[...,:3].max(2)<.06
        y,x=np.mgrid[0:h,0:w];edge=np.clip(np.minimum(np.minimum(x,w-1-x)/(w*.10),(h-1-y)/(h*.03)),0,1);low=np.clip((y/h-.72)/.12,0,1)
        sh=np.clip((al-.10)/.75,0,1)*edge*low;al=np.where(dark&(al<.85),sh,np.clip((al-.06)/.94,0,1));a[...,3]=al;a[...,:3]*=(al>0)[...,None]
        Image.fromarray((a*255+.5).astype('uint8'),'RGBA').save('site/img/'+n,quality=82,method=4)
    else: shutil.copy(f,'site/img/'+n)
