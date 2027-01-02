/* ---------- เล่าเรื่องทีละอย่าง (TELL) ----------
   ทุกอย่างที่เกิดใน rules.js อยู่ใน S.fxs ไฟล์นี้แปลงแต่ละอันเป็นฉากสั้น: กล้องไปที่คนกับตึกที่เกี่ยว → การ์ดบอกว่าใครทำอะไรใส่ใคร → พลังพุ่งไปโดน → เงินกับตึกเปลี่ยนตอนนั้น
   กระดานและเงินบนจอยังเป็นค่าเดิมจนกว่าจะเล่าถึง (V.reown, seen.cash) แตะการ์ดเพื่อข้าม เวลาอยู่ใน CFG.show */
const TELL=(()=>{
const nm=i=>esc(S.P[i].name),tn=t=>`<b>${T[t].n}</b>`,RED='#ff3148',GOLD='#ffb52e',pcOf=v=>Math.round(v*100)+'%',hc=i=>CH[S.P[i].ch].c;
/* ฉากของแต่ละเหตุการณ์: h หัวเรื่อง, s อธิบาย, o คนที่โดน, t ช่อง, m [[คน, เงิน]], l ป้ายตอนโดน, hit = โดนคนอื่นเล่นงาน (มีพลังพุ่งไปหา), c สี, z เสียง, a ผู้กระทำ, v ท่าทาง */
const SC={
 buy:x=>({h:'ซื้อที่ดิน',s:`${tn(x.t)} เป็นของ ${nm(x.p)} แล้ว ใครมาหยุดต้องจ่าย ${f(rentOf(x.t))}`,t:x.t,m:[[x.p,-x.v]],l:'ซื้อแล้ว!',z:'buy',own:1,q:1}),
 up:x=>({h:x.l===TOP?'แลนด์มาร์ก!':x.n>1?`อัปเกรดทีเดียว ${x.n} ขั้น!`:'อัปเกรดตึก',s:`${tn(x.t)} เป็น ${LV[x.l]} ค่าเช่าใหม่ ${f(rentOf(x.t))}`,t:x.t,m:[...x.v?[[x.p,-x.v]]:[]],l:LV[x.l],z:x.l===TOP&&!calm?'max':'build',own:1}),
 take:x=>({h:x.b?'ซื้อต่อจากคู่แข่ง!':'ยึดตึก!',s:`${nm(x.p)} ${x.b?'ซื้อ':'บังคับซื้อ'} ${tn(x.t)} จาก ${nm(x.o)}`,t:x.t,o:x.o,m:[[x.p,-x.v],[x.o,x.v]],l:'เปลี่ยนเจ้าของ!',z:'take',own:1,hit:1,v:'hit'}),
 sell:x=>({h:'ขายตึกใช้หนี้',s:`${nm(x.p)} ขาย ${x.ts.map(tn).join(', ')} คืนครึ่งราคา`,ts:x.ts,m:[[x.p,x.v]],l:'ขายแล้ว',z:'sell',own:1}),
 rent:x=>({h:'จ่ายค่าเช่า',s:`${nm(x.p)} หยุดที่ ${tn(x.t)} ของ ${nm(x.o)}`,t:x.t,o:x.o,m:[[x.p,-x.v],[x.o,x.v]],c:RED,l:'ค่าเช่า '+f(x.v),z:'pay'}),
 bust:x=>({h:'ล้มละลาย!',s:`${nm(x.p)} เงินไม่พอจ่าย ออกจากเกม ตึกทั้งหมดกลับเป็นที่ว่าง`,c:RED,l:'ล้มละลาย!',z:'bust'}),
 lost:x=>({h:'หลุดมิติ!',s:x.m?esc(x.m):`${nm(x.p)} ตาหน้าต้องรอ 1 เทิร์น หรือจ่าย ${f(CFG.money.bail)}`,c:'#7a3fe0',l:'หลุดมิติ!',z:'lost',to:x.m?[[x.p,LOST]]:null,fx:'hole'}),
 draw:x=>({h:x.n>1?`ได้การ์ด ${x.n} ใบ`:'ได้การ์ดใหม่',s:`${nm(x.p)} ถือการ์ด ${S.P[x.p].hand.length} ใบ คนอื่นไม่รู้ว่าเป็นใบไหน`,c:'#5b6cff',l:'🎁 +'+x.n,z:'card',q:1}),
 /* การ์ด: rev = ฉากเปิดการ์ดพร้อมตัวเลขวิ่ง ตามด้วยผล (เหตุการณ์ถัดไปในคิว) */
 use:x=>{const c=spec(x.n),tr=EFF[c.effectType].trap,P=S.P[x.p];return{cut:c.hero?[P.ch,x.o!=null?S.P[x.o].name:'']:null,rev:c.hero&&x.v==null?null:{id:x.n,a:x.p,o:x.o,t:x.t,v:x.v,x,text:tr?'วางกับดักแล้ว':c.effectType==='swap'?S.P[x.o].name:c.effectType==='destiny'?`ทอย ${c.sets} ชุด`:c.effectType==='hope'?`${f(x.v)} + พลัง ${x.e}`:undefined,
  roll:c.effectType==='swap'&&rivals().length>1?S.P.filter((q,i)=>i!==x.p&&!q.out).map(q=>q.name):c.effectType==='hope'?[.1,.4,.7,1].map(u=>f(c.randomRange.min+(c.randomRange.max-c.randomRange.min)*u)):undefined},pop:tr?{t:x.t,k:'trap',l:c.nameTh}:null}},
 shove:x=>({h:x.n==='ice'?'ลื่นพรืด!':x.n==='hole'?'ถูกหลุมดำดูด!':'โดนย้อนศร!',s:`${nm(x.o)} ${x.dir<0?'ถอยหลัง':'ไปข้างหน้า'} ${x.l.length} ช่อง ไปหยุดที่ ${tn(x.l.at(-1))}`,a:x.n==='ice'?x.o:x.p,o:x.o,c:catOf(spec(x.n)).c,l:x.dir<0?'⏪':'⏩',z:'swap',hit:x.n!=='ice'&&x.o!==x.p,go:[x.o,x.l],fx:{reverse:'arrows',hole:'hole',ice:'ice'}[x.n]}),
 swap:x=>({h:'สลับที่กัน!',s:`${nm(x.p)} กับ ${nm(x.o)} สลับที่ยืนกัน`,o:x.o,c:'#38bdf8',l:'สลับที่!',z:'swap',hit:1,to:[[x.p,S.P[x.p].pos],[x.o,S.P[x.o].pos]],fx:'portal'}),
 legs:x=>({h:'ขาสั่น!',s:`${nm(x.o)} ทอยครั้งหน้าแต้มลด ${x.v}`,o:x.o,c:'#38bdf8',l:`−${x.v} แต้ม`,z:'zap',hit:1,fx:'zap'}),
 shaky:x=>({h:'ขายังสั่นอยู่',s:`แต้มเดินของ ${nm(x.p)} ลด ${x.v}`,c:'#38bdf8',l:`−${x.v} แต้ม`,z:'zap',q:1}),
 thief:x=>({h:'โดนขโมย!',s:`${nm(x.p)} ขโมยเงินของ ${nm(x.o)}`,o:x.o,m:[[x.o,-x.v],[x.p,x.v]],c:RED,l:'โดนขโมย!',z:'take',hit:1,fx:'coins'}),
 crash:x=>({h:'ตึกถล่ม!',s:`${tn(x.t)} ของ ${nm(x.o)} ลด ${x.v} ขั้น เหลือ ${LV[x.l]}`,t:x.t,o:x.o,c:'#ff5a2b',l:`−${x.v} ขั้น!`,z:'boom',hit:1,own:1,fx:'boom'}),
 off:x=>({h:'ตึกถูกปิด!',s:`${tn(x.t)} ของ ${nm(x.o)} เก็บค่าเช่าไม่ได้ ${x.m} รอบ`,t:x.t,o:x.o,c:RED,l:'ปิด!',z:'zap',hit:1,fx:'closed'}),
 drain:x=>({h:'ดูดพลัง!',s:`พลัง ${x.v} ของ ${nm(x.o)} ไปอยู่กับ ${nm(x.p)}`,o:x.o,c:RED,l:`−${x.v} พลัง`,z:'zap',hit:1,fx:'zap'}),
 recover:x=>({h:'กู้คืนระบบ!',s:`${nm(x.p)} ล้าง${x.l.join(' ')}แล้ว`,c:'#22c55e',l:'หายแล้ว!',z:'abil',v:'cheer',fx:'heal'}),
 time:x=>({h:'หยุดเวลา!',s:`จบเทิร์นนี้ ${nm(x.p)} ได้เล่นต่ออีก ${x.v} เทิร์น`,c:GOLD,l:`+${x.v} เทิร์น`,z:'event',v:'cheer',fx:'clock'}),
 hope:x=>({h:'พลังแห่งความหวัง!',s:`${nm(x.p)} ได้เงิน${x.e?`และพลัง ${x.e}`:' (พลังเต็มอยู่แล้ว)'}`,m:[[x.p,x.v]],c:GOLD,l:'ยังไม่แพ้!',z:'win',v:'cheer',fx:'gold'}),
 /* กับดัก */
 spring:x=>{const c=CARD[x.n],own=`กับดักของ ${nm(x.o)}`;return{rev:{id:x.n,a:x.o,o:x.p,v:x.r||undefined,title:'กับดักทำงาน!',text:x.to!=null?T[x.to].n:x.n==='portal'?'':undefined,roll:x.to!=null?shuffleNames(x.to):undefined},...{
  bomb:{h:'💥 ตู้ม!',s:`${nm(x.p)} เหยียบ${own} เงินเข้ากองกลาง`,m:[[x.p,-x.v]],l:'💥 ตู้ม!',z:'boom',fx:'boom',v:'hit'},
  ice:{h:'พื้นน้ำแข็ง!',s:`${nm(x.p)} เหยียบ${own}`,l:'ลื่น!',z:'zap',fx:'ice',q:1},
  portal:{h:'ประตูมิติปลอม!',s:`${nm(x.p)} ถูกส่งไป ${x.to!=null?tn(x.to):''}`,l:'วูบ!',z:'swap',fx:'portal',to:x.to!=null?[[x.p,x.to]]:[]},
  net:{h:'ติดตาข่าย!',s:`${nm(x.p)} ใช้การ์ดฮีโร่ไม่ได้ ${x.v} เทิร์น ยังทอยและเดินได้`,l:'ติดตาข่าย!',z:'zap',fx:'net',v:'hit'}}[x.n]||{h:c.nameTh,s:own},a:x.p,gone:x.t,c:'#a855f7'}},
 /* ตอบโต้ */
 block:x=>({h:'🛡️ กันได้!',s:`${nm(x.p)} ใช้โล่จักรวาล ${spec(x.n).nameTh}ของ ${nm(x.o)} ไม่มีผล`,a:x.p,c:'#22c55e',l:'กันได้!',z:'armor',v:'cheer',fx:'shield',...x.trap?{gone:S.P[x.p].pos}:{}}),
 reflect:x=>({h:'🪞 สะท้อนกลับ!',s:`${nm(x.p)} ส่ง${spec(x.n).nameTh}คืนให้ ${nm(x.o)} ด้วยผลเดิม${x.v!=null?` (${resText(spec(x.n),x.v,{dir:CARD[x.n]?.dir||1})})`:''}`,a:x.p,o:x.o,c:'#22c55e',l:'โดนสะท้อน!',z:'armor',hit:1,fx:'beam'}),
 vip:x=>({rev:{id:'vip',a:x.p,t:x.t,v:x.v},h:'บัตรผ่าน VIP!',s:`ค่าเช่า ${tn(x.t)} ลด ${x.v}% ประหยัด ${f(x.m)}`,c:'#22c55e',l:`ลด ${x.v}%`,z:'coin',q:1,fx:'gold'}),
 miss:x=>({h:'ไม่มีผล',s:'เป้าหมายเปลี่ยนไปแล้ว การ์ดใบนี้จึงไม่มีผล',c:'#8d93ad',z:'abil',q:1}),
 /* การ์ดฮีโร่ */
 smash:x=>({h:'ทุบตึก!',s:`${tn(x.t)} ของ ${nm(x.o)} ${x.shut?`เก็บค่าเช่าไม่ได้ ${x.shut} รอบ`:`เหลือ ${LV[x.l]}`}${x.u!=null?`<br>${tn(x.u)} ของ ${nm(x.p)} ขึ้นเป็น ${LV[x.ul]} ฟรี`:''}`,ts:[x.t,...x.u!=null?[x.u]:[]],o:x.o,c:'#ff5a2b',l:'ทุบ!',z:'boom',hit:1,own:1,fx:'boom'}),
 billed:x=>({h:'โยนบิล!',s:`${nm(x.o)} ต้องจ่ายค่าเช่า ${tn(x.t)} ให้ ${nm(x.p)} ทั้งที่ไม่ได้หยุดที่นั่น`,o:x.o,m:[[x.o,-x.v],[x.p,x.v]],c:'#e0a100',l:'รับบิล!',z:'pay',hit:1,fx:'coins'}),
 sent:x=>({h:'ถูกพาไปทิ้ง!',s:`${nm(x.p)} พา ${nm(x.o)} ไปที่ ${tn(x.t)}`,o:x.o,c:'#3fc4ff',l:'วูบ!',z:'swap',hit:1,to:[[x.o,x.t]],fx:'zap'}),
 tax:x=>({h:'เก็บภาษีเศรษฐี!',s:`${nm(x.o)} จ่ายภาษีให้ ${nm(x.p)}`,o:x.o,m:[[x.o,-x.v],[x.p,x.v]],c:GOLD,l:'โดนเก็บภาษี!',z:'pay',hit:1,fx:'coins'}),
 duel:x=>({duel:1,h:x.win?'ชนะดวล!':'แพ้ดวล!',s:x.win?`${tn(x.t)} ของ ${nm(x.o)} เป็นของ ${nm(x.p)} ฟรี ๆ`:`${nm(x.p)} จ่ายเงินเดิมพันให้ ${nm(x.o)}`,t:x.t,o:x.o,m:x.win?[]:[[x.p,-x.v],[x.o,x.v]],c:'#8ccf1d',l:x.win?'เปลี่ยนเจ้าของ!':'รอดไป!',z:x.win?'take':'pay',own:1,hit:x.win}),
 combo:x=>{const w=rev(x),pr=x.pr!=null?PAIRS[x.pr][2]:'',sum=(x.v||0)+(x.pv||0);if(x.t==null&&x.dn==null&&x.up==null&&!sum)return null;
  const s=x.t!=null?`${tn(x.t)} ของ ${nm(x.o)} กลายเป็นแลนด์มาร์กของ ${nm(x.p)}!`:x.v!=null?`ปล้นเงิน ${nm(x.o)}`:[x.dn!=null?`${tn(x.dn)} ของ ${nm(x.o)} ลด 1 ขั้น`:'',x.up!=null?`${tn(x.up)} ของ ${nm(x.p)} ขึ้นเป็น ${LV[S.own[x.up]?.l]}`:''].filter(Boolean).join(' · ');
  return{h:(pr?`✨ คู่ลับ ${pr}! `:'')+(x.t!=null?'ยึดเป็นแลนด์มาร์ก!':x.up!=null?'ขโมยขั้นตึก!':pr?'':'ปล้นเงิน!'),s:s+w,o:x.o,ts:[x.t,x.dn,x.up].filter(t=>t!=null),m:sum?[[x.o,-sum],[x.p,sum]]:[],own:x.t!=null||x.up!=null,hit:1,c:'#ff7a1a',l:x.t!=null?'🚩 ยึดแล้ว!':x.up!=null?'🏆 ขโมย!':'💰 ปล้น!',z:x.t!=null&&!calm?'max':'take'}},
 breaker:x=>({brk:x.p}),
 abil:x=>({h:'ใช้พลังพื้นที่',s:`${tn(x.t)}: ${x.m||'จั่วการ์ด'}`,t:x.t,m:x.v?[[x.p,x.v]]:[],c:T[x.t].g?G[T[x.t].g]:GOLD,z:'abil',q:1}),
 arena:x=>({h:'สนามอัปเกรด!',s:`${ARN[x.n]} ที่ดินทั้งเมืองแพงขึ้น ราคาซื้อและค่าเช่า <b>+${pcOf(x.n*CFG.arenaUp)}</b> จากราคาเริ่มต้น`,c:GOLD,arena:x.n}),
 near:x=>({h:'ระวัง! ใกล้ชนะแล้ว',s:x.w==='lm'?`${nm(x.o)} มีแลนด์มาร์ก ${CFG.win.landmarks-1} แห่ง อีกแห่งเดียวชนะทันที`:`${nm(x.o)} ขาดแค่ ${tn(x.t)} ก็ครองทั้ง${SIDE[x.s]}และชนะทันที`,a:x.o,ts:x.w==='lm'?marksOf(x.o):[x.t],c:RED,l:x.w==='lm'?'แลนด์มาร์ก':'ขาดช่องนี้!',z:'rush'}),
 champ:x=>({h:'ชนะทันที!',s:x.w==='lm'?`${nm(x.o)} มีแลนด์มาร์กครบ ${CFG.win.landmarks} แห่ง`:`${nm(x.o)} ครองที่ดินทั้ง${SIDE[x.s]}`,a:x.o,ts:x.l,c:GOLD,l:'🏆',z:'double',v:'cheer'}),
 /* เหตุการณ์ทั่วเมือง */
 event:x=>({ev:x.e}),
 pass:x=>({h:'ระเบิดเปลี่ยนมือ!',s:`ตอนนี้ระเบิดอยู่กับ ${nm(x.o)} รีบเดินผ่านคนอื่นเพื่อส่งต่อ`,a:x.f,o:x.o,c:'#ff5a2b',l:'💣 รับระเบิด!',z:'swap',hit:1}),
 blast:x=>({h:'ตู้ม! ระเบิดแล้ว',s:`${nm(x.o)} ถือระเบิดตอนหมดเวลา เงินเข้ากองกลาง`,a:x.o,m:[[x.o,-x.v]],c:'#ff5a2b',l:'💥 ตู้ม!',z:'boom',v:'hit'}),
 bounty:x=>({h:'เก็บค่าหัว!',s:`${nm(x.p)} เล่นงาน ${nm(x.o)} ได้เงินค่าหัว`,o:x.o,m:[[x.o,-x.v],[x.p,x.v]],c:RED,l:'🎯 โดนล่า!',z:'take',hit:1}),
 escape:x=>({h:'รอดจากการล่า!',s:`ไม่มีใครเก็บค่าหัว ${nm(x.o)} ได้ จึงรับรางวัลไป`,a:x.o,m:[[x.o,x.v]],c:GOLD,l:'รอดแล้ว!',z:'win',v:'cheer'}),
 rain:x=>({h:'เก็บเงินฝน!',s:`${nm(x.p)} ผ่าน ${x.ts.map(tn).join(', ')}`,ts:x.ts,m:[[x.p,x.v]],c:GOLD,z:'coin',q:1}),
 keep:x=>({h:'เก็บตึกไว้',s:`${nm(x.p)} จ่ายเงินเข้ากองกลาง ${tn(x.t)} จะไม่ถูกส่งต่อ`,t:x.t,m:[[x.p,-x.v]],c:'#0b9a6b',l:'ไม่ส่งต่อ!',z:'armor'}),
 deed:x=>({h:'สลับโฉนด!',s:`${tn(x.t)} ของ ${nm(x.f)} กลายเป็นของ ${nm(x.o)}`,a:x.f,o:x.o,t:x.t,c:'#0b9a6b',l:'เจ้าของใหม่!',z:'take',own:1})};
const rev=x=>x.g.length?` · ${x.g.map(nm).join(' และ ')} ได้การ์ดแค้น 1 ใบ`:'';
/* ชื่อช่องที่วิ่งสลับระหว่างลุ้นปลายทาง */function shuffleNames(t){return[3,11,20,29,t,6,14,25].map(k=>T[k].n)}
/* รวมรายการชนิดเดียวกันที่ติดกัน และแยกโฉนดเป็นทีละหลัง */
function list(l){const o=[];for(const x of l){const p=o.at(-1);if(x.k==='deeds')x.l.forEach(([t,f,j])=>o.push({k:'deed',p:x.p,t,f,o:j}));else if(x.k==='rain'||x.k==='sell'){if(p?.k===x.k&&p.p===x.p){p.v+=x.v;p.ts.push(x.t)}else o.push({...x,ts:[x.t]})}else if(SC[x.k])o.push(x)}return o}
const box=()=>$('tell'),chip=i=>`<i class="fc" style="--c:${hc(i)}">${face(S.P[i].ch)}</i>`;
let skip=null;
/* เล่าทั้งคิว to = เล่าถึงเหตุการณ์หมายเลขนี้ก่อน (ที่เกิดก่อนเดิน) ไม่ใส่ = ทั้งหมด คืน true ถ้าได้เล่า */
async function run(to=S.fx?.id||0){const g=S.gid,ok=()=>S&&S.gid===g,l=(S.fxs||[]).filter(x=>x.id>seen.tell&&x.id<=to);seen.tell=Math.max(seen.tell,to);const q=list(l).map(x=>({...x}));let any=false;
 for(const[k,x]of q.entries()){let s;try{s=SC[x.k](x);
  /* HIT ขึ้นตรงจังหวะที่โดน: ฉากผลของการ์ดใบนั้น = อันแรกหลัง use ที่ตามด้วย combo ในชุดเดียวกัน */
   if(s?.h&&x.k!=='combo'&&!x.hitDone){const m=q.slice(k+1).findIndex(y=>y.k==='combo'||y.k==='use');const n=m>=0&&q[k+1+m];if(n?.k==='combo'&&!n.shown){n.shown=1;s.n=n.n}}else if(x.k==='combo'&&!x.shown){if(s)s.n=x.n;else s={n:x.n}}}catch(e){}/* เครื่องที่ตามไม่ทัน สถานะอาจเลยไปแล้ว ข้ามได้ */if(!s)continue;if(!any){any=true;panel(true);V.calmBoard();$('game').classList.add('telling')}if(s.ev)await intro(s.ev);else if(s.brk!=null){HIT.broke(s.brk);await wait(calm?500:900)}else{if(s.cut||s.rev||s.duel){box().hidden=true;if(s.cut){await CUTIN.play(s.cut[0],{name:S.P[x.p].name,to:s.cut[1]});if(!ok())break}if(s.rev){await REVEAL.play(s.rev);if(!ok())break}if(s.duel){await duelShow(S.duel,g);if(!ok())break}}if(s.pop)await laid(s.pop);else if(s.h)await one(x,s,ok);else if(s.n){HIT.add(s.n,x.p);await wait(calm?300:650)}}if(!ok())break}
 box().hidden=true;V.rest();$('game').classList.remove('telling');if(any&&ok())seen.told=S.seq;return any}
function timer(){let done=false,w=null;skip=()=>{done=true;w?.()};return ms=>done?null:new Promise(r=>{const t=setTimeout(r,ms);w=()=>{clearTimeout(t);r()}})}
/* วางกับดัก: กล้องไปที่ช่อง กับดักตกลงมา */
async function laid(p){const nap=timer();V.focus([{t:p.t}]);await nap(350);SFX.play('trap');V.traps(S.trap,S.P);V.flash({t:p.t,c:'#a855f7',m:p.l});await nap(calm?500:1100)}
/* หนึ่งฉาก: ตัวละครลงมือ (acts.js) → ผลเกิดพร้อมตัวเลข → ตัวละครขยับตามผล การ์ดล่างจอเหลือสัญลักษณ์กับหัวเรื่อง ข้อความเต็มอยู่หลังปุ่ม ⓘ */
async function one(x,s,ok){const nap=timer(),a=s.a??x.p,ts=s.ts||(s.t!=null?[s.t]:[]),os=s.os||(s.o!=null?[s.o]:[]),c=s.c||hc(a),aim=ts.length?ts.map(t=>({t})):os.length&&(s.hit||s.os)?os.map(i=>({i})):[{i:a}],e=box(),play=ACTS.has(x)&&!calm,sym=ACTS.sym(x),cid=ACTS.card(x);
 const to=os.filter(i=>i!==a),m=(s.m||[]).filter(q=>q[1]),acted=play||s.hit;
 e.className=acted?'act':'';e.style.setProperty('--c',c);e.innerHTML=`<div class="ro">${chip(a)}${to.length||ts.length||acted?`<i class="ar">${sym}</i>${to.map(chip).join('')}${ts.length&&!to.length&&!s.hit||ts.length&&s.own&&!acted?ts.slice(0,3).map(t=>`<span class="tl" style="--g:${G[T[t].g]||'#f2b632'}">${T[t].n}</span>`).join(''):''}`:''}</div><h3>${s.h}</h3><p>${s.s}</p>${m.length?`<div class="am">${m.map(([i,d])=>`<span class="${d<0?'dn':'up'}">${chip(i)}${d<0?'−':'+'}${f(Math.abs(d))}</span>`).join('')}</div>`:''}${acted?'':'<small>แตะเพื่อข้าม</small>'}${cid?`<button class="ib" data-inf="${cid}" aria-label="ดูเงื่อนไข">ⓘ</button>`:x.k==='combo'?'<button class="ib" data-ch aria-label="ดูเงื่อนไข">ⓘ</button>':''}`;
 const ib=e.querySelector('[data-inf]');if(ib)ib.dataset.more=`<p class="now">${s.s}</p>`;const ch=e.querySelector('[data-ch]');if(ch)ch.onclick=v=>{v.stopPropagation();HIT.help()};
 e.hidden=false;e.onclick=()=>skip?.();
 if(s.arena!=null){seen.arena=s.arena;if(!V.stage(s.arena))SFX.play('stage')}else V.focus(s.hit||play?[{i:a},...aim]:[...aim,...ts.length&&!s.own?[{i:a}]:[]]);
 if(play){await nap(60);if(!ok())return;await ACTS.play(x,{a,nap,c,n:s.n});if(!ok())return}
 else{if(s.v)V.act(a,s.v,1.4);if(s.hit){await nap(450);if(!ok())return;V.act(a,'cheer',.9);await orb({i:a},aim[0],c,nap);if(!ok())return;V.focus(aim)}else await nap(450)}
 if(!ok())return;
 /* จังหวะที่ผลเกิด */
 SFX.play(s.z,0);e.classList.add('on');if(s.own){ts.forEach(t=>{const w=S.own[t];V.reown(t,w);if(w)seen.own[t]={...w};else delete seen.own[t]});tallies()}V.marks(tags());if(!S.ev||seen.evn===S.evn){wearNow();banner()}if(s.arena!=null)V.prices(grow());else for(const q of aim){V.flash({...q,c,m:s.l});if(s.fx&&!(play&&(s.go||s.to)))V.burst(s.fx,q,c)}if(s.gone!=null)V.traps(S.trap,S.P);if(s.hit&&!calm&&!s.n)$('game').animate([{translate:'0'},{translate:'-7px 3px'},{translate:'6px -3px'},{translate:'-3px'},{translate:'0'}],{duration:260});
 if(s.n)HIT.add(s.n,x.p);
 for(const[i,d]of m){live[i]=(live[i]||0)+1;seen.cash[i]+=d;money(i,d);if(d<0&&i!==S.turn&&(s.hit||s.n))HIT.dmg(-d)}
 /* ตัวละครขยับตามผลของการ์ด หลุมดำดูดไปโผล่ที่ปลายทางเลย แบบอื่นเดินทีละช่อง */
 if(s.go){const[i,l]=s.go;if(play&&x.n==='hole'){shown[i]=l.at(-1);toks();V.focus([{i}])}else{V.fast(l.length>6);V.run(i,l.length);for(const[k,t]of l.entries()){const w=nap(l.length>6?150:240);if(!w)break;shown[i]=t;toks();SFX.play('step',k);await w}V.fast(false);shown[i]=l.at(-1);toks();V.focus([{i}])}}
 if(s.to){if(!play)await nap(200);for(const[i,t]of s.to)shown[i]=t;toks();V.focus(s.to.map(a=>({i:a[0]})))}
 if(play){await nap(s.to||s.go?120:0);await ACTS.after(x,{a,nap,c})}
 await nap(Math.max(V.morphing(),s.q?CFG.show.light:acted?x.k==='rent'||s.n>1||x.k==='combo'?CFG.show.hit:CFG.show.act:CFG.show.heavy));await held();V.rest()}
/* ลูกพลังพุ่งจากคนทำไปหาเป้า */
async function orb(a,b,c,nap){if(calm)return;const p=V.at(a),q=V.at(b),e=document.createElement('i');e.className='orb';e.style.setProperty('--c',c);$('fly').append(e);const y=Math.min(p[1],q[1])-70;
 e.animate([{transform:`translate(${p[0]}px,${p[1]}px) scale(.3)`},{transform:`translate(${(p[0]+q[0])/2}px,${y}px) scale(1.3)`,offset:.5},{transform:`translate(${q[0]}px,${q[1]}px) scale(.9)`}],{duration:520,easing:'ease-in',fill:'both'});await nap(500);e.remove()}
/* เปิดตัวเหตุการณ์: เกิดอะไร ต้องทำยังไง */
async function intro(k){const x=EVT(k),nap=timer(),e=box(),b=S.ev?.k===k?S.ev:{},w=k==='swap'?deeds(b).map(([i,t])=>`<span>${chip(i)}<b>${T[t].n}</b> ➜ ${chip(after(i))}</span>`).join(''):b.o!=null?`<span>${chip(b.o)}<b>${nm(b.o)}</b> ${k==='bomb'?'ถือระเบิดคนแรก':'คือเป้าหมาย'}</span>`:'';
 e.className='big on';e.style.setProperty('--c',x.c);e.innerHTML=`<small>เหตุการณ์ทั่วเมือง</small><i class="ic">${x.i}</i><h3>${x.n}</h3><p>${x.d}</p><p class="how">${x.t}</p>${w?`<div class="wh">${w}</div>`:''}<small>แตะเพื่อไปต่อ</small>`;e.hidden=false;e.onclick=()=>skip?.();if(k!=='boss')$('ev').hidden=true;V.look('home');wearNow();if(k!=='boss')SFX.play('event');V.marks(tags());await nap(CFG.show.event)}
return{run,skip:()=>skip?.()}})();
