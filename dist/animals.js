function drawEgg(e,t){
 const warm=e.warm?clamp((t-e.warm)/2040,0,1):0
 const a=warm*1.6+(t<e.wiggle?.8:0)+Math.pow(Math.max(0,Math.cos(t*.0024)),7)
 place(e.x*W,e.y*H,S*clamp((t-e.born)/250,.01,1),()=>{
  oval(0,1,45,9,'#49672c48')
  for(let i=0;i<7;i++)oval(-30+i*10,-3,16,6,i%2?'#92ba38':'#c9d940','#658433',2,Math.sin(i)*.42)
  ctx.rotate(Math.sin(t*.021)*a*.085)
  path('M0 -83C-30 -83-60-1 0-3C59-1 29-83 0-83Z',grad(-85,-2,'#fffde5','#fff4bc','#ffbf6d'),'#8a5435',3.5)
  for(let [x,y,r,c] of [[-14,-57,7,'#ff9367'],[13,-63,5,'#7cd7b3'],[15,-30,10,'#fe9461'],[-12,-18,6,'#6bcfa9'],[-28,-36,4,'#61ceac']])oval(x,y,r,r,c)
  path('M-21 -47Q-17 -71-4 -72',null,'#fffcef',4)
  if(warm>.17)path('M0-82L-7-66 3-59 -6-49',null,'#805139',3)
  if(warm>.52)path('M-6-49L-20-38 -32-43M-6-49 6-39 16-48 29-42',null,'#805139',3)
  if(warm>.77){oval(0,-44,22,10,'#604431');for(let j of [-1,1]){oval(10*j,-43,5,6,'white');oval(j*10,-43,2.7,4,'#303929')}}
  for(let j of [-1,1])star(j*43,-52+Math.sin(t*.003+j)*12,9+Math.sin(t*.005+j)*3,'#fffde2')
 })
}
function drawTree(o,t){
 if(o.born>t)return
 const age=t-o.born,u=clamp(age/1270,0,1)
 place(o.x*W,o.y*H,S*(u+.13*Math.sin(u*PI)),()=>{
  oval(0,2,51,9,'#33592539')
  ctx.rotate(.035*Math.sin(t*.002)+.014*Math.sin(t*.0049))
  path('M-19 0Q-9-33-14-66L-44-97 -33-99 -8-80 -6-123 10-121 12-73 38-90 41-79 12-49Q10-16 22 0Z','#b97638','#794721',3.5)
  path('M-5-4Q1-19-4-47',null,'#efaa5d',4)
  path('M-5-77C-70-37-101-101-63-126C-66-163-34-171-20-164C8-206 57-176 54-148C105-142 88-64 51-73Q15-49-5-77Z',grad(-180,-54,'#cceb45','#76c845','#319353'),'#407038',4)
  path('M-62-124Q-53-162-25-151Q4-192 38-155',null,'#d4f374',8)
  if(t>o.fruit){
   for(const [x,y] of [[-41,-95],[17,-128],[52,-97]])apple(x,y,.36/Math.max(.1,S))
  }
  const fly=clamp((age-1040)/1470,0,1)
  if(age>1040)place(19+(1-fly)*96,-176-90*(1-fly)+Math.sin(t*.005)*2,.84,()=>{
   oval(0,8,26,8,'#c7843e','#7d492d',3)
   oval(0,-10,18,15,'#58c9f2','#32537d',2.6)
   oval(-8,-11,13,6,'#418cdc','#32537d',2.2,fly<1?Math.sin(t*.035):.4)
   path('M16-15 28-10 16-6Z','#ffb941','#914b20',2);oval(8,-15,3,3,'#352b3e')
  })
 })
}
function drawIce(v,t){
 ctx.save()
 ctx.beginPath()
 for(let side of [-1,1])for(let i=0;i<=80;i++){
  const y=.36+.64*(side<0?i:80-i)/80,q=Sketch.water(y,v)
  ctx.lineTo((side<0?q.l-.013:q.r+.013)*W,y*H)
 }
 ctx.closePath();ctx.clip()
 ctx.fillStyle=grad(H*.36,H,'#daf8ffed','#89e2ffed','#c6f7ffed');ctx.fillRect(0,0,W,H)
 for(let i=0;i<32;i++){
  let x=W*(.33+.32*(i*.391%1)),y=H*(.4+.6*(i*.157%1))
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+50*S,y-22*S);ctx.lineWidth=2+i%6
  ctx.strokeStyle='#ffffff8c';ctx.stroke()
  star(x,y,(5+Math.sin(i+t*.004)*4)*S,'#ffffff')
 }
 ctx.restore()
 for(let i=0;i<36;i++){
  const y=(i*.373+t*.000095)%1,x=(i*.618)%1
  place(W*x+8*Math.sin(y*9+i),y*H,S*(i%5?.45:1),()=>{
   for(let j=0;j<3;j++){ctx.rotate(PI/3);path('M-6 0H6',null,'#f9ffff',2.7)}
  })
 }
}
function drawVolcano(o,t){
 const age=t-o.born
 place(o.x*W,o.y*H,S*clamp(age/330,.01,1),()=>{
  oval(0,0,91,13,'#49332741')
  path('M-95-2Q-51-40-32-97L33-97Q54-38 93-2Q9 21-95-2Z',grad(-98,3,'#a1606c','#6f4a87','#524779'),'#50345b',4)
  path('M-54-54L-32-96H32L50-60Q39-79 22-50Q11-38 8-67Q-7-86-21-54Q-31-30-34-62Z','#ff8756','#b54832',3)
  oval(0,-96,34,10,'#f34835','#85324a',3);oval(-1,-97,24,6,'#ffde52')
  if(age<3950)for(let i=0;i<27;i++){
   const u=(age-i*77)/1600
   if(u<0||u>=1)continue
   const x=Math.sin(i*17)*u*130,y=-96-(100+i%5*28)*Math.sin(PI*u)+90*u*u
   star(x,y,(9+i%9)*Math.sin(PI*u),['#ff5554','#ffda43','#ffeeda'][i%3])
  }
 })
}
function drawGate(o,t){
 place(o.x*W,o.y*H,S*clamp((t-o.born)/540,.01,1),()=>{
  oval(0,1,58,9,'#42386848')
  oval(0,-63,54,69,'#ffd87e','#67406c',4)
  oval(0,-63,47,62,grad(-129,0,'#503591','#995aed','#5ed6f3'),'#fff4c4',3)
  for(let i=0;i<24;i++){
   let a=i*.93+t*.002,r=1+(i*11%24)*1.72
   star(Math.cos(a)*r,-63+Math.sin(a)*r*1.32,3+(i%4),'#fff9c3')
  }
  for(let i=0;i<8;i++)star(52*Math.sin(i*PI/4),-63+67*Math.cos(i*PI/4),8+Math.sin(i+t*.005)*3,'#fffdec')
 })
}
function cosmicSky(t){
 ctx.save()
 ctx.fillStyle=grad(0,H,'#161749','#564591','#145e95bd','#31588794')
 ctx.fillRect(0,0,W,H)
 for(let i=0;i<95;i++){
  let x=(i*.7963%1)*W,y=(i*.56792%1)*H
  star(x,y,(2+i%5+Math.sin(t*.003+i))*S,'#fffadc')
 }
 place(W*.21,H*.238,S*1.18,()=>{
  ctx.rotate(-.29)
  oval(0,0,48,48,grad(-45,45,'#ffdc90','#ff997d','#d4608d'))
  path('M-44-14Q-52-17-74-9C-106 9-15 27 57 14Q118 4 52-8',null,'#ffde9e',8)
  path('M-35-21Q-21-44 11-39',null,'#fff3bc',5)
 })
 for(let i=0;i<4;i++){
  const u=(t*.000042+i*.26)%1
  place(W*(1.13-u*1.26),H*(.26+i*.04)+Math.sin(t*.002+i)*13*S,S*(i===0?1.4:.84),()=>{
   ctx.scale(-1,1);ctx.rotate(.12*Math.cos(t*.003+i));friend('fish')
  })
 }
 ctx.restore()
}
function meadowArt(g,v,t){
 if(g.iceActive(t))drawIce(v,t)
 for(let o of g.trees)drawTree(o,t)
 if(g.volcano)drawVolcano(g.volcano,t)
 if(g.portal)drawGate(g.portal,t)
 for(const e of g.eggs)drawEgg(e,t)
 const x=.091*W,y=.788*H
 if(g.zone==='reef'&&!g.cosmos){anemone(g,x,y,t);return}
 place(x,y,S,()=>{
  ctx.rotate(.09*Math.sin(t*.002))
  path('M0 0Q-9-29 2-52',null,'#4a862f',4)
  oval(-7,-13,12,5,'#85c935','#4a862f',2,.55)
  oval(2,-52,6,6,'#ffbf52')
  for(let i=0;i<22;i++){
   const a=i*TAU/22,r=g.breeze>t?6:21+Math.sin(i*3)*4
   ctx.beginPath();ctx.moveTo(2,-52);ctx.lineTo(2+r*Math.cos(a),-52+r*Math.sin(a))
   ctx.strokeStyle='#fffcec';ctx.lineWidth=1.6;ctx.stroke()
   oval(2+r*Math.cos(a),-52+r*Math.sin(a),4,4,'#fffdf0dd')
  }
 })
 for(let o of g.puffs){
  let u=(t-o.born)/2650
  if(u<0||u>1)continue
  ctx.save();ctx.globalAlpha=Math.min(1,(1-u)*4)
  place(x+W*u*o.speed*.81,y-52*S-H*u*.52+Math.sin(o.phase+u*7)*u*93*S,S,()=>{
   ctx.rotate(o.phase*.48+u*4);path('M0 0V14M-7-5 0 0 7-5M0 0V-8',null,'white',2.5)
  });ctx.restore()
 }
}
function familyArt(g,t){
 for(const b of g.babies){
  const age=t-b.born
  place(b.x*W,b.y*H,.49*Sketch.flightScale(b,viewport())*clamp(age/560,.01,1),()=>{
   ctx.scale(b.face,1)
   dino(0,0,t*.02,b.walk,b.bounce>t,b.bounce>t?'wow':'',!!b.air)
   place(0,-138*S,S,()=>{
    path('M0 0Q-44-28-32 4Q-43 30 0 6Q46 32 30 2Q47-25 0 0Z',['#ff86ae','#71dcff','#ffcc50','#b7a1ff','#74e2ce'][(b.id-1)%5],'#843c52',3)
    oval(0,5,9,9,'#ffd940','#953461',2)
   })
  })
  if(g.share&&t-g.share.born<900){
   const s=g.share,u=(t-s.born)/900
   apple(mix(s.x,b.x,u)*W,mix(s.y,b.y,u)*H-(28+97*Math.sin(u*PI))*S,.52*(1-u*.86))
  }
 }
 if(g.warp>t){
  const u=1-(g.warp-t)/1050
  for(let i=0;i<24;i++){
   const a=i*TAU/24,r=u*W
   star(W*.5+Math.cos(a)*r,H*.5+Math.sin(a)*r,24*S*Math.sin(u*PI),'#fff4c6')
  }
 }
}
function actor(g,t){
 const d=g.dino,joy=t<g.joy||!!g.flight,asleep=g.mood==='sleep',sulk=g.mood==='pout'
 const skating=g.trip?.skating
 if(sulk)ctx.scale(-1,1)
 if(g.leap>t)ctx.translate(0,-64*S*Math.sin((g.leap-t)/950*PI))
 if(skating)ctx.rotate(.17*Math.sin(t*.008))
 if(g.tickle>t&&!sulk)ctx.rotate(.12*Math.sin(t*.022))
 if(asleep){ctx.scale(1,.67+.03*Math.cos(t*.002))}
 if(g.mood==='peek'){
  const u=clamp((t-g.peeked)/2800,0,1)
  ctx.translate(42*S*Math.sin(u*PI),-29*S*Math.max(0,Math.sin((u-.37)*PI*2)))
  ctx.rotate(.22*Math.sin(u*PI))
 }
 dino(0,0,t*.016,d.walk&&!skating,joy&&!sulk,asleep?'sleep':sulk?'pout':joy?'':t<g.surprise?'wow':g.umbrella?'rain':g.wait?'wait':'',!!d.air)
 if(asleep){
  const size=S*(14+Math.cos(t*.003)*8)
  oval(77*S,-102*S,size,size,'#cdeeffa6','white',1.8)
  oval(77*S+size*.3,-102*S-size*.42,size*.19,size*.19,'white')
  place(47*S,-164*S,S,()=>path('M0 0H13L0 14H13M19-18H38L19 1H38',null,'#fffcef',4.7))
 }
 if(sulk)place(-40*S,-135*S,S,()=>path('M0-10Q0 0-10 0M10 0Q0 0 0-10M10 9Q0 9 0 20M-10 9Q0 9 0 20',null,'#e86145',5))
}
function eggGuide(t){
 const u=(t%3500)/3500,a=TAU*Math.min(1,u*1.4)
 const x=W*.49,y=H*.265,r=Math.min(H*.054,W*.084,44*S)
 ctx.save()
 ctx.setLineDash([5,6]);ctx.beginPath();ctx.arc(x,y,r,0,TAU)
 ctx.strokeStyle='#6d703d8c';ctx.lineWidth=5;ctx.stroke()
 ctx.strokeStyle='#fffef1';ctx.lineWidth=3;ctx.stroke();ctx.setLineDash([])
 ctx.beginPath();ctx.arc(x,y,r,0,a);ctx.strokeStyle='#ffc32f';ctx.lineWidth=4;ctx.stroke()
 star(x+Math.cos(a)*r,y+Math.sin(a)*r,10,'#fffced')
 ctx.restore()
}

