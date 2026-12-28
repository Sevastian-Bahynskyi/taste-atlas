"""Six office plants, leaf by leaf. 1 unit = 1 m. droop 0..1 makes a plant tired."""
import math, random
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../techniques/recipes/blender"))
from studio import *
import numpy as np
UP=np.array([0,0,1.])
def nrm(v): return v/(np.linalg.norm(v)+1e-9)
class Mesh:
    def __init__(s): s.v=[];s.f=[];s.c=[]
    def grid(s,P,C):
        n,m=P.shape[:2];b=len(s.v)
        s.v+=[tuple(p) for p in P.reshape(-1,3)];s.c+=[tuple(c) for c in C.reshape(-1,3)]
        for i in range(n-1):
            for j in range(m-1): s.f.append((b+i*m+j,b+i*m+j+1,b+(i+1)*m+j+1,b+(i+1)*m+j))
    def make(s,name,mat):
        me=bpy.data.meshes.new(name);me.from_pydata(s.v,[],s.f)
        a=me.color_attributes.new("tone","FLOAT_COLOR","POINT")
        a.data.foreach_set("color",np.concatenate([np.array(s.c),np.ones((len(s.c),1))],1).astype('f').ravel())
        me.shade_smooth();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);me.materials.append(mat);return o
def leafmat(name,rough=.35,coat=.25,thru=.35):
    m=bpy.data.materials.new(name);m.use_nodes=True;n,l=m.node_tree.nodes,m.node_tree.links.new;b=n["Principled BSDF"]
    a=n.new("ShaderNodeAttribute");a.attribute_name="tone"
    no=n.new("ShaderNodeTexNoise");no.inputs["Scale"].default_value=9;no.inputs["Detail"].default_value=5
    mx=n.new("ShaderNodeMix");mx.data_type="RGBA";mx.blend_type="MULTIPLY";mx.inputs["Factor"].default_value=.55
    rp=n.new("ShaderNodeValToRGB");rp.color_ramp.elements[0].color=(.45,.5,.4,1);rp.color_ramp.elements[1].color=(1.25,1.2,1.05,1);rp.color_ramp.elements[0].position=.3;rp.color_ramp.elements[1].position=.7
    l(n.new("ShaderNodeTexCoord").outputs["Object"],no.inputs["Vector"]);l(no.outputs["Fac"],rp.inputs[0]);l(a.outputs["Color"],mx.inputs["A"]);l(rp.outputs[0],mx.inputs["B"]);l(mx.outputs["Result"],b.inputs["Base Color"])
    b.inputs["Roughness"].default_value=rough;b.inputs["Coat Weight"].default_value=coat;b.inputs["Coat Roughness"].default_value=.25
    t=n.new("ShaderNodeBsdfTranslucent");g=n.new("ShaderNodeMix");g.data_type="RGBA";g.blend_type="MULTIPLY";g.inputs["Factor"].default_value=1;g.inputs["B"].default_value=(1.5,1.7,.5,1)
    l(mx.outputs["Result"],g.inputs["A"]);l(g.outputs["Result"],t.inputs["Color"]);s=n.new("ShaderNodeMixShader");s.inputs[0].default_value=thru
    l(b.outputs[0],s.inputs[1]);l(t.outputs[0],s.inputs[2]);l(s.outputs[0],n["Material Output"].inputs[0]);return m
C=lambda h:np.array(colour(h)[:3])
def path(p,d,L,sag,n=14,wob=0,rnd=None):
    """a stalk: starts at p along d, bends down by sag (radians over its length)"""
    d=nrm(np.array(d,float));P=[np.array(p,float)];side=nrm(np.cross(d,UP)) if abs(d[2])<.999 else np.array([1.,0,0])
    for i in range(n):
        a=sag/n;h=nrm(np.array([d[0],d[1],0])) if abs(d[0])+abs(d[1])>1e-6 else np.array([1.,0,0])
        el=math.atan2(d[2],math.hypot(d[0],d[1]))-a;d=h*math.cos(el)+UP*math.sin(el)
        P.append(P[-1]+d*L/n)
    return np.array(P)
