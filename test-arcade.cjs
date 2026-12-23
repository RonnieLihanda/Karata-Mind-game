const fs=require('node:fs'),vm=require('node:vm')
const setup=fs.readFileSync(__dirname+'/test.cjs','utf8').split('const source=')[0]
const game=fs.readFileSync(__dirname+'/game.js','utf8')
let frame,clock=0
const context={
 console,assert:require('node:assert/strict'),
 requestAnimationFrame(cb){frame=cb;return 1},
 cancelAnimationFrame(){frame=null},
 performance:{now:()=>clock},
 tick(ms){clock+=ms;frame?.()}
}
function verify(){
 const old={wins:4,tokens:6,open:[3,2],stars:{'0-0':true},loss:{},day:200}
 data=JSON.parse(JSON.stringify(old))
 lobby()
 assert.deepEqual(data,old)
 for(let d=100;d<107;d++){
  assert(claim(d))
  assert(!claim(d))
  data=JSON.parse(localStorage.karata1)
  assert(!claim(d))
 }
 assert.equal(data.tokens,23)
 assert.equal(data.weeks,1)
 assert.equal(rewardDay(107),0)
 claim(107);claim(108);claim(110)
 assert.equal(data.claimStep,0)
 assert.equal(data.day,200)
 const buttons=['memory','odd','sequence']
 for(const [i,id] of buttons.entries()){
  lobby()
  ui(id).click()
  for(let stage=1;stage<=60;stage++){
   assert.equal(arcade.stage,stage)
   ui('advanceGame').click()
   const a=arcade
   if(i!==1){
    assert(a.cells.every(c=>c.disabled))
    tick(12000)
   }
   assert.equal(a.state,'pick')
   if(i===0){
    a.cells[a.answers[0]].click()
    a.cells[a.answers[0]].click()
    assert.equal(a.picked.length,0)
   }
   const startWins=data.wins
   for(const k of a.answers)a.cells[k].click()
   if(i===0)ui('advanceGame').click()
   assert.equal(a.state,'done')
   endArcade(a,true)
   assert.equal(data.wins,startWins+1)
   assert.equal(data[fields[i]],stage)
   if(stage<60)ui('advanceGame').click()
  }
 }
 assert.equal(data.wins,184)
 assert.deepEqual(data.open,old.open)
 assert.deepEqual(data.stars,old.stars)
 openArcade(1);beginArcade(arcade);tick(10000)
 assert.equal(arcade.state,'done')
 assert.equal(data.streak,0)
 openArcade(2);beginArcade(arcade);tick(12000)
 arcade.cells[(arcade.answers[0]+1)%arcade.cells.length].click()
 assert.equal(arcade.state,'done')
 openArcade(0);beginArcade(arcade);lobby();tick(6000)
 assert.equal(arcade,null)
 ui('speed').click()
 ui('advanceGame').click()
 const deadline=arcade.end
 arcade.cells[(arcade.answers[0]+1)%9].click()
 assert.equal(arcade.end,deadline-2000)
 for(let i=0;i<20;i++)arcade.cells[arcade.answers[0]].click()
 tick(58000)
 assert.equal(data.speedBest,20)
 assert.equal(data.wins,185)
 assert.equal(arcade.state,'done')
 assert.equal(badges().filter(b=>b[2]).length,7)
 ui('advanceGame').click()
 tick(60000)
 assert.equal(data.wins,185)
 assert.equal(data.speedBest,20)
 lobby()
 console.log('180 stages, timer, rewards, badges, legacy profile, cancellations and retries passed')
}
vm.runInNewContext(setup+game+'\n;('+verify.toString()+')()',context)
