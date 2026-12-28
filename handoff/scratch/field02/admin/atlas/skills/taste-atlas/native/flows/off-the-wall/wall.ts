// The hall behind every screen: a plywood wall in green under a skylight, a birch volume, a rope, and the crash mat that carries the
// words. `pan` moves the camera one screen to the right, where a bare part of the wall waits for the picker.
export const WALL = `
uniform float dot1;    // points in one pixel of the canvas
uniform float2 size;
uniform float S;
uniform float top;     // where the mat begins
uniform float pan;     // 0 the route, 1 the bare part
uniform float slab;    // where the sheet of ice begins; below the screen when there is none
uniform float cold;    // 0 to 1, how cold the light is
uniform float dim;     // 1 is full light
uniform float time;
uniform float swing;   // how far the rope is out of line
float hash(float2 p) { float3 a = fract(p.xyx*float3(.1031,.1030,.0973)); a += dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
float noise(float2 p) { float2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+float2(1.,0.)),f.x),mix(hash(i+float2(0.,1.)),hash(i+float2(1.,1.)),f.x),f.y); }
float fbm(float2 p) { return .5*noise(p)+.28*noise(p*2.03+7.1)+.15*noise(p*4.1+3.7)+.07*noise(p*8.3+1.9); }
// Three facets that rise to a point. x: height, yz: which way the facet looks.
float3 volume(float2 q) {
  float2 a = float2(-104.,64.), b = float2(112.,84.), c = float2(18.,-112.), m = float2(14.,18.);
  float3 best = float3(1e5,0.,0.); float2 v[3]; v[0] = a; v[1] = b; v[2] = c;
  for (int i = 0; i < 3; i++) { float2 s = v[i], t = i == 0 ? b : i == 1 ? c : a; float2 n = normalize(float2(t.y-s.y,s.x-t.x)); float d = dot(q-s,n)*-1.; float all = dot(m-s,n)*-1.; float h = d/all; if (h < best.x) best = float3(h,n*(48./abs(all))); }
  return best;
}
half4 main(float2 p0) {
  float2 p = p0*dot1; float2 w = float2(p.x/S+pan*402.,(p.y-top)/S);          // the wall, measured from the foot of it
  float3 sunny = mix(float3(1.18,1.08,.88),float3(.80,1.00,1.16),cold), shade = mix(float3(.36,.46,.46),float3(.34,.50,.62),cold);
  float3 c;
  // the skylight throws its bars across the wall
  float2 l = float2(w.x*.78+w.y*.62,w.y*.80-w.x*.60); float beam = 0.; float x0 = l.x+250.-pan*330.;
  for (int i = 0; i < 3; i++) { float u = x0-float(i)*96.; beam += smoothstep(0.,16.,u)*smoothstep(78.,62.,u); }
  beam *= .72+.28*noise(float2(time*.10,w.x*.004)); beam *= smoothstep(20.,-160.,w.y)*.55+.45;
  float lamp = .60+.40*smoothstep(-560.,-120.,w.y)-.18*smoothstep(-110.,0.,w.y);
  {
    float panel = 134.; float2 cell = floor(float2(w.x/(2.*panel),(w.y+37.)/panel)), in1 = float2(mod(w.x,2.*panel),mod(w.y+37.,panel));
    float tone = .90+.16*hash(cell+3.); float3 paint = float3(.090,.385,.285)*tone;
    float stipple = noise(w*1.7)*.5+noise(w*3.6)*.5; paint *= .90+.20*stipple;                                                 // the roller leaves its skin
    paint = mix(paint,float3(.62,.74,.68),.20*smoothstep(.56,.80,fbm(w*.021+4.)));                                             // years of chalk
    float2 sc = float2(w.x*.96+w.y*.28,w.y*.96-w.x*.28); paint *= 1.-.30*smoothstep(.76,.86,noise(float2(sc.x*.045,sc.y*.30)))*smoothstep(-260.,-30.,w.y);  // rubber
    float3 k = paint*(shade*(.80+.35*lamp)+sunny*beam*.92+sunny*.30*lamp);
    k += sunny*(stipple-.5)*.045*beam;
    float sx = min(in1.x,2.*panel-in1.x), sy = in1.y; k *= 1.-.62*smoothstep(1.5,.5,sx); k *= 1.-.66*smoothstep(1.6,.4,sy); k += sunny*.10*smoothstep(1.2,0.,abs(sy-2.6))+sunny*.06*smoothstep(1.,0.,abs(sx-2.));
    k *= 1.-.20*smoothstep(16.,0.,in1.y);                                                                                       // each row leans out a little further than the one below
    float2 g = mod(w+float2(11.,-8.),44.667)-22.333; float gr = length(g);                                                          // the grid of threaded holes
    k = mix(k,k*.30,smoothstep(5.4,4.2,gr)); k = mix(k,float3(.015,.03,.03),smoothstep(3.6,2.9,length(g-float2(.4,.5)))); k += sunny*.34*smoothstep(1.,0.,abs(gr-3.9))*max(0.,dot(normalize(g+.001),float2(.55,.83)))*(.35+beam);
    float2 cr = float2(mod(w.x+12.,2.*panel)-12.,mod(w.y+37.+12.,panel)-12.); float2 sg = float2(min(abs(cr.x-12.),abs(cr.x-(2.*panel-12.))),0.); float sr = min(length(float2(mod(in1.x,2.*panel)-12.,in1.y-12.)),length(float2(in1.x-(2.*panel-12.),in1.y-12.))); k = mix(k,float3(.30,.36,.34)*(.4+beam),smoothstep(2.8,2.,sr)); k *= 1.-.7*smoothstep(1.,.2,abs(in1.y-12.))*smoothstep(2.,1.4,sr);
    c = k;
  }
  // the volume: birch ply, screwed on, with its own shadow
  float2 vq = w-float2(286.,-158.); float3 vs = volume(vq-float2(17.,26.)); c *= 1.-.58*smoothstep(-.12,.16,vs.x);
  float3 v = volume(vq);
  if (v.x > 0.) {
    float3 n = normalize(float3(-v.y*-1.,-v.z*-1.,1.)); n = normalize(float3(v.yz,1.)); float dif = max(0.,dot(n,normalize(float3(-.42,-.66,.62))));
    float2 gq = float2(vq.x*.94+vq.y*.34,vq.y*.94-vq.x*.34)+v.yz*60.; float grain = noise(float2(gq.x*.022,gq.y*.42))*.6+noise(float2(gq.x*.07,gq.y*1.5))*.4;
    float3 wood = mix(float3(.86,.66,.42),float3(.70,.47,.26),smoothstep(.30,.75,grain)); wood = mix(wood,float3(.93,.90,.84),.35*smoothstep(.5,.8,fbm(vq*.035)));
    float3 k = wood*(shade*.62+sunny*dif*(.42+.62*beam)); float hem = smoothstep(.055,.0,v.x); k = mix(k,wood*float3(.56,.44,.36)*(.4+dif),hem*.7);
    c = mix(c,k,smoothstep(0.,.012,v.x));
  }
  // the rope, and its shadow some way behind it
  float ry = clamp((w.y+620.)/620.,0.,1.); float rx = 377.+swing*46.*ry*ry+2.*sin(w.y*.012+1.);
  float sh = abs(w.x-(rx+20.+6.*ry)); if (pan < .98) c *= 1.-.42*smoothstep(8.,2.,sh)*smoothstep(4.,-10.,w.y);
  // the mat
  float line = top+(3.*noise(float2(p.x/S*.02,3.))-1.5)*S; float d = (p.y-line)/S;
  c *= 1.-.60*smoothstep(-34.,0.,d);
  float edge = smoothstep(-.7,.7,d);
  if (edge > 0.) {
    float far = smoothstep(0.,300.,d); float wr = fbm(float2(p.x/S*.012,d*.05+3.)); float2 grid = mod(float2(p.x/S+7.,d),float2(5.)); float weave = .5+.5*sin((p.x/S+d)*1.9)*sin((p.x/S-d)*1.9);
    float3 vinyl = mix(float3(.300,.128,.300),float3(.185,.082,.205),far); float roll = smoothstep(26.,0.,d);
    float3 k = vinyl*(.80+.26*wr+.05*weave); k += float3(.62,.40,.52)*sunny*roll*smoothstep(0.,7.,d)*.30*(.5+.8*wr); k += float3(.07,.03,.06)*smoothstep(.55,.85,wr)*(1.-far*.6);
    float seam = abs(d-31.); k *= 1.-.55*smoothstep(1.4,.3,seam); k += float3(.42,.26,.36)*.55*smoothstep(1.1,.2,abs(d-35.))*step(.38,fract(p.x/S/8.5));
    k = mix(k,float3(.74,.70,.72),.16*smoothstep(.60,.88,fbm(float2(p.x/S*.03,d*.09)+8.))*smoothstep(80.,6.,d));
    k = mix(k,k*float3(.72,.92,1.12),cold*.6);
    c = mix(c,k,edge);
  }
  // the rope hangs in front of the mat's edge and ends in a coil on it
  if (pan < .98) {
    float dx = w.x-rx, rr = 5.2; if (abs(dx) < rr && w.y < 13.) { float u = dx/rr, z = sqrt(1.-u*u); float tw = sin((w.y*.62+u*2.1)); float3 base = mix(float3(.94,.52,.20),float3(.98,.90,.80),smoothstep(.35,.75,sin(w.y*.205+u*1.1)*.5+.5)); float3 k = base*(shade*.7+sunny*(.18+.9*max(0.,-u*.55+z*.62))*(.5+.6*beam)); k *= .78+.26*tw*z+.12; c = mix(c,k,smoothstep(1.,.86,abs(u))); }
    float2 cq = (w-float2(rx-4.,17.))*float2(1.,2.5); float cr = length(cq); float ring = 0.; if (cr < 46.) { float t = mod(cr+atan(cq.y,cq.x)*1.35,8.5)-4.25; float z = sqrt(max(0.,1.-t*t/18.)); float3 base = mix(float3(.94,.52,.20),float3(.98,.90,.80),smoothstep(.35,.75,sin(atan(cq.y,cq.x)*cr*.19)*.5+.5)); float3 k = base*(shade*.55+sunny*.62*z*(.75-.25*cq.y/46.)); c = mix(c,k*(.35+.65*z),smoothstep(46.,44.,cr)*smoothstep(4.,7.,cr)); } else c *= 1.-.35*smoothstep(60.,44.,cr)*step(0.,d);
  }
  // dust in the light
  for (int i = 0; i < 2; i++) { float f = float(i); float2 q = p/S*(.020+.012*f)+float2(time*(.045+.03*f),-time*.03+f*9.); float2 id = floor(q); float2 o = float2(hash(id+f*7.),hash(id+31.+f)); float r = length(fract(q)-.2-.6*o); c += sunny*.55*beam*smoothstep(.045,.0,r)*step(d,-6.)*(.5+.5*sin(time*.9+o.x*40.)); }
  c *= dim;
  // the sheet of ice
  float jag = (noise(float2(p.x/S*.055,slab*.0+4.))-.5)*9.+(noise(float2(p.x/S*.31,9.))-.5)*4.; float i = (p.y-slab)/S-jag*.55;
  c *= 1.-.45*smoothstep(-30.,0.,i);
  if (i > -.8) {
    float vein = 1.-smoothstep(.0,.035,abs(fbm(p/S*.012+21.)-.5)), cloud = fbm(p/S*float2(.010,.016)+3.); float bub = smoothstep(.16,.09,abs(length(fract(p/S*.045)-.5-.3*(hash(floor(p/S*.045))-.5))-.05-.10*hash(floor(p/S*.045)+4.)))*step(.80,hash(floor(p/S*.045)+9.));
    float3 k = mix(float3(.715,.870,.925),float3(.865,.950,.975),cloud*1.25); k = mix(k,float3(.96,.99,1.),vein*.40+bub*.22); k += .10*smoothstep(120.,0.,i);
    float rimE = smoothstep(15.,2.,i); k = mix(k,float3(.98,1.,1.),rimE*.8); k = mix(k,float3(.38,.66,.74),smoothstep(2.6,4.2,i)*smoothstep(7.5,4.6,i)*.55);
    c = mix(c,k,smoothstep(-.8,.8,i));
  }
  c = c/(1.+max(0.,max(c.r,max(c.g,c.b))-1.)*.6); c += (hash(p0+fract(time)*61.)-.5)*.014;
  return half4(half3(clamp(c,0.,1.)),1.);
}`;
