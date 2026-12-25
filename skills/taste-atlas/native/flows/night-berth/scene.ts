// The compartment, seen by somebody lying down: one shader draws the night outside, the wet glass, the blind, the curtain,
// the sill, the blanket and the sheet you read on. Everything in it is lit by the same three lights: the reading lamp,
// whatever is outside, and the lamps of a station going past.
// Lengths are in points of a 402 wide phone; `S` scales them to the window that fits this one.
import { Skia } from "@shopify/react-native-skia";

export const PLACE = { city: 0, sea: 1, station: 2, fields: 3, alps: 4, rhine: 5 } as const;
export const WEATHER = { clear: 0, rain: 1, snow: 2, cloud: 3, fog: 4 } as const;

const common = `
uniform shader land;
uniform float2 size;
uniform float4 win;    // the glass: centre x, centre y, half width, half height
uniform float hz;      // where the horizon is on the screen: always at the height of your eye
uniform float sheet;   // where the folded sheet begins
uniform float eye;     // 1 upper bunk, 0 middle, -1 lower
uniform float time;
uniform float run;     // how far the train has gone
uniform float dot1;    // points in one pixel of the canvas
uniform float4 here;   // place, weather, moon (0 new, .5 full, below 0 none), hour (10 is the other end of the night), plus the
                       // way still to go: -1 a whole stop before you are there, 0 when you are. The station keeps its clock in moon.
uniform float4 next;   // the same for what comes into view from the right
uniform float wipe;    // 0 all here, 1 all next
uniform float lamp;
uniform float blind;   // 0 up, 1 down
uniform float curtain; // 0 tied back, 1 closed
uniform float hand;    // somebody else's
uniform float4 cup;    // coffee, tea, how full of steam, where on the sill

float S;
float two(float x) { return x*x; }
float hash(float2 p) { float3 a = fract(p.xyx*float3(.1031,.1030,.0973)); a += dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
float2 hash2(float2 p) { return float2(hash(p),hash(p+37.7)); }
float noise(float2 p) {
  float2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+float2(1.,0.)),f.x),mix(hash(i+float2(0.,1.)),hash(i+float2(1.,1.)),f.x),f.y);
}
float fbm(float2 p) { return .5*noise(p)+.27*noise(p*2.03+7.1)+.15*noise(p*4.1+3.7)+.08*noise(p*8.3+1.9); }
float box(float2 p, float2 b, float r) { float2 q = abs(p)-b+r; return min(max(q.x,q.y),0.)+length(max(q,0.))-r; }
float rod(float2 p, float2 a, float2 b, float r) { float2 u = p-a, v = b-a; return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.))-r; }
float melt(float a, float b, float k) { float h = max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float inside(float d) { return clamp(.5-d,0.,1.); }

// One strip of the drawing. up is the height over its ground.
float3 strip(float row, float x, float up, float grow) {
  float v = up*1.5/grow;
  if (v < .5 || v > 158.) return float3(0.);
  return land.eval(float2(mod(x*1.5/grow,2048.),(row+1.)*160.-v)).rgb;
}
// The same, smeared by the speed of the train.
float3 smear(float row, float x, float up, float grow, float w) {
  return (strip(row,x-w,up,grow)+strip(row,x-w*.33,up,grow)+strip(row,x+w*.33,up,grow)+strip(row,x+w,up,grow))*.25;
}
`;

