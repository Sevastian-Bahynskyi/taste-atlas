import sys;from room import *
from PIL import Image
cam,scale,spp,out=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
start(spp);room(True);plant_all(cam);w,h=rig(cam,scale);still(f"{out}/{cam}-evening.webp",w,h);print("DONE evening",cam)
