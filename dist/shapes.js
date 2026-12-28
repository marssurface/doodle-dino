// All shape tests use square pixels. Each candidate is a cluster of nearby strokes.
function readShape(points,mode,minSize){
 let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity
 for(const {x,y} of points){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
 let w=r-l,h=b-t,x=(l+r)/2,y=(t+b)/2
 if(w<minSize||h<minSize*.23)return null
 if(mode===1){
  if(h/w<.58||h/w>1.94)return null
  const arc=new Set();let inner=0
  for(let p of points){
   let dx=(p.x-x)*2/w,dy=(p.y-y)*2/h,d=Math.hypot(dx,dy)
   if(d<.53)inner++
   if(d>.59&&d<1.26)arc.add(Math.floor((Math.atan2(dy,dx)+Math.PI)*12/Math.PI)%24)
  }
  if(arc.size<20||inner>points.length*.14)return null
 }else{
  if(h/w<.145||h/w>1.12)return null
  const bands=Array.from({length:13},()=>[])
  for(const p of points)bands[Math.min(12,Math.floor((p.x-l)/w*13))].push((p.y-t)/h)
  if(bands.some(a=>!a.length))return null
  let top=bands.map(a=>a.sort((a,b)=>a-b)[Math.floor(a.length*.22)])
  let peak=top.indexOf(Math.min(...top))
  if(peak<3||peak>9||top[0]<.46||top[12]<.46||top[6]>.46)return null
  for(let i=1;i<13;i++)if((top[i]-top[i-1])*(i<=peak?1:-1)>.29)return null
 }
 return {x,y,w,h}
}
function paperShape(greens,reds,ink,w,h,mode,components){
 const d=greens[0]
 if(!d)return {tip:mode===1?'左边画绿色小恐龙':'画一只绿色小恐龙'}
 let a=mode===1?reds.find(p=>p.x>d.x+.27):{x:d.x,y:d.y}
 if(!a)return {tip:'右边画一个红苹果'}
 const candidates=[]
 // Ignore table borders, the drawing of the animal itself and marks far to its side.
 for(let i=0;i<w*h;i++){
  if(!ink[i])continue
  const x=i%w,y=i/w|0
  if(y>=d.t*h-1||Math.abs(x-d.x*w)>.38*w||y<.035*h||x<.03*w||x>.97*w)ink[i]=0
 }
 const boxes=components(ink).slice(0,8)
 for(let box of boxes){
  const group=[box]
  for(let other of boxes)if(other!==box&&Math.max(other.l-box.r,box.l-other.r)*w<w*.036&&Math.max(other.t-box.b,box.t-other.b)*h<w*.045)group.push(other)
  const left=Math.round(Math.min(...group.map(b=>b.l))*w),right=Math.round(Math.max(...group.map(b=>b.r))*w)
  const low=Math.round(Math.max(...group.map(b=>b.b))*h),high=Math.round(Math.min(...group.map(b=>b.t))*h)
  const pts=[]
  for(let y=high;y<=low;y++)for(let x=left;x<=right;x++)if(ink[y*w+x])pts.push({x,y})
  const s=readShape(pts,mode,Math.max(11,w*(mode===1?.053:.105)))
  if(s&&Math.abs(s.x-d.x*w)<(mode===1?.215*w:.39*s.w)&&s.h<h*.61&&
    (mode===1||s.w>(d.r-d.l)*w*.65))candidates.push({x:s.x/w,y:s.y/h,w:s.w/w,h:s.h/h})
 }
 return {d,a,L:d.x,R:a.x,shape:candidates[0]||null}
}
if(typeof module!=='undefined')module.exports={readShape,paperShape}
