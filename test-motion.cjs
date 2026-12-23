// Measure individual crossings, not just combined board coverage.
const fs=require('node:fs')
const setup=fs.readFileSync(__dirname+'/test.cjs','utf8').split('const source=')[0]
const game=fs.readFileSync(process.argv[2]||__dirname+'/game.js','utf8')
function measure(){
 let seed=340,frame
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 globalThis.requestAnimationFrame=callback=>{frame=callback;return 1}
 draw=()=>{}
 // Force a head-on crossing through exactly the same point.
 load(0,0)
 const marble=(x,angle)=>({x,y:400,angle,travel:5,wait:5,speed:300,cruise:300,dodge:5})
 balls=[marble(250,0),marble(550,Math.PI)]
 for(let tick=1;tick<=240;tick++){
  advance(1/120,Math.random)
  if(tick<=120&&balls.some((b,i)=>Math.abs(b.x-(i?550-tick*2.5:250+tick*2.5))>.001))throw Error('contact changed trajectory')
 }
 if(Math.cos(balls[0].angle)>0||Math.cos(balls[1].angle)<0)throw Error('missing wall bounce')
 console.log('Head-on crossing and wall reflection passed')
 for(const stage of [0,2,6,25,59]){
  let all=0,crossings=0,marked=0,tracked=0
  for(let trial=0;trial<30;trial++){
   load(0,stage)
   start(false)
   const corners=slots.map(()=>0)
   for(let t=0;phase!=='pick'&&t<50000;t+=40){
    frame(t)
    balls.forEach(({x,y},i)=>{
     if(Math.abs(x-400)>205&&Math.abs(y-400)>205)
      corners[i]|=1<<((x>400?2:0)+(y>400?1:0))
    })
   }
   if(phase!=='pick')throw Error('Round did not complete')
   corners.forEach((mask,i)=>{
    const crossed=(mask&9)===9||(mask&6)===6
    all++
    if(crossed)crossings++
    if(targets.includes(i)){
     marked++
     if(crossed)tracked++
    }
   })
  }
  console.log('Level',stage+1,'opposite corners:',crossings+'/'+all,'targets:',tracked+'/'+marked)
  if(!process.argv[2]&&(crossings<all*.65||tracked<marked*.6))throw Error('Insufficient cross-board travel')
 }
}
new Function(setup+game+'\n;('+measure.toString()+')()')()
