/* เซิร์ฟเวอร์ของ Dice Heroes: เสิร์ฟไฟล์เกมและห้องออนไลน์ ไม่ใช้ dependency (Node 18 ขึ้นไป)
   node server.js   ตั้งค่าได้ด้วย PORT (8080), HOST (127.0.0.1), DATA (โฟลเดอร์เก็บห้อง ./data)
   ห้องเก็บในหน่วยความจำ เขียนลงดิสก์ทุก 3 วินาทีเมื่อมีการเปลี่ยน รีสตาร์ตแล้วเกมที่ค้างอยู่ยังเล่นต่อได้
   เซิร์ฟเวอร์เป็นคนรันกติกาและสุ่มเอง เครื่องผู้เล่นส่งแค่คำสั่ง และเห็นเฉพาะการ์ดในมือตัวเอง
   POST /api  {op, path, data, me, key}   ห้อง: get list set update delete   เกม: start act bot tick   ticket = ขอบัตรเปิดสายสด
   GET /api/live?room=1234&t=บัตร ส่งข้อมูลใหม่ทันทีแบบ SSE */
const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto'),vm=require('vm');
const PORT=+(process.env.PORT??8080),HOST=process.env.HOST||'127.0.0.1',DATA=process.env.DATA||path.join(__dirname,'data'),FILE=path.join(DATA,'rooms.json');
const LIMIT={body:64*1024,rooms:2000,players:8,idle:24*3600e3,rate:40,burst:160,live:60};
/* ---------- กติกา: โค้ดชุดเดียวกับหน้าเว็บ รันในกล่องแยก ตัวสุ่มเป็นของเซิร์ฟเวอร์ เข้าออกเป็น JSON เท่านั้น ---------- */
const GAME=vm.runInNewContext(['config','data','rules','cards','bot'].map(f=>fs.readFileSync(path.join(__dirname,'js',f+'.js'),'utf8')).join('\n')+`
;RNG=rnd;const out=x=>JSON.stringify({s:JSON.stringify(S),ok:x,seq:S.seq,actor:S.phase==='over'?null:S.P[actor()].id,bot:S.phase!=='over'&&S.P[actor()].bot,over:S.phase==='over',react:S.phase==='react',prompt:S.prompt});
({v:CFG.version,lim:JSON.stringify({mins:CFG.time.minuteOptions,cash:CFG.money.startOptions,prompt:CFG.time.promptOptions,max:CFG.players.max,min:CFG.players.min,ch:CK}),
 start(j){const o=JSON.parse(j);newGame(o.l,o.mins,o.cash,o.prompt);S.opt={mins:o.mins,cash:o.cash,prompt:o.prompt};S.seq=1;return out(true)},
 look(s){S=JSON.parse(s);return out(true)},
 run(s,ms,j){S=JSON.parse(s);const c=JSON.parse(j);const late=advance(ms);let ok=true;if(c.a==='bot')botMove();else if(c.a!=='tick')ok=!!act(c.a,c.v);else ok=late;if(ok||late)S.seq++;return out(ok||late)},
 view(s,id){const x=JSON.parse(s),i=x.P.findIndex(p=>p.id===id);x.P.forEach((p,k)=>{if(k!==i)p.hand=p.hand.map(()=>'?')});if(x.react&&x.react.o!==i)x.react.opts=[];if(x.ret)x.ret=null;return JSON.stringify(x)}})`,
 {document:{getElementById:()=>null},matchMedia:()=>({matches:true}),localStorage:{getItem:()=>null,setItem(){},removeItem(){}},setTimeout:()=>0,console,rnd:()=>crypto.randomInt(2**32)/2**32},{filename:'game'}),LIM=JSON.parse(GAME.lim);
