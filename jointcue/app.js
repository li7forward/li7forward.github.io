'use strict';
(() => {
const D=window.JC, $=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s));
const zh=document.documentElement.lang.startsWith('zh'), T=(a,b)=>zh?b:a;
const safeMotion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const html=(id,s)=>$(id).innerHTML=s, txt=(id,s)=>$(id).textContent=s;
const tileName=n=>T('Tile ','格 ')+n, fixed=(v,n=3)=>Number(v).toFixed(n);
const plus=n=>(n>0?'+':'')+n;
const icon=(id,playing)=>{const b=$(id);b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+(playing?'M5 4H10V20H5ZM14 4H19V20H14Z':'M6 3L21 12 6 21Z')+'"/></svg>';b.setAttribute('aria-label',(playing?T('Pause','暂停'):T('Play','播放'))+' · '+({play:T('bridge','桥梁'),roadPlay:T('road','道路'),mapPlay:T('selection','选区')})[id])};
function filled(el){el.style.setProperty('--pos',100*(Number(el.value)-Number(el.min))/(Number(el.max)-Number(el.min))+'%')}
function toggle(id,entries,start,fn){
 const e=$(id);e.innerHTML='';
 const buttons=entries.map(([k,l])=>{
  const b=document.createElement('button');b.textContent=l;b.onclick=()=>set(k);e.append(b);return b
 });
 function set(key){buttons.forEach((b,i)=>b.setAttribute('aria-pressed',entries[i][0]===key));fn(key)}
 set(start);return set
}
function marker(x,y,w,h){return '<i class="pin" style="left:'+100*x/w+'%;top:'+100*y/h+'%"></i>'}
function rectangle(c,cls='',label=true){
 return '<div class="box '+cls+'" style="left:'+(c%8)*12.5+'%;top:'+Math.floor(c/8)*25+'%;width:12.5%;height:25%">'+(label?'<b>'+c+'</b>':'')+'</div>'
}
const lattice='<div class="labelgrid">'+'<span></span>'.repeat(32)+'</div>';
const menu=$('menu'),burger=$('burger');
function navOpen(open){menu.classList.toggle('open',open);burger.setAttribute('aria-expanded',open)}
burger.onclick=()=>navOpen(!menu.classList.contains('open'));
document.addEventListener('click',e=>{if(!burger.contains(e.target))navOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')navOpen(false)});
const links=all('#menu a');
function nav(){
 $('progress').style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%';
 let active=null;
 for(const l of links)if($(l.hash.slice(1)).getBoundingClientRect().top<innerHeight*.33)active=l;
 links.forEach(l=>l.classList.toggle('active',l===active))
}
window.addEventListener('scroll',nav,{passive:true});nav();
$('lang').onclick=ev=>{
 if(!ev.ctrlKey&&!ev.metaKey){ev.preventDefault();const current=links.find(a=>a.classList.contains('active'));location.href=$('lang').getAttribute('href')+(current?.hash||'')}
};

// Bridge frames in the presentation clip correspond to study frames 1032–1173.
const video=$('video'),vbar=$('scrub'),lens=$('lens'),fps=30000/1001,anchor=64;
let idx=anchor,autoStop=true,ready=false,initial=true;
function drawFocus(i){
 idx=Math.max(0,Math.min(D.track.length-1,i));vbar.value=idx;filled(vbar);
 txt('vtime','F'+(1032+idx));const at=idx===anchor&&video.paused;
 lens.classList.toggle('show',at);$('screen').classList.toggle('frozen',at);
 const w=$('screen').clientWidth,h=$('screen').clientHeight;
 if(!w||!h)return;
 const scale=Math.max(w/4096,h/2160),left=(w-4096*scale)*.5,top=(h-2160*scale)*.35;
 const [cx,cy]=D.track[idx],x=cx*scale+left,y=cy*scale+top,rad=Math.max(9,scale*58);
 const side=0.77;
 let line='<path d="M'+(x-rad)+' '+(y-rad*.44)+'v-'+rad*.56+'h'+rad*.56+' M'+(x+rad)+' '+(y-rad*.44)+'v-'+rad*.56+'h-'+rad*.56+' M'+(x-rad)+' '+(y+rad*.44)+'v'+rad*.56+'h'+rad*.56+' M'+(x+rad)+' '+(y+rad*.44)+'v'+rad*.56+'h-'+rad*.56+'" fill="none" stroke="#d1fc62" stroke-width="2.4"/>';
 if(at){
  const b=left+3*512*scale,u=top+540*scale;
  line='<rect x="'+b+'" y="'+u+'" width="'+512*scale+'" height="'+540*scale+'" fill="#d1fc6212" stroke="#eaffb2" stroke-dasharray="5 4" opacity=".84"/>'+line;
  line+='<path d="M'+(x+rad)+' '+y+' H'+w*.57+' L'+w*.635+' '+(h*(w<=720?.53:.21))+' H'+w*side+'" stroke="#d1fc62" stroke-width="1.7" fill="none"/>'
 }
 html('overlay',line+'<circle cx="'+x+'" cy="'+y+'" r="'+Math.max(3,rad*.24)+'" fill="none" stroke="#ffd348" stroke-width="2"/>')
}
let localClip=false,waitingForClip=null,targetTime=0;
function seek(i){
 video.pause();targetTime=(i+.18)/fps;drawFocus(i);
 if(!ready)return;
 video.currentTime=targetTime;
 if(!localClip&&location.protocol.startsWith('http')&&Math.abs(video.currentTime-targetTime)>.04){
  if(!waitingForClip)waitingForClip=fetch(video.currentSrc||video.src).then(r=>r.blob()).then(blob=>{
   if(video.paused) {
    localClip=true;ready=false;
    video.src=URL.createObjectURL(blob);
    video.addEventListener('loadedmetadata',()=>{video.currentTime=targetTime},{once:true})
   }
  }).catch(()=>{}).finally(()=>{waitingForClip=null})
 }
}
function stopAtCrack(){autoStop=false;seek(anchor)}
function frame(){
 if(video.paused)return;
 const i=Math.floor(video.currentTime*fps+.006);
 if(autoStop&&i>=anchor){stopAtCrack();return}
 drawFocus(i);requestAnimationFrame(frame)
}
function start(){video.play().catch(()=>{if(initial)stopAtCrack();icon('play',false)})}
video.onloadedmetadata=()=>{ready=true;if(!initial){if(targetTime>0)video.currentTime=targetTime;return}initial=false;
 if(safeMotion&&!location.hash&&!navigator.connection?.saveData){drawFocus(0);video.play().catch(stopAtCrack)}
 else stopAtCrack()
};
video.onplay=()=>{icon('play',true);requestAnimationFrame(frame)};
video.onpause=()=>{icon('play',false);drawFocus(idx)};
video.onended=()=>stopAtCrack();
$('play').onclick=()=>{initial=false;autoStop=false;if(video.paused){if(idx>=141||idx===anchor)video.currentTime=0;start()}else video.pause()};
$('jump').onclick=()=>{initial=false;stopAtCrack()};
vbar.oninput=()=>{autoStop=false;initial=false;seek(+vbar.value)};
icon('play',false);drawFocus(anchor);if(video.readyState>=1)video.onloadedmetadata();
video.onerror=()=>{drawFocus(anchor);$('play').hidden=true;vbar.disabled=true};
new ResizeObserver(()=>drawFocus(idx)).observe($('screen'));
new IntersectionObserver(es=>{if(!es[0].isIntersecting&&!video.paused)video.pause()}).observe($('film'));

// Four held examples for a spatial-access exercise.
const cats={Crack:T('Crack','裂缝'),Rust:T('Rust','锈蚀'),Efflorescence:T('Efflorescence','泛碱'),Spall:T('Spalling','剥落'),Rebar:T('Exposed rebar','露筋')};
let turn=0,results=[],revealed=false;
function grid(el,fn){
 el.innerHTML='';
 for(let i=0;i<32;i++){const b=document.createElement('button');b.setAttribute('aria-label',tileName(i));b.onclick=()=>fn(i);el.append(b)}
}
function progress(){html('pips',Array.from({length:4},(_,i)=>'<i class="'+(i<results.length?(results[i]?'good':'bad'):i===turn?'current':'')+'"></i>').join(''))}
function reveal(i){
 if(revealed)return;revealed=true;
 const c=D.cases[6+turn],right=i===c.cell,skip=i===null;
 results.push(right);progress();
 all('#gamegrid button').forEach(b=>b.disabled=true);
 html('mark',(!skip&&!right?rectangle(i,'bad'):'')+rectangle(c.cell,right?'':'gt')+marker(c.x,c.y,...c.size));
 const hits=results.filter(Boolean).length;
 html('answer','<strong>'+(right?T('You found it.','选对了。'):skip?T('Location revealed.','已标出位置。'):T('You chose tile '+i+'.','你选择了格 '+i+'。'))+'</strong> '+T('The point is in tile '+c.cell+'. JointCue read '+c.sel.JointCue.join(', ')+'.','登记点在格 '+c.cell+'。JointCue 读取了格 '+c.sel.JointCue.join('、')+'。')+(turn===3?'<br>'+T('Your score: ','你的命中数为 ')+hits+' / 4':''));
 txt('next',turn===3?T('Play again ↻','再来一次 ↻'):T('Next frame →','下一幅 →'))
}
function round(){
 revealed=false;const c=D.cases[6+turn];
 $('gamepic').height=Math.round(1600*c.size[1]/c.size[0]);$('gamepic').src='media/b'+(6+turn)+'.webp';txt('round','0'+(turn+1)+' / 04   ·   '+c.source+'   ·   F'+c.t);
 txt('task',T('Find the '+cats[c.category].toLowerCase()+'.','找一找'+cats[c.category]+'。'));
 txt('answer',T('Tap a tile. Only the marked point counts, even if several defects are visible.','点击格子。即使有多处缺陷，本轮也只看指定登记点。'));
 txt('next',T('Reveal location ↗','显示位置 ↗'));html('mark','');grid($('gamegrid'),reveal);progress()
}
$('next').onclick=()=>{if(!revealed)return reveal(null);turn=(turn+1)%4;if(!turn)results=[];round()};round();

// Logged competition at 1096.
let layer=0,inspect=11;
const props=['q','s','v','gain'],labels=[T('Native detail','原生细节'),T('Preview','彩色预览'),T('Fused score','联合得分'),T('Remaining value','剩余价值')];
function paint(){
 const f=props[layer],max=layer===3?.25:1;
 all('.steps button').forEach((b,n)=>b.setAttribute('aria-pressed',n===layer));
 txt('layerName',labels[layer]);txt('maxScore',max);
 all('#scoreGrid button').forEach((b,i)=>{
  const a=D.trace[i],x=a[f],v=Math.min(1,x/max);
  b.className=(i===inspect?'chosen ':'')+(a.used&&layer===3?'spent':'');
  b.style.backgroundColor='hsla('+(173-98*v)+',75%,'+(12+47*v)+'%,'+(.37+.37*v)+')';
  b.textContent=a.used&&layer===3?'✓':fixed(x,2);b.title=tileName(i)+' · '+fixed(x);
  b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',i===inspect)
 });
 const c=D.cases[0],r=D.trace[inspect];
 html('scoreMark',layer===3?marker(c.x,c.y,...c.size):'');
 html('tileDetail','<strong>'+tileName(inspect)+'</strong><span>q '+fixed(r.q)+'</span><span>s '+fixed(r.s)+'</span><span>v '+fixed(r.v)+'</span><span>C '+fixed(r.credit)+'</span><strong>Δ '+fixed(r.gain)+'</strong>')
}
grid($('scoreGrid'),i=>{inspect=i;paint();if([11,12].includes(i))setCurve(i)});
all('.steps button').forEach((b,j)=>b.onclick=()=>{layer=j;inspect=j===3?11:12;paint();setCurve(inspect)});
paint();
const green='#087961',black='#102721',grey='#526661',gold='#ce8708';
function label(x,y,s,align='middle',color=grey,size=11){return '<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" fill="'+color+'" font-size="'+size+'">'+s+'</text>'}
function path(a,color,width=1,dash=''){return '<path d="M'+a.map(p=>p.join(' ')).join(' L')+'" stroke="'+color+'" fill="none" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="'+dash+'"/>'}
function circ(x,y,r,color){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>'}
let cell=11;
function plot(c){
 cell=c;const a=D.trace[c],v=D.signal[c];
 const w=Math.max(252,$('curve').clientWidth),h=w<450?207:241,x=t=>32+(t-1076)*(w-44)/27,y=k=>h-26-k*(h-47);
 $('curve').setAttribute('viewBox','0 0 '+w+' '+h);
 let s='';
 for(const g of [0,.25,.5,.75,1])s+=path([[32,y(g)],[w-10,y(g)]],'#cedad2')+label(25,y(g)+4,String(g),'end',grey,10);
 for(const t of (w<440?[1078,1087,1096,1102]:[1078,1083,1088,1092,1096,1101]))s+=label(x(t),h-6,t,'middle',t===1096?green:grey,10);
 const from=x(Math.min(1096,a.source)),to=x(Math.max(1096,a.source)),min=y(a.credit),now=x(1096),val=y(a.v);
 s+='<rect x="'+from+'" y="'+min+'" width="'+(to-from)+'" height="'+(y(0)-min)+'" fill="#9ecab9" opacity=".45"/>';
 s+=path([[from,min],[to,min]],gold,1.5,'5 3')+path([[now,15],[now,y(0)]],black,1,'3 5');
 s+=path(v.map((n,i)=>[x(1076+i),y(n)]),green,2.7);
 s+=circ(x(a.source),y(v[a.source-1076]),5,green);
 s+='<rect x="'+(x(a.valley)-4)+'" y="'+(min-4)+'" width="8" height="8" fill="'+gold+'"/><rect x="'+(now-4.5)+'" y="'+(val-4.5)+'" width="9" height="9" fill="'+black+'" transform="rotate(45 '+now+' '+val+')"/>';
 s+=label(now-7,val-12,fixed(a.v),'end',black,12)+label(x(a.valley)-7,min+(c===11?-10:24),fixed(a.credit),'end','#955e00',11);
 html('curve',s);html('math',fixed(a.v)+' − '+fixed(a.credit)+' <b>≈ '+fixed(a.gain)+'</b>');
 txt('why',c===11?T('The dip at frame 1092 limits what frame 1078 can cover. Enough value remains to read the crack.','第 1092 帧的低谷限制了第 1078 帧能够抵扣的价值。剩余得分足以让裂缝所在格入选。'):T('The score stays high through frame 1100, which is already selected. Most of this strong response is covered.','直到已选的第 1100 帧，得分始终很高。格 12 的强响应大部分已经被覆盖。'))
}
const setCurve=toggle('curveToggle',[[11,tileName(11)],[12,tileName(12)]],11,plot);
new ResizeObserver(()=>plot(cell)).observe($('curve').parentElement);

// Each heatmap cell is an actual preview score. Read order is stored separately.
const field=D.field,map=$('map'),ctx=map.getContext('2d'),bar=$('count');
let plane='v',mapTimer=null;
const caches={};
function paintField(){
 const steps=+bar.value,sel=field.reads[steps-1];
 if(!caches[plane]){
  const buf=document.createElement('canvas');buf.width=1224;buf.height=320;const g=buf.getContext('2d');
  field.q.forEach((a,i)=>{
   const b=field.s[i],v=Math.sqrt((plane==='v'?Math.sqrt(a*b):plane==='s'?b:a)/255);
   g.fillStyle='rgb('+Math.round(22+v*v*88)+','+Math.round(49+v*179)+','+Math.round(50+v*148)+')';
   g.fillRect(Math.floor(i/32)*6,(i%32)*10,6,9.6)
  });caches[plane]=buf
 }
 ctx.clearRect(0,0,map.width,map.height);ctx.drawImage(caches[plane],0,0);
 const x=j=>Math.floor(j/32)*6+3,y=j=>(j%32)*10+5;
 ctx.fillStyle='#ffffff20';ctx.fillRect(x(sel)-3,0,6,320);
 field.reads.slice(0,steps).forEach(j=>{
  ctx.beginPath();ctx.arc(x(j),y(j),map.clientWidth<500?5:3.6,0,2*Math.PI);
  ctx.fillStyle='#ffcf4c';ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='#2a2608';ctx.stroke()
 });
 ctx.beginPath();ctx.arc(x(sel),y(sel),10,0,2*Math.PI);ctx.strokeStyle='white';ctx.lineWidth=2.6;ctx.stroke();
 txt('fieldNow','F'+(field.start+Math.floor(sel/32))+'  /  '+tileName(sel%32));txt('nReads',steps+' / 128');filled(bar)
}
function halt(){clearInterval(mapTimer);mapTimer=null;icon('mapPlay',false)}
bar.oninput=()=>{halt();paintField()};
$('crackStep').onclick=()=>{bar.value=73;bar.oninput()};
$('mapPlay').onclick=()=>{
 if(mapTimer)return halt();if(+bar.value===128||+bar.value===73)bar.value=1;
 icon('mapPlay',true);mapTimer=setInterval(()=>{bar.value=+bar.value+1;paintField();if(+bar.value===128)halt()},105)
};
toggle('fieldToggle',[['q',labels[0]],['s',labels[1]],['v',labels[2]]],'v',k=>{plane=k;paintField()});halt();

// Five-frame filmstrips and matched tracks.
const methods=['JointCue','DPP','Soft-NMS'];
let example=0,policy='JointCue',frameID=2;
const notes=[
 T('All three policies spend a read on tile 14. Only JointCue uses the other one on the crack in tile 11.','三种方法都读了格 14。只有 JointCue 把另一次读取给了裂缝所在的格 11。'),
 T('The marked rust is near the right edge. DPP and Soft-NMS use the extra read at the opposite end of the same row.','锈蚀靠近画面右边缘。DPP 和 Soft-NMS 将余下的一次读取分给了同排最左边。'),
 T('Just one read is available. JointCue chooses tile 14 as the point first elicits a response in this strip.','这一帧只有一个名额。当登记点在这五帧中首次出现响应时，JointCue 读到了格 14。'),
 T('At frame 674 a response appears, disappears, then returns. JointCue spends the single read on tile 21.','第 674 帧出现响应，下一帧消失，随后又出现。JointCue 把唯一名额给了格 21。'),
 T('The registered point lies near the edge of the parapet. Four consecutive crops elicit a response, but the choice of tile still matters.','登记点靠近护栏边缘。即便连续四帧出现对应响应，读到正确的位置仍然很重要。'),
 T('A miss for JointCue. Both alternatives read tile 29 in the only positive frame of these five. JointCue spends its reads on tiles 22 and 31.','JointCue 在这里漏检了。五帧中只有中间一帧有对应响应，两种对照都读取了格 29。JointCue 选择了格 22 和格 31。')
];
function crop(i,k){const f=D.cases[i].frames[k];return '<img src="media/b'+i+'-'+k+'.webp" width="760" height="432" style="height:auto" alt="'+cats[D.cases[i].category]+' · F'+(D.cases[i].t+k-2)+'">'+marker(f[0],f[1],760,432)}
const yn=v=>v?T('Yes','是'):T('No','否');
function showCase(){
 const i=example,c=D.cases[i],chosen=c.sel[policy],hit=c.hit[policy],ok=chosen.includes(c.cell);
 all('#caseTabs button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
 html('caseTitle','<b>'+cats[c.category]+'</b><div class="mono">'+T('BRIDGE ','桥梁 ')+c.source+' &nbsp; / &nbsp; F'+c.t+' &nbsp; / &nbsp; '+T('READER ','检测器 ')+c.reader+'</div>');
 $('caseImage').src='media/b'+i+'.webp';$('caseImage').alt=cats[c.category];$('caseImage').style.aspectRatio=c.size.join(' / ');
 html('caseBoxes',lattice+chosen.map(n=>rectangle(n,policy==='JointCue'?'':'alt')).join('')+marker(c.x,c.y,...c.size));
 html('caseStats',[[T('Registered tile','登记格'),c.cell],[T('Selected tiles','实际选格'),chosen.join(', ')],[T('Point read here','本帧读到该点'),yn(ok),ok?'yes':'no'],[T('Track matched','整条轨迹命中'),yn(hit),hit?'yes':'no']].map(([a,b,cls])=>'<div>'+a+'<b class="'+(cls||'')+'">'+b+'</b></div>').join(''));
 txt('caseNote',notes[i]);historyView(c);
 html('strip',c.frames.map((f,k)=>'<button class="'+(f[4][policy].includes(f[3])?'read':'')+'" aria-label="'+T('Enlarge frame ','放大帧 ')+(c.t+k-2)+'"><div class="crop">'+crop(i,k)+'</div><span class="mono">F'+(c.t+k-2)+'<i class="'+(f[2]?'dot':'open')+'"></i></span></button>').join(''));
 all('#strip button').forEach((b,k)=>b.onclick=()=>{frameID=k;modal();$('zoom').showModal()})
}
function modal(){
 const c=D.cases[example],f=c.frames[frameID],read=f[4][policy].includes(f[3]);
 txt('poplabel',policy+' · F'+(c.t+frameID-2)+' · '+tileName(f[3]));
 html('large',crop(example,frameID));
 txt('poptext',(read?T('Tile read','读到所在格'):T('Tile skipped','未读所在格'))+' · '+(f[2]?T('Positive response','对应响应阳性'):T('No matching response','无对应响应')));
 $('prev').disabled=frameID===0;$('forward').disabled=frameID===4
}
$('prev').onclick=()=>{frameID=Math.max(frameID-1,0);modal()};
$('forward').onclick=()=>{frameID=Math.min(4,frameID+1);modal()};
$('zoom').onkeydown=e=>{if(e.key==='ArrowLeft')$('prev').click();if(e.key==='ArrowRight')$('forward').click()};
$('close').onclick=()=>$('zoom').close();$('zoom').onclick=e=>{if(e.target===$('zoom'))$('zoom').close()};
html('caseTabs',D.cases.slice(0,6).map((c,i)=>'<button><img decoding="async" src="media/b'+i+'-2.webp" alt=""><span>'+(i===5?T('Miss · ','漏检 · '):'')+cats[c.category]+'</span></button>').join(''));
all('#caseTabs button').forEach((b,i)=>b.onclick=()=>{example=i;showCase()});
toggle('caseMethod',methods.map(m=>[m,m]),'JointCue',v=>{policy=v;showCase()});

// All counts below use the same locked study exports.
function table(id,cols,rows){
 html(id,'<table><thead><tr>'+cols.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr class="'+(r[0]==='JointCue'?'win':'')+'">'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>')
}
let reader='R',budget=2;
function budgetPlot(){
 const a=D.bridge.filter(b=>b.reader===reader),w=Math.max(245,$('budgetPlot').clientWidth),h=252;
 const x=b=>32+Math.log2(b)*(w-124)/2,y=n=>h-28-(n-20)*(h-45)/64;
 $('budgetPlot').setAttribute('viewBox','0 0 '+w+' '+h);
 let s='';
 for(const k of [20,40,60,80])s+=path([[28,y(k)],[w-5,y(k)]],'#e0e7e1')+label(20,y(k)+4,k,'end');
 s+='<rect x="'+(x(budget)-10)+'" y="2" width="20" height="'+(h-28)+'" fill="#bcdbca55"/>';
 for(const k of [1,2,4])s+=label(x(k),h-4,k+'%','middle',budget===k?green:grey,12);
 const offsets=[];
 for(const [name,color] of [['JointCue',green],['DPP','#537b9c'],['Uniform','#a56535']]){
  const rows=a.filter(r=>r.method===name).sort((p,q)=>p.budget-q.budget);
  const points=rows.map(r=>[x(r.budget),y(r.hit)]);
  s+=path(points,color,2.5,name==='Uniform'?'5 4':'');
  points.forEach(([px,py],i)=>s+=circ(px,py,rows[i].budget===budget?5:3.4,color));
  const [px,py]=points[2];let top=py;
  while(offsets.some(t=>Math.abs(t-top)<16))top+=16;
  offsets.push(top);
  s+=path([[px+5,py],[px+10,top]],color)+label(px+14,top+4,name,'start',color,11)
 }
 html('budgetPlot',s)
}
function resultsPlot(){
 const b=D.bridge.filter(r=>r.reader===reader&&r.budget===budget).sort((a,b)=>b.hit-a.hit);
 const p=D.pairs.find(r=>r.reader===reader&&r.budget===budget&&r.control==='DPP');
 const a=b.find(k=>k.method==='JointCue');
 txt('number',a.hit);txt('pt',fixed(100*a.hit/a.n,2)+'% '+T('of registrations','登记轨迹命中率'));
 txt('gain',plus(p.gained-p.lost));txt('interval',plus(fixed(p.gain_pp,2))+T(' pp · 95% CI ',' 个百分点 · 95% 区间 ')+'['+fixed(p.low,2)+', '+fixed(p.high,2)+']');
 txt('won',p.gained);txt('lost',p.lost);txt('groups',T('Groups won / tied / lost','采集组胜 / 平 / 负')+'  '+p.groups_won+' / '+(6-p.groups_won-p.groups_lost)+' / '+p.groups_lost);
 html('bars',b.map(r=>'<div class="row '+(r.method==='JointCue'?'ours':['DPP','Soft-NMS','MMR'].includes(r.method)?'spatial':'')+'"><span>'+r.method+'</span><i><i style="width:'+r.hit/80*100+'%"></i></i><b>'+r.hit+'</b></div>').join(''));
 txt('statnote',T('JointCue reached '+a.read+' registered tracks. For '+a.timed+' tracks, a positive frame was on the schedule. On '+(a.timed-a.hit)+' of these, all reads missed the responding location.','JointCue 读到了 '+a.read+' 条轨迹的登记位置。有 '+a.timed+' 条轨迹的阳性帧获得了名额，其中 '+(a.timed-a.hit)+' 条未能在响应出现时读到对应位置。'));
 budgetPlot();
 const arr=D.ablation.filter(r=>r.reader===reader);
 const variant={'Detail':T('Native only','仅原生细节'),'Preview':T('Preview only','仅预览'),'Mean':T('Arithmetic mean','算术平均'),'Maximum':T('Maximum','最大值'),'No discount':T('No credit','无抵扣'),'Shift':T('Shifted preview','预览横移'),'JointCue':'JointCue'};
 const inputs=['Detail','Preview','Mean','Maximum','Shift','No discount','JointCue'].map(v=>arr.find(r=>r.variant===v));
 table('ablate',[T('Inputs / rule','输入或规则'),T('Tracks','轨迹'),T('Repeats','重复命中')],inputs.map(r=>[variant[r.variant],r.hit,r.positive-r.hit]));
 const n=reader==='R'?7:6;
 txt('newHits',T('JointCue recovered '+n+' tracks missed by both single inputs. Repeats count additional positive track–frame pairs. The shifted control moves the preview by half an image width.','联合选择找回了两种单路方法都遗漏的 '+n+' 条轨迹。重复命中指首次命中后多出的阳性轨迹帧对。横移对照将预览平移半个画面宽度。')+(reader==='M'?T(' With this reader the shifted control led by two tracks.','该检测器下，横移对照多命中两条。'):''));
 const rows=D.timing.filter(r=>r.reader===reader);
 table('clock',[T('Policy','方法'),T('On time','按时命中'),T('Tiles back','返回格数'),T('Full run (s)','全程秒数')],rows.map(r=>[r.method,r.hits,r.paid.toLocaleString('en-US'),fixed(r.time,2)]));
 txt('deadline',T('Each run requested 19,968 reads. Per-file deadlines sum to '+fixed(rows[0].deadline,2)+' s. More tracks arrived on time with JointCue, although the complete run took slightly longer.','每种方法请求 19,968 次读取。各文件时限合计 '+fixed(rows[0].deadline,2)+' 秒。JointCue 按时返回的命中轨迹更多，完整处理耗时略长。'))
}
toggle('readerToggle',[['R','ResNet-18'],['M','MobileNetV3-Small']],'R',r=>{reader=r;resultsPlot()});
toggle('budgetToggle',[[1,'1%'],[2,'2%'],[4,'4%']],2,b=>{budget=b;resultsPlot()});
new ResizeObserver(budgetPlot).observe($('budgetPlot').parentElement);

// Reference masks are decoded on demand. The bars use full-resolution pixel intersections.
const rbar=$('rtime'),rc=$('mask').getContext('2d',{willReadFrequently:true});
let road='JointCue',tick=null,req=0;
function renderRoad(){
 const n=Number(rbar.value),code=++req;filled(rbar);
 const ids=D.road[road][0].filter(x=>Math.floor(x/32)===n).map(x=>x%32);
 txt('roadNo','F'+String(n).padStart(2,'0')+'  ·  '+T('Reads ','读取 ')+ids.length);
 html('roadBoxes',lattice+ids.map(c=>rectangle(c,'',false)).join(''));
 const img=new Image(),mask=new Image();img.src='media/r'+n+'.webp';mask.src='media/m'+n+'.webp';
 Promise.all([img.decode(),mask.decode()]).then(()=>{
  if(code!==req)return;
  $('roadPic').src=img.src;rc.clearRect(0,0,600,600);rc.drawImage(mask,0,0,600,600);
  const layer=rc.getImageData(0,0,600,600),a=layer.data;
  for(let i=0;i<a.length;i+=4){a[i+3]=a[i]>127?145:0;a[i]=255;a[i+1]=183;a[i+2]=28}
  rc.putImageData(layer,0,0)
 }).catch(()=>{if(code===req)rc.clearRect(0,0,600,600)})
}
function stopRoad(){clearInterval(tick);tick=null;icon('roadPlay',false)}
$('roadPlay').onclick=()=>{
 if(tick)return stopRoad();icon('roadPlay',true);
 rbar.value=0;renderRoad();
 tick=setInterval(()=>{rbar.value=+rbar.value+1;renderRoad();if(+rbar.value===47)stopRoad()},230)
};
rbar.oninput=()=>{stopRoad();renderRoad()};
const roadOn=new IntersectionObserver(es=>{if(!es[0].isIntersecting)stopRoad()});
roadOn.observe($('roadShot'));stopRoad();
toggle('roadMethod',['JointCue','DPP','Soft-NMS','Uniform'].map(n=>[n,n]),road,m=>{
 road=m;stopRoad();const [actions,paid]=D.road[m];
 const peak=paid.indexOf(Math.max(...paid));rbar.value=peak;
 html('exposures',paid.map((x,t)=>'<i class="'+(x?'':'blank')+'" style="left:'+100*t/47+'%"></i>').join(''));
 html('roadNumbers','<div><b>'+paid.filter(x=>x>0).length+' / 48</b><span>'+T('Frames touching the mask','读到掩膜的帧数')+'</span></div><div><b>'+new Set(actions.map(x=>Math.floor(x/32))).size+'</b><span>'+T('Frames sampled','采样帧数')+'</span></div>');
 const r=D.views.find(a=>a.frames===1&&a.method===m);
 txt('roadNote',T('Across 123 test clips, '+m+' touched the mask in '+fixed(r.hit_frames,2)+' frames on average. Peak observed area averaged '+fixed(r.peak*100,1)+'% of the largest available mask. Gold ticks indicate frames with overlap.','在 123 个测试片段中，'+m+' 平均每段有 '+fixed(r.hit_frames,2)+' 帧读到掩膜。单帧最大读取面积相对整段最大掩膜面积的比值平均为 '+fixed(r.peak*100,1)+'%。金色短线标出读到掩膜的时刻。'));
 renderRoad()
});
function historyView(c){
 const {start,count,active,access}=c.time;
 const xs=(arr,cls)=>arr.map(n=>'<i class="'+cls+'" style="left:'+100*(n-start+.5)/count+'%"></i>').join('');
 const row=(s,arr,match,cls,main)=>'<div class="hr-row '+(main?'current':'')+'"><span>'+s+'</span><div class="lane">'+xs(arr,cls)+xs(match,'overlap')+'</div><b>'+arr.length+'</b></div>';
 let z=row(T('Response','对应响应'),active,[],'gold',false);
 for(const m of methods)z+=row(m,access[m],access[m].filter(t=>active.includes(t)),'tick',m===policy);
 html('timelines',z+'<div class="ends mono"><span>F'+start+'</span><span>F'+(start+count-1)+'</span></div>');
 const n=access[policy].filter(t=>active.includes(t));
 txt('summaryTrack',T('Across '+count+' frames, reader '+c.reader+' responded at the point '+active.length+(active.length===1?' time. ':' times. ')+policy+' read its tile in '+access[policy].length+(access[policy].length===1?' frame. ':' frames. ')+(n.length?'The two coincide only at frame '+n[0]+'.':'The two never coincide.'),'在这 '+count+' 帧中，检测器 '+c.reader+' 有 '+active.length+' 帧在登记点响应。'+policy+' 在 '+access[policy].length+' 帧读到了所在格。'+(n.length?'只有第 '+n[0]+' 帧同时满足这两个条件。':'两者没有一次发生在同一帧。')))
}
toggle('towerMethod',methods.map(m=>[m,m]),'JointCue',m=>{
 html('towerGrid',D.visits.map(v=>{
  const look=v.sel[m];
  return '<div><div class="mono">'+T('Site ','现场 ')+v.site+' <b>'+tileName(v.cell)+' · '+(look.includes(v.cell)?T('Read','读到'):T('Missed','遗漏'))+'</b></div><div class="mesh" aria-label="'+look.join(', ')+'">'+Array.from({length:32},(_,n)=>'<span class="'+(look.includes(n)?'taken':'')+'">'+(v.cell===n?'<i></i>':'')+'</span>').join('')+'</div></div>'
 }).join(''))
});

const sites=['CX','JC','JX'];
table('towerTable',[T('Weighted access','加权覆盖率'),...sites,T('Overall','总体')],['Uniform','DPP','Soft-NMS','JointCue'].map(m=>[m,...sites.map(s=>fixed(D.sites.find(r=>r.site===s&&r.method===m).pct,2)+'%'),fixed(D.tower.find(r=>r.method===m&&r.budget===2).pct,2)+'%']));
})();
