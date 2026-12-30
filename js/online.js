/* ---------- โหมดเล่น / ออนไลน์ ---------- */
const SAVE='mc-save2';
let mode='local',me=mem.get('fair-me')||('p'+Date.now().toString(36)+R(1e6).toString(36)),db=null,room=null,unsub=[],rdoc=null,rp=[],pend=null,writing=false,netErr='';
mem.set('fair-me',me);
const canAct=()=>S&&S.phase!=='over'&&!cur().bot&&(mode==='local'||cur().id===me);
const lead=()=>rp.filter(x=>!x.bot).sort((a,b)=>a.at-b.at)[0]?.id===me;
const runsBots=()=>mode==='local'||S.P.find(p=>!p.bot&&!p.out||!p.bot)?.id===me;
/* เวลาเกมเดินบนเครื่องของคนที่ถึงตา lapse() เติมเวลาที่ผ่านไปลงใน S ก่อนทุกการกระทำ */
let clk=0;const now=()=>performance.now(),lap=()=>S&&S.phase!=='over'?now()-clk:0,lapse=()=>{const x=advance(lap());clk=now();return x};
const mayWrite=()=>canAct()||S?.phase!=='over'&&cur().bot&&runsBots();
document.addEventListener('visibilitychange',()=>{if(!S||mode!=='local')return;if(document.hidden)S.t+=Math.round(lap());clk=now()});/* เล่นเครื่องเดียว พับจอแล้วเวลาหยุด */
function play(a,v){V.free();if(busy||!canAct())return;const x=lapse();if(act(a,v)||x)commit()}
function bot(){lapse();botMove();commit()}
function commit(){S.seq++;if(mode==='local')mem.set(SAVE,S.phase==='over'?null:S);else push();sync()}
async function push(){pend={stage:'play',seq:S.seq,s:JSON.stringify(S)};if(writing)return;writing=true;
 while(pend){const d=pend;pend=null;let ok=false;for(let k=0;k<3&&!ok;k++)try{await db.doc('mrooms/'+room).set(d);ok=true}catch(e){if(k===2)netErr=why(e);else await wait(500+R(500))}if(ok)netErr=''}
 writing=false;if(netErr)paint()}
const why=e=>e?.code==='invalid_argument'?'บัญชีนี้ยังไม่มีสิทธิ์เล่นออนไลน์ ให้เจ้าของเกมเชิญคุณเป็น Editor หรือ Contributor จากปุ่ม Share':'เชื่อมต่อไม่สำเร็จ เช็กอินเทอร์เน็ตแล้วลองใหม่';
async function getDb(){if(db)return db;db=await Promise.race([Promise.resolve(window.claude?.use?.('db')).catch(()=>null),wait(15000).then(()=>null)])||null;if(!db)throw{code:'none',msg:1};return db}
function leave(){unsub.forEach(u=>u());unsub=[];room=null;rdoc=null;rp=[];mem.set('mc-room',null)}
function join(code){room=code;mode='online';mem.set('mc-room',code);unsub.forEach(u=>u());
 unsub=[db.doc('mrooms/'+code).onSnapshot(x=>{if(!x.exists)return;rdoc=x.data();
   if(rdoc.stage==='play'){const n=JSON.parse(rdoc.s);if(n.v!==CFG.version){leave();return online('ห้องนี้เป็นเกมเวอร์ชันเก่า สร้างห้องใหม่ได้เลย')}if(!S||S.gid!==n.gid||n.seq>S.seq){const fresh=!S||S.gid!==n.gid;S=n;clk=now();if(fresh)openGame();else sync()}else if($('game').hidden)openGame()}
   else{S=null;lobby()}},e=>{netErr=why(e);S?paint():online(netErr)}),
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
  S=null;join(code)}catch(e){online(e.msg?'โหมดออนไลน์ใช้ได้เมื่อเปิดเกมใน claude.ai และล็อกอินแล้ว':why(e),code)}}
