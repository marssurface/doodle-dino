const assert=require('node:assert/strict')
const {Forest,flightScale}=require('../dist/forest.js')
const fs=require('node:fs'),vm=require('node:vm')
const saveCode=fs.readFileSync(__dirname+'/../dist/magic.js','utf8').split("const saveKey=")[1].split('\nrestoreMeadow()')[0]
function restore(g,v,t,legacy){
 const scope={world:g,Sketch:{Forest},performance:{now:()=>t},viewport:()=>v,
  localStorage:{getItem(){return this.saved}, setItem(k,str){this.saved=str}}}
 vm.runInNewContext('const saveKey='+saveCode+'\nsaveMeadow()',scope)
 if(legacy){
  const old=JSON.parse(scope.localStorage.saved)
  old.version=1;old.baby=old.babies[0];old.egg=old.eggs[0];delete old.nextId
  delete old.babies;delete old.balloons;delete old.eggs
  scope.localStorage.saved=JSON.stringify(old)
 }
 scope.world=null
 vm.runInNewContext('restoreMeadow()',scope)
 assert.ok(scope.world)
 return scope.world
}
for(const [w,h] of [[390,844],[320,568],[810,390],[1363,936],[768,1024],[1190,780]]){
 const v={w,h,s:Math.min(w/660,h/455,1.78),zoom:w<=650?1.35:1}
 let g=new Forest(),t=25
 function step(ms){for(let stop=t+ms;t<stop;t+=16)g.update(v,t)}
 function body(o){return {x:o.x,y:o.y-(o.id?34:69)*v.s*flightScale(o,v)/h}}
 function drag(obj,q){
  const p={x:obj.x,y:obj.y}
  assert.ok(g.beginGrab(p,v,t,true))
  assert.ok(g.moveGrab(q,v,t+20))
  g.endGrab(q,v,t+32);step(1250)
 }
 function tap(b){
  assert.ok(g.beginGrab(b,v,t,true));assert.equal(g.grab.b,b)
  g.endGrab(b,v,t+20);step(1400)
 }
 g.cast('egg',{x:.86,y:.68},v,t)
 g.cast('egg',{x:.26,y:.78},v,t)
 assert.equal(g.eggs.length,3)
 g.cast('sun',{x:.5,y:.21},v,t)
 step(5200)
 assert.equal(g.eggs.length,0)
 assert.equal(g.babies.length,3)
 const first=g.babies[0]
 g.cast('egg',{x:.76,y:.75},v,t)
 step(5200)
 assert.equal(g.babies.length,4)
 assert.equal(g.babies[0],first)
 assert.equal(restore(g,v,t,true).babies.length,1)
 const b1=g.addBalloon({x:.48,y:.43},v,t)
 const b2=g.addBalloon({x:.69,y:.43},v,t)
 const b3=g.addBalloon({x:.89,y:.43},v,t)
 step(1500)
 assert.ok(g.balloons.every(b=>b.owner===null))
 drag(b1,body(g.dino))
 assert.equal(b1.owner,0)
 assert.ok(g.dino.y<.595,'Should lift at '+w)
 drag(b2,body(g.dino))
 assert.equal(b2.owner,0)
 assert.equal(b3.owner,null)
 const before=g.dino.x
 drag(b1,{x:.55,y:.45})
 assert.ok(g.dino.x>before+.2)
 tap(b1)
 assert.equal(b1.owner,null);assert.equal(b2.owner,0);assert.ok(g.dino.air)
 assert.ok(Math.hypot((b1.x-b2.x)*w,(b1.y-b2.y)*h)>1.55*b1.radius)
 drag(b3,body(first))
 assert.equal(b3.owner,first.id)
 g=restore(g,v,t);step(900)
 assert.equal(g.babies.length,4)
 assert.equal(g.balloons.length,3)
 assert.equal(g.balloons[1].owner,0)
 assert.equal(g.balloons[2].owner,g.babies[0].id)
 assert.equal(g.balloons[0].owner,null)
 tap(g.balloons[1])
 assert.ok(!g.dino.air&&!g.dino.landing)
 assert.ok(g.babies[0].air)
 g.erase(g.balloons[2],v,t);step(1800)
 assert.ok(!g.babies[0].air)
 assert.equal(g.balloons.length,2)
 assert.equal(g.babies.length,4)
 console.log(w,h,'OK')
}
