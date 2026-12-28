let exploring=true,world=new Sketch.Forest(),sceneTime=0,spell=''
function viewport(){return {w:W,h:H,s:S,zone:world.zone,zoom:world.zone==='meadow'?(W<=650?1.35:1):(W/H<.85?1.16:1)}}
function explore(){
 stop();exploring=true;level=0;kind='meadow';found=null;main.className='explore';delete main.dataset.level
 $('#mode span').textContent='纸上玩';$('#mode use').setAttribute('href','#cam')
 $('#pen span').textContent='画笔';$('#free').hidden=true;$('#ideas span').textContent='灵感'
 $('#ideas').setAttribute('aria-label','绘画灵感')
 cv.setAttribute('aria-label','选气球，点空白处添加，再拖到恐龙身上。轻点已系的气球解开。草地画线唤醒小伙伴。天上画圈变太阳，水里画圈冒泡泡，横穿小河画桥，点灵感看更多画法。')
 reboot();layout();sceneTime=performance.now()
}
function brushEnd(points,source){
 const v=viewport(),t=performance.now(),p=Sketch.describe(points,v)
 const type=spell?world.cast(spell,p,v,t,points):world.stroke(points,v,t,source)
 spell='';saveMeadow()
 const sound={buddy:[170,850],costume:[690,1050],chase:[260,740],night:[750,120],day:[210,950],constellation:[530,1230],cloud:[500,160],bubbles:[440,930],fish:[300,860],bridge:[180,475],roof:[325,580],balloon:[200,960],sun:[520,950],apple:[425,670],seed:[180,595],garden:[270,720]}
 const [a,b]=sound[type]||[240+Math.random()*110,630+Math.random()*300]
 tone(a,.165,b,.058)
}
function magicStroke(line,fade=1){
 if(!line?.length)return
 ctx.save();ctx.globalAlpha=fade
 ctx.beginPath();ctx.moveTo(line[0].x*W,line[0].y*H)
 for(const p of line)ctx.lineTo(p.x*W,p.y*H)
 const p=line.at(-1)
 for(const [c,w] of [['#684b3c72',15],['#fffce7',12],['#ff9c36',7]]){
  ctx.strokeStyle=c;ctx.lineWidth=Math.max(w*.67,w*S*.86);ctx.stroke()
 }
 oval(p.x*W,p.y*H,8*S,8*S,'#ffbe35','white',2)
 star(p.x*W+6*S,p.y*H-5*S,11*S,'#fff9bc')
 ctx.restore()
}
function place(x,y,s,fn){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);fn();ctx.restore()
}
function cloudArt(x,y,s,rainy=false){
 place(x,y,s,()=>{
  path('M-65 19C-95 14-94-22-63-23C-57-52-22-57-7-39C17-72 56-45 54-21C93-24 103 23 64 23Z',rainy?'#99b4d5':'#daf5fd')
  path('M-65 12C-95 9-94-25-63-25C-56-54-24-58-7-41C17-74 55-47 54-24C96-26 95 15 65 14Z',rainy?grad(-55,12,'#fff','#c2d8f2'):'#fffef3')
  if(rainy){
   for(let i of [-1,1]){oval(21*i,-15,3.5,5,'#42496a');oval(32*i,-6,7,4,'#ffbdb6')}
   path('M-7 -7Q0 3 7 -7',null,'#42496a',3)
  }
 })
}
function sunny(x,y,s){
 place(x,y,s,()=>{
  ctx.save();ctx.rotate(now*.00022)
  for(let i=0;i<12;i++){ctx.rotate(TAU/12);oval(0,57,5,10,'#ffb82f','#fff4b0',2)}
  ctx.restore()
  oval(0,0,44,44,grad(-44,44,'#fff790','#ffce48'),'#f59d22',3.5)
  for(let i of [-1,1]){oval(14*i,-3,3.5,6,'#784226');oval(26*i,8,7,4,'#ffa066')}
  path('M-7 6Q0 16 7 6',null,'#784226',3.2)
  path('M-30 -13 Q-24 -30 -8 -31',null,'#ffffbe',6)
 })
}
function magicSky(g,t){
 let v=viewport(),rain=g.rain>t
 if(g.zone==='meadow'){
 cloudArt(W*(.134+.025*Math.sin(t*.0003)),H*.227,.68*S)
 cloudArt(W*(.868+.025*Math.cos(t*.00035)),H*.264,.89*S)
 cloudArt(W*(.337+.014*Math.sin(t*.0004)),H*.299,.32*S)
 }
 for(let i=0;i<14;i++){
  const y=.38+.62*((.1731*i+t*.00004)%1)
  const q=Sketch.water(y,v)
  star((q.x+(q.r-q.l)*Math.sin(i*47)*.31)*W,y*H,S*(3.6+3*Math.sin(t*.004+i)),'#ffffec')
 }
 if(rain){
  ctx.fillStyle='rgba(25,62,113,'+(.17*clamp((t-g.cloud.born)/450,0,1))+')'
  ctx.fillRect(0,0,W,H)
 }
 if(g.rainbow>t){
  ctx.save();ctx.globalAlpha=.83*clamp((g.rainbow-t)/1400,0,1)
  const w=Math.min(.38*W,.57*H),y=H*.365
  ctx.beginPath();ctx.rect(0,0,W,y);ctx.clip()
  for(const [i,c] of ['#ff8077','#ffb151','#fff289','#83db80','#6fcdf7','#b399f0'].entries()){
   ctx.beginPath();ctx.ellipse(W*.5,y,w-i*w*.051,.217*H*(1-i*.051),0,PI,TAU)
   ctx.strokeStyle=c;ctx.lineWidth=Math.min(w*.054,H*.024);ctx.stroke()
  }
  ctx.restore()
 }
 const grow=o=>clamp((t-o.born)/260,0,1)
 if(g.sun)sunny(g.sun.x*W,g.sun.y*H,S*.94*grow(g.sun))
 if(g.cloud)cloudArt(g.cloud.x*W+Math.sin(t*.002)*10*S,g.cloud.y*H,grow(g.cloud)*S,true)
 if(rain){
  ctx.save();ctx.strokeStyle='#e5faffc9';ctx.lineWidth=clamp(2.5*S,1.7,4)
  ctx.beginPath()
  for(let i=0;i<102;i++){
   let y=(i*.271+t*.00081)%1,x=(i*.617+1-y*.07)%1
   if(y<.23||g.roof&&Math.abs(x-g.roof.x)*W<127*S&&y*H>g.roof.y*H-204*S)continue
   if(g.umbrella&&Math.abs(x-g.dino.x)*W<90*S&&y>g.dino.y-159*S/H)continue
   ctx.moveTo(x*W,y*H);ctx.lineTo(x*W-2*S,y*H+13*S)
  }
  ctx.stroke();ctx.restore()
 }
}
function drawPlant(p,t){
 if(p.born>t)return
 const size=(.77+p.color*.38)*S,extend=clamp((t-p.born)/370,0,1),u=p.bloom?clamp((t-p.bloom)/420,0,1):0
 const fill=['#ff7291','#ffd54d','#fff9ef','#c39bff','#ff854b'][Math.floor(p.color*5)]
 place(p.x*W,p.y*H,size*extend,()=>{
  oval(0,1,23,5,'#6171293e')
  ctx.rotate(.09*Math.sin(t*.003+40*p.color))
  const h=21+38*u
  ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-4,-h/2,0,-h);ctx.strokeStyle='#3c832f';ctx.lineWidth=4;ctx.stroke()
  for(let j of [1,-1])oval(j*10,-12,14,6.8,'#91d73b','#459637',2,-.69*j)
  if(!u)return
  ctx.translate(0,-h);ctx.scale(u,u)
  for(let j=0;j<6;j++){ctx.rotate(PI/3);oval(0,-13,8,11,fill,'#9a50254a',1.6)}
  oval(0,0,9,9,'#ffbc36','#d68628',1.6);oval(-2,-3,3,3,'#ffef93')
 })
}
function butterfly(s,i=0){
 ctx.save();ctx.scale(.54+Math.abs(Math.sin(s*.011))*.6,1)
 for(const dir of [-1,1]){
  oval(dir*11,-7,10,15,i?'#fb8c79':'#ffbf33','#87462a',1.7,.55*dir)
  oval(dir*9,6,8,10,i?'#ffc3ac':'#ffed7b','#87462a',1.7,-dir*.35)
  oval(dir*13,-9,3,5,'#fff5c9')
 }
 oval(0,0,3,12,'#593b28');ctx.restore()
}
function friend(type){
 if(type==='fish'){
  path('M-16 0Q-42 -27-31 2Q-43 25-16 5Z','#ffb332','#ae4b1d',2.3)
  oval(0,0,23,17,grad(-17,17,'#ffcc46','#ff7534'),'#a84625',2.4)
  oval(-4,3,7,5,'#ffda65','#d96331',1.8,.45)
  oval(10,-3,6,7,'white');oval(12,-3,3.5,4.4,'#462b21')
 }else if(type==='duck'){
  oval(0,0,28,17,'#ffd536','#a96722',2.6)
  oval(12,-19,19,19,'#ffdf46','#a96722',2.6);oval(31,-15,10,4,'#ff8f20','#ab4d1d',2)
  oval(18,-23,3,4.5,'#452922');oval(9,-14,5,3,'#ffab61')
  oval(-10,-1,14,8,'#fff082','#ecab35',1.6,.2)
 }else{
  oval(0,-4,27,20,'#8bd553','#286043',2.7)
  oval(0,3,21,11,'#e6fa96')
  for(let dir of [-1,1]){
   oval(dir*15,-21,10,11,'#fefff1','#286043',2.3)
   oval(dir*15,-21,4,6,'#2b4037');oval(dir*19,-3,4,2.5,'#ffa091')
   oval(dir*19,10,9,5,'#91e654','#376233',2)
  }
  path('M-7 -4Q0 4 7 -4',null,'#35502d',2.6)
 }
}
function effectArt(e,t){
 const age=t-e.born,u=age/e.life
 if(u<0||u>=1)return
 const x=e.x*W,y=e.y*H,k=e.type
 ctx.save()
 ctx.globalAlpha=clamp((1-u)*4.3,0,1)
 const colors=['#ffb441','#fffadd','#ff8279','#b294ed','#fff487']
 if(['duck','frog','fish'].includes(k)){
  const hop=Math.sin(PI*u),jump=hop*(k==='fish'?92:k==='frog'?49:17)
  oval(x,y+7*S,S*(12+hop*33),8*S,'#e2ffff88','#fff8d9',2)
  place(x+S*(u-.5)*43,y-(jump+5*Math.sin(16*u))*S,S*1.18*clamp(hop*3,0,1),()=>{
   if(e.seed>.5)ctx.scale(-1,1)
   if(k==='fish')ctx.rotate((u-.5)*2.42)
   friend(k)
  })
 }else if(k==='ripple'){
  for(let i=0;i<2;i++){
   const r=(u*59+14*i)*S
   oval(x,y,r,r*.34,'#dbffff29','#fffde8b0',2.5*S)
  }
 }else if(k==='bubbles'||k==='splash'){
  for(let i=0;i<10;i++){
   const a=(i-4.5)*.28,z=(i*11%7+1)/8,up=k==='bubbles'
   let px=x+Math.sin(a)*u*S*(up?93:74),py=y-S*(up?u*(115+z*105):4*u*(1-u)*(30+38*z))
   const r=S*(up?6+13*z:3+4*z)*Math.sin(u*PI)**.42
   oval(px,py,r,r,'#a3ebff84','#fffeef',1.8*S);oval(px-r*.3,py-r*.4,r*.21,r*.21,'white')
  }
 }else if(k==='butterflies'||k==='bee'){
  for(let i=0;i<(k==='bee'?1:3);i++){
   place(x+Math.sin(6*u+i*3)*S*(50+25*i),y-(u*156+18*Math.cos(12*u+i))*S,S*clamp(u*6,0,1),()=>{
    if(k==='bee'){
     oval(-8,-14,7,11,'#fffee5','#806138',1.3,.61*Math.cos(t*.03))
     oval(0,0,17,12,'#ffce32','#583523',2.5)
     oval(-4,0,4,11,'#583523');oval(9,-2,2.6,4,'#452c2a')
    }else butterfly(t+i*241,i%2)
   })
  }
 }else{
  for(let i=0;i<(k==='heart'?4:10);i++){
   const a=i*2.4+e.seed*5,r=S*(k==='spark'?61:86)*Math.sqrt(u)
   const px=x+r*Math.cos(a),py=y+.71*r*Math.sin(a)-(k==='spark'?0:97)*u*S
   const z=S*(.44+Math.sin(PI*u)*.61)
   if(k==='heart')place(px,py,z,()=>path('M0 13C-35 -8 -10 -25 0 -11C10 -25 35 -8 0 13Z','#ff6d87','#fff5d8',2.4))
   else if(k==='petals'||k==='leaves')oval(px,py,9*z,4*z,k==='leaves'?'#b4e942':colors[i%5],'#ffffff8a',1,u*7+i)
   else star(px,py,z*(i%2?8:15),colors[i%5])
  }
 }
 ctx.restore()
}
function drawWorld(t){
 const g=world,d=g.dino,v=viewport()
 g.update(v,t);senseTick(t)
 if(t-(g.lastSave||0)>1800&&g.dirty)saveMeadow()
 if(g.shake>t)main.style.transform='translate('+Math.sin(t*.041)*4+'px,'+Math.cos(t*.053)*3+'px)'
 else if(main.style.transform)main.style.transform=''
 if(g.sound){if(g.sound==='discovery')tone(260,.45,1180);else tone(195,.16,520);g.sound=null}
 magicSky(g,t)
 starNight(g,t)
 ambientArt(g,t)
 meadowArt(g,v,t)
 if(g.zone==='meadow'&&!g.count&&!g.night&&!active&&g.egg&&!g.mood&&t-(g.startTime||sceneTime)<30000)eggGuide(t-sceneTime)
 if(g.bridge){
  route=g.bridge.path;bridge(clamp((t-g.bridge.born)/380,0,1));route=null
 }
 for(let o of g.lines)if(t-o.t<1950)magicStroke(o.points,.6*clamp((1950-t+o.t)/850,0,1))
 for(const p of g.plants)drawPlant(p,t)
 if(g.roof){
  const o=g.roof,u=clamp((t-o.born)/350,.01,1)
  shelter(o.x*W,o.y*H-205*S,222*S*u,92*S*u,o.y*H,u)
 }
 const x=d.x*W,y=d.y*H
 for(const f of g.fruits){
  const bite=f.eat?clamp((t-f.eat)/330,0,1):0
  apple(mix(f.x*W,x+42*S*d.face,bite),mix(f.y*H-(f.drop?105*S*(1-clamp((t-f.born)/420,0,1)**2):0),y-63*S,bite),clamp((t-f.born)/240,0,1)*(1-.95*bite))
 }
 journeyArt(g,t)
 drawFlights(g,t)
 if(g.flight){
  const z=clamp((t-g.flight.born)/320,.01,1)
  balloon(x+Math.sin(t*.004)*15*S,y-220*S,89*S*z,107*S*z,x+d.face*12*S,y-46*S)
 }
 const size=Sketch.flightScale(d,v)
 ctx.save();ctx.translate(x,y);ctx.scale(d.face*size,size)
 actor(g,t)
 if(g.umbrella)place(0,-153*S,S,()=>{
  path('M16 102Q18 117 39 104L77 7V-5',null,'#765233',5)
  path('M-87 0Q-78-63 15-61Q87-58 100 0Q65-16 52 0Q25-18 0 0Q-16-15-39 0Q-65-17-87 0','#bce452','#407123',3)
  path('M-39 -5Q-27-55 18-59Q47-51 52-6M15-56 2-7',null,'#73aa32',3)
  oval(28,-69,6,12,'#96cf3a','#588525',3,.6)
 })
 ctx.restore()
 if(g.zone==='meadow'&&!g.count&&!g.mood){
  place(x+70*S,y-(160+5*Math.sin(t*.004))*S,.89*S,()=>{
   oval(-19,23,5,5,'#fffbe7','#996735',1.5);oval(0,0,23,21,'#fffbe7','#996735',2)
   path('M-7-5C-9-17 13-15 7-4Q5 0 0 3L0 5',null,'#a66228',4);oval(0,11,2.3,2.3,'#a66228')
  })
  place(W*.126+Math.sin(t*.001)*12,H*.743+Math.sin(t*.003)*12,S*.78,()=>butterfly(t,0))
  place(W*.862+Math.cos(t*.001)*18,H*.445+Math.sin(t*.002)*12,S*.83,()=>butterfly(t,1))
 }
 familyArt(g,t)
 if(g.buddy?.drawing)sketchArt(g.buddy,t)
 else buddyArt(g.buddy,t)
 for(const e of g.fx)effectArt(e,t)
 if(active&&!g.grab?.moved)magicStroke(active)
 const suggestions=['在草地画条线，看看谁醒了？','连点三下天空，会发生什么？','在天上画个圈，会变什么？','在小河里也画个圈呢？','画一条线，把两岸连起来','点点草地，看看谁会长出来','把小恐龙圈起来试试','在天上涂一团，看看会怎样']
 let msg=t<g.until?g.message:!g.count?suggestions[0]:g.rain>t?'在天上画个圈，雨会停吗？':suggestions[1+(g.count-1)%(suggestions.length-1)]
 if(t>=g.until&&g.night)msg=g.stars.length?'点一下月亮，叫醒太阳吧':'在夜空画一条星星的路'
 if(t>=g.until&&!g.night&&g.buddy&&g.count===1)msg='再画条路，带它去探险'
 if(!g.count&&g.egg&&!g.mood&&!g.night&&t>=g.until)msg='在天上画个圈，暖暖这颗蛋'
 if(t>=g.until&&g.baby&&g.zone==='meadow'&&g.count===1&&!g.night)msg='从恐龙身上画条路，带它跑吧'
 if(t>=g.until&&g.zoneHint()&&!g.night)msg=g.zoneHint()
 if(t>=g.until&&g.zone==='meadow'&&g.count>0&&g.count%3===0&&!g.night)msg='从恐龙身上画条路，带它跑吧'
 if(g.mood==='sleep'&&!g.dino.air)msg='嘘，它睡着啦。轻轻点一下呢？'
 if(g.mood==='peek')msg='咦，水里有谁？'
 if(t>=g.until&&g.cosmos)msg=g.reunited?'画条星星路，点月亮回家':'在星海里画一条路，点门回家'
 if(t>=g.until&&tool==='air')msg=!g.balloons.length?'点一下或画个圈，放出彩色气球':g.balloons.every(b=>b.owner===null)?'拖给恐龙，或点空白处再添一个':'拖着飞，轻点系好的气球就能解开'
 if(g.grab?.moved){
  const {b,o,over}=g.grab
  msg=over?'松手，系在这里！':!o?'拖到恐龙身上，或松手让它飘着':o.air?'松手停在空中':'放到喜欢的地方'
 }
 if(spell)msg=spellNames[spell][1]
 if(spell==='wind'&&g.zone==='reef')msg='轻轻划一下，给海葵吹泡泡'
 if(tool==='rub')msg='擦一下桥或画出来的东西'
 if($('#msg').textContent!==msg)$('#msg').textContent=msg
 $('#prompt').hidden=false;$('#prompt').classList.toggle('drawing',!!active&&!g.grab?.moved)
}
