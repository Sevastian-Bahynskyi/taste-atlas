import cv2,numpy as np
I='/Users/seva/Developer/personal/taste-atlas/.handoff/side-b/night/runs/physio-2/images/'
r=cv2.imread(I+'room.png')
w=r[70:590,260:1090].astype(np.float32)
print('wall mean RGB',w.reshape(-1,3).mean(0)[::-1])
# plaster: high-pass detail mapped to site wall colour, keep soft left-to-right light
bl=cv2.GaussianBlur(w,(0,0),60,borderType=cv2.BORDER_REFLECT);det=w-bl
g=bl.mean(2,keepdims=True);g=(g-g.mean())
base=np.array([221,212,199],np.float32) # BGR of wall
o=base+det*0.9+g*0.35
o=cv2.resize(o,(1660,1040),interpolation=cv2.INTER_CUBIC)
o+=np.random.default_rng(1).normal(0,1.2,o.shape[:2])[...,None]
cv2.imwrite('out/wall.png',np.clip(o,0,255).astype(np.uint8));print(o.reshape(-1,3).mean(0)[::-1])
for n in ('room','hands','judith','door'):
    im=cv2.imread(I+n+'.png');print(n,im[60:200,900:1000].reshape(-1,3).mean(0)[::-1])
