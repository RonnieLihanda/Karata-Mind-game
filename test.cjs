// Simulate canvas and browser controls for offline gameplay regression tests.
const window=globalThis,localStorage={}
function element(){return {classList:{add(){},remove(){},toggle(){}},setAttribute(){},style:{},replaceChildren(){},append(){},click(){if(!this.disabled)this.onclick()},dataset:{},getBoundingClientRect(){return {x:9,y:150,left:9,top:150,width:width}},getContext(){return new Proxy({},{get:()=>()=>{}})}}}
globalThis.width=230
const document={querySelector:element,querySelectorAll:()=>[element(),element()],createElement:element,addEventListener(){}}
for(let name of ['wallet','levels','go','message','bar','practice','secondary'])globalThis[name]=element()
const source=require('node:fs').readFileSync(__dirname+'/game.js','utf8')
require('node:vm').runInNewContext(source+`;for(window.width of [230,341,366]){data={wins:0,tokens:0,open:[1,1],stars:{},loss:{}};load(0,0);
let cb
globalThis.requestAnimationFrame=f=>{cb=f;return 1}
const paint=draw
globalThis.cancelAnimationFrame=()=>{cb=null}
const initial=JSON.stringify(data)
go.click();go.click()
if(!paused||cb)throw Error('pause')
go.click();secondary.click()
if(phase!=='ready'||cb||JSON.stringify(data)!==initial)throw Error('cancel')
function play(hit,slow=false){
 start(slow)
 draw=()=>{}
 for(let t=0;t<80000&&phase!=='pick';t+=80)cb(t)
 draw=paint;draw()
 if(phase!=='pick'||new Set(slots).size!==n)throw Error('movement')
 const box=board.getBoundingClientRect()
 for(const id of slots.filter(id=>targets.includes(id)===hit).slice(0,count)){
 const [x,y]=point(slots.indexOf(id))
 board.onclick({clientX:box.x+x*box.width/800,clientY:box.y+y*box.width/800})
 }
 go.click();finish()
 if(phase!=='result')throw Error('selection')
}
for(let i=0;i<3;i++){load(0,0);play(false)}
const before=JSON.stringify(data)
load(0,0);play(true,true)
if(JSON.stringify(data)!==before||data.loss['0-0']!==3)throw Error('practice')
for(let m=0;m<2;m++)for(let l=0;l<6;l++){
 if(data.open[m]!==l+1)throw Error('unlock')
 load(m,l);play(true)
 if(l<5)go.click()
}
if(data.tokens!==2||data.wins!==12||Object.keys(data.stars).length!==12||JSON.stringify(data)!==localStorage.karata1)throw Error('balance')
console.log(window.width,wallet.textContent,localStorage.karata1.length)}
`,{window,localStorage,document,console,wallet,levels,go,message,bar,practice,secondary})
