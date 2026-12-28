// Ownership only changes on an intentional drop or tap. Empty balloons keep
// their own positions. All positions, including drag targets, are normalized.
(function(root){
const base=typeof module!=='undefined'?require('./play.js'):root.Sketch
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
const dist=(a,b,v)=>Math.hypot((a.x-b.x)*v.w,(a.y-b.y)*v.h)
const xy=o=>({x:o.x,y:o.y})
function scale(o,v){
 return o.air ? Math.min(1,v.h*.248/((o.id===0?217:153)*v.s)) : 1
}
function body(o,v){
 return {x:o.x,y:o.y-(o.id===0?69:34)*v.s*scale(o,v)/v.h}
}
function shore(p,v){
 const y=clamp(p.y,.47,.79),r=base.water(y,v),side=p.x<r.x?-1:1
 return {x:side<0?clamp(p.x,.12,r.l-.07):clamp(p.x,r.r+.07,.88),y,side}
}
function airspace(v){
 const r=Math.max(19,Math.min(44*v.s,v.h*.058))
 const top=v.h<=520?53:Math.max(123,v.h*.12+56)
 return {r,top:Math.min(.38,(top+r)/v.h),base:Math.min(.805,1-(v.h<=520?70:105)/v.h)}
}
function loose(p,v){
 const {r,top,base}=airspace(v),mx=(r+6)/v.w
 return {x:clamp(p.x,mx,1-mx),y:clamp(p.y,top,base-r/v.h)}
}
function bounds(o,p,v,n){
 const {r,top,base}=airspace(v),big=o.id===0
 const rows=Math.ceil(n/4),mx=(big?94:52)*v.s/v.w
 const gap=Math.min((big?217:153)*v.s,v.h*.248)
 const ceiling=Math.min(base-.04,top+(gap+Math.min(rows-1,2)*r*1.36)/v.h)
 return {x:clamp(p.x,mx,1-mx),y:clamp(p.y,ceiling,base)}
}
function nearest(items,p,v,center,radius){
 let best=null,score=Infinity
 for(const item of items){
  const d=dist(center(item),p,v)
  if(d<=radius(item)&&d<=score){score=d;best=item}
 }
 return best
}
class BalloonWorld extends base.World{
 constructor(){
  super()
  this.dino.id=0
  this.babies=[];this.balloons=[];this.nextId=1
  this.grab=null
 }
 get baby(){return this.babies.at(-1)}
 riders(){return [this.dino,...this.babies]}
 riderAt(p,v,extra=0){
  return nearest(this.riders(),p,v,o=>body(o,v),o=>Math.max(23,(o.id===0?78:48)*v.s*scale(o,v))+extra)
 }
 balloonAt(p,v){
  return nearest(this.balloons,p,v,b=>b,b=>Math.max(23,(b.radius||airspace(v).r)*1.12))
 }
 addBalloon(p,v,t){
  this.activity(t)
  const {r,top}=airspace(v),id=this.nextId++
  let at=loose(p,v)
  // Scatter repeated dabs instead of stacking every new balloon on one spot.
  const vacant=q=>this.balloons.every(b=>dist(b,q,v)>r*1.72)
  if(!vacant(at)){
   for(let i=1;i<=32;i++){
    const a=i*2.4,step=r*(1.65+.38*Math.sqrt(i))
    const q=loose({x:at.x+Math.sin(a)*step/v.w,y:at.y+Math.cos(a)*step/v.h},v)
    if(vacant(q)){at=q;break}
   }
  }
  const b={id,owner:null,...at,home:{x:at.x,y:Math.max(top,at.y-.11)},born:t,color:(id-1)%6}
  this.balloons.push(b)
  this.say('把气球拖到恐龙身上，带它飞！',t)
  return b
 }
 tie(b,o,v,t){
  if(b.owner!==null||!o||!this.riders().includes(o))return
  this.activity(t)
  b.owner=o.id
  const n=this.balloons.filter(q=>q.owner===o.id).length
  if(o===this.dino){this.trip=null;this.flight=null;this.umbrella=false}
  o.walk=false;o.trail=null;o.landing=null
  o.air=bounds(o,{x:o.x,y:o.y-(n===1?.14:.045)},v,n)
  this.effect('heart',o.x,body(o,v).y,t,850)
  this.say('拖着飞，轻点一只气球就能解开',t,3200)
 }
 release(b,v,t){
  const o=this.riders().find(o=>o.id===b.owner)
  this.activity(t)
  b.owner=null
  const {r}=airspace(v)
  const dir=o&&Math.abs(b.x-o.x)*v.w>r*.45?Math.sign(b.x-o.x):(b.x<.5?1:-1)
  const q={x:b.x,y:b.y-.085}
  // Clear the space the remaining balloons occupy after re-centering.
  let best=-1
  for(const step of [2.5,-2.5,4,-4,6,-6]){
   const at=loose({...q,x:q.x+dir*step*r/v.w},v)
   let gap=o?Math.abs(at.x-o.x)*v.w:Infinity
   for(const other of this.balloons)if(other!==b)gap=Math.min(gap,dist(at,other,v))
   if(gap>best){best=gap;b.home=at}
   if(best>=2.45*r)break
  }
  if(o&&!this.balloons.some(q=>q.owner===o.id)){
   o.air=null
   o.landing=shore({x:o.x,y:Math.max(o.y,.63)},v)
   if(o.id)o.stay=true
  }
  this.say('解开啦！再拖给别的恐龙吧',t)
 }
 beginGrab(p,v,t,allowGround){
  const b=this.balloonAt(p,v)
  const o=b?this.riders().find(d=>d.id===b.owner):this.riderAt(p,v)
  if(!b&&!o)return false
  this.grab={b,o,start:xy(p),origin:xy(o||b),since:t,moved:false,
    wait:!allowGround&&!b&&!o.air}
  return true
 }
 moveGrab(p,v,t){
  const g=this.grab
  if(!g)return false
  if(!g.moved){
   if(dist(p,g.start,v)<6)return false
   // A brush stroke can start a route right on a character.
   if(g.wait&&(g.drawingRoute||t-g.since<155)){this.grab=null;return false}
   g.moved=true;this.activity(t)
  }
  const {b,o,start,origin}=g
  const target={x:origin.x+p.x-start.x,y:origin.y+p.y-start.y}
  if(!o){
   Object.assign(b,xy(p))
   g.over=this.riderAt(p,v,12)
   return true
  }
  if(o===this.dino){this.trip=null;this.flight=null}
  o.landing=null;o.walk=false;o.trail=null
  if(o.air){
   o.air=bounds(o,target,v,this.balloons.filter(q=>q.owner===o.id).length)
   Object.assign(o,o.air)
  }else{
   Object.assign(o,shore(target,v))
   if(o.id)o.stay=true
  }
  if(Math.abs(p.x-start.x)>.018)o.face=p.x>start.x?1:-1
  return true
 }
 endGrab(p,v,t,cancel=false){
  const g=this.grab
  this.grab=null
  if(!g)return false
  const {b,o,moved}=g
  if(cancel){
   if(b&&!o)Object.assign(b,b.home)
   return true
  }
  if(!b&&!moved)return false
  this.activity(t)
  if(b&&o&&!moved)this.release(b,v,t)
  else if(b&&!o){
   const hit=moved&&this.riderAt(p,v,12)
   if(hit)this.tie(b,hit,v,t)
   else if(moved){
    b.home=loose(p,v);Object.assign(b,b.home)
    this.say('松手就会飘在这里',t,1500)
   }else{
    b.home=loose({x:b.x,y:b.y-.073},v)
    this.say('拖到恐龙身上，系好气球',t)
   }
  }else if(o&&!o.air)this.say(o.id?'轻点它，跟着大恐龙走':'再画个苹果，看看它往哪儿跑',t)
  return true
 }
 airTick(v,t,dt){
  if(!this.balloons.length&&!this.dino.landing&&!this.babies.some(b=>b.landing))return
  const {r,top,base:floor}=airspace(v)
  const groups=new Map()
  const k=1-Math.exp(-dt/185)
  for(const b of this.balloons){
   if(b.owner!==null){
    if(!groups.has(b.owner))groups.set(b.owner,[])
    groups.get(b.owner).push(b);continue
   }
   b.radius=r
   if(this.grab?.b===b&&this.grab.moved)continue
   const q=loose(b.home,v),a=t*.00125+b.id*2.7
   const wind=this.breeze>t?Math.sin(Math.PI*(this.breeze-t)/3400):0
   const x=q.x+(Math.sin(a)*r*.26+wind*v.w*.135)/v.w
   const y=q.y+(Math.sin(a*1.6)*r*.18-wind*r*.42)/v.h
   b.x+=(clamp(x,r/v.w,1-r/v.w)-b.x)*k
   b.y+=(y-b.y)*k
  }
  for(const o of this.riders()){
   if(o.landing){
    const q=o.landing
    o.x+=(q.x-o.x)*k;o.y+=(q.y-o.y)*k;o.side=q.side
    if(dist(o,q,v)<1.2){Object.assign(o,q);o.landing=null;this.dirty=true}
   }
   const group=groups.get(o.id)
   if(!group)continue
   const q=bounds(o,o.air||o,v,group.length)
   const held=this.grab?.o===o&&this.grab.moved
   if(!held){
    o.x+=(q.x-o.x)*k
    o.y+=(q.y+Math.sin(t*.002+o.id)*5*v.s/v.h-o.y)*k
   }
   o.side=o.x<.5?-1:1;o.walk=false
   const rows=Math.ceil(group.length/4),ncol=Math.min(4,group.length)
   const radius=Math.min(r,v.w/(ncol*2.24),Math.max(12,(floor-top)*v.h/(1.5*rows+1)))
   const spacing=radius*1.93
   const gap=Math.min((o.id===0?217:153)*v.s,v.h*.248)
   group.forEach((b,i)=>{
    const row=Math.floor(i/4),cols=Math.min(4,group.length-4*row)
    const half=(cols-1)*spacing*.5
    const mid=clamp(o.x*v.w,radius+half+5,v.w-radius-half-5)
    const dx=(i%4-(cols-1)*.5)*spacing
    const sway=Math.sin(t*.0021+o.id+row)*radius*.12
    const x=(mid+dx+sway)/v.w
    const y=Math.max(top,o.y-(gap+row*radius*1.36-Math.abs(dx)*.19)/v.h)
    b.radius=radius
    const pace=held?1:1-Math.exp(-dt/84)
    b.x+=(x-b.x)*pace;b.y+=(y-b.y)*pace
   })
  }
 }
 eraseAir(p,v,t){
  const b=this.balloonAt(p,v)
  if(b){
   if(b.owner!==null)this.release(b,v,t)
   this.balloons.splice(this.balloons.indexOf(b),1)
   this.effect('spark',b.x,b.y,t,600);this.say('啪！',t,850)
   return true
  }
  const o=this.riderAt(p,v)
  if(!o||o===this.dino)return false
  for(const b of this.balloons)if(b.owner===o.id)this.release(b,v,t)
  this.babies.splice(this.babies.indexOf(o),1)
  return true
 }
}
base.flightScale=scale
base.BalloonWorld=BalloonWorld
if(typeof module!=='undefined')module.exports=base
})(globalThis)
