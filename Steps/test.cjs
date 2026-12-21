require('./startup.cjs')
require('./regression.cjs')
const assert=require('assert')
let p,now=new Date(2026,11,31,12).getTime(),failure=false,modal
const D=Date
global.Date=class extends D{
 constructor(...args){super(...(args.length?args:[now]))}
 static now(){return now}
}
const data={}
global.wx={
 getStorageSync:k=>data[k]??'',
 setStorageSync(k,v){if(failure)throw Error();data[k]=v},
 showModal:o=>modal=o,showToast:()=>{}
}
global.Page=obj=>p=obj
require('./pages/main')
p.setData=o=>Object.assign(p.data,o)
const ev=(k,i)=>({currentTarget:{dataset:{k,i}}})
function answer(pick,belief){
 p.show();p.choose(ev('',pick));p.belief(ev('',belief));p.grade()
}
try{
 p.onLoad()
 assert.equal(p.data.total,16)
 p.start(ev('daily'));p.skip();assert.equal(p.data.card.id,'b2')
 failure=true;answer(2,0);assert.equal(p.db.log.length,0)
 failure=false;p.grade();p.grade();p.reason(ev('',1))
 assert.equal(p.db.log.length,1)
 assert.equal(p.db.items.b2.reason,'漏用条件')
 p.exit();assert.equal(p.fresh.length,4)
 now+=86400000;p.refresh();assert.equal(p.data.due,1)
 p.start(ev('daily'));assert.equal(p.data.card.id,'b2')
 answer(0,0);p.exit()
 assert(!p.db.items.b2.bad)
 assert.equal(p.data.stats[1].review,'1/1')
 p.add()
 const fields={tag:'test',q:'q',a:'a',b:'b',c:'c',why:'why'}
 p.submit({detail:{value:{...fields,c:'a'}}});assert.equal(p.data.mode,'add')
 p.submit({detail:{value:fields}})
 assert.equal(p.data.total,17)
 p.nav(ev('',1));p.filter(ev('',1))
 p.selectTag({detail:{value:p.data.tags.indexOf('test')}})
 assert.equal(p.data.list.length,1)
 p.duration({detail:{value:'1'}});p.start(ev('u1'))
 now+=5000;p.skip();assert.equal(p.data.mode,'pause')
 p.next();now+=3000;answer(0,2)
 assert.equal(p.db.log.at(-1).sec,8)
 assert(p.db.items.u1.bad)
 p.next();assert.equal(p.data.skips,1);p.exit()
 p.start(ev('daily'));p.onHide();now+=61000;p.onShow()
 assert.equal(modal.title,'时间到')
 modal.success({confirm:true});assert.equal(p.data.mode,'quiz')
 p.finish();assert.equal(p.data.unanswered,p.size)
 p.exit()
 const backup=JSON.stringify({...p.db,bank:require('./bank')})
 const prev=p.db
 p.preview(backup);modal.success({confirm:false});assert.strictEqual(p.db,prev)
 p.preview(backup);modal.success({confirm:true});assert.deepStrictEqual(p.db,prev)
}finally{p.onUnload();global.Date=D}
require('./thinking.test.cjs')
require('./challenge.test.cjs')
console.log('ok')
