'use strict';
// The data consist of signed, centimetre-quantised (x,y,z,inset) measurements.
(() => {
 const $=k=>document.getElementById(k),cn=document.documentElement.lang.startsWith('zh');
 const canvas=$('cloud'),side=$('shaftProfile'),h=$('height'),scene=$('scene');
 const ctx=canvas.getContext('2d',{alpha:false}),profile=side.getContext('2d',{alpha:false});
 const labels=cn?['剖开','轴向','展开']:['Cutaway','Axial','Unfolded'];
 let mode=0,angle=.67,tilt=.42,view=null,points=null,count=0,spin=false,ticket=0,paintNext=0,drag=null,prev=0;
 const lo=2.5,hi=104,span=11;
 function size(c){
  const d=Math.min(devicePixelRatio||1,1.6),w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d);
  if(w&&h&&(c.width!==w||c.height!==h)){c.width=w;c.height=h;return true}
  return false
 }
 function heightIdx(z){
  let a=0,b=count;
  while(a<b){const m=(a+b)>>>1;if(points[4*m+2]<z*100)a=m+1;else b=m}
  return a
 }
 function drawSide(){
  const w=side.width,h=side.height,s=h/(hi-lo);
  profile.fillStyle='#0b211e';profile.fillRect(0,0,w,h);
  profile.fillStyle='#5ddccb26';profile.lineWidth=1;
  for(let i=0;i<points.length;i+=12){
   const x=points[i]*.01,z=points[i+2]*.01;
   profile.fillRect(w/2+x*s,(hi-z)*s,1.08,1.05)
  }
  profile.strokeStyle='#92c0b648';profile.beginPath();
  for(let z=10;z<=100;z+=10){let y=(hi-z)*s;profile.moveTo(1,y);profile.lineTo(w*.1,y);profile.moveTo(w*.9,y);profile.lineTo(w-1,y)}
  profile.stroke()
 }
 function sync(){
  const mid=Number(h.value),pos=(mid-8)/90.5;
  $('hBand').style.top=(hi-mid-span/2)*100/(hi-lo)+'%';
  $('hBand').style.height=span*100/(hi-lo)+'%';
  $('hNow').textContent=mid.toFixed(1)+' m';h.style.setProperty('--pos',100*pos+'%');
  $('scanWindow').textContent=(mid-span/2).toFixed(1)+' – '+(mid+span/2).toFixed(1)+' m';
  if(!points)return;
  const start=heightIdx(mid-span/2),end=heightIdx(mid+span/2+.001);
  $('scanCount').textContent=(end-start).toLocaleString('en-US')+(cn?' 个区段采样点':' points in band');
  let radius=0;
  for(let i=start*4;i<end*4;i+=20)radius=Math.max(radius,Math.hypot(points[i],points[i+1]));
  view={start,end,radius:Math.max(2,radius/100),mid};
  requestDraw()
 }
 function requestDraw(){if(!paintNext&&view)paintNext=requestAnimationFrame(()=>{paintNext=0;draw()})}
 let pixels,falloff;
 function draw(){
  if(!view)return;
  const {start,end,radius,mid}=view;
  const w=canvas.width,hh=canvas.height;
  if(!pixels||pixels.width!==w||pixels.height!==hh){
   pixels=ctx.createImageData(w,hh);falloff=new Uint8ClampedArray(pixels.data.length);
   for(let y=0;y<hh;y++)for(let x=0;x<w;x++){
    const a=(y*w+x)*4,glow=Math.max(0,1-1.6*((x/w-.5)**2+(y/hh-.5)**2));
    falloff[a]=7+glow*3;falloff[a+1]=22+glow*15;falloff[a+2]=22+glow*17;falloff[a+3]=255
   }
  }
  const px=pixels.data;px.set(falloff);
  const co=Math.cos(angle),si=Math.sin(angle),ca=Math.cos(tilt),sa=Math.sin(tilt);
  const scale=Math.min(w*.81/(radius*2),hh*.90/(ca*span+2*radius*sa));
  const zoom=.42*Math.min(w,hh)/radius;
  const lower=mid-span/2,upper=mid+span/2;
  const brush=w>1200?1.2:w<520?.62:1;
  for(let i=start*4;i<end*4;i+=4){
   const x=points[i]*.01,y=points[i+1]*.01,z=points[i+2]*.01-mid,inner=points[i+3];
   const u=co*x+si*y,v=co*y-si*x,face=v/radius;
   let sx,sy,opacity;
   if(mode===0){
    if(v>0&&Math.abs(u)<v*1.7)continue;
    const depth=sa*z+ca*v;
    const k=scale*22/(22-depth);
    sx=w*.5+u*k;sy=hh*.51+(sa*v-ca*z)*k;
    opacity=.39+.44*(1+face)+.10*z/5.5
   }else if(mode===1){
    const k=zoom*15/(15-z);
    sx=w*.5+u*k;sy=hh*.5-v*k;
    opacity=.22+.25*(z+span/2)/span
   }else{
    sx=w*(.05+.9*(.5+Math.atan2(u,-v)/(2*Math.PI)));
    sy=hh*(.5-.71*z/span);
    opacity=.66
   }
   const ix=Math.floor(sx),iy=Math.floor(sy);
   if(ix<1||iy<1||ix>=w-2||iy>=hh-2)continue;
   const a=(iy*w+ix)*4;
   const gold=Math.min(1,Math.max(0,(inner-7)/19));
   const light=(.68+.32*(.5+u/(radius*2)))*opacity*brush*(1+.6*gold);
   const red=(44+198*gold)*light,green=(177-24*gold)*light,blue=(180-132*gold)*light;
   const rx=sx-ix,ry=sy-iy;
   for(let j=0;j<4;j++){
    const q=a+4*((j&1)+(j>1?w:0));
    const k=.13+(j&1?rx:1-rx)*(j>1?ry:1-ry);
    px[q]+=red*k;px[q+1]+=green*k;px[q+2]+=blue*k
   }
  }
  ctx.putImageData(pixels,0,0);
  const d=canvas.width/canvas.clientWidth;
  if(canvas.clientWidth>440&&mode!==1){
   ctx.save();ctx.font=(11*d)+'px Plex,monospace';ctx.fillStyle='#b5c9c6';
   ctx.strokeStyle='#b5c9c659';ctx.lineWidth=d*.9;ctx.setLineDash([4*d,5*d]);
   const y=mode?hh*.855:hh*.51+scale*ca*4.75;
   ctx.beginPath();ctx.moveTo(w*.06,y);ctx.lineTo(w*.15,y);ctx.stroke();
   ctx.fillText(mode?'−180°':lower.toFixed(1)+' m',w*.06,y-8*d);
   ctx.beginPath();ctx.moveTo(w*.85,hh-y);ctx.lineTo(w*.94,hh-y);ctx.stroke();
   ctx.fillText(mode?'+180°':upper.toFixed(1)+' m',w*.86,hh-y+18*d);
   ctx.restore()
  }
 }
 function turn(t){
  if(!spin)return;
  if(t-prev>48){angle+=Math.min(t-prev,80)*.00025;prev=t;requestDraw()}
  ticket=requestAnimationFrame(turn)
 }
 function animate(flag){
  spin=flag;cancelAnimationFrame(ticket);
  $('spin').setAttribute('aria-pressed',spin);$('spin').textContent=spin?'Ⅱ':'↻';
  $('spin').setAttribute('aria-label',spin?(cn?'暂停旋转':'Pause rotation'):(cn?'自动旋转':'Rotate automatically'));
  if(spin){prev=performance.now();ticket=requestAnimationFrame(turn)}
 }
 function setMode(i){
  mode=i;[...$('viewMode').children].forEach((b,n)=>b.setAttribute('aria-pressed',i===n));requestDraw()
 }
 labels.forEach((l,i)=>{const b=document.createElement('button');b.textContent=l;b.onclick=()=>setMode(i);$('viewMode').append(b)});
 h.oninput=sync;setMode(0);sync();
 $('spin').onclick=()=>animate(!spin);
 $('zero').onclick=()=>{angle=.67;tilt=.42;animate(false);h.value=11;sync();setMode(0)};
 canvas.onpointerdown=e=>{animate(false);canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:angle,t:tilt}};
 canvas.onpointermove=e=>{if(!drag)return;angle=drag.a+(e.clientX-drag.x)/canvas.clientWidth*5;tilt=Math.min(1.35,Math.max(.05,drag.t+(e.clientY-drag.y)*.006));requestDraw()};
 canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=()=>{drag=null};
 canvas.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();animate(false);angle+=e.key==='ArrowLeft'?-.15:e.key==='ArrowRight'?.15:0;
  tilt=Math.min(1.35,Math.max(.05,tilt+(e.key==='ArrowUp'?-.1:e.key==='ArrowDown'?.1:0)));requestDraw()
 };
 function changeBand(e){const b=side.getBoundingClientRect();h.value=hi-(hi-lo)*(e.clientY-b.top)/b.height;sync()}
 side.onpointerdown=e=>{side.setPointerCapture(e.pointerId);changeBand(e)};
 side.onpointermove=e=>{if(side.hasPointerCapture(e.pointerId))changeBand(e)};
 new ResizeObserver(()=>{size(canvas);size(side);if(points){drawSide();requestDraw()}}).observe(scene);
 new IntersectionObserver(es=>{if(!es[0].isIntersecting)animate(false)}).observe(canvas);
 function load(){
  const script=document.createElement('script');script.src='tower/scan.js';
  script.onload=()=>{
   const s=atob(window.JCScan);delete window.JCScan;const raw=new Uint8Array(s.length);
   for(let i=0;i<s.length;i++)raw[i]=s.charCodeAt(i);
   points=new Int16Array(raw.buffer);count=points.length/4;
   size(side);size(canvas);drawSide();sync();$('cloudWait').hidden=true
  };
  script.onerror=()=>{$('cloudWait').textContent=cn?'重新载入点云 ↻':'Reload scan ↻';$('cloudWait').onclick=load};
  document.head.append(script)
 }
 const reveal=new IntersectionObserver(es=>{if(es[0].isIntersecting){reveal.disconnect();load()}},{rootMargin:'950px'});
 reveal.observe(scene)
})();
