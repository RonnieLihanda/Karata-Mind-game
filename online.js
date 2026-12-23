// Loaded only by the same-origin game server.
let account=null,busy=false,emailAuth=false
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
 if(emailAuth&&account)request('logout').catch(()=>{})
 account=null
 displayAccount()
 statusText('Signed out.')
}
async function leaders(){
 const {rows,friend:target,auth}=await request('leaders',{name:friend})
 emailAuth=auth==='email'
 if(emailAuth){
  ui('email').hidden=false
  ui('authHint').textContent='Register with a public name, email and password. Returning players only need email and password.'
  ui('secret').placeholder='Password · 12+ characters'
  ui('secret').setAttribute('aria-label','Password')
  ui('register').textContent='Register'
  ui('login').append(ui('register'),ui('signIn'))
 }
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
async function authenticate(op){
 const fields={name:ui('publicName').value.trim(),email:ui('email').value.trim(),password:ui('secret').value}
 ui('secret').value=''
 const result=await request(op,fields)
 if(result.confirm)return statusText('Check your email for confirmation, then sign in here.')
 account=result
 ui('email').value=''
 ui('publicName').value=''
 displayAccount()
 statusText('Signed in · Cloud save version '+account.version)
}
bind('register',async()=>{
 if(emailAuth)return authenticate('register')
 const result=await request('register',{name:ui('publicName').value.trim()})
 account={...result,best:0}
 displayAccount()
 ui('savedKey').hidden=false
 ui('newKey').hidden=false
 ui('newKey').textContent=result.key
 statusText('Save this private sign-in key now. It cannot be recovered.')
})
bind('signIn',async()=>{
 if(emailAuth)return authenticate('login')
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
 leaders().then(()=>{
  ui('online').hidden=false
  ui('online').open=!!friend
  displayAccount()

 }).catch(()=>{})
}
