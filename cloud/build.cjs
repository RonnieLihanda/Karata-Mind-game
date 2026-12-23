const fs=require('node:fs')
process.chdir(require('node:path').join(__dirname,'..'))
fs.mkdirSync('public',{recursive:true})
for(const name of ['game.js','online.js','index.html']){
 const src=fs.readFileSync(name,'utf8').replaceAll('v7 ·','v8 ·').replaceAll('?v=7','?v=8')
 fs.writeFileSync('public/'+name,src)
}
fs.writeFileSync('public/_headers',`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'
`)
