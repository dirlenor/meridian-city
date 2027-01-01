/* ---------- โหมดเล่น / ออนไลน์ ---------- */
const SAVE='mc-save3';
let mode='local',me=mem.get('fair-me')||('p'+Date.now().toString(36)+R(1e6).toString(36)),db=null,room=null,unsub=[],rdoc=null,rp=[],pend=null,writing=false,netErr='';
mem.set('fair-me',me);
/* คนที่ต้องตัดสินใจตอนนี้ (ปกติคือคนที่ถึงตา ช่วงตอบโต้คือคนที่โดน) อยู่หน้าจอนี้ไหม */
const canAct=()=>S&&S.phase!=='over'&&!S.P[actor()].bot&&(mode==='local'||S.P[actor()].id===me);
const lead=()=>rp.filter(x=>!x.bot).sort((a,b)=>a.at-b.at)[0]?.id===me;
const runsBots=()=>mode==='local'||S.P.find(p=>!p.bot&&!p.out||!p.bot)?.id===me;
/* เวลาเกมเดินบนเครื่องของคนที่ถึงตา lapse() เติมเวลาที่ผ่านไปลงใน S ก่อนทุกการกระทำ */
let clk=0;const now=()=>performance.now(),lap=()=>S&&S.phase!=='over'?now()-clk:0,lapse=()=>{const x=advance(lap());clk=now();return x};
const mayWrite=()=>canAct()||S?.phase!=='over'&&S.P[actor()].bot&&runsBots();
document.addEventListener('visibilitychange',()=>{if(!S||mode!=='local')return;if(document.hidden)S.t+=Math.round(lap());clk=now()});/* เล่นเครื่องเดียว พับจอแล้วเวลาหยุด */
function play(a,v){V.free();if(busy||!canAct())return;if(db?.own&&mode==='online')return void tellSrv('act',{a,v});const x=lapse();if(act(a,v)||x)commit()}
function bot(){if(db?.own&&mode==='online')return void tellSrv('bot');lapse();botMove();commit()}
/* เล่นผ่าน server.js: ส่งแค่คำสั่ง เซิร์ฟเวอร์สุ่มและตรวจกติกา แล้วส่งสถานะใหม่กลับมาทางสายสด ส่งทีละคำสั่ง กดซ้ำไม่มีผล */
let asking=false;async function tellSrv(op,x={}){if(asking||!S)return;asking=true;const q=S.seq,g=S.gid;try{await db.cmd(op,'mrooms/'+room,{...x,seq:q});netErr=''}catch(e){if(!e.status){netErr=why(e);paint()}}
 /* รอของใหม่มาถึงก่อนรับคำสั่งถัดไป ไม่มาใน 2.5 วินาทีให้ไปถามเอง */for(let i=0;i<25&&S?.gid===g&&S.seq===q&&room;i++)await wait(100);asking=false;
 if(S?.gid===g&&S.seq===q&&room){try{const r=await db.doc('mrooms/'+room).get();if(r.exists)take(r.data())}catch{}if(S?.gid===g&&S.seq===q&&!busy&&!$('game').hidden)setTimeout(()=>S?.seq===q&&!busy&&sync(),1500)}}
function commit(){S.seq++;if(mode==='local')mem.set(SAVE,S.phase==='over'?null:S);else push();sync()}
async function push(){pend={stage:'play',seq:S.seq,s:JSON.stringify(S)};if(writing)return;writing=true;
 while(pend){const d=pend;pend=null;let ok=false;for(let k=0;k<3&&!ok;k++)try{await db.doc('mrooms/'+room).set(d);ok=true}catch(e){if(k===2)netErr=why(e);else await wait(500+R(500))}if(ok)netErr=''}
 writing=false;if(netErr)paint()}
