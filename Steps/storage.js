const bank=require('./bank')
const legacyIds='b1 b2 b3 b4 b5 b6 b7 b8 b9 b10 b11 b12 b13 b14 b15 b16'.split(' ')
function check(value){
 if(!value)throw Error('数据格式、版本或题目引用无效')
}
const object=x=>x && Object.prototype.toString.call(x)==='[object Object]' && !Array.isArray(x)
const isString=x=>Object.prototype.toString.call(x)==='[object String]'
const text=x=>isString(x) && x.trim().length>0
const bool=x=>x===true||x===false
function day(n){
 if(!Number.isInteger(n)||n<10000101||n>99991231)return false
 const d=new Date(Math.floor(n/10000),Math.floor(n/100)%100-1,n%100)
 return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()===n
}
function questions(db,builtins=bank){
 return builtins.concat(db.extra).map(([id,sub,tag,q,o,a,why])=>Object.assign({
  id,sub,tag,q,o:o.split('|'),a,why},db.items[id]
 ))
}
function decode(raw){
 check(object(raw)&&object(raw.items)&&Array.isArray(raw.extra)&&Array.isArray(raw.log))
 const legacy=raw.version===undefined
 check(legacy||raw.version===2)
 if(raw.bank!==undefined){
  check(Array.isArray(raw.bank)&&legacyIds.every(id=>raw.bank.some(row=>row[0]===id)))
  check(new Set(raw.bank.map(row=>row[0])).size===raw.bank.length)
  for(const row of raw.bank)check(bank.some(b=>JSON.stringify(b)===JSON.stringify(row)))
 }
 const extra=raw.extra.map((row,i)=>{
  check(Array.isArray(row)&&row.length===(legacy?6:7))
  const [id,sub,tag,q,o,a,why]=legacy?['u'+(i+1)].concat(row):row
  check(isString(id)&&/^u[1-9]\d*$/.test(id)&&Number(id.slice(1))<=raw.extra.length&&['408','数学二','英语二','政治'].includes(sub))
  check([tag,q,o,why].every(text)&&[0,1,2].includes(a))
  const opts=o.split('|').map(x=>x.trim())
  check(opts.length===3&&opts.every(text)&&new Set(opts).size===3)
  return [id,sub,tag,q,o,a,why]
 })
 const ids=new Set(bank.concat(extra).map(r=>r[0]))
 check(ids.size===bank.length+extra.length)
 function resolve(key){
  if(legacy){
   check(isString(key)||Number.isInteger(key))
   check(/^(0|[1-9]\d*)$/.test(String(key)))
   key=+key<16?legacyIds[key]:'u'+(+key-15)
  }
  check(ids.has(key))
  return key
 }
 const items={}
 for(const key of Object.keys(raw.items)){
  const {stage,last,due,bad,reason}=raw.items[key]
  check(Number.isInteger(stage)&&stage>=-1&&stage<=5&&day(last)&&day(due)&&due>last&&bool(bad)&&isString(reason))
  items[resolve(key)]={stage,last,due,bad,reason}
 }
 const log=raw.log.map(e=>{
  check(object(e)&&day(e.day)&&bool(e.ok)&&Number.isFinite(e.sec)&&e.sec>=0)
  check(e.pass===undefined||bool(e.pass)&&(!e.pass||e.ok))
  if(e.review!==undefined){
   check(bool(e.review)&&bool(e.first)&&(e.previousDue===null||day(e.previousDue)))
   check(e.previousDay===null||day(e.previousDay))
   check(e.review===(e.first&&e.previousDue!==null&&e.previousDue<=e.day))
  }
  if(e.belief!==undefined)check([0,1,2].includes(e.belief)&&e.pass===(e.ok&&e.belief===0))
  if(e.reason!==undefined)check(isString(e.reason))
  const id=resolve(e.id)
  check(items[id])
  return Object.assign({},e,{id})
 })
 return {version:2,items,extra,log}
}
function write(io,value){
 const db=decode(value)
 io.setStorageSync('steps2',db)
 return db
}
function load(io){
 const current=io.getStorageSync('steps2')
 if(current!==''&&current!==undefined){
  check(current&&current.version===2)
  return decode(current)
 }
 const old=io.getStorageSync('steps1')
 return write(io,old===''||old===undefined?{items:{},extra:[],log:[]}:old)
}
function restore(io,raw){
 const next=decode(raw)
 const previous=load(io)
 io.setStorageSync('stepsRollback',previous)
 return write(io,next)
}
module.exports={questions,decode,write,load,restore}
