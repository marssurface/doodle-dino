const atlasButtons=[...document.querySelectorAll('#places button')]
let previousMap=''
function syncMap(updateAddress){
 showPaths()
 previousMap=world.zone+world.cosmos+world.reunited+world.metInSky
 $('#starTrip').hidden=!world.reunited
 $('#map').classList.toggle('surprise',world.reunited&&!world.metInSky)
 const zone=world.zone
 main.dataset.zone=zone
 for(const button of atlasButtons){
  const key=button.dataset.zone
  const current=zone===key
  button.setAttribute('aria-pressed',current)
  if(current){
   const label=world.cosmos?'星海':button.querySelector('b').textContent
   $('#placeName').textContent=label
   $('#map').setAttribute('aria-label','切换场景，当前在'+label)
  }
  button.querySelector('small').textContent=key==='reef'?
    ['打开贝壳，寻找珍珠','碰一下闪光的珍珠','和小鲸鱼一起游泳'][world.finds.reef]:
    key==='glade'?(world.finds.glade===7?'跟着猫头鹰去探险':'点亮蘑菇，唤醒夜里的朋友'):
    (world.babies.length?'带着小恐龙去河边散步':'画个太阳，暖暖龙蛋')
 }
 if(updateAddress)try{
  const u=new URL(location.href)
  u.searchParams.set('scene',world.cosmos?'sky':zone)
  history.replaceState(null,'',u)
 }catch{}
}
function showPaths(){
 const names={meadow:'草地',reef:'珊瑚湾',glade:'森林',sky:'星海'}
 const route=Object.keys(names).slice(0,world.reunited?4:3)
 const index=route.indexOf(world.cosmos?'sky':world.zone)
 document.querySelectorAll('#paths button').forEach((b,i)=>{
  const target=index<0?(i?'meadow':world.zone):route[(index+(i?1:-1)+route.length)%route.length]
  const arrow='<svg aria-hidden="true" viewBox="0 0 20 20"><path d="M1 7H10V2L20 10L10 18V13H1Z"/></svg>'
  b.innerHTML=i?names[target]+arrow:arrow.replace('<svg','<svg style="transform:rotate(180deg)"')+names[target]
  b.setAttribute('aria-label','去'+names[target])
  b.onclick=()=>{
   if(active||world.grab)return
   if(target==='sky')$('#starTrip').click()
   else atlasButtons.find(a=>a.dataset.zone===target).click()
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    $('#game').animate([{opacity:.32,transform:'translateX('+(i?5:-5)+'%)'},{opacity:1,transform:'none'}],{duration:360,easing:'ease-out'})
  }
 })
}
$('#map').onclick=()=>{syncMap(false);panel('atlas')}
for(const b of atlasButtons)b.onclick=()=>{
 spell='';pickTool('pen');active=null;trailOrigin=null
 world.visit(b.dataset.zone,performance.now())
 syncMap(true);saveMeadow();popup.close();tone(360,.23,860)
}
$('#starTrip').onclick=()=>{
 spell='';pickTool('pen');active=null;trailOrigin=null
 if(world.starParty(performance.now())){syncMap(true);saveMeadow();tone(250,.42,990)}
 popup.close()
}
const initialScene=new URL(location.href).searchParams.get('scene')
if(initialScene==='sky'&&world.reunited){
 if(!world.cosmos)world.starParty(performance.now())
}else if(initialScene&&world.visit(initialScene,performance.now()))saveMeadow()
syncMap(false)

