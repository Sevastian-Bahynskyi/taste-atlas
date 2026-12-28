"""python solo.py <scale> <samples> <outdir> [names]: cut-outs for the row at true height, all at the same pixels per metre"""
import sys,os;from plants import *
from PIL import Image
scale,spp,out=float(sys.argv[1]),int(sys.argv[2]),sys.argv[3];os.makedirs(out,exist_ok=True)
def light():
    for n,at,size,p,t in (("w",(-3.5,-3,4),(2.5,2.5),420,"#fff1dd"),("e",(3,2.5,3),(1,3.5),170,"#dfeaff")):
        l=bpy.data.lights.new(n,"AREA");l.shape="RECTANGLE";l.size,l.size_y=size;l.energy=p;l.color=colour(t)[:3];o=bpy.data.objects.new(n,l);bpy.context.collection.objects.link(o);o.location=at;o.rotation_euler=(Vector((0,0,1))-o.location).to_track_quat("-Z","Y").to_euler()
    w=bpy.data.worlds.new("s");w.use_nodes=True;w.node_tree.nodes["Background"].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes["Background"].inputs[1].default_value=.5;bpy.context.scene.world=w
    g=ground("#ffffff",.9);g.is_shadow_catcher=True
def view(H,W,ppm):
    c=camera((0,0,H/2-.12),20,5,0,50);c.data.type="ORTHO";c.data.ortho_scale=max(W,H);return int(W*ppm),int(H*ppm)
if __name__=="__main__":
    meta={}
    for n in (sys.argv[4].split(",") if len(sys.argv)>4 else ALL):
        start(spp);light();grow(n);H=ALL[n][1]+.3;W={"kentia":2.9,"bird":2.2,"fig":1.5,"monstera":2.0,"zz":1.2,"snake":.9}[n];w,h=view(H,W,520*scale);p=f"{out}/_solo-{n}.png";still(p,w,h,cutout=True)
        im=Image.open(p);a=np.asarray(im)[...,3];ys,xs=np.where(a>8);b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1);im.crop(b).save(f"{out}/solo-{n}.webp",quality=84,method=6)
        r,g_,bl,al=[np.asarray(im)[...,i].astype(int) for i in range(4)];opaque=(al>200);yo=np.where(opaque)[0];meta[n]=dict(w=int(b[2]-b[0]),h=int(b[3]-b[1]),ppm=520*scale,foot=int(b[3]-1-yo.max()))
        json_=__import__("json");json_.dump(meta,open(f"{out}/solo.json","w"))
    print("DONE solo")