def tube(M,P,r0,r1,c,k=8):
    G=[];
    for i,p in enumerate(P):
        t=nrm(P[min(i+1,len(P)-1)]-P[max(i-1,0)]);s=nrm(np.cross(t,UP if abs(t[2])<.95 else np.array([1.,0,0])));u=np.cross(s,t);r=r0+(r1-r0)*i/(len(P)-1)
        G.append([p+r*(math.cos(a)*s+math.sin(a)*u) for a in np.linspace(0,math.tau,k+1)])
    G=np.array(G);M.grid(G,np.broadcast_to(np.array(c),G.shape))
def blade(M,P,width,col,mid,fold=.25,wave=0,nw=5,nu=8,roll=0,seed=0,edge=None,band=0,veins=0):
    """a leaf along the path P. width(t) half-width; fold: V along the midrib; wave: rippled edge."""
    n=len(P);us=np.linspace(-1,1,nu+1);G=np.zeros((n,nu+1,3));K=np.zeros((n,nu+1,3))
    for i in range(n):
        t=i/(n-1);T=nrm(P[min(i+1,n-1)]-P[max(i-1,0)]);s=nrm(np.cross(T,UP)) if abs(T[2])<.985 else nrm(np.cross(T,np.array([math.cos(seed),math.sin(seed),.0])))
        N=np.cross(s,T);s,N=s*math.cos(roll)+N*math.sin(roll),N*math.cos(roll)-s*math.sin(roll);w=width(t)
        for j,u in enumerate(us):
            G[i,j]=P[i]+s*u*w*math.cos(fold)+N*(abs(u)*w*math.sin(fold)+wave*w*u*u*math.sin(nw*math.tau*t+seed+(2 if u<0 else 0)))
            c=col*(1-.18*abs(u));
            if veins: c=c*(1-.22*max(0,math.cos((t*veins-abs(u)*1.6)*math.tau))**6)
            if band: c=c*(1-band*(.5+.5*math.sin(t*44+3*math.sin(t*17+seed)+u*u*3)))
            if edge is not None and abs(u)>.72: c=edge
            if abs(u)<.09: c=mid
            K[i,j]=c
    M.grid(G,K)
def pot(name,r,h,tint,rough=.55,shape="cone",soil=True):
    k={"cone":.78,"tub":.95,"bowl":.62}[shape]
    prof=rounded([(.001,0),(r*k,0),(r,h),(r*.93,h),(r*.9,h*.86),(.001,h*.86)],r*.12)
    o=[lathe(name,prof,material(name,tint,rough=rough,bumps=(9,.004) if rough>.6 else None))]
    s=bpy.data.materials.get("soil") or material("soil","#3a2618",rough=.95,bumps=(60,.02));o.append(lathe(name+"-soil",[(r*.905,h*.87),(r*.5,h*.9),(.001,h*.915)],s,around=64));return o
def mats():
    f=lambda n,**k:bpy.data.materials.get(n) or leafmat(n,**k)
    return f
def snake(R,k=0):
    M=Mesh();g=mats()("waxy",rough=.4,coat=.2,thru=.08)
    for i in range(30):
        a=R.random()*math.tau;r=.125*math.sqrt(R.random());L=.45+.37*R.random();d=(math.cos(a)*(.12+r*1.2),math.sin(a)*(.12+r*1.2),1)
        P=path((r*math.cos(a),r*math.sin(a),.27),d,L,.10+k*1.3*R.random(),20)
        blade(M,P,lambda t:.040*(.62+.9*t)*(1-t**5)**.8+.002,C("#5f8f56"),C("#6d9a60"),fold=.35,roll=R.random()*6,seed=a,edge=C("#d9d27a"),band=.55,nu=10)
    return [M.make("snake",g)]+pot("snake-pot",.17,.31,"#f0573a",.35)
