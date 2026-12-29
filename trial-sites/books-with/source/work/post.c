// straighten the hem's wander, write int16 deltas
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#define W 720
#define H 480
typedef struct{float x,y,z;}V;static V p[W*H];
int main(int c,char**a){FILE*f=fopen(a[1],"rb");fread(p,sizeof(V),W*H,f);fclose(f);
 static float D[W],S[W],X[W],SX[W];for(int i=0;i<W;i++){D[i]=p[i].y;X[i]=p[i].x-i;}
 for(int i=0;i<W;i++){float s=0,w=0,sx=0;for(int k=-90;k<=90;k++){int j=i+k;if(j<0||j>=W)continue;float g=exp(-k*k/(2*32.f*32));s+=D[j]*g;sx+=X[j]*g;w+=g;}S[i]=s/w;SX[i]=sx/w;}
 float mn=1e9,mx=-1e9;
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){V*q=p+j*W+i;float k=exp(-(j/190.f)*(j/190.f));q->y-=(S[i]-13)*k;q->x-=SX[i]*.35f*k;}
 for(int i=0;i<W;i++){if(p[i].y<mn)mn=p[i].y;if(p[i].y>mx)mx=p[i].y;}
 fprintf(stderr,"hem %f..%f\n",mn,mx);
 short*o=malloc(W*H*6);float md=0;for(int j=0;j<H;j++)for(int i=0;i<W;i++){V q=p[j*W+i];float d[3]={q.x-i,q.y-j,q.z};for(int k=0;k<3;k++){float v=d[k]*160;if(fabsf(v)>md)md=fabsf(v);if(v>32767)v=32767;if(v<-32767)v=-32767;o[(j*W+i)*3+k]=(short)lrintf(v);}}
 fprintf(stderr,"max %f\n",md);f=fopen(a[2],"wb");fwrite(o,6,W*H,f);fclose(f);
 f=fopen("post.f32","wb");fwrite(p,sizeof(V),W*H,f);fclose(f);}
