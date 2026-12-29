#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <dispatch/dispatch.h>
#include <stdatomic.h>
#define W 720
#define H 480
#define N (W*H)
typedef struct{float x,y,z;}V;
static V p[N],q[N],v[N];
static float cx=W*.5f, cy=H*.42f;
static float hsh(int x,int y,int s){unsigned h=x*374761393u+y*668265263u+s*1013904223u;h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&0xffffff)/16777216.f;}
static float vn(float x,float y,int s){int i=floorf(x),j=floorf(y);float f=x-i,g=y-j;f=f*f*f*(f*(f*6-15)+10);g=g*g*g*(g*(g*6-15)+10);
 float a=hsh(i,j,s),b=hsh(i+1,j,s),c=hsh(i,j+1,s),d=hsh(i+1,j+1,s);return (a+(b-a)*f+(c-a)*g+(a-b-c+d)*f*g)*2-1;}
static inline void sat(int a,int b,float r,float w){V*A=p+a,*B=p+b;float x=B->x-A->x,y=B->y-A->y,z=B->z-A->z;float l=sqrtf(x*x+y*y+z*z)+1e-9f;float d=(l-r)/l*w*.5f;x*=d;y*=d;z*=d;A->x+=x;A->y+=y;A->z+=z;B->x-=x;B->y-=y;B->z-=z;}
#define ROWS(n,...) dispatch_apply(n,dispatch_get_global_queue(QOS_CLASS_USER_INITIATED,0),^(size_t r_){int r=(int)r_;__VA_ARGS__});
static void horiz(int s,float rest,float w){ROWS(H,{
  for(int ph=0;ph<2;ph++)for(int i=0;i+s<W;i++)if(((i/s)&1)==ph)sat(r*W+i,r*W+i+s,rest,w);})}