def zz(R,k=0):
    M=Mesh();g=mats()("glossy",rough=.18,coat=.6,thru=.12)
    for i in range(17):
        a=i*2.4+R.random()*.5;lean=.12+.75*R.random();L=.44+.24*R.random();P=path((.05*math.cos(a),.05*math.sin(a),.25),(math.cos(a)*lean,math.sin(a)*lean,1),L,.35+.4*lean+k,22)
        tube(M,P,.013,.004,C("#7da24a"))
        for j in range(5,22):
            q=P[j];T=nrm(P[min(j+1,21)]-P[j-1]);s=nrm(np.cross(T,UP));
            for e in ((-1,1) if j<21 else (0,)):
                d=T*.75+s*e*.95+UP*.12;l=.085*(1-.45*abs(j/21-.45));tone=.8+.4*R.random();young=max(0,j/21-.6)
                blade(M,path(q,d,l,.35,7),lambda t:.021*math.sin(math.pi*min(1,t*.96+.04)**.8)**.8+.0005,(C("#2f6b2c")*(1-young)+C("#7fb541")*young)*tone,C("#7fae58"),fold=.28,nu=6,seed=a)
    return [M.make("zz",g)]+pot("zz-pot",.18,.29,"#ffd23f",.35,"bowl")
def monstera_leaf(M,p,d,L,R,sag,tone,k=0):
    P=path(p,d,L,sag,24);n=len(P)-1;W=lambda t:L*.60*(math.sin(math.pi*min(1,(t*.93+.07))**.62)**.75)
    fr=[]
    for i in range(n+1):
        T=nrm(P[min(i+1,n)]-P[max(i-1,0)]);s=nrm(np.cross(T,UP));fr.append((s,np.cross(s,T),T))
    def at(t,x):
        t=min(max(t,0),1)*n;i=min(int(t),n-1);f=t-i;q=P[i]*(1-f)+P[i+1]*f;s,N,T=fr[i];return q+s*x*.97+N*(abs(x)*.22-1.1*x*x/L*(1+k))-T*abs(x)*(-.12)
    cuts=[0,.2,.33,.45,.56,.67,.78,.88,1]
    for e in (-1,1):
        for q0,q1 in zip(cuts,cuts[1:]):
            ns,nq=14,6;G=np.zeros((ns+1,nq+1,3));K=np.zeros_like(G);mid=(q0+q1)/2;j=R.random()
            for a in range(ns+1):
                s=a/ns;op=0 if q0==0 else max(0,(s-.45)/.55)**1.1*.26;tip=max(0,(s-.8)/.2)**2*.6
                for b in range(nq+1):
                    q=b/nq;t=mid+(q-.5)*(q1-q0)*(1-op)*(1-tip)*1.0
                    w=W(mid*(.55)+t*.45)*(1.0-.07*(2*q-1)**2)
                    G[a,b]=at(t+s*s*.10*(1 if q0>0 else -.9),e*s*w)
                    c=C("#2e7d35")*tone*(.92+.16*j);c=c*(1-.15*s);
                    if s<.06 : c=C("#a9cf74")
                    if abs(q-.5)<.1: c=c*1.35
                    K[a,b]=c
            M.grid(G,K)
def monstera(R,k=0,dead=0):
    M=Mesh();g=mats()("leather",rough=.3,coat=.35,thru=.25)
    for i in range(19):
        a=i*2.399+.3;h=i/18;lean=.95-.80*h;L=.42+.66*h+.06*R.random();P=path((.04*math.cos(a),.04*math.sin(a),.34),(math.cos(a)*lean,math.sin(a)*lean,1),L,.45+.25*lean+k*1.1,16)
        y=dead*(R.random()*.8+.2)
        tube(M,P,.012,.007,C("#5f9440")*(1-y)+C("#a88a3c")*y);T=nrm(P[-1]-P[-2]);o=np.array([math.cos(a),math.sin(a),0])
        b=len(M.c);monstera_leaf(M,P[-1],o*1+UP*(-.75-k*1.3),.37+.10*R.random()-.05*h,R,.45+k*.9,.8+.45*R.random(),k)
        if y:
            for q in range(b,len(M.c)): M.c[q]=tuple(np.array(M.c[q])*(1-y)+C("#b89a35")*y*(.7+.5*R.random()))
    return [M.make("monstera",g)]+pot("monstera-pot",.21,.37,"#f7f2ea",.3)