const outside = `
// The lamps of a line of masts: where the nearest one is now.
float mast(float x, float gap, float k) { return mod(x+run*k+gap*.5,gap)-gap*.5; }

float3 stars(float2 q, float amount) {
  float2 g = q*.115, c = floor(g), h = hash2(c);
  float d = length(fract(g)-.2-.6*h);
  float b = step(.80,hash(c+9.1))*pow(hash(c+3.3),3.);
  return float3(.78,.86,1.)*smoothstep(.16,.0,d)*b*amount*(.75+.25*sin(time*(1.+h.x*2.)+h.y*40.))*1.5;
}

// A real disc with its own phase, seas, and the haze round it. x of the answer is how much sky it hides.
float4 moon(float2 q, float phase, float haze) {
  float2 at = float2(58.,-min(172.,(hz-win.y+win.w)/S-40.)), d = (q-at)/16.5;
  float r = length(d);
  float a = (phase-.5)*6.28318;
  float3 n = float3(d,sqrt(max(0.,1.-r*r)));
  float light = smoothstep(-.06,.16,dot(n,float3(-sin(a),0.,cos(a))));
  float seas = smoothstep(.42,.66,fbm(d*2.1+float2(4.2,1.3)));
  float3 face = float3(1.,.955,.86)*(1.-.24*seas)*(.86+.14*n.z)*light;
  float disc = 1.-smoothstep(.96,1.02,r);
  float full = .5-.5*cos(phase*6.28318);
  float3 glow = float3(.62,.70,.88)*(.55*exp(-r*.95)+.20*exp(-r*.30)+.05*exp(-r*.10))*full*haze;
  float ring = exp(-two((r-5.4)/.8))*.035*full*haze;
  return float4(face*disc+glow*(1.-disc)+ring,disc);
}

float3 lampglow(float2 d, float3 tint, float r) {
  float l = length(d)/r;
  return tint*(1.5*exp(-l*l*2.5)+.42/(1.+l*l*1.6)+.06/(1.+l*.6));
}

// Snow in three depths; it streaks because you are the one who moves.
float3 snowfall(float2 q, float amount) {
  float s = 0.;
  for (int i = 0; i < 4; i++) {
    float k = float(i), z = 1.+k*.8;
    float2 g = float2(q.x+run*(.62/z)+sin(q.y*.02+k)*8.,q.y-time*(62./z)+q.x*.10)*float2(.013,.034)*z;
    float2 c = floor(g), h = hash2(c+k*19.);
    float2 d = (fract(g)-.18-.64*h)*float2(1./.013,1./.034)/z;
    d.x *= mix(.32,.75,k/3.);
    s += smoothstep((k == 0. ? 4.6 : 3.1-k*.45)*(.55+.6*h.y),.2,length(d))*(k == 0. ? .62 : .95-.17*k)*step(h.x,k == 0. ? .30 : .66);
  }
  return float3(.86,.90,1.)*s*amount;
}
float3 rainfall(float2 q, float amount) {
  float s = 0.;
  for (int i = 0; i < 3; i++) {
    float k = float(i), z = 1.+k*.7;
    float2 g = float2(q.x+q.y*(.85+.1*k)+run*.5/z,q.y-time*(520./z))*float2(.05,.0085)*z;
    float2 c = floor(g); float h = hash(c+k*7.);
    s += smoothstep(.10,.0,abs(fract(g.x)-.15-.7*h))*smoothstep(0.,.5,fract(g.y))*smoothstep(1.,.75,fract(g.y))*step(.45,h)*(.22-.05*k);
  }
  return float3(.55,.62,.74)*s*amount;
}

float3 clouds(float2 q, float3 c, float3 low, float3 high, float cover, float k) {
  float2 u = float2(q.x*.0065+run*.00022+time*.004,q.y*.017);
  float f = fbm(u+float2(0.,fbm(u*1.7)*.9));
  float m = smoothstep(cover,cover+.26,f);
  float edge = smoothstep(cover,cover+.12,f)-smoothstep(cover+.12,cover+.30,f);
  return mix(c,mix(low,high,smoothstep(-230.,0.,q.y))+edge*k,m*.88);
}

float3 city(float2 q, float W, float M, float wet, float D, float roll) {
  float run = D > .5 ? roll*1500.+150. : run;   // in the morning you arrive, and stand
  float up = -q.y;
  float t = clamp(up/260.,0.,1.);
  float3 c = mix(float3(.74,.44,.36),float3(.33,.36,.55),smoothstep(0.,.20,t));
  c = mix(c,float3(.085,.13,.29),smoothstep(.10,.55,t)); c = mix(c,float3(.025,.045,.13),smoothstep(.5,1.,t));
  c = mix(c,mix(float3(1.,.84,.67),float3(.52,.68,.86),smoothstep(0.,.75,t)),D);
  if (W < .5) c += stars(q,smoothstep(.35,.9,t)*(1.-D));
  if (W > .5) {
    float3 lid = mix(float3(.055,.080,.165),float3(.46,.34,.35),exp(-t*4.2));
    lid = mix(lid,mix(float3(.80,.80,.80),float3(.60,.66,.74),t),D);
    c = W < 2.5 || W > 3.5 ? lid : c;
    c = clouds(q,c,mix(W < 1.5 ? float3(.040,.058,.120) : float3(.07,.09,.16),float3(.56,.62,.70),D),mix(W < 2.5 ? float3(.25,.22,.30) : float3(.33,.24,.23),float3(.86,.84,.80),D),W > 2.5 && W < 3.5 ? .44 : .36,.05);
  }
  if (M >= 0.) { float4 m = moon(q,M,1.); c = mix(c,m.rgb,m.a)+m.rgb*(1.-m.a); }
  float air = W > 3.5 ? .82 : W > .5 && W < 2.5 ? .42 : .12;
  float3 haze = mix(mix(float3(.30,.25,.31),float3(.27,.25,.28),step(.5,W)),float3(.80,.80,.80),D);
  // the old town, far off
  float3 a = strip(0.,q.x+run*.022+232.,up+2.,1.22);
  float3 ink = mix(mix(float3(.055,.065,.14),float3(.15,.14,.24),a.b),haze,air*.75+.12);
  ink = mix(ink,mix(float3(.47,.54,.62),float3(.72,.72,.72),a.b),D);
  c = mix(c,ink+a.g*float3(1.,.72,.36)*(1.-air*.5)*(1.-D),a.r);
  c += (1.-D)*float3(.62,.33,.15)*.22*exp(-abs(up-4.)*.045);
  // the houses beside the line
  float y1 = up+(30.+12.*eye);
  float3 b = smear(1.,q.x+run*.17,y1,.92,.9);
  float3 wall = mix(float3(.030,.032,.065),float3(.125,.105,.145),b.b)*(1.+.7*exp(-y1*.03));
  float3 pane = mix(float3(1.,.62,.24),float3(1.,.84,.58),hash(floor(float2((q.x+run*.17)/13.8,y1/14.8))));
  float who = (1.-b.r)*25.; float3 plaster = who < .5 ? float3(.80,.58,.34) : who < 1.5 ? float3(.62,.32,.25) : who < 2.5 ? float3(.80,.74,.62) : float3(.52,.58,.58);   // the drawing hides the colour of a house in how solid it is
  wall = mix(wall,plaster*(.42+.9*b.b),D*step(.04,b.b)+D*.0); wall = mix(wall,float3(.24,.27,.31),D*step(b.b,.04));
  c = mix(c,mix(wall+smoothstep(.15,.75,b.g)*pane*mix(1.05,.10,D),haze*.8,air*.45),smoothstep(0.,.85,b.r));
  // the street, then the rails
  float g = 30.+12.*eye;
  if (up < -g) {
    float z = (-up-g);
    float3 road = mix(float3(.105,.090,.100),float3(.026,.026,.042),smoothstep(0.,120.,z));
    // a wet street is a second town, upside down and out of breath
    float shake = (noise(float2(q.x*.05+run*.02,z*.55-time*.6))-.5)*(3.+z*.10);
    float mirror = (strip(1.,q.x+run*.17+shake,z*.62+2.,.92).g+strip(1.,q.x+run*.17+shake*1.6,z*.62+10.,.92).g+strip(1.,q.x+run*.17-shake,z*.50+18.,.92).g)*.34;
    road = mix(road,float3(.085,.095,.165)*(1.15-.006*z),wet*.8);
    road += mirror*float3(1.,.62,.28)*(.16+1.0*wet)*exp(-z*.016);
    float lxr = mast(q.x+120.+shake*1.5,560.,.42); road += float3(1.,.58,.24)*(.10+.80*wet)*exp(-two(lxr/(7.+z*.07)))*exp(-z*.012)*(.6+.6*noise(float2(q.x*.2,z*.35)));
    float shine = noise(float2((q.x+run*.42)*.022,z*.10))*noise(float2((q.x+run*.42)*.13,z*.5));
    road += (float3(1.,.6,.28)*(.20*wet+.10)*shine)*exp(-z*.017);
    if (W > 1.5 && W < 2.5) road = mix(road,float3(.32,.36,.50),.66*(.7+.3*noise(float2((q.x+run*.5)*.03,z*.2))));
    for (int i = 0; i < 4; i++) { float rail = 34.+float(i)*float(i)*9.+float(i)*13.; float d = abs(z-rail); road += float3(.80,.62,.52)*smoothstep(1.7,.2,d)*(.16+.4*exp(-two(mast(q.x,1500.,1.)/170.))); road *= 1.-.35*smoothstep(4.,1.,abs(z-rail-3.)); }
    road = mix(road,road*1.3+mix(float3(.46,.45,.43),float3(.30,.30,.30),smoothstep(0.,120.,z))*(.9+.2*noise(float2((q.x+run*.42)*.05,z*.2))),D);
    c = road;
  }
  // a local train coming the other way, now and then
  float tr = q.x+mod(run*1.05+700.,4600.)-1500., ty = up+g+34.;
  if (tr > 2. && tr < 1200. && ty > 0. && ty < 32.) {
    float3 r2 = smear(4.,tr,ty,1.08,1.6);
    float3 body = mix(mix(float3(.24,.030,.040),float3(.60,.085,.075),r2.b),float3(.62,.16,.12),D*.5)*smoothstep(0.,4.,ty);
    c = mix(c,mix(body,float3(1.,.86,.58),smoothstep(.25,.9,r2.g)),smoothstep(32.,31.,ty)*smoothstep(0.,1.5,ty));
  }
  // wires, dipping between masts
  float mx = mast(q.x,1500.,1.);
  float sag = mast(q.x,750.,1.)/375.;
  for (int i = 0; i < 2; i++) { float w = up-(168.+34.*float(i))-(20.-9.*float(i))*sag*sag; c = mix(c,float3(.012,.014,.03),.8*smoothstep(1.7,.4,abs(w))); }
  // the mast itself, too close to be sharp
  c = mix(c,float3(.012,.013,.028),.9*smoothstep(15.,4.,abs(mx))*step(-140.,up));
  // sodium lamps along the platform road
  float lx = mast(q.x+120.,560.,.42);
  float2 ld = float2(lx,q.y+70.);
  c = mix(c,float3(.02,.02,.04),.9*smoothstep(2.6,.9,abs(lx))*step(up,70.)*step(-60.,up));
  c += lampglow(ld,float3(1.,.60,.24),9.+6.*air)*(.8+.5*air)*(1.-D);
  float3 fog = mix(mix(float3(.30,.24,.25),float3(.13,.13,.18),t),float3(.80,.80,.79),D);
  c = mix(c,fog,W > 3.5 ? .62 : 0.);
  return c;
}

float3 sea(float2 q, float W, float M, float wet, float D, float roll) {
  float far = 475.+roll*420.+46.*sin(time*.05);   // the tower of the bridge waits for you in the window
  float up = -q.y, t = clamp(up/260.,0.,1.);
  float3 c = mix(float3(.115,.165,.27),float3(.014,.028,.080),pow(t,.62));
  c += float3(.24,.15,.09)*.5*exp(-up*.05);
  // on the way back you cross at sunrise
  float3 dawn = mix(float3(1.,.74,.46),float3(.93,.62,.55),smoothstep(0.,.22,t)); dawn = mix(dawn,float3(.42,.50,.70),smoothstep(.18,.85,t));
  dawn = mix(dawn,float3(1.,.80,.62),.5*smoothstep(.46,.70,fbm(float2(q.x*.006+run*.0001,up*.03)))*smoothstep(1.,.3,t)); dawn += float3(1.,.75,.40)*(.9*exp(-dot(q-float2(58.,-13.),q-float2(58.,-13.))*.010)+.35*exp(-length(q-float2(58.,-13.))*.022));
  c = mix(c,dawn,D);
  if (W < .5) c += stars(q,1.25*smoothstep(.05,.5,t)*(1.-D));
  if (W > .5 && D < .5) { c = mix(c,float3(.055,.068,.105),W == 3. ? .3 : .85); c = clouds(q,c,float3(.028,.036,.062),float3(.10,.11,.15),W == 3. ? .47 : .36,M >= 0. ? .10 : .02); }
  float4 m = float4(0.);
  if (M >= 0.) { m = moon(q,M,1.15); c = mix(c,m.rgb,m.a)+m.rgb*(1.-m.a); }
  float air = W > 3.5 ? .85 : W > .5 && W < 2.5 ? .45 : .10;
  // the far shore, then the road bridge with its two towers
  float shore = hash(floor(float2(q.x+run*.02,1.)*.21));
  c = mix(c,float3(.56,.47,.52),D*smoothstep(4.+4.*noise(float2(q.x*.03,1.)),1.,up)*step(0.,up));
  c += (1.-D)*float3(1.,.70,.40)*step(.62,shore)*smoothstep(2.6,.4,abs(up-2.5))*(1.-air)*.8;
  float3 b = strip(2.,q.x+far,up+1.,1.22);
  float3 steel = mix(float3(.035,.05,.10),float3(.18,.21,.30),b.b);
  steel = mix(steel,float3(.42,.37,.46)+.16*b.b,D);
  c = mix(c,mix(steel,float3(.09,.10,.14),air*.8*(1.-D)),b.r);
  float red = step(120.,up);
  c += b.g*mix(float3(1.,.80,.55),float3(1.,.16,.10),red)*(1.-air*.4)*(1.-.85*D);
  if (up < 0.) {
    float z = q.y;                          // how far under the horizon
    float d = 900./(z+7.);                  // distance on the water
    float3 deep = mix(float3(.075,.115,.20),float3(.008,.018,.042),smoothstep(0.,120.,z));
    if (W > .5) deep *= .7;
    float2 w = float2((q.x+run*(.05+z*.0042))*(.010+.0009*z)*2.2,d*1.55+time*.18);
    float swell = noise(float2(w.x*1.9,w.y*2.2))*.6+noise(w*float2(5.1,4.7)+time*.35)*.4;
    if (D > .5) deep = mix(float3(.86,.62,.52),float3(.20,.27,.40),smoothstep(0.,90.,z));
    c = deep*(.72+.62*swell);
    if (D > .5) { float way = exp(-two((q.x-58.)/(13.+z*.5))); c += float3(1.,.74,.42)*way*smoothstep(.46,.68,noise(float2((q.x+run*.06)*.10+z*.03,d*5.2+time*.8))+.10)*exp(-z*.008); }
    // the moon lies on the water as a road of broken light
    if (M >= 0.) { float road = exp(-two((q.x-58.)/(15.+z*.42))); float chip = smoothstep(.50,.70,noise(float2((q.x+run*.06)*.10+z*.03,d*5.2+time*.8))+.12*exp(-z*.03)); c += float3(.92,.90,.82)*road*chip*(.95*exp(-z*.0075))*(W == 3. ? .5 : 1.); }
    // the bridge lamps, standing on their heads
    float bx = mod((q.x+far)*1.5/1.22-12.,32.)/32.;
    c += float3(1.,.74,.42)*.42*exp(-two((bx-.02)/.05))*exp(-z*.030)*smoothstep(.40,.72,swell)*(1.-air*.5)*(1.-D);
  }
  // our own bridge: a kerb and a railing right under the window
  float edge = 134.+34.*eye;
  float r = q.y-edge;
  float post = abs(mod(q.x+run*1.2,96.)-48.);
  c = mix(c,float3(.018,.022,.036),.62*smoothstep(13.,5.,post)*step(0.,r+30.));
  c = mix(c,float3(.05,.058,.085),.9*smoothstep(3.4,1.4,abs(r+30.)));
  c = mix(c,mix(float3(.075,.080,.105),float3(.03,.032,.045),smoothstep(0.,60.,r)),smoothstep(-1.5,1.5,r));
  c = mix(c,mix(float3(.085,.095,.125),float3(.80,.74,.70),D),W > 3.5 ? .6 : 0.);
  return c;
}

float3 station(float2 q, float W, float M, float roll) {
  q.x += roll*620.;
  float up = -q.y;
  // the roof, its lamps, the train across the tracks
  float gx = q.x-roll*380.;
  float3 a = strip(4.,gx+90.,up+46.,1.5);
  float3 c = mix(float3(.065,.095,.105),float3(.30,.37,.365),a.b);
  c = mix(c,float3(.070,.115,.17)*(1.+.6*noise(float2(gx*.05,up*.09))),step(.30,a.g)*step(a.g,.40)*step(30.,up));
  c += smoothstep(.55,1.,a.g)*mix(float3(.95,.92,.74),float3(1.,.80,.46),step(up,14.))*.95;
  c = mix(c,float3(.050,.068,.075),smoothstep(168.,205.,up)*.8);
  float tube = abs(mod(gx+40.,190.)-95.);
  float2 td = float2(max(0.,tube-34.),up-150.);
  c += float3(.80,.95,.88)*(1.25*exp(-dot(td,td)*.09)+.42*exp(-length(td)*.026));
  c += float3(.35,.42,.38)*.18*exp(-abs(up-40.)*.012);
  // the edge of the platform and its floor
  float floorY = 40.+34.*eye;
  float z = q.y-floorY;
  if (z > -46.) c = mix(c,float3(.045,.050,.055),smoothstep(-46.,-40.,z)*step(z,0.)*.0);
  // people stand on it; their feet move with your eye
  float px = q.x;
  float3 b = strip(5.,px+1010.,up+floorY+18.,1.30);
  if (z > 0.-18.) {
    float d = z+18.;
    float2 tile = float2((px)*(60./(d+60.)),220./(d+26.));
    float3 ground = mix(float3(.40,.43,.40),float3(.17,.185,.18),smoothstep(0.,130.,d));
    ground *= .86+.14*step(.06,abs(fract(tile.x*.045)-.5)*1.)*step(.10,fract(tile.y*2.2));
    float ref = exp(-two((mod(gx+40.,190.)-95.)/46.));
    ground += float3(.62,.74,.66)*.38*ref*exp(-d*.020)*(.7+.6*noise(float2(px*.12,d*.05)));
    c = mix(c,ground,smoothstep(0.,1.5,d));
    float safe = smoothstep(3.6,1.6,abs(d-70.-26.*eye));
    c = mix(c,float3(.86,.84,.74),safe*.8);
    float shadow = strip(5.,px+1010.-d*.5,d*1.6,1.30).r*exp(-d*.05); c *= 1.-.55*shadow;
  }
  float3 coat = mix(float3(.028,.034,.052),float3(.74,.70,.62),pow(b.b,1.7));
  float warm = step(.5,hash(float2(floor((px+1010.)/60.),2.)));
  coat *= mix(float3(1.),float3(1.16,.90,.74),warm);
  float board = step(.45,b.g)*step(b.b,.02);
  float3 seen = mix(coat,float3(.045,.16,.42),board);
  seen += smoothstep(.62,1.,b.g)*float3(1.,.97,.84)*(b.b > .02 ? 1. : 0.);
  c = mix(c,seen,b.r);
  // the hands of the clock
  float2 h = float2(q.x+141.6,up-94.7+floorY); float m = M*24.*6.28318, hr = M*2.*6.28318;
  if (length(h) < 16.) { c = mix(c,float3(.04,.05,.07),max(inside(rod(h,float2(0.),12.*float2(sin(m),cos(m)),1.1)),inside(rod(h,float2(0.),8.*float2(sin(hr),cos(hr)),1.5)))); }
  float air = W > 3.5 ? .30 : .06;
  c = mix(c,float3(.30,.34,.32),air);
  return c;
}

float3 fields(float2 q, float W, float M, float wet, float roll) {
  float far = 425.+roll*520.+36.*sin(time*.05);
  float up = -q.y, t = clamp(up/270.,0.,1.);
  float3 c = mix(float3(.052,.066,.115),float3(.006,.011,.034),pow(t,.55));
  c += float3(.30,.17,.07)*.32*exp(-up*.055)*exp(-two((q.x-120.)/130.));   // a town behind the hill
  // the milky way only shows where nobody lives
  if (W < .5 || W == 3.) { float band = exp(-two((q.x*.55+up-190.)/52.)); c += float3(.055,.065,.10)*band*(.5+.9*fbm(q*.022)); c += stars(q,1.7+band); c += stars(q*1.9+40.,1.+band*1.4)*.6; }
  if (W > .5) c = clouds(q,mix(c,float3(.030,.036,.055),W == 3. ? 0. : .8),float3(.014,.018,.032),float3(.06,.06,.075),W == 3. ? .50 : .36,.02);
  if (M >= 0.) { float4 m = moon(q,M,1.); c = mix(c,m.rgb,m.a)+m.rgb*(1.-m.a); }
  float bright = M >= 0. ? 1. : 0.;
  float hill = 12.+9.*sin((q.x+run*.03)*.012)+5.*sin((q.x+run*.03)*.031+1.);
  c = mix(c,mix(float3(.013,.018,.034),float3(.045,.058,.095),bright),smoothstep(-1.,1.,hill-up));
  // two mills blinking, both a little out of step
  for (int i = 0; i < 2; i++) { float x = mod(q.x+run*.03+float(i)*74.+60.,430.)-215.; c += float3(1.,.12,.08)*exp(-dot(float2(x,up-46.-float(i)*9.),float2(x,up-46.-float(i)*9.))*.12)*(.25+.75*smoothstep(.5,.9,sin(time*1.7+float(i)*.7))); }
  float y1 = up+10.+4.*eye;
  float3 a = strip(3.,q.x+far,y1,1.12);
  c = mix(c,mix(float3(.008,.011,.022),float3(.030,.040,.068),a.b+.4*bright),a.r);
  c += smoothstep(.3,1.,a.g)*float3(1.,.66,.28)*1.15;
  c += float3(1.,.55,.20)*.10*exp(-length(float2(q.x+far-468.,q.y-2.))*.022);
  if (y1 < 0.) {
    float z = -y1;
    float furrow = sin((q.x+run*(.12+z*.006))*(3.2/(z*.10+3.))+z*.02);
    float white = W > 1.5 && W < 2.5 ? .9 : smoothstep(.46,.62,noise(float2((q.x+run*(.11+z*.003))*.014,z*.045)));
    float3 soil = mix(float3(.010,.012,.020),float3(.026,.032,.050),.5+.5*furrow*exp(-z*.01));
    c = mix(soil,mix(float3(.075,.092,.150),float3(.22,.27,.39),bright),white*.8);
    c += float3(1.,.55,.20)*(.10+.40*white)*exp(-length(float2(q.x+far-468.,(z-6.)*3.))*.026);
  }
  // our own windows run beside us on the ground
  float g = q.y-86.-22.*eye;
  if (g > 0.) { float x = q.x+q.y*.25; float p = box(float2(mod(x,210.)-105.,g-34.),float2(62.,22.),12.); c += float3(1.,.66,.33)*.17*smoothstep(26.,-10.,p)*(.65+.7*noise(float2((q.x+run*.9)*.03,g*.12))); }
  float hx = q.x+run*.55; float hedge = 9.+26.*smoothstep(.40,.85,noise(float2(hx*.006,3.)))+9.*noise(float2(hx*.05,1.))+4.*noise(float2(hx*.19,2.));
  c = mix(c,float3(.007,.009,.018),.95*smoothstep(-5.,5.,hedge-up-96.-20.*eye));
  c = mix(c,float3(.055,.062,.080),W > 3.5 ? .7 : 0.);
  return c;
}

float ridge(float x, float seed) { float a = 0., k = 1., f = .0105; for (int i = 0; i < 5; i++) { a += k*(1.-abs(2.*noise(float2(x*f+seed,seed*3.1))-1.)); k *= .47; f *= 2.13; } return a; }
// Rock and snow as height: buttresses run down from the summits and split on the way.
float crag(float2 p) {
  p.x += 9.*noise(p*float2(.035,.022)); float a = 0., k = 1.; float2 u = float2(p.x*.026+p.y*.006,p.y*.013);
  for (int i = 0; i < 5; i++) { a += k*(1.-abs(2.*noise(u)-1.)); k *= .52; u = float2(u.x*2.05+u.y*.7,u.y*1.9-u.x*.25)+4.3; }
  return a;
}

float3 alps(float2 q, float W, float M, float wet, float roll) {
  float far = 930.+roll*600.+40.*sin(time*.05);
  float up = -q.y, t = clamp(up/260.,0.,1.);
  float3 c = mix(float3(1.,.79,.58),float3(.97,.655,.60),smoothstep(0.,.26,t));
  c = mix(c,float3(.68,.58,.74),smoothstep(.22,.55,t)); c = mix(c,float3(.31,.40,.65),smoothstep(.50,1.,t));
  float veil = fbm(float2(q.x*.006+run*.00012+2.,up*.034)); c = mix(c,float3(1.,.72,.60),.6*smoothstep(.47,.70,veil)*smoothstep(1.,.35,t));
  if (M >= 0.) { float4 m = moon(q+float2(130.,-40.),M,0.); c = mix(c,mix(c,float3(1.,.95,.92),.8),m.a*step(.1,m.r)); }
  c += stars(q,.25*smoothstep(.75,1.,t));
  float sx = q.x+4.+roll*70.+time*.06;
  // two chains: the further one already has the sun, the nearer one is still blue
  for (int i = 0; i < 2; i++) {
    float k = float(i), x = sx*(1.+k*.7)+k*400.+(1.-k)*35.;
    float h = (i == 0 ? 74. : 20.)+(i == 0 ? 62. : 36.)*(ridge(x,3.7+k*5.)-.80);
    float d = h-up;
    if (d > -1.) {
      float2 u = float2(x,d*(i == 0 ? 1. : 1.4));
      float h0 = crag(u), e = 1.6;
      float2 gr = float2(crag(u+float2(e,0.))-h0,crag(u+float2(0.,e))-h0)/e;
      float face = gr.x*5.5+gr.y*2.2+(ridge(x-2.,3.7+k*5.)-ridge(x+2.,3.7+k*5.))*-.9*exp(-d*.05);
      float sunny = smoothstep(-.42,.46,face);
      float3 sun = i == 0 ? mix(float3(.98,.53,.45),float3(1.,.835,.72),smoothstep(20.,120.,up)) : float3(.62,.50,.66);
      float3 shade = i == 0 ? mix(float3(.50,.42,.60),float3(.40,.42,.66),smoothstep(20.,120.,up)) : float3(.29,.32,.52);
      float steep = smoothstep(.36,.85,length(gr)*3.1)*smoothstep(.25,.75,noise(u*float2(.10,.05)));
      float3 m = mix(shade,sun,sunny); m = mix(m,m*float3(.54,.50,.64),steep*(i == 0 ? .62 : .45));
      m = mix(m,float3(.96,.70,.63),(i == 0 ? .62 : .40)*exp(-max(0.,up-8.)*(i == 0 ? .030 : .055)));
      c = mix(c,m,smoothstep(-.8,.6,d));
    }
  }
  // blue hills, each with its own mist
  for (int i = 0; i < 3; i++) {
    float k = float(i), x = q.x+run*(.022+.022*k);
    float h = 21.-k*13.+9.*sin(x*(.013+.004*k)+k*2.1)+5.*noise(float2(x*.045,k));
    float fir = 3.5*hash(float2(floor(x*(.55-.08*k)),k))*(.5+k*.4);
    float3 m = mix(float3(.375,.395,.58),float3(.150,.195,.295),k*.5);
    m = mix(m,float3(.90,.69,.66),(.70-.12*k)*smoothstep(26.,0.,up-h+30.+4.*k)*noise(float2(x*.012-time*.012,k*4.))*1.6);
    c = mix(c,m,smoothstep(-1.,1.,h+fir-up));
  }
  float y1 = up+44.+15.*eye;
  float3 a = strip(7.,q.x+far,y1,1.06);
  float3 v = mix(float3(.085,.115,.165),float3(.74,.66,.72),smoothstep(.1,1.,a.b));
  c = mix(c,mix(v,float3(.82,.64,.64),.16)+smoothstep(.5,1.,a.g)*float3(.95,.52,.16),a.r);
  if (y1 < 0.) {
    float z = -y1;
    float frost = noise(float2((q.x+run*(.16+z*.005))*.03,z*.13))*.6+noise(float2((q.x+run*(.16+z*.005))*.13,z*.5))*.4;
    c = mix(float3(.40,.42,.545),float3(.80,.72,.775),smoothstep(.25,.72,frost));
    c = mix(c,float3(.30,.345,.42),smoothstep(10.,120.,z)*.55);
    c += float3(.35,.16,.10)*exp(-z*.06);
  }
  float fx = q.x+run*.60, post = abs(mod(fx,74.)-37.), fy = up+104.+26.*eye;
  float wood = max(smoothstep(4.2,2.4,post)*step(fy,26.),max(smoothstep(2.6,1.4,abs(fy-19.-2.*sin(fx*.04))),smoothstep(2.6,1.4,abs(fy-7.+2.*sin(fx*.05)))));
  c = mix(c,mix(float3(.12,.12,.18),float3(.62,.50,.55),smoothstep(17.,20.,fy)*.6),wood*step(-40.,fy)*.9);
  return c;
}

float3 rhine(float2 q, float W, float M, float wet, float D, float roll) {
  float run = D > .5 ? run : roll*6000.;   // in the morning you arrive, and stand
  float up = -q.y, t = clamp(up/260.,0.,1.);
  float3 c = mix(float3(1.,.93,.79),float3(.80,.875,.92),smoothstep(0.,.30,t)); c = mix(c,float3(.42,.63,.83),smoothstep(.2,1.,t));
  float puff = fbm(float2(q.x*.0085+run*.00015+3.,up*.021)); c = mix(c,float3(1.,.975,.93),.85*smoothstep(.48,.70,puff)*smoothstep(.06,.4,t));
  c += float3(.55,.36,.12)*.55*exp(-length(float2(q.x+100.,up-34.))*.016);
  float hill = 25.+9.*sin((q.x+run*.012)*.011+1.); c = mix(c,float3(.62,.715,.76),smoothstep(-1.,1.,hill-up)*.9);
  float gx = q.x+run*.060+640.;
  float3 a = strip(6.,gx,up+5.,1.36);
  float id = hash(float2(floor(gx*1.5/1.36/30.),4.));
  float3 face = id < .3 ? float3(.93,.80,.62) : id < .55 ? float3(.90,.68,.56) : id < .8 ? float3(.93,.90,.82) : float3(.72,.77,.74);
  float3 tile = float3(.56,.29,.21);
  float3 h = mix(mix(float3(.17,.23,.22),tile,smoothstep(.12,.17,a.b)),face,smoothstep(.40,.52,a.b)*1.)*(.72+.34*a.b);
  if (a.b < .12) h = mix(float3(.14,.19,.18),float3(.21,.28,.20),noise(float2(gx*.12,up*.2)));
  if (a.g > .22) h = a.g > .5 ? mix(float3(.32,.50,.40),float3(.92,.76,.36),smoothstep(.5,.7,a.b)) : mix(float3(.30,.12,.10),float3(.86,.45,.34),smoothstep(.02,.56,a.b));
  c = mix(c,mix(h,float3(.96,.89,.78),.16),a.r);
  if (up < -4.) {
    float z = -up-4.;
    float ripple = noise(float2((q.x+run*.12)*.035,z*.42-time*.25))*.6+noise(float2((q.x+run*.2)*.11,z*.9+time*.4))*.4;
    float3 m = strip(6.,gx+(ripple-.5)*7.,z*1.15+3.,1.36);
    float3 water = mix(float3(.42,.58,.62),float3(.20,.37,.42),smoothstep(0.,120.,z));
    water = mix(water,mix(float3(.24,.28,.25),float3(.80,.55,.42),m.b),m.r*.50*exp(-z*.012));
    water += float3(1.,.93,.75)*.55*smoothstep(.62,.80,ripple)*exp(-two((q.x+100.)/90.));
    c = water+.10*(ripple-.4);
  }
  float r = q.y-116.-34.*eye;
  float post = abs(mod(q.x+run*1.1,120.)-60.);
  c = mix(c,float3(.23,.27,.29),.75*smoothstep(8.,3.,post)*step(-34.,r));
  c = mix(c,float3(.30,.34,.35),smoothstep(3.6,2.,abs(r+34.)));
  c = mix(c,mix(float3(.62,.60,.55),float3(.40,.39,.37),smoothstep(0.,60.,r)),smoothstep(-1.5,1.5,r));
  if (W > .5 && W < 1.5) c = mix(c,float3(.60,.66,.70),.35);
  // the same river in the evening, when the way back starts
  if (D > .5) {
    float3 n = c*float3(.115,.150,.290); float3 dusk = mix(float3(.56,.34,.36),float3(.05,.085,.22),smoothstep(0.,.62,t)); if (W > .5) dusk = mix(dusk,float3(.16,.16,.22),.7);
    if (up > -4.) n = mix(dusk+(W < .5 ? stars(q,smoothstep(.3,.8,t)) : float3(0.)),n,a.r);
    float who = hash(floor(float2(gx*1.5/1.36/9.,up*1.5/1.36/11.))); n += float3(1.,.66,.30)*step(.09,a.g)*step(a.g,.16)*step(a.b,.12)*step(.42,who)*step(-4.,up);
    if (up < -4.) n += float3(1.,.62,.28)*.55*smoothstep(.45,.75,noise(float2((q.x+run*.12)*.10,(-up)*.5-time*.4)))*exp(up*.018)*step(.45,noise(float2(gx*.10,2.)));
    n += float3(1.,.55,.30)*.10*exp(-abs(up-6.)*.05); if (M >= 0. && W < .5) { float4 m = moon(q,M,.9); n = mix(n,m.rgb,m.a*(1.-a.r)*step(0.,up))+m.rgb*(1.-m.a)*step(0.,up)*(1.-a.r); }
    c = n; if (W > 3.5) c = mix(c,float3(.22,.21,.26),.55);
  }
  return c;
}

float3 world(float2 p, float4 w) {
  float2 q = float2(p.x-win.x,p.y-hz)/S;
  float W = floor(w.y+.5), M = w.z, wet = W == 1. ? 1. : 0.;
  float3 c;
  float D = step(5.,w.w), roll = w.w-10.*D;
  if (w.x < .5) c = city(q,W,M,wet,D,roll);
  else if (w.x < 1.5) c = sea(q,W,M,wet,D,roll);
  else if (w.x < 2.5) c = station(q,W,M,roll);
  else if (w.x < 3.5) c = fields(q,W,M,wet,roll);
  else if (w.x < 4.5) c = alps(q,W,M,wet,roll);
  else c = rhine(q,W,M,wet,D,roll);
  float dry = w.x > 1.5 && w.x < 2.5 ? .0 : 1.;      // the station has a roof
  if (W == 1.) c += rainfall(q,dry);
  if (W == 2.) c += snowfall(q,dry*(w.x > 3.5 ? .5 : 1.));
  return c;
}

// The colour the night sends into the room.
float3 ambient(float4 w) {
  float D = step(5.,w.w);
  if (D > .5) return w.x < .5 ? float3(.95,.88,.80) : w.x < 1.5 ? float3(1.,.70,.52) : float3(.20,.19,.32);
  float M = w.z >= 0. ? .5-.5*cos(w.z*6.28318) : 0.;
  float3 a = w.x < .5 ? float3(.17,.20,.34) : w.x < 1.5 ? float3(.07,.10,.18) : w.x < 2.5 ? float3(.50,.58,.54) : w.x < 3.5 ? float3(.045,.055,.10) : w.x < 4.5 ? float3(.98,.66,.58) : float3(1.15,1.08,.96);
  if (w.y > 1.5 && w.y < 2.5 && w.x < 3.5) a *= 1.35;
  return a+(w.x < 3.5 && (w.x < 1.5 || w.x > 2.5) ? float3(.13,.17,.25)*M : float3(0.));
}
`;

