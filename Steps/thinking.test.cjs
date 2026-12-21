const assert=require('assert'),fs=require('fs')
for(const p of require('./app.json').pages){
 for(const ext of ['js','json','wxml','wxss'])assert(fs.existsSync(p+'.'+ext))
 JSON.parse(fs.readFileSync(p+'.json'))
}
const {cases,available,summary}=require('./thinking')
assert.equal(new Set(cases.map(c=>c.id)).size,36)
for(const c of cases){
 for(const a of [c.options,c.reasons])assert.equal(new Set(a).size,3)
}
assert.equal(available([],100).length,28)
let page,db
const D=Date
let now=0
global.Date=class extends D{constructor(){super(2026,11,31+now)}}
global.Page=p=>{page=p;p.setData=o=>Object.assign(p.data,o)}
global.wx={getStorageSync:k=>k==='steps.think.v1'?db:'',setStorageSync:(k,v)=>db=v,pageScrollTo(){}}
require('./pages/think')
page.onLoad()
const tap=(field,i)=>page.choose({currentTarget:{dataset:{field,i}}})
for(let i=0;i<36;i++){
 if(i===28||i===32){assert.equal(page.data.ready,0);now=i===28?2:7;page.onShow()}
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
assert.deepStrictEqual(summary(db.log),{guessed:0,sure:18,n:36,hits:18,later:8,transfer:4,over:18})
assert.equal(page.data.ready,0)
assert.equal(summary([{ok:true,reason:true,conf:0}]).guessed,1)

for(const tier of [1,2,3]){
 assert.equal(cases.filter(c=>c.tier===tier&&c.id.startsWith('d')).length,8)
 db={log:cases.filter(c=>!c.id.startsWith('d')).map(c=>({id:c.id,day:0,delay:c.delay})),draft:null}
 page.onLoad()
 page.filterTier({currentTarget:{dataset:{i:tier}}})
 assert.equal(page.data.ready,8)
 page.start()
 assert.equal(page.data.c.tier,tier)
 page.home()
 page.filterTier({currentTarget:{dataset:{i:0}}})
 assert.equal(page.data.tier,tier)
}
const old=cases.find(c=>c.id==='cause0')
db={log:[],draft:{id:old.id,options:old.options,reasons:old.reasons,pick:old.options[0],reason:'',conf:-1}}
page.data.tier=0
page.onLoad();page.start()
assert.equal(page.data.draft.pick,old.options[0])
assert.equal(page.data.c.id,'cause0')
assert.equal(available([{id:'cause0',day:100}],102)[0].id,'cause1')