const why=e=>e?.code==='invalid_argument'?'บัญชีนี้ยังไม่มีสิทธิ์เล่นออนไลน์ ให้เจ้าของเกมเชิญคุณเป็น Editor หรือ Contributor จากปุ่ม Share':'เชื่อมต่อไม่สำเร็จ เช็กอินเทอร์เน็ตแล้วลองใหม่';
/* กุญแจลับของเครื่องนี้ ไม่แสดงและไม่ส่งให้ผู้เล่นคนอื่น */
const KEY=mem.get('mc-key')||Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('');mem.set('mc-key',KEY);
/* db ของเซิร์ฟเวอร์เราเอง (server.js) หน้าตาเดียวกับ db ของ claude.ai: ส่งด้วย POST /api รับของใหม่ผ่าน /api/live สายหลุดแล้วต่อเอง */
function ownDb(){const D=(id,d)=>({id,exists:d!=null,data:()=>d}),ask=async(op,path,data)=>{const r=await fetch('api',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({op,path,data,me,key:KEY}),signal:AbortSignal.timeout?.(8000)}),j=await r.json();if(!r.ok)throw Object.assign(Error(j.err),{status:r.status});return j.v};
 const rooms={},docs=l=>({docs:l.map(([i,d])=>D(i,d))});
 function listen(code,kind,f){const o=rooms[code]??={subs:new Set(),last:{},es:null,t:0},s={kind,f};
  const open=async()=>{clearTimeout(o.t);o.es?.close();const n=o.n=(o.n||0)+1;let t;/* บัตรบอกเซิร์ฟเวอร์ว่าเราเป็นใคร จะได้ส่งการ์ดในมือเรามาให้ */try{t=await ask('ticket','mrooms/'+code)}catch{if(o.n===n&&o.subs.size)o.t=setTimeout(open,2000);return}if(o.n!==n||!o.subs.size)return;const es=o.es=new EventSource(`api/live?room=${code}&t=${encodeURIComponent(t)}`);es.onmessage=e=>{const m=JSON.parse(e.data);Object.assign(o.last,m);if(netErr){netErr='';if(S&&!busy)paint()}for(const x of[...o.subs])if(x.kind in m)x.f(m[x.kind])};
   es.onerror=()=>{netErr='เน็ตหลุด กำลังต่อใหม่…';if(S&&!busy&&!$('game').hidden)paint();if(es.readyState===2){clearTimeout(o.t);o.t=setTimeout(open,2000)}}};
  o.open=open;o.subs.add(s);if(!o.n)open();else if(kind in o.last)setTimeout(()=>o.subs.has(s)&&f(o.last[kind]));
  return()=>{o.subs.delete(s);if(!o.subs.size){clearTimeout(o.t);o.es?.close();delete rooms[code]}}}
 /* พับจอมือถือแล้วกลับมา สายมักตายเงียบ ๆ เปิดใหม่ทันทีจะได้สถานะล่าสุด */
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)for(const k in rooms)rooms[k].open()});addEventListener('online',()=>{for(const k in rooms)rooms[k].open()});
 return{own:true,cmd:(op,p,d)=>ask(op,p,d),doc:p=>({get:async()=>D(p.split('/').pop(),await ask('get',p)),set:d=>ask('set',p,d),update:d=>ask('update',p,d),delete:()=>ask('delete',p),onSnapshot:f=>listen(p.split('/')[1],'room',v=>f(D(p.split('/')[1],v)))}),
  collection:p=>({get:async()=>docs(await ask('list',p)),onSnapshot:f=>listen(p.split('/')[1],'players',v=>f(docs(v)))})}}
const ownServer=()=>fetch('api/health',{signal:AbortSignal.timeout?.(8000)}).then(r=>r.ok?r.json():null).then(j=>j?.ok?ownDb():null).catch(()=>null);
async function getDb(){if(db)return db;db=await(window.claude?.use?Promise.race([Promise.resolve(window.claude.use('db')).catch(()=>null),wait(15000).then(()=>null)]):ownServer())||null;if(!db)throw{code:'none',msg:1};return db}
function leave(){unsub.forEach(u=>u());unsub=[];room=null;rdoc=null;rp=[];mem.set('mc-room',null)}
function take(d){rdoc=d;
   if(rdoc.stage==='play'){const n=JSON.parse(rdoc.s);if(n.v!==CFG.version){leave();return online('ห้องนี้เป็นเกมเวอร์ชันเก่า สร้างห้องใหม่ได้เลย')}if(!S||S.gid!==n.gid||n.seq>S.seq){const fresh=!S||S.gid!==n.gid;S=n;clk=now();if(fresh)openGame();else sync()}else{if($('game').hidden)openGame();/* เน็ตหลุดตอนเดินไปแล้ว ส่งตาที่ค้างให้เซิร์ฟเวอร์ */if(!db.own&&n.gid===S.gid&&n.seq<S.seq&&!writing&&!pend)push()}}
   else{S=null;lobby()}}
function join(code){room=code;mode='online';mem.set('mc-room',code);unsub.forEach(u=>u());
 unsub=[db.doc('mrooms/'+code).onSnapshot(x=>{if(x.exists)take(x.data())},e=>{netErr=why(e);S?paint():online(netErr)}),
  db.collection('mrooms/'+code+'/players').onSnapshot(x=>{rp=x.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.at-b.at);if(rdoc?.stage==='lobby')lobby()},()=>{})]}
const freeCh=l=>CK.filter(k=>!l.some(x=>x.ch===k));
async function enter(code,create){const name=($('nm').value.trim()||'ผู้เล่น').slice(0,14);mem.set('fair-name',name);
 if(!create&&!/^\d{4}$/.test(code))return online('ใส่รหัสห้อง 4 หลัก',code);
 $('menu').querySelectorAll('button').forEach(b=>b.disabled=true);$('st').textContent='กำลังเชื่อมต่อ…';
 try{await getDb();
  if(create){do code=String(1000+R(9000));while((await db.doc('mrooms/'+code).get()).exists);await db.doc('mrooms/'+code).set({stage:'lobby',...DEF,at:Date.now()})}
  const r=await db.doc('mrooms/'+code).get();if(!r.exists)return online('ไม่พบห้อง '+code,code);
  if(r.data().stage==='lobby'){const l=(await db.collection('mrooms/'+code+'/players').get()).docs.map(d=>({id:d.id,...d.data()})),old=l.find(x=>x.id===me);
   if(!old&&l.length>=CFG.players.max)return online('ห้องเต็มแล้ว',code);
   await db.doc(`mrooms/${code}/players/${me}`).set({name,ch:old?.ch||freeCh(l)[R(freeCh(l).length)],at:old?.at||Date.now(),bot:false})}
  S=null;join(code)}catch(e){online(e.msg?'ต่อเซิร์ฟเวอร์ออนไลน์ไม่ได้ ลองใหม่อีกครั้ง':why(e),code)}}
