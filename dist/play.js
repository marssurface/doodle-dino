// A stroke is interpreted in the world where it lands. All stored points use
// viewport fractions so a rotation doesn't clear the child's drawing.
(function(root){
const bound=(v,l,h)=>Math.max(l,Math.min(v,h)),lerp=(a,b,s)=>a+(b-a)*s
const dist=(a,b,v)=>Math.hypot((a.x-b.x)*v.w,(a.y-b.y)*v.h)
const banks=[[.355,.435,.56],[.42,.413,.54],[.48,.365,.51],[.56,.427,.56],[.615,.432,.555],[.69,.36,.5],[.76,.386,.55],[.85,.45,.57],[.93,.423,.55],[1,.383,.535]]
// Trace the waterline in each illustrated background in normalized space.
const rivers={
 reef:[[.315,.502,.532],[.354,.45,.49],[.38,.478,.552],[.449,.411,.484],[.485,.42,.495],[.553,.469,.58],[.624,.413,.56],[.695,.36,.549],[.754,.34,.577],[.846,.312,.657],[1,.335,.67]],
 glade:[[.38,.49,.513],[.408,.472,.535],[.445,.425,.48],[.478,.456,.521],[.514,.481,.543],[.57,.406,.502],[.602,.399,.516],[.65,.442,.57],[.693,.465,.59],[.743,.406,.552],[.828,.352,.541],[.9,.384,.586],[1,.372,.622]]
}
const meadowBanks=banks
function water(y,v){
 const banks=rivers[v.zone]||meadowBanks
 const i=Math.max(1,banks.findIndex(b=>y<=b[0])<0?banks.length-1:banks.findIndex(b=>y<=b[0]))
 const a=banks[i-1],b=banks[i],k=bound((y-a[0])/(b[0]-a[0]),0,1)
 const edge=j=>.5+(lerp(a[j],b[j],k)-.5)*v.zoom
 return {l:edge(1),r:edge(2),x:(edge(1)+edge(2))/2}
}
function describe(points,v){
 let l=1,t=1,r=0,b=0,length=0,turns=0,dy=0,topX=0
 for(let i=0;i<points.length;i++){
  const p=points[i]
  l=Math.min(l,p.x);r=Math.max(r,p.x);b=Math.max(b,p.y)
  if(p.y<t){t=p.y;topX=p.x}
  if(i){
   length+=dist(points[i-1],p,v)
   const d=(p.y-points[i-1].y)*v.h
   if(Math.abs(d)>.6){if(d*dy<0)turns++;dy=d}
  }
 }
 const x=(l+r)/2,y=(t+b)/2,w=(r-l)*v.w,h=(b-t)*v.h,size=Math.max(w,h)
 const start=points[0],end=points.at(-1),gap=dist(start,end,v)
 const loop=size>=14&&Math.min(w,h)>size*.36&&gap<size*.66&&length>size*2.05&&length<size*5.1
 const peak=(topX-l)/(r-l||1)
 const roof=w>Math.max(28,52*v.s)&&h>w*.23&&h<w*1.4&&peak>.21&&peak<.79&&
    Math.abs(start.x-end.x)*v.w>w*.79&&Math.min(start.y-t,end.y-t)*v.h>h*.56&&turns<=3
 const {l:left,r:right}=water(y,v)
 const river=y>=.365&&x>left-.018&&x<right+.018
 const across=l<=left+.02&&r>=right-.02&&w>=v.w*.078&&y>=.41&&y<.895&&
    Math.abs(start.x-end.x)*v.w>w*.72&&h<w*.84
 return {x,y,l,t,r,b,w,h,size,length,gap,turns,loop,roof,river,across}
}
function classify(pts,v,dino){
 const a=describe(pts,v),{x,y,size,loop,river,roof,across}=a
 const near=dist(a,{x:dino.x,y:dino.y-76*v.s/v.h},v)<84*v.s+5
 let type
 if(size<13)type=near?'hug':y<.36?'star':river?'splash':'seed'
 else if(loop){
  type=near?'balloon':y<.36?'sun':river?'bubbles':'apple'
 }else if(roof&&(!across||a.h>a.w*.4))type='roof'
 else if(across)type='bridge'
 else if(y<.37)type='cloud'
 else if(river)type='fish'
 else type=near&&size<60*v.s?'hug':'garden'
 return {...a,type}
}
function deck(pts,v,a){
 const {l,r}=water(a.y,v)
 const left=Math.max(.08,Math.min(a.l,l-.036)),right=Math.min(.92,Math.max(a.r,r+.036))
 let out=Array.from({length:41},(_,i)=>{
  const x=lerp(left,right,i/40)
  const p=pts.reduce((best,p)=>Math.abs(p.x-x)<Math.abs(best.x-x)?p:best)
  return {x,y:bound(p.y,.405,.84)}
 })
 for(let j=0;j<7;j++)out=out.map((p,i)=>({x:p.x,y:(2*p.y+(out[i-1]||p).y+(out[i+1]||p).y)*.25}))
 return out
}
class World{
 constructor(){
  this.dino={x:.213,y:.638,side:-1,face:1}
  this.fruits=[{x:.792,y:.639,born:-5000,side:1}]
  this.plants=[];this.fx=[];this.lines=[];this.sun=null;this.cloud=null;this.roof=null;this.bridge=null
  this.rain=0;this.rainbow=0;this.joy=0;this.surprise=0;this.umbrella=false;this.trip=null
  this.night=false;this.stars=[];this.taps=0;this.buddy=null;this.changed=-1000;this.bags={};this.count=0;this.wait=false;this.flight=null;this.message='';this.until=0
 }
 say(s,t,d=2900){this.message=s;this.until=t+d}
 effect(type,x,y,t,life=1800){
  this.fx.push({type,x,y,born:t,life,seed:Math.random()})
  if(this.fx.length>40)this.fx.shift()
 }
 plant(x,y,t,bloom=false){
  let p={x:bound(x,.025,.975),y:bound(y,.42,.89),born:t,bloom:bloom?t+220:0,color:Math.random()}
  this.plants.push(p)
  this.plants=this.plants.slice(-48)
  return p
 }
 bloom(t){
  for(let p of this.plants)if(!p.bloom)p.bloom=t+160+Math.random()*550
 }
 shower(t){
  this.rain=t+8200
  this.bloom(t+420)
  for(let i=0;i<6;i++)this.plant((i%2?.64:.06)+Math.random()*.23,.66+Math.random()*.16,t+290+i*135,true)
  if(this.sun)this.rainbow=t+7200
 }
 clear(t){
  if(this.rain>t||this.cloud){this.rainbow=t+8500;this.effect('butterflies',.5,.62,t,3200)}
  this.cloud=null;this.rain=0;this.umbrella=false;this.bloom(t)
 }
 // Two adjoining short strokes can also span the stream.
 extend(points,v,a,t){
  if(a.y<.405||a.y>.89||a.w<a.h*.86||a.loop||a.size<9)return null
  const k=Math.max(16,22*v.s)
  for(const other of this.lines.slice().reverse()){
   if(t-other.t>6000)break
   for(const end of [0,1])for(const start of [0,1]){
    const first=end?other.points.slice().reverse():other.points
    const second=start?points.slice().reverse():points
    if(dist(first.at(-1),second[0],v)>k)continue
    const joined=first.concat(second),candidate=describe(joined,v)
    if(candidate.across&&!candidate.loop)return {points:joined,a:{...candidate,type:'bridge'}}
   }
  }
  this.lines.push({points,t});this.lines=this.lines.slice(-5)
 }
 // Keep the drawing in the child's proportions. Normalize only its overall
 // size, and use the point nearest the middle as the face's attachment.
 makeBuddy(pts,a,v,t){
  const anchor=pts.reduce((best,p)=>dist(a,p,v)<dist(a,best,v)?p:best)
  const unit=Math.max(1,a.size),line=[]
  for(let i=0;i<Math.min(180,pts.length);i++){
   let p=pts[Math.round(i*(pts.length-1)/(Math.min(180,pts.length)-1))]
   line.push({x:(p.x-anchor.x)*v.w/unit,y:(p.y-anchor.y)*v.h/unit})
  }
  this.buddy={...anchor,born:t,original:unit,line,span:bound(unit/v.s,68,139),
   style:this.drawFrom('shapes',['bunny','bird','bug']),party:t+850,path:null}
  this.effect('heart',anchor.x,anchor.y,t+300,1150)
  this.say('它醒啦！再画条路让它跑',t,4600)
  this.joy=t+900
 }
 follow(pts,v,t){
  let o=this.buddy
  if(!o)return
  const path=[{x:o.x,y:o.y,at:0}],step=Math.max(1,Math.ceil(pts.length/260))
  let length=0
  for(let i=0;i<pts.length+step-1;i+=step){
   const p=pts[Math.min(i,pts.length-1)]
   const q={x:bound(p.x,.065,.935),y:bound(p.y,.145,.823)}
   const gap=dist(q,path.at(-1),v)
   if(gap>.1){length+=gap;path.push({...q,at:length})}
  }
  if(!length)return
  o.path={path,length,born:t,duration:bound(length/(.32*v.s),900,4100)}
 }
 setNight(n,t){
  this.night=n;this.changed=t;this.stars=[];this.taps=0
  this.sun=null;this.cloud=null;this.rain=0;this.rainbow=0;this.umbrella=false
  this.joy=t+1200
  this.say(n?'天黑啦！在夜空画出你的星座':'早上好！小花醒啦',t,4000)
  if(!n){this.bloom(t);this.effect('butterflies',.45,.61,t,2660)}
 }
 makeStars(pts,v,t){
  let last=pts[0],nodes=[last]
  for(const p of pts)if(dist(last,p,v)>Math.max(21,29*v.s)){nodes.push(p);last=p}
  if(dist(last,pts.at(-1),v)>8)nodes.push(pts.at(-1))
  const end=pts.at(-1),x=bound(end.x,.08,.92)
  const flower={x:x<.5?Math.min(x,.286):Math.max(x,.714),y:.69+Math.random()*.08}
  this.stars.push({nodes:nodes.slice(0,50),born:t,flower,end})
  this.stars=this.stars.slice(-6)
  this.say('星星落到哪儿，哪里就开花',t,2350)
 }
 companions(v,t){
  const o=this.buddy
  if(o?.path){
   const {path,born,length,duration}=o.path
   const u=bound((t-born)/duration,0,1),pos=length*u
   const i=Math.min(path.length-1,Math.max(1,path.findIndex(p=>p.at>=pos)))
   const a=path[i-1],b=path[i],f=(pos-a.at)/(b.at-a.at)
   o.x=lerp(a.x,b.x,f);o.y=lerp(a.y,b.y,f);o.facing=Math.sign(b.x-a.x)
   if(u>=1){
    o.path=null;o.party=t+700
    let river=water(o.y,v)
    if(o.y>.37&&o.x>=river.l&&o.x<=river.r){
     this.effect('ripple',o.x,o.y,t,1000);this.effect('splash',o.x,o.y,t,1300)
    }else if(o.y>.37){
     this.plant(o.x,o.y,t,true)
    }else this.effect('star',o.x,o.y,t,1350)
    if(dist(o,{x:this.dino.x,y:this.dino.y-65*v.s/v.h},v)<120*v.s){
     this.joy=t+1400;this.effect('heart',o.x,o.y,t,1550)
    }
   }
  }
  for(const star of this.stars)if(!star.landed&&t-star.born>=1470){
   star.landed=true;const {x,y}=star.flower
   this.plant(x,y,t,true);this.effect('star',x,y,t,950)
  }
 }
 stroke(points,v,t){
  if(!points.length)return
  let a=classify(points,v,this.dino)
  if(!['sun','cloud','bridge','roof','apple','balloon','bubbles'].includes(a.type)){
   const match=this.extend(points,v,a,t)
   if(match){points=match.points;a=match.a}
  }
  const {type,x,y}=a,d=this.dino,shore=x<water(y,v).x?-1:1
  this.count++
  this.effect('spark',x,y,t,640)
  this.surprise=t+570
  this.say('',t,0)
  const tap=a.size<13,pet=this.buddy
  if(tap&&this.night&&dist(a,{x:.819,y:.239},v)<Math.max(34,61*v.s)){
   this.setNight(false,t);return 'day'
  }
  if(tap&&this.sun&&dist(a,this.sun,v)<Math.max(32,66*v.s)){
   this.setNight(true,t);return 'night'
  }
  if(tap&&pet&&dist(pet,a,v)<Math.max(28,47*v.s)&&!(this.night&&y<.36)){
   pet.style=this.drawFrom('shapes',['bunny','bird','bug']);pet.party=t+1240
   this.effect('heart',pet.x,pet.y,t,1470);this.joy=t+780
   this.say('换个模样！画条线带我去玩吧',t);return 'costume'
  }
  if(this.night&&y<.365){
   this.makeStars(points,v,t)
   if(!tap)this.follow(points,v,t)
   return 'constellation'
  }
  if(type==='star'){
   this.taps=t-(this.tapTime||0)<3400?this.taps+1:1;this.tapTime=t
   if(this.taps>=3){this.setNight(true,t);return 'night'}
  }else this.taps=0
  if(pet&&!tap)this.follow(points,v,t)
  const creek=water(y,v)
  const halfBridge=a.l<creek.l&&a.r>=creek.l||a.l<=creek.r&&a.r>creek.r
  if(type==='garden'&&a.size>=20&&(!halfBridge||pet)){
   if(!pet){
    this.lines=this.lines.filter(line=>line.points!==points)
    this.makeBuddy(points,a,v,t)
    return 'buddy'
   }
   this.say('它在追你的线！点点它呢？',t)
   return 'chase'
  }
  switch(type){
   case 'sun':{
    const rainbow=this.rain>t
    this.clear(t);this.sun={x:bound(x,.08,.92),y:bound(y,.145,.325),born:t}
    this.joy=t+1250
    this.say(rainbow?'太阳和雨，变出一道彩虹！':'点一下太阳，猜猜谁会来？',t)
    break
   }
   case 'cloud':
    this.cloud={x:bound(x,.09,.91),y:bound(y,.165,.32),born:t}
    this.shower(t)
    this.say(this.sun?'太阳雨！看看彩虹下面…':this.roof?'下雨啦，快跑去小屋！':'下雨啦！画个尖屋顶吧',t)
    break
   case 'roof':{
    const ground=bound(Math.max(y+.06,.61),.57,.78)
    const side=shore!==d.side&&!this.bridge?d.side:shore
    const rx=side===-1?bound(x,.16,.29):bound(x,.71,.84)
    this.roof={x:rx,y:ground,born:t,side}
    if(this.rain>t){this.rain=Math.min(this.rain,t+3500);this.rainbow=this.rain+6300}
    this.say(this.rain>t?'有地方躲雨啦！':'小屋搭好了，试试画朵云',t)
    break
   }
   case 'bridge':
    this.bridge={path:deck(points,v,a),born:t};this.lines=[]
    this.say('桥搭好啦！过河去看看',t)
    if(!this.fruits.some(f=>f.side!==d.side))this.fruits.push({x:d.side<0?.79:.21,y:.64,born:t,side:-d.side})
    break
   case 'balloon':{
    this.trip=null;this.flight={from:{...d},to:d.side<0?.75:.25,born:t,side:-d.side}
    this.say('呼，气球带我飞起来啦！',t);break
   }
   case 'apple':
    this.fruits.push({x:bound(x,.066,.934),y:bound(y+.04,.47,.845),side:shore,born:t})
    this.fruits=this.fruits.slice(-8)
    this.say(shore!==d.side&&!this.bridge?'香香的苹果！怎么过河呢？':'咦，谁画了个苹果？',t)
    break
   case 'bubbles':case 'splash':case 'fish':{
    const many=this.fx.filter(e=>e.type==='bubbles'||e.type==='splash').length>=1
    this.effect('ripple',x,y,t,1250)
    const visitor=this.drawFrom('river',['fish','duck','frog'])
    this.effect(type==='bubbles'?'bubbles':'splash',x,y,t,2250)
    this.effect(visitor,x,y,t+210,visitor==='fish'?1830:2980)
    if(many)this.effect('splash',x,y,t+440,1160)
    this.say(many?'又有新朋友来了！':type==='bubbles'?'泡泡里藏着谁？':'再碰一下水面呢？',t,1850)
    this.joy=t+820;break
   }
   case 'seed':case 'garden':{
    const count=type==='seed'?1:bound(Math.round(a.length/(35*v.s)),2,10)
    const near=this.plants.find(p=>dist(p,a,v)<38*v.s+9)
    if(near&&!near.bloom)near.bloom=t+55
    for(let i=0;i<count;i++){
     const p=points[Math.round(i*(points.length-1)/Math.max(count-1,1))],edge=water(p.y,v)
     if((p.x>edge.l&&p.x<edge.r)||p.y<.363)continue
     this.plant(p.x,p.y,t+i*55,!!near||this.rain>t||!!this.sun||i%2===1)
    }
    if(near||this.rain>t||this.sun||count>2)this.effect(this.drawFrom('garden',['butterflies','bee','petals']),x,y,t+300,2400)
    else this.effect('leaves',x,y,t,950)
    this.say(near?'花开了！谁来了？':this.rain>t||this.sun?'花儿长出来啦！':'在天上涂一涂，给小芽浇水吧',t)
    break
   }
   case 'star':
    this.effect(this.drawFrom('sky',['star','petals','heart']),x,y,t,1800);this.joy=t+630
    this.say(this.taps===1?'再点两下天空试试？':'再点一下，天要变了！',t,2650);break
   case 'hug':
    this.effect(this.drawFrom('hug',['heart','star','butterflies']),d.x,d.y-110*v.s/v.h,t,1580)
    this.joy=t+1300;this.say('咯咯咯，好痒呀！',t,1900);break
  }
  return type
 }
 drawFrom(group,choices){
  const bag=this.bags[group]??={items:[],last:null}
  if(!bag.items.length){
   bag.items=choices.slice()
   for(let i=bag.items.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[bag.items[i],bag.items[j]]=[bag.items[j],bag.items[i]]
   }
   if(bag.items.at(-1)===bag.last&&bag.items.length>1)bag.items.unshift(bag.items.pop())
  }
  return bag.last=bag.items.pop()
 }
 update(v,t,manual=false){
  this.companions(v,t)
  const d=this.dino,dt=bound(t-(this.lastTime||t),0,65)
  this.lastTime=t;this.fx=this.fx.filter(e=>t-e.born<e.life)
  this.lines=this.lines.filter(l=>t-l.t<6000)
  if(this.rain&&t>this.rain)this.clear(t)
  const rain=this.rain>t
  d.walk=false;this.wait=false
  if(this.flight&&!manual){
   const f=this.flight,u=bound((t-f.born)/3200,0,1),s=u*u*(3-2*u)
   d.x=lerp(f.from.x,f.to,s);d.y=lerp(f.from.y,.64,s)-.22*Math.sin(u*Math.PI)
   d.face=f.side;d.side=d.x>.5?1:-1
   if(u===1){this.flight=null;this.joy=t+700;this.effect('heart',d.x,d.y-.12,t)}
   return
  }
  if(this.trip&&!manual){
   const trip=this.trip,u=bound((t-trip.born)/2280,0,1)
   let p=u*(trip.path.length-1),i=Math.min(trip.path.length-2,Math.floor(p))
   const a=trip.path[i],b=trip.path[i+1]
   d.x=lerp(a.x,b.x,p-i);d.y=lerp(a.y,b.y,p-i);d.face=trip.side;d.walk=true;d.side=d.x>.5?1:-1
   if(u===1){this.trip=null;this.joy=t+570}
   return
  }
  const house=this.roof
  this.umbrella=!manual&&rain&&(!house||(house.side!==d.side&&!this.bridge))
  const f=this.fruits.slice().reverse().find(f=>!f.eat&&(f.side===d.side||this.bridge))
  let goal=rain&&house&&!this.umbrella?house:f
  if(this.umbrella)goal={x:d.side<0?.164:.836,y:.706,side:d.side}
  else if(!manual&&!goal&&this.fruits.some(f=>!f.eat)){
   this.wait=true;d.face=-d.side
  }
  for(const fruit of this.fruits)if(fruit.eat&&t-fruit.eat>330&&!fruit.gone){
   fruit.gone=true;this.effect('heart',d.x,d.y-114*v.s/v.h,t);this.joy=t+1300
   this.say(this.drawFrom('yum',['啊呜，真甜！','再画个苹果好吗？','嗝！肚子圆滚滚的']),t,2000)
   this.sound='eat'
  }
  this.fruits=this.fruits.filter(f=>!f.gone)
  if(manual){this.umbrella=false;this.wait=false;return}
  if(!goal)return
  const crossing=goal.side!==d.side&&this.bridge
  if(crossing){
   if(t-this.bridge.born<370)return
   const deck=d.side<0?this.bridge.path:this.bridge.path.slice().reverse()
   const start=deck[0],end=deck.at(-1),path=[]
   for(let i=0;i<10;i++)path.push({x:lerp(d.x,start.x,i/10),y:lerp(d.y,start.y,i/10)})
   path.push(...deck)
   for(let i=1;i<=7;i++)path.push({x:lerp(end.x,goal.side<0?.245:.755,i/7),y:lerp(end.y,.64,i/7)})
   this.trip={path,born:t,side:goal.side}
   return
  }
  const bite=goal===f,face=goal.x>=d.x?1:-1
  const dest={x:bound(goal.x-(bite?face*46*v.s/v.w:0),.117,.883),y:goal.y}
  if(bite&&Math.abs(goal.x-d.x)*v.w<54*v.s)dest.x=d.x
  const l=dist(dest,d,v),speed=Math.max(.15,v.s*(rain?.36:.275))
  if(l>3){
   if(Math.abs(dest.x-d.x)*v.w>2)d.face=dest.x<d.x?-1:1
   const m=Math.min(1,dt*speed/l)
   d.x=lerp(d.x,dest.x,m);d.y=lerp(d.y,dest.y,m);d.walk=true
  }else if(bite&&t-goal.born>440&&!goal.eat){goal.eat=t;d.face=face}
  else if(goal===house){d.face=-d.side;this.joy=Math.max(this.joy,house.born+1100)}
 }
 erase(p,v,t){
  const n=q=>dist(p,q,v)<Math.max(25,45*v.s)
  let removed=false
  if(this.buddy&&dist(this.buddy,p,v)<Math.max(32,this.buddy.span*v.s*.57)){
   this.buddy=null;removed=true
  }
  const left=this.stars.filter(s=>!s.nodes.some(n))
  if(left.length!==this.stars.length){this.stars=left;removed=true}
  for(let k of ['sun','cloud','roof']){
   const o=this[k]
   if(o&&(n(o)||(k==='roof'&&Math.abs(p.x-o.x)*v.w<125*v.s&&p.y<=o.y&&p.y>o.y-264*v.s/v.h))){
    if(k==='cloud')this.rain=0
    this[k]=null;removed=true
   }
  }
  if(this.bridge?.path.some(n)){
   this.bridge=null;this.trip=null;this.lines=[]
   if(!this.dino.air){this.dino.x=this.dino.side<0?.245:.755;this.dino.y=.637}
   this.effect('ripple',p.x,p.y,t);removed=true
  }
  for(let k of ['plants','fruits']){
   const before=this[k].length
   this[k]=this[k].filter(o=>!n(o)&&!n({x:o.x,y:o.y-36*v.s/v.h}))
   removed=removed||before!==this[k].length
  }
  if(this.flight&&n({x:this.dino.x,y:this.dino.y-180*v.s/v.h})){
   this.flight=null;this.dino.x=this.dino.side<0?.22:.78;this.dino.y=.64;removed=true
  }
  if(removed){this.until=0;this.effect('spark',p.x,p.y,t,500)}
  return removed
 }
}
const api={World,water,describe,classify}
if(typeof module!=='undefined')module.exports=api
else root.Sketch=api
})(globalThis)
