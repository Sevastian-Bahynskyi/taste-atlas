"""python wilt.py <scale> <samples> <outdir> <frames>: a monstera getting tired"""
import sys,os;from solo import *
scale,spp,out,N=float(sys.argv[1]),int(sys.argv[2]),sys.argv[3],int(sys.argv[4])
for i in range(N):
    t=i/(N-1);start(spp);light();o=monstera(random.Random(3),k=.72*t**1.2,dead=t**1.5);c=camera((0,0,.72),20,5,0,50);c.data.type="ORTHO";c.data.ortho_scale=1.95;still(f"{out}/wilt-{i:02}.webp",int(1000*scale),int(800*scale),cutout=True)
print("DONE wilt")
