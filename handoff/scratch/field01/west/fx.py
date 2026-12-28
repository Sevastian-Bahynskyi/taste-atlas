import numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import map_coordinates,zoom
np.random.seed(123)
def grain(scale):
 return zoom(np.random.normal(size=(h//scale,w//scale)),(h/(h//scale),w/(w//scale)),order=1)
for name in ['logo','swim','soft','honey','grain']:
 if name=='grain':
  w=h=510
  arr=128+grain(1)*23+grain(2)*13+grain(7)*4
  Image.fromarray(arr.clip(0,255).astype('uint8')).save('grain.jpg',quality=84)
  continue
 im=np.array(Image.open(name+'.png')).astype(float)
 h,w,n=im.shape
 y,x=np.mgrid[:h,:w].astype(float)
 if name=='swim':
  wave=27*np.sin(x*.009-.35)+5
  y+=np.minimum(1,np.maximum(0,(462-y)/90))*wave
 if name=='soft':
  y+=np.sin(x*.009+1.55)*20*np.minimum(1,np.maximum(0,(350-y)/120))
 if name=='logo':
  y+=26*np.sin(x*.003-1.)+5
 x+=grain(2)*.7+grain(27)*1.1 + grain(96)*1.2
 y+=grain(2)*.65+grain(27)*1.0+ grain(96)*1.4
 out=np.stack([map_coordinates(im[:,:,i], [y,x],order=1,mode='nearest') for i in range(3)],axis=2)
 wear=grain(1)+grain(2)*1.1+grain(4)*.43+grain(12)*.23
 ink=np.maximum(0,(wear-2.65)*90)
 ink+=np.maximum(0,grain(1)-1.9)*47
 if name=='logo':
  out=(246-out[:,:,0]-ink*.42)*1.144
  path='logo.png'
  new=Image.new('RGBA',(w,h),(24,24,23,255));new.putalpha(Image.fromarray(out.clip(0,255).astype('uint8')))
  new=new.filter(ImageFilter.MaxFilter(13));new.save('logo.webp',quality=80)
  continue
 paper=grain(1)*8+grain(2)*6+grain(7)*3+grain(37)*1.6
 out+=(paper[:,:,None]+(np.array([245.,224.,196.])-out)*ink[:,:,None]/190.)
 Image.fromarray(out.clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(radius=.35)).resize((1002,1420)).save(name+'.webp',quality=86)
