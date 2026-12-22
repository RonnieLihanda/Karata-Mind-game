// Loaded only by the same-origin game server.
let account=null,busy=false
const friend=new URLSearchParams(location.search).get('beat')
async function request(op,fields={},key=account?.key){
 const headers={'Content-Type':'application/json'}
 if(key)headers.Authorization='Bearer '+key
 const reply=await fetch('/api',{method:'POST',headers,body:JSON.stringify({op,...fields}),redirect:'error',signal:AbortSignal.timeout(12000)})
 const result=await reply.json()
 if(!reply.ok)throw Error(result.error||'Server unavailable')
 return result
}
function statusText(s){ui('onlineStatus').textContent=s}
function displayAccount(){
 ui('login').hidden=!!account
 ui('connected').hidden=!account
 ui('handle').textContent=account?account.name+' · Best '+account.best+' pts':''
 ui('secret').value=''
 ui('savedKey').hidden=true
 ui('newKey').hidden=true
 ui('newKey').textContent=''
 ui('invite').hidden=!account?.best
 if(account?.best){
  const url=location.origin+'/?beat='+encodeURIComponent(account.name)
  ui('invite').href='https://wa.me/?text='+encodeURIComponent('Beat my Karata Gold score of '+account.best+'! '+url)
 }
}
function signOut(){
 account=null
 displayAccount()
 statusText('Signed out.')
}
async function leaders(){
 const {rows,friend:target}=await request('leaders',{name:friend})
 ui('top').replaceChildren()
 for(const row of rows){
  const line=document.createElement('li')
  line.textContent=row.name+' · '+row.best+' pts'
  ui('top').append(line)
 }
 ui('challenge').textContent=target?'Beat '+target.name+' · '+target.best+' pts':rows.length?'Top 20 · Ranked Gold':'No ranked scores yet.'
}
async function task(fn){
 if(busy)return
 busy=true
 ui('lobby').inert=true
 statusText('Connecting…')
 try{await fn()}catch(e){statusText(e.message)}
 finally{busy=false;ui('lobby').inert=false}
}
function bind(id,fn){ui(id).onclick=()=>task(fn)}
bind('register',async()=>{
 const result=await request('register',{name:ui('publicName').value.trim()})
 account={...result,best:0}
 displayAccount()
 ui('savedKey').hidden=false
 ui('newKey').hidden=false
 ui('newKey').textContent=result.key
 statusText('Save this private sign-in key now. It cannot be recovered.')
})
bind('signIn',async()=>{
 const key=ui('secret').value.trim()
 if(!key)throw Error('Enter your account key.')
 account={...await request('login',{},key),key}
 displayAccount()
 statusText('Signed in. Cloud save version '+account.version)
})
ui('signOut').onclick=signOut
ui('savedKey').onclick=()=>{displayAccount();statusText('Keep your key private.')}
function leaveAccount(){
 if(account)signOut()
}
bind('upload',async()=>{
 if(!confirm('Save '+roster[active]+' to '+account.name+'? This replaces the previous cloud save.'))return statusText('Cancelled.')
 const result=await request('save',{data,version:account.version})
 account.version=result.version
 statusText('Saved · Version '+account.version)
})
bind('download',async()=>{
 const result=await request('restore')
 account.version=result.version
 let name=account.name,i=1
 while(roster.some(n=>n.toLowerCase()===name.toLowerCase()))name=account.name+' '+(++i)
 roster.push(name)
 players[roster.length-1]=result.data
 switchPlayer(roster.length-1,true)
 statusText('Restored as a new local player · '+name)
})
bind('refresh',async()=>{await leaders();statusText('Scores updated.')})
async function rankedStart(){
 if(!ui('newKey').hidden)throw Error('Save your private key and confirm before playing.')
 const result=await request('start')
 enter(1)
 ranked=result
 load(1,result.level)
 ui('navPanel').hidden=true
 ui('note').textContent='Ranked Gold · Round '+result.round+' · '+result.score+' pts'
 statusText('')
 start(false)
}
bind('rankedStart',rankedStart)
function rankedClock(){
 const current=ranked
 const end=performance.now()+8000
 function tick(){
  if(current!==ranked||phase!=='pick')return
  const remaining=end-performance.now()
  if(remaining<=0)return rankedAnswer(-1)
  message.textContent='Pick and confirm · '+Math.ceil(remaining/1000)+'s'
  frameId=requestAnimationFrame(tick)
 }
 tick()
}
async function rankedAnswer(slot){
 const current=ranked
 phase='result';cancelAnimationFrame(frameId)
 action('Checking…',null)
 option('Home',lobby)
 try{
  const result=await request('answer',{ticket:current.ticket,slot})
  if(current!==ranked)return
  account.best=result.best
  displayAccount()
  feedback(result.win?'win':'miss')
  draw()
  message.textContent=(result.expired?'Time expired':result.win?'Correct!':'Gold escaped!')+' · '+result.score+' pts · Best '+result.best
  action(result.win?'Next ranked round':'Try again',()=>{lobby();task(rankedStart)})
  leaders().catch(()=>{})
 }catch(e){
  if(current===ranked){message.textContent=e.message;action('Home',lobby)}
 }
}
if(location.protocol==='https:'||['localhost','127.0.0.1'].includes(location.hostname)){
 request('leaders',{name:friend}).then(()=>{
  ui('online').hidden=false
  ui('online').open=!!friend
  displayAccount()
  return leaders()
 }).catch(()=>{})
}
