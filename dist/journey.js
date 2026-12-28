// Play in the same world across the three landscapes. Resident ids and balloon
// attachments never change when the scenery does. Coordinates are fractions.
(function(root){
const base=typeof module!=='undefined'?require('./balloons.js'):root.Sketch
const zones=['meadow','reef','glade']
const lamps=[{x:.125,y:.376},{x:.49,y:.725},{x:.886,y:.397}]
const shell={x:.795,y:.739}
const limit=(p,l,r)=>Math.max(l,Math.min(r,p))
const gap=(a,b,v)=>Math.hypot((a.x-b.x)*v.w,(a.y-b.y)*v.h)
const within=(p,q,v,r=50)=>gap(p,q,v)<Math.max(25,v.s*r)
function progress(q){
 return {reef:limit(Number(q?.reef)|0,0,2),glade:(Number(q?.glade)|0)&7}
}
function makeRoute(o,points,v,t,visitor){
 const path=[{x:o.x,y:o.y,at:0}]
 let length=0
 const stride=Math.max(1,Math.ceil(points.length/184))
 for(let i=0;i<points.length+stride-1;i+=stride){
  const p=points[Math.min(i,points.length-1)]
  let pt={x:limit(p.x,visitor ? .14 : .12,visitor ? .86 : .88),y:limit(p.y,visitor ? .27 : .45,visitor ? .72 : .785)}
  const delta=gap(pt,path.at(-1),v)
  if(delta<.5)continue
  length+=delta;path.push({...pt,at:length})
 }
 if(length<10)return
 o.trail={path,length,born:t,duration:limit(length/(v.s*(visitor ? .365 : .276)),600,6100)}
}
function advance(o,t){
 const u=o.trail
 if(!u)return false
 const at=limit((t-u.born)/u.duration,0,1)*u.length
 const j=Math.max(1,u.path.findIndex(p=>p.at>=at))
 const a=u.path[j-1],b=u.path[j],f=(at-a.at)/(b.at-a.at)
 o.x=a.x+(b.x-a.x)*f;o.y=a.y+(b.y-a.y)*f
 if(Math.abs(b.x-a.x)>0.0005)o.face=Math.sign(b.x-a.x)
 if(at>=u.length){o.trail=null;return true}
 return false
}
class Journey extends base.BalloonWorld{
 constructor(){
  super()
  this.zone='meadow';this.finds=progress()
  this.guest=null;this.sparkTimes=[-6000,-6000,-6000];this.opened=-6000
 }
 restoreZone(zone,finds){
  this.finds=progress(finds)
  this.zone=zones.includes(zone)?zone:'meadow'
  this.visitor(-7000)
 }
 get reunited(){return this.finds.reef===2&&this.finds.glade===7}
 get found(){return this.zone==='reef'?this.finds.reef===2:this.zone==='glade'&&this.finds.glade===7}
 visitor(t){
  this.guest=this.found?{x:.51,y:.332,face:1,born:t,entering:true}:null
 }
 visit(key,t){
  if(!zones.includes(key))return false
  const changed=this.zone!==key||this.cosmos
  this.zone=key;this.activity(t)
  if(!changed)return true
  if(this.cosmos)this.setNight(false,t)
  this.grab=null;this.fx=[];this.lines=[];this.taps=0
  this.visitor(-5000);this.opened=-4000;this.startPearl=-5000
  this.sparkTimes.fill(-5000);this.joy=t+1190
  this.say(this.zoneHint()||'回到小河啦！给恐龙画条路吧',t,3400)
  return true
 }
 zoneHint(){
  if(this.cosmos)return ''
  if(this.reunited&&!this.metInSky)return '地图上多了一颗星，点开看看！'
  if(this.zone==='reef'){
   if(this.finds.reef===0)return '点点粉贝壳，里面藏着什么？'
   if(this.finds.reef===1)return '碰一下珍珠，谁会游来？'
   return '从小鲸鱼身上画条路，带它游吧'
  }
  if(this.zone==='glade'){
   if(this.found)return '从猫头鹰身上画条路，让它飞'
   return this.finds.glade?'再点点没亮的蘑菇，找找谁来了':'点亮三朵蘑菇，谁会醒来？'
  }
  return ''
 }
 pearl(t){
  const u=limit((t-this.opened)/880,0,1)
  return {x:shell.x-.123*u,y:shell.y-.22*u+.012*Math.sin(t*.004)}
 }
 discover(p,t){
  this.visitor(t)
  this.leap=t+920;this.joy=t+1770;this.sound='discovery'
  this.effect('star',p.x,p.y,t,1200)
  this.effect('heart',.5,.32,t+240,1700)
  this.say(this.zone==='reef'?'是小鲸鱼！点点它会喷水哦':'猫头鹰醒啦！点点它的翅膀',t,3400)
 }
 startTrail(o,pts,v,t){
  if(!o||o.air||o.landing)return false
  const visitor=o===this.guest
  if(visitor)o.entering=false
  makeRoute(o,pts,v,t,visitor)
  if(!o.trail)return false
  if(o===this.dino){this.trip=null;this.flight=null;this.umbrella=false}
  else if(!visitor)o.stay=true
  this.activity(t);this.count++
  this.say(visitor?(this.zone==='reef'?'小鲸鱼跟着你游！':'跟着光点飞呀飞！'):'沿着你画的路，出发！',t,1600)
  return true
 }
 starParty(t){
  if(!this.reunited)return false
  this.activity(t);this.cosmos=true;this.warp=t+980
  if(!this.night)this.setNight(true,t)
  this.say('画一条星星路，带两个朋友飞！',t,2900)
  this.welcomePair();return true
 }
 welcomePair(){
  this.metInSky=true
  this.pair=[{x:.36,y:.318,face:1},{x:.644,y:.318,face:-1}]
  this.seatPair=true
 }
 exploreStroke(pts,v,t,source){
  const a=base.describe(pts,v),tap=a.size<13,first=pts[0]
  const visitor=this.cosmos?null:this.guest
  if(source&&!tap&&!a.loop&&this.riders().includes(source)&&this.startTrail(source,pts,v,t))return 'trail'
  if(this.cosmos&&this.reunited&&!tap&&!source){
   if(!this.pair)this.welcomePair()
   this.activity(t);this.count++
   this.makeStars(pts,v,t)
   this.seatPair=false
   for(const [i,friend] of this.pair.entries()){
    const path=pts.map(p=>({x:p.x,y:p.y+(i ? .05 : -.05)}))
    makeRoute(friend,path,v,t+i*305,true)
   }
   this.say('看，它们在追你画的星星！',t,2800)
   return 'constellation'
  }
  if(this.cosmos||this.zone==='meadow')return ''
  const touches=(p,r)=>within(first,p,v,r)
  const acted=()=>{this.activity(t);this.count++;this.taps=0}
  if(visitor&&touches(visitor,69)){
   if(!tap&&this.startTrail(visitor,pts,v,t))return 'trail'
   acted();visitor.wave=t
   this.joy=t+1320
   this.effect(this.zone==='reef'?'bubbles':'petals',visitor.x,visitor.y,t,1350)
   this.say(this.zone==='reef'?'噗！接住小鲸鱼的水花':'呼啦，羽毛变成萤火虫啦！',t,2100)
   return 'visitor'
  }
  if(this.zone==='reef'&&tap){
   const pearl=this.pearl(t)
   if(this.finds.reef===1&&touches(pearl,44)){
    acted();this.finds.reef=2;this.discover(pearl,t)
    return 'discovered'
   }
   if(touches(shell,58)){
    acted();this.opened=t
    if(!this.finds.reef)this.finds.reef=1
    this.effect('bubbles',shell.x,shell.y,t,1480)
    if(this.found){
     this.guest.wave=t
     this.say('又一颗珍珠！小鲸鱼来接啦',t,1900)
     this.startPearl=t
    }else this.say(this.zoneHint(),t,3300)
    return 'pearl'
   }
  }
  if(this.zone==='glade'&&(tap||lamps.some(q=>touches(q,52)))){
   // Sample the whole polyline, so the child may trace all three in any order.
   const hits=lamps.map((q,i)=>pts.some(p=>within(p,q,v,52))?i:-1).filter(i=>i>=0)
   if(hits.length){
    acted()
    const old=this.found
    for(const i of hits){
     this.finds.glade|=1<<i;this.sparkTimes[i]=t
     this.effect('star',lamps[i].x,lamps[i].y,t,900)
    }
    if(this.found&&!old){this.discover(lamps[hits.at(-1)],t);return 'discovered'}
    if(old){
     const lamp=lamps[hits.at(-1)]
     const sign=lamp.x<.5?1:-1
     const perch={x:lamp.x+sign*Math.min(.165,138*v.s/v.w),y:lamp.y-.09}
     this.guest.entering=false
     makeRoute(this.guest,[{x:.5,y:.32},perch],v,t,true)
     this.say('哪里亮，猫头鹰就飞去哪里！',t,2000)
    }else this.say(this.zoneHint(),t,2000)
    return 'lamp'
   }
  }
  return ''
 }
 // Choose a clear landing spot once on arrival. Do not displace objects
 // intentionally arranged by the player or adjust their routes afterwards.
 clearSpot(v,preferred=[],reserved=[]){
  const obstacles=[...reserved,
    ...this.balloons.map(b=>({...b,r:(b.radius||v.s*42)/v.s})),
    ...this.riders().map(d=>({x:d.x,y:d.y-(d.id?32:72)*v.s/v.h,r:d.id?49:90})),
    ...this.eggs.map(e=>({x:e.x,y:e.y-41*v.s/v.h,r:45})),
    ...[this.sun,this.buddy,this.cloud].filter(Boolean).map(p=>({...p,r:67})),
    ...(this.zone==='glade'?lamps.map(p=>({...p,r:45})):[{...shell,r:62}])
  ]
  let best=0,chosen={x:.51,y:.332}
  for(const [x,y] of [...preferred,[.51,.332],[.68,.305],[.318,.314],[.5,.434],[.72,.375],[.27,.405],[.46,.53],[.632,.56]]){
   const room=obstacles.reduce((m,p)=>Math.min(m,gap({x,y},p,v)/v.s-p.r),Infinity)
   if(room>93)return {x,y}
   if(room>best){best=room;chosen={x,y}}
  }
  return chosen
 }
 tickTrails(v,t){
  if(this.cosmos&&this.reunited){
   if(!this.pair)this.welcomePair()
   if(this.seatPair){
    const [whale,owl]=this.pair
    Object.assign(whale,this.clearSpot(v,[[.36,.318],[.32,.405],[.235,.372]]))
    Object.assign(owl,this.clearSpot(v,[[.644,.318],[.71,.396],[.648,.44]],[{...whale,r:75}]))
    this.seatPair=false
   }
   for(const [i,friend] of this.pair.entries()){
    if(friend.trail&&advance(friend,t)){
     friend.wave=t
     this.effect(i?'heart':'star',friend.x,friend.y,t,1180)
    }
   }
   const [a,b]=this.pair
   if(!a.trail&&!b.trail&&gap(a,b,v)<136*v.s){
    b.x=limit(a.x+(a.x>.5?-1:1)*155*v.s/v.w,.13,.87)
   }
  }else this.pair=null
  const visitor=this.guest
  if(visitor){
   if(visitor.trail){
    if(advance(visitor,t)){
     visitor.wave=t;this.effect('star',visitor.x,visitor.y,t,880)
    }
   }else if(visitor.entering){
    const f=limit((t-visitor.born)/1170,0,1)
    const arrival=visitor.goal??=this.clearSpot(v)
    visitor.x=arrival.x+(1.15-arrival.x)*(1-f)**3
    visitor.y=arrival.y-.065*Math.sin(f*Math.PI);visitor.face=-1
    if(f>=1)visitor.entering=false
   }
  }
  for(const o of this.riders()){
   if(!o.trail)continue
   if(o.air||o.landing){o.trail=null;continue}
   const done=advance(o,t)
   o.walk=!done
   const water=base.water(o.y,v)
   o.side=o.x>water.x?1:-1
   if(o.x>water.l&&o.x<water.r&&t-(o.splash||0)>320&&!this.bridge){
    o.splash=t;this.effect('ripple',o.x,o.y,t,850)
   }
   if(done){
    this.dirty=true;o.bounce=t+730
    this.effect('heart',o.x,o.y-.064,t,920)
    if(o===this.dino){this.joy=t+910;this.restUntil=t+2500}
   }
  }
 }
}
base.Journey=Journey;base.landmarks={lamps,shell,zones}
if(typeof module!=='undefined')module.exports=base
})(globalThis)
