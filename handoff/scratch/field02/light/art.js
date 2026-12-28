const paper='#fff6d0', ink='#161241', red='#ff493f', gold='#ffdc54', lapis='#423dcb', azure='#5bbafb';
const p=(d,f,s='',extra='')=>`<path d="${d}" fill="${f||'none'}" ${s?'stroke="'+s+'"':''} ${extra}/>`;
const c=(x,y,r,f,s='',extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f||'none'}" ${s?'stroke="'+s+'"':''} ${extra}/>`;
const g=(content,t='',extra='')=>`<g transform="${t}" ${extra}>${content}</g>`;
const tr=(x,y,k=1,a=0)=>`translate(${x} ${y}) rotate(${a}) scale(${k})`, xy=(x,y)=>`translate(${x} ${y})`;
const stroke=w=>`stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
let seed=518;
function rand(){seed=seed*16807%2147483647;return (seed-1)/2147483646}
function grad(id,colors,x=0){return `<linearGradient id="${id}" x2="${x}" y2="1">`+colors.map((f,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${f}"/>`).join('')+'</linearGradient>'}
const star='M0-29 Q2-4 18 0 Q2 3 0 29 Q-2 4-18 0 Q-2-3 0-29Z';
const spark=(x,y,k,a=0,color=paper)=>g(p(star,color),tr(x,y,k,a));
const twirl=(x,y,k,a=0,color=paper)=>g(p(star+ 'M-14-14 Q0-3 14-14 Q3 0 14 14 Q0 3-14 14 Q-3 0-14-14',color),tr(x,y,k,a));
function stars(density,min,max,f=paper){
return range(density, i=>g(i%5==0?c(0,0,2.4,f):p(star,f),tr(-300+rand()*2040,min+rand()*(max-min),.15+rand()*(i%4==0?.93:.3),rand()*75-38),`class="spark" style="animation-delay:-${rand()*5}s"`))
}
function bird(){
const shade='#8182fb',cool='#a9d8ff',deep='#241967',dark='#191147',light='#fff9d6',mid='#494bdc';
let wingBase='M-10 66 C-164 34-221-108-315-166 Q-368-199-423-275 C-347-241-279-241-228-230 C-98-210-8-134 16-75 Q43-16 51 24Z';
function feathers(k){
let set='';
for(let i=0;i<12;i++){
 let u=i/11,x=-420+98*u+145*u*u,y=-310+360*u,baseX=-76+80*u,baseY=-164+208*u;
 let left=x-70*u;
 let d=`M${baseX} ${baseY-20} C${baseX-118} ${baseY-95} ${x+123} ${y+47} ${x} ${y} Q${left+48} ${y+76-u*33} ${x+124} ${y+111-u*42} Q${baseX-35} ${baseY+82} ${baseX+25} ${baseY+17}Z`;
 let highlight=`M${x+13} ${y+12} Q${x+72} ${y+63-u*30} ${baseX-55} ${baseY+32} Q${x+69} ${y+51-u*22} ${x+13} ${y+12}`;
 set=g(p(d,k?deep:dark)+p(highlight,k?mid:shade),'',stroke(1))+set;
}
return set
}
function scallops(x0,y0,k,shade,step=0){
let set='';
for(let i=0;i<10;i++){
 let u=i/9;
 let x=x0+(216*u-95*Math.sin(3*u))*k, y=y0+(239*u)*k;
 let t=(step+u*16-4)
 let d='M0 0 Q-106-22-149-85 Q-137-33-83-9 Q-62 7-22 12 Q-8 16 0 0';
 set=g(p(d,shade)+p('M-144-79Q-112-31-68-15Q-110-25-144-79',cool),tr(x,y,k*(1-u*.35),t))+set;
}
return set
}
return `<g class="soar">`+
// far wing
g(feathers(1)+p(wingBase,mid)+p('M-362-246C-279-227-98-232-24-146Q-178-229-302-211Z',cool)+scallops(-213,-166,.87,shade)+scallops(-164,-160,.66,cool),tr(33,46,.843,35),'class="farwing"')+
// legs
p('M-106 76 Q-206 165-320 223 L-398 270 L-368 257 L-389 280 L-352 248 L-304 224 Q-198 175-84 91Z',deep)+p('M-136 95 Q-176 173-246 252 L-286 305 L-259 280 L-265 302 L-241 256 Q-171 191-108 107Z',dark)+
// tail
p('M-69 49 C-163 44-228 102-249 125 L-217 122 L-278 157 L-211 148 L-248 180 L-171 149 L-203 177 C-153 168-88 118-63 87Z',dark)+
p('M-117 66 L-228 132 Q-184 127-151 102L-220 159 Q-168 147-99 103',mid)+
// body
p('M-203 144 C-162 123-160 59-123 33 C-27-33 86-5 143-86 C199-163 262-202 315-168 L346-151 L337-122 C290-130 277-126 250-102 C174-36 192 22 96 87 Q-8 148-105 126 Q-144 137-203 144Z',light)+
p('M-203 144 C-152 128-157 64-91 19 L-86 55 Q-65 74-23 69L-40 82Q47 107 142 17 Q59 146-81 125 L-157 151 L-139 131Z',cool)+
p('M-202 145 Q-135 110-143 77 Q-118 38-42 33 Q-75 64-45 72 Q-113 70-117 102 Q-106 109-81 104Z',mid)+
p('M-93 126Q-19 97 14 57Q31 56 33 53 Q3 101-93 126',shade)+
p('M-120 133Q-49 105-2 61Q-41 113-120 133',light)+
// throat & head
p('M308-159Q268-169 229-126C160-46 171 19 75 82C161 50 202-45 253-89Q282-120 339-123L365-137Z',dark)+
p('M303-160C285-166 270-140 256-138Q291-143 312-133Q330-129 347-138L335-154Z',light)+
p('M244-162Q276-200 315-178L339-151 Q303-164 292-159 Q266-154 244-162',red)+
p('M240-160Q187-126 167-83Q203-119 223-122Q210-121 194-113Q231-136 252-136Q235-143 226-138Z',cool)+
c(314,-150,10,dark)+c(315,-151,6,gold)+c(317,-151,3,dark)+
// bill
p('M331-153L466-191L338-125L340-138Z',dark)+p('M344-143L456-188L331-153L337-140Z',red)+p('M333-152L456-188L356-150Z',gold)+
// near wing
g(feathers(0)+p(wingBase,shade)+scallops(-196,-179,.94,cool)+scallops(-129,-148,.84,light,1)+p('M-328-229Q-220-220-168-218 C-66-206 28-90 52 3 L33 28 Q-22 47-105-74 L-78-63Q-137-116-168-159L-138-149 Q-226-193-328-229',light)+
p('M-314-231 Q-144-217-76-147Q-207-214-314-231 M-114-147 Q-32-106 18-31Q-39-95-114-147 M-130-136Q-79-77-41-70Q-81-88-130-136 M-50-47Q-13-5 15-3Q-27-22-50-47',cool)+
p('M-75-117Q-25-83-7-48Q-33-83-75-117 M-16-98Q3-67 13-65 L-16-98',shade),'','class="wing"')+
p('M-108 27 Q-51 8-53-16 Q-7-6 28-28 Q64-5 134-60Q99-25 71-23 Q74 19 37 28 L47 15 Q8 57-58 45L-26 35 Q-84 45-108 27',light)+
p('M-47 41Q24 27 38 6 Q19 35-47 41 M88-26Q127-64 148-79Q131-51 88-26',cool)+
'</g>'
}