const room = `
// Drops on the glass. xy bends the view, z is how much of a drop is here, w its highlight.
float4 drops(float2 p, float amount) {
  float4 o = float4(0.);
  float2 q = p/S;
  // still beads
  for (int i = 0; i < 2; i++) {
    float k = float(i), g = 15.-6.*k;
    float2 c = floor(q/g), h = hash2(c+k*31.), f = (fract(q/g)-.5-(h-.5)*.55)*g;
    float r = (h.x*h.y)*(5.2-2.*k)*amount;
    float life = fract(h.x*7.+time*.045), l = length(f*float2(1.,.86));
    float m = smoothstep(r,r*.72,l)*step(.9,r)*smoothstep(0.,.1,life)*smoothstep(1.,.8,life);
    if (m > 0.) { o.xy = mix(o.xy,-f*3.4,m); o.z = max(o.z,m); o.w = max(o.w,m*smoothstep(r*.62,.0,length(f+float2(r*.32,r*.36)))); }
  }
  // runners, pushed back along the glass by the wind of the train
  for (int i = 0; i < 2; i++) {
    float k = float(i), g = 46.-13.*k;
    float2 u = float2(q.x+q.y*(.38+.10*k),q.y); u.x += 5.*sin(u.y*.050+k)+2.4*sin(u.y*.13);
    float col = floor(u.x/g); float h = hash(float2(col,k*5.+3.));
    float fall = 236.+90.*h, y = u.y-time*(26.+34.*h)*(1.+.5*sin(time*.9+h*20.)*.4)+h*900.;
    float n = floor(y/fall); float2 h2 = hash2(float2(col,n+k*13.));
    float x = fract(u.x/g)*g-g*(.25+.5*h2.x), yy = fract(y/fall)*fall-fall*.82;
    float r = (3.6+2.6*h2.y)*amount;
    if (h2.y < .82) {
      float d = length(float2(x,yy*(yy < 0. ? .60 : .95)))-r;
      float m = smoothstep(.6,-.8,d);
      float tail = smoothstep(r*.62,r*.18,abs(x))*smoothstep(-fall*.72,-6.,yy)*step(yy,0.);
      float bead = smoothstep(.55,.35,length(float2(x/r*.62,fract(yy/9.)-.5)))*tail;
      o.z = max(o.z,max(m,max(bead*.8,tail*.28)));
      o.xy = mix(o.xy,float2(-x*4.2,-yy*2.2),m); o.xy += float2(-x*1.8,0.)*tail*(1.-m);
      o.w = max(o.w,m*smoothstep(r*.55,0.,length(float2(x+r*.3,yy+r*.35))));
    }
  }
  return o;
}

const float3 WARM = float3(1.,.70,.40);
float3 dayin;      // what comes through the glass, colour and strength
float3 beam;       // a station lamp going past: colour
float beamX;       // and where its patch of light lies in the room
float2 bulb;
float2 lampAt;

float3 shine(float3 paint, float3 n, float2 p, float z, float hide) {
  float3 l = float3(bulb-p,95.*S-z); float r = length(l)/S;
  float3 v = l/length(l);
  float warm = (.12+max(0.,dot(n,v)))*2.9/(1.+two(r/205.));
  float3 w = float3(win.xy-p,-26.*S); w.y -= .2*win.w; float wr = length(w)/S; w = normalize(w);
  float3 c = paint*(WARM*warm*lamp*hide+dayin*(1.-.92*blind)*(.22+.95*max(0.,dot(n,normalize(w+float3(0.,0.,.9)))))*1.5/(1.+two(wr/300.)));
  float patch = smoothstep(120.,30.,abs(p.x-beamX)/S+.25*abs(p.y-win.y)/S);
  c += paint*beam*patch*(1.-blind)*(.35+.65*max(0.,n.z))*.85;
  return c+paint*float3(.030,.036,.055);
}

// The hand and pyjama sleeve that take the curtain. Three numbers: distance, which part, and a nail.
float3 grip(float2 q) {
  float palm = rod(q,float2(24.,-20.),float2(27.,24.),19.);
  palm = melt(palm,rod(q,float2(28.,6.),float2(74.,22.),17.),16.);
  float f = 1e4, nail = 0.;
  for (int i = 0; i < 4; i++) {
    float k = float(i); float y = -29.+k*18.5, reach = k == 0. ? 21. : k == 1. ? 26. : k == 2. ? 24. : 16.;
    float2 a = float2(12.,y*.92), m = float2(-6.,y), b = float2(-reach,y+4.);
    float r = k == 3. ? 7.4 : 8.7;
    float d = min(rod(q,a,m,r),rod(q,m,b,r-.6));
    f = min(f,d);
    nail = max(nail,smoothstep(.5,-.5,box(q-b-float2(-2.6,.3),float2(5.2,4.3),4.)));
  }
  float skin = melt(f,palm,7.);
  float cuff = rod(q,float2(76.,22.),float2(190.,66.),25.);
  return float3(min(skin,cuff),cuff < skin ? 1. : 0.,nail);
}

// Cloth falls in ridges: broad and soft on one side, tight on the other.
float drape(float2 p) { float a = 1.-abs(2.*noise(p*float2(2.2,1.1))-1.), b = 1.-abs(2.*noise(p*float2(4.6,2.0)+8.)-1.); return a*a*.62+b*b*.24+.14*noise(p*7.); }

half4 main(float2 at) {
  float2 p = at*dot1;
  S = win.z/167.;
  float2 g = p-win.xy;
  float frame = box(g,win.zw,38.*S);
  float shown = win.x+win.z+46.*S-wipe*(2.*win.z+92.*S);   // the pillar that hands one place over to the next
  // lamps outside, for the light they throw in
  float4 now = wipe > .5 ? next : here;
  dayin = mix(ambient(here),ambient(next),smoothstep(.15,.85,wipe));
  float lx = mast(0.,1500.,1.)*-1.;
  beam = now.x < .5 ? float3(1.,.62,.30)*1.05 : now.x > 1.5 && now.x < 2.5 ? float3(0.) : now.x == 3. ? float3(.9,.75,.6)*.16 : float3(0.);
  beam *= smoothstep(620.,120.,abs(lx));
  beamX = win.x+lx*.62*S;
  lampAt = float2(size.x-58.*S,win.y-win.w-28.*S+20.*S*eye);
  bulb = lampAt+float2(-14.,24.)*S;

  float3 c;
  float roof = win.y-win.w-(eye > 0. ? mix(62.,44.,eye) : mix(62.,34.,-eye))*S;   // the bunk above, or the ceiling
  if (frame < 0.) {
    float4 w = p.x < shown ? here : next;
    float W = floor(w.y+.5);
    float wetness = W == 1. ? 1. : W == 2. ? .42 : W == 4. ? .5 : 0.;
    float4 d = wetness > 0. ? drops(g,wetness) : float4(0.);
    c = world(p+d.xy*S,w);
    // a pier, a signal box, the end of a tunnel: something close goes by and it is another place
    float pier = abs(p.x-shown)/S;
    c = mix(c,float3(.010,.011,.018),smoothstep(44.,24.,pier)*step(.001,wipe)*step(wipe,.999));
    c *= 1.+.10*d.z; c += (.55*d.w+.05*d.z)*(dayin+.25*beam+.12);
    // condensation in the corners
    float cold = smoothstep(-26.,0.,frame/S+7.*noise(g*.06)+26.*smoothstep(.45,1.05,g.y/win.w)*noise(float2(g.x*.018,2.)));
    c = mix(c,dayin*.42+float3(.05,.055,.07)+WARM*.05*lamp,cold*.42*(W < 1.5 && W > .5 ? 1. : .7));
    if (W == 2.) { float pile = g.y-win.w+(16.+22.*smoothstep(.1,1.,-g.x/win.z)+15.*pow(abs(g.x)/win.z,4.)+7.*noise(float2(g.x*.045,1.)))*S; float3 sn = (dayin*1.15+WARM*.20*lamp+.05)*(.72+.35*noise(g*.35)); c = mix(c,sn,smoothstep(-1.5,1.5,pile)); }
    // the glass gives the room back: the lamp twice, because it is two panes, and a little of your sheet
    float dark = 1.-smoothstep(.25,.95,max(dayin.r,dayin.g));
    float2 m = (p-float2(win.x+win.z-62.*S,win.y-win.w+74.*S+10.*eye*S))/S;
    float dome = box(m-float2(0.,-7.),float2(19.,11.),9.);
    float3 ghost = WARM*(.10*smoothstep(7.,-7.,dome)+.50*exp(-dot(m-float2(-2.,5.),(m-float2(-2.,5.))*float2(.6,2.6))*.018)+.13*exp(-length(m)*.022));
    m += float2(7.,5.); ghost += WARM*.16*exp(-dot(m-float2(-2.,5.),(m-float2(-2.,5.))*float2(.6,2.6))*.018);
    ghost += float3(.95,.80,.62)*.075*smoothstep(.55,1.,g.y/win.w+.10*sin(g.x*.02))*(1.-.5*abs(g.x)/win.z);
    float slant = g.x+g.y*.62; ghost += float3(.5,.6,.75)*.030*(smoothstep(26.,0.,abs(slant+60.*S)/S)+.6*smoothstep(8.,0.,abs(slant+6.*S)/S));
    c += ghost*lamp*mix(.18,1.,dark);
    c += dayin*.030*(smoothstep(30.,0.,abs(slant+70.*S)/S));
    // the shadow of the frame on the glass
    c *= .55+.45*smoothstep(0.,-13.,frame/S);

    float low = win.y-win.w+blind*2.*win.w*1.01;     // the blind and its bar
    float b = (p.y-low)/S;
    if (blind > .002) {
      float shade = smoothstep(26.,0.,b)*step(0.,b)*smoothstep(.0,.05,blind); c *= 1.-.45*shade;
      if (b < 0.) {
        float weave = .5+.25*sin(p.x*2.1/S)+.25*sin(p.y*2.1/S)+.35*(noise(p*float2(.05,1.4)/S)-.5)+.25*(noise(p*float2(1.4,.04)/S)-.5);
        float3 cloth = float3(.245,.36,.40)*(.80+.24*weave);
        float roll = 1.+.10*sin(p.x*.021/S+1.)+.05*sin(p.x*.05/S);
        float3 n = normalize(float3(.10*cos(p.x*.021/S+1.),-.05,1.));
        c = shine(cloth*roll,n,p,0.,1.)+cloth*dayin*(.55+.35*weave)*.55;
        c += cloth*float3(1.,.66,.36)*beam*.9*smoothstep(150.,10.,abs(p.x-(win.x-lx*.62*S))/S);
        c *= .60+.40*smoothstep(0.,22.,(p.y-win.y+win.w)/S);
        c *= .72+.28*smoothstep(0.,-9.,frame/S);
        // two sewn lines and the star of the line
        c *= 1.-.22*smoothstep(1.1,.3,abs(b+15.));
      }
      float bar = box(float2(g.x/S,b),float2(win.z/S-5.,5.),4.);
      if (bar < 1.) { float yy = clamp(b/5.,-1.,1.); float3 n = normalize(float3(0.,yy,sqrt(max(.05,1.-yy*yy)))); float3 m2 = shine(float3(.66,.65,.61),n,p,6.,1.); m2 += (WARM*lamp*.55+dayin*.4)*pow(max(0.,1.-abs(yy+.45)),7.); c = mix(c,m2,inside(bar)); }
      float2 k = float2(g.x/S,b-17.); float cord = min(abs(k.x)-.7,0.); float pull = abs(length(k-float2(0.,6.))-7.5)-2.2;
      if (abs(k.x) < 14. && b > 3. && b < 36.) { c = mix(c,shine(float3(.72,.70,.62),float3(0.,0.,1.),p,8.,1.),step(k.y,-1.)*inside(abs(k.x)-1.)); c = mix(c,shine(float3(.86,.82,.72),normalize(float3(k.x*.05,(k.y-6.)*.05,1.)),p,8.,1.),inside(pull)); }
    }
  } else {
    // painted steel, a little uneven, with a pressed panel round the window
    float3 paint = float3(.335,.425,.405)*(.97+.06*noise(p*.018));
    float2 e = float2(.6,0.);
    float panel = box(g-float2(0.,3.*S),win.zw+float2(29.,31.)*S,48.*S)/S;
    float lip = exp(-two((panel-1.)/2.6));
    float2 dir = normalize(float2(box(g+e.xy,win.zw,38.*S)-box(g-e.xy,win.zw,38.*S),box(g+e.yx,win.zw,38.*S)-box(g-e.yx,win.zw,38.*S))+1e-5);
    float3 n = normalize(float3(-dir*lip*sign(panel-1.)*.9+.05*(float2(noise(p*.03),noise(p*.03+9.))-.5),1.));
    c = shine(paint,n,p,0.,1.);
    // rubber, then the bright rim that clamps it
    float f = frame/S;
    c *= 1.-.55*exp(-max(0.,f-15.)*.16);
    if (f < 16.) {
      float a = (f-10.4)/5.; float3 nn = normalize(float3(dir*a,sqrt(max(.04,1.-a*a))));
      float3 rim = shine(float3(.60,.585,.55),nn,p,8.,1.);
      float3 l = normalize(float3(bulb-p,95.*S)); float3 h = normalize(l+float3(0.,0.,1.));
      rim += WARM*lamp*pow(max(0.,dot(nn,h)),26.)*1.2*exp(-length(bulb-p)/S*.006);
      rim += dayin*.75*pow(max(0.,-dot(nn,float3(dir,0.))*.9+.1),3.)*(1.-blind);
      c = mix(c,rim,inside(f-15.5));
      float3 rubber = shine(float3(.05,.052,.055),normalize(float3(-dir*.6*sin(f*1.1),1.)),p,3.,1.)+dayin*.035*smoothstep(6.,0.,f)*(1.-blind);
      c = mix(c,rubber,inside(f-5.6));
    }
    // four screws
    float2 s = abs(g-float2(0.,3.*S))-win.zw-float2(4.,6.)*S; s = s/S-float2(8.,9.); 
    float sc = length(s)-3.6; if (sc < 1. && f > 14.) { float3 m = shine(float3(.52,.51,.48),normalize(float3(s*.12,1.)),p,2.,1.); float2 rs = float2(dot(s,float2(.8,.6)),0.); m *= 1.-.6*inside(abs(rs.x)*1.6-.6); c = mix(c,m,inside(sc)); }
  }
  // the floor and what stands on it: only the lower bunk sees this
  float sillY = win.y+win.w+21.*S;
  float floorTop = sillY+62.*S;
  if (p.y > sillY+18.*S) {
    float under = smoothstep(44.,0.,(p.y-sillY-16.*S)/S); c *= 1.-.62*under;
    // the grille of the heater
    float2 h = (p-float2(win.x-52.*S,sillY+40.*S))/S; float gr = box(h,float2(86.,11.),4.);
    if (gr < 1.) { float slot = abs(mod(h.x,9.)-4.5); c = mix(c,c*.22+float3(.10,.030,.010)*lamp,inside(gr)*smoothstep(1.2,2.4,slot)); }
    if (p.y > floorTop) {
      float z = (p.y-floorTop)/S;
      float3 lino = float3(.17,.145,.125)*(.82+.36*noise(p*.6)); lino = shine(lino,normalize(float3(0.,-.35,1.)),p,-20.,.8)+float3(.10,.11,.16)*.16*exp(-two((p.x-win.x-30.)/(70.*S)));
      c = mix(c,lino*(.45+.55*smoothstep(0.,26.,z)),smoothstep(0.,1.5,z));
      c = mix(c,float3(.03,.032,.035),smoothstep(5.,3.,abs(z-1.)));
    }
  }
  // the sill
  float2 sq = (p-float2(win.x,sillY+3.*S))/S;
  float ledge = box(sq,float2(win.z/S+27.,14.),5.);
  float cupX = cup.w*S+win.x;
  if (ledge < 1.) {
    float top = smoothstep(2.4,1.2,sq.y);
    float grain = noise(float2(p.x*.018,sq.y*.9+3.))*.6+noise(float2(p.x*.09,sq.y*2.4))*.4;
    float3 wood = mix(float3(.42,.255,.145),float3(.60,.40,.245),grain);
    float yy = (sq.y-7.)/7.;
    float3 n = normalize(mix(float3(0.,yy*.9,1.),float3(0.,-1.,.55),top));
    float3 s = shine(wood,n,p,18.,1.);
    s += dayin*.30*top*(1.-blind)*smoothstep(1.,.1,abs(sq.x)/170.)+beam*top*.35*(1.-blind);
    s += (WARM*lamp*.22)*exp(-two((sq.y-2.)/1.1));
    float2 cs = float2((p.x-cupX)/S,sq.y+9.); s *= 1.-.62*top*step(.01,cup.x+cup.y)*exp(-two((cs.x+13.)/31.));
    c = mix(c,s,inside(ledge));
  }
  // steam, then the cup
  float2 cp = float2(p.x-cupX,p.y-sillY+5.*S)/S;
  float any = max(cup.x,cup.y);
  if (any > .01 && abs(cp.x) < 46. && cp.y > -170. && cp.y < 8.) {
    float h = -cp.y-44.;
    if (h > 0. && cup.z > 0.) {
      float x = cp.x+9.*sin(h*.042-time*1.1)*smoothstep(0.,60.,h)+5.*sin(h*.09-time*1.7+2.)*smoothstep(0.,40.,h);
      float wide = 9.+h*.13;
      float w1 = fbm(float2(x*.070+4.,h*.026-time*.42)), thread = smoothstep(.36,.68,w1)*exp(-two(x/wide));
      c += thread*smoothstep(0.,16.,h)*smoothstep(125.,20.,h)*cup.z*(WARM*.42*lamp+dayin*.50+beam*.2)*.95;
    }
    float open = 4.6+3.0*eye;
    if (cup.x > .01) {
      // railway china: thick, white, a blue line under the rim
      float y = cp.y; float wide2 = 20.5-2.2*smoothstep(-26.,0.,y)*smoothstep(-26.,0.,y)*2.4;
      float body = max(abs(cp.x)-wide2,max(-y-41.,y-2.)); body = max(body,-1e4);
      float lipE = length(float2(cp.x/20.5,(y+41.)/open))-1.; float footE = length(float2(cp.x/15.5,(y-1.)/3.6))-1.;
      float2 eh = float2(cp.x-24.,y+22.); float ear = abs(length(eh*float2(1.,.82))-10.)-3.1;
      float al = max(inside(max(abs(cp.x)-wide2,max(-y-41.,y-1.))),max(inside(lipE*5.),inside(footE*4.)))*cup.x;
      float ea = inside(max(ear,-(cp.x-17.)))*cup.x;
      if (ea > 0.) { float2 q2 = eh/max(1.,length(eh)); float a2 = (length(eh*float2(1.,.82))-10.)/3.1; c = mix(c,shine(float3(.88,.87,.83),normalize(float3(q2*a2,.7)),p,30.,1.),ea); }
      if (al > 0.) {
        float nx = clamp(cp.x/wide2,-1.,1.); float3 n = normalize(float3(nx,.10,sqrt(max(.03,1.-nx*nx))));
        float3 glaze = float3(.90,.89,.85); glaze = mix(glaze,float3(.10,.20,.42),smoothstep(1.6,.8,abs(y+31.-open*.30*sqrt(max(0.,1.-nx*nx)))));
        float3 k = shine(glaze,n,p,30.,1.); k += WARM*lamp*.6*pow(max(0.,dot(n,normalize(float3(.55,-.45,.75)))),40.)+dayin*.25*pow(max(0.,1.-n.z),3.)*(1.-blind);
        if (lipE < 0.) { float il = length(float2(cp.x/18.6,(y+41.)/(open*.86)))-1.; k = shine(float3(.90,.89,.85),float3(0.,-.5,.86),p,30.,1.); float drinkE = length(float2(cp.x/17.6,(y+39.4)/(open*.76)))-1.; k = mix(k,k*.62,step(il,0.)); k = mix(k,float3(.060,.028,.014)+WARM*.16*lamp*smoothstep(.9,.2,length(float2((cp.x-7.)/7.,(y+40.5)/1.6)))+dayin*.05,step(max(il,drinkE),0.)); }
        c = mix(c,k,al);
      }
    }
    if (cup.y > .01) {
      // tea the way sleeping cars serve it: a glass in a metal holder
      float y = cp.y; float wide2 = 15.5+1.2*smoothstep(-20.,-48.,y);
      float nx = clamp(cp.x/wide2,-1.,1.); float3 n = normalize(float3(nx,.05,sqrt(max(.03,1.-nx*nx))));
      float glass = inside(max(abs(cp.x)-wide2,max(-y-50.,y)))*cup.y;
      float rimE = length(float2(cp.x/16.7,(y+50.)/(open*.8)))-1.;
      if (glass > 0.) {
        float3 through = c; float3 tea = float3(.78,.27,.045)*(.20+WARM*1.05*lamp*(.35+.65*pow(max(0.,nx*.5+.5),1.5))+dayin*.7*(1.-blind));
        float full = smoothstep(-43.,-42.,y); float3 k = mix(through*.86+.03,tea*(.55+.45*n.z),full);
        k += (WARM*lamp*.75+dayin*.5)*(two(max(0.,1.-abs(nx-.62)*6.))*.55+two(max(0.,1.-abs(nx+.80)*9.))*.4);
        k += WARM*lamp*.35*smoothstep(1.,.2,abs(y+42.+1.2*(1.-nx*nx)));
        c = mix(c,k,glass);
      }
      c += (WARM*lamp*.45+dayin*.3)*inside(abs(rimE)*8.-.5)*cup.y;
      float hold = inside(max(abs(cp.x)-wide2-1.6,max(-y-28.,y-1.)))*cup.y;
      float2 eh = float2(cp.x-20.,y+17.); float ear = inside(max(abs(length(eh*float2(1.,.78))-9.5)-1.7,-(cp.x-15.)))*cup.y;
      float lace = sin(cp.x*(.9+.25*nx*nx))*sin((y+14.)*.62); hold *= y > -25. && y < -4. ? smoothstep(-.35,-.10,lace) : 1.;
      float3 tin = shine(float3(.70,.70,.68),n,p,32.,1.)+(WARM*lamp*.9+dayin*.4)*(pow(max(0.,1.-abs(nx-.45)*4.),3.)*.8)+.02;
      c = mix(c,tin,max(hold,ear));
      // the label of the bag, over the edge
      float2 lb = float2(cp.x+9.,y+24.); c = mix(c,shine(float3(.80,.76,.66),float3(0.,0.,1.),p,36.,1.),inside(abs(cp.x+9.)-.45)*step(-50.,y)*step(y,-30.)*cup.y); c = mix(c,shine(float3(.84,.30,.20),float3(0.,0.,1.),p,36.,1.),inside(box(lb,float2(5.,6.),1.))*cup.y);
    }
  }
  // the reading lamp on its arm
  float2 la = (p-lampAt)/S;
  if (la.x > -46. && la.y > -34. && la.y < 40.) {
    float arm = min(rod(la,float2(62.,-12.),float2(30.,-20.),3.),rod(la,float2(30.,-20.),float2(8.,-12.),2.6));
    if (arm < 1.) { float a = clamp(arm/3.+1.,0.,1.); c = mix(c,shine(float3(.60,.585,.55),normalize(float3(0.,-a,1.2)),p,20.,.5)+.04,inside(arm)); }
    float2 r = float2(la.x*.94+la.y*.34,-la.x*.34+la.y*.94);
    float wide2 = mix(8.,25.,smoothstep(-16.,13.,r.y)); float bell = max(abs(r.x)-wide2,max(-r.y-16.,r.y-13.));
    bell = max(bell,length(r-float2(0.,11.))-28.);
    if (bell < 1.) { float nx = clamp(r.x/wide2,-1.,1.); float3 n = normalize(float3(nx*.94,-.35,sqrt(max(.04,1.-nx*nx)))); float3 k = shine(float3(.78,.46,.12),n,p,30.,0.)*1.4+float3(.78,.46,.12)*(.10+.20*lamp*smoothstep(-16.,13.,r.y)); k += (dayin+.25*lamp)*.5*pow(max(0.,dot(n,normalize(float3(-.4,-.6,.7)))),18.); c = mix(c,k,inside(bell)); }
    float mouth = length(float2(r.x/24.5,(r.y-13.)/6.2))-1.;
    float3 hot = mix(float3(1.,.70,.36),float3(1.,.95,.82),smoothstep(.0,-1.,mouth)); c = mix(c,mix(float3(.16,.10,.05),hot*1.15,lamp),inside(mouth*6.));
  }
  c += WARM*lamp*(.30*exp(-length(p-bulb)/S*.045)+.05*exp(-length(p-bulb)/S*.012));

  // over your head: the ceiling from the upper bunk, otherwise the bunk above you
  if (p.y < roof+16.*S) {
    float z = (roof-p.y)/S; float bow = z+7.*two((p.x-win.x)/(size.x*.5))*(eye > .3 ? 2.2 : .25);
    float al = smoothstep(-1.,1.,bow);
    float3 k;
    if (eye > .3) {
      float3 n = normalize(float3(0.,.85,.6)); k = shine(float3(.62,.63,.58)*(.95+.08*noise(p*.02)),n,p,40.,.75);
      k *= 1.-.45*smoothstep(1.4,.4,abs(bow-25.)); k *= 1.-.35*exp(-bow*.22);
      float2 nl = (p-float2(win.x-70.*S,roof-52.*S))/S; float dome = length(nl*float2(1.,1.7))-24.; float ring2 = smoothstep(2.6,1.2,abs(dome)); k = mix(k,float3(.10,.16,.42)+float3(.30,.42,.62)*exp(-dot(nl-float2(-3.,3.),nl-float2(-3.,3.))*.0075),inside(dome)); k = mix(k,shine(float3(.60,.59,.55),normalize(float3(nl.x*.03,-nl.y*.08,1.)),p,46.,.8),ring2); k += float3(.05,.08,.22)*exp(-max(0.,dome)*.045);
      k += beam*.40*smoothstep(130.,10.,abs(p.x-beamX)/S-bow*.3);
    } else {
      float seam = abs(mod(p.x/S+18.,66.)-33.); float puff = 1.-exp(-(33.-seam)*.16);
      float3 n = normalize(float3((mod(p.x/S+18.,66.)-33.)*.012,.80,.62)); k = shine(float3(.30,.355,.36)*(.55+.45*puff),n,p,40.,.7);
      float pipe = (bow-6.)/6.; if (abs(pipe) < 1.) k = shine(float3(.56,.55,.51),normalize(float3(0.,-pipe*-1.,1.-abs(pipe)*.6)),p,44.,.8);
      k *= mix(1.,.62,smoothstep(12.,70.,bow));
      float strap = abs(p.x/S-(win.x/S-112.)); k = mix(k,shine(float3(.46,.27,.14),float3(0.,.5,.8),p,46.,.7)*(1.-.5*smoothstep(1.,.2,abs(strap-7.))),inside(strap-10.)*step(3.,bow));
    }
    c = mix(c*(1.-.5*exp(-max(0.,-bow)*.14)),k,al);
  }

  // things that stand between you and the sill
  float up = clamp(eye,0.,1.), dn = clamp(-eye,0.,1.);
  if (up > .02) {
    // the top of the ladder, hooked over the edge of your bed
    float2 l = (p-float2(size.x-112.*S,sheet-22.*S+(1.-up)*120.*S))/S;
    if (l.y > -86. && abs(l.x-30.) < 60.) {
      for (int i = 0; i < 2; i++) {
        float2 q = l-float2(float(i)*60.,0.);
        float hook = abs(length(q-float2(0.,-44.)*1.)-0.)+0.; 
        float d = min(rod(q,float2(-7.,30.),float2(-7.,-44.),4.6),max(abs(length(q-float2(2.,-44.))-9.)-4.6,q.y+44.)); d = min(d,rod(q,float2(11.,-44.),float2(11.,-20.),4.6));
        float a = clamp(d/4.6+1.,0.,1.); float side = q.y < -44. ? normalize(q-float2(2.,-44.)).x : (q.x < 2. ? sign(q.x+7.) : sign(q.x-11.));
        float3 n = normalize(float3(side*a,-.1,1.05-a*.9)); float3 k = shine(float3(.62,.61,.57),n,p,50.,1.)+(WARM*lamp*.75)*pow(max(0.,dot(n,normalize(float3(.35,-.5,.8)))),30.); c *= 1.-.30*inside((d-5.)*.2); c = mix(c,k,inside(d));
      }
      float s = box(l-float2(23.,-10.),float2(27.,4.2),4.); if (s < 1.) { float yy = (l.y+10.)/4.2; c = mix(c,shine(float3(.60,.59,.55),normalize(float3(0.,yy,.7)),p,48.,1.),inside(s)); }
    }
  }
  if (dn > .02) {
    // boots on the floor, one of them fallen over
    float2 b = (p-float2(size.x-112.*S,sheet-19.*S+(1.-dn)*110.*S))/S;
    if (b.y > -70. && abs(b.x) < 90.) for (int i = 0; i < 2; i++) {
      float2 q = i == 0 ? b-float2(-20.,0.) : b-float2(35.,5.); if (i == 1) { q = float2(q.x*.42-q.y*.91,q.x*.91+q.y*.42); q += float2(-8.,-2.); }
      float shaft = box(q-float2(8.,-32.),float2(11.5,24.),6.), foot = rod(q,float2(6.,-7.),float2(-18.,-4.),9.5);
      float d = melt(shaft,foot,13.); d = max(d,q.y-3.); float sole = box(q-float2(-5.,4.),float2(23.,3.2),2.);
      float e = .8; float dx = melt(box(q+float2(e,0.)-float2(8.,-32.),float2(11.5,24.),6.),rod(q+float2(e,0.),float2(6.,-7.),float2(-18.,-4.),9.5),13.)-melt(shaft,foot,13.), dy = melt(box(q+float2(0.,e)-float2(8.,-32.),float2(11.5,24.),6.),rod(q+float2(0.,e),float2(6.,-7.),float2(-18.,-4.),9.5),13.)-melt(shaft,foot,13.);
      float rim = smoothstep(-10.,0.,d); float3 n = normalize(float3(float2(dx,dy)/e*rim,1.-rim*.8)); if (i == 1) n.xy = float2(n.x*.42+n.y*.91,-n.x*.91+n.y*.42);
      float3 hide = float3(.40,.205,.095)*(.86+.28*noise(q*.3)); hide *= 1.-.5*smoothstep(1.4,.5,abs(q.y+51.));
      float3 k = shine(hide,n,p,24.,1.)+WARM*lamp*.16*pow(max(0.,dot(n,normalize(float3(.3,-.55,.8)))),20.);
      for (int j = 0; j < 4; j++) { float y = -46.+float(j)*9.; float lc = rod(q,float2(-4.,y),float2(5.,y+3.),.9); k = mix(k,shine(float3(.80,.74,.60),float3(-.2,-.3,.9),p,28.,1.),inside(lc)); }
      c *= 1.-.45*inside((max(d,-60.)-9.)*.10)*step(-3.,q.y)*step(.5,1.-float(i)); c = mix(c,shine(float3(.055,.045,.04),float3(0.,.2,1.),p,24.,1.),inside(sole)); c = mix(c,k,inside(d));
      float hole = length((q-float2(8.,-55.))/float2(10.,3.6))-1.; c = mix(c,float3(.035,.022,.016),inside(hole*4.));
    }
  }

  // the bed curtain: heavy wool, tied back on the left until somebody wants it
  float edge = mix(37.*S,size.x+34.*S,curtain); float tie = 1.-smoothstep(0.,.10,curtain);
  float waist = 15.*S*tie*exp(-two((p.y-win.y-46.*S)/(46.*S))); float ce = edge-waist+3.*S*sin(p.y*.018/S+time*.7)*(.35+curtain*.4);
  if (p.x < ce+26.*S && p.y > roof-12.*S) {
    c *= 1.-.55*exp(-max(0.,p.x-ce)/(8.*S))*step(ce,p.x);
    float folds = mix(2.3,7.5,curtain), u = p.x/max(ce,1.); 
    float ph = u*folds*6.28318+.55*sin(p.y*.010/S)+.9*noise(float2(u*folds,p.y*.006/S)); 
    float n1 = cos(ph)+.16*cos(ph*2.+1.3); float hgt = .5+.5*sin(ph);
    float3 n = normalize(float3(-n1*.80,.02,1.)); float knit = .90+.10*sin(p.x*2.4/S+p.y*2.4/S)*sin(p.x*2.4/S-p.y*2.4/S);
    float3 wool = float3(.80,.475,.105)*knit; float line = smoothstep(1.5,.0,abs(fract(ph/6.28318*1.)-.5)*0.+1.);
    float3 k = shine(wool,n,p,46.,1.)*(.38+.72*hgt); k += wool*dayin*.10*(1.-blind);
    // light from behind, once it is drawn
    float behind = smoothstep(20.,-30.,frame/S)*curtain; k += wool*(dayin*.35+beam*.3)*behind*(.4+.6*hgt)*(1.-blind);
    k *= .75+.25*smoothstep(0.,7.,(ce-p.x)/S); float hem = smoothstep(1.2,.3,abs((ce-p.x)/S-6.)); k *= 1.-.25*hem;
    float band = (p.y-win.y-46.*S)/S; if (tie > .01 && abs(band) < 7.) { float yy = band/7.; k = mix(k,shine(float3(.20,.30,.33),normalize(float3(p.x/ce-.6,yy,1.)),p,52.,1.),tie*inside(abs(band)-6.)); }
    c = mix(c,k,inside(p.x-ce)*smoothstep(-12.,-8.,(p.y-roof)/S));
  }
  // the rail it hangs from
  float rail = (p.y-roof-1.*S)/S; if (abs(rail) < 4.) { float yy = rail/3.4; float3 k = shine(float3(.62,.61,.57),normalize(float3(0.,yy,sqrt(max(.05,1.-yy*yy)))),p,50.,1.)+WARM*lamp*.4*pow(max(0.,1.-abs(yy+.35)),8.); c = mix(c,k,inside(abs(rail)-3.)); }

  if (hand > .01) {
    float2 q = (p-float2(edge+4.*S,win.y+8.*S))/S+float2(-240.*(1.-hand),-60.*(1.-hand));
    if (q.x > -44. && abs(q.y-20.) < 110.) {
      float3 a = grip(q); 
      if (a.x < 14.) {
        c *= 1.-.45*smoothstep(14.,0.,a.x)*step(0.,a.x);
        float e = .9; float2 dg = float2(grip(q+float2(e,0.)).x-a.x,grip(q+float2(0.,e)).x-a.x)/e;
        float r = a.y > .5 ? 25. : 9.; float t = clamp(1.+a.x/r,0.,1.); float3 n = normalize(float3(dg*t,sqrt(max(.04,1.-t*t))));
        float3 flesh = float3(.80,.52,.39)*(1.-.10*noise(q*.4)); flesh = mix(flesh,float3(.93,.70,.60),a.z*.85);
        float2 al = float2(dot(q,float2(.93,.36)),dot(q,float2(-.36,.93)));
        float3 cloth = mix(float3(.86,.86,.83),float3(.20,.34,.58),smoothstep(.10,.30,abs(fract(al.y*.085)-.5)-.12)); cloth *= .82+.3*noise(float2(al.x*.12,al.y*.03)); if (al.x < 92.) cloth = mix(float3(.20,.34,.58),float3(.86),smoothstep(1.4,2.2,abs(al.x-88.))*.0); 
        float3 k = shine(a.y > .5 ? cloth : flesh,n,p,56.,1.); k += (a.y > .5 ? 0. : 1.)*float3(.16,.045,.02)*(1.-n.z)*lamp;
        c = mix(c,k,inside(a.x));
      }
    }
  }

  // your blanket over your knees, then the sheet turned back over it. The words lie on the sheet.
  float bx = (p.x-win.x)/S;
  float knees = 17.*exp(-two((bx+78.)/70.))+14.*exp(-two((bx-62.)/64.)); knees *= 1.-.65*dn; 
  float hill = sheet-(30.+knees)*S-3.*S*noise(float2(p.x*.03,4.));
  float by = (p.y-hill)/S;
  if (by > -14.) {
    c *= 1.-.50*exp(-max(0.,-by)*.16)*step(by,0.);
    if (by > -1.) {
      float2 e = float2(1.5,0.);
      float h0 = knees, h1 = (17.*exp(-two((bx+79.5)/70.))+14.*exp(-two((bx-60.5)/64.)))*(1.-.65*dn);
      float w1 = noise(float2(bx*.020+by*.03,by*.055)), w2 = noise(float2((bx+3.)*.020+by*.03,by*.055));
      float3 n = normalize(float3((h1-h0)*-.42+(w1-w2)*2.4,-exp(-by*.10)*1.1-.12,1.));
      float tw = sin((p.x+p.y)*1.7/S)*.5+.5; float fuzz = noise(p*1.1/S);
      float3 wool = float3(.075,.225,.235)*(.72+.30*tw+.30*fuzz);
      float sy = by-9.; float str = smoothstep(4.4,3.4,abs(sy-1.))+smoothstep(1.5,.6,abs(sy-9.)); wool = mix(wool,float3(.84,.77,.63)*(.80+.18*tw+.10*fuzz),clamp(str,0.,1.));
      float3 k = shine(wool,n,p,62.,1.)*1.12; float fz = smoothstep(2.5,0.,by)*fuzz; k += (dayin*.35*(1.-blind)+WARM*.12*lamp)*fz;
      c = mix(c,k,smoothstep(-1.,.8,by));
    }
  }
  float roll = 5.*sin(bx*.017+.6)+2.2*sin(bx*.043+2.);
  float sy = (p.y-sheet)/S+roll;
  if (sy > -16.) {
    c *= 1.-.55*exp(-max(0.,-sy)*.20)*step(sy,0.);
    if (sy > -1.) {
      // folds come from the edges and stay out of the middle, where you read
      float calm = smoothstep(.42,1.1,abs(bx)/(size.x*.5/S))+.8*exp(-sy*.040);
      float2 q = float2(bx,sy); float2 w = float2(bx*.0105+sy*.0042*bx/(60.+abs(bx)),sy*.0048)+float2(.8*noise(q*.006),1.3*noise(q*.0045+5.));
      float h0 = drape(w), hx = drape(w+float2(.03,0.)), hy = drape(w+float2(0.,.03));
      float cr = 4.6*calm+.75; float3 n = normalize(float3((h0-hx)*cr,(h0-hy)*cr,1.));
      float edgeN = exp(-two(sy/5.)); n = normalize(n+float3(0.,-1.1*edgeN,0.));
      float thread = .982+.018*sin(p.x*3.1/S)*sin(p.y*3.1/S);
      float3 linen = float3(.945,.925,.875)*thread;
      float3 l = normalize(float3((bulb-p)/S,330.)); float r = length(bulb-p)/S;
      float key = max(0.,dot(n,l)); float soft = .67+.58*key/(1.+two(r/780.));
      float3 warm = float3(1.,.945,.845)*soft; float3 cool = float3(.66,.71,.82)*(.80+.24*key);
      float3 k = linen*mix(cool,warm,lamp);
      float day = clamp(max(dayin.r,dayin.g)-.35,0.,1.)*(1.-blind); k = mix(k,linen*(dayin*.42+.52)*(.80+.20*key),day*.75);
      k += linen*dayin*.10*(1.-blind)*exp(-sy*.012);
      float patch = smoothstep(150.,20.,abs(p.x-beamX+sy*.35*S)/S)*exp(-sy*.0032); k = mix(k,k*float3(1.06,1.,.88)+float3(.10,.065,.02),patch*(1.-blind)*clamp(beam.r*1.4,0.,1.)*.9);
      // a drawn hem: the thread is pulled out and the light falls through
      float hem = smoothstep(1.7,.5,abs(sy-17.)); float hole = step(.5,fract(bx*.19)); k *= 1.-hem*(.10+.24*hole); k *= 1.-.09*smoothstep(1.2,.2,abs(sy-21.));
      k *= .90+.10*smoothstep(0.,7.,sy);
      c = mix(c,k,smoothstep(-1.,.8,sy));
    }
  }
  // round the edges your own room is dark; two thousandths of grain keeps the night from banding
  float2 v = (p-size*float2(.5,.42))/size; if (sy < 0.) c *= 1.-.42*smoothstep(.28,.85,length(v*float2(1.05,.92)));
  c = c/(1.+max(0.,max(c.r,max(c.g,c.b))-1.)*.6);
  c += (hash(p+fract(time)*61.)-.5)*.018;
  return half4(clamp(c,0.,1.),1.);
}`;

export const scene = Skia.RuntimeEffect.Make(common + outside + room)!;