/* ---------- ห้อง: code → {doc, players: {id: data}, keys: {id: ลายนิ้วมือของกุญแจ}, at เวลาแก้ล่าสุด, last เวลาที่นับเวลาเกมครั้งล่าสุด} ---------- */
let rooms=new Map(),dirty=false;try{rooms=new Map(JSON.parse(fs.readFileSync(FILE,'utf8')))}catch(e){if(e.code!=='ENOENT')console.error('อ่านห้องเดิมไม่ได้ เริ่มใหม่:',e.message)}
function save(){if(!dirty)return;dirty=false;try{fs.mkdirSync(DATA,{recursive:true});fs.writeFileSync(FILE+'.tmp',JSON.stringify([...rooms]));fs.renameSync(FILE+'.tmp',FILE)}catch(e){dirty=true;console.error('บันทึกห้องไม่ได้:',e.message)}}
const live=new Map();/* code → Set ของ response ที่เปิดฟังอยู่ */
const list=r=>Object.entries(r?.players||{}),send=(res,o)=>res.write(`data: ${JSON.stringify(o)}\n\n`);
/* ห้องในสายตาของ id: มือของคนอื่นถูกปิดไว้ */
const seen=(r,id)=>r?.doc?.stage==='play'?{...r.doc,s:GAME.view(r.doc.s,id)}:r?.doc||null;
function tell(code,part){const l=live.get(code);if(!l)return;const r=rooms.get(code);for(const x of l)send(x,part==='players'?{players:list(r)}:{room:seen(r,x.me)})}
const bad=(code,msg)=>Object.assign(Error(msg),{status:code}),isObj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
/* กุญแจลับของผู้เล่นแต่ละคน เครื่องผู้เล่นสุ่มเอง เซิร์ฟเวอร์เก็บแค่ลายนิ้วมือ ผูกกับชื่อตอนเข้าห้องครั้งแรก */
const ID=/^[A-Za-z0-9][\w-]{0,47}$/,mark=k=>crypto.createHash('sha256').update('dh:'+k).digest('hex'),own=(o,k)=>o&&Object.hasOwn(o,k);
const isMe=(r,me,key)=>own(r.players,me)&&own(r.keys,me)&&r.keys[me]===mark(key),lead=r=>list(r).filter(([,d])=>!d.bot).sort((a,b)=>a[1].at-b[1].at)[0]?.[0];
const text=(x,n)=>typeof x==='string'?x.slice(0,n):'',pick=(l,x,d)=>l.includes(x)?x:d;
const roomOf=(d,o={})=>({stage:'lobby',mins:pick(LIM.mins,d.mins,o.mins??LIM.mins[1]),cash:pick(LIM.cash,d.cash,o.cash??LIM.cash[1]),prompt:pick(LIM.prompt,d.prompt,o.prompt??LIM.prompt[1])});
const tickets=new Map();/* บัตร → {code, me, at} */
/* คำสั่งเล่นที่รับได้ และรูปแบบของค่า */
const INT=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,CID=x=>typeof x==='string'&&/^[a-z]{2,16}$/.test(x),none=x=>x==null;
const ACTS={use:v=>isObj(v)&&CID(v.id)&&['o','t','to'].every(k=>none(v[k])||INT(v[k],0,31)),counter:CID,drop:CID,set:v=>INT(v,0,9),up:v=>INT(v,1,3),tile:v=>INT(v,0,31),pick:v=>INT(v,0,31),shift:v=>INT(v,-9,9)};for(const k of['pass','roll','go','strike','keep','back','yes','abil','no','fee','plus','bail','stay','next','auto','timeout'])ACTS[k]=none;ACTS.sell=v=>none(v)||INT(v,0,31);
const WAIT=x=>x.react?10000:Math.max(20,x.prompt+8)*1000;/* คนที่ต้องตัดสินใจเงียบไปนานเท่านี้ คนอื่นในห้องกดเดินแทนได้ */
function play(code,r,op,d,me){if(r.doc?.stage!=='play')throw bad(409,'เกมยังไม่เริ่ม');const s=JSON.parse(r.doc.s);if(s.v!==GAME.v)throw bad(409,'ห้องนี้เป็นเกมเวอร์ชันเก่า');if(s.seq!==d.seq)throw bad(409,'ช้าไป');const now=Date.now(),x=JSON.parse(GAME.look(r.doc.s));if(x.over)throw bad(409,'เกมจบแล้ว');let c;
 if(op==='tick')c={a:'tick'};
 else if(op==='bot'){if(!x.bot&&now-(r.moved||0)<WAIT(x))throw bad(403,'ยังไม่ถึงเวลาเดินแทน');c={a:'bot'}}
 else{if(x.actor!==me)throw bad(403,'ยังไม่ถึงตาคุณ');if(!own(ACTS,d.a)||!ACTS[d.a](d.v))throw bad(400,'คำสั่งผิด');c={a:d.a,v:d.v??undefined}}
 const y=JSON.parse(GAME.run(r.doc.s,Math.max(0,now-(r.last||now)),JSON.stringify(c)));if(!y.ok)throw bad(409,'ทำไม่ได้ตอนนี้');
 r.doc={stage:'play',seq:y.seq,s:y.s};r.last=now;if(op!=='tick')r.moved=now;return put(code,r,'room')}
