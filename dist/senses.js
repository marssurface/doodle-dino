// Only start optional inputs after a specific button press. The samples are
// reduced to level/brightness, with separate thresholds to avoid retriggers.
const sensors={mic:null,cover:null,motion:null}
const buttonText={mic:['开启麦克风','关闭麦克风'],motion:['开启摇动','关闭摇动'],cover:['开启遮光','关闭遮光']}
const probe=document.createElement('canvas')
probe.width=16;probe.height=12
const probeCtx=probe.getContext('2d',{willReadFrequently:true})
function sensorLabels(){
 const names=[]
 for(const [key,labels] of Object.entries(buttonText)){
  const on=!!sensors[key]
  const b=$('#'+key)
  b.setAttribute('aria-pressed',on);b.textContent=labels[+on]
  if(on)names.push(({mic:'麦克风',cover:'相机',motion:'摇动'})[key])
 }
 $('#onAir').hidden=!names.length
 $('#onAir').textContent=names.join(' · ')+' 已开'
}
function sensorOff(key){
 const old=sensors[key];sensors[key]=null
 if(old?.stream)old.stream.getTracks().forEach(track=>track.stop())
 if(old?.source)old.source.disconnect()
 if(old?.vid)old.vid.srcObject=null
 if(old?.listener)window.removeEventListener('devicemotion',old.listener)
 sensorLabels()
}
function endSenses(){
 for(const key in sensors)sensorOff(key)
 $('#senseStatus').textContent='感应已关。也可以点左边的按钮试玩。'
}
async function sensorOn(key){
 const status=$('#senseStatus')
 if(sensors[key]){sensorOff(key);status.textContent='已关闭。';return}
 const obj=sensors[key]={last:0,started:performance.now()}
 const valid=()=>sensors[key]===obj&&exploring&&!document.hidden
 status.textContent='正在等待设备授权…';sensorLabels()
 try{
  if(key==='motion'){
   const motion=window.DeviceMotionEvent
   if(!motion)throw Error()
   if(typeof motion.requestPermission==='function'&&await motion.requestPermission()!=='granted')throw Error()
   if(!valid())return
   obj.listener=e=>{
    const p=e.accelerationIncludingGravity||e.acceleration
    if(!p||p.x==null)return
    obj.sampled=true
    const t=performance.now()
    if(obj.prev&&Math.hypot(p.x-obj.prev.x,p.y-obj.prev.y,p.z-obj.prev.z)>11&&t-obj.last>2000&&!popup.open){
     world.signal('shake',viewport(),t);obj.last=t
    }
    obj.prev={x:p.x,y:p.y,z:p.z}
   }
   window.addEventListener('devicemotion',obj.listener)
   status.textContent='回到草地，轻轻摇一摇手机。'
   setTimeout(()=>{if(valid()&&!obj.sampled){sensorOff(key);status.textContent='没有收到摇动数据，可以点左侧按钮试玩。'}},5000)
  }else{
   const mic=key==='mic'
   if(mic&&ac?.state==='suspended')await ac.resume()
   if(mic&&!ac)throw Error()
   const media=await navigator.mediaDevices.getUserMedia(mic?{audio:{autoGainControl:false,noiseSuppression:false,echoCancellation:true},video:false}:{video:{facingMode:{ideal:'environment'},width:{ideal:320}},audio:false})
   if(!valid()){media.getTracks().forEach(track=>track.stop());return}
   obj.stream=media
   media.getTracks()[0].onended=()=>{if(sensors[key]===obj)sensorOff(key)}
   if(mic){
    obj.source=ac.createMediaStreamSource(media)
    obj.analyser=ac.createAnalyser();obj.analyser.fftSize=1024;obj.source.connect(obj.analyser)
    obj.data=new Float32Array(1024);obj.floor=.007;obj.last=performance.now()
    status.textContent='回到草地，对着麦克风吹一口气，或拍一下手。'
   }else{
    const vid=obj.vid=document.createElement('video')
    vid.muted=true;vid.playsInline=true;vid.autoplay=true;vid.srcObject=media
    await vid.play()
    if(!valid())return
    status.textContent='回到草地，遮住后置镜头，再移开手。'
   }
  }
 }catch{
  if(sensors[key]===obj){
   sensorOff(key)
   status.textContent='这里暂时无法使用'+({mic:'麦克风',cover:'相机',motion:'摇动感应'})[key]+'。可以点左侧按钮试玩，或在手机浏览器里打开并允许访问。'
  }
 }
}
function senseTick(t){
 if($('#wand').getAttribute('aria-pressed')!==String(!!spell))$('#wand').setAttribute('aria-pressed',!!spell)
 if(popup.open||!exploring)return
 const m=sensors.mic
 if(m?.data){
  m.analyser.getFloatTimeDomainData(m.data)
  let sum=0,peak=0
  for(let val of m.data){sum+=val*val;peak=Math.max(peak,Math.abs(val))}
  const rms=Math.sqrt(sum/m.data.length)
  if(rms<Math.max(.045,m.floor*2))m.floor=m.floor*.94+.06*rms
  const loud=rms>Math.max(.047,m.floor*3.2)||peak>.47
  if(loud&&t-m.last>1350){
   if(!m.start)m.start=t
   m.recent=t
   if(t-m.start>280){world.signal('wind',viewport(),t);m.start=0;m.last=t}
  }else if(m.start&&t-m.recent>85){
   world.signal('clap',viewport(),t);m.start=0;m.last=t
  }
 }
 const c=sensors.cover
 if(c?.vid?.readyState>=2&&t-c.last>170){
  c.last=t
  probeCtx.drawImage(c.vid,0,0,16,12)
  const data=probeCtx.getImageData(0,0,16,12).data
  let sum=0
  for(let i=0;i<data.length;i+=4)sum+=(data[i]+2*data[i+1]+data[i+2])*.25
  let light=sum/192
  if(light>50)c.ready=true
  c.dark=light<23?(c.dark||0)+1:0
  if(c.ready&&c.dark>=3&&!c.covered){
   c.covered=true;c.changed=!world.night
   world.signal('dark',viewport(),t)
  }
  if(c.covered&&light>50){
   c.covered=false
   if(c.changed)world.signal('bright',viewport(),t)
  }
 }
}
for(const key of Object.keys(sensors))$('#'+key).onclick=()=>sensorOn(key)
for(const b of document.querySelectorAll('[data-act]'))b.onclick=()=>{
 popup.close();spell=''
 world.signal(b.dataset.act==='dark'&&world.night?'bright':b.dataset.act,viewport(),performance.now())
}
$('#onAir').onclick=()=>panel('senses')
$('#off').onclick=endSenses
$('#senseOK').onclick=()=>popup.close()
window.addEventListener('pagehide',endSenses)
document.addEventListener('visibilitychange',()=>{if(document.hidden)endSenses()})
$('#mode').addEventListener('click',endSenses)
sensorLabels()
requestAnimationFrame(animate)