function sun(){
let ribbons=range(22,i=>{let y=70+i*9;return p(`M-296 ${y} L296 ${y} L295 ${y+i*.29+.4} L-296 ${y+i*.25+.4}Z`,red)})
return '<defs>'+grad('sun',['#fff397',gold,'#ff9941'])+'<clipPath id="disk">'+c(0,0,292,'white')+'</clipPath></defs>'+
c(0,0,292,'url(#sun)')+g(ribbons,'','clip-path="url(#disk)"')+c(0,0,303,'',paper,'opacity=".68" stroke-width="2"')+c(0,0,316,'',gold,'opacity=".7" stroke-width=".75"')+spark(210,-222,.91,-20)+spark(-230,197,.56)
}
function clouds(){
function roll(x,y,k,rot,flip=false){
let cloud=p('M-28 0C27-2 42-16 84-17C81-34 96-51 119-48C155-119 243-74 238-31C250-42 275-41 285-19L363-21L333-10L442-3L176 3L207-4Z',paper)+
p('M85-19C106-41 125-14 112-9C100-5 97-15 105-16C100-12 106-11 107-14Q111-23 96-22Q82-17 73-16Z M142-37C163-86 225-62 215-28C208-8 177-12 181-31C183-41 193-43 199-36C189-41 184-32 188-26C198-16 214-32 199-47C181-65 155-52 142-37',gold)+
p('M-86 8 Q72 4 136 9 Q5 14-86 8 M193 10 L308 9L285 12Z',paper)
return g(cloud,tr(x,y,k,rot)+' scale('+(flip?-1:1)+' 1)')}
return g(roll(606,247,.71,-6)+roll(1640,284,.94,-6,true)+roll(377,556,1.03,-4)+roll(-240,222,1.13,-6)+roll(1087,536,1.55,-4)+roll(710,462,.39,-4)+roll(242,186,.52,-5)+roll(1689,128,.72,-5,true),'','class="drift"')+stars(109,-480,430)+g(range(8,i=>g(p('M0 0Q15-9 19 1Q29-14 39-10Q24-3 21 6Q10-2 0 0',ink),tr(1170+rand()*200,424+rand()*160,.3+rand()*.45,rand()*35-10))),'','class="drift2"')
}
function hills(){
let waves=range(112,i=>{let x=380+rand()*1100,y=680+(rand()-.11)*167,w=8+rand()*126;return p(`M${x} ${y}l${w} -1l${-w*.7} ${rand()*5}Z`,i%5==1?red:paper)})
return '<defs>'+grad('sea',[gold,'#ff7552',red])+'</defs>'+
p('M-400 571Q-56 678 413 610 Q490 605 650 620 Q1020 573 1490 565 Q1650 600 1840 611 V1000H-400Z',red)+
p('M-400 651H1860V1166H-400Z','url(#sea)')+
waves+
p('M-420 672L-199 458L-104 474L64 586L286 544L403 606L484 587L688 553L762 582L811 578L932 619L990 624L1188 543L1213 549L1463 466L1632 499L1960 419V664L1271 659L1093 643L870 636L650 660L-420 715Z','#e04081')+
p('M-482 524L-240 545L-45 425L52 464L197 567L335 533L619 645L770 603L820 620L839 612L961 651L824 654L834 665L656 669L452 709L-482 762Z',lapis)+
p('M1200 644L1376 570L1476 519L1635 541L1875 471V751L1439 710L1342 676L1385 668L1266 652L1153 651Z',lapis)+
p('M-485 418L-120 489L32 565L232 649L363 638L599 677L654 675L796 693L562 701L680 718L560 725L694 747L625 760L836 789L-485 1010Z','#352387')+
p('M1920 543L1600 564L1480 631L1436 633L1369 686L1297 679L1101 695L1032 708L1311 709L1153 730L1247 739L954 817L1812 863Z','#352387')+
p('M-368 576Q-80 622 244 713L443 709L678 799L784 816L962 804L1135 753L1356 723L1575 649L1846 612V994H-368Z',ink)
}
function spray(x,y,k,a,f,fl=1){
let branches=range(6,i=>{
 let s=i%2==0?1:-1,z=1-i/12,h=27*i
 return g(p('M0 0Q13-57 69-85Q28-6 0 0',f)+p('M3-6L53-68Q34-38 3-6',ink),'translate(0 '+(-h)+') scale('+s*z+' '+z+')')
})
return g(p('M-6 48Q3-67-4-191L4-191Q7-96 5 38Z',f)+branches,tr(x,y,k,a)+` scale(${fl} 1)`)
}
function flower(x,y,k,a,f,ctr=gold,stem=ink){
let petals=range(6,i=>g(p('M0 4 C-18-9-33-46-12-47Q6-60 12-46Q36-31 0 4',f)+p('M0 0Q-7-21-2-26Q-1-12 3 0',ctr),`rotate(${i*60})`))
return g(p('M-4 0Q1 69-42 223L-31 223Q7 98 4 0Z',stem)+petals+c(0,0,14,ink)+range(9,i=>c(8*Math.cos(i*.7),8*Math.sin(i*.7),1.7,ctr))+c(0,0,3,ctr),tr(x,y,k,a),'class="bloom"')
}
function garden(){
let foliage=range(42,i=>{
 let x=-125+rand()*1750,y=860-(Math.abs(x-800)/800)**2*160+rand()*90;
 let a=rand()*85-40;
 return spray(x,y,.4+rand()*.98,a,i%4==1?'#392593':ink)
})
return foliage+p('M-360 668C120 706 502 870 801 837 Q1371 799 1910 606V1680H-360Z',ink)+
spray(1238,841,1.25,-42,lapis)+spray(1375,826,1.42,14,lapis)+spray(309,910,1.2,-4,lapis)+spray(100,825,1,-35,lapis)+
flower(1364,612,1.16,22,red,gold)+flower(1254,686,.72,-13,red)+flower(1437,698,1,39,gold,red)+flower(1107,735,.49,-25,red)+flower(281,726,.77,5,red)+flower(341,811,.59,37,gold)+flower(45,628,1.18,-16,red)+flower(541,817,.71,-21,red)+
spray(1460,866,1.2,-34,ink)+spray(1296,936,1.29,-7,ink)+spray(219,915,1.73,19,ink)+spray(91,828,1.14,25,ink)+spray(453,931,1.22,29,lapis)+spray(598,950,.96,-19,lapis)+spray(1044,934,.84,17,lapis)+spray(1154,941,1,-21,ink)
}
const prints=[
 {name:'Wild Blue',when:'June 14, 2024',where:'The Crystal Room',city:'Portland, OR',count:125,tag:'First light',copy:"For Wild Blue’s hometown show, we sent a crane soaring over the Columbia River. A split fountain of violet and blue gives every sky a slightly different dawn.",colors:[lapis,ink,red,gold],sky:'linear-gradient(#2c239d 4%,#575ee9 32%,#8d90ff 44%,#ff998c 56%,#ff7b51 67%,#ff6848)',back:sun,mid:clouds,hero:bird,low:hills,fore:garden},
]