function put(code,r,part){r.at=Date.now();dirty=true;tell(code,part);return null}
function api({op,path:p,data,me,key}){const m=/^mrooms\/(\d{4})(\/players(?:\/([A-Za-z0-9][\w-]{0,47}))?)?$/.exec(p||'');if(!m)throw bad(400,'path');const[,code,pl,id]=m,r=rooms.get(code);
 me=typeof me==='string'&&ID.test(me)?me:'';key=typeof key==='string'&&key.length>=16&&key.length<=128?key:'';const mine=!!(r&&me&&key&&isMe(r,me,key));
 if(op==='get')return id?r?.players[id]??null:seen(r,mine?me:null);if(op==='list'&&pl&&!id)return list(r);
 if(op==='ticket'){if(tickets.size>20000)tickets.clear();const t=crypto.randomBytes(18).toString('base64url');tickets.set(t,{code,me:mine?me:null,at:Date.now()});return t}
 if(pl&&!id)throw bad(400,'path');
 if(['act','bot','tick','start'].includes(op)){if(!r)throw bad(404,'ไม่มีห้อง');if(!mine)throw bad(403,'ไม่ได้อยู่ในห้องนี้');
  if(op==='start'){if(r.doc.stage!=='lobby'||lead(r)!==me)throw bad(403,'หัวหน้าห้องเท่านั้นที่เริ่มได้');const used=[],l=list(r).sort((a,b)=>a[1].at-b[1].at).slice(0,LIM.max);if(l.length<LIM.min)throw bad(409,'คนไม่พอ');
   const P=l.map(([i,d])=>{const ch=LIM.ch.includes(d.ch)&&!used.includes(d.ch)?d.ch:LIM.ch.find(k=>!used.includes(k)&&!l.some(y=>y[1].ch===k));used.push(ch);return{id:i,name:d.name||'ผู้เล่น',ch,bot:!!d.bot}}),y=JSON.parse(GAME.start(JSON.stringify({...roomOf(r.doc),l:P})));r.doc={stage:'play',seq:y.seq,s:y.s};r.last=r.moved=Date.now();return put(code,r,'room')}
  if(!isObj(data))throw bad(400,'ข้อมูลผิด');return play(code,r,op,data,me)}
 if(op==='delete'&&id){if(r&&own(r.players,id)){if(!mine||id!==me&&lead(r)!==me)throw bad(403,'ลบคนอื่นไม่ได้');delete r.players[id];if(r.keys)delete r.keys[id];put(code,r,'players')}return null}
 if(op!=='set'&&op!=='update'||!isObj(data))throw bad(400,'op');
 if(id){if(!r)throw bad(404,'ไม่มีห้อง');const o=own(r.players,id)?r.players[id]:null,self=id===me;if(op==='update'&&!o)throw bad(404,'ไม่มีผู้เล่น');if(!o&&list(r).length>=LIMIT.players)throw bad(409,'ห้องเต็ม');
  /* แก้ได้เฉพาะของตัวเอง หัวหน้าห้องเพิ่มและแก้บอทได้ */
  if(self){if(!key||o&&own(r.keys,id)&&!mine)throw bad(403,'ชื่อนี้เป็นของคนอื่น')}else if(!mine||lead(r)!==me||o&&!o.bot||data.bot!==true&&!o)throw bad(403,'แก้ของคนอื่นไม่ได้');
  const d={...o,...data};r.players[id]={name:text(d.name,14)||'ผู้เล่น',ch:text(d.ch,10),at:o?.at||Date.now()+(list(r).length/1000),bot:!self};if(self)(r.keys??={})[id]=mark(key);return put(code,r,'players')}
 /* ห้อง: สร้างใหม่ได้เมื่อยังไม่มี นอกนั้นหัวหน้าห้องตั้งค่า และคนในห้องพากลับห้องรอได้เมื่อเกมจบ สถานะเกมส่งเข้ามาเองไม่ได้ */
 if(data.stage!=null&&data.stage!=='lobby')throw bad(403,'ส่งสถานะเกมเองไม่ได้');
 if(!r){if(op==='update')throw bad(404,'ไม่มีห้อง');if(rooms.size>=LIMIT.rooms)throw bad(503,'ห้องเต็มเซิร์ฟเวอร์');const n={doc:roomOf(data),players:Object.create(null),keys:{},at:0};rooms.set(code,n);return put(code,n,'room')}
 if(!mine)throw bad(403,'ไม่ได้อยู่ในห้องนี้');if(r.doc.stage==='play'){if(op!=='set'||JSON.parse(r.doc.s).phase!=='over')throw bad(409,'เกมยังไม่จบ')}else if(lead(r)!==me)throw bad(403,'หัวหน้าห้องเท่านั้นที่ตั้งค่าได้');
 r.doc=roomOf(data,r.doc);return put(code,r,'room')}
