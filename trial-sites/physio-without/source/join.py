import cv2,sys,numpy as np
o=sys.argv[1];n=int(sys.argv[2]);f=[cv2.imread(x) for x in sys.argv[3:]]
h=max(i.shape[0] for i in f);rows=[]
for k in range(0,len(f),n):
    r=[cv2.copyMakeBorder(i,0,h-i.shape[0],0,12,cv2.BORDER_CONSTANT,value=(90,90,90)) for i in f[k:k+n]]
    while len(r)<n:r.append(np.full_like(r[0],90))
    rows.append(np.hstack(r))
W=max(r.shape[1] for r in rows);rows=[cv2.copyMakeBorder(r,0,12,0,W-r.shape[1],cv2.BORDER_CONSTANT,value=(90,90,90)) for r in rows]
cv2.imwrite(o,np.vstack(rows))
