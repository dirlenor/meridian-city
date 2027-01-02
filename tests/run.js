/* ชุดจำลองแบบขนาน รวมผลให้: node tests/run.js [จำนวนเกม] */
const{spawn}=require('child_process'),path=require('path'),os=require('os'),n=+process.argv[2]||2000,w=Math.min(4,os.cpus().length),each=Math.ceil(n/w);
const go=(...a)=>new Promise(r=>{let o='';const c=spawn('node',[path.join(__dirname,'simulate.js'),...a.map(String)]);c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);c.on('close',x=>{if(x){console.log(o);process.exit(1)}r(o)})});
(async()=>{const pct=(a,b)=>(a/b*100).toFixed(1)+'%',tot={H:{},by:{}},med=[];
 for(const o of await Promise.all(Array.from({length:w},(_,i)=>go(each,1+i*each)))){const r=JSON.parse(o.split('RESULT ')[1]);med.push(r.med);for(const k in r)if(k==='H')for(const h in r.H)for(const f in r.H[h])(tot.H[h]??={})[f]=(tot.H[h][f]||0)+r.H[h][f];else if(k==='by')for(const c in r.by)tot.by[c]=(tot.by[c]||0)+r.by[c];else if(k!=='med')tot[k]=(tot[k]||0)+r[k]}
 const g=tot.games;console.log(`${g} games, endless ${tot.endless}, จบก่อนเวลา ${pct(tot.ko,g)}, เวลาเฉลี่ย ${(tot.min/g).toFixed(1)} นาที, ${(tot.turns/g).toFixed(0)} เทิร์น ${(tot.rounds/g).toFixed(1)} รอบ`);
 console.log(`ล้มละลาย ${(tot.bust/g).toFixed(2)}/เกม, ที่ดินมีเจ้าของ ${(tot.own/g).toFixed(1)}, แลนด์มาร์ก ${(tot.lm/g).toFixed(1)}, การ์ดที่ใช้ ${(tot.cards/g).toFixed(1)}, เงินสดท้ายเกมมัธยฐาน ~${Math.round(med.reduce((a,b)=>a+b)/med.length)}, ผู้นำกลางเกมแพ้ ${pct(tot.come,tot.comeN)}`);
 console.log(`จบด้วย: แลนด์มาร์กครบ ${pct(tot.byLm,g)}, ครองทั้งด้าน ${pct(tot.byLine,g)}, หมดเวลา ${pct(tot.byTime,g)} · ซื้อต่อ ${(tot.bo/g).toFixed(1)} · แกล้งสำเร็จ ${(tot.cb/g).toFixed(1)} · คอมโบเต็มต่อเกม ${(tot.c4/g).toFixed(1)} ขาด ${(tot.br/g).toFixed(1)}`);
 console.log(`ตอบโต้ ${(tot.ct/g).toFixed(1)} เหยียบกับดัก ${(tot.sp/g).toFixed(1)} ครั้ง/เกม · การ์ดต่อเกม: ${Object.entries(tot.by).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+(v/g).toFixed(1)).join(', ')}`);
 const exp=Object.values(tot.H).reduce((a,h)=>a+h.w,0)/Object.values(tot.H).reduce((a,h)=>a+h.g,0);console.log(`อัตราชนะ (ค่ากลาง ${(exp*100).toFixed(1)}%)`);
 for(const[k,h]of Object.entries(tot.H).sort((a,b)=>b[1].w/b[1].g-a[1].w/a[1].g))console.log('  '+k.padEnd(6),pct(h.w,h.g),`การ์ดฮีโร่ ${(h.u/h.g).toFixed(1)} ครั้งต่อเกม`);
 const D={};for(const o of await Promise.all(Array.from({length:w},(_,i)=>go(each*2,90001+i*each*2,1))))for(const l of o.trim().split('\n')){const[,a,b,m,x,y]=l.split(' ');const d=D[a+' '+b]??=[0,0,0];d[0]+=+m;d[1]+=+x;d[2]+=+y}
 const beats={zig:'lux',lux:'hex',hex:'nova',nova:'vex',vex:'aegis',aegis:'zig'};console.log('ตัวต่อตัว');for(const a in beats){const b=beats[a],k=[a,b].sort().join(' '),d=D[k];if(d){const x=a<b?d[1]:d[2];console.log(`  ${a} > ${b}: ชนะ ${pct(x,d[0])} จาก ${d[0]} เกม`)}}
 if(tot.endless)process.exit(1)})();
