const assert=require('assert')
let db, p
global.wx={getStorageSync:()=>db,setStorageSync:(k,v)=>db=v}
global.Page=obj=>p=obj
require('./pages/main')
p.setData=o=>Object.assign(p.data,o)
const ev=(k,i)=>({currentTarget:{dataset:{k,i}}})
p.onLoad()
assert.equal(p.data.total,16)
p.start(ev('daily'));p.skip();assert.equal(p.data.card.id,1)
p.show();p.choose(ev('',2));p.reason(ev('',0));p.grade(ev('no'))
p.exit()
assert.equal(db.items[1].bad,true)
let now=Date.now()
const D=Date
global.Date=class extends D{constructor(){super(now+86400000)}}
p.refresh();assert.equal(p.data.due,1)
p.start(ev('daily'));assert.equal(p.data.card.id,1)
p.show();p.choose(ev('',0));p.grade(ev('yes'));p.exit()
assert.equal(db.items[1].bad,false)
p.submit({detail:{value:{tag:'test',q:'q',a:'a',b:'b',c:'c',why:'why'}}})
assert.equal(p.data.total,17)
p.start(ev('16'));p.skip();assert.equal(p.data.mode,'pause');p.next();p.show();p.choose(ev('',0));p.reason(ev('',4));p.grade(ev('no'));assert(db.items[16].bad)
global.Date=D
require("./thinking.test.cjs")
console.log('ok')

