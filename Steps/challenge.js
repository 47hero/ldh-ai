// 顺序固定，延迟按首题提交的本地自然日计算。
const tasks=[
 {id:'meeting',delay:0,title:'活动现场',q:'活动共 45 分钟，已用 32 分钟。演示要 10 分钟，答疑至少 5 分钟。怎样才能准时结束？',
 cards:['按原计划，时间正好','演示缩到 8 分钟，保留 5 分钟答疑','演示不变，答疑缩到 3 分钟','不知道'],answer:[1],
 why:'还剩 13 分钟，原计划至少要 15 分钟。答疑不能缩短，演示最多用 8 分钟。'},
 {id:'compare',delay:0,kind:'pair',title:'两件事的共同点',q:'水桶容量 10 L，已有 7 L，再倒 5 L 会多出 2 L。下载需要 600 MB，剩余流量 450 MB，还差 150 MB。选出两张表示当前可用量的卡片。',
 cards:['水桶容量 10 L','流量余额 450 MB','下载需要 600 MB','桶中空位 3 L'],answer:[3,1],
 why:'先把总量换成还能用的量。空位 3 L 和余额 450 MB，才是能直接与新增需求比较的数。'},
 {id:'parcel',delay:0,kind:'order',title:'寄出包裹',q:'纸箱限重 12 kg，已有 8 kg，还想加 5 kg。按推理顺序点选三张卡。',
 cards:['比较 4 kg 和 5 kg','把超出的 1 kg 另装','用 12 减 8 得到 4 kg'],answer:[2,0,1],
 hint:'哪个数决定还能装多少？',why:'先算剩余额度，再和需求比较，最后调整。核验一下，8 + 5 − 1 = 12 kg。'},
 {id:'device',delay:2,title:'设备接入',q:'设备最多同时接入 50 个连接，已有 38 个在用，新任务还要 12 个。可以全部接入吗？',
 cards:['不能，还差 1 个','可以，还空 12 个','可以，接入后恰好满额','不知道'],answer:[2],
 hint:'达到上限算超限吗？',why:'50 − 38 = 12，新增 12 个后恰好达到上限。'},
 {id:'travel',delay:7,title:'周末出行',q:'带了 200 元，已花 105 元，还必须留 30 元返程。能买 70 元的门票吗？',
 cards:['不能，还差 5 元','能，还余 25 元可自由使用','不能，还差 35 元','不知道'],answer:[0],
 hint:'哪些钱不能用于买票？',why:'扣除已付和必须保留的钱，只有 65 元可用。买票后只剩 25 元，不够返程。'},
 {id:'parallel',delay:7,kind:'revise',title:'工作安排',q:'两项任务各需 8 分钟。只给 10 分钟，能完成吗？',
 cards:['能','不能','条件不足'],extra:'补充条件：两项任务同时启动，互不占用对方资源。保留或修改判断后再提交。',answer:[0],
 why:'起初不知道能否并行。补充条件后，用较长的耗时 8 分钟判断，10 分钟足够。'}
]
function next(log,day){
 const t=tasks.find(t=>!log.some(x=>x.id===t.id))
 return t&&(!t.delay||day>=log[0].day+t.delay)?t:null
}
function score(t,picks){
 return picks.length===t.answer.length&&t.answer.every((x,i)=>t.kind==='pair'?picks.includes(x):picks[i]===x)
}
function report(log){
 const later=log.filter(x=>x.id==='device'||x.id==='travel')
 const revised=log.find(x=>x.id==='parallel')
 return {n:later.length,hits:later.filter(x=>x.ok&&!x.help).length,help:later.filter(x=>x.help).length,
  revision:revised?(revised.initial===revised.picks[0]?'保留判断':'改变判断')+(revised.ok?' · 最终正确':' · 最终有误'):''}
}
module.exports={tasks,next,score,report}
