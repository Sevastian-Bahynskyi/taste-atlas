const fs=require('fs');const {chromium}=require('playwright')
const font=(name,w=400)=>"@font-face{font-family:"+name+";src:url(data:font/woff2;base64,"+fs.readFileSync("node_modules/@fontsource/"+name+"/files/"+name+"-latin-"+w+"-normal.woff2","base64")+")}"
const fonts=['anton','chango','shrikhand','ultra','righteous','bagel-fat-one','barlow-condensed','dm-sans','damion'].map(n=>font(n,n=='dm-sans'?800:n=='barlow-condensed'?700:400)).join('')
const path=(d,c='currentColor',attr='')=>'<path d="'+d+'" fill="'+c+'" '+attr+'/>', k='#171714', r='#ef311a', p='#fcf1d7', g=(t,body,attr='')=>'<g transform="'+t+'" '+attr+'>'+body+'</g>',circ=(x,y,j,c=k)=>'<circle cx="'+x+'" cy="'+y+'" r="'+j+'" fill="'+c+'"/>',line=(d,c=k,w=4)=>path(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"'), star=(x,y,size,c=k)=>g('translate('+x+' '+y+') scale('+size/50+')',path('M0 -50Q6 -4 37 0Q5 6 0 50Q-5 5 -37 0Q-5 -3 0 -50',c))
const tx=(s,x,y,sz,width,face='anton',c=k,attr='')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" style="font-family:'+face+';font-size:'+sz+'px" textLength="'+width+'" lengthAdjust="spacingAndGlyphs" '+attr+'>'+s+'</text>'
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const mirror=body=>body+g('translate(600 0) scale(-1 1)',body)
const catsvg=()=>{
let body=mirror(path('M300 303Q263 298 215 313 Q114 224 80 239Q55 250 102 407L81 384 89 412 61 402Q85 432 85 459Q69 484 46 490L69 496 40 521 72 516 47 548 76 536Q116 645 239 637L229 647 260 645 253 654 299 653 311 653 315 303',k)+path('M180 333Q139 281 96 266Q92 290 109 335L103 283Q150 305 180 333',p)+path('M162 344L121 304Q138 339 122 365L132 362 121 392Q151 350 167 361L149 345',r))
body+=mirror(path('M260 398Q212 359 183 362 Q99 368 140 469Q191 571 270 487Q310 441 260 398',p)+path('M211 380Q248 394 263 417Q285 461 251 486Q213 513 185 470Q157 423 211 380',k)+path('M228 400L215 430 233 426 207 469 213 442 196 447Z',p)+path('M116 437Q100 392 139 368Q111 398 116 437M164 493Q194 530 240 505Q200 538 164 493M166 347Q204 325 258 370Q197 343 166 347',p))
body+=path('M265 483C269 466 330 462 339 477C345 488 310 513 301 514C290 514 261 496 265 483Z',r)+path('M281 479L309 475Q278 488 281 479',p)
body+=path('M116 518Q161 527 180 533Q219 548 277 511Q282 529 306 529Q325 525 329 506Q366 537 419 506Q455 486 484 485Q430 603 356 696Q279 769 207 661Z',k)
body+=path('M149 545Q220 570 274 520Q306 552 334 516Q386 540 448 511L408 557Q391 576 378 588Q362 581 350 560Q345 575 333 583L315 570 300 592 286 575 267 593 248 575 233 610Z',p)
body+=path('M235 637Q256 581 320 613 Q352 629 379 585 Q432 551 476 603C534 675 434 759 353 695Q288 650 235 651',r,'stroke="'+k+'" stroke-width="9"')+path('M389 602Q411 566 453 604Q421 585 389 602M350 641Q391 608 418 664Q391 631 350 641',k)+path('M238 636Q305 647 348 683Q306 665 292 696Z',k)
body+=mirror(path('M80 479Q134 485 197 514Q146 497 86 489M79 506Q131 501 164 515L80 514',p)+path('M130 503Q71 477 19 479Q53 466 130 503M117 511Q55 505 23 525Q58 497 117 511',k)+path('M24 299L66 357L49 352L71 406L13 330L36 339Z',r)+star(49,605,30,r)+star(89,654,18)+star(28,281,10))
return g('rotate(-5 300 440) translate(0 -8)',body)+star(287,240,41,k)+star(241,250,10,r)+star(361,235,17,r)+star(530,666,31,k)
}
let cat=tx('SIDE B  PRESENTS   ★   ONE NIGHT ONLY   ★   MILWAUKEE  WI',300,38,22,534,'dm-sans')+g('translate(0 40)',many(7,i=>{
let x=[62,144,220,319,386,461,537][i];return g('translate('+x+' '+(144+Math.pow((x-300)/30,2))+') skewY('+(((x-300)*.1).toFixed(2))+')',tx('BADLUCK'[i],0,0,156,[84,86,80,68,76,72,80][i],'anton',r,'stroke="'+r+'" stroke-width="4"'))}))+catsvg()+
tx('WITH THE BITES  +  BLACKTOP',300,747,35,442,'dm-sans')+line('M29 765H571',k,5)+tx('SAT JUL 19',140,839,73,222,'anton',r)+tx('THE FOUNDRY',420,839,73,299,'anton',r)+line('M263 779V840',k,5)+tx('DOORS AT 7    /    ALL AGES    /    $15 ADV    /    $20 DAY OF SHOW',300,875,22,536,'dm-sans')
let b='#82cfef',d='#14215d',iv='#f9edd3'
let optic=tx('A C O U S T I C     P H E N O M E N A     N °    4',300,45,20,532,'dm-sans',d)
+tx("ECHO",300,238,238,565,'righteous',d)+tx('PEAKS',300,400,210,558,'righteous',d)
+circ(300,583,154,d)+circ(300,583,129,iv)
+many(54,i=>{
let curve=(offset)=>'M-30 '+(510+offset)+many(67,n=>{
let x=n*10-30,h=Math.sin(x*.025+offset*.012)*24+Math.sin(x*.018-offset*.025)*32+Math.cos(x*.004+offset*.02)*15;return ' L'+x+' '+(offset+597+h)})
return path(curve(i*5.2)+'V920H-30Z',b)+line(curve(i*5.2),d,4-.03*i)})
+mirror(star(66,466,33,d)+star(118,499,14,d)+star(96,443,8,d))
+path('M0 801H600V900H0Z',d)+tx('APRIL 12      THE CISTERN      DETROIT',300,863,43,527,'barlow-condensed',b)
let a='#f983aa',c='#7c1324',y='#ffb91e'
const flower=(x,Y,s,h)=>g('translate('+x+' '+Y+') scale('+s+') rotate('+h+')',many(8,i=>g('rotate('+(i*45)+')',path('M0 0C75 -115 15 -125 0 -95C-15 -130 -69 -122 0 0Z',y,'stroke="'+c+'" stroke-width="4"')))+circ(0,0,35,c)+circ(0,0,30,a)+many(18,i=>g('rotate('+(i*20)+')',line('M0 -24V-37',c,4)))+circ(0,0,14,c))
let pink=tx('LITTLE BIRD   ★   SUMMER TOUR   ★   2025',300,54,23,520,'dm-sans',c)+tx("Daylily",288,238,210,522,'shrikhand',c)
+g('translate(300 499)',many(28,i=>g('rotate('+(i*360/28)+')',path('M -24 -133Q-18 -189 -76 -247Q-4 -206 22 -132',c)))+circ(0,0,145,c)+circ(0,0,136,y)+g('rotate(-15)',path('M-122 10Q-72 -21 -26 22Q-71 75 -122 10 M15 14 Q66 -44 101 -13Q83 24 15 14',c)+path('M-110 12Q-77 -5 -39 22Q-70 53 -110 12M29 9Q65 -24 90 -11Q78 15 29 9',a)+circ(-69,20,16,c)+circ(66,-2,15,c)+path('M-43 88Q-22 61 -5 76Q6 58 26 70Q-5 112 -43 88 M-6 -19Q-20 30 -39 53L-10 57 -26 47 Z M-107 -12Q-73 -55 -13 -10Q-69 -38 -107 -12 M16 -26Q56 -74 99 -44Q55 -55 16 -26',c)+line('M-105 27L-116 41 M-92 35L-100 49 M-75 40L-78 54M-55 38L-54 50 M50 16L50 31M67 17L72 25M83 11L90 19M94 3L105 8',c,6)))
+flower(47,661,1.08,-25)+flower(109,310,.69,9)+flower(524,322,.91,14)+flower(30,440,.47,-7)+flower(561,639,.8,4)+flower(421,702,.5,2)
+tx('June 5     Blue Room',296,827,87,527,'shrikhand',c)+tx('W I T H   S P E C I A L   G U E S T    •    F R U I T   B A T',300,866,20,502,'dm-sans',c)
;(async()=>{
let b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
let h=await b.newPage({viewport:{width:1200,height:1800}})
for (let [name,art,bg] of [['cat',cat,p],['sun',pink,a],['blue',optic,'#82cfef']]){
await h.setContent('<style>'+fonts+' body{margin:0}</style><svg viewBox="0 0 600 900" width="1200" height="1800" style="background:'+bg+'">'+art+'</svg>')
await h.evaluate(()=>document.fonts.ready)
let img=await h.screenshot()
let src=await h.evaluate(async base=>{
const c=document.createElement('canvas'),s=c.getContext('2d');c.width=1200;c.height=1800;let im=new Image;im.src='data:image/png;base64,'+base;await im.decode();s.drawImage(im,0,0)
const d=s.getImageData(0,0,1200,1800),a=d.data,orig=a.slice(),rand=Math.random
for(let i=0;i<a.length;i+=4){
let x=i/4%1200,y=Math.floor(i/4800),j=i+4*(Math.floor((rand()+rand()-1)*2.1+.5+Math.sin(y*.08)*.55)+1200*Math.floor((rand()+rand()-1)*1.8+.5+Math.sin(x*.15)*.35));j=j<0||j>=a.length?i:j
let tone=(rand()+rand()-1)*29 + Math.cos(x*1.6+y*.2)*Math.cos(y*1.7+x*.2)*5+Math.sin(x/90+y/300)*2+Math.cos(y/69)*Math.cos(x/53)*3
if(rand()<.022)tone+=rand()*93
for(let z=0;z<3;z++)a[i+z]=orig[j+z]+tone
}
s.putImageData(d,0,0);s.fillStyle='#efe8bd55';
for(let i=0;i<7100;i++){let x=rand()*1200,y=rand()*1800;s.fillRect(x,y,rand()**3*3,rand()*3)}
return c.toDataURL('image/webp',.83).split(',')[1]
},img.toString('base64'))
fs.writeFileSync(name+'.webp',Buffer.from(src,'base64'))
}
await b.close()
})()
