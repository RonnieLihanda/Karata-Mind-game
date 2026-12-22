const board=document.querySelector('canvas'), ctx=board.getContext('2d')
const modes=[...document.querySelectorAll('nav button')]
const art=[['🔵','⭐','💎','🫧','🪙','🪐'],['🥤','🎩','🐚','🧺','🎁','🏆']]
let data={wins:0,tokens:0,open:[1,1],stars:{},loss:{}}
try{data=JSON.parse(localStorage.karata1||'null')||data}catch{}
function save(){
 try{localStorage.karata1=JSON.stringify(data)}catch{note.textContent='Progress available for this session only'}
 wallet.textContent=data.wins*100+' pts   •   ◉ '+data.tokens
}
let mode=0,level=0,key,n,cols,count,slots,targets,picks,phase,icon
function load(m,l){
 mode=m;level=l;key=m+'-'+l
 phase='ready';save()
 modes.forEach((b,i)=>{b.disabled=false;b.classList.toggle('active',i===m)})
 levels.replaceChildren()
 for(let i=0;i<6;i++){
  const b=document.createElement('button')
  b.textContent=data.stars[m+'-'+i]?'★':i+1
  const buy=i===data.open[m]&&data.stars[m+'-'+(i-1)]&&data.tokens>0
  b.title='Level '+(i+1);b.disabled=i>=data.open[m]&&!buy
  if(buy)b.textContent='◉1'
  b.className=i===l?'active':'';b.onclick=()=>{
   if(buy){if(!confirm('Spend 1 token to unlock level '+(i+1)+'?'))return
    data.tokens--;data.open[m]++}
   load(m,i)
  };levels.append(b)
 }
 n=(m?[4,6,9,12,16,25]:[4,6,6,8,10,12])[l]
 cols=Math.ceil(Math.sqrt(n));count=m?1:[1,1,2,2,3,3][l]
 slots=Array.from({length:n},(_,i)=>i);targets=[];picks=[]
 icon=art[m][l]
 message.textContent=m?'Follow the object hiding the gold.':'Track '+count+' glowing '+(count===1?'object.':'objects.')
 action('Play level '+(l+1),start);draw()
}
function action(label,fn){go.textContent=label;go.disabled=!fn;go.onclick=fn}
function point(i){
 const row=Math.floor(i/cols),step=800/cols
 return [(i%cols+(cols-Math.min(cols,n-row*cols)+1)/2)*step,400+(row-(Math.ceil(n/cols)-1)/2)*step]
}
function draw(a=-1,b=-1,t=0){
 ctx.clearRect(0,0,800,800)
 const r=290/cols
 slots.forEach((id,i)=>{
  let [x,y]=point(i)
  if(i===a||i===b){
   const [u,v]=point(i===a?b:a),s=Math.sin(Math.PI*t)*.4
   x+=(u-x)*t-(v-y)*s;y+=(v-point(i)[1])*t+(u-point(i)[0])*s
  }
  const marked=targets.includes(id)&&(phase==='show'||phase==='result')
  ctx.save();ctx.translate(x,y)
  ctx.filter='hue-rotate('+(Math.floor((data.loss[key]||0)/3)*115%360)+'deg)'
  ctx.fillStyle=['#214062','#644433','#493d76'][Math.floor((data.loss[key]||0)/3)%3]
  ctx.beginPath();ctx.arc(0,0,r*.94,0,7);ctx.fill()
  ctx.font=r*1.35+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText(marked&&mode?'🟡':icon,0,0);ctx.filter='none'
  if(marked||picks.includes(id)){
   ctx.strokeStyle=marked?'#ffda65':phase==='result'?'#ff758e':'#70ffe6'
   ctx.lineWidth=10;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.stroke()
  }
  if(['pick','result'].includes(phase)){
   ctx.fillStyle='#09162b';ctx.beginPath();ctx.arc(0,r*.55,r*.35,0,7);ctx.fill()
   ctx.fillStyle='white';ctx.font='bold '+r*.45+'px system-ui';ctx.fillText(i+1,0,r*.55)
  }
  ctx.restore()
 })
}
function start(){
 document.querySelectorAll('nav button,#levels button').forEach(b=>b.disabled=true)
 while(targets.length<count){
  const id=Math.floor(Math.random()*n);if(!targets.includes(id))targets.push(id)
 }
 phase='show';message.textContent='Remember the gold rings';action('Get ready…',null);draw()
 setTimeout(()=>{
  phase='move';message.textContent='Keep watching…'
  let left=12+level*6
  function swap(){
   const a=Math.floor(Math.random()*n)
   const near=slots.map((_,i)=>i).filter(i=>Math.hypot(...point(i).map((v,j)=>v-point(a)[j]))<910/cols&&i!==a)
   const b=near[Math.floor(Math.random()*near.length)]
   const begin=performance.now()
   function frame(now){
    const t=Math.min(1,Math.max(0,(now-begin)/(800-level*70)))
    draw(a,b,t)
    if(t<1)return requestAnimationFrame(frame)
    ;[slots[a],slots[b]]=[slots[b],slots[a]]
    if(--left)return swap()
    phase='pick';message.textContent='Choose '+count+'. Tap again to deselect.';action('Confirm',null);draw()
   }
   requestAnimationFrame(frame)
  }
  swap()
 },2000)
}
board.onclick=e=>{
 if(phase!=='pick')return
 const rect=board.getBoundingClientRect()
 const i=slots.findIndex((_,i)=>Math.hypot(...point(i).map((v,j)=>v-800*(j?e.clientY-rect.top:e.clientX-rect.left)/rect.width))<360/cols)
 if(i<0)return
 const id=slots[i]
 if(picks.includes(id))picks=picks.filter(x=>x!==id)
 else if(picks.length<count)picks.push(id)
 action('Confirm',picks.length===count?finish:null);draw()
}
function finish(){
 if(phase!=='pick')return
 phase='result';draw()
 const win=picks.every(id=>targets.includes(id))
 if(win){data.wins++;data.tokens++;data.stars[key]=true;data.loss[key]=0}
 else data.loss[key]=(data.loss[key]||0)+1
 save()
 message.textContent=win?'Sharp eyes! +100 pts · +1 token':(mode?'Excellent choice. Very empty.':'They gave you the slip!')+' Gold rings show the answer.'
 modes.forEach((b,i)=>{b.disabled=false;b.onclick=()=>load(i,i===mode?level:0)})
 if(win&&level<5){
  const locked=data.open[mode]===level+1
  action(locked?'Unlock next level · 1 token':'Next level',()=>{
   if(locked){data.tokens--;data.open[mode]++}
   load(mode,level+1)
  })
 }else action(win?'Play again':'Retry',()=>load(mode,level))
}
modes.forEach((b,i)=>b.onclick=()=>load(i,0))
load(0,0)
