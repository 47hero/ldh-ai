const practice=require('./practice')
const {cases,available,summary}=require('../thinking')
const key='steps.think.v1'
function day(){
 const d=new Date()
 return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
}
function shuffle(a){
 const b=a.slice()
 for(let i=b.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1)),v=b[i]
  b[i]=b[j];b[j]=v
 }
 return b
}
Page(Object.assign({},practice.methods,{
 today:day,
 data:{mode:'home',tier:0,names:['全部','基础','进阶','挑战'],tips:['到期新题优先，其余由浅入深','找出关键条件，区分事实与推测','排除干扰，串联两步以上的推理','比较多种解释，验证反例与边界'],levels:['猜的','有些把握','很确定']},
 onLoad(){this.db=wx.getStorageSync(key)||{log:[],draft:null};this.home()},
 onShow(){if(this.db&&this.data.mode==='home')this.home()},
 filterTier(e){
  if(this.db.draft)return
  this.setData({tier:Number(e.currentTarget.dataset.i)})
  this.home()
 },
 home(){
  const log=this.db.log,now=day()
  const all=available(log,now)
  const tier=this.data.tier
  const matches=c=>!tier||c.tier===tier
  this.queue=all.filter(matches)
  if(this.db.draft&&!this.queue.some(c=>c.id===this.db.draft.id))this.queue=all
  const breakdown=this.data.names.slice(1).map((name,i)=>{
   const group=cases.filter(c=>c.tier===i+1)
   const done=log.filter(x=>group.some(c=>c.id===x.id))
   return {name,total:group.length,n:done.length,hits:summary(done).hits,ready:all.filter(c=>c.tier===i+1).length}
  })
  this.setData({breakdown,other:all.length-this.queue.length})
  const waits=cases.filter(c=>matches(c)&&c.delay&&!log.some(x=>x.id===c.id)).map(c=>{
   const f=log.find(x=>x.id===c.id.slice(0,-1)+'0')
   return f?f.day+c.delay-now:Infinity
  }).filter(x=>x>0&&isFinite(x))
  this.setData({mode:'home',practiceStatus:practice.status(this,now),ready:this.queue.length,wait:waits.length?Math.min(...waits):0,stats:summary(log),resume:!!this.db.draft,history:log.slice().reverse().map(x=>({...x,title:cases.find(c=>c.id===x.id).title}))})
 },
 save(db){
  try{wx.setStorageSync(key,db)}catch(e){wx.showToast({title:'保存失败，请重试',icon:'none'});return false}
  this.db=db;return true
 },
 start(){
  if(this.data.mode!=='home'||!this.queue.length)return
  const d=this.db.draft,c=d?cases.find(x=>x.id===d.id):this.queue[0]
  const draft=d||{id:c.id,options:shuffle(c.options),reasons:shuffle(c.reasons),pick:'',reason:'',conf:-1}
  if(this.save({log:this.db.log,draft}))this.setData({mode:'play',c,draft})
 },
 choose(e){
  if(this.data.mode!=='play')return
  const {field,i}=e.currentTarget.dataset,d=this.db.draft
  if(!['pick','reason','conf'].includes(field)||field!=='pick'&&!d.pick)return
  if(field==='pick'&&d.pick)return
  const draft={...d,[field]:field==='conf'?Number(i):d[field==='pick'?'options':'reasons'][i]}
  if(this.save({log:this.db.log,draft}))this.setData({draft})
 },
 submit(){
  const d=this.db.draft,c=this.data.c
  if(!d||!d.reason||d.conf<0||this.data.mode!=='play')return
  const result={...d,day:day(),delay:c.delay,ok:d.pick===c.options[0],reason:d.reason===c.reasons[0],selectedReason:d.reason}
  if(this.save({draft:null,log:this.db.log.concat(result)}))this.feedback(result)
 },
 feedback(result){this.setData({mode:'result',result,c:cases.find(c=>c.id===result.id)});wx.pageScrollTo({scrollTop:0,duration:0})},
 review(e){this.feedback(this.db.log.find(x=>x.id===e.currentTarget.dataset.id))},
 library(){wx.navigateTo({url:'/pages/main'})}
}))
