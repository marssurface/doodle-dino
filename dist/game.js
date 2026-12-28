const $=s=>document.querySelector(s),cv=$('#game'),ctx=cv.getContext('2d'),main=$('main'),video=$('video'),paper=$('#paper'),popup=$('dialog')
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),mix=(a,b,t)=>a+(b-a)*t,PI=Math.PI,TAU=2*PI
let W,H,S,L,R,home,goal,kind='meadow',route=null,tracks=[],active=null,tool='pen',state='idle',started=0,eaten=0,particles=[],now=0,muted=false,ac,stream,session=0,lastCheck=-1,found=null,missing=0,yes=0,no=0,physical=false
let trailOrigin=null
let firstBank=null
let hintUntil=0,notice='',sheetBox=null
const original=document.createElement('canvas')
const pointer=e=>({x:e.clientX/W,y:e.clientY/H})
function tone(f,d=.09,end=f,vol=.07){
 if(muted||!ac||ac.state!='running')return
 let osc=ac.createOscillator(),amp=ac.createGain(),t=ac.currentTime
 osc.frequency.value=f;osc.frequency.exponentialRampToValueAtTime(end,t+d)
 amp.gain.value=vol;amp.gain.exponentialRampToValueAtTime(.0001,t+d)
 osc.connect(amp);amp.connect(ac.destination);osc.start();osc.stop(t+d)
}
document.addEventListener('pointerdown',()=>{try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch{}},{passive:true})
$('#audio').onclick=()=>{muted=!muted;$('#audio use').setAttribute('href',muted?'#mute':'#sound');$('#audio').setAttribute('aria-label',muted?'开启音效':'关闭音效');tone(380,.12,680)}
function layout(){
 W=main.clientWidth;H=main.clientHeight
 let dpr=Math.min(devicePixelRatio||1,2)
 cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)
 S=Math.min(W/660,H/455,1.78)
 let k=W<=650?1.35:1
 L=.5-.115*k;R=.5+.115*k
 home={x:W<=650?.17:.24,y:.557};goal={x:W<=650?.845:.765,y:.557}
 if(level===1){home.y=goal.y=.665;S*=.88}
 if(level===2){home={x:.5,y:.755};goal={x:.5,y:.73};S*=.84}
 if(kind!='meadow'){found=null;reboot();if(kind==='photo')detect(true)}
}
function pickTool(name){
 $('#floatTool').setAttribute('aria-pressed',name==='air')
 if(name==='rub')firstBank=null
 tool=name;$('#rub').setAttribute('aria-pressed',name==='rub');$('#pen').setAttribute('aria-pressed',name==='pen')
 cv.style.cursor=name==='rub'?'cell':'crosshair';hintUntil=0
}
function reboot(){
 firstBank=null;figure=null;state='idle';route=null;tracks=[];active=null;particles=[];physical=false;yes=no=0;hintUntil=0
 $('#win').hidden=true;$('#prompt').classList.remove('drawing');pickTool('pen')
}
function hint(s,d=2000){notice=s;hintUntil=performance.now()+d}
function setMessage(){
 let s=kind==='meadow'?'画一座桥，帮小恐龙吃到苹果':found?.tip||(kind==='live'?'用黑笔或棕笔画桥，画好后移开手':'画座桥，或点点两边的黄点')
 if(level)s=found?.tip||(kind==='live'?scenes[level].tip:scenes[level].prompt)
 if(tool==='rub')s='擦一下笔迹，就能重新画'
 if(firstBank)s='再点另一边的黄点'
 if(state==='walking')s=scenes[level].action
 if(now<hintUntil)s=notice
 if($('#msg').textContent!==s)$('#msg').textContent=s
 $('#prompt').hidden=state==='done'
}
function path(d,fill,stroke,width=2){
 let p=new Path2D(d)
 if(fill){ctx.fillStyle=fill;ctx.fill(p)}
 if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke(p)}
}
function oval(x,y,rx,ry,fill,stroke=null,w=2,angle=0){
 ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,TAU);ctx.fillStyle=fill;ctx.fill()
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}
}
function grad(y1,y2,...colors){
 let g=ctx.createLinearGradient(0,y1,0,y2)
 colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g
}
function star(x,y,r,color){
 ctx.save();ctx.translate(x,y);ctx.scale(r,r)
 path('M0 -1 Q.13 -.12 .85 0 Q.12 .11 0 1 Q-.11 .13 -.85 0 Q-.12 -.12 0 -1',color)
 ctx.restore()
}
function dino(x,y,step,walking,happy,mood='',flying=false){
 const t=now*.003,hop=(walking?Math.abs(Math.sin(step))*8:happy?Math.abs(Math.sin(t*2))*16:0)
 ctx.save();ctx.translate(x,y);ctx.scale(S,S)
 if(!flying){oval(-3,2,62-hop,10,'#4a562944');oval(-4,1,42-hop,6,'#37532c34')}
 ctx.translate(0,-hop);ctx.rotate(walking?Math.sin(step)*.045:0)
 const dark='#345831',gold='#b26325',leaf=grad(-120,-8,'#d5f85b','#91d837','#65ae33')
 function foot(x,y,c){
  ctx.save();ctx.translate(x,y)
  path('M-14 -30 Q-17 -15 -14 -5 Q-12 2 10 0 Q24 0 16 -9 L10 -15 L13 -30Z',c,dark,3.2)
  oval(11,-5,4,3.4,'#ffedb1');oval(4,-5,3,3,'#ffedb1');ctx.restore()
 }
 const stride=walking?Math.cos(step)*13:0
 foot(16-stride,walking?Math.min(0,Math.sin(step)*12):0,'#73b532')
 ctx.scale(1,1+.016*Math.sin(t))
 oval(39,-46,20,9,'#73b532',dark,3,-.46)
 const spines=[[-59,-47,-.65,10],[-39,-65,-.78,13],[-25,-88,-1.1,16],[-22,-115,-.8,15],[0,-132,-.3,14],[26,-134,.2,12]]
 for(let [px,py,a,r] of spines){
  ctx.save();ctx.translate(px,py);ctx.rotate(a);ctx.scale(r/15,r/15)
  path('M-15 5 Q-6 -24 2 -19 Q10 -16 16 5Z','#ff9a31',gold,3);ctx.restore()
 }
 path('M-5 -91 C-47 -83 -32 -34 -87 -56 Q-98 -60 -89 -44 C-65 1 11 4 32 -25 Q54 -53 29 -91Z',leaf,dark,3.6)
 path('M16 -72Q0 -38 11 -17Q48 -18 37 -68Z','#ffe991')
 oval(-27,-51,7,8,'#5caa34');oval(-43,-41,5,5,'#5caa34');oval(-23,-34,4,4,'#5caa34')
 foot(-17+stride,walking?Math.min(0,-Math.sin(step)*12):0,'#95d83c')
 ctx.save();ctx.translate(5,-51);ctx.rotate(walking?-stride/22:Math.sin(t)*.13)
 path('M-4 -6 Q-6 10 11 11 Q26 12 22 2 Q21 -2 9 -3','#a0e23d',dark,3);ctx.restore()
 ctx.save();ctx.translate(0,-84);ctx.rotate(happy?-.12:.038*Math.sin(t*.7))
 path('M-19 6 C-45 -55 17 -67 46 -43 Q58 -34 61 -23 C91 -19 84 14 61 19 Q9 36 -19 6Z',grad(-57,27,'#daf866','#a5e63f','#82c831'),dark,3.8)
 path('M9 9 Q44 16 77 1Q74 20 44 22Q19 24 9 9','#fef0a1')
 oval(-8,-29,6,4,'#81c535');oval(-14,-20,4,3,'#81c535')
 oval(5,0,10,6,'#ffad71')
 if(mood==='sleep')path('M8 -18 Q17 -8 28 -18',null,'#2a3929',4)
 else if(mood==='pout')path('M7 -23L25 -15M12 -12H24',null,'#4e3225',4)
 else if(happy||now%3670<133)path('M8 -16 Q17 -29 28 -16',null,'#2a3929',4)
 else{
  oval(19,-21,14,18,'#fffef4',dark,2.7);oval(23,-20,9.8,13,'#253427')
  oval(26,-26,4.1,4.1,'white');oval(20,-15,2,2,'#ffffec')
 }
 oval(63,-10,2.7,3.8,dark)
 if(mood==='sleep'||mood==='pout')path('M34 9Q44 4 51 9',null,'#543620',3)
 else if(mood==='wow')oval(45,9,7,7,'#713629','#492b19',2.5)
 else if(mood==='rain')path('M31 10 Q43 0 58 9',null,'#543620',3.4)
 else if(mood==='wait')path('M30 6 Q44 15 58 5',null,'#543620',3.2)
 else{
 path('M28 5 Q46 11 62 4 Q46 31 28 5','#702d25','#402d1c',2.7)
 path('M37 11 Q44 6 53 11 Q45 19 37 11','#ff9184')
 }
 path('M-9 -40 Q1 -47 12 -47',null,'#f0ff9866',5)
 ctx.restore();ctx.restore()
}
function apple(x,y,z){
 ctx.save();ctx.translate(x,y);ctx.scale(S*z,S*z)
 oval(0,2,38,8,'#644c253c');ctx.translate(0,-5-3*Math.sin(now*.004))
 path('M0 -52Q-3 -74 8 -81',null,'#794222',6)
 path('M3 -69Q13 -90 36 -80Q23 -62 3 -69','#6db733','#376533',3)
 path('M0 -56C-42 -78 -46 -16 -18 -2Q-10 2 0 -2C36 9 52 -70 9 -60Z',grad(-60,0,'#ff8361','#ff4232','#de2923'),'#922d1d',3)
 oval(-17,-43,5.5,10,'#ffe5c9',null,0,.55)
 for(let i=0;i<3;i++)star(i===0?-49:43+i*5,-35-i*24,7+3*Math.sin(now*.005+i*2),'#fffefa')
 ctx.restore()
}
function nature(){
 for(let i=0;i<19;i++){
  let y=(i*.193+now*.000035)%1
  let x=.47+.056*Math.sin(y*13+1)+.044*Math.sin(i*45)
  if(W<651)x=.5+(x-.5)*1.35
  star(x*W,y*H,(3+3*Math.sin(i+now*.003))*S,'#fffde6c4')
 }
 for(let i=0;i<2;i++){
  ctx.save();ctx.translate(W*(i?.77:.13)+Math.sin(now*.0013+i)*21,H*(i?.28:.68)+Math.cos(now*.002+i)*12)
  ctx.rotate(i?-.35:.47);ctx.scale(S*(.7+.3*Math.sin(now*.011)),S)
  for(let k of [-1,1]){oval(7*k,-4,7,10,i?'#ffa447':'#fff6cc','#885027',1.4,k*.5);oval(5*k,5,5,6,i?'#ffd05b':'#ffbf73','#885027',1.4)}
  oval(0,0,1.7,7,'#4e4a2c');ctx.restore()
 }
}
function guide(){
 let x=L*W,y=(home.y+goal.y)/2*H,r=R*W
 ctx.save();ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+r)/2,y-23*S,r,y)
 ctx.setLineDash([8*S+2,7*S+2]);ctx.lineDashOffset=-now*.018;ctx.strokeStyle='#26634670';ctx.lineWidth=7;ctx.stroke()
 ctx.lineWidth=3.5;ctx.strokeStyle='#fffdf1';ctx.stroke();ctx.setLineDash([])
 for(let p of [x,r]){
  let size=clamp(10*S,8,15)
  if(firstBank&&Math.abs(firstBank.x*W-p)<1){oval(p,y,1.86*size,1.86*size,'#4baf62');star(p,y-26*S,10*S,'#ffda58')}
  oval(p,y,size*(1.55+.25*Math.sin(now*.005)),size*(1.55+.25*Math.sin(now*.005)),'#fff9d075')
  oval(p,y,size,size,'#ffbc33','white',3)
 }
 ctx.restore()
}
function ink(line){
 if(!line.length)return
 ctx.beginPath();ctx.moveTo(line[0].x*W,line[0].y*H)
 for(let p of line)ctx.lineTo(p.x*W,p.y*H)
 ctx.strokeStyle='#844624';ctx.lineWidth=Math.max(8,13*S);ctx.stroke()
 ctx.lineWidth=Math.max(4,7*S);ctx.strokeStyle='#f0ad54';ctx.stroke()
}
function at(u){
 const pos=clamp(u,0,1)*(route.length-1),i=Math.min(route.length-2,Math.floor(pos)),f=pos-i
 return {x:mix(route[i].x,route[i+1].x,f)*W,y:mix(route[i].y,route[i+1].y,f)*H}
}
function bridge(progress){
 const n=clamp(Math.round((at(1).x-at(0).x)/(19*S)),6,32),count=Math.ceil(n*progress)
 for(let k=0;k<count;k++){
  let a=at(k/n),b=at((k+1)/n),ww=b.x-a.x,dy=b.y-a.y
  ctx.save();ctx.translate((a.x+b.x)/2,(a.y+b.y)/2)
  ctx.transform(1,dy/ww,0,1,0,0);ctx.scale(1,S)
  let h=(physical?29:27)+Math.sin(k*17)*2
  ctx.beginPath();ctx.roundRect(-ww/2, -h+8,ww+1,h*2+5,3);ctx.fillStyle='#47392368';ctx.fill()
  for(let off of [6,0]){
   ctx.beginPath();ctx.roundRect(-ww/2,-h+off,ww,h*2,3);ctx.fillStyle=off?'#8b4826':grad(-h,h,'#ffdf93',k%2?'#db8d46':'#eca55f','#c87738');ctx.fill()
   ctx.lineWidth=1.7;ctx.strokeStyle='#7c421f';ctx.stroke()
  }
  oval(0,18,2.3,2.3,'#674630');oval(0,-18,2.3,2.3,'#674630')
  ctx.restore()
 }
}
function celebrate(){
 for(let i=0;i<58;i++)particles.push({x:goal.x*W,y:goal.y*H-25*S,vx:(Math.random()-.65)*.52*S,vy:-(.13+.43*Math.random())*S,color:['#f87241','#ffce29','#fffbe8','#71cf58','#ef7092'][i%5]})
 tone(290,.25,920)
}
function animate(t){
 now=t;ctx.clearRect(0,0,W,H);ctx.lineCap='round';ctx.lineJoin='round'
 if(exploring){drawWorld(t);requestAnimationFrame(animate);return}
 if(kind==='live'&&t-lastCheck>170&&video.readyState>=2){lastCheck=t;detect(false)}
 if(kind==='live'&&found?.search){
  dino((home.x+.025*Math.sin(t*.004))*W,home.y*H,t*.008,true,false,'wow')
  star(home.x*W+70*S,home.y*H-160*S,14*S,'#ffe469')
 }
 if(kind==='meadow'&&level!==2)nature()
 if(level===2&&(kind==='meadow'||found&&!found.tip))weather(t-started)
 if(kind==='meadow'||(found&&!found.tip)){
  let age=t-started,x=home.x*W,y=home.y*H,z=1,walk=false
  if(level)drawScene(age)
  else{
  if(!route){guide();tracks.forEach(ink);if(active)ink(active)}
  else{
   bridge(clamp(age/360,0,1))
   let u=clamp((age-380)/2650,0,1),a=at(0),b=at(1),end=goal.x*W-52*S
   walk=u>0&&u<1
   if(u<.22){x=mix(x,a.x,u/.22);y=mix(y,a.y,u/.22)}
   else if(u<.77){let p=at((u-.22)/.55);x=p.x;y=p.y}
   else{x=mix(b.x,end,(u-.77)/.23);y=mix(b.y,goal.y*H,(u-.77)/.23)}
   if(u===1&&state==='walking')complete()
   if(state==='done')z=clamp(1-(t-eaten)/220,0,1)
  }
  if(z>0){
   // Lift the apple into the mouth only for the last bite.
   const bite=route?clamp((age-2780)/250,0,1):0
   apple(goal.x*W,goal.y*H-38*S*(kind==='meadow'?bite:1),z)
  }
  dino(x,y,t*.017,walk,state==='done')
  }
  if(state==='done'){
   let dt=t-eaten
   if(dt<2100)for(let p of particles)star(p.x+p.vx*dt,p.y+p.vy*dt+.00039*S*dt*dt,7*S,p.color)
  }
 }
 setMessage();requestAnimationFrame(animate)
}
// Join strokes that touch and interpolate the height of the deck across the river.
function evaluate(){
 if(level)return tryShape()
 let paths=tracks.slice(),joined=true
 while(joined){
  joined=false
  outer:for(let i=0;i<paths.length;i++)for(let j=i+1;j<paths.length;j++)
   if(paths[i].some(p=>paths[j].some(q=>Math.hypot((p.x-q.x)*W,(p.y-q.y)*H)<Math.max(15,18*S)))){
    paths[i]=paths[i].concat(paths.splice(j,1)[0]);joined=true;break outer
   }
 }
 for(let pts of paths){
  let list=pts.slice().sort((a,b)=>a.x-b.x),eps=Math.max(.016,11/W)
  if(list[0].x>L+eps||list.at(-1).x<R-eps)continue
  let top=kind==='photo'?Math.max(.17,sheetBox.top):.19,bottom=kind==='photo'?Math.min(.84,sheetBox.bottom):.81
  if(list.some(p=>p.x>=L&&p.x<=R&&(p.y<top||p.y>bottom)))continue
  build(L,R,list);return
 }
 hint('再画长一点，把两个黄点连起来')
}
function build(l,r,list,isInk=false){
 route=Array.from({length:41},(_,i)=>{
  let u=i/40,x=mix(l,r,u),p=list.reduce((a,b)=>Math.abs(a.x-x)<Math.abs(b.x-x)?a:b)
  return {x,y:isInk?p.y:clamp(p.y,.17,.84)-.008*Math.sin(u*PI)}
 })
 for(let j=0;j<9;j++)route=route.map((p,i,all)=>({x:p.x,y:(p.y*2+(all[i-1]||p).y+(all[i+1]||p).y)/4}))
 firstBank=null;physical=isInk;started=performance.now();state='walking';tracks=[];hintUntil=0;tone(170,.18,470)
}
function erase(p){
 let near=q=>Math.hypot((p.x-q.x)*W,(p.y-q.y)*H)<Math.max(24,36*S)
 if(route?.some(near)||figure&&Math.abs(p.x-figure.x)<figure.w*.65+.04&&Math.abs(p.y-figure.y)<figure.h*.65+.04){
  if(physical&&kind==='live'){hint('请擦掉纸上的笔迹，或重新拍照');return}
  reboot();pickTool('rub');tone(280,.17,90)
 }
 tracks=tracks.filter(line=>!line.some(near))
}
function rubHere(p){if(exploring){if(world.erase(p,viewport(),performance.now()))tone(300,.1,100)}else erase(p)}
cv.onpointerdown=e=>{
 if(!e.isPrimary||popup.open||(kind!='meadow'&&(!found||found.tip)))return
 cv.setPointerCapture(e.pointerId);let p=pointer(e)
 if(tool==='rub')rubHere(p)
 else if(!route){
  active=[p];hintUntil=0
  trailOrigin=null
  if(exploring&&!spell){
   world.beginGrab(p,viewport(),performance.now(),tool==='air')
   if(tool==='pen'&&world.grab?.wait){
    world.grab.drawingRoute=true
    trailOrigin=world.grab.o
   }
  }
 }
}
cv.onpointermove=e=>{
 if(!cv.hasPointerCapture(e.pointerId)||!e.isPrimary)return
 let p=pointer(e)
 if(tool==='rub'){rubHere(p);return}
 if(!active)return
 if(exploring&&world.moveGrab(p,viewport(),performance.now()))return
 let q=active.at(-1),len=Math.hypot((q.x-p.x)*W,(q.y-p.y)*H)
 if(len<2)return
 let n=Math.ceil(len/4)
 for(let i=1;i<=n;i++)active.push({x:mix(q.x,p.x,i/n),y:mix(q.y,p.y,i/n)})
 if(active.length>1600)active=active.filter((_,i)=>i%2===0)
}
function storyStroke(points){
 if(!level){
  const pos=points[0],y=(home.y+goal.y)/2
  const tiny=points.every(p=>Math.hypot((pos.x-p.x)*W,(pos.y-p.y)*H)<13)
  if(tiny){
   const bank=Math.abs(pos.x-L)<Math.abs(pos.x-R)?L:R
   if(Math.hypot((pos.x-bank)*W,(pos.y-y)*H)<Math.max(29,36*S)){
    if(firstBank&&firstBank.x!==bank){
     build(L,R,Array.from({length:41},(_,i)=>({x:mix(L,R,i/40),y:y-.017*Math.sin(i*PI/40)})))
    }else{firstBank={x:bank,y};tone(460,.12,770)}
   }else hint('试着点一下河边的黄点')
   return
  }
 }
 if(points.length>1){firstBank=null;tracks.push(points);tracks=tracks.slice(-10);evaluate()}
}
cv.onpointerup=e=>{
 if(!active||!e.isPrimary)return
 cv.onpointermove(e)
 const points=active;active=null
 if(exploring){
  const p=pointer(e),v=viewport(),t=performance.now(),wasRider=!!world.grab?.o
  if(world.endGrab(p,v,t)){
   tone(380,.13,670);saveMeadow()
  }else if(tool==='air'&&!wasRider&&!spell){
   world.cast('balloon',Sketch.describe(points,v),v,t,points)
   tone(210,.18,830);saveMeadow()
  }else brushEnd(points,trailOrigin)
  trailOrigin=null
 }
 else storyStroke(points)
}
cv.onpointercancel=e=>{
 if(!e.isPrimary)return
 active=null
 trailOrigin=null
 if(exploring)world.endGrab(pointer(e),viewport(),performance.now(),true)
}
cv.onlostpointercapture=e=>{if(e.isPrimary&&active)cv.onpointercancel(e)}
$('#floatTool').onclick=()=>{
 spell=''
 pickTool(tool==='air'?'pen':'air')
 if(tool==='air')world.say('点空白处放气球，拖到恐龙身上',performance.now(),3200)
}
$('#pen').onclick=()=>{spell='';pickTool('pen')}
$('#rub').onclick=()=>{spell='';pickTool('rub')}
tabs.forEach((button,i)=>button.onclick=()=>setPaper(i))
$('#next').onclick=()=>choose((level+1)%3)
function reset(){
 if(exploring){panel('fresh');return}
 reboot()
 if(kind==='photo')detect(true)
}
$('#resetBtn').onclick=$('#again').onclick=reset
function show(camera){
 hidePanels()
 $('#magicHelp').hidden=!exploring;$('#storyHelp').hidden=exploring
 if(camera)setPaper(exploring?0:level)
 $('#how').hidden=camera;$('#setup').hidden=!camera;$('#error').textContent=''
 if(!popup.open)popup.showModal()
 popup.scrollTop=0
}
$('#playNow').onclick=()=>popup.close()
$('#free').onclick=()=>explore()
$('#screenStory').onclick=()=>{popup.close();choose(paperLevel)}
$('#ideas').onclick=()=>show(kind!=='meadow')
$('#closeBtn').onclick=$('#ok').onclick=()=>popup.close()
popup.onclose=()=>{session++}
function stop(){if(stream)stream.getTracks().forEach(tr=>tr.stop());stream=null;video.srcObject=null}
function switchMode(m,example=false){
 paper.classList.toggle('exampleSheet',example)
 if(m!=='live')stop()
 kind=m;main.className=m;found=null;missing=0
 $('#mode span').textContent=kind==='meadow'?'纸上玩':'回到草地'
 $('#mode use').setAttribute('href',kind==='meadow'?'#cam':'#foot')
 reboot();layout()
}
$('#mode').onclick=()=>{if(kind==='meadow')show(true);else switchMode('meadow')}
$('#start').onclick=async()=>{
 const id=++session,chosen=paperLevel
 $('#error').textContent='正在请求相机权限…'
 let camera
 try{
  camera=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false})
  if(id!==session){camera.getTracks().forEach(t=>t.stop());return}
  stop();stream=camera;video.srcObject=camera;await video.play()
  if(id!==session){if(camera===stream)stop();return}
  popup.close();choose(chosen,true);switchMode('live')
 }catch(e){
  if(camera===stream)stop()
  if(id===session)$('#error').textContent='相机未能打开。可用手机浏览器允许相机权限，或选择一张照片。'
 }
}
$('#pick').onclick=()=>$('#upload').click()
$('#upload').onchange=async e=>{
 let file=e.target.files[0];if(!file)return
 let url=URL.createObjectURL(file),img=new Image(),id=++session,chosen=paperLevel
 e.target.value=''
 try{
  img.src=url;await img.decode();if(id!==session)return
  let s=Math.min(1,1800/Math.max(img.width,img.height));original.width=img.width*s;original.height=img.height*s
  original.getContext('2d').drawImage(img,0,0,original.width,original.height)
  popup.close();choose(chosen);switchMode('photo')
 }catch{$('#error').textContent='无法读取这张照片，请换一张 JPG 或 PNG 图片。'}
 finally{URL.revokeObjectURL(url)}
}
const sample=document.createElement('canvas'),read=sample.getContext('2d',{willReadFrequently:true})
// Cover the colored marks in the animation layer only. Estimate the paper
// locally, and leave textured or strongly colored backgrounds intact.
function liftDrawing(ctx,marker,isFruit,left,top,width,height){
 const sw=original.width,sh=original.height
 let pad=Math.max(5,Math.round(sw*.013))
 const x0=Math.max(0,Math.floor(marker.l*sw-left-pad)),y0=Math.max(0,Math.floor(marker.t*sh-top-pad*(isFruit?3.6:2.6)))
 const x1=Math.min(width,Math.ceil(marker.r*sw-left+pad)),y1=Math.min(height,Math.ceil(marker.b*sh-top+pad))
 const w=x1-x0,h=y1-y0
 if(w<4||h<4)return
 const frame=ctx.getImageData(x0,y0,w,h),data=frame.data
 const mask=new Uint8Array(w*h),sum=[0,0,0]
 let samples=0
 for(let i=0;i<w*h;i++){
  const j=i*4,r=data[j],g=data[j+1],b=data[j+2]
  if(Math.min(r,g,b)>144&&Math.max(r,g,b)-Math.min(r,g,b)<40){
   samples++;sum[0]+=r;sum[1]+=g;sum[2]+=b
  }else if((g>b+20&&g>r*.86)||(r>g*1.18&&r>b+30&&g>68)||
    (isFruit&&r>g*1.22&&r>b+32)||Math.max(r,g,b)<126)mask[i]=1
 }
 if(samples<w*h*.18)return
 // Ignore neighboring objects entering the patch from the outside.
 const border=new Int32Array(w*h)
 let count=0
 function visit(i){
  if(mask[i]){mask[i]=0;border[count++]=i}
 }
 for(let y=0;y<h;y++){visit(y*w);visit(y*w+w-1)}
 for(let x=0;x<w;x++){visit(x);visit((h-1)*w+x)}
 for(let i=0;i<count;i++){
  const at=border[i]
  visit(at-w);visit(at+w);visit(at-1);visit(at+1)
 }
 const tint=sum.map(v=>v/samples)
 // Expand slightly into the edges of each crayon stroke.
 let radius=Math.max(1,Math.round(sw*.0035))
 const expanded=new Uint8Array(w*h)
 for(let y=0;y<h;y++){
  let last=-radius*2
  for(let x=0;x<w;x++){
   const i=y*w+x
   if(mask[i])last=x
   if(x-last<=radius)expanded[i]=1
  }
  last=w+radius*2
  for(let x=w-1;x>=0;x--){
   const i=y*w+x
   if(mask[i])last=x
   if(last-x<=radius)expanded[i]=1
  }
 }
 for(let x=0;x<w;x++){
  let last=-radius*2
  for(let y=0;y<h;y++){
   const i=y*w+x
   if(expanded[i])last=y
   if(y-last<=radius)mask[i]=1
  }
  last=h+radius*2
  for(let y=h-1;y>=0;y--){
   const i=y*w+x
   if(expanded[i])last=y
   if(last-y<=radius)mask[i]=1
  }
 }
 for(let i=0;i<mask.length;i++)if(mask[i]){
  const grain=(((i*16807)%127)/127-.5)*8
  for(let k=0;k<3;k++)data[i*4+k]=tint[k]+grain
 }
 ctx.putImageData(frame,x0,y0)
}

