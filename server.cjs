const {DatabaseSync}=require('node:sqlite')
const {randomBytes,randomInt,createHash}=require('node:crypto')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const id=()=>randomBytes(32).toString('base64url')
const hash=value=>createHash('sha256').update(value).digest('hex')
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
function backend(file,now=Date.now){
 const db=new DatabaseSync(file)
 db.exec(`CREATE TABLE IF NOT EXISTS users(
 name TEXT PRIMARY KEY COLLATE NOCASE, secret TEXT UNIQUE, best INTEGER DEFAULT 0,
 backup TEXT, version INTEGER DEFAULT 0, game TEXT)`)
 function api(body,token=''){
  check(body&&typeof body==='object')
  const {op,name}=body
  if(op==='register'){
   check(typeof name==='string'&&/^[a-zA-Z0-9_]{3,18}$/.test(name),'Use 3–18 letters, numbers or underscores.')
   const key=id()
   check(db.prepare('INSERT OR IGNORE INTO users(name,secret) VALUES(?,?)').run(name,hash(key)).changes,'Name already taken.')
   return {key,name,version:0}
  }
  if(op==='leaders'){
   const rows=db.prepare('SELECT name,best FROM users WHERE best>0 ORDER BY best DESC,name LIMIT 20').all()
   const friend=typeof name==='string'?db.prepare('SELECT name,best FROM users WHERE name=?').get(name):null
   return {rows,friend}
  }
  const user=db.prepare('SELECT * FROM users WHERE secret=?').get(hash(token))
  check(user,'Enter a valid account key.')
  if(op==='login')return {name:user.name,version:user.version,best:user.best}
  if(op==='save'){
   const copy=JSON.stringify(validate(body.data))
   check(db.prepare('UPDATE users SET backup=?,version=version+1 WHERE name=? AND version=?').run(copy,user.name,body.version??-1).changes,'Save changed on another device. Sign in again to review.')
   return {version:user.version+1}
  }
  if(op==='restore'){
   check(user.backup,'No cloud save yet.')
   return {data:JSON.parse(user.backup),version:user.version}
  }
  const old=JSON.parse(user.game)
  const store=g=>db.prepare('UPDATE users SET game=? WHERE name=?').run(JSON.stringify(g),user.name)
  if(op==='start'){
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
   const ticket=id()
   store({ticket,position,round,score,ready:now()+2000+steps*ms})
   return {ticket,round,score,initial,path,ms,level}
  }
  check(op==='answer'&&old?.ticket&&body.ticket===old.ticket,'Round already closed. Start again.')
  const elapsed=now()-old.ready
  check(elapsed>=0,'Still moving.')
  const win=elapsed<=10000&&body.slot===old.position
  const score=old.score+(win?100+10*(old.round-1):0)
  const best=Math.max(user.best,score)
  db.prepare('UPDATE users SET game=?,best=? WHERE name=?').run(JSON.stringify(win?{cleared:true,round:old.round,score}:null),best,user.name)
  return {win,score,best,expired:elapsed>10000}
 }
 return {api,close:()=>db.close()}
}
module.exports={backend}
if(require.main===module){
 const {api}=backend(process.env.DB_PATH||'karata.sqlite')
 const assets={'/':'index.html','/index.html':'index.html','/game.js':'game.js','/online.js':'online.js'}
 const limits=new Map()
 require('node:http').createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Content-Type','application/json')
  try{
   const path=req.url.split('?')[0]
   if(req.method==='GET'&&Object.hasOwn(assets,path)){
    res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':'text/html; charset=utf-8')
    return res.end(readFileSync(join(__dirname,assets[path])))
   }
   check(path==='/api'&&req.method==='POST'&&req.headers['content-type']==='application/json')
   const ip=req.socket.remoteAddress
   const time=Date.now()
   for(const [addr,entry] of limits)if(entry.until<time)limits.delete(addr)
   const rate=limits.get(ip)||{until:time+60000,count:0,creates:0}
   limits.set(ip,rate)
   check(++rate.count<=180,'Try again in a minute.')
   let raw=''
   req.setEncoding('utf8')
   for await(const chunk of req){raw+=chunk;check(raw.length<=16000)}
   const body=JSON.parse(raw)
   if(body?.op==='register')check(++rate.creates<=5,'Try again in a minute.')
   const token=req.headers.authorization?.replace(/^Bearer /,'')
   res.end(JSON.stringify(api(body,token)))
  }catch(e){
   res.statusCode=e.status||400
   res.end(JSON.stringify({error:e.status?e.message:'Request failed.'}))
  }
 }).listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1')
}
