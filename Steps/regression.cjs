const assert=require('assert')
const {decode,load,restore,questions}=require('./storage')
const {schedule,stats}=require('./learning')
const row=['408','知识点','自录','a|b|c',0,'解析']
const old={extra:[row],items:{16:{stage:-1,bad:true,last:20261231,due:20270101,reason:'其他'}},log:[{id:16,day:20261231,ok:false,sec:1}]}
const data={steps1:old}
const io={getStorageSync:k=>data[k]??'',setStorageSync:(k,v)=>data[k]=v}
const db=load(io)
assert.deepStrictEqual(load(io),db)
assert.deepStrictEqual(decode(JSON.parse(JSON.stringify(db))),db)
assert.equal(db.log[0].id,'u1')
assert(db.items.u1.bad)
const changed=[['b17',...row],...require('./bank').slice().reverse()]
assert.equal(questions(db,changed).find(x=>x.id==='b1').tag,'Cache')
assert.equal(questions(db,changed).find(x=>x.id==='u1').q,'自录')
for(const bad of [null,{}, {...db,version:3},{...db,items:{missing:db.items.u1}},{...old,log:[{...old.log[0],id:17}]},{...db,extra:[[]]}]){
 assert.throws(()=>restore(io,bad))
 assert.deepStrictEqual(data.steps2,db)
}
const broken={...io,setStorageSync(k,v){if(k==='steps2')throw Error();data[k]=v}}
delete data.steps2
assert.throws(()=>load(broken))
assert.strictEqual(data.steps1,old)
load(io)
assert.throws(()=>restore(broken,{...old,log:[]}))
assert.deepStrictEqual(data.steps2,db)
restore(io,db);restore(io,db)
assert.equal(data.steps2.log.length,1)
data.steps2={}
assert.throws(()=>load(io))
const miss=schedule({},20261231,false,'其他')
assert.deepStrictEqual(schedule(miss,20261231,true),miss)
const fixed=schedule(miss,20270101,true)
assert.equal(fixed.bad,false)
assert.equal(fixed.due,20270102)
const up=schedule(fixed,20270102,true)
assert.equal(up.due,20270105)
assert.equal(schedule(up,20270103,true).due,20270105)
assert.equal(schedule({},20240228,true).due,20240229)
const sample=stats([{ok:true,pass:true},{ok:true,pass:false},{ok:false,pass:false}])
assert.equal(sample.correct,'2/3')
assert.equal(sample.independent,'1/3')
assert.equal(stats(old.log).independent,'暂无记录')
assert.equal(stats([]).review,'暂无记录')
const fresh={items:{},extra:[],log:[]}
data.steps2=db
const empty=restore(io,fresh)
assert.equal(empty.log.length,0)
assert.deepStrictEqual(data.stepsRollback,db)
assert.deepStrictEqual(restore(io,data.stepsRollback),db)
const swapped=decode({...db,extra:[['u2',...row],db.extra[0]]})
assert(questions(swapped).find(x=>x.id==='u1').bad)
assert.throws(()=>decode({...db,log:[{...db.log[0],day:20260229}]}))
assert.throws(()=>decode({...db,bank:[]}))
assert.equal(schedule(up,20270103,true).last,20270103)
assert.equal(schedule({stage:5,last:20261231,due:20270101},20270101,true).stage,5)
