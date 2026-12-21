const store=require('../storage')
const {date,schedule,stats}=require('../learning')
Page({
 data:{topics:['408','数学二','英语二','政治'],tabs:['今日','题库','错题','统计'],subjects:['全部','408','数学二','英语二','政治'],tab:0,s:0,mode:'home',keyword:'',tag:'全部',cause:'全部',minutes:0,confidence:['能解释','不确定','猜测'],reasons:['概念混淆','漏用条件','计算失误','时间不足','猜测','其他'],letters:['A','B','C']},
 onLoad(){
  try{this.db=store.load(wx);this.refresh()}
  catch(e){this.setData({mode:'error'})}
 },
 onShow(){
  if(this.data.mode==='quiz'||this.data.mode==='pause')this.clock()
  if(this.db&&this.data.mode==='home')this.refresh()
 },
 onHide(){clearInterval(this.timer)},
 onUnload(){clearInterval(this.timer)},
 clock(){
  clearInterval(this.timer)
  const tick=()=>{
   const now=Date.now()
   const remain=Math.max(0,Math.ceil((this.deadline-now)/1000))
   this.setData({remain,timed:!!this.deadline,sec:this.elapsed()})
   if(this.deadline&&!remain){
    this.deadline=0
    wx.showModal({title:'时间到',content:'继续不限时练习？',confirmText:'继续',cancelText:'结束',success:r=>{if(!r.confirm)this.finish()}})
   }
  }
  tick()
  this.timer=setInterval(tick,1000)
 },
 elapsed(){return Math.floor(((this.spent[this.data.card.id]||0)+(this.begin==null?0:Date.now()-this.begin))/1000)},
 duration(e){this.setData({minutes:Math.min(180,Math.max(0,Number(e.detail.value)||0))})},
 finish(){
  clearInterval(this.timer)
  this.setData({mode:'done',count:this.count,right:this.right,unanswered:this.size-this.count,skips:this.skips,duration:Math.floor((Date.now()-this.started)/1000)})
 },
 refresh(){
 const {log}=this.db,day=date()
 this.all=store.questions(this.db)
 const {tab,s,subjects,keyword,tag,cause}=this.data
 const tags=['全部'].concat(Array.from(new Set(this.all.map(x=>x.tag))))
 const causes=['全部'].concat(Array.from(new Set(this.all.map(x=>x.reason).filter(Boolean))))
 const list=this.all.filter(x=>(!s||x.sub===subjects[s])&&(tag==='全部'||x.tag===tag)&&
  (tab!==2||x.bad&&(cause==='全部'||cause===x.reason))&&
  [x.q,x.tag].concat(x.o).join(' ').toLowerCase().includes(keyword.trim().toLowerCase()))
 this.due=this.all.filter(x=>x.due<=day).sort((a,b)=>a.due-b.due)
 const today=log.filter(x=>x.day===day)
 const seenBefore=new Set(log.filter(x=>x.day<day).map(x=>x.id))
 const added=new Set(today.filter(x=>!seenBefore.has(x.id)).map(x=>x.id))
 const unseen=this.all.filter(x=>!x.due)
 this.fresh=unseen.slice(0,Math.max(0,5-added.size))
 const nextDate=this.all.map(x=>x.due).filter(d=>d>day).sort()[0]||'暂无'
 this.setData({mode:'home',list,tags,causes,nextDate,due:this.due.length,fresh:this.fresh.length,today:today.length,total:this.all.length,seen:this.all.length-unseen.length,
 stats:subjects.slice(1).map(sub=>{
  const rows=this.all.filter(x=>x.sub===sub),ids=new Set(rows.map(x=>x.id))
  return Object.assign({sub,bad:rows.filter(x=>x.bad).length},stats(log.filter(x=>ids.has(x.id))))
 })})
 },
 nav(e){this.setData({tab:+e.currentTarget.dataset.i,s:0,keyword:'',tag:'全部',cause:'全部'});this.refresh()},
 search(e){this.setData({keyword:e.detail.value});this.refresh()},
 selectTag(e){this.setData({tag:this.data.tags[e.detail.value]});this.refresh()},
 selectCause(e){this.setData({cause:this.data.causes[e.detail.value]});this.refresh()},
 filter(e){this.setData({s:+e.currentTarget.dataset.i});this.refresh()},
 history(e){
  const rows=this.db.log.filter(x=>x.id===e.currentTarget.dataset.id&&(x.pass===false||!x.ok))
  wx.showModal({title:'历史错因',content:rows.map(x=>x.day+' '+(x.reason||'未记录')).join('\n')||'暂无记录',showCancel:false})
 },
 start(e){
 if(this.data.mode!=='home')return
 this.refresh()
 const k=e.currentTarget.dataset.k
 this.queue=k==='daily'?this.due.concat(this.fresh.slice(0,5)):k==='list'?this.data.list.slice():this.all.filter(x=>x.id===k)
 if(!this.queue.length)return wx.showToast({title:'当前没有待练题',icon:'none'})
 this.spent={};this.skips=0;this.started=Date.now()
 this.deadline=this.data.minutes?this.started+60000*this.data.minutes:0
 this.size=this.queue.length;this.count=0;this.right=0;this.skipped=0;this.next()
 },
 next(){
 if(this.data.mode==='quiz'&&!this.data.submitted)return
 this.present()
 },
 present(){
 clearInterval(this.timer)
 if(!this.queue.length)return this.finish()
 this.begin=Date.now()
 this.setData({mode:'quiz',card:this.queue[0],left:this.queue.length,size:this.size,submitted:false,belief:-1,sec:0,pick:-1,open:false,reason:-1})
 this.clock()
 },
 skip(){
 if(this.data.mode!=='quiz'||this.data.submitted)return
 const id=this.data.card.id
 this.spent[id]=(this.spent[id]||0)+Date.now()-this.begin
 this.begin=null;this.skips++
 this.queue.push(this.queue.shift())
 if(++this.skipped>=this.queue.length){this.skipped=0;return this.setData({mode:'pause'})}
 this.present()
 },
 choose(e){if(this.data.open&&!this.data.submitted)this.setData({pick:+e.currentTarget.dataset.i})},
 belief(e){if(!this.data.submitted)this.setData({belief:+e.currentTarget.dataset.i})},
 show(){this.setData({open:true})},
 reason(e){
  const index=+e.currentTarget.dataset.i,id=this.data.card.id
  const db=JSON.parse(JSON.stringify(this.db))
  const event=db.log[db.log.length-1]
  if(!this.data.submitted||event.id!==id||event.pass)return
  event.reason=db.items[id].reason=this.data.reasons[index]
  if(this.save(db))this.setData({reason:index})
 },
 save(db){
 try{this.db=store.write(wx,db);return true}
 catch(e){wx.showModal({title:'未保存',content:'请检查数据和存储空间后重试',showCancel:false});return false}
 },
 grade(){
 const {card:c,pick,belief,submitted}=this.data
 if(submitted||pick<0||belief<0||this.data.mode!=='quiz')return
 const ok=pick===c.a,pass=ok&&belief===0,day=date()
 const db=JSON.parse(JSON.stringify(this.db)),old=db.items[c.id]||{}
 const reason=pass?'':belief===2?'猜测':'其他'
 const first=old.last!==day
 db.items[c.id]=schedule(old,day,pass,reason)
 db.log.push({day,id:c.id,ok,pass,sec:this.elapsed(),belief,reason,previousDue:old.due||null,previousDay:old.last||null,first,review:first&&old.due<=day})
 if(!this.save(db))return
 this.spent[c.id]=Date.now()-this.begin+(this.spent[c.id]||0);this.begin=null
 this.count++;if(ok)this.right++
 this.skipped=0;this.queue.shift()
 this.setData({submitted:true,pass,reason:this.data.reasons.indexOf(reason),nextDue:db.items[c.id].due,left:this.queue.length})
 },
 exit(){clearInterval(this.timer);this.refresh()},
 add(){this.setData({mode:'add',subject:0,key:0})},
 subject(e){this.setData({subject:+e.detail.value})},
 key(e){this.setData({key:+e.detail.value})},
 submit(e){
 const v=e.detail.value,vals=['tag','q','a','b','c','why'].map(k=>v[k].trim())
 if(vals.some(x=>!x||x.includes('|'))||new Set(vals.slice(2,5)).size<3)return wx.showToast({title:'请填全，选项不同，勿用竖线',icon:'none'})
 const row=['u'+(this.db.extra.length+1),this.data.topics[this.data.subject],vals[0],vals[1],vals.slice(2,5).join('|'),this.data.key,vals[5]]
 if(this.save(Object.assign({},this.db,{extra:this.db.extra.concat([row])}))){this.setData({s:0,tag:'全部',keyword:''});this.refresh()}
 },
 copy(){wx.setClipboardData({data:JSON.stringify(Object.assign({},this.db,{bank:require('../bank')}))})},
 paste(){wx.getClipboardData({success:r=>this.preview(r.data),fail:()=>this.invalid()})},
 rollback(){try{this.preview(JSON.stringify(wx.getStorageSync('stepsRollback')))}catch(e){this.invalid()}},
 invalid(){wx.showToast({title:'恢复失败，请检查备份和空间',icon:'none'})},
 preview(text){
  try{
   const raw=JSON.parse(text)
   const db=store.decode(raw)
   wx.showModal({title:'确认覆盖本机数据？',content:'内置题保持不变。替换自录题 '+db.extra.length+' 道、作答 '+db.log.length+' 次、排期 '+Object.keys(db.items).length+' 条。保留当前快照供回退。',confirmText:'恢复',success:r=>{
    if(!r.confirm)return
    try{this.db=store.restore(wx,db);this.refresh()}catch(e){this.invalid()}
   }})
  }catch(e){this.invalid()}
 }
})
