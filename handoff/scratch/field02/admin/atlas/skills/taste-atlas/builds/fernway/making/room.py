import sys,os,json;from plants import *
WALL="#f6aea2"
def slab(n,size,at,m,bev=.008,turn=0): return place(box(n,size,m,bev),*at,turn)
def planks():
    m=material("floor","#d8ab74",rough=.38);n,l=m.node_tree.nodes,m.node_tree.links.new;b=n["Principled BSDF"]
    t=n.new("ShaderNodeTexBrick");t.inputs["Scale"].default_value=1;t.inputs["Brick Width"].default_value=1.7;t.inputs["Row Height"].default_value=.16;t.inputs["Mortar Size"].default_value=.003;t.offset=.37
    t.inputs["Color1"].default_value=colour("#e0b680");t.inputs["Color2"].default_value=colour("#c08f58");t.inputs["Mortar"].default_value=colour("#7a5530")
    mp=n.new("ShaderNodeMapping");mp.inputs["Rotation"].default_value=(0,0,math.pi/2);w=n.new("ShaderNodeTexNoise");w.inputs["Scale"].default_value=4;ms=n.new("ShaderNodeMapping");ms.inputs["Scale"].default_value=(14,1,1);c=n.new("ShaderNodeTexCoord")
    mx=n.new("ShaderNodeMix");mx.data_type="RGBA";mx.blend_type="MULTIPLY";mx.inputs["Factor"].default_value=.45
    l(c.outputs["Object"],mp.inputs[0]);l(mp.outputs[0],t.inputs["Vector"]);l(c.outputs["Object"],ms.inputs[0]);l(ms.outputs[0],w.inputs["Vector"]);l(t.outputs[0],mx.inputs["A"]);l(w.outputs[0],mx.inputs["B"]);l(mx.outputs["Result"],b.inputs["Base Color"]);return m
