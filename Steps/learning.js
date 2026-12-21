const gaps=[1,3,7,14,30,60]
function date(d=new Date()){
 return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()
}
function schedule(old,day,pass,reason){
 if(pass&&old.due&&(old.last===day||old.due>day))return Object.assign({},old,{last:day})
 const stage=pass?(old.bad||!old.due?0:Math.min(5,old.stage+1)):-1
 const d=new Date(Math.floor(day/10000),Math.floor(day/100)%100-1,day%100)
 d.setDate(d.getDate()+(gaps[stage]||1))
 return {stage,last:day,due:date(d),bad:!pass,reason:pass?old.reason||'':reason}
}
function stats(log){
 const known=log.filter(e=>e.pass===true||e.pass===false)
 const ratio=(rows,key)=>rows.length?rows.filter(e=>e[key]).length+'/'+rows.length:'暂无记录'
 return {correct:ratio(log,'ok'),independent:ratio(known,'pass'),review:ratio(known.filter(e=>e.review),'pass')}
}
module.exports={date,schedule,stats}