/* ---------- จำกัดความถี่ต่อ IP (หลัง proxy ในเครื่องเดียวกัน ใช้ IP ที่ proxy ต่อท้ายให้) ---------- */
const hits=new Map(),ipOf=q=>{const a=q.socket.remoteAddress||'';return/^(::1|(::ffff:)?127\.)/.test(a)&&q.headers['x-forwarded-for']?.split(',').pop().trim()||a};
const allow=ip=>{const t=Date.now(),h=hits.get(ip)||{n:LIMIT.burst,t,live:0};h.n=Math.min(LIMIT.burst,h.n+(t-h.t)/1000*LIMIT.rate);h.t=t;hits.set(ip,h);return h.n>=1&&(h.n--,true)};
/* ---------- ไฟล์เกม: ส่งเฉพาะไฟล์ในรายการนี้ ---------- */
const TYPE={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.mp3':'audio/mpeg'},files=new Map();
function file(u){if(!/^\/(index\.html|(css|js|art|music)\/[\w-]+(\.[\w-]+)+)$/.test(u)||!TYPE[path.extname(u)])return null;const f=path.join(__dirname,u);let st;try{st=fs.statSync(f)}catch{return null}
 let c=files.get(u);if(c?.m!==st.mtimeMs||c.size!==st.size){const d=fs.readFileSync(f),z=/\.(html|js|css|svg)$/.test(u);c={m:st.mtimeMs,size:st.size,d,z:z?zlib.gzipSync(d):null,tag:`"${crypto.createHash('sha1').update(d).digest('hex').slice(0,20)}"`};files.set(u,c)}return c}
const SAFE={'x-content-type-options':'nosniff','referrer-policy':'no-referrer','x-frame-options':'DENY','content-security-policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' data: blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"};
function serve(q,res,u){const c=file(u==='/'?'/index.html':u);if(!c){res.writeHead(404,SAFE);return res.end('404')}
 const h={...SAFE,'content-type':TYPE[path.extname(u==='/'?'.html':u)]||TYPE['.html'],'cache-control':'no-cache',etag:c.tag,vary:'accept-encoding'},end=(s,b)=>{res.writeHead(s,{...h,'content-length':b.length});res.end(q.method==='HEAD'?undefined:b)};
 if(q.headers['if-none-match']?.includes(c.tag)){res.writeHead(304,h);return res.end()}
 if(c.z&&/\bgzip\b/.test(q.headers['accept-encoding']||'')){h['content-encoding']='gzip';return end(200,c.z)}
 /* iPhone ขอเพลงเป็นช่วง */h['accept-ranges']='bytes';const r=/^bytes=(\d*)-(\d*)$/.exec(q.headers.range||'');if(r&&(r[1]||r[2])){const n=c.d.length,a=r[1]?+r[1]:Math.max(0,n-r[2]),b=r[1]&&r[2]?Math.min(+r[2],n-1):n-1;if(a>b){h['content-range']=`bytes */${n}`;return end(416,Buffer.alloc(0))}h['content-range']=`bytes ${a}-${b}/${n}`;return end(206,c.d.subarray(a,b+1))}
 end(200,c.d)}
/* ---------- เส้นทาง ---------- */
const json=(res,s,o)=>{res.writeHead(s,{...SAFE,'content-type':'application/json; charset=utf-8','cache-control':'no-store'});res.end(JSON.stringify(o))};
const server=http.createServer((q,res)=>{let u;try{u=new URL(q.url,'http://x')}catch{return json(res,400,{err:'url'})}const ip=ipOf(q);
 if(u.pathname==='/api/health')return json(res,200,{ok:true,rooms:rooms.size});
 if(u.pathname.startsWith('/api')&&!allow(ip))return json(res,429,{err:'ถี่เกินไป'});
 if(u.pathname==='/api/live'&&q.method==='GET'){const code=u.searchParams.get('room'),h=hits.get(ip);if(!/^\d{4}$/.test(code||''))return json(res,400,{err:'room'});const t=u.searchParams.get('t'),tk=t&&tickets.get(t);if(t&&tk?.code!==code)return json(res,401,{err:'บัตรหมดอายุ'});if(tk)tk.at=Date.now();if(h.live>=LIMIT.live)return json(res,429,{err:'เปิดมากเกินไป'});h.live++;
  res.writeHead(200,{...SAFE,'content-type':'text/event-stream; charset=utf-8','cache-control':'no-store','x-accel-buffering':'no'});res.write('retry: 1500\n\n');const r=rooms.get(code);res.me=tk?.me||null;send(res,{room:seen(r,res.me),players:list(r)});if(!live.has(code)){live.set(code,new Set());/* ไม่มีใครอยู่ เวลาเกมไม่เดิน */if(r)r.last=r.moved=Date.now()}const l=live.get(code);l.add(res);
  return res.on('close',()=>{h.live--;l.delete(res);if(!l.size&&live.get(code)===l)live.delete(code)})}
 if(u.pathname==='/api'&&q.method==='POST'){if(!/^application\/json\b/.test(q.headers['content-type']||''))return json(res,415,{err:'json'});const b=[];let n=0,over=false;
  q.on('data',d=>{n+=d.length;if(n>LIMIT.body)over=true;else b.push(d)});return q.on('end',()=>{if(over)return json(res,413,{err:'ใหญ่เกินไป'});try{json(res,200,{v:api(JSON.parse(Buffer.concat(b).toString()))})}catch(e){json(res,e.status||400,{err:e.status?e.message:'ข้อมูลไม่ถูกต้อง'})}})}
 if(q.method!=='GET'&&q.method!=='HEAD')return json(res,405,{err:'method'});serve(q,res,u.pathname)});
setInterval(save,3000).unref();setInterval(()=>{for(const l of live.values())for(const x of l)x.write(': \n\n')},20000).unref();/* กัน proxy ตัดสายที่เงียบ */
setInterval(()=>{const t=Date.now();for(const[c,r]of rooms)if(t-r.at>LIMIT.idle&&!live.has(c)){rooms.delete(c);dirty=true}for(const[k,h]of hits)if(!h.live&&t-h.t>60000)hits.delete(k);for(const[k,x]of tickets)if(t-x.at>6*3600e3)tickets.delete(k)},60000).unref();
const stop=()=>{save();process.exit(0)};process.on('SIGTERM',stop);process.on('SIGINT',stop);
server.listen(PORT,HOST,()=>console.log(`Dice Heroes http://${HOST==='0.0.0.0'?'localhost':HOST}:${server.address().port}`));
