const fs=require('node:fs'),vm=require('node:vm')
const {backend}=require('./server.cjs')
const setup=fs.readFileSync('test.cjs','utf8').split('const source=')[0]
let time=0
const db=backend(':memory:',()=>time)
const context={
 confirm:()=>true,console,URLSearchParams,AbortSignal,performance:{now:()=>time},
 location:{href:'https://example.test/',search:'',protocol:'https:',origin:'https://example.test'},
 requestAnimationFrame:fn=>{context.frame=fn;return 1},cancelAnimationFrame:()=>{},
 fetch:async(_,opts)=>{
  const value=db.api(JSON.parse(opts.body),opts.headers.Authorization?.slice(7))
  return {ok:true,json:async()=>value}
 }
}
const code=setup+'\n'+fs.readFileSync('game.js','utf8')+'\n'+fs.readFileSync('online.js','utf8')
vm.runInNewContext(code+`
;(async()=>{
 ui('publicName').value='KarataTester'
 await ui('register').onclick()
 ui('savedKey').click()
 await ui('rankedStart').onclick()
 for(let i=0;i<1500&&phase!=='pick';i++){advanceClock();frame(performance.now())}
 if(phase!=='pick')throw Error('ranked animation')
 picks=targets.slice()
 await finish()
 if(account.best!==100||data.wins!==0||data.tokens!==0)throw Error('ranked result')
 await ui('upload').onclick()
 await ui('download').onclick()
 if(active!==1||!account||account.version!==1)throw Error('cloud copy')
 switchPlayer(0)
 if(account)throw Error('account isolation')
 console.log('UI and API integration passed')
})()`,Object.assign(context,{advanceClock:()=>time+=16})).finally(()=>db.close())
