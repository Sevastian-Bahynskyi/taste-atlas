"""python layers.py <cam> <scale> <samples> <outdir>: the empty room, and every plant as a layer that carries its own shadow."""
import sys,os;from room import *
from PIL import Image
cam,scale,spp,out=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4];os.makedirs(out,exist_ok=True)
sc=start(spp);room();stage=list(bpy.context.scene.objects);P=plant_all(cam);w,h=rig(cam,scale)
kids=lambda e:[o for o in bpy.context.scene.objects if o.parent==e]
def only(name):
    for n,e in P.items():
        for o in kids(e):o.hide_render=n!=name
def shot(p,cut=False,s=spp):
    sc.cycles.samples=s;still(p,w,h,cutout=cut);return np.asarray(Image.open(p).convert("RGBA")).astype(float)/255
only(None);E_=shot(f"{out}/_empty.png")
Image.fromarray((E_[...,:3]*255).astype('uint8')).save(f"{out}/{cam}-empty.webp",quality=86,method=6)
boxes={}
for n in P:
    only(n);A=shot(f"{out}/_{n}.png")
    for o in stage:
        if o.type=="MESH":o.is_holdout=True
    M=shot(f"{out}/_{n}-m.png",True,max(12,spp//3))[...,3]
    for o in stage:
        if o.type=="MESH":o.is_holdout=False
    lum=lambda a:a[...,:3]@np.array([.3,.59,.11]);ratio=np.clip((lum(A)+.02)/(lum(E_)+.02),0,1);s=1-ratio;s=np.where(s<.035,0,np.clip((s-.035)*1.05,0,1))
    from PIL import ImageFilter
    s=np.asarray(Image.fromarray((s*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2*scale))).astype(float)/255
    al=M+(1-M)*s;rgb=np.where(al[...,None]>1e-4,A[...,:3]*M[...,None]/np.maximum(al,1e-4)[...,None],0)
    L=Image.fromarray((np.concatenate([np.clip(rgb,0,1),al[...,None]],2)*255+.5).astype('uint8'),"RGBA")
    ys,xs=np.where(al>.03);b=(max(xs.min()-4,0),max(ys.min()-4,0),min(xs.max()+5,w),min(ys.max()+5,h));L.crop(b).save(f"{out}/{cam}-{n}.webp",quality=84,method=6)
    ym,xm=np.where(M>.5);boxes[n]=dict(x=b[0]/w,y=b[1]/h,w=(b[2]-b[0])/w,h=(b[3]-b[1])/h,hit=[xm.min()/w,ym.min()/h,(xm.max()-xm.min())/w,(ym.max()-ym.min())/h])
json.dump(boxes,open(f"{out}/{cam}.json","w"));print("DONE",cam)
