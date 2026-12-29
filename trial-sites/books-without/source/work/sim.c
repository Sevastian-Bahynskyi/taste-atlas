#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef float F;
#define W 2.4f
#define H (2.4f*352/672)
typedef struct{F x,y,z;}V;
static unsigned rs=7; static F rnd(){rs=rs*1664525u+1013904223u;return (rs>>8)/16777216.0f;}
static F hash(int a,int b,int s){unsigned h=a*374761393u+b*668265263u+s*69069u;h=(h^(h>>13))*1274126177u;h^=h>>16;return (h&0xffffff)/8388608.0f-1.0f;}
static F vn(F x,F y,int s){int i=floorf(x),j=floorf(y);F a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);
 return (hash(i,j,s)*(1-a)+hash(i+1,j,s)*a)*(1-b)+(hash(i,j+1,s)*(1-a)+hash(i+1,j+1,s)*a)*b;}
#define NP 15
static F px[NP],py[NP],pr[NP],pt[NP],pc[NP];
static F CX=0.10f,CY=0.11f,TW=1.0f;
static void target(F u,F v,F amt,F*ox,F*oy){ // u in [-W/2,W/2], v in [0,H]
 F x=u,y=v;
 for(int k=0;k<NP;k++){F dx=x-px[k],dy=y-py[k];F r2=(dx*dx+dy*dy)/(pr[k]*pr[k]);F g=expf(-r2)*amt;
  F a=pt[k]*g*TW,c=cosf(a),s=sinf(a),q=1-pc[k]*g;x=px[k]+q*(c*dx-s*dy);y=py[k]+q*(s*dx+c*dy);}
 x+=amt*0.035f*vn(u*2.6f+3,v*2.6f+9,1)+amt*0.014f*vn(u*7+3,v*7,2);
 y+=amt*0.035f*vn(u*2.6f+31,v*2.6f+19,3)+amt*0.014f*vn(u*7+13,v*7,4);
 *ox=x*(1-CX*amt);*oy=y*(1-CY*amt);
}
static int nx,ny;
static V*x,*p;static F h;
static inline void con(V*a,V*b,F L,F ks,F kc){F dx=b->x-a->x,dy=b->y-a->y,dz=b->z-a->z;F d2=dx*dx+dy*dy+dz*dz;F d=sqrtf(d2)+1e-9f;F e=(d-L)/d*0.5f*(d>L?ks:kc);dx*=e;dy*=e;dz*=e;a->x+=dx;a->y+=dy;a->z+=dz;b->x-=dx;b->y-=dy;b->z-=dz;}
#define ID(i,j) ((j)*nx+(i))
static void solve(F kb,int rev){
 F dg=h*1.41421356f;
 for(int jj=0;jj<ny;jj++){int j=rev&1?ny-1-jj:jj;for(int ii=0;ii<nx;ii++){int i=rev&2?nx-1-ii:ii;V*a=x+ID(i,j);
  if(i+1<nx)con(a,a+1,h,1,.9f);if(j+1<ny)con(a,a+nx,h,1,.9f);
  if(i+1<nx&&j+1<ny){con(a,a+nx+1,dg,.35f,.35f);con(a+1,a+nx,dg,.35f,.35f);}
  if(i+2<nx)con(a,a+2,2*h,.0f,kb);if(j+2<ny)con(a,a+2*nx,2*h,.0f,kb);
  if(i+2<nx&&j+2<ny){con(a,a+2*nx+2,2*dg,0,kb*.5f);con(a+2,a+2*nx,2*dg,0,kb*.5f);}
 }}}
