let level=0,figure=null
const scenes=[
 {tool:'画桥',prompt:'画一座桥，帮小恐龙吃到苹果',action:'小恐龙出发啦！',win:'吃到苹果啦！',guide:'用手指或鼠标把两个黄点连起来。也可以分别点一下两岸的黄点。',paper:'左边涂绿色小恐龙，右边涂红苹果，中间画一条竖直的蓝河。',tip:'用黑色或棕色粗笔连通两岸',line:'M115 76 225 66'},
 {tool:'画圈',prompt:'画个圈，让小恐龙飞过河',action:'气球带着小恐龙飞起来啦！',win:'飞过小河啦！',guide:'在虚线附近画个圈。圆的、椭圆的、留一点小缺口的都可以。气球会带着小恐龙飞去吃苹果。',paper:'左下方涂绿色小恐龙，右下方涂红苹果。小恐龙头顶留一块空白。',tip:'用黑色粗笔在恐龙上方画一个空心圈，和恐龙留点空隙',line:'M72 12 C42 12 43 58 72 58 C102 58 102 12 72 12Z'},
 {tool:'画屋顶',prompt:'画个尖屋顶，帮小恐龙躲雨',action:'小恐龙躲好啦，雨就要停了！',win:'雨停了，彩虹出来啦！',guide:'在小恐龙头顶画个大大的尖角。可以从左画到右，也可以分两笔在顶上碰头。',paper:'在白纸中间偏下涂一只绿色小恐龙，头顶留出画屋顶的位置。',tip:'用黑色粗笔在头顶画一个宽宽的尖角，和恐龙留点空隙',line:'M108 56 L168 12 L228 56'}
]
const tabs=Array.from(document.querySelectorAll('#levels button'))
function choose(n,keepCamera=false){
 if(exploring){saveMeadow();endSenses();spell=''}
 exploring=false; main.style.transform=""; main.classList.remove("explore");$("#free").hidden=false;$("#ideas span").textContent="提示";$("#ideas").setAttribute("aria-label","玩法提示")
 level=n;figure=null
 main.dataset.level=n
 const s=scenes[n]
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
 $('#pen span').textContent=s.tool
 cv.setAttribute('aria-label',s.guide)
 $('#win h2').textContent=s.win
 $('#next').textContent='换个故事'
 $('#storyHelp h2').textContent=['画桥过河','气球飞行','雨中小屋'][n]
 $('#storyHelp p').textContent=s.guide
 $('#storyHelp p+p').textContent='画好了就会自动出发。橡皮能擦掉笔迹，点「重来」可以清空重画。也可以点「纸上玩」，用彩笔在纸上玩。'
 setPaper(n)
 if(keepCamera)return
 if(kind!=='meadow')switchMode('meadow')
 else{reboot();layout()}
}
let paperLevel=0
function setPaper(n){
 paperLevel=n;const s=scenes[n];tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
 $('#setup p').textContent='白纸铺满取景框。'+s.paper+'可以用大色块代替。'
 $('#setup p+p').textContent=s.tip+'，移开手。也可以选照片，或用示例画纸试试。'
 $('.example').setAttribute('aria-label',s.paper+s.tip)
 document.querySelectorAll('.water').forEach(p=>p.style.display=n?'none':'')
 $('#sampleDino').setAttribute('transform',n===1?'translate(21 47) scale(.76)':n===2?'translate(119 47) scale(.76)':'translate(0 0)')
 $('#sampleApple').style.display=n===2?'none':''
 $('#sampleApple').setAttribute('transform',n===1?'translate(0 25)':'translate(0 0)')
 $('#inkSample').setAttribute('d',s.line)
}
function complete(){
 state='done';eaten=now;celebrate();$('#win').hidden=false

}
function target(){
 const x=home.x*W,y=home.y*H
 if(level===1){
  const size=Math.min(W*.19,H*.20,153*S)
  return {x:kind==='meadow'?W*.464:x,y:kind==='meadow'?H*.432:Math.max(.32*H,y-171*S-size*.5),w:size,h:size*1.06}
 }
 const w=Math.min(245*S,W*.55,H*.43)
 return {x,y:Math.max(H*.33,y-161*S-w*.18),w,h:w*.38}
}
function shapeGuide(){
 const g=target()
 ctx.save();ctx.beginPath()
 if(level===1)ctx.ellipse(g.x,g.y,g.w*.5,g.h*.5,0,0,TAU)
 else{ctx.moveTo(g.x-g.w/2,g.y+g.h/2);ctx.lineTo(g.x,g.y-g.h/2);ctx.lineTo(g.x+g.w/2,g.y+g.h/2)}
 ctx.setLineDash([10,9]);ctx.lineDashOffset=-now*.018;ctx.strokeStyle='#21543f95';ctx.lineWidth=7;ctx.stroke()
 ctx.strokeStyle='#fffdee';ctx.lineWidth=3.7;ctx.stroke();ctx.setLineDash([])
 for(let sign of level===1?[0]:[-1,1]){
  oval(g.x+sign*g.w/2,g.y+(sign?1:-1)*g.h/2,clamp(10*S,7,14),clamp(10*S,7,14),'#ffc139','white',3)
 }
 ctx.restore()
}
function tryShape(){
 let paths=tracks.map(line=>line.map(p=>({x:p.x*W,y:p.y*H})))
 const g=target()
 for(let i=0;i<paths.length;i++){
  let line=paths[i]
  for(let j=0;j<i;j++){
   let other=paths[j],near=line.some(p=>other.some(q=>Math.hypot(p.x-q.x,p.y-q.y)<Math.max(18,g.w*.1)))
   if(near){line=line.concat(other);paths[i]=line}
  }
  const s=readShape(line,level,g.w*.39)
  if(!s)continue
  if(level===2&&(Math.abs(s.x-g.x)>s.w*.46||s.y>home.y*H-54*S||s.w<g.w*.57))continue
  if(level===1&&(Math.abs(s.x-g.x)>.32*W||s.y>home.y*H+g.h*.3))continue
  launch({x:s.x/W,y:s.y/H,w:s.w/W,h:s.h/H});return
 }
 hint(level===1?'再绕一圈，让两头碰一碰':'在头顶画个大尖角，两边连起来')
}
function launch(s,real=false){
 figure=s;physical=real;started=performance.now();state='walking';hintUntil=0
 route=[{x:s.x,y:s.y}];tracks=[];tone(195,.21,515)
}
function balloon(x,y,w,h,handX,handY){
 ctx.save()
 ctx.beginPath();ctx.moveTo(handX,handY)
 ctx.quadraticCurveTo((handX+x)*.5+Math.cos(now*.004)*9*S,(handY+y+h/2)*.5,x,y+h/2)
 ctx.strokeStyle='#643926';ctx.lineWidth=3*S;ctx.stroke()
 ctx.translate(x,y);ctx.scale(w/100,h/110);ctx.rotate(.05*Math.sin(now*.004))
 path('M0 50L-6 61H7Z','#ff6856','#872d35',3)
 path('M0 53C-43 44 -64 -17 -31 -43 Q0 -68 31 -43 C64 -17 43 44 0 53Z',grad(-53,50,'#ffad88','#ff635f','#d6345a'),'#923244',3)
 oval(-21,-25,6,13,'#fff6e5',null,0,.64);oval(-29,-7,3,4,'#ffe5d2')
 star(17,6,12,'#ffecac');ctx.restore()
}
function shelter(x,y,w,h,floor,u){
 ctx.save();ctx.translate(x,y)
 let half=w*.44,post=Math.max(7,14*S)
 for(let sign of [-1,1]){
  ctx.fillStyle='#885333';ctx.beginPath();ctx.roundRect(half*sign-post*.5,h*.37,post,(floor-y-h*.37)*u,4);ctx.fill()
  ctx.fillStyle='#f6b867';ctx.fillRect(half*sign-post*.25,h*.39,post*.3,(floor-y-h*.39)*u)
 }
 ctx.scale(w/240,h/95)
 path('M-110 43L0 -44 110 43Z','#ffcf76','#874632',4)
 path('M-127 38L-7 -54Q0 -60 7 -54L127 38Q129 55 111 56L0 -27 -111 56Q-128 55 -127 38Z',grad(-53,54,'#ffad52','#f56c38','#cf4531'),'#813b2f',4)
 for(let j=-3;j<=3;j++)oval(j*30,36,5,4,'#d58544')
 star(0,11,16,'#fffcdb');ctx.restore()
}
function weather(age){
 const f=figure?clamp((age-750)/1700,0,1):0
 ctx.save();ctx.fillStyle='rgba(30,62,112,'+(.36*(1-f))+')';ctx.fillRect(0,0,W,H)
 if(f>0){
  ctx.save();ctx.globalAlpha=.84*f
  const radius=Math.min(W*.43,H*.48)
  for(let [i,c] of ['#ff7462','#ffa343','#ffdd4d','#7bdc72','#61c2f4','#b499ef'].entries()){
   ctx.beginPath();ctx.arc(W*.50,H*.75,radius*(1-i*.052),PI,TAU);ctx.lineWidth=radius*.055;ctx.strokeStyle=c;ctx.stroke()
  }ctx.restore()
 }
 ctx.globalAlpha=1-f
 ctx.strokeStyle='#d7f7ffcc';ctx.lineWidth=Math.max(1.6,S*2.7)
 ctx.beginPath()
 for(let i=0;i<115;i++){
  let y=((i*.2731+now*.00068)%1)*H,x=((i*.61803+1-y/H*.08)%1)*W
  if(figure&&Math.abs(x-home.x*W)<125*S&&y>home.y*H-187*S)continue
  ctx.moveTo(x,y);ctx.lineTo(x-2*S,y+13*S)
 }ctx.stroke();ctx.restore()
}
function drawScene(age){
 const f=figure?clamp(age/440,0,1):0,u=figure?clamp((age-440)/2410,0,1):0
 let x=home.x*W,y=home.y*H
 if(!figure){shapeGuide();tracks.forEach(ink);if(active)ink(active)}
 if(level===1){
  const lift=Math.min(H*.17,108*S),q=u*u*(3-2*u)
  x=mix(x,goal.x*W-53*S,q);y=mix(y,goal.y*H,q)-Math.sin(u*PI)*lift
  if(figure){
   let g=target(),p=figure,sw=clamp(p.w*W,g.w*.75,g.w*1.45),sh=clamp(p.h*H,g.h*.78,g.h*1.35)
   const bx=mix(p.x*W,x+Math.sin(now*.004)*12*S+39*S,clamp(u*4,0,1))
   const by=mix(p.y*H,Math.max(sh*.54+4,y-154*S-sh*.51),clamp(u*4,0,1))
   balloon(bx,by,sw*f,sh*f,x+16*S,y-45*S)
  }
  const bite=clamp((u-.88)/.12,0,1)
  if(state!=='done')apple(goal.x*W,goal.y*H-38*S*(kind==='meadow'?bite:1),1-bite*.9)
 }else if(figure){
  const g=target(),p=figure
  let w=clamp(p.w*W,208*S,305*S),h=clamp(p.h*H,69*S,127*S)
  shelter(mix(p.x*W,x,f),mix(p.y*H,y-164*S-h/2,f),w*f,h*f,y,f)
 }
 if(u>=1&&state==='walking')complete()
 dino(x,y,now*.012,level===1&&u>0&&u<1,state==='done')
}
