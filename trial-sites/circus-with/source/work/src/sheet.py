import sys
from PIL import Image
out=sys.argv[1]; cols=int(sys.argv[2]); w=int(sys.argv[3]); fs=sys.argv[4:]
ims=[Image.open(f).convert("RGB") for f in fs]; ims=[i.resize((w,round(i.height*w/i.width))) for i in ims]
h=max(i.height for i in ims); rows=(len(ims)+cols-1)//cols
s=Image.new("RGB",(cols*(w+8),rows*(h+8)),"#888")
for k,i in enumerate(ims): s.paste(i,((k%cols)*(w+8),(k//cols)*(h+8)))
s.save(out,quality=88)
