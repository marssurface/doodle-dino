// Draw the original stroke at full size, then let it spring into a small friend.
function buddyArt(o,t){
 if(!o)return
 const age=t-o.born,run=!!o.path,party=o.party>t
 const u=clamp(age/480,0,1),m=u*u*(3-2*u),blink=t%3390<130
 const x=o.x*W,y=o.y*H,pace=t*(run?.019:.006)
 const hop=(run?13:party?18:3)*S*Math.abs(Math.sin(pace))
 const [dark,main,light]=o.style==='bunny'?['#802f66','#fc7aaa','#ffbcbb']:o.style==='bird'?['#59338c','#9d7ae7','#e7cbff']:['#155c79','#39d7cc','#bafce0']
 if(o.path){
  const {path,born,duration,length}=o.path
  ctx.save();ctx.beginPath();ctx.setLineDash([5*S,11*S])
  ctx.lineDashOffset=-t*.02
  for(let p of path)if(p.at>=(t-born)/duration*length)ctx.lineTo(p.x*W,p.y*H)
  ctx.strokeStyle='#6945569c';ctx.lineWidth=7*S;ctx.stroke()
  ctx.strokeStyle='#fffcd5';ctx.lineWidth=3.8*S;ctx.stroke();ctx.restore()
  star(path.at(-1).x*W,path.at(-1).y*H,14*S,'#fff6ad')
 }
 ctx.save();ctx.translate(x,y)
 if(o.y>.365)oval(0,30*S,34*S,6*S,'#23364f30')
 ctx.translate(0,-hop);ctx.rotate(.068*Math.sin(pace)*m)
 const scale=mix(o.original,o.span*S,m)
 const gradLine=ctx.createLinearGradient(-42*S,0,42*S,0)
 gradLine.addColorStop(0,main);gradLine.addColorStop(.5,light);gradLine.addColorStop(1,main)
 ctx.beginPath()
 for(let p of o.line)ctx.lineTo(p.x*scale,p.y*scale)
 for(let [c,w] of [['#fff9df',24],[dark,19],[gradLine,14]]){
  ctx.lineWidth=Math.max(4,w*S*(.55+.45*m));ctx.strokeStyle=c;ctx.stroke()
 }
 const z=S*(m+.17*Math.sin(m*PI))
 if(z<.01){ctx.restore();return}
 ctx.scale(z,z)
 for(let j of [-1,1]){
  if(o.style==='bunny'){
   oval(j*16,-31,9,22,main,dark,2.8,j*(.34+.12*Math.cos(pace)))
   oval(j*16,-32,4,14,'#ffddca',null,0,j*.34)
  }else if(o.style==='bird'){
   ctx.save();ctx.scale(j,1);ctx.rotate(Math.sin(t*.021)*.36)
   path('M16 3 Q39 -31 53 -23 Q60 -16 43 -7 Q59 -7 53 1 Q48 10 20 13Z','#fffdec',dark,2.6);ctx.restore()
  }else{
   ctx.save();ctx.scale(j,1)
   path('M7 -15 Q13 -41 26 -35',null,dark,3)
   oval(25,-35,6,6,'#ffda54',dark,2.4);ctx.restore()
  }
  oval(j*13,21+Math.sin(pace)*j*(run?6:2),11,7,main,dark,2.8,j*.16)
 }
 oval(0,-1,29,24,main,dark,2.9)
 oval(0,3,23,16,'#fff4d6')
 for(let j of [-1,1]){
  oval(j*18,6,4.7,3,'#ffb09f')
  if(blink||party&&age>800){
   ctx.save();ctx.translate(10*j,-2);path('M-4 1Q0 -7 4 1',null,'#392c3e',3);ctx.restore()
  }else{
   oval(j*10+(run?o.facing*2:0),-3,4.3,6,'#38233a')
   oval(j*10-1+(run?o.facing*2:0),-6,1.7,1.8,'white')
  }
 }
 path('M-5 5Q0 8 5 5Q0 15 -5 5','#ff8297','#4d2844',1.8)
 ctx.restore()
}
function starNight(g,t){
 const opacity=clamp((t-g.changed)/730,0,1)
 if(!g.night&&opacity>=1)return
 ctx.save()
 ctx.globalAlpha=g.night?opacity:1-opacity
 const dusk=ctx.createLinearGradient(0,0,0,H)
 for(let [a,col] of [[0,'#14164c'],[.235,'#393583f2'],[.36,'#ae70c6c9'],[.44,'#283d82a8'],[1,'#10265dbc']])dusk.addColorStop(a,col)
 ctx.fillStyle=dusk;ctx.fillRect(0,0,W,H)
 if(g.cosmos)cosmicSky(t)
 for(let i=0;i<70;i++){
  const x=(i*.6187+.27)%1*W,y=(i*.397+.19)%1*.347*H
  const z=(1+Math.sin(t*.002+i*122))*.5
  if(i%4===0)star(x,y,S*(3+5*z),'#fff0bc')
  else oval(x,y,.9+z,.9+z,'#fff9fa')
 }
 for(let i=0;i<24;i++){
  const x=(i*.653+.12)%1*W+Math.sin(t*.00071+21*i)*26*S
  const y=(.472+(i*.297)%1*.4)*H+Math.cos(t*.0011+7*i)*25*S
  let z=2.25+1.1*Math.sin(t*.004+i*31)
  oval(x,y,z*3*S,z*3*S,'#f4fe7f33');oval(x,y,z*S,z*S,'#fffab5')
 }
 place(.819*W,.239*H,.89*S,()=>{
  for(let i=0;i<4;i++)oval(0,0,55+i*9,55+i*9,'#ffedaa12')
  oval(0,0,49,49,grad(-49,49,'#fffbd2','#ffdf80'),'#fff9da',3)
  oval(-22,-23,9,6,'#f6d783',null,0,-.6);oval(-31,-11,4,4,'#f8d986')
  for(let j of [-1,1]){
   oval(26*j,11,7,4,'#ffb377')
   ctx.save();ctx.translate(j*16,-1);path('M-6 -2Q0 5 6 -2',null,'#765238',3);ctx.restore()
  }
  path('M-6 9Q0 15 6 9',null,'#765238',3)
  star(44,-32,10+3*Math.sin(t*.002),'#fffbea')
 })
 for(const s of g.stars){
  const age=t-s.born,u=clamp((age-510)/960,0,1)
  ctx.beginPath()
  for(const p of s.nodes)ctx.lineTo(p.x*W,p.y*H)
  ctx.strokeStyle='#fff3b7ba';ctx.lineWidth=Math.max(2,S*2.3);ctx.stroke()
  s.nodes.forEach((p,i)=>{
   const r=S*(7+2*Math.sin(i+t*.004))
   oval(p.x*W,p.y*H,r*1.32,r*1.32,'#fff69928');star(p.x*W,p.y*H,r,'#fffccd')
  })
  if(!s.landed){
   for(let i=8;i>=0;i--){
    const f=Math.max(0,u-i*.021)
    const x=mix(s.end.x,s.flower.x,f)*W+Math.sin(f*PI)*44*S
    const y=mix(s.end.y,s.flower.y,f*f)*H-22*S*Math.sin(f*PI)
    star(x,y,(i?10-i:19)*S,i?'#ffdf80':'#fffad3')
   }
  }
 }
 ctx.restore()
}
function traceDoodle(t){
 const width=.226*W,x=.655*W,y=.739*H
 const wave=f=>[x+f*width,y+Math.sin(f*PI*3.1)*Math.min(.031*H,22*S)]
 ctx.save();ctx.beginPath()
 for(let i=0;i<=60;i++)ctx.lineTo(...wave(i/60))
 ctx.setLineDash([7,8])
 ctx.strokeStyle='#66473db0';ctx.lineWidth=7;ctx.stroke();ctx.strokeStyle='#fffbea';ctx.lineWidth=3.7;ctx.stroke()
 ctx.setLineDash([])
 const [px,py]=wave(Math.min(1,t%3200/2550))
 place(px,py,clamp(S,.73,1.24),()=>{
  ctx.rotate(.63);path('M0 0L-7 -13V-39H7V-13Z','#ffcb45','#8e5629',2.5)
  path('M-7 -13L0 0 7 -13Z','#ffeac9','#8e5629',2)
  path('M-7 -37v-5q0-5 6-5h3q5 0 5 5v5Z','#ff8d93','#8e5629',2)
  path('M-2 -32V-17',null,'#fff191',3);oval(0,0,3,3,'#78452e')
 })
 ctx.restore()
}
