const board=document.querySelector('canvas'), ctx=board.getContext('2d')
const modes=[...document.querySelectorAll('nav button')]
const art=[['🔵','⭐','💎','🫧','🪙','🪐'],['🥤','🎩','🐚','🧺','🎁','🏆']]
const freshPlayer=()=>({wins:0,tokens:0,open:[1,1],stars:{},loss:{}})
let ranked=null
let roster=['Player 1'],active=0,run=null,deadline=0
const players=[]
const storageKey=i=>i?'karataPlayer'+i:'karata1'
try{
 const saved=JSON.parse(localStorage.karataRoster||'null')
 if(saved?.names?.length){roster=saved.names;active=saved.active}
 roster.forEach((_,i)=>players[i]=JSON.parse(localStorage[storageKey(i)]||'null')||freshPlayer())
}catch{}
let data=players[active]||freshPlayer()
function switchPlayer(i,restore=false){
 if(!restore&&typeof leaveAccount==='function')leaveAccount()
 save()
 active=i
 data=players[i]||freshPlayer()
 soundtrack()
 lobby()
}
function profileMenu(){
 const select=ui('player')
 select.replaceChildren()
 roster.forEach((name,i)=>{
  const item=document.createElement('option')
  item.value=i;item.textContent=name;select.append(item)
 })
 select.value=active
 select.onchange=()=>switchPlayer(Number(select.value))
 const share=ui('shareScore')
 share.hidden=!data.survival
 const link=window.location?.protocol==='https:'?' '+window.location.href.split(/[?#]/)[0]:''
 share.href='https://wa.me/?text='+encodeURIComponent('I scored '+(data.survival||0)+' in Karata Survival. Can you beat my score?'+link)
 const list=ui('ranking')
 list.replaceChildren()
 roster.map((name,i)=>({name,score:players[i]?.survival||0}))
  .sort((a,b)=>b.score-a.score).forEach(({name,score})=>{
   const entry=document.createElement('li')
   entry.textContent=name+' · '+score+' pts'
   list.append(entry)
  })
 ui('survivalLabel').textContent='Best · '+(data.survival||0)+' pts'
 ui('playerEdit').hidden=true
 ui('playerName').value=''
 ui('playerError').textContent=''
}
function editProfile(add){
 const field=ui('playerName'),name=field.value.trim().slice(0,18)
 if(!name||roster.some((n,i)=>(add||i!==active)&&n.toLowerCase()===name.toLowerCase())){
  ui('playerError').textContent='Choose a unique player name.'
  return
 }
 if(add){roster.push(name);switchPlayer(roster.length-1)}
 else {roster[active]=name;lobby()}
}
function startRun(){
 enter(0)
 run={round:1,score:0}
 survivalRound()
}
function survivalRound(){
 load(0,Math.min(59,(run.round-1)*3))
 practice.hidden=true
 wallet.textContent='Survival · '+run.score+' pts'
 ui('note').textContent='Survival · Round '+run.round+' · '+run.score+' pts'
 message.textContent='Track '+count+'. You have 8 seconds to pick and confirm. One miss ends the run.'
 action('Start round '+run.round,()=>start(false))
}
function timedPick(){
 deadline=window.performance.now()+8000
 function countdown(){
  if(!run||phase!=='pick')return
  const left=deadline-window.performance.now()
  if(left<=0){endRound(false,true);return}
  const label='Pick '+count+' and confirm · '+Math.ceil(left/1000)+'s'
  if(message.textContent!==label)message.textContent=label
  frameId=requestAnimationFrame(countdown)
 }
 countdown()
}
function endRound(win,expired=false){
 cancelAnimationFrame(frameId)
 phase='result';draw()
 feedback(win?'win':'miss')
 if(win){
  const points=100+Math.max(0,Math.ceil((deadline-window.performance.now())/100))*2+10*(run.round-1)
  run.score+=points
  data.survival=Math.max(data.survival||0,run.score)
  save()
  wallet.textContent='Survival · '+run.score+' pts'
  message.textContent='Round cleared! +'+points+' pts · Total '+run.score
  message.classList.add('win')
  action('Next round',()=>{run.round++;survivalRound()})
 }else{
  message.textContent=(expired?'Time’s up! ':'Run over! ')+run.score+' pts · Best '+(data.survival||0)
  action('New run',startRun)
 }
 option('Back home',lobby)
}
const ui=id=>document.querySelector('#'+id)
const names=['Track the Balls','Follow the Gold']
const settings=['Sound','Music','Haptics']
const prices=[0,3,10]
function dayNumber(date=new Date()){
 return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)
}
function record(win){
 data.streak=win?(data.streak||0)+1:0
 data.best=Math.max(data.best||0,data.streak)
 if(!win)return ''
 const day=dayNumber()
 if(data.day!==day&&mode===day%2){
  data.day=day
  data.tokens+=2
  return ' Daily bonus +2 tokens!'
 }
 return ''
}
let audio,musicTimer,beat=0
function tone(freq,delay=0,length=.18,volume=.055){
 try{
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)return
  audio??=new Audio()
  if(audio.state==='suspended')audio.resume().catch(()=>{})
  const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay
  osc.frequency.value=freq
  gain.gain.setValueAtTime(.0001,t)
  gain.gain.exponentialRampToValueAtTime(volume,t+.018)
  gain.gain.exponentialRampToValueAtTime(.0001,t+length)
  osc.connect(gain).connect(audio.destination)
  osc.start(t);osc.stop(t+length)
 }catch{}
}
function soundtrack(){
 if(musicTimer)clearInterval(musicTimer)
 musicTimer=null
 if(!data.Music||document.hidden)return
 const phrase=[196,294,392,494,330,294,220,330,440,523,392,330]
 function pulse(){tone(phrase[beat++%phrase.length],0,.84,.018)}
 pulse();musicTimer=setInterval(pulse,520)
}
function feedback(kind){
 if(data.Sound){
  const notes={tap:[590],win:[392,494,587,784],miss:[330,247]}
  notes[kind].forEach((n,i)=>tone(n,i*.104))
 }
 if(data.Haptics&&window.navigator?.vibrate)window.navigator.vibrate(kind==='win'?[22,42,35]:12)
}
function theme(){
 document.body.dataset.theme=data.theme||0
}
function lobby(){
 closeArcade()
 ranked=null
 run=null
 ui('navPanel').hidden=false
 if(frameId)cancelAnimationFrame(frameId)
 phase='home';paused=false
 ui('lobby').hidden=false;ui('play').hidden=true
 ui('homeBtn').textContent='Karata'
 save();theme();profileMenu();showBonuses()
 ui('stats').textContent='Streak '+(data.streak||0)+'  ·  Best '+(data.best||0)
 ;['ballLabel','goldLabel'].forEach((id,i)=>ui(id).textContent='Level '+data.open[i]+' of 60')
 const day=dayNumber(),done=data.day===day
 ui('goal').textContent='Win a round of '+names[day%2]+' for 2 extra tokens.'
 ui('daily').textContent=done?'Done':'Play'
 ui('daily').disabled=done
 ui('daily').onclick=()=>enter(dayNumber()%2)
 const stars=Object.keys(data.stars).length
 document.querySelectorAll('#themes button').forEach((b,i)=>{
  b.disabled=stars<prices[i]
  b.textContent=['Ocean','Sunset','Amethyst'][i]+(b.disabled?' · '+prices[i]+'★':'')
  b.classList.toggle('active',(data.theme||0)===i)
  b.setAttribute('aria-pressed',String((data.theme||0)===i))
  b.onclick=()=>{data.theme=i;lobby()}
 })
 document.querySelectorAll('#settings button').forEach((b,i)=>{
  const key=settings[i]
  b.disabled=i===2&&!window.navigator?.vibrate
  b.textContent=key+(b.disabled?' N/A':data[key]?' on':' off')
  b.setAttribute('aria-pressed',String(!!data[key]))
  b.classList.toggle('active',!!data[key])
  b.onclick=()=>{data[key]=!data[key];if(i===1)soundtrack();feedback('tap');lobby()}
 })
}
function enter(i){
 ui('preferences').open=false
 run=null
 ui('lobby').hidden=true;ui('play').hidden=false
 ui('homeBtn').textContent='Home'
 feedback('tap')
 if(data.Music&&!musicTimer)soundtrack()
 load(i,data.open[i]-1)
}
document.addEventListener('pointerdown',e=>{
 const panel=ui('preferences')
 if(panel.open&&!panel.contains(e.target))panel.open=false
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')ui('preferences').open=false
})
ui('manage').onclick=()=>{
 const edit=ui('playerEdit')
 edit.hidden=!edit.hidden
 if(!edit.hidden)ui('playerName').focus()
}
ui('addPlayer').onclick=()=>editProfile(true)
ui('rename').onclick=()=>editProfile(false)
ui('survive').onclick=startRun
ui('ballMode').onclick=()=>enter(0)
ui('goldMode').onclick=()=>enter(1)
ui('homeBtn').onclick=lobby
document.addEventListener('visibilitychange',soundtrack)
document.addEventListener('click',()=>{if(data.Music&&!musicTimer)soundtrack()})
function artPiece(p,r,gold){
 const hue=gold?42:([190,15,266][data.theme||0]+level*29+Math.floor((data.loss[key]||0)/3)*95)%360
 const color=l=>'hsl('+hue+',88%,'+l+'%)'
 p.scale(r*.88,r*.88)
 const cup=mode&&!gold
 const g=cup?p.createLinearGradient(-1,0,1,0):p.createRadialGradient(-.32,-.42,.03,0,0,1)
 ;[90,65,43,19,65].forEach((l,i)=>g.addColorStop([0,.27,.52,.86,1][i],color(l)))
 p.fillStyle=g;p.strokeStyle=color(80);p.lineWidth=.025
 p.beginPath()
 if(cup){
  p.moveTo(-.94,.69);p.lineTo(-.62,-.72);p.quadraticCurveTo(0,-.94,.62,-.72);p.lineTo(.94,.69)
  p.quadraticCurveTo(0,.92,-.94,.69)
 }else if(!gold&&level%3===2){
  for(let i=0;i<8;i++)p.lineTo(Math.sin(i*Math.PI/4),Math.cos(i*Math.PI/4))
 }else p.arc(0,0,.98,0,Math.PI*2)
 p.closePath();p.fill();p.stroke()
 if(cup){
  p.fillStyle=color(79);p.fillRect(-.97,.62,1.94,.1)
  p.beginPath();p.ellipse(0,-.72,.62,.12,0,0,7);p.fill()
 }else if(!gold&&level%3===2){
  for(let i=0;i<8;i++){
   const t=i*Math.PI/4
   p.beginPath();p.moveTo(Math.sin(t),Math.cos(t));p.lineTo(0,.22);p.lineTo(Math.sin(t+Math.PI/4),Math.cos(t+Math.PI/4))
   p.fillStyle=i%2?'#ffffff43':'#00052d35';p.fill()
  }
 }
 p.fillStyle='#ffffffa8';p.beginPath();p.ellipse(-.35,-.44,.22,.09,-.54,0,7);p.fill()
}

