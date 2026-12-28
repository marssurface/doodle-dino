const spellNames={
 egg:['龙蛋','在草地上画个蛋，看看里面有谁','<path d="M24 4C11 4-5 44 24 44S37 4 24 4Z" fill="#fffbcb" stroke="#975732"/><path d="M21 5l-1 8 6 6-6 8" stroke="#985531"/><circle cx="33" cy="31" r="5" stroke="none" fill="#ff9865"/><circle cx="14" cy="24" r="4" fill="#53b680" stroke="none"/>'],
 sun:['太阳','在天空画一笔，让阳光照进来','<circle cx="24" cy="24" r="20" stroke="#f5a121" stroke-width="6" stroke-dasharray="5 8"/><circle cx="24" cy="24" r="14" fill="#ffdb52" stroke="#f59331"/><path d="M19 22v2m10-2v2m-8 5q3 3 6 0" stroke="#774521"/>'],
 rain:['雨云','在天上画一朵云，给花草浇水','<path d="M10 30C0 30 0 16 9 16C11 1 30 1 32 13C45 9 51 30 37 30Z" fill="white" stroke="#6b9fc7"/><path d="M16 35l-4 7m14-7-4 7m14-7-4 7" stroke="#298bd1" stroke-width="4"/>'],
 tree:['苹果树','在岸边画一笔，种一棵树','<path d="M23 24v19" stroke="#995731" stroke-width="7"/><path d="M17 8Q26-3 35 10Q48 14 41 26Q36 35 24 30Q4 37 5 21Q4 11 17 8Z" fill="#8bcd44" stroke="#4b7829"/><circle cx="16" cy="21" r="4" fill="#ff7055" stroke="#b3432a"/><circle cx="32" cy="15" r="4" fill="#ff7055" stroke="#b3432a"/>'],
 ice:['冰雪','划过河面，试试滑冰','<g stroke="#288fbd" stroke-width="3.7"><path id="flake" d="M24 3v42M17 8l7 6 7-6M17 40l7-6 7 6"/><use href="#flake" transform="rotate(60 24 24)"/><use href="#flake" transform="rotate(120 24 24)"/></g>'],
 volcano:['火山','画一座小山，听听里面的动静','<path d="M3 41L17 18H31L45 41Z" fill="#a7788c" stroke="#673761"/><path d="M13 26l4-8h14l6 11-8-4-6 7-3-8Z" fill="#ff805a" stroke="#cb4a31"/><path d="M24 12V3M15 13l-5-6m23 6 6-6" stroke="#ed643b" stroke-width="4"/>'],
 portal:['星门','选一个地方画一笔，再点点那扇门','<ellipse cx="24" cy="24" rx="17" ry="21" fill="#9463c7" stroke="#643182"/><path d="M24 10l4 10 8 4-9 3-3 11-4-11-8-3 8-4Z" stroke="none" fill="#ffe89c"/>'],
 moon:['月亮','在天空划一下，去看星星','<path d="M29 5A19 19 0 1 0 43 32Q20 35 29 5Z" fill="#ffdd68" stroke="#ce8836"/><path d="M37 8v12m-6-6h12" stroke="#7875d9" stroke-width="4"/>'],
 wind:['风','在草地划一笔，吹散蒲公英','<path stroke="#319997" stroke-width="4" d="M6 17h17c12 0 7-17-1-10M4 25h32c11 0 9-13 3-12M9 33h18c10 0 6 15-2 9"/>']
}
const boxNames=['atlas','magicBox','studio','fresh','senses']
function hidePanels(){
 for(const id of boxNames)$('#'+id).hidden=true
}
function panel(id){
 hidePanels()
 $('#how').hidden=$('#setup').hidden=true
 $('#'+id).hidden=false
 if(!popup.open)popup.showModal()
 popup.scrollTop=0
}
for(const [key,[label,,icon]] of Object.entries(spellNames)){
 const b=document.createElement('button')
 b.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true">'+icon+'</svg>'+label
 b.onclick=()=>{pickTool('pen');spell=key;popup.close()}
 $('#spellGrid').append(b)
}
$('#wand').onclick=()=>panel('magicBox')
$('#devices').onclick=()=>panel('senses')
$('#keep').onclick=()=>popup.close()
$('#startOver').onclick=()=>{
 spell='';world=new Sketch.Forest();explore();syncMap(true);saveMeadow();popup.close()
}
const pad=$('#sketch'),pen=pad.getContext('2d')
const colors=['#453559','#f05768','#ff982e','#e8bf15','#36ae62','#2e94df','#a75bdd']
let strokes=[],drawing=null,color=colors[0]
function lineArt(c,pts,scale,col,width){
 c.beginPath();c.moveTo(pts[0].x*scale,pts[0].y*scale)
 for(const p of pts)c.lineTo(p.x*scale,p.y*scale)
 c.lineTo(pts.at(-1).x*scale+.01,pts.at(-1).y*scale+.01)
 c.lineWidth=width;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()
}
function repaint(){
 pen.clearRect(0,0,pad.width,pad.height)
 for(const line of strokes)lineArt(pen,line.pts,1,line.col,16)
 $('#wake').disabled=$('#undo').disabled=!strokes.length
 $('#inkInfo').textContent=strokes.length>=60?'画好啦！点「叫醒它」去草地。':'它会跟着你画的路线跑。'
}
for(let i=0;i<colors.length;i++){
 const b=document.createElement('button')
 b.setAttribute('aria-label',['紫黑','珊瑚红','橙色','黄色','绿色','蓝色','紫色'][i])
 b.style.setProperty('--c',colors[i]);b.innerHTML='<i></i>';b.setAttribute('aria-pressed',i===0)
 b.onclick=()=>{color=colors[i];for(const item of $('#pencils').children)item.setAttribute('aria-pressed',item===b)}
 $('#pencils').append(b)
}
function padPoint(e){
 const box=pad.getBoundingClientRect()
 return {x:Math.round(clamp((e.clientX-box.left)/box.width,0,1)*840),y:Math.round(clamp((e.clientY-box.top)/box.height,0,1)*680)}
}
pad.onpointerdown=e=>{
 if(!e.isPrimary||strokes.length>=60)return
 pad.setPointerCapture(e.pointerId)
 drawing={pts:[padPoint(e)],col:color};strokes.push(drawing);repaint()
}
pad.onpointermove=e=>{
 if(!drawing||!pad.hasPointerCapture(e.pointerId))return
 let p=padPoint(e),q=drawing.pts.at(-1)
 if(Math.hypot(p.x-q.x,p.y-q.y)<3)return
 drawing.pts.push(p)
 if(drawing.pts.length>500)drawing.pts=drawing.pts.filter((_,i)=>i%2===0)
 lineArt(pen,[q,p],1,color,16)
}
pad.onpointerup=pad.onpointercancel=e=>{if(e.isPrimary){pad.onpointermove(e);drawing=null}}
$('#undo').onclick=()=>{strokes.pop();repaint()}
$('#openStudio').onclick=()=>{strokes=[];drawing=null;repaint();panel('studio')}
$('#wake').onclick=()=>{
 if(!strokes.length)return
 let l=840,r=0,top=680,b=0
 for(let line of strokes)for(let p of line.pts){
  l=Math.min(p.x,l);r=Math.max(p.x,r);top=Math.min(p.y,top);b=Math.max(p.y,b)
 }
 const width=Math.max(r-l,b-top,45)
 const drawing=strokes.map(s=>({col:s.col,pts:s.pts.map(p=>({x:(p.x-(l+r)/2)/width,y:(p.y-(top+b)/2)/width}))}))
 const t=performance.now()
 world.buddy={x:.73,y:.707,born:t,drawing,span:137,aspect:Math.max(.17,(b-top)/width),style:'bug',party:t+1420,facing:1}
 world.activity(t);world.count++;world.joy=t+1020
 world.say('它活啦！画条路，带它去找小恐龙',t,4600)
 world.effect('star',.73,.7,t,1600);tone(185,.28,980)
 spell='';pickTool('pen');popup.close();saveMeadow()
}
function sketchArt(o,t){
 const f=clamp((t-o.born)/750,0,1),run=!!o.path,pace=t*(run?.023:.006)
 const k=clamp(S,.55,1.74),z=k*(1-(1-f)**3+.19*Math.sin(f*PI))
 const base=o.aspect*o.span/2,hop=Math.abs(Math.sin(pace))*(run?13:o.party>t?17:3)
 if(o.path){
  ctx.save();ctx.setLineDash([4*S,9*S]);ctx.beginPath()
  for(let p of o.path.path)if(p.at>o.path.length*(t-o.path.born)/o.path.duration)ctx.lineTo(p.x*W,p.y*H)
  ctx.lineWidth=4*S;ctx.strokeStyle='#fffee1';ctx.stroke();ctx.restore()
 }
 place(o.x*W,o.y*H,Math.max(.01,z),()=>{
  oval(0,base+14,39-hop,7,'#363d533d')
  ctx.translate(0,-hop);ctx.rotate(.055*Math.sin(pace))
  for(let j of [-1,1]){
   const swing=run?Math.sin(pace)*j*9:0
   oval(j*15+swing,base+8,11,7,'#ffd775','#643753',3,swing*.025)
   if(o.style==='bunny')oval(j*21,-base-11,8,21,'#ff9fbe','#75354e',3,j*.27)
   if(o.style==='bird')oval(j*64,-9,23,10,'#fffcdf','#583561',2,j*Math.sin(t*.018)*.52)
  }
  for(const line of o.drawing)lineArt(ctx,line.pts,o.span,'#fffbea',13)
  for(const line of o.drawing)lineArt(ctx,line.pts,o.span,line.col,7.4)
  for(let j of [-1,1]){
   const blink=t%3470<140
   oval(j*12,-4,11,blink?3:14,'#fff','#432d4e',2.6)
   if(!blink){oval(j*12+(o.facing||1)*3,-3,5,8,'#392641');oval(j*12+4,-7,2,2,'white')}
  }
  path('M-7 10Q0 15 7 10Q0 25-7 10','#ff8c98','#54364b',2.3)
 })
}
// Save drawing coordinates, residents and milestones. Camera frames and audio
// never enter the snapshot. Runtime timestamps are rebuilt on restore.
const saveKey='paper-meadow/1'
function snapshot(g,t){
 const fixed=o=>o?{x:o.x,y:o.y}:null
 const b=g.buddy
 const rider=o=>({...fixed(o.landing||o),id:o.id,face:o.face,side:o.landing?.side||o.side,
  air:fixed(o.air),stay:!!o.stay})
 return {version:2,zone:g.zone,finds:g.finds,metInSky:!!g.metInSky,nextId:g.nextId,count:g.count,night:g.night,cosmos:g.cosmos,
  dino:g.trip||g.flight?{id:0,x:g.dino.side===1?.76:.22,y:.64,side:g.dino.side,face:g.dino.face}:rider(g.dino),
  eggs:g.eggs.map(o=>({...fixed(o),warm:!!o.warm})),babies:g.babies.map(rider),
  balloons:g.balloons.map(o=>({...fixed(o),id:o.id,home:fixed(o.home),owner:o.owner,color:o.color})),
  sun:fixed(g.sun),roof:g.roof,portal:fixed(g.portal),
  bridge:g.bridge?.path,volcano:fixed(g.volcano),
  buddy:b&&{...fixed(b),drawing:b.drawing,line:b.line,style:b.style,span:b.span,aspect:b.aspect},
  plants:g.plants.map(o=>({...fixed(o),bloom:!!o.bloom,color:o.color,seed:o.seed,planted:o.planted,watered:o.watered})),
  fruits:g.fruits.filter(o=>!o.eat).map(o=>({...fixed(o),side:o.side})),
  stars:g.stars.map(o=>({nodes:o.nodes,end:o.end,flower:o.flower,landed:o.landed})),
  trees:g.trees.map(o=>({...fixed(o),side:o.side})),saved:Date.now()}
}
function saveMeadow(){
 try{localStorage.setItem(saveKey,JSON.stringify(snapshot(world,performance.now())));world.dirty=false}
 catch{$('#memory').textContent='浏览器未允许保存，当前画面只保留到关闭页面。'}
 world.lastSave=performance.now()
}
function restoreMeadow(){
 try{
  const s=JSON.parse(localStorage.getItem(saveKey))
  if(!s||![1,2].includes(s.version))return
  const g=new Sketch.Forest(),t=performance.now()
  g.restoreZone(s.zone,s.finds);g.metInSky=!!s.metInSky
  g.count=s.count;g.night=s.night;g.cosmos=s.cosmos;g.changed=-5000
  g.dino={...s.dino,id:0};g.plants=s.plants.map(p=>({...p,born:-5000,bloom:p.bloom?-5000:0}))
  g.trees=s.trees.map(p=>({...p,born:-5000,fruit:-1000}))
  g.fruits=s.fruits.map(p=>({...p,born:-5000}))
  for(const k of ['portal','roof','sun','volcano'])g[k]=s[k]?{...s[k],born:-5000}:null
  // Read legacy single-resident saves in place, before the next automatic save.
  const eggs=s.version===1?(s.egg?[{...s.egg,warm:s.warm}]:[]):s.eggs
  const babies=s.version===1?(s.baby?[{...s.baby,id:1}]:[]):s.babies
  g.eggs=eggs.map(o=>({...o,born:-5000,warm:o.warm?Math.max(1,t):0}))
  g.babies=babies.map(o=>({face:1,...o,born:-5000}))
  g.nextId=s.nextId||g.babies.length+1
  g.balloons=(s.balloons||[]).map(o=>({...o,born:-5000}))
  g.bridge=s.bridge?{path:s.bridge,born:-5000}:null
  g.buddy=s.buddy?{...s.buddy,born:-5000,original:100,facing:1}:null
  g.stars=s.stars.map(p=>({...p,born:-5000}))
  if(g.count)g.say('回来啦！还记得这里吗？',t,2100)
  for(let p of g.plants)if(p.seed&&!p.watered&&Date.now()-p.planted>8*3600000){
   p.watered=true;g.grow(p,viewport(),t);g.say('你种的小芽长成树啦！',t,4200);g.dirty=true
  }
  world=g
 }catch{}
}
restoreMeadow()
window.addEventListener('pagehide',saveMeadow)
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveMeadow()})