const balloonPaint=[
 ['#ffbf90','#ff6a65','#d83758','#912e41'],
 ['#adf6ff','#50c8fc','#4180d8','#285983'],
 ['#fff7a0','#ffcf41','#f09220','#a45925'],
 ['#e9ccff','#c493ff','#9456db','#6d399b'],
 ['#adfff3','#4cdab3','#18a495','#1b6863'],
 ['#fff1eb','#ff9fce','#e5589c','#9b3260']
]
function drawFlights(g,t){
 if(!g.balloons.length)return
 const riders=new Map(g.riders().map(o=>[o.id,o]))
 const held=g.grab?.moved?g.grab:null
 const balls=held?.b?[...g.balloons.filter(b=>b!==held.b),held.b]:g.balloons
 for(const b of balls){
  const o=riders.get(b.owner),x=b.x*W,y=b.y*H,r=b.radius||44*S
  const sway=Math.cos(t*.002+b.id)*r*.13
  const size=o?Sketch.flightScale(o,viewport()):1
  const endX=o?o.x*W+o.face*(o.id?9:17)*S*size:x+sway
  const endY=o?o.y*H-(o.id?23:49)*S*size:y+r*2.1
  ctx.save();ctx.beginPath();ctx.moveTo(x,y+r*.95)
  ctx.bezierCurveTo(x+sway,y+r*1.55,endX-sway*2,endY-r*.44,endX,endY)
  ctx.strokeStyle='#fff6d8';ctx.lineWidth=Math.max(2.7,S*4);ctx.stroke()
  ctx.strokeStyle='#764b3b';ctx.lineWidth=Math.max(1.3,S*2.15);ctx.stroke()
  ctx.restore()
 }
 for(const b of balls){
  const r=b.radius||44*S,s=clamp((t-b.born)/240,.1,1),[hi,mid,lo,edge]=balloonPaint[b.color]
  const heldBall=held?.b===b
  place(b.x*W,b.y*H,r/45*s*(heldBall?1.08:1),()=>{
   ctx.rotate(.075*Math.sin(t*.002+b.id))
   path('M0 47L-7 59Q0 62 7 59Z',mid,edge,3)
   path('M0 51C-41 46-64-17-31-43Q0-68 31-43C64-17 41 46 0 51Z',grad(-53,51,hi,mid,lo),heldBall?'#fffdeb':edge,heldBall?5:3.1)
   oval(-21,-25,6,13,'#fff9e6',null,0,.64);oval(-29,-7,3,4,'#fff5de')
   if(b.color%3===0)star(16,6,13,'#fff4b7')
   else if(b.color%3===1)path('M2 6C-9-6 4-14 12-5C21-14 34-6 21 7L12 16Z','#fff5ef')
   else{oval(-9,2,3,5,edge);oval(13,2,3,5,edge);path('M-4 11Q2 19 8 11',null,edge,3)}
  })
 }
 const target=held?.over
 if(target){
  const size=Sketch.flightScale(target,viewport())
  const x=target.x*W,y=target.y*H-(target.id?35:69)*S*size,r=(target.id?62:98)*S*size
  ctx.save();ctx.setLineDash([9,6]);ctx.beginPath();ctx.arc(x,y,r,0,TAU)
  ctx.strokeStyle='white';ctx.lineWidth=4;ctx.stroke();ctx.restore()
  star(x+r*.72,y-r*.75,16*S,'#ffe34b')
 }
}