static F*fl;static void mkfl(){free(fl);fl=malloc(sizeof(F)*nx*ny);for(int j=0;j<ny;j++)for(int i=0;i<nx;i++){F u=i*h,v=j*h;F q=nx>600?.04f:nx>300?.12f:nx>150?.4f:1;fl[ID(i,j)]=q*(.006f*(1+vn(u*9,v*9,11))+.003f*(1+vn(u*23,v*23,12)));}}
static void run(int steps,int it,F a0,F a1,F g,F kd,F kb,F fr){mkfl();
 V*o=malloc(sizeof(V)*nx*ny);
 V*tg=malloc(sizeof(V)*nx*ny);
 for(int s=0;s<steps;s++){F t=(F)s/steps,amt=a0+(a1-a0)*fminf(1,t*1.5f);
  if(s%10==0)for(int j=0;j<ny;j++)for(int i=0;i<nx;i++){F X,Y;target(i*h-W/2,j*h,amt,&X,&Y);tg[ID(i,j)].x=X;tg[ID(i,j)].y=Y;}
  #define DAMP .93f
  for(int k=0;k<nx*ny;k++){V q=x[k];F vx=(x[k].x-p[k].x)*DAMP,vy=(x[k].y-p[k].y)*DAMP,vz=(x[k].z-p[k].z)*DAMP;
   F m=h*.4f;F l=sqrtf(vx*vx+vy*vy+vz*vz);if(l>m){vx*=m/l;vy*=m/l;vz*=m/l;}
   p[k]=q;x[k].x+=vx;x[k].y+=vy;x[k].z+=vz-g;
   F w=kd*(x[k].z<0.02f?1:.35f);x[k].x+=(tg[k].x-x[k].x)*w;x[k].y+=(tg[k].y-x[k].y)*w;}
  for(int q=0;q<it;q++){solve(kb,q);
   for(int k=0;k<nx*ny;k++)if(x[k].z<fl[k]){F d=fl[k]-x[k].z;x[k].z=fl[k];F dx=x[k].x-p[k].x,dy=x[k].y-p[k].y;F l=sqrtf(dx*dx+dy*dy)+1e-9f;F f=fminf(1,(fr*d+fr*g*2)/l);x[k].x-=dx*f;x[k].y-=dy*f;}}
 }
 free(o);free(tg);
}
static void up(){int mx=(nx-1)*2+1,my=(ny-1)*2+1;V*n=malloc(sizeof(V)*mx*my);
 #define C4(a,b,c,d) (-.0625f*(a)+.5625f*(b)+.5625f*(c)-.0625f*(d))
 for(int j=0;j<ny;j++)for(int i=0;i<mx;i++){V r;if(i&1){int k=i/2;V*A=x+ID(k>0?k-1:0,j),*B=x+ID(k,j),*C=x+ID(k+1,j),*D=x+ID(k+2<nx?k+2:nx-1,j);r.x=C4(A->x,B->x,C->x,D->x);r.y=C4(A->y,B->y,C->y,D->y);r.z=C4(A->z,B->z,C->z,D->z);if(k==0||k+2>=nx){r.x=(B->x+C->x)/2;r.y=(B->y+C->y)/2;r.z=(B->z+C->z)/2;}}else r=x[ID(i/2,j)];n[2*j*mx+i]=r;}
 for(int j=1;j<my;j+=2)for(int i=0;i<mx;i++){int k=j/2;V*A=n+2*(k>0?k-1:0)*mx+i,*B=n+2*k*mx+i,*C=n+2*(k+1)*mx+i,*D=n+2*(k+2<ny?k+2:ny-1)*mx+i;V r;r.x=C4(A->x,B->x,C->x,D->x);r.y=C4(A->y,B->y,C->y,D->y);r.z=C4(A->z,B->z,C->z,D->z);if(k==0||k+2>=ny){r.x=(B->x+C->x)/2;r.y=(B->y+C->y)/2;r.z=(B->z+C->z)/2;}n[j*mx+i]=r;}
 free(x);free(p);nx=mx;ny=my;h*=.5f;x=n;p=malloc(sizeof(V)*nx*ny);
 for(int k=0;k<nx*ny;k++){x[k].z+=rnd()*h*.15f;if(x[k].z<0)x[k].z=0;}
 memcpy(p,x,sizeof(V)*nx*ny);}
