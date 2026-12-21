const assert=require('assert'),fs=require('fs')
for(const p of require('./app.json').pages){
 for(const ext of ['js','json','wxml','wxss'])assert(fs.existsSync(p+'.'+ext))
 JSON.parse(fs.readFileSync(p+'.json'))
}
const {cases,available,summary}=require('./thinking')
assert.equal(new Set(cases.map(c=>c.id)).size,12)
for(const c of cases){
 for(const a of [c.options,c.reasons])assert.equal(new Set(a).size,3)
}
assert.equal(available([],100).length,4)
let page,db
const D=Date
let now=0
global.Date=class extends D{constructor(){super(2026,11,31+now)}}
global.Page=p=>{page=p;p.setData=o=>Object.assign(p.data,o)}
global.wx={getStorageSync:k=>k==='steps.think.v1'?db:'',setStorageSync:(k,v)=>db=v,pageScrollTo(){}}
require('./pages/think')
page.onLoad()
const tap=(field,i)=>page.choose({currentTarget:{dataset:{field,i}}})
for(let i=0;i<12;i++){
 if(i===4||i===8){assert.equal(page.data.ready,0);now=i===4?2:7;page.onShow()}
 page.start()
 const c=page.data.c
 assert.equal(c.delay,now)
 tap('pick',page.data.draft.options.indexOf(c.options[0]))
 page.home();page.start()
 tap('pick',page.data.draft.options.indexOf(c.options[1]))
 assert.equal(page.data.draft.pick,c.options[0])
 tap('reason',page.data.draft.reasons.indexOf(c.reasons[i%2]))
 page.submit();assert.equal(db.log.length,i)
 tap('conf',2);page.submit();page.submit();assert.equal(db.log.length,i+1)
 page.home()
}
assert.deepStrictEqual(summary(db.log),{guessed:0,sure:6,n:12,hits:6,later:8,transfer:4,over:6})
assert.equal(page.data.ready,0)
assert.equal(summary([{ok:true,reason:true,conf:0}]).guessed,1)
