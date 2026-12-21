const assert=require('assert')
const {tasks,next,score}=require('./challenge')
const log=[]
for(const [i,t] of tasks.entries()){
 const day=100+t.delay
 if(i===3||i===4)assert.equal(next(log,day-1),null)
 assert.equal(next(log,day).id,t.id)
 assert(score(t,t.answer))
 if(t.kind==='order')assert(!score(t,t.answer.slice().reverse()))
 if(t.kind==='pair')assert(score(t,t.answer.slice().reverse()))
 log.push({id:t.id,day})
}
assert.equal(next(log,200),null)
const practice=require('./pages/practice')
let db,fail=false
global.wx={getStorageSync:()=>db,setStorageSync(k,v){
 assert.equal(k,'steps.practice.v1')
 if(fail)throw Error()
 db=v
},pageScrollTo(){},showToast(){}}
const page={...practice.methods,data:{},setData(o){Object.assign(this.data,o)}}
function open(day){
 page.today=()=>day
 page.setData({mode:'home',practiceStatus:practice.status(page,day)})
 page.beginPractice()
}
const tap=(i,action='card')=>page.changePractice({currentTarget:{dataset:{action,i}}})
for(const [i,t] of tasks.entries()){
 const day=100+t.delay
 open(day)
 if(i===5){tap(2);open(day);assert.equal(page.data.attempt.initial,2)}
 if(i===3){tap(0,'help');open(day);assert(page.data.attempt.help)}
 for(const n of t.answer)tap(n)
 if(i===1){tap(0);assert.deepEqual(db.draft.picks,t.answer)}
 tap(1,'conf')
 fail=true;page.finishPractice();assert.equal(db.log.length,i)
 fail=false;page.finishPractice();page.finishPractice()
 assert.equal(db.log.length,i+1)
}
const report=practice.status(page,110).report
assert.equal(report.n,2);assert.equal(report.hits,1);assert.equal(report.help,1)
assert.equal(report.revision,'改变判断 · 最终正确')
