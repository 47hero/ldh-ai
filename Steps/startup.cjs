const fs=require('fs'), path=require('path'), assert=require('assert')
function check(root){
 const read=file=>fs.readFileSync(path.join(root,file),'utf8')
 const app=JSON.parse(read('app.json'))
 assert(app.pages.includes('pages/main'))
 for(const page of app.pages){
  for(const ext of ['js','wxml','wxss'])read(page+'.'+ext)
  JSON.parse(read(page+'.json'))
 }
 assert.equal(app.window.navigationBarTitleText,'拾阶知行')
 assert(read('pages/main.wxml').includes('拾阶知行'))
}
const tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'steps-'))
try{
 fs.copyFileSync('app.json',path.join(tmp,'app.json'))
 fs.cpSync('pages',path.join(tmp,'pages'),{recursive:true})
 fs.unlinkSync(path.join(tmp,'pages/main.json'))
 assert.throws(()=>check(tmp),/main\.json/)
}finally{fs.rmSync(tmp,{recursive:true})}
check(__dirname)
