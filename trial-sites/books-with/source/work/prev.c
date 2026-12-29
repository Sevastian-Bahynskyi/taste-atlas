#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#define W 720
#define H 480
typedef struct{float x,y,z;}V;static V p[W*H];
int main(int c,char**a){FILE*f=fopen(a[1],"rb");fread(p,sizeof(V),W*H,f);fclose(f);int S=2,IW=W*S,IH=H*S;float*zb=malloc(4*IW*IH);unsigned char*im=calloc(IW*IH*3,1);for(int i=0;i<IW*IH;i++)zb[i]=-1;
 float L[3]={-.78f,.28f,.56f};
 for(int j=1;j<H-2;j++)for(int i=1;i<W-2;i++){for(int t=0;t<25;t++){float u=(t%5)/5.f,w=(t/5)/5.f;V A=p[j*W+i],B=p[j*W+i+1],C=p[j*W+W+i],D=p[j*W+W+i+1];
  #define M(k) (A.k*(1-u)*(1-w)+B.k*u*(1-w)+C.k*(1-u)*w+D.k*u*w)
  float x=M(x),y=M(y),z=M(z);int X=x*S,Y=IH-1-y*S;if(X<0||Y<0||X>=IW||Y>=IH)continue;if(z<zb[Y*IW+X])continue;zb[Y*IW+X]=z;
  V E=p[j*W+i-1],F=p[j*W+i+2],G=p[j*W-W+i],K=p[j*W+2*W+i];float ax=F.x-E.x,ay=F.y-E.y,az=F.z-E.z,bx=K.x-G.x,by=K.y-G.y,bz=K.z-G.z;float nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;float l=sqrtf(nx*nx+ny*ny+nz*nz)+1e-6;float d=(nx*L[0]+ny*L[1]+nz*L[2])/l;if(nz<0)d=-d;if(d<0)d=0;float s=.28+.72*d;int g=255*powf(s,.8);if(g>255)g=255;unsigned char*q=im+(Y*IW+X)*3;q[0]=g*.92;q[1]=g*.96;q[2]=g;}}
 printf("P6 %d %d 255\n",IW,IH);fwrite(im,1,IW*IH*3,stdout);}
