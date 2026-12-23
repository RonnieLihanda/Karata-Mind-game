import {randomInt,randomUUID} from 'node:crypto'
const handle=/^[a-zA-Z0-9_]{3,18}$/
function check(ok,message='Invalid request'){
 if(!ok)throw Object.assign(new Error(message),{status:400})
}
function validate(d){
 check(d&&Array.isArray(d.open)&&d.open.length===2&&d.open.every(x=>Number.isInteger(x)&&x>=1&&x<=60))
 for(const k of ['wins','tokens','best','survival','day','streak','theme','memoryWins','oddWins','sequenceWins','speedBest','claimDay','claimStep','weeks']){
  if(k==='wins'||k==='tokens'||k in d)check(Number.isSafeInteger(d[k])&&d[k]>=0)
 }
 check((d.theme||0)<=2)
 check((d.claimDay===undefined)===(d.claimStep===undefined)&&(d.claimStep||0)<7)
 for(const k of ['memoryWins','oddWins','sequenceWins'])check((d[k]||0)<=60)
 for(const k of ['stars','loss']){
  check(d[k]&&typeof d[k]==='object'&&!Array.isArray(d[k]))
  for(const [key,value] of Object.entries(d[k])){
   check(/^[01]-([0-9]|[1-5][0-9])$/.test(key))
   check(k==='stars'?value===true:Number.isSafeInteger(value)&&value>=0)
  }
 }
 return Object.fromEntries(Object.entries(d).filter(([k])=>['open','stars','loss','wins','tokens','best','survival','day','streak','theme','memoryWins','oddWins','sequenceWins','speedBest','claimDay','claimStep','weeks','Sound','Music','Haptics'].includes(k)))
}
function newRound(old){
   const round=old?.cleared?old.round+1:1
   const score=old?.cleared?old.score:0
   const side=round<=2?2:round<=5?3:round<=8?4:5
   const level=[0,0,0,2,2,2,4,4,4,5][Math.min(round,9)]
   const initial=randomInt(side*side),path=[]
   let position=initial
   const steps=10+Math.min(20,round*2),ms=Math.max(340,740-round*40)
   for(let i=0;i<steps;i++){
    const a=i%2?randomInt(side*side):position
    const neighbors=[a-side,a+side]
    if(a%side)neighbors.push(a-1)
    if(a%side<side-1)neighbors.push(a+1)
    const options=neighbors.filter(x=>x>=0&&x<side*side)
    const b=options[randomInt(options.length)]
    path.push([a,b])
    position=position===a?b:position===b?a:position
   }
   const ticket=randomUUID()

   return {ticket,initial,path,ms,level,position,round,score}
}
export async function api(env,body,token='',now=Date.now,send=fetch){
 const {op,name,email,password}=body
 const base=env.SUPABASE_URL
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base)||!env.SUPABASE_SECRET_KEY||!env.SUPABASE_PUBLISHABLE_KEY)throw Error('Missing configuration')
 async function upstream(path,method='GET',data,bearer){
  const db=path.startsWith('/rest/')
  const headers={'Content-Type':'application/json',apikey:db?env.SUPABASE_SECRET_KEY:env.SUPABASE_PUBLISHABLE_KEY}
  if(db)headers.Prefer='return=representation'
  if(!db&&bearer)headers.Authorization='Bearer '+bearer
  const response=await send(base+path,{method,headers,body:JSON.stringify(data),redirect:'error',signal:AbortSignal.timeout(8000)})
  if(response.status===409)check(false,'Public name in use. Sign in with a different public name.')
  if(response.status===429)check(false,'Too many requests. Please wait.')
  if(!db&&!response.ok)check(false,'Check your credentials and email confirmation, then sign in again.')
  if(!response.ok)throw Error('Database error')
  return response.status===204?{}:response.json()
 }
 const db=(query,...args)=>upstream('/rest/v1/karata_players?'+query,...args)
 if(op==='leaders'){
  const [rows,match]=await Promise.all([
   db('select=name,best&best=gt.0&order=best.desc,name.asc&limit=20'),
   typeof name==='string'&&handle.test(name)?db('select=name,best&name=eq.'+name):[]
  ])
  return {auth:'email',rows,friend:match[0]}
 }
 if(op==='logout'){
  await upstream('/auth/v1/logout?scope=local','POST',undefined,token)
  return {}
 }
 let user
 if(op==='register'||op==='login'){
  check(typeof email==='string'&&email.includes('@')&&typeof password==='string'&&password.length>=12,'Enter an email and a password of at least 12 characters.')
  const signup=op==='register'
  if(signup)check(typeof name==='string'&&handle.test(name),'Choose 3–18 letters, numbers or underscores.')
  const session=await upstream(signup?'/auth/v1/signup':'/auth/v1/token?grant_type=password','POST',
   signup?{email,password,data:{karata:name}}:{email,password})
  if(!session.access_token)return {confirm:true}
  user=session.user
  token=session.access_token
 }else{
  check(token,'Sign in to continue.')
  user=await upstream('/auth/v1/user','GET',undefined,token)
 }
 check(typeof user?.id==='string'&&/^[a-f0-9-]{36}$/i.test(user.id),'Invalid account.')
 const filter='uid=eq.'+user.id
 const fields='name,best,version,revision'+(op==='restore'?',backup':['start','answer'].includes(op)?',game':'')
 let [row]=await db(filter+'&select='+fields)
 if(op==='register'||op==='login'){
  if(!row){
   const alias=name||user.user_metadata?.karata
   check(typeof alias==='string'&&handle.test(alias),'Enter a public name.')
   ;[row]=await db('select=name,best,version','POST',{uid:user.id,name:alias})
  }
  return {key:token,name:row.name,best:row.best,version:row.version}
 }
 check(row,'Sign in again.')
 async function update(patch){
  const changed=await db(filter+'&revision=eq.'+row.revision+'&select=revision','PATCH',{...patch,revision:row.revision+1})
  check(changed.length===1,'Another device changed this account. Retry.')
 }
 if(op==='restore'){
  check(row.backup,'No cloud save yet.')
  return {data:row.backup,version:row.version}
 }
 if(op==='save'){
  check(row.version===body.version,'Save changed. Restore the latest copy before uploading.')
  await update({backup:validate(body.data),version:row.version+1})
  return {version:row.version+1}
 }
 if(op==='start'){
  const {position,...game}=newRound(row.game)
  const {ticket,round,score,path,ms}=game
  await update({game:{position,ticket,round,score,ready:now()+2000+path.length*ms}})
  return game
 }
 const g=row.game
 check(op==='answer'&&g?.ticket&&body.ticket===g.ticket,'Round closed. Start again.')
 const elapsed=now()-g.ready
 check(elapsed>=0,'Still moving.')
 const win=elapsed<=10000&&g.position===body.slot
 const score=g.score+(win?100+10*(g.round-1):0)
 const best=Math.max(score,row.best)
 await update({best,game:win?{cleared:true,round:g.round,score}:null})
 return {win,score,best,expired:elapsed>10000}
}
export default {async fetch(req,env){
 const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
 if(new URL(req.url).pathname!=='/api'||req.method!=='POST')return reply({error:'Unavailable'},404)
 if(req.headers.get('Content-Type')!=='application/json')return reply({error:'Expected JSON'},415)
 try{
  if(!(await env.LIMIT.limit({key:req.headers.get('CF-Connecting-IP')||'local'})).success)return reply({error:'Please wait a minute.'},429)
  let raw=''
  const decoder=new TextDecoder()
  for await(const chunk of req.body){
   raw+=decoder.decode(chunk,{stream:true})
   if(raw.length>16000)return reply({error:'Request too large'},413)
  }
  return reply(await api(env,JSON.parse(raw+decoder.decode()),req.headers.get('Authorization')?.replace(/^Bearer /,'')))
 }catch(e){return reply({error:e.status?e.message:'Online service unavailable.'},e.status||503)}
}}