int main(int c,char**v){
 if(c>1)rs=atoi(v[1]);if(c>2)CX=atof(v[2]);if(c>3)CY=atof(v[3]);if(c>4)TW=atof(v[4]);int fin=c>5?atoi(v[5]):3;F B=c>6?atof(v[6]):.25f;
 for(int k=0;k<NP;k++){px[k]=((k%5)+.5f+(rnd()-.5f)*1.1f)/5*W-W/2;py[k]=((k/5)+.5f+(rnd()-.5f)*1.1f)/3*H;pr[k]=.10f+.13f*rnd();pt[k]=(rnd()<.5?-1:1)*(.35f+.75f*rnd());pc[k]=.12f+.25f*rnd();}
 nx=85;ny=45;h=W/84;x=malloc(sizeof(V)*nx*ny);p=malloc(sizeof(V)*nx*ny);
 for(int j=0;j<ny;j++)for(int i=0;i<nx;i++){V q={i*h-W/2,j*h,rnd()*.01f};x[ID(i,j)]=q;p[ID(i,j)]=q;}
 run(700,8,0,1,.0001f,.03f,B,.3f);
 run(100,8,1,1,.00015f,0,B,.8f);
 if(fin>0){up();run(260,10,1,1.06f,.00006f,.015f,B*.9f,.3f);run(50,10,1,1,.0001f,0,B*.9f,.8f);}
 if(fin>1){up();run(140,12,1.06f,1.12f,.00003f,.008f,B*.85f,.3f);run(40,12,1,1,.00006f,0,B*.85f,.8f);}
 if(fin>2){up();run(60,12,1.12f,1.16f,.000015f,.004f,B*.8f,.3f);run(30,12,1,1,.00003f,0,B,.8f);}
 F mz=0;for(int k=0;k<nx*ny;k++)if(x[k].z>mz)mz=x[k].z;fprintf(stderr,"%d %d maxz %f\n",nx,ny,mz);
 // AO by horizon
 F*ao=malloc(sizeof(F)*nx*ny);int st[]={1,2,3,5,8,12,18,26,38};
 for(int j=0;j<ny;j++)for(int i=0;i<nx;i++){V a=x[ID(i,j)];F s=0;for(int d=0;d<16;d++){F ca=cosf(d*.392699f),sa=sinf(d*.392699f),m=0;for(int q=0;q<9;q++){int I=i+lroundf(ca*st[q]),J=j+lroundf(sa*st[q]);if(I<0||J<0||I>=nx||J>=ny)break;V b=x[ID(I,J)];F dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;F r=dz/sqrtf(dx*dx+dy*dy+dz*dz+1e-9f);if(r>m)m=r;}s+=m;}ao[ID(i,j)]=1-s/16;}
 FILE*f=fopen("rumple.bin","wb");for(int j=0;j<ny;j++)for(int i=0;i<nx;i++){V a=x[ID(i,j)];F o[4]={a.x-(i*h-W/2),a.y-j*h,a.z,ao[ID(i,j)]};fwrite(o,4,4,f);}fclose(f);
 // preview
 f=fopen("prev.pgm","wb");fprintf(f,"P5 %d %d 255\n",nx,ny);
 for(int j=ny-1;j>=0;j--)for(int i=0;i<nx;i++){int i1=i+1<nx?i+1:i,j1=j+1<ny?j+1:j;V a=x[ID(i,j)],b=x[ID(i1,j)],d=x[ID(i,j1)];F ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z,wx=d.x-a.x,wy=d.y-a.y,wz=d.z-a.z;F n0=uy*wz-uz*wy,n1=uz*wx-ux*wz,n2=ux*wy-uy*wx;F l=sqrtf(n0*n0+n1*n1+n2*n2)+1e-9f;F q=(n0*-.75f+n1*.45f+n2*.48f)/l;q=(q<0?0:q)*.8f+.3f*ao[ID(i,j)];q=q>1?1:q;unsigned char cc=255*q;fwrite(&cc,1,1,f);}fclose(f);
}