const seaNavy='#09215b',gulf='#133fb3',foam='#a6ffe4',aqua='#19dcda',fishRed='#fe4936',kraken='#ff892a',glow='#ffe96e'
function lightRays(){
return g(range(16,i=>{
let x=-690+rand()*1380,width=32+rand()*80;
return p(`M${x} -850l${width} 0l${98-x*.31} 571l${width*1.1} 0l${129-x*.84} 910l${-width*1.4} 0Z`,aqua)
}),'','opacity=".16"')+c(0,0,314,aqua,'','opacity=".12"')+c(0,0,302,'',foam,'opacity=".5" stroke-dasharray="6 10" stroke-width="2"')+c(0,0,267,aqua,'','opacity=".38"')
}
function fish(x,y,k,rot){
let body=p('M-51-14 Q-34 2-23-8 Q-1-26 27-8 L37-3L26-3L37 1 Q2 29-19 9Q-36-2-45 11L-42-2Z',foam)+p('M-20-10 Q-6-4 0 0 L-4-10L4-12 Q-3-31-20-10',aqua)+c(17,-4,4,seaNavy)+p('M-13 9 L-1 19 Q4 20 2 7Z',aqua);
return g(body,tr(x,y,k,rot));
}
function water(){
let waves=range(42,i=>{
 let x=-400+2200*rand(),y=rand()*235-60;
return g(p('M-181-2Q-72-9-33-2L-15-6 Q123-8 158-3L82 0L99 3L-51 8Z',i%3?aqua:foam),tr(x,y,.28+rand()*.84,i%2?7:-6),'opacity="'+(y<80?.4:.18)+'"')
})
let school=range(19,i=>fish(575+rand()*406,172+rand()*207,.21+rand()*.51,-22+rand()*25))+range(7,i=>fish(1510+rand()*74,450+rand()*168,-.38-rand()*.42,18))
return waves+g(school,'','class="drift"')+range(97,i=>{
 let r=rand()*13+2;
return g(c(0,0,r,'',foam,stroke(1.7))+c(-r*.34,-r*.45,r*.23,foam),xy(-360+rand()*2130,rand()*984-42),'opacity="'+(.17+rand()*.56)+'"')
})+stars(73,-300,900)
}
function arm(a,k){
 const list=[],M=(v,t)=>v*t;
 for(let j=2;j<a.length;j+=6){
 const [x0,y0,x1,y1,x2,y2,x3,y3]=a.slice(j-2,j+6)
 for(let t=0;t<1;t+=.037){
 let u=1-t;
 const x=u*u*u*x0+3*t*u*u*x1+3*t*t*u*x2+t*t*t*x3, y=u*u*u*y0+3*t*u*u*y1+3*t*t*u*y2+t*t*t*y3
 const dx=3*u*u*(x1-x0)+6*t*u*(x2-x1)+3*t*t*(x3-x2),dy=3*u*u*(y1-y0)+6*t*u*(y2-y1)+3*t*t*(y3-y2)
 let l=Math.hypot(dx,dy);
 const old=list[list.length-1];
 const distance=old?old.distance+Math.hypot(x-old.x,y-old.y):0;
 list.push({x,y,nx:-dy/l,ny:dx/l,distance})
 }}
 const len=list.at(-1).distance;
 const ribbon=(from,to,color)=>{
 const pts=list.map(({x,y,nx,ny,distance})=>{
 let width=(1-distance/len)**.95 * k;
 return [`${x+nx*width*from},${y+ny*width*from}`,`${x+nx*width*to},${y+ny*width*to}`];
 })
 return p('M'+pts.map(v=>v[0]).concat(pts.reverse().map(v=>v[1])).join(' ')+'Z',color)
 }
 let next=84;
 let dots=list.map(({x,y,nx,ny,distance})=>{
 let width=(1-distance/len)**.95*k;
 if(distance<next||Math.abs(width)<6)return '';
 next+=Math.abs(width)*.61;
 return g(c(0,0,Math.abs(width)*.245,glow)+c(0,0,Math.abs(width)*.127,fishRed),xy(x+nx*width*.63,y+ny*width*.63))}).join('');
 return ribbon(-1,1,fishRed)+ribbon(-1,.36,kraken)+ribbon(.24,.34,glow)+ribbon(-.75,-.65,'#ffb32f')+dots
}
function octopus(){
const underArms=[
 [[10,9,-132,-7,-163,-121,-226,-189,-322,-290,-424,-205,-397,-134,-377,-72,-297,-134,-335,-154],-47],
 [[70,-5,322,-69,200,-249,344,-272,431,-285,471,-191,416,-171,355,-147,337,-237,391,-224],56],
 [[36,26,239,60,187,-75,356,-64,521,-50,415,131,375,49],53],
 [[-52,-3,-160,11,-207,171,-342,142,-552,98,-411,-114,-316,-51,-272,-18,-321,22,-340,-6],49],
 [[22,33,117,166,337,47,359,206,378,367,186,323,225,239,257,194,312,258,263,259],43],
 [[-68,24,-176,70,-114,207,-261,258,-448,323,-500,147,-436,150],-46]
].map(([control,w])=>arm(control,w)).join('')
let body=p('M-146-50C-232-153-171-339 21-325 C181-322 223-173 150-78 Q115-42 165-9L129 55L47 82Q-33 113-64 61Q-136 13-171 18Q-116-24-146-50',fishRed)+
p('M-136-44C-245-223-116-342 34-323 C174-305 191-145 127-77Q99-50 120-15Q57 37 25 43Q-30 65-68 23L-141 16Z',kraken)+
p('M-173-193C-158-313-34-338 65-306 C-45-314-129-261-173-193M-46-298Q28-309 68-275Q-9-293-46-298',glow)+
p('M102-259C206-169 55-55 99-17Q52-49 90-103C115-131 142-197 102-259',fishRed)+
range(39,i=>{
 let x=-128+269*rand(),y=-286+146*rand();
 if(x*x+(y+183)*(y+183)>120**2)return '';
 return c(x,y,rand()*5+2,i%5?fishRed:glow)
})+
p('M-148-126Q-88-155-53-114 Q-36-83-33-36L-50-58Q-54-106-148-126M-8-111Q57-157 106-114Q110-61 76-32Q20-67-8-111',fishRed)
function eye(x,y,r){
return g(c(0,5,r+6,fishRed)+c(0,0,r,glow)+c(1,0,r*.66,seaNavy)+c(8,-11,r*.179,paper)+p('M-35-23Q-6-53 34-23Q-6-43-35-23',seaNavy),xy(x,y))
}
body+=eye(-108,-76,39)+eye(28,-76,49)+p('M-77-20 Q-55 2-24-26 Q-51-10-77-20',fishRed)
return '<g class="soar">'+underArms+body+
 arm([-34,14,-99,107,-1,205,-113,231,-202,251,-193,137,-136,149,-99,158,-136,192,-142,171],46)+
 arm([45,8,105,79,79,197,173,199,324,201,240,68,186,106,141,139,203,170,208,135],-52)+
p('M-60-6Q-16 5-9 61Q17 22 17-11L74-14L104 15Q79 96 21 94Q-2 72-37 86L-91 74Z',kraken)+
p('M-53 14Q-9 49-46 95 Q-2 59 59 90Q39 36 85 11Q46 25 44 59 Q-11 38-23 62Q-18 25-53 14',fishRed)+c(-44,36,6,glow)+c(38,25,4,glow)+'</g>'
}
function kelp(x,y,k,angle,f,shine){
let d='M0 10 Q-59-22-29-93C-6-142-76-165-8-270 Q-24-193 17-146 Q47-104 15-63 Q-7-39 6 6Z';
return g(p(d,f)+p('M-5-221Q-17-176 0-144Q14-110-3-78Q6-114-13-152Q-22-193-5-221',shine),tr(x,y,k,angle))
}
function seafloor(){
return range(66,i=>kelp(-90+rand()*1770,876,.2+rand()*.61,rand()*51-23,gulf,aqua))+
p('M-370 608Q133 586 321 786Q616 722 783 813Q989 861 1270 696Q1660 467 1812 611V1600H-370Z',gulf)
}
function coral(x,y,k,a){
return g(p('M0 77V-48 Q0-79 22-79Q34-79 34-112 M0-12Q-44-13-44-42V-81 M-44-41Q-77-41-77-71 M0 20Q63 20 62-27V-54M60-21Q99-19 99-79','',fishRed,stroke(17))+p('M0 7V-35M-43-35Q-72-35-73-64 M55-8L58-35','',kraken,stroke(6)),tr(x,y,k,a))
}
function reef(){
return range(33,i=>kelp(-100+rand()*1830,890-(i%3)*36,.41+rand()*.66,rand()*70-30,seaNavy,gulf))+
p('M-380 674Q149 702 306 798Q526 700 790 856Q1185 687 1264 741Q1392 684 1860 700V1800H-380Z',seaNavy)+
coral(95,772,1.3,11)+coral(357,812,.75,33)+coral(667,830,.69,-7)+coral(1223,794,.8,4)+coral(1399,699,1.36,-12)+
range(19,i=>kelp(-97+rand()*1550,922,.42+rand()*.56,rand()*63-30,seaNavy,gulf))+
range(15,i=>fish(rand()*1440,766+rand()*111,.32+rand()*.65,-29))+
kelp(1115,961,1.02,27,gulf,aqua)+kelp(1143,937,.73,-34,gulf,aqua)+kelp(340,969,.64,13,gulf,aqua)
}
prints.push({name:'Low Tide',when:'Sept 21, 2024',where:'Sound Hall',city:'Seattle, WA',count:160,copy:"The band asked us for a monster from the Sound. We gave this giant Pacific octopus a pair of curious eyes and curled eight arms to the rhythm of Low Tide’s bass line.",colors:[aqua,seaNavy,fishRed,kraken],sky:'linear-gradient(#13439d,#1079c5 23%,#258aeb 49%, #293fa7 78%,#103672)',back:lightRays,mid:water,hero:octopus,low:seafloor,fore:reef})


