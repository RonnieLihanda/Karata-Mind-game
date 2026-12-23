import assert from 'node:assert/strict'
import worker,{api} from './worker.mjs'
const env={SUPABASE_URL:'https://local.supabase.co',SUPABASE_SECRET_KEY:'private',SUPABASE_PUBLISHABLE_KEY:'public'}
let time=0
const rows=[]
const users=['alice','bob'].map((name,i)=>({id:'00000000-0000-0000-0000-00000000000'+i,user_metadata:{karata:name}}))
async function send(raw,init){
 const url=new URL(raw),q=url.searchParams,body=init.body&&JSON.parse(init.body)
 if(url.pathname.startsWith('/auth/')){
  assert.equal(init.headers.apikey,'public')
  if(url.pathname.endsWith('signup'))return Response.json({id:users[0].id})
  if(url.pathname.endsWith('token')){
   const i=body.email==='alice@example.test'?0:1
   return Response.json({user:users[i],access_token:'token'+i})
  }
  const user=users.find((_,i)=>init.headers.Authorization==='Bearer token'+i)
  return user?Response.json(user):Response.json({}, {status:401})
 }
 assert.equal(init.headers.apikey,'private')
 assert.equal(init.headers.Authorization,undefined)
 assert.equal(url.pathname,'/rest/v1/karata_players')
 let list=rows.filter(r=>['name','uid','revision'].every(k=>!q.has(k)||q.get(k)==='eq.'+r[k]))
 if(init.method==='POST'){
  const entry={...body,version:0,revision:0,best:0}
  rows.push(entry);list=[entry]
 }
 if(init.method==='PATCH')list.forEach(r=>Object.assign(r,body))
 if(q.get('best'))list=list.filter(r=>r.best>0)
 return Response.json(list.map(r=>Object.fromEntries(q.get('select').split(',').map(k=>[k,r[k]]))))
}
const call=(body,token='token0')=>api(env,body,token,()=>time,send)
const creds={email:'alice@example.test',password:'testing-only-123',name:'Alice'}
assert((await call({...creds,op:'register'})).confirm)
assert.equal((await call({...creds,op:'login'})).name,'Alice')
await call({...creds,email:'bob@example.test',name:'Bob',op:'login'})
await assert.rejects(call({op:'restore'},'invalid'))
const data={wins:10,stars:{},tokens:2,open:[1,1],loss:{},best:99999,claimDay:100,claimStep:3,weeks:1,memoryWins:60,oddWins:15,sequenceWins:22,speedBest:35}
const upload={op:'save',data,version:0}
const both=await Promise.allSettled([call(upload),call(upload)])
assert.equal(both.filter(x=>x.status==='fulfilled').length,1)
await assert.rejects(call(upload))
assert.deepEqual((await call({op:'restore'})).data,data)
await assert.rejects(call({op:'restore'},'token1'))
for(let round=1;round<=12;round++){
 const game=await call({op:'start'})
 assert.equal(game.round,round)
 assert(!('position' in game))
 let slot=game.initial
 for(const [a,b] of game.path)slot=slot===a?b:slot===b?a:slot
 const answer={op:'answer',ticket:game.ticket,slot,score:999999}
 await assert.rejects(call(answer))
 time+=2000+game.path.length*game.ms+(round===12?12000:300)
 await assert.rejects(call(answer,'token1'))
 const result=await call(answer)
 assert.equal(result.win,round<12)
 assert(result.score<99999)
 await assert.rejects(call(answer))
}
const top=await call({op:'leaders',name:'Alice'})
assert.equal(top.rows.length,1)
assert.deepEqual(top.friend,top.rows[0])
assert.deepEqual(Object.keys(top.friend),['name','best'])
const req=new Request('https://local/api',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})
assert.equal((await worker.fetch(req,{LIMIT:{limit:async()=>({success:false})}})).status,429)
console.log('Cloud Worker passed simulated Auth, concurrent writes, isolation, ranked rounds and rate limiting')