def fig(R,k=0):
    M=Mesh();g=mats()("leather",rough=.3,coat=.35,thru=.25);wood=C("#7a6248")
    stems=[path((0,0,.33),(.04,.02,1),1.32,-.0,20),path((.03,0,.75),(.55,.1,1),.72,-.35,14),path((.03,.01,.95),(-.5,-.25,1),.6,-.35,14)]
    for q,s in enumerate(stems):
        tube(M,s,.017 if q==0 else .012,.008,wood)
        n=34 if q==0 else 20
        for i in range(n):
            t=.34+.66*i/(n-1) if q==0 else .2+.8*i/(n-1);p=s[min(int(t*(len(s)-1)),len(s)-1)];a=i*2.399+q;up=-.05+1.1*(i/(n-1))**2.5
            d=(math.cos(a),math.sin(a),up);L=.30+.10*R.random()-.09*(i/(n-1))**3;P0=path(p,d,.05,0,3);tube(M,P0,.005,.004,C("#8aa450"),6)
            blade(M,path(P0[-1],d,L,.95+k,16),lambda t:L*.44*(.52+.55*t-.26*math.sin(t*math.pi*1.05))*(1-t**7)**.6*min(1,(t*9+.12))**.6,C("#3a8434")*(.75+.5*R.random()),C("#b9d67e"),fold=.12,wave=.10,nw=3.2,nu=10,seed=a,veins=6)
    return [M.make("fig",g)]+pot("fig-pot",.22,.38,"#2b6fd6",.3)
def kentia(R,k=0):
    M=Mesh();g=mats()("palm",rough=.38,coat=.15,thru=.35)
    for i in range(13):
        a=i*2.399+.7;h=R.random();lean=.06+.36*(i/12);L=1.75+.25*h-.55*(i/12);p=(.05*math.cos(a),.05*math.sin(a),.36);P=path(p,(math.cos(a)*lean,math.sin(a)*lean,1),L,.95+.7*lean+k,46)
        tube(M,P,.013,.003,C("#6f9a48"))
        for j in range(17,46):
            u=(j-17)/28;T=nrm(P[j]-P[j-1]);s=nrm(np.cross(T,UP));l=(.37*math.sin(math.pi*(u*.82+.13))**.8+.04)
            for e in (-1,1):
                d=T*.75+s*e*1.0+UP*.16;blade(M,path(P[j],d,l*(.92+.16*R.random()),1.15+.4*R.random()+k,10),lambda t:.0165*math.sin(math.pi*min(1,t*.9+.1)**.6)**.7,C("#3f8a3a")*(.75+.5*R.random()),C("#5d9b4b"),fold=.45,nu=4,seed=a+j)
    return [M.make("kentia",g)]+pot("kentia-pot",.23,.40,"#e4572e",.75)
def bird(R,k=0):
    M=Mesh();g=mats()("paddle",rough=.33,coat=.3,thru=.32)
    for i in range(17):
        a=(0 if i%2 else math.pi)+(R.random()-.5)*2.3;h=i/16;lean=.62-.5*h;L=.72+.72*h;p=(.05*math.cos(a),.05*math.sin(a),.37);P=path(p,(math.cos(a)*lean,math.sin(a)*lean,1),L,.18+.25*lean+k*.5,18)
        tube(M,P,.018,.009,C("#6c9a4a"));d=nrm(P[-1]-P[-2]);l=.62+.16*R.random()
        blade(M,path(P[-1],d,l,.95+.7*R.random()*(1-h)+k,26),lambda t:l*.225*math.sin(math.pi*min(1,t*.93+.05)**.72)**.62,C("#357f3f")*(.75+.55*R.random()),C("#c3dc8c"),fold=.42,wave=.07,nw=5,nu=12,seed=a+i,roll=(R.random()-.5)*.9,veins=16)
    return [M.make("bird",g)]+pot("bird-pot",.24,.40,"#ffffff",.3,"tub")
ALL=dict(kentia=(kentia,2.1),fig=(fig,1.8),zz=(zz,.9),monstera=(monstera,1.4),bird=(bird,2.4),snake=(snake,1.1))
def grow(name,seed=3,**kw):
    f,h=ALL[name];objs=f(random.Random(seed),**kw);bpy.context.view_layer.update()
    top=max(v.co.z for v in objs[0].data.vertices) if not kw else None
    e=bpy.data.objects.new(name+"-root",None);bpy.context.collection.objects.link(e)
    for o in objs:o.parent=e
    print(name,"height",top,"want",h)
    if top: e.scale=(h/top,)*3
    return e
