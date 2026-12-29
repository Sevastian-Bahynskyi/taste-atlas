const $=q=>document.querySelector(q);
let index=0,opened=false,moving=false,px=0,py=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), narrow=matchMedia('(max-aspect-ratio: 1/1),(max-width:740px) and (min-height:480px)');
const svg=(d,w=1,h=1,v='0 0 1 1')=>`<svg width="${w}" height="${h}" viewBox="${v}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${d}</svg>`;
function icon(d){return svg(p(d,'','currentColor','stroke-width="2.3"'),24,24,'0 0 24 24')}
const logo=svg(p(typeData.logo,'currentColor'),'100%','100%','-88 -37 176 74');
$('.brand').insertAdjacentHTML('afterbegin',logo);
$('.mark').innerHTML=logo;
$('#prev').innerHTML=icon('M22 12H2 M11 3L2 12L11 21');
$('#next').innerHTML=icon('M2 12H22 M13 3L22 12L13 21');
document.querySelectorAll('.close').forEach(el=>{
el.innerHTML=icon('M5 5L19 19M19 5L5 19')
el.onclick=()=>el.parentElement.close()
})
function grain(){
 const b=document.createElement('canvas'),s=310;b.width=b.height=s;
 const ctx=b.getContext('2d'),img=ctx.createImageData(s,s);
 for(let i=0;i<img.data.length;i+=4){
 const v=Math.floor(Math.random()*255);
 img.data.set([v,v,v,Math.random()*165+86],i)
 }
 ctx.putImageData(img,0,0)
 $('#noise').style.backgroundImage=$('#dust').style.backgroundImage='url('+b.toDataURL()+')';
}
grain()
function title(word,n){
const letters=typeData[word],colors=prints[index].colors;
const fill=index==0?paper:index==1?'#bdffee':'#feee82';
let shadow=colors[1];
return g(p(letters,shadow,shadow,stroke(15)+' transform="translate(-10 16)"')+p(letters,shadow,shadow,stroke(14))+p(letters,colors[2],colors[2],stroke(5)+' transform="translate(-6 10)"')+p(letters,fill,shadow,stroke(5)),'')
}
function details(){
return p('M-410 -69Q-190-53 0-67Q163-74 410-62V213H-410Z',prints[index].colors[1])+g(p(typeData['hall'+index],paper),xy(-149,0))+g(p(typeData['date'+index],paper),xy(186,0))+g(p(typeData['city'+index],paper),xy(0,58))+spark(36,0,.81,-7)
}
function scene(){
seed=392;
let data=prints[index];
$('#num').textContent='0'+(index+1)
$('#sky').style.background=data.sky
$('#motion').innerHTML=['back','mid','low','word1','word0','hero','fore','details'].map(name=>{
const art=name=='details'?details():name.startsWith('word')?title(data.name.toUpperCase().split(' ')[+name[4]],+name[4]):data[name]();
const [x,y,w,h]=({back:[-600,-616,1200,1210],mid:[-320,-520,2110,1670],low:[-229,223,1910,949],fore:[-181,354,1830,966],hero:[-525,-412,1050,828],word0:[-360,-332,720,481],word1:[-345,-130,690,470],details:[-417,-88,834,300]})[name]
return '<div class="plane" id="'+name+'"><div class="par"><div class="ambient"><div class="intro">'+svg(art,w,h,x+' '+y+' '+w+' '+h).replace('<svg ','<svg style="position:absolute;left:'+x+'px;top:'+y+'px;overflow:hidden" ')+'</div></div></div></div>'
}).join('')
$('#ab').innerHTML=`<div class="label">Gig poster &nbsp; / &nbsp; 0${index+1}</div><h1>${data.name}</h1><p class="caption">${data.where} &nbsp;·&nbsp; ${data.city} &nbsp;·&nbsp; ${data.when}</p><p>${data.copy}</p><div class="run"><strong>18 × 24″</strong> &nbsp;·&nbsp; Edition of ${data.count} ${data.colors.map(cl=>'<span class="swatch" style="background:'+cl+'"></span>').join('')}</div>`
layout()
}
function place(id,x,y,scale,sy=scale,r=0){
 $('#'+id).style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+r+'deg) scale('+scale+','+sy+')'
}
function layout(){
const w=innerWidth,h=innerHeight,m=narrow.matches;
const deskW=Math.min(w*.38,(h-Math.max(166,h*.31))*.75);
const mobW=Math.min(.84*w, Math.max(h*.35,h*.91-(w<620?235:291))*.75);
const pw=m?mobW:deskW,ph=pw*4/3,d=pw/810;
const sy=m?(h*.033+(w<620?43:53)+h-(h*.033+(w<620?176:214)))/2-h/2:0
const sx=m?0:-w*.188;
for(let [name,v] of [['post-x',sx+'px'],['post-y',sy+'px'],['rim',(pw*.025)+'px'],['inset',(h-ph)/2+'px '+(w-pw)/2+'px']])document.documentElement.style.setProperty('--'+name,v);
if(opened){
 place('word0',0,-236*d,d*1.03,d*.84)
 place('word1',0,-224*d,d*1.03,d*.84)
 place('back',42*d,119*d,d*.834)
 place('hero',0,134*d,d*[.707,.714,.736][index])
 place('mid',-720*d,-400*d,d)
 place('low',-720*d,-433*d,d)
 place('fore',-720*d*.65,-353*d,d*.65,d*.85)
 place('details',0,387*d,d)
}else{
const wide=w/1440, high=h/900,t=Math.min(wide*1.09,high*1.21);
if(!m){
 let a=Math.min(wide*.947,high*1.028),titleX=-w*.248,craneX=w*.209;
 place('word0',titleX,-24*high,a)
 place('word1',titleX,-7*high,a)
 place('back',w*.205,-19*high,Math.min(wide*.95,high*.954))
 place('hero',craneX,-4*high,t*[.752,.749,.74][index])
 place('mid',-720*wide,-450*high,wide,high)
 place('low',-720*wide,-450*high,wide,high)
 place('fore',-720*wide,-383*high,wide,high*.958)
}else{
 const x=Math.min(w/810,h/1530),y=high*.71;
 const t=Math.min(w/765,h/1880);
 place('word0',0,-h*.23,t)
 place('word1',0,-h*.218,t)
 place('hero',0,h*.108,x*.785)
 place('back',0,h*.088,x*.95)
 place('mid',-w*.93,-h*.54,w/810,h/920)
 place('low',-w*1.28,-h*.05,w/710,h/2100)
 place('fore',-w*.66,-h*.081,w/1090,h/1940)
}
place('details',0,h*.68,d)
}}
function label(){
$('#action').innerHTML=icon(opened?'M2 8V2H8 M16 2H22V8 M22 16V22H16 M8 22H2V16':'M1 7H7V1 M17 1V7H23 M23 17H17V23 M7 23V17H1')+(opened?'Step inside':'Reveal poster')
$('#action').setAttribute('aria-expanded',String(opened))
}
function toggle(){
 if(moving)return
 opened=!opened
 $('#stage').classList.toggle('out',opened)
 layout()
 setTimeout(label,reduced.matches?0:450)
}
function go(by){
 if(moving)return
 moving=true
 const dest=(index+by+prints.length)%prints.length;
 if(reduced.matches){index=dest;scene();moving=false;return}
 const dir=by<0?-1:1;
 $('#wipe').innerHTML=[prints[index].colors[2],prints[dest].colors[3],prints[dest].colors[1]].map(cl=>'<div style="background:'+cl+'"></div>').join('')
 const sheets=[...$('#wipe').children];
 sheets.forEach((s,i)=>s.animate([{transform:'translateX('+dir*105+'%) skewX('+(-11*dir)+'deg)'},{offset:.43,transform:'translateX(0) skewX('+(-11*dir)+'deg)'},{offset:.58,transform:'translateX(0) skewX('+(-11*dir)+'deg)'},{transform:'translateX('+(-105*dir)+'%) skewX('+(-11*dir)+'deg)'}],{duration:860,delay:64*i,easing:'cubic-bezier(.45,.1,.51,1)',fill:'forwards'}))
 setTimeout(()=>{index=dest;scene()},448)
 setTimeout(()=>{moving=false;$('#wipe').replaceChildren()},998)
}
$('#action').onclick=$('#world').onclick=toggle;
$('#next').onclick=()=>go(1);
$('#prev').onclick=()=>go(-1);
$('.brand').onclick=()=>{if(opened)toggle();if(index)go(-index)}
document.onkeydown=e=>{
if($('dialog[open]'))return;
if(e.key=='ArrowLeft')go(-1)
if(e.key=='ArrowRight')go(1)
if(e.key=='Escape'&&opened)toggle()
}
let startX=0,startY=0;
$('#world').ontouchstart=e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY};
$('#world').ontouchend=e=>{const x=e.changedTouches[0].clientX-startX,y=e.changedTouches[0].clientY-startY;if(Math.abs(x)>64&&Math.abs(x)>Math.abs(y)*1.3)go(x<0?1:-1)}
$('#studio').onclick=()=>$('#intro').showModal()
$('#quote').onclick=$('#ask').onclick=()=>{$('#intro').close();$('#booking').showModal()}
for(let d of document.querySelectorAll('dialog'))d.onclick=e=>{if(e.target===d){let b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}}
for(let el of [$('#band'),$('#notes')])el.oninput=()=>el.setCustomValidity(!el.value.trim()?'Please fill out this field.':'')
$('#request').onsubmit=e=>{
e.preventDefault();
const band=$('#band').value.trim(),qty=$('#qty').value,notes=$('#notes').value.trim();
const body='Hi Side B,\n\nCould you quote a gig poster run for us?\n\nBand: '+band+'\nQuantity: '+qty+'\nProject notes: '+notes+'\n\nThanks!\n'+band;
$('#mailtext').textContent=body;
$('#openmail').href='mailto:hello@sideb.example?subject='+encodeURIComponent('Gig poster quote — '+band)+'&body='+encodeURIComponent(body);
$('#request').hidden=true
$('#draft').hidden=false
$('#openmail').focus()
}
$('#edit').onclick=()=>{$('#request').hidden=false;$('#draft').hidden=true;$('#band').focus()}
addEventListener('resize',layout);
label()
scene()