static void vert(int s,float rest,float w){for(int ph=0;ph<2;ph++){ROWS(H-s,{if(((r/s)&1)==ph)for(int i=0;i<W;i++)sat(r*W+i,(r+s)*W+i,rest,w);})}}
static void diag(int s,float w){float rest=s*1.41421356f;for(int ph=0;ph<2*s;ph++){ROWS((H-s)/(2*s)+1,{int j=r*2*s+ph;if(j<H-s){for(int i=0;i+s<W;i++)sat(j*W+i,(j+s)*W+i+s,rest,w);for(int i=s;i<W;i++)sat(j*W+i,(j+s)*W+i-s,rest,w);}})}}
// hash
#define GX 1400
#define GY 1000
static int *cs,*ord,*cellof; static V *cor;
static void selfc(float th){
  int nc=GX*GY; memset(cs,0,sizeof(int)*(nc+1));float inv=1.f/(th*1.05f);
  for(int i=0;i<N;i++){int gx=(int)(p[i].x*inv)+300,gy=(int)(p[i].y*inv)+250;if(gx<1)gx=1;if(gx>GX-2)gx=GX-2;if(gy<1)gy=1;if(gy>GY-2)gy=GY-2;cellof[i]=gy*GX+gx;cs[cellof[i]+1]++;}
  for(int i=0;i<nc;i++)cs[i+1]+=cs[i];
  static int *cur=0;if(!cur)cur=malloc(sizeof(int)*nc);memcpy(cur,cs,sizeof(int)*nc);
  for(int i=0;i<N;i++)ord[cur[cellof[i]]++]=i;
  ROWS(H,{for(int i=0;i<W;i++){int a=r*W+i;V A=p[a];V c={0,0,0};int n=0;int ce=cellof[a];
    for(int dy=-1;dy<=1;dy++)for(int dx=-1;dx<=1;dx++){int c0=ce+dy*GX+dx;for(int k=cs[c0];k<cs[c0+1];k++){int b=ord[k];int bi=b%W,bj=b/W;if(abs(bi-i)<3&&abs(bj-r)<3)continue;
      float x=A.x-p[b].x,y=A.y-p[b].y,z=A.z-p[b].z;float d2=x*x+y*y+z*z;if(d2<th*th&&d2>1e-8f){float d=sqrtf(d2);float s=(th-d)/d*.5f;c.x+=x*s;c.y+=y*s;c.z+=z*s;n++;}}}
    if(n){float s=1.f/(n>1?n*.7f:1);cor[a]=(V){c.x*s,c.y*s,c.z*s};}else cor[a]=(V){0,0,0};}})
  ROWS(H,{for(int i=0;i<W;i++){int a=r*W+i;p[a].x+=cor[a].x;p[a].y+=cor[a].y;p[a].z+=cor[a].z;
     /* friction between layers */ if(cor[a].x||cor[a].y||cor[a].z){q[a].x+= (p[a].x-q[a].x)*.3f;q[a].y+=(p[a].y-q[a].y)*.3f;}}})
}
typedef struct{float t0,dur;int ci,cj;float R,mx,my,h;}Pin;
int main(int ac,char**av){
  float comp=ac>1?atof(av[1]):.16f, swirl=ac>2?atof(av[2]):26, bend=ac>3?atof(av[3]):.25f; int npin=ac>4?atoi(av[4]):16; int seed=ac>5?atoi(av[5]):7; float dscale=ac>6?atof(av[6]):1;
  cs=malloc(sizeof(int)*(GX*GY+2));ord=malloc(sizeof(int)*N);cellof=malloc(sizeof(int)*N);cor=calloc(N,sizeof(V));
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){int a=j*W+i;p[a]=(V){i,j,1+.6f*vn(i*.09f,j*.09f,1)+.5f*vn(i*.31f,j*.31f,2)};v[a]=(V){0,0,0};}
  float pm=ac>8?atof(av[8]):1;Pin pins[64];for(int k=0;k<npin;k++){pins[k]=(Pin){.15f+1.9f*k/npin,.34f+.2f*hsh(k,1,seed),(int)(W*(.08+.84*hsh(k,2,seed))),(int)(H*(.06+.84*hsh(k,3,seed))),14+22*hsh(k,4,seed),(hsh(k,5,seed)-.5f)*90*pm,(hsh(k,6,seed)-.5f)*80*pm,(45+50*hsh(k,7,seed))*pm};}
  float T=2.4f*dscale, Tend=T+1.5f; int sub=14; float dt=1.f/60/sub; int fr=(int)(Tend*60);
  static V pinb[N];
  for(int f=0;f<fr;f++){for(int s=0;s<sub;s++){ float t=(f+s/(float)sub)/60;
    float g=ac>7?-atof(av[7]):-900; float damp=t>T?.996f:.999f;
    ROWS(H,{for(int i=0;i<W;i++){int a=r*W+i;v[a].z+=g*dt;float dd=damp;v[a].x*=dd;v[a].y*=dd;v[a].z*=dd;q[a]=p[a];p[a].x+=v[a].x*dt;p[a].y+=v[a].y*dt;p[a].z+=v[a].z*dt;}})
    // pins
    for(int k=0;k<npin;k++){float u=(t-pins[k].t0)/pins[k].dur;if(u<0||u>1)continue;float e=dt/pins[k].dur;float up=u<.45f?pins[k].h*e/.45f:0;
      int R=(int)pins[k].R;for(int j=-R;j<=R;j++)for(int i=-R;i<=R;i++){int I=pins[k].ci+i,J=pins[k].cj+j;if(I<0||J<0||I>=W||J>=H)continue;float d2=(i*i+j*j)/(float)(R*R);if(d2>1)continue;float w=(1-d2)*(1-d2);int a=J*W+I;
        p[a].x=p[a].x*(1-w)+w*(q[a].x+pins[k].mx*e);p[a].y=p[a].y*(1-w)+w*(q[a].y+pins[k].my*e);p[a].z=p[a].z*(1-w)+w*(q[a].z+up);}}
    horiz(1,1,1);vert(1,1,1);diag(1,.35f);horiz(2,2,bend);vert(2,2,bend);horiz(5,5,bend*.35f);vert(5,5,bend*.35f);horiz(1,1,1);vert(1,1,1);
    if(s%3==0)selfc(1.35f);
    float drv=t<T?1.f/T:0; float env=t<T?1:0;
    ROWS(H,{for(int i=0;i<W;i++){int a=r*W+i;if(p[a].z<.0f)p[a].z=0;if(p[a].z<1.2f){
        float x=p[a].x,y=p[a].y; float fx=0,fy=0; if(env>0){ float k=drv*dt;
          fx=(-(x-cx)*comp + swirl*1.5f*vn(x*.0062f+3,y*.0062f,11+seed)+swirl*vn(x*.017f,y*.017f,12+seed))*k;
          fy=(-(y-cy)*comp + swirl*1.5f*vn(x*.0062f,y*.0062f+9,13+seed)+swirl*vn(x*.017f+5,y*.017f,14+seed))*k;}
        float mu=.85f; p[a].x+=(q[a].x+fx-p[a].x)*mu; p[a].y+=(q[a].y+fy-p[a].y)*mu;}
      V*A=p+a;float ix=1/dt;v[a].x=(A->x-q[a].x)*ix;v[a].y=(A->y-q[a].y)*ix;v[a].z=(A->z-q[a].z)*ix;
      float sp=sqrtf(v[a].x*v[a].x+v[a].y*v[a].y+v[a].z*v[a].z);if(sp>700){float c=700/sp;v[a].x*=c;v[a].y*=c;v[a].z*=c;}
      }})
  }}
  // light smoothing pass along sheet
  for(int it=0;it<2;it++){memcpy(q,p,sizeof p);for(int j=1;j<H-1;j++)for(int i=1;i<W-1;i++){int a=j*W+i;
    #define S(c) p[a].c=q[a].c*.4f+.15f*(q[a-1].c+q[a+1].c+q[a-W].c+q[a+W].c);
    S(x)S(y)S(z)}}
  FILE*o=fopen("rumple.f32","wb");fwrite(p,sizeof(V),N,o);fclose(o);
  float mz=0;double az=0;for(int i=0;i<N;i++){if(p[i].z>mz)mz=p[i].z;az+=p[i].z;}
  fprintf(stderr,"maxz %f avg %f hem y mid %f x0 %f x1 %f top %f\n",mz,az/N,p[W/2].y,p[W*200].x,p[W*200+W-1].x,p[(H-1)*W+W/2].y);
}
