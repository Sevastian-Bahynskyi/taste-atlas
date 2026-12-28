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

