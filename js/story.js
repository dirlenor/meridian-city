/* ---------- เล่าเรื่องทีละอย่าง (TELL) ----------
   ทุกอย่างที่เกิดใน rules.js อยู่ใน S.fxs ไฟล์นี้แปลงแต่ละอันเป็นฉากสั้น: กล้องไปที่คนกับตึกที่เกี่ยว → การ์ดบอกว่าใครทำอะไรใส่ใคร → พลังพุ่งไปโดน → เงินกับตึกเปลี่ยนตอนนั้น
   กระดานและเงินบนจอยังเป็นค่าเดิมจนกว่าจะเล่าถึง (V.reown, seen.cash) แตะการ์ดเพื่อข้าม เวลาอยู่ใน CFG.show */
const TELL=(()=>{
const nm=i=>esc(S.P[i].name),tn=t=>`<b>${T[t].n}</b>`,RED='#ff3148',GOLD='#ffb52e',CC={tac:'#2f9bff',dis:RED,cri:'#a56bff',eco:GOLD},pcOf=v=>Math.round(v*100)+'%',hc=i=>CH[S.P[i].ch].c;
/* ฉากของแต่ละเหตุการณ์: h หัวเรื่อง, s อธิบาย, o คนที่โดน, t ช่อง, m [[คน, เงิน]], l ป้ายตอนโดน, hit = โดนคนอื่นเล่นงาน (มีพลังพุ่งไปหา), c สี, z เสียง, a ผู้กระทำ, v ท่าทาง */
const SC={
 buy:x=>({h:'ซื้อที่ดิน',s:`${tn(x.t)} เป็นของ ${nm(x.p)} แล้ว ใครมาหยุดต้องจ่าย ${f(rentOf(x.t))}`,t:x.t,m:[[x.p,-x.v]],l:'ซื้อแล้ว!',z:'buy',own:1}),
 up:x=>({h:x.l===TOP?'แลนด์มาร์ก!':x.n>1?`อัปเกรดทีเดียว ${x.n} ขั้น!`:'อัปเกรดตึก',s:`${tn(x.t)} เป็น ${LV[x.l]} ค่าเช่าใหม่ ${f(rentOf(x.t))}${x.b?.length?' ZIG ได้ค่านายหน้า':''}`,t:x.t,m:[...x.v?[[x.p,-x.v]]:[],...x.b||[]],l:LV[x.l],z:x.l===TOP&&!calm?'max':'build',own:1}),
 take:x=>({h:x.b?'ซื้อต่อจากคู่แข่ง!':'ยึดตึก!',s:`${nm(x.p)} ${x.b?'ซื้อ':'บังคับซื้อ'} ${tn(x.t)} จาก ${nm(x.o)}`,t:x.t,o:x.o,m:[[x.p,-x.v],[x.o,x.v]],l:'เปลี่ยนเจ้าของ!',z:'take',own:1,hit:1,v:'hit'}),
 sell:x=>({h:'ขายตึกใช้หนี้',s:`${nm(x.p)} ขาย ${x.ts.map(tn).join(', ')} คืนครึ่งราคา`,ts:x.ts,m:[[x.p,x.v]],l:'ขายแล้ว',z:'sell',own:1}),
 rent:x=>({h:'จ่ายค่าเช่า',s:`${nm(x.p)} หยุดที่ ${tn(x.t)} ของ ${nm(x.o)}`,t:x.t,o:x.o,m:[[x.p,-x.v],[x.o,x.v]],c:RED,l:'ค่าเช่า '+f(x.v),z:'pay'}),
 share:x=>({h:'แบ่งค่าเช่า',s:`${nm(x.o)} ปักธงที่ ${tn(x.t)} ไว้ จึงได้ส่วนแบ่ง`,a:x.o,t:x.t,o:S.own[x.t].o,m:[[S.own[x.t].o,-x.v],[x.o,x.v]],l:'แบ่งค่าเช่า!',z:'take'}),
 bill:x=>({h:'มีคนจ่ายแทน!',s:x.v?`${nm(x.p)} โยนบิล ${nm(x.o)} จ่ายค่าเช่า ${tn(x.t)} แทน`:`${nm(x.p)} โยนบิลคืนเจ้าของ ${nm(x.o)} ไม่ได้ค่าเช่า`,o:x.o,m:x.v?[[x.o,-x.v],[S.own[x.t].o,x.v]]:[],l:x.v?'จ่ายแทน!':'ไม่ได้ค่าเช่า',z:'swap',hit:1}),
 repay:x=>({h:'จ่ายหนี้',s:`${nm(x.p)} จ่ายคืน ${nm(x.o)}`,o:x.o,m:[[x.p,-x.v],[x.o,x.v]],c:RED,l:'ใช้หนี้',z:'pay'}),
 fee:x=>({h:x.b?'จ่ายค่าเปิดประตูมิติ':'จ่ายเข้ากองกลาง',s:`${nm(x.p)} จ่าย ${f(x.v)} ใครหยุดที่หอรางวัลได้เงินกองกลางไป`,m:[[x.p,-x.v]],c:'#8d93ad',z:'pay',q:1}),
 pot:x=>({h:'ได้รางวัลกองกลาง!',s:`${nm(x.p)} หยุดที่หอรางวัล กวาดเงินทั้งกอง`,t:x.t,m:[[x.p,x.v]],c:GOLD,l:'แจ็กพอต!',z:'win',v:'cheer'}),
 salary:x=>({h:'ผ่านจุดเริ่ม',s:`${nm(x.p)} รับเงินเดือน`,m:[[x.p,x.v]],c:GOLD,z:'coin',q:1}),
 bust:x=>({h:'ล้มละลาย!',s:`${nm(x.p)} เงินไม่พอจ่าย ออกจากเกม ตึกทั้งหมดกลับเป็นที่ว่าง`,c:RED,l:'ล้มละลาย!',z:'bust'}),
 lost:x=>({h:'หลุดมิติ!',s:x.m?esc(x.m):`${nm(x.p)} ตาหน้าต้องรอ 1 เทิร์น หรือจ่าย ${f(CFG.money.bail)}`,c:'#7a3fe0',l:'หลุดมิติ!',z:'lost'}),
 stash:x=>({h:'เก็บการ์ดลับ',s:`${nm(x.p)} มีการ์ดในมือ ${S.P[x.p].hand.length} ใบ ไม่มีใครรู้ว่าคืออะไรจนกว่าจะใช้`,c:'#5b6cff',z:'card',q:1}),
 use:x=>{const c=CARDS[x.n];return{h:`${c.i} ${c.n}`,s:`${nm(x.p)} เปิดการ์ดลับ: ${c.d}`,c:CC[c.c],l:c.i,z:'card',v:'cheer',card:1}},
 insure:x=>({h:'กองกลางจ่ายแทน!',s:`ค่าเช่า ${tn(x.t)} ของ ${nm(x.o)} จ่ายจากเงินกองกลาง ${f(x.v)}`,t:x.t,o:S.own[x.t]?.o,m:[[x.o,x.v]],c:'#5cdcff',l:'ไม่ต้องจ่าย!',z:'armor'}),
 rebound:x=>({h:'พลิกบิล!',s:`${nm(x.o)} เจ้าของ ${tn(x.t)} ต้องจ่ายให้ ${nm(x.p)} แทน`,o:x.o,m:[[x.o,-x.v],[x.p,x.v]],c:GOLD,l:'โดนพลิกบิล!',z:'swap',hit:1}),
 counter:x=>({h:'🪞 กระจกลับ!',s:`${nm(x.o)} มีการ์ดกระจกลับ สิ่งที่ ${nm(x.p)} ทำจึงไม่มีผล`,a:x.o,o:x.p,c:'#ffe27a',l:'สะท้อน!',z:'armor',hit:1}),
 lock:x=>({h:'ล็อกตึก!',s:`คู่แข่งซื้อต่อ ยึด หรือลดขั้น ${tn(x.t)} ไม่ได้ ${x.n} รอบ`,t:x.t,c:'#5cdcff',l:'🔒 ล็อกแล้ว!',z:'armor'}),
 combo:x=>{const w=rev(x);if(x.n<2)return{h:'🔥 เริ่มคอมโบแกล้ง',s:`${nm(x.p)} ใช้ท่าหรือการ์ดต่อได้อีก${w}`,c:'#ff7a1a',z:'abil',q:1};
  const s=x.t!=null?`${tn(x.t)} ของ ${nm(x.o)} กลายเป็นแลนด์มาร์กของ ${nm(x.p)}!`:x.v!=null?`ปล้นเงิน ${nm(x.o)}`:[x.dn!=null?`${tn(x.dn)} ของ ${nm(x.o)} ลด 1 ขั้น`:'',x.up!=null?`${tn(x.up)} ของ ${nm(x.p)} ขึ้นเป็น ${LV[S.own[x.up]?.l]}`:''].filter(Boolean).join(' · ');
  return{h:`🔥 คอมโบ ×${x.n}! ${x.v!=null?'ปล้นเงิน':COMBO[x.n]}`,s:s+w,o:x.o,ts:[x.t,x.dn,x.up].filter(t=>t!=null),m:x.v?[[x.o,-x.v],[x.p,x.v]]:[],own:x.v==null,hit:1,c:'#ff7a1a',l:`🔥 ×${x.n}`,z:x.t!=null&&!calm?'max':'take'}},
 theft:x=>({h:'ขโมยการ์ด!',s:`${nm(x.p)} หยิบการ์ดลับของ ${nm(x.o)} ไป 1 ใบ`,o:x.o,c:RED,l:'การ์ดหาย!',z:'take',hit:1}),
 trap:x=>({h:'วางหลุมกับดัก',s:`คู่แข่งคนแรกที่เดินผ่าน ${tn(x.t)} ต้องหยุดที่นั่น`,t:x.t,l:'🕳️ กับดัก!',z:'swap'}),
 stuck:x=>({h:'ตกหลุม!',s:`${nm(x.p)} ตกหลุมของ ${nm(x.o)} เดินต่อไม่ได้ ต้องหยุดที่ ${tn(x.t)}`,t:x.t,c:'#ff5a2b',l:'🕳️ ตกหลุม!',z:'lost',v:'hit'}),
 fine:x=>({h:'โดนใบสั่ง!',s:`${nm(x.o)} จ่ายตามจำนวนตึก ให้ ${nm(x.p)}`,o:x.o,m:[[x.o,-x.v],[x.p,x.v]],c:RED,l:'🧾 ใบสั่ง!',z:'pay',hit:1}),
 push:x=>({h:'พายุหมุน!',s:`${x.l.map(nm).join(' และ ')} ถูกพัดถอยหลัง ${x.v} ช่อง`,os:x.l,c:'#3fc4ff',l:'🌪️ ปลิว!',z:'swap'}),
 exile:x=>({h:'ถูกส่งไปหลุดมิติ!',s:`${nm(x.o)} ตาหน้าต้องรอ หรือจ่าย ${f(CFG.money.bail)}`,o:x.o,c:'#7a3fe0',l:'หลุดมิติ!',z:'lost',hit:1}),
 raze:x=>({h:'เกลี่ยตึก!',s:`${tn(x.t)} ของ ${nm(x.o)} เหลือ ${LV[x.l]}`,t:x.t,o:x.o,c:'#ff5a2b',l:'🚜 โครม!',z:'boom',hit:1,own:1}),
 silence:x=>({h:'ถูกปิดปาก!',s:`เทิร์นหน้า ${nm(x.o)} ใช้สกิล ไม้ตาย และการ์ดไม่ได้`,o:x.o,c:'#8d93ad',l:'🤐 เงียบ!',z:'zap',hit:1}),
 loaded:x=>({h:'สั่งเต๋าแล้ว',s:`การทอยครั้งหน้าของ ${nm(x.p)} จะได้ ${S.P[x.p].buff.fate?.v??'ตามที่เลือก'} แน่นอน`,c:'#a56bff',l:'🎯 ล็อกแต้ม!',z:'abil',q:1}),
 fund:x=>({h:'ได้เงินสนับสนุน!',s:`${nm(x.p)} รับเงินจากเมือง`,m:[[x.p,x.v]],c:GOLD,l:'💰',z:'coin',v:'cheer'}),
 abil:x=>({h:'ใช้พลังพื้นที่',s:`${tn(x.t)}: ${x.m||'จั่วการ์ดลับ'}`,t:x.t,m:x.v?[[x.p,x.v]]:[],c:T[x.t].g?G[T[x.t].g]:GOLD,z:'abil',q:1}),
 arena:x=>({h:'สนามอัปเกรด!',s:`${ARN[x.n]} ที่ดินทั้งเมืองแพงขึ้น ราคาซื้อและค่าเช่า <b>+${pcOf(x.n*CFG.arenaUp)}</b> จากราคาเริ่มต้น`,c:GOLD,arena:x.n}),
 near:x=>({h:'ระวัง! ใกล้ชนะแล้ว',s:x.w==='lm'?`${nm(x.o)} มีแลนด์มาร์ก ${CFG.win.landmarks-1} แห่ง อีกแห่งเดียวชนะทันที`:`${nm(x.o)} ขาดแค่ ${tn(x.t)} ก็ครองทั้ง${SIDE[x.s]}และชนะทันที`,a:x.o,ts:x.w==='lm'?marksOf(x.o):[x.t],c:RED,l:x.w==='lm'?'แลนด์มาร์ก':'ขาดช่องนี้!',z:'rush'}),
 champ:x=>({h:'ชนะทันที!',s:x.w==='lm'?`${nm(x.o)} มีแลนด์มาร์กครบ ${CFG.win.landmarks} แห่ง`:`${nm(x.o)} ครองที่ดินทั้ง${SIDE[x.s]}`,a:x.o,ts:x.l,c:GOLD,l:'🏆',z:'double',v:'cheer'}),
 /* ท่าและการ์ดใส่คู่แข่ง */
 off:x=>({h:'ตึกถูกปิด!',s:`${tn(x.t)} ของ ${nm(x.o)} เก็บค่าเช่าไม่ได้ ${x.m} รอบ`,t:x.t,o:x.o,c:RED,l:'ปิด!',z:'zap',hit:1}),
 smash:x=>({h:'ทุบตึก!',s:`${tn(x.t)} ของ ${nm(x.o)} เหลือ ${LV[x.l]} และห้ามอัปเกรดตึก ${x.n} เทิร์น`,t:x.t,o:x.o,c:'#ff5a2b',l:'ทุบ!',z:'boom',hit:1,own:1}),
 single:x=>({h:'โดนช็อต!',s:`${nm(x.o)} ทอยครั้งหน้าได้เต๋าลูกเดียว`,o:x.o,c:'#3fc4ff',l:'เต๋าลูกเดียว',z:'zap',hit:1}),
 fate:x=>({h:'ถูกกำหนดแต้ม!',s:`${nm(x.o)} ทอยครั้งหน้าจะได้ ${x.v} ไปลงที่ ${tn(dest(S.P[x.o].pos,clampStep(x.v),x.o))}`,o:x.o,c:'#3fc4ff',l:`ล็อกแต้ม ${x.v}`,z:'zap',hit:1}),
 flag:x=>({h:'ปักธง!',s:`${nm(x.p)} ได้ส่วนแบ่งค่าเช่า ${pcOf(x.v)} จาก ${tn(x.t)} ของ ${nm(x.o)} นาน ${x.n} เทิร์น`,t:x.t,o:x.o,l:'ปักธง!',z:'take',hit:1}),
 boxed:x=>({h:'วางกล่องปริศนา',s:`คู่แข่งที่มาหยุดที่ ${tn(x.t)} ต้องเปิด อาจระเบิดเสียเงิน`,t:x.t,l:'วางกล่อง!',z:'swap'}),
 box:x=>({h:x.v?'กล่องระเบิด!':'กล่องว่างเปล่า',s:x.v?`${nm(x.p)} เหยียบกล่องของ ${nm(x.o)}`:`${nm(x.p)} เปิดกล่องของ ${nm(x.o)} รอดไป`,t:x.t,o:x.o,m:x.v?[[x.p,-x.v],[x.o,x.v]]:[],c:x.v?'#ff5a2b':'#8d93ad',l:x.v?'ระเบิด!':'ว่างเปล่า',z:x.v?'boom':'abil'}),
 loan:x=>({h:'ยัดเยียดเงินกู้!',s:`${nm(x.o)} ได้ ${f(x.v)} แต่อีก ${x.n} เทิร์นต้องคืน ${f(x.b)}`,o:x.o,m:[[x.p,-x.v],[x.o,x.v]],c:'#0b9a6b',l:'เป็นหนี้!',z:'abil',hit:1}),
 hype:x=>({h:'ปั่นราคา',s:`${tn(x.t)} ค่าเช่า +${pcOf(x.v)} นาน ${x.n} เทิร์น เป็น ${f(rentOf(x.t))}`,t:x.t,c:GOLD,l:'ค่าเช่า +'+pcOf(x.v),z:'event'}),
 tax:x=>x.l.length?{h:'เก็บภาษีเศรษฐี!',s:`${nm(x.p)} ดูดเงินจากคู่แข่ง`,os:x.l.map(a=>a[0]),m:[...x.l.map(([j,v])=>[j,-v]),[x.p,x.l.reduce((a,b)=>a+b[1],0)]],c:GOLD,l:'โดนเก็บภาษี!',z:'pay'}:null,
 billed:x=>({h:'โยนบิล!',s:`ค่าเช่าของ ${nm(x.p)} ให้ ${nm(x.o)} จ่ายแทน ${x.n} เทิร์น`,o:x.o,c:'#e0a100',l:'รับบิล!',z:'swap',hit:1}),
 hack:x=>({h:'ดูดพลัง!',s:`พลัง ${x.v} ของ ${nm(x.o)} ไปอยู่กับ ${nm(x.p)}`,o:x.o,c:RED,l:`−${x.v} พลัง`,z:'zap',hit:1}),
 zap:x=>({h:'วิ่งช็อต!',s:`${nm(x.p)} วิ่งผ่านแล้วดูดพลังคนละ ${HERO.nova.p.zap}`,os:x.l,c:'#3fc4ff',l:`−${HERO.nova.p.zap} พลัง`,z:'zap',q:1}),
 steal:x=>({h:'มือไว!',s:`${nm(x.p)} ได้แต้มคู่ ขโมยเงิน ${nm(x.o)}`,o:x.o,m:[[x.o,-x.v],[x.p,x.v]],l:'โดนขโมย!',z:'swap',hit:1}),
 swap:x=>({h:'สลับตำแหน่ง!',s:`${nm(x.p)} กับ ${nm(x.o)} สลับที่ยืนกัน`,o:x.o,l:'สลับที่!',z:'swap',hit:1}),
 mirror:x=>({h:'สะท้อนกลับ!',s:`โล่ของ ${nm(x.o)} กันไว้ ท่าของ ${nm(x.p)} ไม่มีผล${x.v?' แถมเสียเงิน':''}`,a:x.o,o:x.p,m:x.v?[[x.p,-x.v],[x.o,x.v]]:[],c:'#ffe27a',l:'สะท้อน!',z:'armor',hit:1}),
 mirrorup:x=>({h:'กางโล่สะท้อน',s:`ท่าแรกที่ใส่ ${nm(x.p)} จะไม่มีผล นาน ${x.v} เทิร์น`,c:'#ffe27a',l:'โล่สะท้อน!',z:'armor',v:'cheer'}),
 half:x=>({h:'ตั้งโล่',s:`${nm(x.p)} จ่ายค่าเช่าครั้งนี้น้อยลง`,c:'#5cdcff',l:'ลดค่าเช่า!',z:'armor',q:1}),
 shield:x=>({h:'กันค่าเช่าได้!',s:`${nm(x.p)} ใช้เกราะพลังงาน ไม่ต้องจ่ายค่าเช่า ${tn(x.t)}`,t:x.t,c:'#5cdcff',l:'ไม่ต้องจ่าย!',z:'armor',v:'cheer'}),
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
/* เหตุการณ์ที่ต้องเล่าก่อนตัวละครขยับ */
const first=x=>['use','push','exile','counter'].includes(x.k)||x.k==='swap'||x.k==='steal'||x.k==='lost'&&!!x.m;
/* รวมรายการชนิดเดียวกันที่ติดกัน และแยกโฉนดเป็นทีละหลัง */
function list(l){const o=[];for(const x of l){const p=o.at(-1);if(x.k==='deeds')x.l.forEach(([t,f,j])=>o.push({k:'deed',p:x.p,t,f,o:j}));else if(x.k==='rain'||x.k==='sell'){if(p?.k===x.k&&p.p===x.p){p.v+=x.v;p.ts.push(x.t)}else o.push({...x,ts:[x.t]})}else if(SC[x.k])o.push(x)}return o}
const box=()=>$('tell'),chip=i=>`<i class="fc" style="--c:${hc(i)}">${face(S.P[i].ch)}</i>`;
let skip=null;
/* เล่าทั้งคิว pre = เฉพาะที่ต้องเล่าก่อนเดิน คืน true ถ้าได้เล่า */
async function run(pre){const g=S.gid,ok=()=>S&&S.gid===g,all=(S.fxs||[]).filter(x=>x.id>seen.tell),l=pre?all.filter(first):all.filter(x=>!first(x)||!seen.pre?.includes(x.id));
 if(pre)seen.pre=l.map(x=>x.id);else seen.tell=S.fx?.id||0;const q=list(l);let any=false;
 for(const[k,x]of q.entries()){if(x.k==='combo'&&x.n<2&&any)continue;/* เล่ารวมกับฉากก่อนหน้าแล้ว */let s;try{s=SC[x.k](x);
   /* คอมโบต่อท้ายผลของท่า: ขั้นแรกเขียนรวมในการ์ดเดียวกัน ขั้น 2–3 ฉากก่อนหน้าสั้นลงเพื่อไปดูรางวัล */
   const n=q[k+1];if(s&&!s.ev&&n?.k==='combo'){if(n.n<2)s.s+=`<br><b>🔥 เริ่มคอมโบ</b> ใช้ท่าหรือการ์ดต่อได้อีก${rev(n)}`;else s.q=1}}catch(e){}/* เครื่องที่ตามไม่ทัน สถานะอาจเลยไปแล้ว ข้ามได้ */if(!s)continue;if(!any){any=true;panel(true);V.calmBoard();$('game').classList.add('telling')}if(s.ev)await intro(s.ev);else await one(x,s,ok);if(!ok())break}
 box().hidden=true;$('game').classList.remove('telling');if(any&&ok())seen.told=S.seq;return any}
function timer(){let done=false,w=null;skip=()=>{done=true;w?.()};return ms=>done?null:new Promise(r=>{const t=setTimeout(r,ms);w=()=>{clearTimeout(t);r()}})}
async function one(x,s,ok){const nap=timer(),a=s.a??x.p,ts=s.ts||(s.t!=null?[s.t]:[]),os=s.os||(s.o!=null?[s.o]:[]),c=s.c||hc(a),aim=ts.length?ts.map(t=>({t})):os.length&&(s.hit||s.os)?os.map(i=>({i})):[{i:a}],e=box();
 const to=os.filter(i=>i!==a),m=(s.m||[]).filter(q=>q[1]);
 e.className=s.card?'crd':'';e.style.setProperty('--c',c);e.innerHTML=`<div class="ro">${chip(a)}${to.length||ts.length?`<i class="ar">➜</i>${ts.length&&!s.hit&&!to.length||ts.length&&s.own?ts.slice(0,3).map(t=>`<span class="tl" style="--g:${G[T[t].g]||'#f2b632'}">${T[t].n}</span>`).join(''):''}${to.map(chip).join('')}`:''}</div><h3>${s.h}</h3><p>${s.s}</p>${m.length?`<div class="am">${m.map(([i,d])=>`<span class="${d<0?'dn':'up'}">${chip(i)}${d<0?'−':'+'}${f(Math.abs(d))}</span>`).join('')}</div>`:''}<small>แตะเพื่อข้าม</small>`;
 e.hidden=false;e.onclick=()=>skip?.();
 if(s.arena!=null){seen.arena=s.arena;if(!V.stage(s.arena))SFX.play('stage')}else V.focus(s.hit?[{i:a},...aim]:[...aim,...ts.length&&!s.own?[{i:a}]:[]]);if(s.v)V.act(a,s.v,1.4);
 if(s.hit){await nap(650);if(!ok())return;V.act(a,'cheer',.9);await orb({i:a},aim[0],c,nap);if(!ok())return;V.focus(aim)}else await nap(450);
 if(!ok())return;
 /* จังหวะที่ผลเกิด */
 SFX.play(s.z,0);e.classList.add('on');if(s.own){ts.forEach(t=>{const w=S.own[t];V.reown(t,w);if(w)seen.own[t]={...w};else delete seen.own[t]});tallies()}V.marks(tags());if(!S.ev||seen.evn===S.evn){wearNow();banner()}if(s.arena!=null)V.prices(grow());else for(const q of aim)V.flash({...q,c,m:s.l});if(s.hit&&!calm)$('game').animate([{translate:'0'},{translate:'-7px 3px'},{translate:'6px -3px'},{translate:'-3px'},{translate:'0'}],{duration:260});
 for(const[i,d]of m){live[i]=(live[i]||0)+1;seen.cash[i]+=d;money(i,d)}
 await nap(Math.max(V.morphing(),(s.q?CFG.show.light:CFG.show.heavy)))}
/* ลูกพลังพุ่งจากคนทำไปหาเป้า */
async function orb(a,b,c,nap){if(calm)return;const p=V.at(a),q=V.at(b),e=document.createElement('i');e.className='orb';e.style.setProperty('--c',c);$('fly').append(e);const y=Math.min(p[1],q[1])-70;
 e.animate([{transform:`translate(${p[0]}px,${p[1]}px) scale(.3)`},{transform:`translate(${(p[0]+q[0])/2}px,${y}px) scale(1.3)`,offset:.5},{transform:`translate(${q[0]}px,${q[1]}px) scale(.9)`}],{duration:520,easing:'ease-in',fill:'both'});await nap(500);e.remove()}
/* เปิดตัวเหตุการณ์: เกิดอะไร ต้องทำยังไง */
async function intro(k){const x=EVT(k),nap=timer(),e=box(),b=S.ev?.k===k?S.ev:{},w=k==='swap'?deeds(b).map(([i,t])=>`<span>${chip(i)}<b>${T[t].n}</b> ➜ ${chip(after(i))}</span>`).join(''):b.o!=null?`<span>${chip(b.o)}<b>${nm(b.o)}</b> ${k==='bomb'?'ถือระเบิดคนแรก':'คือเป้าหมาย'}</span>`:'';
 e.className='big on';e.style.setProperty('--c',x.c);e.innerHTML=`<small>เหตุการณ์ทั่วเมือง</small><i class="ic">${x.i}</i><h3>${x.n}</h3><p>${x.d}</p><p class="how">${x.t}</p>${w?`<div class="wh">${w}</div>`:''}<small>แตะเพื่อไปต่อ</small>`;e.hidden=false;e.onclick=()=>skip?.();if(k!=='boss')$('ev').hidden=true;V.look('home');wearNow();if(k!=='boss')SFX.play('event');V.marks(tags());await nap(CFG.show.event)}
return{run,skip:()=>skip?.()}})();