// Keep a single transform for the visible page, both sprites and every plank.
// Detection sees the unscaled photo, never the phone's blank margins.
function displayPhoto(info){
 const sw=original.width,sh=original.height
 let left=0,top=0,width=sw,height=sh
 if(!level&&!info.tip&&!paper.classList.contains('exampleSheet')){
  const {d,a,bridge}=info
  const mid=(a.y+d.y)*.5*sh
  // Frame the marked area of a larger photo (for example, a page on a desk).
  const focus=bridge?(mid+bridge.y*sh)*.5:mid
  width=Math.min(sw,Math.max((a.x-d.x)*1.66,a.r-d.l+.12)*sw)
  left=clamp((a.x+d.x)*.5*sw-width*.5,0,sw-width)
  const high=Math.min(d.t,a.t,bridge?.y??1)*sh, low=Math.max(d.b,a.b,bridge?.y??0)*sh
  height=Math.min(sh,Math.max(width*.54,low-high+width*.16))
  top=clamp(clamp(focus-height*.5,low+width*.05-height,high-width*.05),0,sh-height)
 }
 paper.width=Math.round(width);paper.height=Math.round(height)
 const c=paper.getContext('2d')
 c.drawImage(original,left,top,width,height,0,0,paper.width,paper.height)
 if(!info.tip&&(level||!paper.classList.contains('exampleSheet'))){
  liftDrawing(c,info.d,false,left,top,paper.width,paper.height)
  if(level!==2)liftDrawing(c,info.a,true,left,top,paper.width,paper.height)
 }
 const scale=Math.min(W/width,H*(info.tip?.7:.84)/height)
 const dx=(W-width*scale)/2,dy=(H-height*scale)/2
 Object.assign(paper.style,{left:dx+'px',top:dy+'px',width:width*scale+'px',height:height*scale+'px'})
 sheetBox={top:dy/H,bottom:1-dy/H}
 if(info.tip)return info
 const X=x=>(dx+(x*sw-left)*scale)/W,Y=y=>(dy+(y*sh-top)*scale)/H
 const project=p=>({x:X(p.x),y:Y(p.y)})
 const bridge=info.bridge
 return {d:project(info.d),a:project(info.a),L:X(info.L),R:X(info.R),
  shape:info.shape&&{...project(info.shape),w:info.shape.w*sw*scale/W,h:info.shape.h*sh*scale/H},
  bridge:bridge&&{l:X(bridge.l),r:X(bridge.r),points:bridge.points.map(project)}}
}
function detect(photo){
 const source=photo?original:video,sw=photo?original.width:video.videoWidth,sh=photo?original.height:video.videoHeight
 if(!sw||!sh)return
 let w=photo?400:280,h=clamp(Math.round(w*(photo?sh/sw:H/W)),96,750)
 if(sample.width!==w||sample.height!==h){sample.width=w;sample.height=h}
 read.fillStyle='white';read.fillRect(0,0,w,h)
 if(photo)read.drawImage(source,0,0,w,h)
 else{
  const scale=Math.max(W/sw,H/sh)
  read.drawImage(source,(W-sw*scale)*w/(2*W),(H-sh*scale)*h/(2*H),sw*scale*w/W,sh*scale*h/H)
 }
 let info=scanInk(read.getImageData(0,0,w,h).data,w,h,level)
 if(photo)info=displayPhoto(info)
 if(info.tip){
  if(!photo&&found&&!found.tip&&level!==2&&info.tip.includes('红苹果')){
   if(++missing>=3){found={tip:'苹果藏到哪里了？把手移开看看',search:true};reboot()}
   return
  }
  if(!photo&&found?.search&&info.tip.includes('红苹果'))return
  if(!photo&&found&&!found.tip&&++missing<14)return
  found=info;if(route||active||tracks.length)reboot()
  if(photo)found.tip+='，点右上角提示换图'
  return
 }
 missing=0
 if(!route&&!active&&!tracks.length){
  let f=found&&!found.tip&&!photo?.32:1
  L=mix(L,info.L,f);R=mix(R,info.R,f)
  S=Math.min(W/660,H/455,1.78,(info.a.x-info.d.x)*W/330,info.d.x*W/97,(1-info.a.x)*W/54)
  if(level)S=Math.min((info.d.y-.12)*H/218,W/660,H/455,1.78,info.d.x*W/130,(1-info.a.x)*W/75,(photo?parseFloat(paper.style.width):W)/560)
  S=Math.max(.12,S)
  for(let [out,p] of [[home,info.d],[goal,info.a]]){
   out.x=mix(out.x,p.x,f);out.y=mix(out.y,clamp(p.y+S*(out===home?68:74)/H,.15,.88),f)
  }
 }
 found=info
 if(level){
  if(info.shape){
   yes++;no=0
   if(!route&&!active&&(yes>=3||photo))launch(info.shape,true)
  }else{no++;yes=0;if(physical&&route&&no>=5)reboot()}
  return
 }
 if(info.bridge){
  yes++;no=0
  let b=info.bridge
  if(!route&&!active&&(yes>=3||photo))build(b.l,b.r,b.points,true)
 }else{
  no++;yes=0
  if(physical&&route&&no>=5)reboot()
 }
}
window.addEventListener('pagehide',()=>{if(kind==='live')switchMode('meadow')})
window.addEventListener('resize',()=>{if(main.clientWidth!==W||main.clientHeight!==H)layout()});explore()
$('#tryPaper').onclick=async()=>{
 const chosen=paperLevel
 const svg=$('.example').cloneNode(true)
 svg.setAttribute('xmlns','http://www.w3.org/2000/svg')
 if(!chosen)svg.querySelector('#inkSample').remove()
 svg.setAttribute('width','1360');svg.setAttribute('height','540')
 const blob=new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'})
 const url=URL.createObjectURL(blob),img=new Image(),id=++session
 try{
  img.src=url;await img.decode();if(id!==session)return
  original.width=1360;original.height=540
  let c=original.getContext('2d');c.fillStyle='#fffdf5';c.fillRect(0,0,1360,540);c.drawImage(img,0,0)
  popup.close();choose(chosen);switchMode('photo',!level)
 }catch{$('#error').textContent='示例未能打开，请选择照片。'}
 finally{URL.revokeObjectURL(url)}
}
