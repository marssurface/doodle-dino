// Analyse the source frame, before any screen margins are added.
function scanInk(data,w,h,mode=0){
 const n=w*h,green=new Uint8Array(n),red=new Uint8Array(n),blue=new Uint8Array(n),ink=new Uint8Array(n)
 const q=new Int32Array(n)
 for(let i=0;i<n;i++){
  let x=i%w,y=i/w|0,r=data[4*i],g=data[4*i+1],b=data[4*i+2]
  if(x<w*.018||x>w*.982||y<h*.018||y>h*.982||data[4*i+3]<80)continue
  if(x<w*(mode===2?.95:.47)&&g>r*1.025&&g>b*1.14&&g-b>27&&g>55)green[i]=1
  // Pink and true red are acceptable. Exclude orange, wood and skin tones.
  if(x>w*.53&&r>125&&r>g*1.35&&r-b>38&&r-g>52&&g-b<(r-g)*.29+5)red[i]=1
  if(x>w*.18&&x<w*.82&&b>r*1.22&&b>g*1.025&&b-r>27)blue[i]=1
  if((Math.max(r,g,b)<117&&Math.max(r,g,b)-Math.min(r,g,b)<52)||
    (r<197&&g<132&&r-g>21&&r-b>30&&g-b>1&&g-b<(r-g)*1.3))ink[i]=1
 }
 function spread(a){
  const out=new Uint8Array(n)
  for(let i=w+1;i<n-w-1;i++)if(a[i]){
   for(let j=i-w;j<=i+w;j+=w)out[j-1]=out[j]=out[j+1]=1
  }
  return out
 }
 function components(a){
  const groups=[],mask=spread(a)
  for(let i=0;i<n;i++)if(mask[i]){
   let size=1,m=0,xs=0,ys=0,l=w,r=0,t=h,b=0
   q[0]=i;mask[i]=0
   for(let j=0;j<size;j++){
    let k=q[j],x=k%w,y=k/w|0
    if(a[k]){m++;xs+=x;ys+=y;l=Math.min(x,l);r=Math.max(x,r);t=Math.min(y,t);b=Math.max(y,b)}
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
     let p=k+dy*w+dx
     if(mask[p]&&x+dx>=0&&x+dx<w){q[size++]=p;mask[p]=0}
    }
   }
   if(m>=Math.max(5,n*.00016))groups.push({m,x:xs/m/w,y:ys/m/h,l:l/w,r:r/w,t:t/h,b:b/h})
  }
  return groups.sort((a,b)=>b.m-a.m)
 }
 const apples=components(red).filter(p=>p.r-p.l<.32&&(p.b-p.t)*h<w*.42&&p.m>n*.00038)
 const dinos=components(green).filter(p=>p.m>n*.00038&&(p.b-p.t)*h<w*.65)
 if(mode)return paperShape(dinos,apples,ink,w,h,mode,components)
 if(!dinos.length)return {tip:'把绿色恐龙放在画面左边'}
 if(!apples.length)return {tip:'把红苹果放在画面右边'}
 let best=null
 for(let a of apples.slice(0,5))for(let d of dinos.slice(0,6)){
  let span=a.x-d.x,mid=(a.y+d.y)/2,dist=Math.abs(a.y-d.y)
  if(span<.26||dist>Math.min(.46,.38*w/h))continue
  // Use local water density to join the stretches above and below a bridge.
  let left=Math.round((d.x+.12*span)*w),right=Math.round((a.x-.12*span)*w)
  let radius=Math.round(Math.min(h*.32,w*.24)),cy=Math.round(mid*h)
  const cols=new Uint16Array(w)
  for(let y=Math.max(0,cy-radius);y<=Math.min(h-1,cy+radius);y++)
   for(let x=left;x<=right;x++)cols[x]+=blue[y*w+x]
  let peak=Math.max(...cols),total=0,lo=-1,hi=-1
  if(peak<radius*.12)continue
  for(let x=left;x<=right;x++)if(cols[x]>=peak*.26){
   total+=cols[x];if(lo<0)lo=x;hi=x
  }
  if(total<n*.001||hi-lo<w*.035)continue
  let score=Math.sqrt(a.m*d.m)*Math.sqrt(total)*span/(1+dist*6)
  if(!best||score>best.score)best={score,d,a,lo,hi,mid,radius}
 }
 if(!best)return {tip:'让绿色恐龙和红苹果分开，中间画一条竖直蓝河'}
 let {d,a,lo,hi,mid,radius}=best
 const L=lo/w,R=hi/w
 // A bridge needs blue water both upstream and downstream. Reject the
 // page edge, phone bezel and letterboxing, even on a very wide photo.
 const lines=[]
 const margin=Math.min((hi-lo)*.62,w*.115)
 for(let i=0;i<n;i++)if(i%w<lo-margin||i%w>hi+margin||Math.abs((i/w|0)-mid*h)>radius)ink[i]=0
 for(let c of components(ink)){
  if(c.l>L+.012||c.r<R-.012||c.r-c.l>.81||c.b-c.t>.36||
    Math.abs(c.y-mid)*h>radius*.88||c.l<d.x-.07||c.r>a.x+.07)continue
  let cy=Math.round(c.y*h),above=0,below=0
  for(let x=lo;x<=hi;x++){
   let up=false,down=false
   for(let k=2;k<=radius;k++){
    if(blue[(cy-k)*w+x])up=true
    if(blue[(cy+k)*w+x])down=true
   }
   if(up)above++
   if(down)below++
  }
  if(Math.min(above,below)<(hi-lo)*.43)continue
  lines.push(c)
 }
 let bridge=null
 if(lines.length){
  const first=lines[0]
  const rails=lines.filter(c=>Math.abs(c.y-first.y)*h<Math.min(.19*h,.21*w))
  const l=Math.max(d.x+.035,Math.min(...rails.map(c=>c.l))),r=Math.min(a.x-.085,Math.max(...rails.map(c=>c.r)))
  let t=Math.min(...rails.map(c=>c.t)),b=Math.max(...rails.map(c=>c.b))
  // Sample the two outer rails together so the deck follows their midpoint.
  let points=[]
  for(let j=0;j<=40;j++){
   let x=l+(r-l)*j/40,cx=Math.round(x*w),top=h,bottom=-1
   for(let y=Math.round(t*h);y<=Math.round(b*h);y++)for(let k=-2;k<=2;k++)
    if(ink[y*w+cx+k]){top=Math.min(top,y);bottom=Math.max(bottom,y)}
   if(bottom>=0)points.push({x,y:(top+bottom)/2/h})
  }
  if(points.length>=35){
   // A pencil touching one end can merge into the rail. Follow the
   // continuous stroke outwards, ignoring abrupt spikes at either edge.
   let center=points.length>>1
   for(let dir of [-1,1]){
    let step=0
    for(let i=center+dir;points[i];i+=dir){
     let prev=points[i-dir],p=points[i],delta=p.y-prev.y
     const limit=Math.max(1.6/h,Math.abs(p.x-prev.x)*.57*w/h)
     if(Math.abs(delta-step)>limit)delta=step*.86
     p.y=prev.y+delta;step=step*.55+delta*.45
    }
   }
   bridge={l,r,t,b,y:points[center].y,points}
  }
 }
 return {d,a,L,R,bridge}
}
if(typeof module!=='undefined')module.exports=scanInk
