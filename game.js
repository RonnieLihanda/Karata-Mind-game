const board=document.querySelector('canvas'), ctx=board.getContext('2d')
const modes=[...document.querySelectorAll('nav button')]
const art=[['🔵','⭐','💎','🫧','🪙','🪐'],['🥤','🎩','🐚','🧺','🎁','🏆']]
let data={wins:0,tokens:0,open:[1,1],stars:{},loss:{}}
try{data=JSON.parse(localStorage.karata1||'null')||data}catch{}
function save(){
 try{localStorage.karata1=JSON.stringify(data)}catch{note.textContent='Progress available for this session only'}
 wallet.textContent=Object.keys(data.stars).length+' ★ · '+data.wins*100+' pts   •   ◉ '+data.tokens
}
let mode=0,level=0,key,n,cols,count,slots,targets,picks,phase,icon
function load(m,l,showResult=false){
 mode=m;level=l;key=m+'-'+l
 if(!showResult)phase='ready'
 save()
 wallet.classList.remove('earned')
 secondary.hidden=true
 practice.hidden=(data.loss[key]||0)<3
 practice.onclick=()=>{load(m,l);start(true)}
 bar.style.transform='scaleX(0)'
 modes.forEach((b,i)=>{b.disabled=false;b.classList.toggle('active',i===m)})
 levels.replaceChildren()
 for(let i=0;i<6;i++){
  const b=document.createElement('button')
  b.textContent=data.stars[m+'-'+i]?i+1+'★':i+1
  const buy=i===data.open[m]&&data.stars[m+'-'+(i-1)]&&data.tokens>0
  b.title='Level '+(i+1);b.disabled=i>=data.open[m]&&!buy
  if(buy)b.textContent='◉1'
  b.setAttribute('aria-label',b.title+(buy?' unlock for one token':data.stars[m+'-'+i]?' completed':''));b.className=i===l?'active':'';b.onclick=()=>{
   if(buy){if(!confirm('Spend 1 token to unlock level '+(i+1)+'?'))return
    data.tokens--;data.open[m]++}
   load(m,i)
  };levels.append(b)
 }
 if(showResult)return
 n=(m?[4,6,9,12,16,25]:[4,6,6,8,10,12])[l]
 cols=Math.ceil(Math.sqrt(n));count=m?1:[1,1,2,2,3,3][l]
 slots=Array.from({length:n},(_,i)=>i);targets=[];picks=[]
 icon=[art[m][l],m?'🪣':'🟠',m?'👜':'🟣',m?'🎒':'🟢'][Math.floor((data.loss[key]||0)/3)%4]
 message.textContent=m?'Follow the object hiding the gold.':'Track '+count+' glowing '+(count===1?'object.':'objects.')
 action('Play level '+(l+1)+' · '+seconds[l]+'s',()=>start(false));draw()
}
function action(label,fn){go.textContent=label;go.disabled=!fn;go.onclick=fn}
function point(i){
 const row=Math.floor(i/cols),step=800/cols
 return [(i%cols+(cols-Math.min(cols,n-row*cols)+1)/2)*step,400+(row-(Math.ceil(n/cols)-1)/2)*step]
}
function draw(path=[],t=0){
 ctx.clearRect(0,0,800,800)
 const r=238/cols
 slots.forEach((id,i)=>{
  let [x,y]=point(i)
  const j=path.indexOf(i)
  if(j>=0){
   const [u,v]=point(path[(j+1)%path.length])
   const bend=path.length===2?Math.sin(Math.PI*t)*.26:0
   const dx=u-x,dy=v-y
   x+=dx*t-dy*bend;y+=dy*t+dx*bend
  }
  const marked=targets.includes(id)&&(phase==='show'||phase==='result')
  ctx.save();ctx.translate(x,y)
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
   ctx.fillStyle='white';ctx.font='bold '+r*.45+'px system-ui';ctx.fillText(phase==='result'&&picks.includes(id)?(marked?'✓':'✕'):i+1,0,r*.55)
  }
  ctx.restore()
 })
}
const seconds=[10,12,15,20,25,30]
let training=false,frameId,paused=false
function option(label,fn){
 secondary.hidden=false;secondary.textContent=label;secondary.onclick=fn
}
function start(slow){
 training=slow;paused=false;practice.hidden=true
 document.querySelectorAll('nav button,#levels button').forEach(b=>b.disabled=true)
 let seed=Math.floor(Math.random()*4294967296)
 board.dataset.seed=seed
 function choose(list){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  return list[Math.floor(seed/4294967296*list.length)]
 }
 while(targets.length<count){
  const id=choose(slots);if(!targets.includes(id))targets.push(id)
 }
 // Only use complete squares or adjacent pairs, including staggered last rows.
 const paths=[]
 slots.forEach((_,i)=>{
  for(let j=i+1;j<n;j++){
   const [x,y]=point(i),[u,v]=point(j)
   if(Math.hypot(x-u,y-v)<910/cols)paths.push([i,j])
  }
  if(!mode&&i%cols<cols-1&&i+cols+1<n&&point(i)[0]===point(i+cols)[0])
   paths.push([i,i+1,i+1+cols,i+cols])
 })
 const steps=12+level*6,duration=seconds[level]*1000/steps*(slow?1.6:1)
 let elapsed=0,last=null,step=0,path=[]
 phase='show';message.textContent='Remember the gold rings';draw()
 option('Cancel round',()=>{cancelAnimationFrame(frameId);load(mode,level)})
 function resume(){
  paused=false;last=null;if(phase==='show')message.textContent='Remember the gold rings';action('Pause',pauseRound);frameId=requestAnimationFrame(frame)
 }
 function frame(now){
  elapsed+=last===null?0:Math.min(80,now-last);last=now
  if(phase==='show'&&elapsed>=2000){phase='move';elapsed=0}
  if(phase==='move'){
   if(!path.length){
    let choices=paths
    if(step%2===0){
     const target=targets[(step/2)%count]
     choices=paths.filter(p=>p.includes(slots.indexOf(target)))
    }
    const squares=choices.filter(p=>p.length===4)
    path=choose(squares.length&&step%3!==2?squares:choices)
    if(path.length===4&&choose([true,false]))path=path.slice().reverse()
   }
   const t=Math.min(1,elapsed/duration)
   draw(path,t*t*(3-2*t))
   bar.style.transform='scaleX('+((step+t)/steps)+')'
   message.textContent=(slow?'Practice':'Keep watching')+' · '+Math.ceil((steps-step-t)*duration/1000)+'s'
   if(t===1){
    const ids=path.map(i=>slots[i])
    path.forEach((i,j)=>slots[i]=ids[(j+ids.length-1)%ids.length])
    path=[];elapsed=0
    if(++step===steps){
     phase='pick';message.textContent='Choose '+count+'. Tap again to deselect.';action('Confirm',null);draw();return
    }
   }
  }
  frameId=requestAnimationFrame(frame)
 }
 function pauseRound(){
  paused=true;cancelAnimationFrame(frameId);message.textContent='Paused';action('Resume',resume)
 }
 resume()
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&!paused&&['move','show'].includes(phase))go.click()
})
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
 if(phase!=='pick'||picks.length!==count)return
 phase='result';draw()
 const hits=picks.filter(id=>targets.includes(id)).length
 const win=hits===count,first=!data.stars[key]
 if(!training){
  if(win){
   data.wins++;data.tokens++;data.stars[key]=true;data.loss[key]=0
  }else data.loss[key]=(data.loss[key]||0)+1
 }
 const result=win?(first?'First win! ★ ':'Sharp eyes! ')+'+100 pts · +1 token':
  hits+'/'+count+' correct. Gold rings show the answer.'+((data.loss[key]||0)%3===0?' New look next round!':'')
 load(mode,level,true)
 if(win&&!training)wallet.classList.add('earned')
 message.textContent=training?'Practice · '+hits+'/'+count+' correct · No rewards':result
 option('Back to preview',()=>load(mode,level))
 function replay(){load(mode,level);start(false)}
 if(win&&!training&&level<5){
  const locked=data.open[mode]===level+1
  action(locked?'Unlock next level · 1 token':'Next level',()=>{
   if(locked&&data.open[mode]===level+1&&data.tokens>0){data.tokens--;data.open[mode]++}
   load(mode,level+1)
  })
  option('Replay',replay)
 }else action(training?'Play for rewards':win?'Play again':'Retry',replay)
}
modes.forEach((b,i)=>b.onclick=()=>load(i,0))
load(0,0)