function glow(x,y,r,ink){
 const light=ctx.createRadialGradient(x,y,0,x,y,r)
 light.addColorStop(0,ink+'f0');light.addColorStop(.37,ink+'69');light.addColorStop(1,ink+'00')
 oval(x,y,r,r,light)
}
function soap(x,y,r){
 oval(x,y,r,r,'#d1ffff36','#ffffffc7',Math.max(1,r*.057))
 oval(x-r*.36,y-r*.59,r*.3,r*.13,'#ffffffdf',null,0,-.52)
 oval(x+r*.52,y+r*.39,r*.17,r*.09,'#a9edff',null,0,-.86)
}
function ambientArt(g,t){
 if(g.cosmos||g.zone==='meadow')return
 const reef=g.zone==='reef'
 for(let i=0;i<(reef?26:40);i++){
  const a=TAU*((i*.638)%1)+t*.0012
  const x=W*((.618*i+.092)%1)+Math.sin(a)*S*24
  const y=reef?H*(1-((.29+i*.389+t*(.00004+i%5*.000012))%1)):H*(.21+.61*(i*.376%1))+30*S*Math.sin(a*.93)
  if(reef)soap(x,y,(2+9*(i*.623%1))*S)
  else{
   const r=(2.7+Math.sin(a*2)*1.5)*S
   glow(x,y,r*5,'#ffe55f');oval(x,y,r,r,'#fffeca')
  }
 }
 if(reef){
  for(let i=0;i<4;i++){
   const k=(i*.056+t*.000037)%1
   place(W*(k*1.6-.33),H*(.247+.03*Math.sin(i*16))+Math.sin(t*.002+i)*S*9,S*(.68+i%2*.18),()=>{
    ctx.rotate(.08*Math.cos(i+t*.003));friend('fish')
   })
  }
 }
}
function anemone(g,x,y,t){
 place(x,y,S,()=>{
  oval(0,-2,38,9,'#91425138')
  for(let i=-3;i<=3;i++){
   const h=-50+Math.abs(i)*6+5*Math.sin(i*4.3),dx=Math.sin(t*.003+i*.46)*11
   ctx.beginPath();ctx.moveTo(i*4,-12)
   ctx.bezierCurveTo(i*11,-28,i*5-dx,h+12,i*11+dx,h)
   ctx.strokeStyle='#ac4f6d';ctx.lineWidth=14;ctx.stroke()
   ctx.strokeStyle='#ff8579';ctx.lineWidth=9;ctx.stroke()
   oval(i*11+dx,h,7,7,'#ffcc7a','#b0485c',2)
  }
  oval(0,-11,30,11,'#fa796e','#ad4b62',3)
  oval(-12,-13,3,4,'#613045');oval(12,-13,3,4,'#613045')
  path('M-4-10Q0-6 4-10',null,'#613045',2)
 })
 for(const p of g.puffs){
  const u=(t-p.born)/2800
  if(u<0||u>1)continue
  const px=x+u*W*.62*p.speed+S*18*Math.sin(t*.004+p.phase)
  const py=y-45*S-u*H*.76
  soap(px,py,Math.max(1,(1-u)*S*(7+p.phase*3)))
 }
}
function pinkShell(g,t){
 const at=Sketch.landmarks.shell,p=g.pearl(t)
 const u=g.finds.reef?clamp((t-g.opened)/415,0,1):0
 const z=Math.max(.48,S)
 place(at.x*W,at.y*H,z,()=>{
  oval(0,26,68,13,'#9e58364a')
  if(!u)glow(0,-8,88,'#ffed87')
  const bounce=u?0:Math.cos(t*.004)*3
  ctx.translate(0,bounce)
  ctx.save();ctx.translate(0,9-u*6);ctx.scale(1,.71+.38*u)
  path('M-34 7C-78-12-74-47-50-45Q-54-67-27-61C-21-83 18-83 26-61Q53-69 51-45C78-46 76-12 33 7Z',grad(-76,3,'#fff5ec','#ffadc3','#fa648c'),'#a54066',3.4)
  path('M-50-44Q-37-18-12-2M-27-60Q-17-21-7-2M0-66V-3M27-60Q17-21 8-2M51-44Q37-18 12-2',null,'#ffdedd',5)
  if(u){
   ctx.globalAlpha=u
   oval(0,-17,55,24,'#f982a0','#ffc5bf',4)
   oval(0,-8,36,12,'#bf547a')
  }
  ctx.restore()
  if(u<.96)path('M-52 2Q0 10 52 2',null,'#a93d69',4)
  path('M-61-3Q-53 27-24 28Q0 38 23 28Q53 26 61-3Q29 5 0 0Q-30 7-61-3Z',grad(-2,33,'#ffced5','#ff8095','#ee5480'),'#9e3f66',3)
  path('M-41 7Q0 18 39 7',null,'#fff1d9',4)
  for(const j of [-1,1])star(j*62,-21-14*Math.cos(t*.0036+j),10+Math.sin(t*.005+j)*4,'#fffcec')
 })
 if(g.finds.reef===1||t-g.startPearl<1050){
  let q=p
  if(g.found&&g.guest){
   const f=clamp((t-g.startPearl)/1050,0,1)
   q={x:mix(at.x,g.guest.x,f),y:mix(at.y,g.guest.y,f)-Math.sin(f*PI)*.16}
  }
  place(q.x*W,q.y*H,z,()=>{
   glow(0,0,69,'#fff39e')
   oval(0,0,24,24,grad(-21,24,'#fffde3','#ffebfb','#c7a1eb'),'#87629d',2.7)
   oval(-8,-9,8,5,'white',null,0,-.61)
   star(17,-16,11+Math.cos(t*.005)*6,'white')
  })
 }
}
function lampsArt(g,t){
 const points=Sketch.landmarks.lamps
 for(const [i,p] of points.entries()){
  const lit=!!(g.finds.glade&(1<<i)),age=t-g.sparkTimes[i],hue=['#ff6f65','#9767f4','#43c4ce'][i]
  const pulse=age<780?Math.sin(age*.014)*.19*(1-age/780):0
  place(p.x*W,p.y*H,Math.max(.51,S)*(1+pulse),()=>{
   if(i===1){
    oval(0,45,83,22,'#87d6ff66','#bdecffb5',2)
    path('M-9 43L-61 51C-84 21 48 14 62 38C76 67-18 69-48 56Z',grad(29,62,'#c4ed6d','#49b871'),'#337865',2.7)
    path('M1 43 37 34M0 43 35 52M-2 43-20 55',null,'#45854f',2.6)
   }
   oval(0,43,51,9,'#17365042')
   glow(0,0,lit?123+11*Math.sin(t*.005):69,lit?'#ffed56':'#ffdfbb')
   if(lit)for(let k=0;k<8;k++){
    const a=k*TAU/8+t*.0015,x=64*Math.sin(a),y=-14+59*Math.cos(a)
    star(x,y,6+Math.sin(t*.008+k)*3,'#fffd9c')
   }
   ctx.rotate(.05*Math.sin(t*.0026+i*3.5))
   path('M-17-7Q-11 11-25 32Q-26 45 0 44Q28 45 25 30Q15 12 17-7Z',grad(-6,44,'#ffd994',lit?'#fffac3':'#fff4df'),'#8e574e',3.2)
   path('M-53-6C-42-70 41-69 53-6Q54 7 0 7Q-53 7-53-6Z',grad(-54,7,lit?'#fffe9b':'#ffeff9',lit?'#ffc62e':hue,lit?'#ff8741':hue),'#634568',3.7)
   for(const [x,y,r] of [[-26,-23,8],[17,-32,9],[36,-13,5],[-4,-12,6]])oval(x,y,r,r,'#fff8d7')
   if(lit){
    path('M-15 22Q-11 16-7 22M7 22Q11 16 15 22M-5 27Q0 34 5 27',null,'#794245',3)
   }else{
    path('M-15 20Q-11 26-7 20M7 20Q11 26 15 20',null,'#664056',3)
    star(31,-46,11+Math.cos(t*.005+i)*4,'#ffffd6')
   }
  })
 }
}
function whaleArt(t,o){
 ctx.scale(o.face,1)
 ctx.save();ctx.translate(-47,1);ctx.rotate(.23*Math.sin(t*.01))
 path('M0 11Q-36 17-48-22Q-24-29-15-9Q-9-28 12-32Q20-5 0 11Z','#32aacb','#264f85',3.7);ctx.restore()
 path('M-62 0Q-52 11-32-20C-1-70 66-51 73-9C83 39 42 57-6 43Q-44 35-62 0Z',grad(-48,48,'#84edfb','#48bde7','#4987da'),'#264f85',4)
 path('M-30 30Q-11 7 24 17Q48 25 72 7Q60 65-30 30','#ecffff','#365477',2.7)
 oval(5,-30,15,5,'#c2f5ff',null,0,-.41)
 oval(37,5,11,6,'#ffac98')
 if(t-o.wave<1280||t%4000<100)path('M33-9Q42-19 49-9',null,'#203557',4)
 else{oval(41,-10,7.4,10,'#183659');oval(44,-14,2.6,3,'white')}
 path('M48 17Q53 21 58 14',null,'#294867',3)
 ctx.save();ctx.translate(-8,13);ctx.rotate(.44*Math.sin(t*.006))
 path('M-4-3Q-38 11-30 28Q-1 30 9 4','#52b7e7','#315988',3);ctx.restore()
 for(let i=0;i<13;i++){
  const u=(t-o.wave-i*48)/1120
  if(u>=0&&u<1){
   const x=13+Math.sin(i*9)*u*104,y=-44-Math.sin(u*PI)*(90+i%5*17)+74*u*u
   soap(x,y,5+i%5*2)
  }
 }
}
function owlArt(t,o){
 const active=t-o.wave<1800
 const f=Math.sin(t*((active||o.trail) ? .022 : .008))
 for(const j of [-1,1]){
  ctx.save();ctx.scale(j,1);ctx.translate(36,6);ctx.rotate(.51*f)
  path('M-8 1Q6-23 55-33Q69-17 47-6Q55 5 39 12Q28 34-6 19Z','#bd7e5d','#613e58',4)
  path('M18 9Q34 5 44-7',null,'#f7c078',3);ctx.restore()
  oval(j*15,45,12,7,'#ffbd4b','#884948',3)
 }
 path('M-47-10L-49-55Q-44-63-25-47Q0-56 23-47Q52-67 50-52L47-11C58 72-57 72-47-10Z',grad(-51,39,'#eaa065','#bb715b','#854d58'),'#673f52',4)
 oval(0,17,33,28,'#ffd59b')
 for(const j of [-1,1]){
  oval(j*21,-12,25,29,'#fff4d0')
  if(active||t%3710<100){
   path(j===1?'M11-8Q20-21 30-8':'M-30-8Q-20-21-11-8',null,'#54344b',4)
  }else{
   oval(j*21,-12,14,17,'#56364b');oval(j*21+4,-18,5,5,'#fff')
  }
  oval(j*33,6,8,4,'#ff9980')
  path('M-7 22Q0 30 7 22',null,'#e7a467',3)
 }
 path('M-8 0Q0-9 8 0L0 11Z','#ffc347','#a05b39',2.5)
 if(active)for(let i=0;i<17;i++){
  const u=(t-o.wave-i*34)/1120
  if(u>=0&&u<1)star((i%2?1:-1)*(45+u*98),u*Math.sin(i*22)*121,12*(1-u),'#ffef78')
 }
}
function routeArt(o,t){
 const route=o?.trail
 if(!route)return
 const line=route.path
 ctx.save();ctx.beginPath();ctx.moveTo(o.x*W,o.y*H)
 const d=route.length*(t-route.born)/route.duration
 for(const p of line)if(p.at>d)ctx.lineTo(p.x*W,p.y*H)
 ctx.strokeStyle='#7854246a';ctx.lineWidth=Math.max(4,7*S);ctx.stroke()
 ctx.setLineDash([6,7]);ctx.strokeStyle='#fffbe3';ctx.lineWidth=Math.max(3,4.3*S);ctx.stroke()
 star(line.at(-1).x*W,line.at(-1).y*H,S*16,'#ffda48');ctx.restore()
}
function journeyArt(g,t){
 if(previousMap!==g.zone+g.cosmos+g.reunited+g.metInSky)syncMap(true)
 for(const o of g.riders())routeArt(o,t)
 if(g.cosmos&&g.pair){
  g.pair.forEach((o,i)=>{
   routeArt(o,t)
   place(o.x*W,o.y*H+Math.sin(t*.003+i*3)*9*S,S*.81,()=>{
    ctx.rotate(Math.sin(t*.003+i)*.072)
    if(i)owlArt(t,o)
    else whaleArt(t,o)
   })
  })
 }
 if(g.cosmos||g.zone==='meadow')return
 if(g.zone==='reef')pinkShell(g,t)
 else lampsArt(g,t)
 const o=g.guest
 if(o){
  routeArt(o,t)
  place(o.x*W,o.y*H+Math.sin(t*.0035)*7*S,S,()=>{
   ctx.rotate(Math.sin(t*.003)*.06)
   if(g.zone==='reef')whaleArt(t,o)
   else owlArt(t,o)
  })
 }
}
