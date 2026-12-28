const {World,water}=require('../dist/play.js'),assert=require('node:assert/strict')
for(const [w,h] of [[390,844],[844,390],[1360,800],[768,1024],[320,568]]){
 const v={w,h,zoom:w<=650?1.35:1,s:Math.min(w/635,h/480,1.8)}
 const line=(...a)=>a.map(([x,y])=>({x,y}))
 const circle=(x,y,r=Math.min(w,h)*.061)=>Array.from({length:45},(_,i)=>({x:x+r/w*Math.cos(i/7),y:y+r/h*Math.sin(i/7)}))
 const play=new World()
 let t=100
 function check(pts,type){const actual=play.stroke(pts,v,t+=100);assert.equal(actual,type,[w,h,actual,type].join(' '))}
 check(circle(.71,.23),'sun')
 check(circle(water(.635,v).x,.635),'bubbles')
 check(circle(.8,.59),'apple')
 check(circle(.213,.638-76*v.s/h),'balloon')
 check(line([.54,.245],[.61,.204],[.58,.25],[.69,.22]),'cloud')
 assert.ok(play.rain>t&&play.rainbow>t&&play.plants.length)
 check(line([.13,.48],[.235,.48-w*.082/h],[.34,.48]),'roof')
 check(line([.3,.63],[.45,.61],[.7,.63]),'bridge')
 assert.ok(play.bridge&&play.roof)
 assert.ok(play.erase(play.bridge.path[20],v,t));assert.equal(play.bridge,null)
 assert.ok(play.stroke(line([.306,.62],[.50,.62]),v,t+=100))
 check(line([.50,.62],[.70,.62]),'bridge')
 check(circle(.76,.22),'sun');assert.equal(play.rain,0);assert.ok(play.rainbow>t)
 check(line([.84,.71]),'seed');check(line([.49,.63]),'splash')
 check(line([.21,.638-76*v.s/h]),'hug')
 check(line([.21,.2]),'star')
 console.log(w,h,'OK')
}
const v={w:390,h:844,zoom:1.35,s:.625},g=new World()
let last=null,seen=new Set()
for(let i=0;i<300;i++){
 g.stroke([{x:.48,y:.635}],v,i*3000)
 const item=g.fx.find(e=>e.born===i*3000+210).type
 assert.notEqual(item,last);seen.add(item);last=item
 if(i%3===2){assert.equal(seen.size,3);seen.clear()}
 g.update(v,i*3000+2990)
}
let scene=new World()
scene.stroke([{x:.26,y:.638},{x:.7,y:.638}],v,1)
for(let t=10;t<6500;t+=16)scene.update(v,t)
assert.equal(scene.fruits.length,0)
assert.equal(scene.dino.side,1)
scene.stroke([{x:.68,y:.2},{x:.76,y:.23}],v,6600)
scene.update(v,6700)
assert.ok(scene.umbrella)
scene.stroke([{x:.69,y:.44},{x:.8,y:.38},{x:.89,y:.44}],v,6800)
for(let t=6810;t<9400;t+=16)scene.update(v,t)
assert.ok(scene.roof&&!scene.umbrella&&Math.abs(scene.dino.x-scene.roof.x)<.02)
console.log('300 river interactions, walk, bite, rain, shelter OK')
for(const [w,h] of [[390,844],[844,390],[1360,800],[768,1024],[320,568]]){
 const v={w,h,zoom:w<=650?1.35:1,s:Math.min(w/660,h/455,1.78)}
 const g=new World()
 const line=Array.from({length:61},(_,i)=>({x:.655+.226*i/60,y:.739+Math.sin(i/60*Math.PI*3.1)*Math.min(.031*h,22*v.s)/h}))
 assert.equal(g.stroke(line,v,10),'buddy')
 const look=g.buddy.style
 assert.equal(g.stroke([{x:g.buddy.x,y:g.buddy.y}],v,540),'costume')
 assert.notEqual(look,g.buddy.style)
 assert.equal(g.stroke([{x:.73,y:.66},{x:.77,y:.56},{x:.91,y:.46}],v,730),'chase')
 g.update(v,4900)
 assert.ok(Math.abs(g.buddy.x-.91)<.001&&Math.abs(g.buddy.y-.46)<.001)
 const tap=(x,y,t)=>g.stroke([{x,y}],v,t)
 for(let i=0;i<3;i++)tap(.26,.2,5000+i*200)
 assert.equal(g.night,true)
 assert.equal(g.stroke([{x:.24,y:.17},{x:.39,y:.33},{x:.5,y:.195}],v,5800),'constellation')
 assert.equal(g.stars.length,1)
 const before=g.plants.length
 g.update(v,7400);g.update(v,10050)
 assert.equal(g.plants.length,before+1)
 assert.equal(tap(.819,.239,10200),'day')
 assert.equal(g.night,false)
 assert.ok(g.erase(g.buddy,v,10810))
 assert.equal(g.buddy,null)
 console.log('friend, costume, chase, night sky, shooting star, bloom, morning, eraser OK',w,h)
}
