const {tasks,next,score,report}=require('../challenge')
const key='steps.practice.v1'
function read(){
 const saved=wx.getStorageSync(key)
 if(saved===''||saved===undefined)return {log:[],draft:null}
 if(!saved||!Array.isArray(saved.log)||saved.log.some((x,i)=>!tasks[i]||x.id!==tasks[i].id||!Number.isInteger(x.day)))throw Error()
 if(saved.draft&&(!tasks[saved.log.length]||saved.draft.id!==tasks[saved.log.length].id))throw Error()
 return saved
}
function persist(page,state){
 try{wx.setStorageSync(key,state)}
 catch(e){wx.showToast({title:'保存失败，请重试',icon:'none'});return false}
 page.practice=state
 return true
}
function status(page,day){
 try{
  const state=read(),log=state.log,t=next(log,day),pending=tasks[log.length]
  page.practice=state
  return {available:!!t||!!state.draft,resume:!!state.draft,count:log.length,total:tasks.length,
   wait:!t&&pending?log[0].day+pending.delay-day:0,report:report(log)}
 }catch(e){page.practice=null;return {error:true}}
}
const methods={
 beginPractice(){
  if(this.data.mode!=='home'||!this.data.practiceStatus.available)return
  const {log,draft}=this.practice,task=tasks[log.length]
  const attempt=draft||{id:task.id,picks:[],initial:-1,help:false,conf:-1}
  if(persist(this,{log,draft:attempt})){
   this.setData({mode:'practice',task,attempt})
   wx.pageScrollTo({scrollTop:0,duration:0})
  }
 },
 changePractice(e){
  if(this.data.mode!=='practice')return
  const {log,draft}=this.practice,t=this.data.task
  const {action,i}=e.currentTarget.dataset
  const d=Object.assign({},draft,{picks:draft.picks.slice()})
  if(action==='help'&&t.hint)d.help=true
  else if(action==='conf'&&[0,1,2].includes(i))d.conf=i
  else if(action==='card'&&t.cards[i]!==undefined){
   if(t.extra&&d.initial===-1)d.initial=i
   else if(t.answer.length===1)d.picks=[i]
   else if(d.picks.includes(i))d.picks=d.picks.filter(x=>x!==i)
   else if(d.picks.length<t.answer.length)d.picks.push(i)
   else return
  }else return
  if(persist(this,{log,draft:d}))this.setData({attempt:d})
 },
 finishPractice(){
  if(this.data.mode!=='practice')return
  const {log,draft}=this.practice,t=this.data.task
  if(draft.picks.length!==t.answer.length||draft.conf<0)return
  const result=Object.assign({},draft,{ok:score(t,draft.picks),day:this.today()})
  if(persist(this,{draft:null,log:log.concat(result)})){
   this.setData({mode:'checked',attempt:result})
   wx.pageScrollTo({scrollTop:0,duration:0})
  }
 }
}
module.exports={methods,status}