function save(){
 players[active]=data
 try{
  localStorage[storageKey(active)]=JSON.stringify(data)
  localStorage.karataRoster=JSON.stringify({names:roster,active})
 }catch{note.textContent='Progress available for this session only'}
 wallet.textContent=Object.keys(data.stars).length+' ★ · '+data.wins*100+' pts   •   ◉ '+data.tokens
}
let mode=0,level=0,key,n,cols,count,slots,targets,picks,phase,icon
const ranges=document.querySelector('#ranges')
for(let i=0;i<60;i+=6){
 const option=document.createElement('option')
 option.value=i
 option.textContent='Levels '+(i+1)+'–'+(i+6)+' of 60'
 ranges.append(option)
}
ranges.onchange=()=>renderLevels(Number(ranges.value))
function renderLevels(first){
 const m=mode,l=level
 levels.replaceChildren()
 for(let i=first;i<first+6;i++){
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
}
function load(m,l,showResult=false){
 message.classList.remove('win')
 ui('navPanel').hidden=!!run||showResult
 mode=m;level=l;key=m+'-'+l
 if(!showResult)phase='ready'
 const day=dayNumber()
 ui('note').textContent=m===day%2&&data.day!==day?'Daily challenge · Win for 100 pts and 3 tokens':'Win 100 points and 1 token'
 save()
 wallet.classList.remove('earned')
 secondary.hidden=true
 practice.hidden=(data.loss[key]||0)<3
 practice.onclick=()=>{load(m,l);start(true)}
 bar.style.transform='scaleX(0)'
 modes.forEach((b,i)=>{b.disabled=false;b.classList.toggle('active',i===m)})
 ranges.disabled=false
 ranges.value=String(Math.floor(l/6)*6)
 renderLevels(Number(ranges.value))
 if(showResult)return
 n=m?([4,6,9,12,16][l]??25):([4,6,6,8,9,10][l]??11+Math.floor((l-6)/6))
 cols=Math.ceil(Math.sqrt(n))
 count=m?1:1+[2,7,18,34,50].filter(threshold=>l>=threshold).length
 slots=Array.from({length:n},(_,i)=>i);targets=[];picks=[]
 if(!mode)scatter(Math.random)
 icon=[art[m][l%6],m?'🪣':'🟠',m?'👜':'🟣',m?'🎒':'🟢'][Math.floor((data.loss[key]||0)/3)%4]
 message.textContent=m?'Follow the object hiding the gold.':'Track '+count+' glowing '+(count===1?'object.':'objects.')
 action('Play level '+(l+1)+' · '+seconds[l]+'s',()=>start(false));draw()
}
function action(label,fn){go.textContent=label;go.disabled=!fn;go.onclick=fn}
let balls=[]
function radius(){return mode?238/cols:Math.floor(158/Math.sqrt(n))}

// Route each identity independently. Never use target status to steer.
function route(b,random){
 const margin=radius()+16
 const corner=(b.x>400?2:0)+(b.y>400?1:0)
 const nearCorner=Math.abs(b.x-400)>220&&Math.abs(b.y-400)>220
 const diagonal=nearCorner&&random()<(b.triedDiagonal ? .48 : .8)
 let destination=corner^3
 if(diagonal)b.triedDiagonal=true
 if(!diagonal){
  const candidates=[0,1,2,3].filter(i=>i!==corner)
  destination=candidates[Math.floor(random()*3)]
 }
 const inset=()=>margin+random()*(146-margin)
 b.gx=destination&2?800-inset():inset()
 b.gy=destination&1?800-inset():inset()
 // Occasionally cut across a flank instead of tracing the same diagonal back.
 if(!diagonal&&nearCorner){
  if((destination^corner)&2)b.gy=240+random()*320
  else b.gx=240+random()*320
 }
 b.bend=(random()-.5)*1.65
 b.wave=random()*6.28
 b.travel=4+random()*1.8
 b.dodge=0
}
function scatter(random){
 const margin=radius()+8
 balls=[]
 for(let i=0;i<n;i++){
  let x,y
  for(let trial=0;;trial++){
   if(trial===200){
    balls=slots.map(j=>{const [x,y]=grid(j);return {x:x+30*random()-15,y:y+30*random()-15,angle:random()*Math.PI*2,wait:0}})
    return
   }
   x=margin+random()*(800-2*margin)
   y=margin+random()*(800-2*margin)
   if(balls.every(b=>Math.hypot(x-b.x,y-b.y)>2*margin))break
  }
  balls.push({x,y,angle:random()*Math.PI*2,wait:0})
 }
}
// Each ball steers and changes pace on its own clock.
function advance(dt,random){
 const margin=radius()+7
 for(const b of balls){
  if(b.travel!==undefined)b.travel-=dt
  if(b.travel===undefined||b.travel<=0||Math.hypot(b.x-b.gx,b.y-b.gy)<46)route(b,random)
  b.wait-=dt
  if(b.wait<=0){
   b.wait=.23+random()*.55
   b.cruise=(295+level*3.1)*(.82+.45*random())
   b.speed??=b.cruise
   b.swerve=(random()-.5)*.68
  }
  b.speed+=(b.cruise-b.speed)*(1-Math.exp(-7*dt))
  b.wave+=dt*(3.3+level*.034)
  b.dodge-=dt
  if(b.dodge<=0){
   const dx=b.gx-b.x,dy=b.gy-b.y
   const offset=(b.bend*Math.sin(b.wave)+b.swerve)*Math.min(1,Math.hypot(dx,dy)/245)
   const diff=Math.atan2(dy,dx)+offset-b.angle
   const steer=Math.atan2(Math.sin(diff),Math.cos(diff))
   b.angle+=Math.max(-9,Math.min(9,steer*10))*dt
  }
  fly(b,dt,margin)
 }
}

// Balls share the board but never apply forces to one another.
function reflect(x,margin){
 const width=800-2*margin
 return 800-margin-Math.abs(((x-margin+2*width)%(2*width))-width)
}
function fly(b,dt,margin){
 const x=b.x+Math.cos(b.angle)*b.speed*dt
 const y=b.y+Math.sin(b.angle)*b.speed*dt
 if(x<margin||x>800-margin){b.angle=Math.PI-b.angle;b.dodge=.22}
 if(y<margin||y>800-margin){b.angle=-b.angle;b.dodge=.22}
 b.x=reflect(x,margin)
 b.y=reflect(y,margin)
}

// Reserve distinct stopping points before the final second. Only the
// endpoints matter. The paths may intersect freely, even on the last leg.
function planFinish(random){
 const margin=radius()+7,ends=[]
 for(const ball of balls){
  let best
  for(let i=0;i<320;i++){
   const angle=ball.angle+(i?random()-.5:0)*Math.min(6.28,.45+i*.05)
   const speed=i?ball.speed*(.78+random()*.29):ball.speed
   const x=reflect(ball.x+Math.cos(angle)*speed,margin)
   const y=reflect(ball.y+Math.sin(angle)*speed,margin)
   let gap=Infinity
   for(const other of ends)gap=Math.min(gap,Math.hypot(x-other.x,y-other.y))
   if(!best||gap>best.gap)best={x,y,gap,angle,speed}
   if(gap>=2*margin)break
  }
  // A dense group near a wall may exhaust the sampled headings.
  // Try well-spaced destinations, including a return via the nearest wall.
  if(best.gap<2*margin){
   let cost=Infinity
   const pitch=4*margin+1
   for(let x=margin;x<=800-margin;x+=pitch){
    for(let y=margin;y<=800-margin;y+=pitch){
     if(ends.some(o=>Math.hypot(x-o.x,y-o.y)<2*margin))continue
     const aim=x===margin&&ball.x<margin+1?2*(800-margin)-x:x
     const speed=Math.hypot(aim-ball.x,y-ball.y)
     if(speed<1||Math.abs(speed-ball.speed)>=cost)continue
     cost=Math.abs(speed-ball.speed)
     best={x,y,speed,angle:Math.atan2(y-ball.y,aim-ball.x)}
    }
   }
  }
  ends.push(best)
  ball.angle=best.angle
  ball.speed=best.speed
 }
}
function point(i){return mode?grid(i):[balls[i].x,balls[i].y]}
function grid(i){
 const row=Math.floor(i/cols),step=800/cols
 return [(i%cols+(cols-Math.min(cols,n-row*cols)+1)/2)*step,400+(row-(Math.ceil(n/cols)-1)/2)*step]
}
let sprite,spriteKey
function draw(path=[],t=0){
 ctx.clearRect(0,0,800,800)
 const r=radius()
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
  const color=['#214062','#644433','#493d76'][Math.floor((data.loss[key]||0)/3)%3]
  const glyph=marked&&mode?'🟡':icon
  const keyForSprite=[glyph,color,r,level,data.theme].join()
  if(keyForSprite!==spriteKey){
   spriteKey=keyForSprite
   sprite=document.createElement('canvas')
   sprite.width=sprite.height=2*Math.ceil(r)+4
   const pen=sprite.getContext('2d')
   pen.translate(sprite.width/2,sprite.height/2)
   artPiece(pen,r,marked&&mode)
  }
  ctx.drawImage(sprite,-sprite.width/2,-sprite.height/2)
  ctx.textAlign='center';ctx.textBaseline='middle'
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
const seconds=Array.from({length:60},(_,l)=>10+Math.floor(l/2))
let training=false,frameId,paused=false
function option(label,fn){
 secondary.hidden=false;secondary.textContent=label;secondary.onclick=fn
}
function start(slow){
 feedback('tap')
 training=slow;paused=false;practice.hidden=true
 document.querySelectorAll('nav button,#levels button').forEach(b=>b.disabled=true)
 let seed=Math.floor(Math.random()*4294967296)
 board.dataset.seed=seed
 function random(){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  return seed/4294967296
 }
 const choose=list=>list[Math.floor(random()*list.length)]
 ui('navPanel').hidden=true
 ranges.disabled=true
 if(!mode){
  scatter(random)
  const corners=[0,1,2,3]
  for(const ball of balls){
   if(!corners.length)break
   const distances=corners.map(i=>Math.hypot(ball.x-(i&2?800:0),ball.y-(i&1?800:0))+random()*180)
   const corner=corners.splice(distances.indexOf(Math.min(...distances)),1)[0]
   route(ball,random)
   const inset=()=>radius()+20+random()*36
   ball.gx=corner&2?800-inset():inset()
   ball.gy=corner&1?800-inset():inset()
   ball.angle=Math.atan2(ball.gy-ball.y,ball.gx-ball.x)+(random()-.5)*1.3
  }
 }
 if(ranked)targets.push(ranked.initial)
 while(targets.length<count){
  const id=choose(slots);if(!targets.includes(id))targets.push(id)
 }
 // Covers swap with adjacent neighbors.
 const paths=[]
 if(mode)slots.forEach((_,i)=>{
  for(let j=i+1;j<n;j++){
   const [x,y]=point(i),[u,v]=point(j)
   if(Math.hypot(x-u,y-v)<910/cols)paths.push([i,j])
  }
 })
 const steps=ranked?.path.length??Math.round(seconds[level]*(1.2+level*.034)),duration=ranked?.ms??seconds[level]*1000/steps*(slow?1.6:1)
 let elapsed=0,last=null,step=0,path=[]
 phase='show';message.textContent='Remember the gold rings';draw()
 if(ranked)option('Leave ranked',lobby)
 else if(run)option('End run',lobby)
 else option('Cancel round',()=>{cancelAnimationFrame(frameId);load(mode,level)})
 function resume(){
  paused=false;last=null;if(phase==='show')message.textContent='Remember the gold rings';ranked?action('Follow the gold',null):mode?action('Pause',pauseRound):action('Track the targets',null);frameId=requestAnimationFrame(frame)
 }
 function pick(){
  phase='pick';message.textContent='Choose '+count+'. Tap again to deselect.';action('Confirm',null);draw();if(ranked)rankedClock();else if(run)timedPick()
 }
 let simulated=0,shownSeconds=-1,finishing=false
 function frame(now){
  elapsed+=last===null?0:Math.min(80,now-last);last=now
  if(phase==='show'&&elapsed>=2000){phase='move';elapsed=0}
  if(phase==='move'){
   if(!mode){
    const total=run?Math.min(14,5+Math.floor(run.round/3)):seconds[level],time=Math.min(total,elapsed/(slow?1600:1000))
    const delta=Math.min(time,total-1)-simulated
    const parts=Math.ceil(delta*120)
    for(let k=0;k<parts;k++)advance(delta/parts,random)
    if(time>total-1){
     if(!finishing){planFinish(random);finishing=true}
     const dt=time-Math.max(simulated,total-1)
     for(const b of balls)fly(b,dt,radius()+7)
    }
    simulated=time
    bar.style.transform='scaleX('+(time/total)+')'
    if(time>=total)return pick()
    if(shownSeconds!==Math.ceil(total-time)){
     shownSeconds=Math.ceil(total-time)
     message.textContent=(slow?'Practice':'Keep watching')+' · '+shownSeconds+'s'
    }
    draw()
    frameId=requestAnimationFrame(frame)
    return
   }
   if(!path.length){
    let choices=paths
    if(step%2===0){
     const target=targets[(step/2)%count]
     choices=paths.filter(p=>p.includes(slots.indexOf(target)))
    }
    path=ranked?ranked.path[step]:choose(choices)
   }
   const t=Math.min(1,elapsed/duration)
   draw(path,t*t*(3-2*t))
   bar.style.transform='scaleX('+((step+t)/steps)+')'
   message.textContent=(slow?'Practice':'Keep watching')+' · '+Math.ceil((steps-step-t)*duration/1000)+'s'
   if(t===1){
    const ids=path.map(i=>slots[i])
    path.forEach((i,j)=>slots[i]=ids[(j+ids.length-1)%ids.length])
    path=[];elapsed=0
    if(++step===steps)return pick()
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
 if(mode&&document.hidden&&!paused&&['move','show'].includes(phase))go.click()
})
board.onclick=e=>{
 if(phase!=='pick')return
 const rect=board.getBoundingClientRect()
 const distances=slots.map((_,i)=>Math.hypot(...point(i).map((v,j)=>v-800*(j?e.clientY-rect.top:e.clientX-rect.left)/rect.width)))
 const nearest=Math.min(...distances)
 const i=nearest<(mode?360/cols:radius()+19)?distances.indexOf(nearest):-1
 if(i<0)return
 feedback('tap')
 const id=slots[i]
 if(picks.includes(id))picks=picks.filter(x=>x!==id)
 else if(picks.length<count)picks.push(id)
 action('Confirm',picks.length===count?finish:null);draw()
}
function finish(){
 if(phase!=='pick'||picks.length!==count)return
 if(ranked)return rankedAnswer(slots.indexOf(picks[0]))
 if(run){
  const expired=window.performance.now()>=deadline
  return endRound(!expired&&picks.every(id=>targets.includes(id)),expired)
 }
 phase='result';draw()
 const hits=picks.filter(id=>targets.includes(id)).length
 const win=hits===count,first=!data.stars[key]
 if(!training){
  if(win){
   data.wins++;data.tokens++;data.stars[key]=true;data.loss[key]=0
  }else data.loss[key]=(data.loss[key]||0)+1
 }
 const bonus=training?'':record(win)
 feedback(win?'win':'miss')
 const result=win?(first?'First win! ★ ':'Sharp eyes! ')+'+100 pts · +1 token'+bonus:
  (hits? 'So close! ':mode?'The gold slipped away! ':'Sneaky little marbles! ')+hits+'/'+count+' correct. Gold rings show the answer.'+((data.loss[key]||0)%3===0?' New look next round!':'')
 load(mode,level,true)
 if(win){
  message.classList.add('win')
  if(board.animate&&window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches){
   board.animate([{filter:'brightness(1)'},{filter:'brightness(1.45)'},{filter:'brightness(1)'}],{duration:490})
  }
 }
 if(win&&!training)wallet.classList.add('earned')
 message.textContent=training?'Practice · '+hits+'/'+count+' correct · No rewards':result
 option('Back to preview',()=>load(mode,level))
 function replay(){load(mode,level);start(false)}
 if(win&&!training&&level<seconds.length-1){
  const locked=data.open[mode]===level+1
  action(locked?'Unlock next level · 1 token':'Next level',()=>{
   if(locked&&data.open[mode]===level+1&&data.tokens>0){data.tokens--;data.open[mode]++}
   load(mode,level+1)
  })
  option('Replay',replay)
 }else action(training?'Play for rewards':win?'Play again':'Retry',replay)
}
modes.forEach((b,i)=>b.onclick=()=>load(i,data.open[i]-1))
// Rewards and badges are local to each player and included in manual backups.
const extras=['Memory Grid','Find the Odd One','Sequence Master','Speed Challenge']
const fields=['memoryWins','oddWins','sequenceWins','speedBest']
const gifts=[1,1,2,2,3,3,5]
function rewardDay(today){
 if(data.claimDay===today)return data.claimStep
 return data.claimDay===today-1?(data.claimStep+1)%7:0
}
function claim(today=dayNumber()){
 if(data.claimDay>=today)return false
 data.claimStep=rewardDay(today)
 data.claimDay=today
 data.tokens+=gifts[data.claimStep]
 if(data.claimStep===6)data.weeks=(data.weeks||0)+1
 save()
 return true
}
function badges(){
 return [
 ['First star','Clear a classic level',Object.keys(data.stars).length>0],
 ['On a roll','Win five in a row',data.best>=5],
 ['Steady hand','Score 500 in Survival',data.survival>=500],
 ['Full week','Claim seven days running',data.weeks>0],
 ['Snapshot','Clear Memory Grid 5',data.memoryWins>=5],
 ['Sharp eye','Clear Odd One 5',data.oddWins>=5],
 ['In rhythm','Clear Sequence 5',data.sequenceWins>=5],
 ['Lightning','Reach 20 in Speed',data.speedBest>=20]
 ]
}
function showBonuses(){
 fields.forEach((field,i)=>{
  ui('label'+i).textContent=i===3?'60s · Best '+(data[field]||0):'Level '+Math.min(60,(data[field]||0)+1)+' of 60'
 })
 const today=dayNumber(),claimed=data.claimDay>=today,index=rewardDay(today)
 ui('collect').disabled=claimed
 ui('collect').textContent=claimed?'Claimed':'Claim +'+gifts[index]+' ◉'
 ui('week').replaceChildren()
 gifts.forEach((amount,i)=>{
  const el=document.createElement('span')
  const done=i<index||(i===index&&claimed)
  el.textContent=done?'✓':'+'+amount
  el.className=done?'earned':i===index?'today':''
  el.setAttribute('aria-label','Day '+(i+1)+' · '+amount+' tokens'+(done?' claimed':''))
  ui('week').append(el)
 })
 ui('rewardStatus').textContent='Day '+(index+1)+' of 7 · '+(claimed?'Come back tomorrow.':'Claim daily to keep your streak.')
 const items=badges()
 ui('medalTitle').textContent='Badges · '+items.filter(x=>x[2]).length+' of '+items.length
 ui('medals').replaceChildren()
 for(const [title,task,earned] of items){
  const item=document.createElement('div'),hint=document.createElement('small')
  item.className=earned?'earned':''
  item.textContent=(earned?'🏅 ':'◇ ')+title
  hint.textContent=task
  item.append(hint);ui('medals').append(item)
 }
}
ui('collect').onclick=()=>{
 if(claim())feedback('win')
 showBonuses()
}
let arcade=null
function closeArcade(){
 if(arcade)cancelAnimationFrame(arcade.frame)
 arcade=null
 ui('arcade').hidden=true
}
function openArcade(i,stage){
 closeArcade()
 const max=i===3?1:Math.min(60,(data[fields[i]]||0)+1)
 const a=arcade={i,stage:stage||max,state:'ready',cells:[],answers:[],picked:[],score:0}
 ui('preferences').open=false
 ui('lobby').hidden=true
 ui('play').hidden=true
 ui('arcade').hidden=false
 ui('homeBtn').textContent='‹ Home'
 ui('arcadeTitle').textContent=extras[i]
 ui('arcadeInfo').textContent=i===3?'Best '+(data.speedBest||0):'Cleared '+(data[fields[i]]||0)+' / 60'
 const select=ui('stage')
 select.replaceChildren()
 select.hidden=i===3;select.disabled=false
 for(let j=1;j<=max;j++){
  const opt=document.createElement('option')
  opt.value=j;opt.textContent='Level '+j;select.append(opt)
 }
 select.value=a.stage
 select.onchange=()=>openArcade(i,Number(select.value))
 ui('prompt').textContent=['Remember the lit tiles.','Tap the symbol facing a different way.','Repeat the flashes in order.','Tap the requested number.'][i]
 ui('outcome').textContent=['Select the same tiles after they fade.','One pick before time runs out.','A tile can flash more than once.','60 seconds · Wrong taps cost 2s. Score 10 to win.'][i]
 ui('replayGame').hidden=true
 ui('timeBar').style.transform='scaleX(1)'
 a.side=i===3?3:i===2?3+Math.floor((a.stage-1)/30):Math.min(5,3+Math.floor((a.stage-1)/15))
 const panel=ui('cells')
 panel.replaceChildren()
 panel.style.gridTemplateColumns='repeat('+a.side+',1fr)'
 panel.style.gridTemplateRows='repeat('+a.side+',1fr)'
 for(let k=0;k<a.side*a.side;k++){
  const cell=document.createElement('button')
  cell.disabled=true;cell.textContent=i===3?k+1:''
  cell.setAttribute('aria-label','Tile '+(k+1))
  cell.onclick=()=>takeTile(a,k)
  a.cells.push(cell);panel.append(cell)
 }
 arcadeAction('Start',()=>beginArcade(a))
}
function arcadeAction(text,fn){
 const btn=ui('advanceGame')
 btn.disabled=!fn;btn.onclick=fn;btn.textContent=text
}
function shuffled(size){
 const list=Array.from({length:size},(_,i)=>i)
 for(let j=size-1;j>0;j--){
  const k=Math.floor(Math.random()*(j+1))
  ;[list[j],list[k]]=[list[k],list[j]]
 }
 return list
}
function timed(a,duration,render,done){
 a.end=performance.now()+duration
 function tick(){
  if(a!==arcade||a.state==='done')return
  const left=a.end-performance.now()
  ui('timeBar').style.transform='scaleX('+Math.max(0,left/duration)+')'
  if(left<=0)return done()
  render(left)
  a.frame=requestAnimationFrame(tick)
 }
 tick()
}
function unlockTiles(a){
 a.state='pick'
 a.cells.forEach(c=>{c.disabled=false;c.className='';c.textContent=''})
 ui('timeBar').style.transform='scaleX(1)'
}
function speedPuzzle(a){
 const values=shuffled(a.cells.length)
 a.answers=[Math.floor(Math.random()*values.length)]
 a.cells.forEach((c,k)=>{c.textContent=values[k]+1;c.setAttribute('aria-label',String(values[k]+1))})
 ui('prompt').textContent='Tap '+(values[a.answers[0]]+1)
}
function beginArcade(a){
 if(a!==arcade||a.state!=='ready')return
 ui('stage').disabled=true
 ui('outcome').textContent=''
 a.state='preview'
 const size=a.cells.length
 const order=shuffled(size)
 const difficulty=a.stage-1
 if(a.i===0){
  a.answers=order.slice(0,3+Math.floor(difficulty/6))
  a.answers.forEach(i=>{a.cells[i].className='lit';a.cells[i].textContent='◆'})
  arcadeAction('Memorize…',null)
  timed(a,2400-15*difficulty,()=>{},()=>{
   unlockTiles(a)
   ui('prompt').textContent='Find '+a.answers.length+' tiles in any order.'
   arcadeAction('Confirm · 0 / '+a.answers.length,null)
  })
 }else if(a.i===1){
  unlockTiles(a)
  a.answers=[order[0]]
  const angle=Math.floor(Math.random()*8)*45
  const tilt=(Math.random()<.5?-1:1)*(90-60*difficulty/59)
  a.cells.forEach((c,k)=>{
   const direction=angle+(k===order[0]?tilt:0)
   c.innerHTML='<svg viewBox="0 0 60 60" aria-hidden="true"><g transform="rotate('+direction+' 30 30)"><circle cx="30" cy="30" r="24" fill="none" stroke="#8ddaff" stroke-width="5"/><path d="M30 10L44 38L30 32L16 38Z" fill="#fff"/></g></svg>'
   c.setAttribute('aria-label','Direction '+Math.round(direction)+' degrees')
  })
  arcadeAction('Choose one',null)
  timed(a,9000-95*difficulty,left=>ui('arcadeInfo').textContent=Math.ceil(left/1000)+'s',()=>endArcade(a,false))
 }else if(a.i===2){
  const step=790-6*difficulty
  a.answers=Array.from({length:3+Math.floor(difficulty/6)},()=>Math.floor(Math.random()*size))
  let previous=-1
  arcadeAction('Watch…',null)
  timed(a,step*a.answers.length,left=>{
   const elapsed=step*a.answers.length-left
   const index=Math.floor(elapsed/step)
   if(previous!==index){
    previous=index
    ui('prompt').textContent='Watch · '+(index+1)+' / '+a.answers.length
    if(data.Sound)tone(300+a.answers[index]*40)
   }
   a.cells.forEach((c,k)=>{c.className=k===a.answers[index]&&elapsed%step<step*.71?'lit':''})
  },()=>{
   unlockTiles(a)
   ui('prompt').textContent='Repeat the pattern.'
   arcadeAction('0 / '+a.answers.length,null)
  })
 }else{
  unlockTiles(a);speedPuzzle(a)
  arcadeAction('Score · 0',null)
  timed(a,60000,left=>ui('arcadeInfo').textContent=Math.ceil(left/1000)+'s',()=>endArcade(a,a.score>=10))
 }
}
function takeTile(a,k){
 if(a!==arcade||a.state!=='pick')return
 if((a.i===1||a.i===3)&&performance.now()>=a.end)return endArcade(a,a.score>=10)
 const c=a.cells[k]
 if(a.i===0){
  if(a.picked.includes(k))a.picked=a.picked.filter(v=>v!==k)
  else if(a.picked.length<a.answers.length)a.picked.push(k)
  c.className=a.picked.includes(k)?'lit':''
  c.textContent=c.className?'◆':''
  arcadeAction('Confirm · '+a.picked.length+' / '+a.answers.length,a.picked.length===a.answers.length?
   ()=>endArcade(a,a.picked.every(v=>a.answers.includes(v))):null)
 }else if(a.i===1){
  a.picked=[k]
  return endArcade(a,k===a.answers[0])
 }else if(a.i===2){
  a.picked.push(k)
  if(k!==a.answers[a.picked.length-1])return endArcade(a,false)
  if(a.picked.length===a.answers.length)return endArcade(a,true)
  a.cells.forEach(cell=>{cell.className='';cell.textContent=''})
  c.className='lit';c.textContent=a.picked.length
  arcadeAction(a.picked.length+' / '+a.answers.length,null)
 }else{
  if(k!==a.answers[0]){
   a.end-=2000
   ui('outcome').textContent='Miss · −2 seconds'
   feedback('miss')
   if(performance.now()>=a.end)endArcade(a,a.score>=10)
   return
  }
  a.score++
  ui('outcome').textContent=''
  arcadeAction('Score · '+a.score,null)
  speedPuzzle(a)
 }
 feedback('tap')
}
function endArcade(a,win){
 if(a!==arcade||a.state==='done')return
 a.state='done'
 cancelAnimationFrame(a.frame)
 a.cells.forEach((c,k)=>{
  c.disabled=true
  if(a.i<3){
   c.className=a.answers.includes(k)?'lit':a.picked.includes(k)?'error':''
   if(a.i===2)c.textContent=k+1
   if(a.i===0)c.textContent=a.answers.includes(k)?'◆':a.picked.includes(k)?'×':''
  }
 })
 const before=badges()
 const field=fields[a.i]
 if(a.i===3)data.speedBest=Math.max(a.score,data.speedBest||0)
 else if(win)data[field]=Math.max(a.stage,data[field]||0)
 if(win){data.wins++;data.tokens++}
 data.streak=win?(data.streak||0)+1:0
 data.best=Math.max(data.best||0,data.streak)
 const earned=badges().filter((b,i)=>b[2]&&!before[i][2])
 save();feedback(win?'win':'miss')
 ui('prompt').textContent=a.i===3?'Time! Score '+a.score+' · Best '+data.speedBest:win?'Level cleared!':'Try again'
 const hint=a.i===2?'Pattern '+a.answers.map(v=>v+1).join(' → '):a.i===3?'Score 10 to win.':'Correct tiles are highlighted.'
 ui('outcome').textContent=(win?'+100 pts · +1 token':hint)+earned.map(b=>' · '+b[0]+' badge').join('')
 const next=win&&a.i!==3&&a.stage<60
 const replay=()=>{openArcade(a.i,a.stage);beginArcade(arcade)}
 arcadeAction(next?'Next level':win?'Play again':'Retry',next?()=>openArcade(a.i,a.stage+1):replay)
 ui('replayGame').hidden=!next
 ui('replayGame').onclick=replay
}
;['memory','odd','sequence','speed'].forEach((id,i)=>ui(id).onclick=()=>openArcade(i))
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&phase==='home'&&!arcade)showBonuses()
})

lobby()