const plum='#411057',berry='#970d63',melon='#ff5089',tang='#ff6a3d',lemon='#ffef79',lily='#fab5e3';
function cosmos(){
return '<defs>'+grad('moon',[lemon,'#fe975d'])+'</defs>'+c(0,0,275,'url(#moon)')+c(0,0,289,'',lemon,'stroke-width="2"')+c(0,0,322,'',lily,'stroke-width="2" stroke-dasharray="4 12"')+
range(16,i=>g(p('M-3-289Q-4-329 0-355Q4-320 3-289Z',lemon),'rotate('+(i*22.5)+')'))
}
function asteroid(x,y,k){
return g(p('M0 0 L-250 60 L-6-10Z',lily)+p('M-3-3L-160 39L-21-5Z',lemon)+spark(0,0,.8,11,lemon)+c(0,0,6,paper),tr(x,y,k,-12))
}
function space(){
return stars(202,-400,1210,lemon)+stars(101,0,866,lily)+
 g(asteroid(728,152,.79)+asteroid(1316,477,1.1)+asteroid(468,110,.48)+asteroid(623,706,.79),'','class="drift"')+
p('M-256 427 Q377-244 1735 725 Q456-207-256 427M-187 488Q462-271 1684 688Q470-237-187 488',lily,'','opacity=".32"')+
g(c(0,0,67,melon)+p('M33-58Q-2-42-67-11A67 67 0 0 1 33-58 M58-39Q7-6-61 25L-66 11Q28-21 52-45Z M61 23Q28 68-15 65Z',lemon)+p('M-64-10C-316 131 317-99 41-53 Q158-61 0-2Q-170 53-64-10',paper),tr(681,559,.59,-17))
}
function moth(){
function upper(){
return p('M2-46C-132-236-302-261-408-247Q-480-177-416-31Q-365 35-303 48Q-82 83 21 7Z',plum)+
p('M-32-53C-140-213-303-242-402-230 Q-251-198-199-119Q-334-233-411-205C-437-149-438-76-387-51 Q-350-46-344-29Q-254 31-133-6L-74 7Z',melon)+
p('M-398-206Q-365-210-310-177L-264-134Q-303-154-332-113 Q-382-142-398-206M-415-167Q-383-117-358-112Q-362-42-402-81Q-420-107-415-167',tang)+
p('M-44-44C-142-170-255-169-326-93Q-239-20-45-21Z',plum)+
p('M-80-48Q-201-165-310-95Q-236-28-80-48',lemon)+
g(c(0,0,43,plum)+c(0,0,30,melon)+c(0,0,18,plum)+spark(0,0,.62),xy(-211,-78))+
p('M-112-87 Q-209-165-298-109 Q-206-198-112-87M-347-158L-308-95L-330-113M-308-189L-276-136L-293-149M-246-183L-235-134L-224-148M-144-160L-151-104L-165-119',plum)+
p('M-340-207Q-193-183-114-113 Q-238-184-256-181Z M-34-21Q-141 28-320-22Q-205 61-34-21',lemon)+
range(11,i=>c(-409+i*25,-49+i*16-i*i*.92,i%2?5:7,lily))+
twirl(-376,-178,.66,-9,lemon)+spark(-349,-142,.39)+spark(-80,-14,.36)
}
function lower(){
return p('M-20 1Q-228-66-316 35Q-406 137-275 171Q-266 226-199 223C-208 277-265 242-304 365Q-252 325-171 315Q-35 276-20 1',plum)+
p('M-46 12Q-244 11-253 117C-261 206-180 224-122 150Q-153 208-172 209C-134 273-250 286-275 339Q-221 305-191 297Q-50 250-46 12',melon)+
p('M-260 33C-351 65-351 125-280 143Q-304 112-265 95C-291 67-240 55-260 33M-171 224Q-214 265-215 285Q-161 251-171 224',lemon)+
p('M-41 4Q-118 194-207 177Q-276 148-211 77Q-148 16-41 4',plum)+
p('M-83 43Q-161 45-209 96Q-223 159-167 150Q-116 149-83 43',tang)+
p('M-152 71A37 37 0 1 0-133 121Q-182 130-152 71',lemon)+spark(-143,86,.49,9)+
p('M-81 144Q-108 259-248 320Q-139 270-81 144',lemon)+
range(6,i=>c(-91-i*12,207+13*i,6-i*.65,lemon))+spark(-239,164,.44)+spark(-271,101,.36)
}
const wings=lower()+upper();
return '<g class="soar">'+
g(wings,'','class="flutter"')+g(g(wings,'scale(-1 1)'),'','class="flutter"')+
p('M-38-11Q-54 101 0 237Q51 89 38-15Z',plum)+
range(6,i=>g(p('M-25 0Q0 24 25 0L27 12Q0 42-27 12Z',i%2?lemon:lily),tr(0,61+24*i,1.15-i*.13)))+
p('M0 76Q-60 44-37-64Q0-117 37-64Q60 44 0 76Z',plum)+
p('M-27-49Q0-68 27-49 Q24 18 0 45Q-25 14-27-49',tang)+
p('M-11-51Q-83-266-121-219Q-154-186-115-183Q-93-196-104-209Q-125-220-125-199Q-153-206-122-232 Q-78-245-11-51M11-51 Q83-266 121-219Q154-186 115-183Q93-196 104-209Q125-220 125-199Q153-206 122-232 Q78-245 11-51',plum)+
c(-25,-70,13,plum)+c(25,-70,13,plum)+c(-25,-73,5,lily)+c(25,-73,5,lily)+
twirl(0,-16,1.15,0,lemon)+'</g>'
}
function velvet(){
let hills=range(16,i=>g(p('M-307 30Q-187-119 0-168Q179-149 304 31V700H-307Z',i%2?berry:'#75195f')+range(12,j=>p(`M${-263+j*45} 0 Q${-125+j*19} -130 0-168 Q${-80+j*17} -130 ${-235+j*45} 0`,plum)),tr(-266+146*i,786+rand()*123,.76+rand())))
return hills
}
function moonflower(x,y,k,a){
return g(p('M-4-3Q-72 66 8 186H26Q-49 61 10 5Z',plum)+
range(15,i=>g(p('M0 0Q-28-28-15-51L0-85L15-51Q28-28 0 0',i%2?melon:tang)+p('M0 0L-4-49L0-69L3-42',lemon),'rotate('+(24*i)+')'))+
c(0,0,42,plum)+p('M-38-2Q-4-34 38-2Q6 31-38-2',lemon)+c(0,-2,18,melon)+c(0,-2,12,plum)+spark(2,-4,.32),tr(x,y,k,a))
}
function garden3(){
return p('M-379 633Q14 575 250 787Q587 684 888 811Q1223 726 1609 581L1936 693V1785H-379Z',plum)+
range(29,i=>spray(-307+rand()*2000,894,.44+rand()*.63,rand()*70-35,i%3?plum:berry))+
moonflower(50,637,1.28,7)+moonflower(203,754,.74,-21)+moonflower(457,823,.87,22)+moonflower(551,735,.52,8)+moonflower(1070,791,.82,-24)+moonflower(1273,726,.68,-3)+moonflower(1409,639,1.29,-7)+
range(17,i=>spray(-120+rand()*1700,940,.37+rand()*.68,rand()*90-40,i%2?berry:plum))+
stars(39,721,906)
}
prints.push({name:'Moon Milk',when:'Mar 6, 2025',where:'The Orbit',city:'Boise, ID',count:90,copy:"Moon Milk wanted a garden that only blooms after dark. We drew a lunar moth with a watchful eye on each wing and printed the pink twice to make it glow.",colors:[melon,plum,tang,lemon],sky:'linear-gradient(#68145f 0%, #b51a73 28%, #f73e76 56%, #f96d56 76%, #ffb050 90%)',back:cosmos,mid:space,hero:moth,low:velvet,fore:garden3})

