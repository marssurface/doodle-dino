const {Forest,water,landmarks}=require('../dist/forest.js')
const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs')
const code='const saveKey='+fs.readFileSync(__dirname+'/../dist/magic.js','utf8').split('const saveKey=')[1].split('\nrestoreMeadow()')[0]
for (const [w,h] of [[320,568],[390,714],[430,932],[800,390],[768,1024],[1366,820]]) {
 const v={w,h,s:Math.min(w/660,h/455,1.78),zoom:w/h<.85?1.16:1}
 let g=new Forest(),t=5
 const pt=(x,y)=>({x,y})
 const visit=zone=>{v.zone=zone;assert.ok(g.visit(zone,t));assert.equal(g.zone,zone)}
 const at=(p)=>g.stroke([{...p}],v,t)
 const spin=n=>{for(const end=t+n;t<end;t+=16)g.update(v,t)}
 const same=(o,p)=>assert.ok(Math.hypot(o.x-p.x,o.y-p.y)<.002)
 const restore=()=>{
  const context={world:g,Sketch:{Forest},performance:{now:()=>t},viewport:()=>v,
   localStorage:{setItem(k,v){this.saved=v},getItem(){return this.saved}}}
  vm.runInNewContext(code+'\nsaveMeadow();world=null;restoreMeadow()',context)
  assert.ok(context.world)
  return context.world
 }
 g.cast('egg',pt(.79,.62),v,t)
 g.cast('sun',pt(.29,.222),v,t)
 spin(5000)
 assert.equal(g.babies.length,2)
 const [a,b]=g.babies
 const one=pt(.19,.77),two=pt(.67,.65)
 assert.equal(g.stroke([pt(a.x,a.y-.04),one],v,t,a),'trail')
 assert.equal(g.stroke([pt(b.x,b.y-.03),pt(.4,.67),two],v,t,b),'trail')
 spin(6100)
 same(a,one);same(b,two)
 const balloons=[.34,.54,.73].map(x=>g.addBalloon(pt(x,.45),v,t))
 for(const balloon of balloons.slice(0,2))g.tie(balloon,b,v,t)
 spin(1800)
 visit('reef')
 const loose=g.addBalloon(pt(.51,.332),v,t)
 spin(500)
 assert.equal(at(landmarks.shell),'pearl')
 spin(1300)
 assert.equal(at(g.pearl(t)),'discovered')
 spin(1400)
 assert.ok(g.found&&g.guest)
 assert.ok(Math.hypot((g.guest.x-loose.x)*w,(g.guest.y-loose.y)*h)>60*v.s)
 const end=pt(.64,.56)
 assert.equal(g.stroke([{...g.guest},end],v,t),'trail')
 spin(6200);same(g.guest,end)
 assert.equal(at(end),'visitor')
 visit('glade')
 assert.equal(g.guest,null)
 assert.equal(at(landmarks.lamps[0]),'lamp')
 visit('meadow');visit('glade')
 assert.equal(g.finds.glade,1)
 assert.equal(g.stroke(landmarks.lamps.slice(1),v,t),'discovered')
 spin(1300)
 assert.ok(g.guest&&g.found)
 assert.equal(at(landmarks.lamps[1]),'lamp')
 spin(4000)
 assert.equal(g.guest.trail,null)
 assert.equal(g.babies[1].id,b.id)
 g=restore()
 assert.equal(g.zone,'glade');assert.equal(g.finds.glade,7)
 assert.ok(g.starParty(t));spin(1200)
 assert.equal(g.stroke([pt(.33,.29),pt(.53,.48),pt(.79,.42)],v,t),"constellation")
 assert.ok(g.pair.every(o=>o.trail));spin(7100)
 assert.ok(g.pair.every(o=>!o.trail));assert.equal(g.stars.length,1)
 assert.ok(g.metInSky);visit("glade");spin(20);assert.equal(g.pair,null)
 assert.ok(g.guest&&g.found)
 assert.equal(g.balloons.length,4)
 g.release(g.balloons[0],v,t);spin(1600)
 assert.equal(g.balloons[1].owner,b.id);assert.equal(g.balloons[0].owner,null)
 assert.equal(g.balloons[2].owner,null)
 visit('reef');assert.ok(g.found&&g.guest)
 visit('meadow');assert.equal(g.guest,null)
 assert.equal(g.babies.length,2)
 const stop=pt(.39,.716)
 assert.equal(g.stroke([pt(g.dino.x,g.dino.y-.06),stop],v,t,g.dino),'trail')
 spin(2300);same(g.dino,stop)
 for(const zone of landmarks.zones){
  visit(zone)
  for(let y=.4;y<=1;y+=.01){
   const r=water(y,v)
   assert.ok(r.l>0&&r.l<r.x&&r.x<r.r&&r.r<1)
  }
 }
 console.log('Scene travel, two independent paths, pearl, lights, balloon ownership and reload OK',w,h)
}