def room(evening=False):
    H=4.0;W=3.6;B=2.6
    wall=material("wall",WALL,rough=.75);white=material("white","#fff6ea",rough=.4,coat=.2);wood=material("oak","#c98f55",rough=.45,mottle=.25);dark=material("steel","#26332e",rough=.35,coat=.3)
    slab("floorboard",(2*W+2,12,.1),(0,-2,-.1),planks(),.001)
    slab("back",(2*W,.2,H),(0,B+.1,0),wall,.001);slab("right",(.2,12,H),(W+.1,-3,0),wall,.001);slab("ceiling",(2*W+2,12,.1),(0,-2,H),white,.001)
    # left wall: three tall windows between piers
    ws=[(-1.9,1.35),(.05,1.35),(1.72,1.0)];edges=[-9]+[e for y,w in ws for e in (y-w/2,y+w/2)]+[B+.2]
    for a,b in zip(edges[::2],edges[1::2]): slab("pier",(.3,b-a,H),(-W-.15,(a+b)/2,0),wall,.001)
    for y,w in ws:
        slab("sill",(.42,w+.1,.05),(-W-.1,y,.5),white);slab("below",(.3,w,.5),(-W-.15,y,0),wall,.001);slab("above",(.3,w,.35),(-W-.15,y,H-.35),wall,.001)
        for k in (-.5,0,.5): slab("bar",(.06,.05,H-.85),(-W-.15,y+k*(w-.05),.5),white)
        for z in (1.5,2.6): slab("rail",(.06,w,.045),(-W-.15,y,z),white)
    slab("skirt",(2*W,.03,.14),(0,B-.015,0),white,.006);slab("skirt2",(.03,12,.14),(W-.015,-3,0),white,.006)
    # door 2.01 m
    dx=1.25;blue=material("door","#2f5fd0",rough=.35,coat=.3)
    slab("jamb",(1.07,.06,2.09),(dx,B-.02,0),white);slab("leaf",(.93,.06,2.01),(dx,B-.05,0),blue)
    for z,h in ((.18,.72),(1.05,.8)): slab("panel",(.66,.02,h),(dx,B-.085,z),blue,.012)
    k=lathe("knob",[(.001,0),(.02,0),(.02,.03),(.034,.05),(.03,.075),(.001,.08)],material("brass","#e0b04a",rough=.2,metal=1),around=40);k.location=(dx-.38,B-.09,1.02);k.rotation_euler=(math.pi/2,0,0)
    # table with laptop, papers, mug, lamp
    tx,ty=.55,.15;slab("top",(2.5,1.0,.045),(tx,ty,.72),wood,.012)
    for sx in (-1,1):
        for sy in (-1,1): o=slab("leg",(.05,.05,.73),(tx+sx*1.1,ty+sy*.4,0),dark,.006)
        slab("tie",(.04,.8,.04),(tx+sx*1.1,ty,.12),dark,.006)
    alu=material("alu","#cfd3d6",rough=.3,metal=.9);scr=material("screen","#1c3a2e",rough=.15,coat=.5)
    slab("lap",(.33,.23,.014),(tx-.45,ty+.05,.767),alu,.006,8);l=slab("lid",(.33,.012,.22),(tx-.47,ty+.19,.775),alu,.006,8);l.rotation_euler.x=-.28;l=slab("scr",(.31,.004,.20),(tx-.469,ty+.182,.785),scr,.002,8);l.rotation_euler.x=-.28
    paper=material("paper","#fffaf0",rough=.7)
    for i,(x,y,t) in enumerate(((.05,-.12,-12),(.12,-.05,7),(.66,.2,20))): slab("sheet",(.21,.297,.003),(tx+x,ty+y,.767+.004*i),paper,.001,t)
    for i,(c,t) in enumerate((("#ffd23f",3),("#2f7d55",-5),("#f0573a",2),("#fffaf0",9))): slab("book",(.24,.17,.028),(tx+.85,ty+.18,.767+.029*i),material("bk"+c,c,rough=.5),.004,t)
    mug=lathe("mug",rounded([(.001,0),(.036,0),(.04,.095),(.036,.095),(.033,.008),(.001,.008)],.004),material("mugm","#ffd23f",rough=.25,coat=.5),around=64);mug.location=(tx-.05,ty+.28,.767)
    # chairs: bent seat and back
    def chair(x,y,t,c):
        r=bpy.data.objects.new("chair",None);bpy.context.collection.objects.link(r);m=material("ch"+c,c,rough=.4,coat=.2)
        g=[];
        for i in range(25):
            u=i/24
            if u<.5: p=(-.22+.44*u*2,.45+.02*math.cos(u*6));
            else: q=(u-.5)*2;p=(.22+.10*q,.46+.40*q)
            g.append(p)
        sm=[];
        for i in range(25):
            a=g[max(i-3,0):i+4];sm.append((sum(p[0] for p in a)/len(a),sum(p[1] for p in a)/len(a)))
        M=Mesh();G=np.array([[(x_*.22,yy,zz_+.02*x_*x_) for x_ in np.linspace(-1,1,9)] for yy,zz_ in sm]);M.grid(G,np.ones_like(G));o=M.make("seat",m);o.modifiers.new("s","SOLIDIFY").thickness=.014;o.parent=r
        for sx in (-1,1):
            for sy,l in ((-1,.45),(1,.45)): q=slab("cl",(.022,.022,l),(sx*.19,sy*.18,0),dark,.004);q.parent=r
        r.location=(x,y,0);r.rotation_euler.z=math.radians(t)
    chair(tx-.5,ty-.72,186,"#2f7d55");chair(tx+.45,ty+.85,-8,"#ffd23f");chair(tx+.55,ty-.80,163,"#fff6ea")
    # pendant
    sh=lathe("shade",[(.03,.24),(.05,.235),(.16,.16),(.27,0),(.262,0),(.15,.15),(.03,.225)],material("lamp","#ffd23f",rough=.3,coat=.4));sh.location=(tx,ty,1.95);slab("cord",(.008,.008,H-2.18),(tx,ty,2.18),dark,.001)
    s=bpy.data.materials.new("bulb");s.use_nodes=True;s.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value=colour("#ffe2a8");s.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value=6;b=ball("bulb",.055,s);b.location=(tx,ty,2.03)
    # light
    if evening:
        s.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value=25
        for at,e,sz in (((tx,ty,1.93),120,.12),((-2.95,2.2,.12),30,.1),((3.2,1.5,.12),26,.1)):
            l=bpy.data.lights.new("lamp","POINT");l.energy=e;l.shadow_soft_size=sz;l.color=colour("#ffc27a")[:3];o=bpy.data.objects.new("lamp",l);bpy.context.collection.objects.link(o);o.location=at
    l=bpy.data.lights.new("sun","SUN");l.energy=0 if evening else 10;l.angle=.012;l.color=colour("#ffe3b8")[:3];o=bpy.data.objects.new("sun",l);bpy.context.collection.objects.link(o);o.rotation_euler=Vector((1,.50,-.62)).to_track_quat("-Z","Y").to_euler()
    for y,w in ws:
        l=bpy.data.lights.new("sky","AREA");l.shape="RECTANGLE";l.size,l.size_y=w,H-.9;l.energy=(9 if evening else 95)*w;l.color=colour("#7f8fe0" if evening else "#dcebff")[:3];o=bpy.data.objects.new("sky",l);bpy.context.collection.objects.link(o);o.location=(-W-.4,y,2);o.rotation_euler=Vector((1,0,-.1)).to_track_quat("-Z","Y").to_euler();o.visible_camera=False
    l=bpy.data.lights.new("fill","AREA");l.size=4;l.energy=8 if evening else 95;l.color=colour("#ffb0a0" if evening else "#fff0e0")[:3];o=bpy.data.objects.new("fill",l);bpy.context.collection.objects.link(o);o.location=(.6,-5,3.2);o.rotation_euler=Vector((-.1,1,-.35)).to_track_quat("-Z","Y").to_euler();o.visible_camera=False
    w=bpy.data.worlds.new("s");w.use_nodes=True;w.node_tree.nodes["Background"].inputs[0].default_value=colour("#2a3a86" if evening else "#cfe6ff");w.node_tree.nodes["Background"].inputs[1].default_value=.5 if evening else .9;bpy.context.scene.world=w
AT=dict(bird=(-2.75,1.35,0,20),fig=(-1.35,2.1,0,0),monstera=(-1.85,-1.35,0,40),kentia=(2.62,.55,0,10),snake=(-.42,2.25,0,0),zz=(.55,.12,.767,0))
TALL=dict(bird=(-1.55,1.2,0,20),fig=(-.35,2.05,0,0),monstera=(-1.05,-2.1,0,40),kentia=(1.1,-1.55,0,10),snake=(.05,-2.45,0,0),zz=(.0,.12,.767,0))
CAM=dict(wide=((-.05,0,1.62),6.6,3.2,0,30,1920,1080),tall=((-.1,0,1.42),7.6,4.5,0,40,1000,1500))
def rig(cam,scale=1):
    c=CAM[cam];camera(c[0],c[1],c[2],c[3],c[4]);return int(c[5]*scale),int(c[6]*scale)
def plant_all(cam="wide",**kw):
    r={};at=TALL if cam=="tall" else AT
    for n in at:
        x,y,z,t=at[n];o=grow(n);o.location=(x,y,z);o.rotation_euler.z=math.radians(t);r[n]=o
        if n=="zz": o.scale=[k*.72 for k in o.scale]
    return r
