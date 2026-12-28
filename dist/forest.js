// The meadow's persistent residents and the short-lived things that happen to them.
(function(root){
const base=typeof module!=='undefined'?require('./journey.js'):root.Sketch
const {water,describe}=base
const limit=(n,a,b)=>Math.max(a,Math.min(n,b))
const distance=(p,q,v)=>Math.hypot((p.x-q.x)*v.w,(p.y-q.y)*v.h)
const ground=(p,v)=>{
 const shore=water(p.y,v),side=p.x<shore.x?-1:1
 return {x:side<0?limit(p.x,.105,shore.l-.078):limit(p.x,shore.r+.08,.895),y:limit(p.y,.46,.8),side}
}
function gesture(points,v){
 const a=describe(points,v),{loop,x,y,w,h,river}=a
 if(a.size<17)return ''
 let angle=0,prev
 for(const p of points){
  const dx=(p.x-x)*v.w,dy=(p.y-y)*v.h
  if(Math.hypot(dx,dy)<.075*a.size)continue
  const th=Math.atan2(dy,dx)
  if(prev!==undefined)angle+=Math.atan2(Math.sin(th-prev),Math.cos(th-prev))
  prev=th
 }
 if(Math.abs(angle)>Math.PI*2.72&&Math.min(w,h)>a.size*.4)return 'portal'
 if(y<.365)return ''
 if(river&&a.turns>=3&&!loop&&a.length>1.42*w&&w>19&&h>12)return 'ice'
 if(river)return ''
 if(loop&&h>1.32*w&&h<2.5*w)return 'egg'
 if(!loop&&h>2.1*w&&points.at(-1).y<points[0].y-.055)return 'tree'
 if(loop&&w>35&&h>w*.45){
  const top=points.filter(p=>p.y<a.t+.22*h/v.h)
  const low=points.filter(p=>p.y>a.b-.16*h/v.h)
  if(top.every(p=>Math.abs(p.x-x)*v.w<w*.24)&&low.length>points.length*.23)return 'volcano'
 }
 return ''
}
class Forest extends base.Journey{
 constructor(){
  super()
  this.eggs=[{x:.728,y:.495,born:-6000,warm:0}]
  this.portal=null;this.cosmos=false;this.trees=[]
  this.ice=0;this.shake=0;this.lastAct=null;this.quiet=0;this.mood=''
  this.touchCount=0;this.lastTouch=-9000;this.puffs=[];this.dirty=false
 }
 activity(t){
  this.lastAct=t;this.mood='';this.dirty=true
 }
 setNight(n,t){
  if(!n)this.cosmos=false
  super.setNight(n,t)
 }
 get egg(){return this.eggs.at(-1)}
 warm(t){
  let changed=false
  for(const e of this.eggs)if(!e.warm){
   e.warm=Math.max(1,t);changed=true
   this.effect('star',e.x,e.y-.03,t,1500)
  }
  if(changed)this.say('咔嚓！听，蛋壳里有声音…',t,2200)
 }
 nest(loc,v){
  const taken=[...this.eggs,...this.babies,this.dino]
  const free=p=>taken.every(o=>distance(o,p,v)>(o===this.dino?117:85)*v.s)
  if(free(loc))return loc
  for(let i=1;i<=42;i++){
   const angle=i*2.4,r=(70+30*Math.sqrt(i))*v.s
   const q=ground({x:loc.x+Math.cos(angle)*r/v.w,y:loc.y+Math.sin(angle)*r/v.h},v)
   if(free(q))return q
  }
  return loc
 }
 grow(point,v,t){
  const loc=ground(point,v)
  const tree=this.trees.find(o=>distance(o,loc,v)<61*v.s)
  if(tree)return this.harvest(tree,t)
  this.trees.push({...loc,born:t,fruit:t+2200})
  this.trees=this.trees.slice(-5)
  this.effect('leaves',loc.x,loc.y,t,1200)
  this.say('树长高了！轻点树冠试试',t)
 }
 harvest(tree,t){
  if(t<tree.fruit){
   this.effect('butterflies',tree.x,tree.y-.1,t,1900);this.say('小鸟在等苹果变红',t);return
  }
  tree.fruit=t+4800
  this.fruits.push({x:tree.x,y:tree.y+.017,side:tree.side,born:t,drop:true})
  this.fruits=this.fruits.slice(-8)
  this.effect('leaves',tree.x,tree.y-.08,t,1100)
  this.say(this.baby?'一颗苹果，谁先吃呢？':'扑通！苹果掉下来了',t)
 }
 cast(type,p,v,t,points){
  const loc=ground(p,v)
  this.activity(t);this.count++;this.taps=0;this.surprise=t+630
  this.effect('spark',p.x,p.y,t,660)
  switch(type){
   case 'sun':
    if(this.night)this.setNight(false,t)
    this.clear(t);this.sun={x:limit(p.x,.1,.9),y:limit(p.y,.18,.306),born:t}
    this.say(this.rainbow>t?'看，彩虹！':'阳光照到了草地上',t)
    this.heat(t);break
   case 'rain':
    if(this.night)this.setNight(false,t)
    this.cloud={x:limit(p.x,.12,.88),y:limit(p.y,.18,.3),born:t}
    this.shower(t);this.say('听，小芽在喝水',t);this.waterSeeds(v,t);break
   case 'tree':this.grow(loc,v,t);break
   case 'balloon':this.addBalloon(p,v,t);break
   case 'egg':
    this.eggs.push({...this.nest(loc,v),born:t,warm:0})
    this.say('蛋壳凉凉的，谁能暖暖它？',t,4100)
    if(this.sun&&!this.rain)this.warm(t)
    break
   case 'ice':{
    this.restUntil=0;this.ice=t+16500;this.rain=0;this.cloud=null;this.sun=null;this.rainbow=0;this.umbrella=false
    const side=-this.dino.side
    if(!this.fruits.some(o=>o.side===side))this.fruits.push({x:side===1?.78:.22,y:.66,born:t,side})
    this.say('河结冰啦！小脚丫站得稳吗？',t,3700)
    this.effect('star',.5,.61,t,1800);break
   }
   case 'volcano':
    this.volcano={...loc,born:t};this.signal('shake',v,t)
    this.say('轰隆隆！火山喷出了什么？',t,2900);break
   case 'portal':
    this.portal={...loc,born:t}
    this.say('门那边是什么？点一下看看',t,4100);break
   case 'moon':
    if(!this.night)this.setNight(true,t)
    break
   case 'wind':this.signal('wind',v,t);break
  }
  return type
 }
 heat(t){
  if(this.ice>t){this.ice=0;this.effect('splash',.5,.62,t);this.say('太阳出来，冰融化了！',t)}
  if(this.egg)this.warm(t)
 }
 waterSeeds(v,t){
  // The most recent unwatered seed becomes a tree. Decorative flowers stay small.
  const seed=[...this.plants].reverse().find(p=>p.seed&&!p.watered)
  if(seed){seed.watered=true;this.grow(seed,v,t+790)}
 }
 signal(type,v,t){
  this.activity(t)
  const d=this.dino
  if(type==='clap'){
   this.leap=t+950;this.surprise=t+700
   this.effect('star',d.x,d.y-.12,t,950);this.say('哇！我也会跳！',t,1500)
  }else if(type==='shake'){
   this.shake=t+1200;this.surprise=t+1450;this.leap=t+880
   this.say('地面在晃！',t,1400)
   for(const tree of this.trees)if(tree.fruit<t)this.harvest(tree,t)
  }else if(type==='wind'){
   this.breeze=t+3400;this.joy=t+1500
   this.puffs=Array.from({length:37},(_,i)=>({born:t+i*24,phase:Math.random()*6,speed:.6+Math.random()*.7}))
   this.say(this.zone==='reef'?'海葵吐泡泡啦！':'蒲公英飞走啦！',t,2200)
  }else if(type==='dark'&&!this.night)this.setNight(true,t)
  else if(type==='bright'&&this.night)this.setNight(false,t)
 }
 stroke(points,v,t,source=null){
  if(!points.length)return
  const a=describe(points,v),tap=a.size<13,d=this.dino
  const extra=this.exploreStroke(points,v,t,source)
  if(extra)return extra
  const sleeping=this.mood==='sleep'
  this.activity(t)
  const touch=(o,r,up=0)=>o&&distance(a,{x:o.x,y:o.y-up*v.s/v.h},v)<Math.max(23,r*v.s)
  if(tap){
   if(this.zone==='meadow'&&!this.count&&!this.night&&this.egg&&!sleeping&&t-(this.startTime||0)<30000&&
    distance(a,{x:.49,y:.265},v)<=Math.min(v.h*.054,v.w*.084,44*v.s)+13)return this.cast('sun',a,v,t)
   if(touch(this.portal,66,50)){
    this.count++;this.cosmos=!this.cosmos;this.warp=t+1050
    this.setNight(this.cosmos,t)
    this.say(this.cosmos?'欢迎来到星海！画一条星星的路':'穿过星门，回到刚才的地方',t,4000)
    return 'warp'
   }
   const e=this.eggs.find(o=>touch(o,49,36))
   if(e){
    e.wiggle=t+700
    this.count++
    this.say(e.warm?'快出来啦！':'它抖了一下！天上画个圈呢？',t,3300)
    if(this.sun)this.warm(t)
    return 'egg'
   }
   const b=this.riderAt(a,v)
   if(b&&b!==d){
    b.bounce=t+1200;this.joy=t+750
    this.effect('heart',b.x,b.y-.05,t,1300)
    const follow=b.stay&&!b.air
    if(follow){b.stay=false;b.trail=null}
    this.say(follow?'等等我，一起走！':'小家伙也想和你玩！',t);return 'baby'
   }
   if(touch(d,80,70)&&!this.flight&&!this.trip){
    this.touchCount=t-this.lastTouch<1800?this.touchCount+1:1;this.lastTouch=t
    this.count++;this.surprise=0
    if(sleeping){this.joy=t+1350;this.say('早呀，刚才梦见你了！',t);return 'wake'}
    if(this.touchCount>=3){
     this.touchCount=0;this.pout=t+2400;this.joy=0;this.say('哼，先让我歇一会儿',t,2350)
     return 'pout'
    }
    this.pout=0;this.joy=t+1050;this.tickle=t+1080
    this.effect('heart',d.x,d.y-.1,t,1290);this.say('咯咯咯，好痒呀！',t,1600);return 'hug'
   }
   const tree=this.trees.find(o=>touch(o,76,113)||touch(o,38,39))
   if(tree){this.harvest(tree,t);return 'harvest'}
   if(touch(this.volcano,63,38)){this.volcano.born=t;this.signal('shake',v,t);return 'volcano'}
   if(touch({x:.091,y:.788},39,50)){this.signal('wind',v,t);return 'wind'}
   if(this.ice>t&&a.river){this.signal('clap',v,t);this.say('滑呀滑呀！',t);return 'ice'}
  }
  if(a.loop&&(this.riderAt(a,v)||touch(d,84+5/v.s,76)))return this.cast('balloon',a,v,t)
  const spell=gesture(points,v)
  if(spell&&!this.night&&!(a.loop&&touch(d,76,67)&&spell==='egg'))return this.cast(spell,a,v,t,points)
  const out=super.stroke(points,v,t)
  if(out==='day'&&this.cosmos)this.cosmos=false
  if(out==='sun')this.heat(t)
  if(out==='cloud')this.waterSeeds(v,t)
  if(out==='seed'){
   const seed=this.plants.at(-1)
   if(seed){seed.seed=true;seed.planted=Date.now();if(this.rain>t)this.waterSeeds(v,t)}
  }
  if(out==='bridge')this.ice=0
  if(out==='bridge'||out==='apple')this.restUntil=0
  return out
 }
 update(v,t){
  if(this.lastAct===null)this.lastAct=t
  if(this.startTime==null)this.startTime=t
  const d=this.dino,dt=limit(t-(this.lastTime||t-16),0,70)
  const manual=d.air||d.landing||d.trail||t<this.restUntil||(this.grab?.o===d&&this.grab.moved)
  if(!manual&&this.ice>t&&!this.trip&&!this.flight&&this.fruits.some(f=>!f.eat&&f.side!==d.side)){
   const side=-d.side,path=[]
   for(let i=0;i<=48;i++){
    const u=i/48
    path.push({x:d.x+(side===1?.76-d.x:.24-d.x)*u,y:d.y+(.645-d.y)*u+.04*Math.sin(u*9.42)})
   }
   this.trip={path,born:t,side,skating:true}
  }
  const biting=this.fruits.find(f=>f.eat&&!f.gone)
  const oldTrip=this.trip,oldFlight=this.flight,running=this.buddy?.path,walking=d.walk
  super.update(v,t,manual)
  this.airTick(v,t,dt)
  this.tickTrails(v,t)
  if((oldTrip&&!this.trip)||(oldFlight&&!this.flight)||(running&&!this.buddy?.path)||(walking&&!d.walk))this.dirty=true
  if(biting?.gone){
   this.dirty=true
   if(this.baby){
    this.share={x:d.x,y:d.y,born:t};this.baby.bounce=t+1720
    this.say('一人一半，咔嚓！',t,2100)
   }
  }
  for(const e of this.eggs.slice())if(e.warm&&t-e.warm>=2040){
   const id=this.nextId++
   this.babies.push({id,x:e.x,y:e.y,born:t,bounce:t+1400,face:1})
   this.eggs.splice(this.eggs.indexOf(e),1);this.joy=t+1600;this.dirty=true;this.sound='hatch'
   this.effect('heart',e.x,e.y-.08,t,1800);this.effect('petals',e.x,e.y,t,1650)
   this.say(this.babies.length>1?'又一只出壳啦！一起去玩吧':'小恐龙出壳啦！再画一颗蛋吧',t,3500)
  }
  const family=this.babies.filter(o=>!o.trail&&!o.stay&&!o.air&&!o.landing)
  family.forEach((b,i)=>{
   if(t-b.born<=1450||d.air||d.landing){b.walk=false;return}
   const side=d.side||-1,dir=d.x>.5?1:-1
   const rest=i%5
   const center=limit(d.x,side<0?.17:.77,side<0?.23:.83)
   const x=rest<2?center+(rest===0?dir:-dir)*.137:center+(rest-3)*.131
   const y=limit(d.y+(rest<2?.06:.142)-Math.floor(i/5)*.118,.41,.795)
   const target=limit(x,.074,.926)
   b.walk=distance(b,{x:target,y},v)>6;b.face=b.walk?(target>b.x?1:-1):d.face
   const k=1-Math.exp(-dt/(315+36*(i%5)))
   b.x+=(target-b.x)*k;b.y+=(y-b.y)*k
  })
  if(!manual&&this.volcano&&t-this.volcano.born<1700&&!this.flight&&!this.trip){
   d.face=d.x>this.volcano.x?1:-1;d.walk=true
   d.x=limit(d.x+d.face*.0028,d.side===1?.686:.145,d.side===1?.865:.31)
  }
  const idle=t-this.lastAct
  if(!manual&&!this.trip&&!this.flight&&!d.walk&&t>this.rain&&t>this.joy&&!(this.leap>t)){
   if(idle>31000)this.mood='sleep'
   else if(this.pout>t)this.mood='pout'
   else if(idle>10500&&idle<14300&&!this.iceActive(t)){
    this.mood='peek'
    if(!this.peeked||t-this.peeked>8500){
     this.peeked=t
     const q=water(d.y,v)
     this.effect('fish',q.x,d.y,t+500,1800);this.effect('splash',q.x,d.y,t+540,1300)
    }
   }else this.mood=''
  }else this.mood=''
 }
 iceActive(t){return this.ice>t}
 erase(p,v,t){
  this.activity(t)
  if(this.eraseAir(p,v,t))return true
  const egg=this.eggs.find(o=>distance(p,{x:o.x,y:o.y-38*v.s/v.h},v)<Math.max(23,45*v.s))
  if(egg){this.eggs.splice(this.eggs.indexOf(egg),1);return true}
  const old=this.trees.length
  this.trees=this.trees.filter(o=>!(Math.abs(o.x-p.x)*v.w<74*v.s&&p.y<=o.y+.02&&p.y>o.y-172*v.s/v.h))
  let removed=old!==this.trees.length
  for(const key of ['portal','volcano']){
   const o=this[key]
   if(o&&distance(p,{x:o.x,y:o.y-38*v.s/v.h},v)<Math.max(28,63*v.s)){
    if(key==='portal'&&this.cosmos){this.cosmos=false;this.setNight(false,t)}
    this[key]=null;removed=true
   }
  }
  if(this.iceActive(t)&&describe([p],v).river){this.ice=0;removed=true}
  return super.erase(p,v,t)||removed
 }
}
base.Forest=Forest;base.gesture=gesture
if(typeof module!=='undefined')module.exports=base
})(globalThis)
