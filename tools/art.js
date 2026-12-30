/* เรนเดอร์ภาพฉากเปิดตัวท่าจากโมเดลใน js/models.js ลง art/ : node tools/art.js (ต้องมี playwright)
   U = ไม้ตาย [ท่า, เริ่ม, จบ, มุมกล้อง] 8 เฟรม  K = สกิล [ท่า, เวลา, มุมกล้อง]  RIM = สีแสงขอบ */
const {chromium}=require('playwright'),fs=require('fs'),http=require('http');const R=require('path').join(__dirname,'..');
const s=http.createServer((q,r)=>{const u=q.url.split('?')[0];r.setHeader('content-type',u==='/art'?'text/html':'text/javascript');r.end(fs.readFileSync(u==='/art'?__dirname+'/art.html':R+u))}).listen(0,async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log('PE',e.message));await p.goto(`http://localhost:${s.address().port}/art`,{waitUntil:'load'});

const U={zig:['running',0,.55,{yaw:.45,pit:-.32,roll:-.12}],aegis:['cheer',.35,1.15,{yaw:.25,pit:-.34,roll:.08}],vex:['hit',.25,.95,{yaw:.3,pit:-.3,roll:.1}],nova:['hit',.05,.45,{yaw:.5,pit:-.3,roll:-.1}],lux:['cheer',1.15,1.93,{yaw:.05,pit:-.25,roll:.08}],hex:['waddle',.17,1.0,{yaw:.3,pit:-.34,roll:-.1}]};
const K={zig:['running',.26,{yaw:.3,roll:-.12}],aegis:['sprint',.72,{yaw:.15,roll:.1}],vex:['skip',.94,{yaw:.3,roll:-.1}],nova:['cheer',.36,{yaw:.1,roll:.1,half:.66}],lux:['cheer',.77,{yaw:.2,roll:-.08}],hex:['waddle',.33,{yaw:.3,roll:.1,pit:.12}]};
const RIM={zig:[1,.35,.2],aegis:[1,.8,.25],vex:[.85,.35,1],nova:[.3,.8,1],lux:[.3,1,.75],hex:[.65,1,.25]};
for(const k in U){const r=await p.evaluate(async([k,u,s,rim])=>{const W=420,H=480,o=document.createElement('canvas');o.width=W*4;o.height=H*2;const x=o.getContext('2d');x.imageSmoothingQuality='high';
 for(let i=0;i<8;i++){await shot(k,u[0],u[1]+(u[2]-u[1])*i/7,{...u[3],c:[0,k==='vex'?1.25:k==='lux'?1.12:1.08,0],half:1.32,dist:2.9,W:W*2,H:H*2,rim,line:.014});x.drawImage(cv,i%4*W,(i>>2)*H,W,H)}
 const q=document.createElement('canvas');q.width=q.height=640;const y=q.getContext('2d');y.imageSmoothingQuality='high';await shot(k,s[0],s[1],{pit:-.1,...s[2],c:[0,k==='nova'?1.45:1.4,0],half:s[2].half||.78,dist:2.6,W:1280,H:1280,rim,line:.012});y.drawImage(cv,0,0,640,640);return[o.toDataURL('image/webp',.82),q.toDataURL('image/webp',.84)]},[k,U[k],K[k],RIM[k]]);
 r.forEach((d,i)=>{const B=Buffer.from(d.split(',')[1],'base64');fs.writeFileSync(R+'/art/'+k+(i?'-s':'-u')+'.webp',B);console.log(k,i,B.length)})}
await b.close();s.close()});
