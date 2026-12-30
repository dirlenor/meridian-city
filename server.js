/* เซิร์ฟเวอร์ของ Dice Heroes: เสิร์ฟไฟล์เกมและห้องออนไลน์ ไม่ใช้ dependency (Node 18 ขึ้นไป)
   node server.js   ตั้งค่าได้ด้วย PORT (8080), HOST (127.0.0.1), DATA (โฟลเดอร์เก็บห้อง ./data)
   ห้องเก็บในหน่วยความจำ เขียนลงดิสก์ทุก 3 วินาทีเมื่อมีการเปลี่ยน รีสตาร์ตแล้วเกมที่ค้างอยู่ยังเล่นต่อได้
   POST /api  {op: get|list|set|update|delete, path, data}   GET /api/live?room=1234 ส่งข้อมูลใหม่ทันทีแบบ SSE */
const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto');
const PORT=+(process.env.PORT??8080),HOST=process.env.HOST||'127.0.0.1',DATA=process.env.DATA||path.join(__dirname,'data'),FILE=path.join(DATA,'rooms.json');
const LIMIT={body:64*1024,rooms:2000,players:8,idle:24*3600e3,rate:40,burst:160,live:60};
/* ---------- ห้อง: code → {doc, players: {id: data}, at เวลาแก้ล่าสุด} ---------- */
let rooms=new Map(),dirty=false;try{rooms=new Map(JSON.parse(fs.readFileSync(FILE,'utf8')))}catch(e){if(e.code!=='ENOENT')console.error('อ่านห้องเดิมไม่ได้ เริ่มใหม่:',e.message)}
function save(){if(!dirty)return;dirty=false;try{fs.mkdirSync(DATA,{recursive:true});fs.writeFileSync(FILE+'.tmp',JSON.stringify([...rooms]));fs.renameSync(FILE+'.tmp',FILE)}catch(e){dirty=true;console.error('บันทึกห้องไม่ได้:',e.message)}}
const live=new Map();/* code → Set ของ response ที่เปิดฟังอยู่ */
const list=r=>Object.entries(r?.players||{}),send=(res,o)=>res.write(`data: ${JSON.stringify(o)}\n\n`);
function tell(code,part){const l=live.get(code);if(!l)return;const r=rooms.get(code),o=part==='players'?{players:list(r)}:{room:r?.doc||null};for(const x of l)send(x,o)}
const bad=(code,msg)=>Object.assign(Error(msg),{status:code}),isObj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
/* รับเฉพาะสถานะเกมที่ใหม่กว่า ใครส่งช้าหรือส่งซ้ำไม่ทับของคนอื่น */
const stale=(o,n)=>{if(o?.stage!=='play'||n.stage!=='play'||typeof n.s!=='string')return false;try{const a=JSON.parse(o.s),b=JSON.parse(n.s);return a.gid===b.gid&&b.seq<=a.seq}catch{return true}};
function api({op,path:p,data}){const m=/^mrooms\/(\d{4})(\/players(?:\/([A-Za-z0-9][\w-]{0,47}))?)?$/.exec(p||'');if(!m)throw bad(400,'path');const[,code,pl,id]=m,r=rooms.get(code);
 if(op==='get')return id?r?.players[id]??null:r?.doc??null;if(op==='list'&&pl&&!id)return list(r);
 if(pl&&!id)throw bad(400,'path');
 if(op==='delete'&&id){if(r&&Object.hasOwn(r.players,id)){delete r.players[id];r.at=Date.now();dirty=true;tell(code,'players')}return null}
 if(op!=='set'&&op!=='update'||!isObj(data))throw bad(400,'op');
 if(id){if(!r)throw bad(404,'ไม่มีห้อง');const o=Object.hasOwn(r.players,id)?r.players[id]:null;if(op==='update'&&!o)throw bad(404,'ไม่มีผู้เล่น');if(!o&&list(r).length>=LIMIT.players)throw bad(409,'ห้องเต็ม');r.players[id]=op==='set'?data:{...o,...data}}
 else{if(!r&&op==='update')throw bad(404,'ไม่มีห้อง');if(!r&&rooms.size>=LIMIT.rooms)throw bad(503,'ห้องเต็มเซิร์ฟเวอร์');if(op==='set'&&stale(r?.doc,data))return null;if(r)r.doc=op==='set'?data:{...r.doc,...data};else rooms.set(code,{doc:data,players:Object.create(null),at:0})}
 rooms.get(code).at=Date.now();dirty=true;tell(code,id?'players':'room');return null}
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
 if(u.pathname==='/api/live'&&q.method==='GET'){const code=u.searchParams.get('room'),h=hits.get(ip);if(!/^\d{4}$/.test(code||''))return json(res,400,{err:'room'});if(h.live>=LIMIT.live)return json(res,429,{err:'เปิดมากเกินไป'});h.live++;
  res.writeHead(200,{...SAFE,'content-type':'text/event-stream; charset=utf-8','cache-control':'no-store','x-accel-buffering':'no'});res.write('retry: 1500\n\n');const r=rooms.get(code);send(res,{room:r?.doc||null,players:list(r)});if(!live.has(code))live.set(code,new Set());const l=live.get(code);l.add(res);
  return res.on('close',()=>{h.live--;l.delete(res);if(!l.size&&live.get(code)===l)live.delete(code)})}
 if(u.pathname==='/api'&&q.method==='POST'){if(!/^application\/json\b/.test(q.headers['content-type']||''))return json(res,415,{err:'json'});const b=[];let n=0,over=false;
  q.on('data',d=>{n+=d.length;if(n>LIMIT.body)over=true;else b.push(d)});return q.on('end',()=>{if(over)return json(res,413,{err:'ใหญ่เกินไป'});try{json(res,200,{v:api(JSON.parse(Buffer.concat(b).toString()))})}catch(e){json(res,e.status||400,{err:e.status?e.message:'ข้อมูลไม่ถูกต้อง'})}})}
 if(q.method!=='GET'&&q.method!=='HEAD')return json(res,405,{err:'method'});serve(q,res,u.pathname)});
setInterval(save,3000).unref();setInterval(()=>{for(const l of live.values())for(const x of l)x.write(': \n\n')},20000).unref();/* กัน proxy ตัดสายที่เงียบ */
setInterval(()=>{const t=Date.now();for(const[c,r]of rooms)if(t-r.at>LIMIT.idle&&!live.has(c)){rooms.delete(c);dirty=true}for(const[k,h]of hits)if(!h.live&&t-h.t>60000)hits.delete(k)},60000).unref();
const stop=()=>{save();process.exit(0)};process.on('SIGTERM',stop);process.on('SIGINT',stop);
server.listen(PORT,HOST,()=>console.log(`Dice Heroes http://${HOST==='0.0.0.0'?'localhost':HOST}:${server.address().port}`));
