/* โหลด config, data, rules เข้า sandbox เดียว แล้วรันโค้ดทดสอบข้างใน */
const fs=require('fs'),path=require('path'),vm=require('vm');
module.exports=(code,extra={},patch=x=>x)=>{const read=f=>fs.readFileSync(path.join(__dirname,'../js',f),'utf8');
 const ctx={document:{getElementById:()=>null},matchMedia:()=>({matches:true}),localStorage:{getItem:()=>null,setItem(){},removeItem(){}},setTimeout,console,...extra};
 return vm.runInNewContext(patch(read('config.js'))+read('data.js')+read('rules.js')+read('cards.js')+read('bot.js')+'\n{'+code+'\n}',ctx)};
