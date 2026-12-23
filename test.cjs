// Simulate canvas and browser controls for offline gameplay regression tests.
const window=globalThis,localStorage={}
function element(){return {classList:{add(){},remove(){},toggle(){}},setAttribute(){},style:{},replaceChildren(){},append(){},click(){if(!this.disabled)this.onclick()},dataset:{},getBoundingClientRect(){return {x:9,y:150,left:9,top:150,width:width}},getContext(){return new Proxy({},{get:()=>()=>({addColorStop(){}})})}}}
globalThis.width=230
const controls=new Map()
function lookup(id){if(!controls.has(id))controls.set(id,element());return controls.get(id)}
const document={body:element(),querySelector:lookup,querySelectorAll:id=>Array.from({length:id==='nav button'?2:3},(_,i)=>lookup(id+i)),createElement:element,addEventListener(){}}
for(let name of ['wallet','levels','go','message','bar','practice','secondary'])globalThis[name]=element()
const source=require('node:fs').readFileSync(__dirname+'/game.js','utf8')
require('node:vm').runInNewContext(source+`;for(window.width of [230,341,366]){data={wins:0,tokens:0,open:[1,1],stars:{},loss:{}};load(1,0);
let seed=window.width
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
let cb
globalThis.requestAnimationFrame=f=>{cb=f;return 1}
const paint=draw
globalThis.cancelAnimationFrame=()=>{cb=null}
lobby()
if(!ui('play').hidden||ui('lobby').hidden||!document.querySelectorAll('#themes button')[1].disabled)throw Error('home')
ui('daily').click()
if(mode!==dayNumber()%2||ui('play').hidden)throw Error('daily')
ui('homeBtn').click()
ui('goldMode').click()
const initial=JSON.stringify(data)
go.click();go.click()
if(!paused||cb)throw Error('pause')
go.click();secondary.click()
if(phase!=='ready'||cb||JSON.stringify(data)!==initial)throw Error('cancel')
function play(hit,slow=false){
 start(slow)
 if(!mode&&!go.disabled)throw Error('marble pause enabled')
 let previous,visited=0
 draw=()=>{
  if(mode||phase!=='move')return
  const r=radius()
  balls.forEach(({x,y},i)=>{
   if(Math.abs(x-400)>205&&Math.abs(y-400)>205)visited|=1<<((x>400?2:0)+(y>400?1:0))
   if(!(Math.min(x,y,800-x,800-y)>=r+5))throw Error('edge')
   if(previous&&Math.hypot(x-previous[i][0],y-previous[i][1])<.001)throw Error('stall')

  })
  previous=slots.map(point)
 }
 for(let t=0;t<80000&&phase!=='pick';t+=80)cb(t)
 if(!mode)balls.forEach(({x,y},i)=>{
  for(let j=0;j<i;j++)if(Math.hypot(x-balls[j].x,y-balls[j].y)<2*radius()+10)throw Error('overlap at pick')
 })
 if(!mode&&visited!==15)throw Error('missed corner '+level)
 draw=paint;draw()
 if(phase!=='pick'||new Set(slots).size!==n)throw Error('movement')
 if(!mode&&previous.some(([x,y],i)=>Math.hypot(x-balls[i].x,y-balls[i].y)>52))throw Error('jump at pick')
 const box=board.getBoundingClientRect()
 for(const id of slots.filter(id=>targets.includes(id)===hit).slice(0,count)){
 const [x,y]=point(slots.indexOf(id))
 board.onclick({clientX:box.x+x*box.width/800,clientY:box.y+y*box.width/800})
 }
 go.click();finish()
 if(phase!=='result')throw Error('selection')
}
for(const hz of [60,120,144]){
 load(0,0);start(false)
 cb(0)
 for(let ms=80;ms<=2000;ms+=80)cb(ms)
 for(let frame=1;frame<10*hz;frame++){
  const prev=slots.map(point)
  cb(2000+frame*1000/hz)
  if(phase!=='move'||balls.some((b,i)=>b.x===prev[i][0]&&b.y===prev[i][1]))throw Error('repeated frame '+hz)
 }
 cb(12000)
 if(phase!=='pick')throw Error('late freeze')
 secondary.click()
}
for(let i=0;i<3;i++){load(0,0);play(false)}
const before=JSON.stringify(data)
load(0,0);play(true,true)
if(JSON.stringify(data)!==before||data.loss['0-0']!==3)throw Error('practice')
for(let m=0;m<2;m++)for(let l=0;l<60;l++){
 if(data.open[m]!==l+1)throw Error('unlock')
 load(m,l);play(true)
 if(l<59)go.click()
}
if(data.tokens!==4||data.wins!==120||Object.keys(data.stars).length!==120||JSON.stringify(data)!==localStorage.karata1)throw Error('balance')
lobby()
const purple=document.querySelectorAll('#themes button')[2]
purple.click()
if(data.theme!==2||data.streak!==120||data.best!==120||!ui('daily').disabled)throw Error('rewards')
mode=dayNumber()%2
if(record(true)||data.tokens!==4)throw Error('duplicate bonus')
record(false)
if(data.streak||data.best!==121)throw Error('streak')
data.day--
if(!record(true)||data.tokens!==6)throw Error('daily reset')
lobby()
const primary=data
ui('playerName').value='Guest '+window.width
editProfile(true)
if(data.wins||data.tokens||active===0)throw Error('profile isolation')
let clock=0
window.performance={now:()=>clock}
function advanceRun(){
 go.click()
 for(let t=0;t<20000&&phase!=='pick';t+=60)cb(t)
 if(phase!=='pick')throw Error('run never reached pick')
}
startRun();advanceRun()
clock=2000;picks=targets.slice();finish()
if(run.score!==220||data.survival!==220||data.tokens||data.wins)throw Error('score')
go.click();advanceRun()
clock=10100;cb()
if(phase!=='result'||run.score!==220)throw Error('timeout')
go.click();advanceRun();picks=[slots.find(x=>!targets.includes(x))];finish()
if(run.score||data.survival!==220)throw Error('wrong answer')
lobby()
if(!ui('shareScore').href.includes('220'))throw Error('challenge')
switchPlayer(0)
if(data!==primary||data.survival||data.wins!==120)throw Error('profile restore')
console.log(window.width,wallet.textContent,localStorage.karata1.length)}
`,{window,localStorage,document,console,wallet,levels,go,message,bar,practice,secondary})
