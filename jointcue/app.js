'use strict';
(() => {
const D=window.JC, $=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s));
const zh=document.documentElement.lang.startsWith('zh'), T=(a,b)=>zh?b:a;
const safeMotion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const html=(id,s)=>$(id).innerHTML=s, txt=(id,s)=>$(id).textContent=s;
const tileName=n=>T('Tile ','格 ')+n, fixed=(v,n=3)=>Number(v).toFixed(n);
const plus=n=>(n>0?'+':'')+n;
const icon=(id,playing)=>{const b=$(id);b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+(playing?'M5 4H10V20H5ZM14 4H19V20H14Z':'M6 3L21 12 6 21Z')+'"/></svg>';b.setAttribute('aria-label',(playing?T('Pause','暂停'):T('Play','播放'))+' · '+({play:T('bridge','桥梁'),roadPlay:T('road','道路'),mapPlay:T('selection','选区'),shaftPlay:T('wind tower','风电混塔'),flightPlay:T('tower read plan','混塔选区回放'),nearPlay:T('close-up','近壁片段')})[id])};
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
function grid(el,fn){
 el.innerHTML='';
 for(let i=0;i<32;i++){const b=document.createElement('button');b.setAttribute('aria-label',tileName(i));b.onclick=()=>fn(i);el.append(b)}
}
let layer=3,inspect=11;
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
const sites=['CX','JC','JX'];
table('towerTable',[T('Weighted access','加权覆盖率'),...sites,T('Overall','总体')],['Uniform','DPP','Soft-NMS','JointCue'].map(m=>[m,...sites.map(s=>fixed(D.sites.find(r=>r.site===s&&r.method===m).pct,2)+'%'),fixed(D.tower.find(r=>r.method===m&&r.budget===2).pct,2)+'%']));
const captions={
 flaking:[T('Surface damage','表面破损'),T('The damaged patch to the right of the joint is visible in ten accepted views. With two reads in frame 67, JointCue captures it in tile 5. Neither comparison method reaches it in any of the ten views.', '竖缝右侧的破损有 10 次认可的观察机会。第 67 帧里，JointCue 用两次读取中的一次选中了第 5 格。两种对照方法在这 10 次机会中均未读到破损。')],
 hairline:[T('Fine diagonal line','斜向疑似裂缝'),T('A faint line crosses tile 11 from top to bottom. Both competing plans put their two reads in the bottom row.','第 11 格里有一道从上到下的斜向细线。两种对照方法都把两次读取用在了画面最下排。')],
 chip:[T('Chipped surface','局部掉皮'),T('The edge of a small chip catches the light. All three methods sample the surrounding concrete, but only JointCue reads the chip itself.','这处浅色破损的上缘有明显响应。三种方法都读到了周围的墙面，只有 JointCue 读到破损所在的第 20 格。')],
 seam:[T('Line beside a joint','缝边疑似裂缝'),T('The horizontal hairline beside the joint has one accepted view. Both controls reach tile 25 and skip the neighbouring tile 26.','竖缝旁有一条横向细线，盲评记录仅有一次认可的观察机会。两种对照都读了第 25 格，漏掉了相邻的第 26 格。')],
 corrosion:[T('Girder corrosion','钢梁锈蚀'),T('Each method can read one tile. JointCue selects the far right of the lower flange, where the rust response covers the marked point.','这一帧只能读一格。JointCue 选了钢梁右下方的第 23 格，锈蚀响应覆盖了人工标注点。')],
 spall:[T('Concrete spall','混凝土剥落'),T('At the right edge of the frame, part of the concrete face has broken away. Both JointCue and Soft-NMS reach it. DPP reads five columns to the left.','右侧边缘的混凝土发生剥落。JointCue 和 Soft-NMS 都命中了这处缺陷，DPP 选到左侧相隔五列的位置。')],
 crack:[T('Bridge crack','桥面边缘裂缝'),T('All three plans read tile 14. JointCue uses its other read on tile 11, catching the thin crack just above the shadow line.','三种方法都选了第 14 格。JointCue 把另一次读取用在第 11 格，检出了阴影上方的细裂缝。')],
 streak:[T('Rust streak','竖向锈迹'),T('A narrow trace of rust runs down the steel web. All three plans sample this frame, but only JointCue reads the marked spot in the top row.','钢梁腹板上的锈迹向下延伸。三种方法都选了这一帧，只有 JointCue 读到了第一排的登记位置。')]
};
const more='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const playMark='<svg viewBox="0 0 22 22" aria-hidden="true"><path d="m6 3 13 8L6 19Z" fill="currentColor"/></svg>';
const closer=$('enlarge');
closer.onclick=e=>{if(e.target===closer)closer.close()};
closer.onclose=()=>html('zoom','');
function enlarge(s,title,kind){
 closer.className=kind;html('zoom',s);txt('zoomTitle',title);closer.showModal()
}
function gallery(host){
 const wall=host.dataset.section==='tower', frames=window.FILMS[host.dataset.section];
 const policy=['JointCue','DPP','Soft-NMS'];
 const pick=(sel)=>host.querySelector(sel);
 const initial=frames.findIndex(a=>a.id===location.hash.slice(1));
 if(initial>=0)requestAnimationFrame(()=>host.parentElement.scrollIntoView());
 host.innerHTML='<div class="thumbs">'+frames.map(a=>'<button data-id="'+a.id+'"><img src="field/'+a.id+'-tile.jpg" alt=""><span>'+captions[a.id][0]+'</span></button>').join('')+'</div><div class="mount"></div>';
 const thumbs=Array.from(host.querySelectorAll('.thumbs button'));
 function choose(i){
  const a=frames[i],title=captions[a.id][0],lead=captions[a.id][1],prefix='field/'+a.id;
  thumbs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  const frame=T('Frame ','第 ')+a.t+T('',' 帧'),tile=T('Tile ','第 ')+a.tile+T('',' 格');
  const fimg='<img class="base" width="'+a.w*8+'" height="'+a.h*4+'" src="'+prefix+'.jpg" alt="'+title+' · '+frame+'">';
  const tileImg='<img class="base" width="'+a.w+'" height="'+a.h+'" src="'+prefix+'-tile.jpg" alt="'+title+' · '+tile+'">';
  const overlay='<img class="det" src="'+prefix+'-mask.png" alt="'+T('Detector mask','检测器掩膜')+'">'+(a.point?'<i class="reg" style="left:'+100*a.point[0]/a.w+'%;top:'+100*a.point[1]/a.h+'%"></i>':'');
  function box(c,cellClass){return '<i class="'+cellClass+'" style="left:'+c%8*12.5+'%;top:'+Math.floor(c/8)*25+'%"></i>'}
  const region=box(a.tile,'target');
  const readName=wall?T('Tower '+a.site,'混塔 '+a.site):a.reader==='M'?'MobileNetV3-Small':'ResNet-18';
  const maskTitle=T('Detection','检测响应');
  const detailTitle=T('Original tile','原始图块');
  const info=frame+' · '+tile;
  const count=a.reads.JointCue.length;
  const extra=wall?'':T('The detector responds at the marked point in '+a.eligible+' of '+a.frames+' annotated frames.','人工逐点标注了 '+a.frames+' 帧，其中 '+a.eligible+' 帧在登记点上有检测响应。');
  const top='<div class="mast"><div><strong>'+title+'</strong><span>'+readName+' &nbsp;·&nbsp; '+a.budget+T('% budget','% 预算')+'</span></div><div class="mast-rt">'+info+'</div></div>';
  const viewport='<div class="three"><div class="movie"><div class="slab">'+T('Inspection video',wall?'近壁巡检视频':'桥梁巡检视频')+'<span>'+a.w*8+' × '+a.h*4+'</span></div><div class="still panorama">'+fimg+region+'<video muted playsinline preload="none" hidden src="'+prefix+'.mp4"></video><button class="watch"></button><button class="expand" aria-label="'+T('Enlarge frame','放大整帧')+'">'+more+'</button></div></div>'+
  '<div><div class="slab">'+detailTitle+'<span>'+a.w+' × '+a.h+'</span></div><button class="still native" aria-label="'+T('Enlarge original tile','放大原始图块')+'">'+tileImg+'<i class="expand">'+more+'</i></button></div>'+
  '<div><div class="slab">'+maskTitle+'<button class="switch" aria-pressed="true"></button></div><button class="still found" aria-label="'+T('Enlarge result','放大结果')+'">'+tileImg+overlay+'<i class="expand">'+more+'</i></button></div></div>';
  const tags='<div class="symbols"><span class="targetSym">'+T('Target tile','目标格')+'</span><span class="maskSym">'+T('Detected pixels','检测像素')+'</span>'+(wall?'':'<span class="pointSym">'+T('Registered point','人工标注点')+'</span>')+'</div>';
  const compare='<div class="plans">'+policy.map((m,j)=>{
   const covered=a.hits[m].length>0;
   const ids=a.reads[m];
   const label=T(covered?'Hit':'Missed',covered?'命中':'遗漏');
   const city=ids.map(c=>box(c,c===a.tile?'caught':'taken')).join('')+(ids.includes(a.tile)?'':box(a.tile,'missed'));
   return '<button data-n="'+j+'" class="'+(covered?'success':'fail')+'"><div class="chart">'+fimg+city+'</div><div class="legendtext"><span>'+m+'</span><em>'+label+'</em><small>'+T(ids.length===1?'Tile ':'Tiles ','格号 ')+ids.join(' · ')+'</small></div></button>'
  }).join('')+'</div>';
  const stage=pick('.mount');
  if(pick('video'))pick('video').pause();
  stage.innerHTML=top+viewport+'<div class="storybar"><div>'+T('Same frame · ','同一帧，各读 ')+count+T(count===1?' read each':' reads each',' 格')+'</div>'+tags+'</div>'+compare+
  '<div class="findings" aria-live="polite">'+lead+' <span>'+extra+'</span>'+(a.id==='crack'?'<a href="#method">'+T('Why tile 11? ↓','为什么选第 11 格？↓')+'</a>':'')+'</div>';
  const film=pick('video'),screen=pick('.panorama'),play=pick('.watch'),sw=pick('.switch');
  function reset(){
   film.pause();film.hidden=true;screen.classList.remove('showFilm');
   play.innerHTML=playMark+T('Play 3 s','播放 3 秒')
  }
  reset();
  play.onclick=()=>{
   if(!film.hidden){reset();return}
   for(const other of all('.mount video'))if(other!==film&&!other.hidden)other.parentElement.querySelector('.watch').click();
   film.currentTime=0;film.muted=true;film.hidden=false;screen.classList.add('showFilm');
   play.textContent=T('Back to frame','返回检出帧');
   film.play().catch(()=>{reset();play.textContent=T('Retry video','重新播放')})
  };
  film.onended=reset;
  pick('button.expand').onclick=()=>enlarge(fimg+region,title+' · '+info,'wide');
  pick('.native').onclick=()=>enlarge(tileImg,title+' · '+detailTitle+' · '+info,'tileview');
  pick('.found').onclick=()=>enlarge(tileImg+(pick('.found').classList.contains('noMask')?'':overlay),title+' · '+info,'tileview');
  function setMask(on){
   sw.setAttribute('aria-pressed',on);sw.textContent=on?T('Hide mask','隐藏掩膜'):T('Show mask','显示掩膜');
   pick('.found').classList.toggle('noMask',!on)
  }
  sw.onclick=()=>setMask(sw.getAttribute('aria-pressed')!=='true');setMask(true);
  stage.querySelectorAll('.plans button').forEach((b,j)=>b.onclick=()=>enlarge(b.querySelector('.chart').innerHTML,policy[j]+' · '+info+' · '+T('Selected tiles ','选中格号 ')+a.reads[policy[j]].join(', '),'wide'));
 }
 thumbs.forEach((b,j)=>b.onclick=()=>{
   choose(j);
   try{history.replaceState(null,'','#'+frames[j].id)}catch{}
   navPosition()
 });
 choose(Math.max(0,initial));
}
function jumpToCase(){
 const thumb=all('.thumbs button').find(b=>b.dataset.id===location.hash.slice(1));
 if(thumb){
  if(thumb.getAttribute('aria-pressed')!=='true')thumb.click();
  thumb.closest('section').scrollIntoView()
 }
}
function menuOpen(open){$('links').classList.toggle('opened',open);$('navbtn').setAttribute('aria-expanded',open)}
$('navbtn').onclick=()=>menuOpen(!$('links').classList.contains('opened'));
all('#links a, .identity').forEach(a=>a.onclick=()=>menuOpen(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape')menuOpen(false)});
const links=all('#links a');
all('.plates').forEach(gallery);
addEventListener('hashchange',jumpToCase);
function navPosition(){
 const current=links.filter(a=>$(a.hash.slice(1)).getBoundingClientRect().top<=145).pop();
 links.forEach(a=>a.classList.toggle('active',a===current));
 const plate=current&&$(current.hash.slice(1)).querySelector('.thumbs button[aria-pressed=true]');
 $('lang').href=T('zh.html','index.html')+(plate?'#'+plate.dataset.id:current?.hash||'')
}
addEventListener('scroll',navPosition,{passive:true});navPosition();
})();
