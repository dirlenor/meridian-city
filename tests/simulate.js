// จำลองเกมบอทล้วนเพื่อเช็กกติกาและสมดุลพลัง: node tests/simulate.js [จำนวนเกม]
const fs=require('fs'),path=require('path'),vm=require('vm'),n=+process.argv[2]||2000;
const read=f=>fs.readFileSync(path.join(__dirname,'../js',f),'utf8');
const ctx={document:{getElementById:()=>null},matchMedia:()=>({matches:true}),localStorage:{getItem:()=>null,setItem(){},removeItem(){}},setTimeout,console,n};
vm.runInNewContext(read('data.js')+read('rules.js')+`
const win={},seen={};let endless=0,bust=0;
for(let g=0;g<n;g++){const k=[...CK];for(let i=k.length-1;i>0;i--){const j=R(i+1);[k[i],k[j]]=[k[j],k[i]]}k.length=2+g%5;
 newGame(k.map((c,i)=>({id:'x'+i,name:CH[c].n,ch:c,bot:true})),g%4?20:0,1500);let m=0;
 while(S.phase!=='over'&&m++<20000){const ph=S.phase;if(botMove()===false)throw Error('stuck at '+ph);if(S.P.some(p=>p.cash<0||!Number.isInteger(p.cash)))throw Error('bad cash')}
 k.forEach(c=>seen[c]=(seen[c]||0)+1);bust+=S.P.filter(p=>p.out).length;if(S.phase==='over'){const c=S.P[S.rank[0]].ch;win[c]=(win[c]||0)+1}else endless++}
console.log(n+' games, endless '+endless+', bankrupt per game '+(bust/n).toFixed(2));
CK.map(c=>[c,(win[c]||0)/seen[c]]).sort((a,b)=>b[1]-a[1]).forEach(([c,w])=>console.log(CH[c].n.padEnd(10),(w*100).toFixed(1)+'%'));`,ctx);
