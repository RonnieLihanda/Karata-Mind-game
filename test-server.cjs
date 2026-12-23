const assert=require('node:assert/strict')
const {backend}=require('./server.cjs')
let time=0
const {api,close}=backend(':memory:',()=>time)
const {key}=api({op:'register',name:'Mali'})
assert.throws(()=>api({op:'register',name:'mali'}))
const other=api({op:'register',name:'Max'})
assert.throws(()=>api({op:'login'},'bad'))
assert.equal(api({op:'login'},key).name,'Mali')
const save={op:'save',version:0,data:{open:[5,2],wins:10,stars:{},loss:{},tokens:5,survival:99999,claimDay:100,claimStep:3,weeks:1,memoryWins:60,oddWins:15,sequenceWins:22,speedBest:35}}
assert.equal(api(save,key).version,1)
assert.throws(()=>api(save,key))
assert.throws(()=>api({op:'restore'},other.key))
assert.deepEqual(api({op:'restore'},key).data,save.data)
assert.equal(api({op:'leaders'}).rows.length,0)
let score=0
for(let round=1;round<=13;round++){
 const game=api({op:'start'},key)
 assert.equal(game.round,round)
 const size=[4,6,9,12,16,25][game.level]
 const slots=Array.from({length:size},(_,i)=>i)
 for(const [a,b] of game.path){
  assert(a>=0&&b>=0&&a<size&&b<size)
  ;[slots[a],slots[b]]=[slots[b],slots[a]]
 }
 const answer={op:'answer',ticket:game.ticket,slot:slots.indexOf(game.initial),score:900000}
 assert.throws(()=>api(answer,key))
 assert.throws(()=>api(answer,other.key))
 time+=2000+game.path.length*game.ms+(round===13?11000:300)
 const result=api(answer,key)
 assert.equal(result.win,round!==13)
 if(result.win)score+=100+10*(round-1)
 assert.equal(result.score,score)
 assert.throws(()=>api(answer,key))
}
const next=api({op:'start'},key)
assert.equal(next.round,1)
time+=2000+next.path.length*next.ms+10
assert.equal(api({op:'answer',ticket:next.ticket,slot:-1},key).win,false)
const top=api({op:'leaders',name:'Mali'})
assert.equal(top.rows[0].best,score)
assert.equal(top.friend.best,score)
assert.deepEqual(Object.keys(top.friend),['name','best'])
close()
console.log('Account, save isolation, score and timing checks passed')
