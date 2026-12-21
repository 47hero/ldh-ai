const bank=require('../bank')
const gaps=[1,3,7,14,30,60]
function date(n=0){
 const d=new Date()
 d.setDate(d.getDate()+n)
 return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()
}
Page({
 data:{topics:['408','数学二','英语二','政治'],tabs:['今日','题库','错题','统计'],subjects:['全部','408','数学二','英语二','政治'],tab:0,s:0,mode:'home',reasons:['概念混淆','漏用条件','计算失误','时间不足','猜对了'],letters:['A','B','C']},
 onLoad(){this.db=wx.getStorageSync('steps1')||{items:{},log:[],extra:[]};this.refresh()},
 onShow(){if(this.data.mode==="quiz"&&this.data.pick<0)this.timer=setInterval(()=>this.setData({sec:Math.floor((Date.now()-this.begin)/1000)}),1000);if(this.db&&this.data.mode==='home')this.refresh()},
 onHide(){clearInterval(this.timer)},
 onUnload(){clearInterval(this.timer)},
 refresh(){
 const {items,log,extra}=this.db
 this.all=bank.concat(extra).map(([sub,tag,q,o,a,why],id)=>({id,sub,tag,q,o:o.split('|'),a,why,...items[id]}))
 const list=this.all.filter(x=>!this.data.s||x.sub===this.data.subjects[this.data.s])
 this.due=this.all.filter(x=>x.due<=date()).sort((a,b)=>a.due-b.due)
 this.fresh=this.all.filter(x=>!x.due)
 const today=log.filter(x=>x.day===date())
 this.setData({mode:'home',list:this.data.tab===2?list.filter(x=>x.bad):list,due:this.due.length,fresh:this.fresh.length,today:today.length,total:this.all.length,seen:this.all.length-this.fresh.length,stats:this.data.subjects.slice(1).map(sub=>{
 const ids=this.all.filter(x=>x.sub===sub).map(x=>x.id)
 const l=log.filter(x=>ids.includes(x.id))
 return {sub,n:l.length,rate:l.length?Math.round(100*l.filter(x=>x.ok).length/l.length)+'%':'—',bad:ids.filter(i=>items[i]&&items[i].bad).length}
 })})
 },
 nav(e){this.setData({tab:+e.currentTarget.dataset.i,s:0});this.refresh()},
 filter(e){this.setData({s:+e.currentTarget.dataset.i});this.refresh()},
 start(e){
 const k=e.currentTarget.dataset.k
 this.queue=k==='daily'?this.due.concat(this.fresh.slice(0,5)):k==='list'?this.data.list.slice():[this.all[+k]]
 if(!this.queue.length)return wx.showToast({title:'当前没有待练题',icon:'none'})
 this.size=this.queue.length;this.count=0;this.right=0;this.skipped=0;this.next()
 },
 next(){
 clearInterval(this.timer)
 if(!this.queue.length)return this.setData({mode:'done',count:this.count,right:this.right})
 this.begin=Date.now()
 this.setData({mode:'quiz',card:this.queue[0],left:this.queue.length,size:this.size,sec:0,pick:-1,open:false,reason:-1})
 this.timer=setInterval(()=>this.setData({sec:Math.floor((Date.now()-this.begin)/1000)}),1000)
 },
 skip(){
 if(this.data.open)return
 this.queue.push(this.queue.shift())
 if(++this.skipped>=this.queue.length){clearInterval(this.timer);this.skipped=0;return this.setData({mode:'pause'})}
 this.next()
 },
 choose(e){if(this.data.open&&this.data.pick<0){clearInterval(this.timer);this.setData({pick:+e.currentTarget.dataset.i})}},
 show(){this.setData({open:true})},
 reason(e){this.setData({reason:+e.currentTarget.dataset.i})},
 save(db){
 try{wx.setStorageSync('steps1',db);this.db=db;return true}
 catch(e){wx.showModal({title:'未保存',content:'请检查设备存储空间后重试',showCancel:false});return false}
 },
 grade(e){
 const {card:c,pick,reason,reasons}=this.data
 if(pick<0||this.data.mode!=='quiz')return
 const ok=pick===c.a,pass=ok&&e.currentTarget.dataset.k==='yes'
 if(!pass&&reason<0)return wx.showToast({title:'请先选一个原因',icon:'none'})
 const db=JSON.parse(JSON.stringify(this.db)),old=db.items[c.id]||{}
 const stage=pass?Math.min(5,old.stage===undefined||old.stage<0?0:old.stage+(old.last!==date()?1:0)):-1
 const due=date(pass?gaps[Math.max(0,stage)]:1)
 db.items[c.id]={stage,last:date(),due,bad:!pass||!!(old.bad&&old.last===date()),reason:pass?old.reason||'':reasons[reason]}
 db.log.push({day:date(),id:c.id,ok,pass,sec:this.data.sec})
 if(!this.save(db))return
 this.count++;if(ok)this.right++
 this.skipped=0;this.queue.shift();this.next()
 },
 exit(){clearInterval(this.timer);this.refresh()},
 add(){this.setData({mode:'add',subject:0,key:0})},
 subject(e){this.setData({subject:+e.detail.value})},
 key(e){this.setData({key:+e.detail.value})},
 submit(e){
 const v=e.detail.value,vals=['tag','q','a','b','c','why'].map(k=>v[k].trim())
 if(vals.some(x=>!x||x.includes('|'))||new Set(vals.slice(2,5)).size<3)return wx.showToast({title:'请填全，选项不同，勿用竖线',icon:'none'})
 const row=[this.data.subjects[this.data.subject+1],vals[0],vals[1],vals.slice(2,5).join('|'),this.data.key,vals[5]]
 if(this.save({...this.db,extra:this.db.extra.concat([row])})){this.setData({s:0});this.refresh()}
 },
 copy(){wx.setClipboardData({data:JSON.stringify(this.db)})}
})
