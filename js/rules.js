/* ---------- กติกา V2 ----------
   ตัวเลขทั้งหมดอยู่ใน config.js ไฟล์นี้ไม่แตะหน้าจอ ทุกการเปลี่ยนสถานะผ่าน act() และเวลาผ่าน advance()
   S.phase: lost, roll, rolled, sets (เลือกชุดเต๋า), buy, own, take, wheel, discard, station, ask (เลือกตึกที่ศูนย์ซ่อม), react (รอคนที่โดนตอบโต้ ดู cards.js), debt, end, over
   S.trap กับดัก {ช่อง: {n การ์ด, by คนวาง, till}}, S.q คิวผลการ์ด, S.extra เทิร์นพิเศษที่เหลือ, S.xt กำลังเล่นเทิร์นพิเศษ, S.duel ผลดวลล่าสุด, S.fxs เหตุการณ์หลังสุดไม่เกิน 16 อัน (หน้าจอเล่าทีละอันใน story.js)
   เลเวลเก็บเป็นดัชนี l 0–3 = LV1–LV4 */
const LV=['LV1','LV2','LV3','แลนด์มาร์ก'],TOP=LV.length-1,E=CFG.energy;
let S=null;
const cur=()=>S.P[S.turn],mine=i=>Object.keys(S.own).map(Number).filter(t=>S.own[t].o===i).sort((a,b)=>T[a].p-T[b].p);
const say=m=>{S.note=m;S.log.unshift(m);S.log.length=Math.min(S.log.length,30)};
/* ลงบันทึกโดยไม่ทับคำถามที่ผู้เล่นกำลังตอบ */const news=m=>{const n=S.note;say(m);S.note=n};
const done=m=>{if(m)say(m);S.phase='end'};
const rivals=()=>S.P.map((_,i)=>i).filter(i=>i!==S.turn&&!S.P[i].out);
const ev=k=>S.ev?.k===k?S.ev:null,EVT=k=>EVENTS.find(x=>x.k===k);
/* ช่องปลายทางของคนที่ j เมื่อเดิน n ช่อง: ช่วงย้อนศร คนที่ยังไม่ได้เล่นเดินถอยหลัง */
const dir=(j=S.turn)=>ev('reverse')&&(j===S.turn||S.ev.q.includes(j))?-1:1,dest=(pos,n,j=S.turn)=>(pos+dir(j)*n+N*2)%N;
/* กับดักของคนอื่นที่ช่องนี้ */const caught=(t,j)=>!!S.trap[t]&&S.trap[t].by!==j&&!S.P[S.trap[t].by].out;
/* บัฟ: p.buff[ชนิด] = {v, till} ชนิดเดียวกันไม่ซ้อน ใช้ค่าสูงกว่า till = เทิร์นที่เท่าไรของเจ้าของ (null = จนกว่าจะใช้) */
const alive=(b,p)=>b&&(b.till==null||p.tc<=b.till)?b:null,bv=(p,k)=>alive(p.buff[k],p)?.v||0;
const give=(p,k,v,turns=CFG.buffTurns,x={})=>{if(v>=bv(p,k))p.buff[k]={v,till:turns==null?null:p.tc+turns,...x}};
/* ส่วนลดชนิดเดียวกันใช้ค่าสูงสุด บัฟหมดไปเมื่อเป็นตัวที่ได้ใช้จริงเท่านั้น */
const best=(p,k,...o)=>Math.max(bv(p,k),...o),spend=(p,k,...o)=>{if(p.buff[k]&&bv(p,k)>Math.max(0,...o))delete p.buff[k]};

/* ---------- ราคา ---------- */
/* สนามยิ่งอัปเกรด ที่ดินทั้งเมืองยิ่งแพง */
const grow=()=>1+CFG.arenaUp*arenaLv(),r100=v=>Math.round(v/100)*100,price=t=>r100(T[t].p*grow()),baseRent=(t,l)=>r100(T[t].r[l]*grow());
const up=t=>T[t].u,worth=t=>r100((T[t].p+S.own[t].l*up(t))*grow()),sellv=t=>Math.round(worth(t)*CFG.sell);
const net=i=>S.P[i].cash+mine(i).reduce((a,t)=>a+worth(t),0)-(S.debt&&i===S.turn?S.debt.amt:0);
const buyCost=(p,t)=>Math.round(price(t)*(1-best(p,'buy'))),upCost=(p,t,n=1)=>Math.round(up(t)*n*(1-best(p,'up')));
const buyout=t=>Math.round(worth(t)*CFG.takeover.price);
const full=(g,i)=>T.every((x,t)=>x.g!==g||S.own[t]?.o===i);
const limit=()=>S.mins*MIN,part=x=>S.mins>0&&S.t>=limit()*x,phaseNo=()=>S.mins?CFG.phases.filter(x=>S.t>=limit()*x.at).length-1:0,isRush=()=>part(CFG.phases.at(-1).at),isUp=()=>part(1);
const isOff=t=>S.own[t]?.off>S.tn;
/* ค่าเช่า = ฐาน × ครบย่าน × เหตุการณ์ × โค้งสุดท้าย × โบนัสเจ้าของ แล้วค่อยหักส่วนลดของคนจ่าย */
const rentOf=(t,p)=>{const w=S.own[t],o=S.P[w.o];if(isOff(t))return 0;
 const r=baseRent(t,w.l)*(full(T[t].g,w.o)?CFG.rent.district:1)*(isRush()?1+CFG.rush.rent:1)*(1+(alive(w.boost,o)?.v||0));
 return Math.round(r*(1-(p?best(p,'cut'):0)))};

/* ---------- เริ่มเกม ---------- */
function newGame(seats,mins=CFG.time.minutes,cash=CFG.money.start,prompt=CFG.time.prompt,debug=false){
 S={v:CFG.version,gid:Date.now()+'-'+R(1e6),seq:0,mins,prompt,t:0,evn:0,evAt:CFG.events.every,ev:null,P:seats.slice(0,CFG.players.max).map(x=>({id:x.id,name:x.name,ch:x.ch,bot:!!x.bot,cash,pos:0,en:E.start,hand:[],buff:{},tc:0,lost:0,used:0,vold:0,combo:0,leg:0,uses:{},atk:0,out:false})),
  own:{},turn:0,round:1,tn:0,pot:CFG.money.pot,fund:0,phase:'roll',dice:[3,5],rollId:0,dbl:0,again:false,log:[],note:'',mv:null,fx:null,fxs:[],trap:{},q:[],react:null,ret:null,extra:0,xt:0,sets:null,hits:[],hid:null,cids:[],duel:null,ask:null,debt:null,...debug?{debug:1}:{}};
 S.turn=S.first=R(S.P.length);for(let k=0;k<CFG.card.start;k++)for(const p of S.P)p.hand.push(drawId(p,CFG.card.startFrom));cur().tc=1;say(`${cur().name} ได้เริ่มก่อน`)}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
/* fx = เหตุการณ์ล่าสุดให้ฉากกับเสียงเล่นตาม t ช่อง, p ผู้เล่น */
const fx=(k,x={})=>{S.fx={id:(S.fx?.id||0)+1,k,p:S.turn,...x};S.fxs.push(S.fx);if(S.fxs.length>16)S.fxs.shift()};
const charge=(p,n)=>{const a=p.en;p.en=Math.max(0,Math.min(E.max,p.en+n));return p.en-a};

/* ---------- เวลาและเหตุการณ์ทั่วเมือง ----------
   หน้าจอเป็นคนบอกว่าเวลาผ่านไปเท่าไร คืน true ถ้ามีอะไรเปลี่ยนจนต้องส่งสถานะ */
function advance(ms){if(!S||S.phase==='over')return false;const a=S.t;S.t+=Math.max(0,Math.round(ms));let ch=false;
 if(S.mins){const r=limit()*CFG.phases.at(-1).at;if(a<r&&S.t>=r){news(`โค้งสุดท้าย! ค่าเช่าทุกที่ +${CFG.rush.rent*100}%`);fx('rush');ch=true}if(a<limit()&&S.t>=limit()){news('หมดเวลา เล่นเทิร์นนี้ให้จบแล้วนับทรัพย์สิน');fx('timeup');ch=true}}
 return ch}
/* อีกกี่มิลลิวินาทีจะมีอะไรเปลี่ยน */
const nextBeat=()=>{const l=S.mins?[limit()*CFG.phases.at(-1).at,limit()].filter(x=>x>S.t):[];return l.length?Math.min(...l)-S.t:Infinity};
/* เหตุการณ์นับเป็นเทิร์น ไม่นับเวลา: S.ev.q คือคนที่ยังไม่ได้เล่นในเหตุการณ์นี้ จบเมื่อทุกคนได้เล่นเท่ากัน จะรอหรือลากเวลาก็ไม่ได้เปรียบ */
function evPass(){const e=S.ev;if(!e)return;const q=[...e.q||[]],k=q.indexOf(S.turn);if(k>=0)q.splice(k,1);e.q=q.filter(i=>!S.P[i].out);
 if(e.k==='boss'){bossAct();if(e.q.length)return bossPlan();return bossLose()}
 if(e.k==='bomb'&&S.P[e.o].out)e.o=S.P.findIndex(p=>!p.out);
 if(e.q.length&&!(e.k==='rain'&&!Object.keys(e.r).length))return;S.ev=null;const x=EVT(e.k);
 if(e.k==='bomb'){const p=S.P[e.o],v=Math.min(p.cash,x.v);p.cash-=v;toPot(v);fx('blast',{o:e.o,v});say(`ระเบิดเวลาระเบิดใส่ ${p.name} เสีย ${f(v)}`)}
 else if(e.k==='bounty'){const p=S.P[e.o];if(!e.got&&!p.out){p.cash+=x.win;fx('escape',{o:e.o,v:x.win});say(`${p.name} รอดจากการล่า รับ ${f(x.win)}`)}else say('จบการล่าค่าหัว')}
 else if(e.k==='swap'){const l=deeds(e).map(([i,t])=>[t,i,after(i)]).filter(a=>a[1]!==a[2]);for(const[t,,j]of l)S.own[t]={o:j,l:S.own[t].l};if(l.length)fx('deeds',{l});say(l.length?`สลับโฉนด ${l.length} หลัง: ${l.map(([t,,j])=>`${T[t].n} เป็นของ ${S.P[j].name}`).join(', ')}`:'สลับโฉนดจบ ไม่มีตึกเปลี่ยนมือ')}
 else say(`${x.n} จบแล้ว`)}
const evLeft=()=>Math.max(1,S.evAt-S.tn);/* อีกกี่เทิร์นจะมีเหตุการณ์ */
/* คนถัดไปที่ยังอยู่ และตึกที่จะถูกส่งต่อจริง [เจ้าของ, ช่อง] */
const after=i=>{let j=i;do j=(j+1)%S.P.length;while(S.P[j].out&&j!==i);return j},deeds=e=>Object.entries(e.d).map(([i,t])=>[+i,t]).filter(([i,t])=>S.own[t]?.o===i&&S.own[t].l<TOP&&!S.P[i].out);
const deedable=i=>S.P[i].out?[]:mine(i).filter(t=>S.own[t].l<TOP);
/* สุ่มตามน้ำหนัก ไม่ซ้ำกับเหตุการณ์ก่อนหน้า สลับโฉนดต้องมีคนมีตึกอย่างน้อยสองคน */
function pickEvent(){const l=EVENTS.filter(x=>x.k!==S.evk&&(x.k!=='swap'||S.P.filter((_,i)=>deedable(i).length).length>1));let r=R(l.reduce((a,x)=>a+(x.w||1),0));const x=l.find(x=>(r-=x.w||1)<0);S.evk=x.k;return x}
function evStart(){if(S.ev||S.tn<S.evAt)return;S.evn++;const x=pickEvent(),q=[],alv=S.P.map((_,i)=>i).filter(i=>!S.P[i].out);
 for(let r=0;r<(x.turns||CFG.events.turns)[alv.length];r++)for(let i=0;i<S.P.length;i++){const k=(S.turn+i)%S.P.length;if(!S.P[k].out)q.push(k)}
 const e=S.ev={k:x.k,q};S.evAt=S.tn+Math.max(CFG.events.every,q.length+CFG.events.gap);
 if(x.k==='boss'){e.max=e.hp=BOSS.hp*q.length;e.dmg=S.P.map(()=>0);bossPlan()}
 if(x.k==='swap'){e.d={};alv.forEach(i=>{const l=deedable(i);if(l.length)e.d[i]=l[R(l.length)]})}
 if(x.k==='bomb')e.o=alv[R(alv.length)];
 if(x.k==='bounty')e.o=alv.reduce((a,b)=>S.P[b].cash>S.P[a].cash?b:a);
 if(x.k==='rain'){e.r={};const l=shuffle(T.map((_,t)=>t).filter(t=>t!==LOST&&!S.P.some(p=>!p.out&&p.pos===t)));for(const t of l.slice(0,x.tiles))e.r[t]=x.min+1000*R((x.max-x.min)/1000+1)}
 news(`${x.n}! ${x.d}`);fx('event',{e:x.k,o:e.o})}
/* เก็บเงินฝนบนช่องนี้ */
function pickRain(p,t,i=S.turn){const e=ev('rain'),v=e?.r[t];if(!v)return;delete e.r[t];p.cash+=v;fx('rain',{p:i,t,v});say(`${p.name} เก็บเงินฝน ${f(v)}`)}
/* เก็บค่าหัว: เดินผ่านหรือใช้การ์ดใส่สำเร็จ เทิร์นละครั้ง */
function headhunt(p,j){const e=ev('bounty');if(!e||e.o!==j||e.at===S.tn)return;const q=S.P[j],v=Math.min(q.cash,EVT('bounty').v);e.at=S.tn;e.got=1;q.cash-=v;p.cash+=v;fx('bounty',{o:j,v});say(`${p.name} เก็บค่าหัว ${q.name} ได้ ${f(v)}`)}
/* จ่ายเพื่อเก็บตึกที่กำลังจะถูกส่งต่อ */
const keepCost=t=>Math.round(worth(t)*EVT('swap').v),keepOk=p=>{const e=ev('swap'),i=S.P.indexOf(p),t=e?.d[i];return t!=null&&S.own[t]?.o===i&&S.own[t].l<TOP&&p.cash>=keepCost(t)&&['roll','lost','end'].includes(S.phase)};
/* ---------- บอส: S.ev = {hp, max, dmg ดาเมจรายคน, st เทิร์นล่าสุดที่โจมตีเสริม} S.strike = การโจมตีเสริมล่าสุด S.bossEnd = ผลล่าสุด ให้หน้าจอเล่นฉากจบ ---------- */
const strikeOk=p=>!!ev('boss')&&S.ev.st!==S.tn&&!p.out&&p.en>=BOSS.cost&&['roll','lost','end'].includes(S.phase);
function bossHit(p,v){const e=ev('boss');if(!e)return;const x=Math.min(v,e.hp);e.hp-=x;e.dmg[S.turn]+=x;e.hit+=v;const st=e.hit>=BOSS.stun&&!e.stun;if(st)e.stun=1;fx('bosshit',{v,hp:e.hp,max:e.max,st:st&&e.hp?1:0});news(`${p.name} ตีบอส ${v}${e.hp?` เหลือ ${e.hp}`:' บอสล้มแล้ว!'}`);if(e.hp)return;
 const l=[],pool=BOSS.reward*S.P.filter(q=>!q.out).length;S.P.forEach((q,i)=>{if(q.out)return;const m=Math.round(pool*e.dmg[i]/e.max/100)*100+(i===S.turn?BOSS.last:0);q.cash+=m;l.push([i,m])});
 S.bossEnd={id:(S.bossEnd?.id||0)+1,win:true,by:S.turn,l};S.ev=null}
/* ท่าถัดไปของบอส: S.ev.next = {k, t ตึก, o คน, s ด้าน 0–3} เลือกไว้ก่อนให้ทุกคนเห็น hit/stun = ดาเมจและการเสียจังหวะในเทิร์นนี้ ไม่ใช้ท่าเดิมติดกัน */
const sideOf=t=>t>>3,bossTiles=x=>x.k==='smash'?S.own[x.t]?[x.t]:[]:x.k==='laser'?Object.keys(S.own).map(Number).filter(t=>sideOf(t)===x.s):[];
function bossPlan(){const e=S.ev,own=Object.keys(S.own).map(Number),low=own.filter(t=>S.own[t].l<TOP),in1=S.P.map((_,i)=>i).filter(i=>!S.P[i].out),free=in1.filter(i=>!S.P[i].lost),any=l=>l[R(l.length)],
  o={roar:()=>({}),rob:()=>({o:in1.reduce((a,b)=>S.P[b].cash>S.P[a].cash?b:a)})};if(low.length)o.smash=()=>({t:any(low)});if(own.length>1)o.laser=()=>({s:sideOf(any(own))});if(free.length)o.toss=()=>({o:any(free)});
  const k=any(Object.keys(o).filter(k=>k!==e.next?.k));e.next={k,...o[k]()};e.hit=0;e.stun=0}
/* ข้อความบอกล่วงหน้า */
const SIDE=['ฝั่งซ้ายล่าง','ฝั่งซ้ายบน','ฝั่งขวาบน','ฝั่งขวาล่าง'],bossSay=x=>({smash:()=>`ทุบ${T[x.t].n}${S.own[x.t]?`ของ ${S.P[S.own[x.t].o].name}`:''}`,laser:()=>`ยิงเลเซอร์ปิดตึก ${bossTiles(x).length} หลัง ${SIDE[x.s]}`,rob:()=>`ปล้น ${S.P[x.o].name} ${f(BOSS.moves.rob.v)}`,roar:()=>`คำราม ทุกคนเสียพลัง ${BOSS.moves.roar.v}`,toss:()=>`จับ ${S.P[x.o].name} เหวี่ยง`})[x.k]();
function bossAct(){const e=S.ev,x=e.next,m=BOSS.moves[x.k];if(e.stun){fx('bossact',{a:x.k,no:1});return say('บอสเสียจังหวะ โจมตีไม่ออก')}
 const q=S.P[x.o],shut=t=>S.own[t].off=Math.max(S.own[t].off||0,S.tn+1+m.rounds*roundsOn()),l=bossTiles(x);let msg='พลาดเป้า';
 if(x.k==='smash'&&l.length&&S.own[x.t].l<TOP){const w=S.own[x.t];if(w.l){w.l--;msg=`ทุบ${T[x.t].n}ของ ${S.P[w.o].name} เหลือ ${LV[w.l]}`}else{shut(x.t);msg=`ทุบ${T[x.t].n}ของ ${S.P[w.o].name} เก็บค่าเช่าไม่ได้ ${m.rounds} รอบ`}}
 if(x.k==='laser'&&l.length){l.forEach(shut);msg=`ยิงเลเซอร์ ตึก ${l.length} หลังเก็บค่าเช่าไม่ได้ ${m.rounds} รอบ`}
 if(x.k==='rob'&&!q.out){const v=Math.min(q.cash,m.v);q.cash-=v;toPot(v);msg=`ปล้น ${q.name} ${f(v)} ลงกองกลาง`}
 if(x.k==='roar'){S.P.forEach(p=>p.out||charge(p,-m.v));msg=`คำราม ทุกคนเสียพลัง ${m.v}`}
 if(x.k==='toss'&&!q.out&&!q.lost){const to=T.map((_,i)=>i).filter(i=>i!==LOST&&i!==q.pos);q.pos=to[R(to.length)];msg=`จับ ${q.name} เหวี่ยงไป${T[q.pos].n}`}
 fx('bossact',{a:x.k,l,o:x.o,m:msg});say('บอส'+msg)}
function bossLose(){const l=[];S.P.forEach((q,i)=>{if(q.out)return;const m=Math.min(q.cash,BOSS.fine);q.cash-=m;toPot(m);l.push([i,-m])});say('บอสถล่มเมือง ทุกคนจ่ายค่าซ่อมเข้ากองกลาง');S.bossEnd={id:(S.bossEnd?.id||0)+1,win:false,by:-1,l};S.ev=null}
function strike(p){const d=[1+R(6),1+R(6)];charge(p,-BOSS.cost);S.ev.st=S.tn;S.strike={id:(S.strike?.id||0)+1,p:S.turn,d};bossHit(p,d[0]+d[1])}

/* ---------- เดินและหยุดช่อง ---------- */
const salary=()=>CFG.money.salary;
/* เดินปกติ รับเงินเมื่อผ่านหรือหยุดจุดเริ่ม */
function walk(p,n){const path=[],b=ev('bomb'),d=dir();const at=S.fx?.id||0;let got=0,met=-1,head=-1;for(let i=0;i<n;i++){p.pos=(p.pos+d+N)%N;path.push(p.pos);pickRain(p,p.pos);
  for(const j of rivals())if(S.P[j].pos===p.pos){if(b&&met<0&&(b.o===S.turn||b.o===j))met=j;if(ev('bounty')?.o===j)head=j}
  if(p.pos===0){got=salary(p);p.cash+=got}}
 S.mv={id:S.seq+1,pid:p.id,path,at};
 /* ระเบิดเปลี่ยนมือครั้งเดียวต่อการเดิน */if(met>=0){const from=b.o;b.o=from===S.turn?met:S.turn;fx('pass',{f:from,o:b.o});say(`ระเบิดไปอยู่กับ ${S.P[b.o].name}`)}
 if(head>=0)headhunt(p,head);if(got){fx('salary',{v:got});say(`${p.name} ผ่านจุดเริ่ม รับ ${f(got)}`)}arrive()}
/* หยุดช่องหลังเดินหรือบิน: กับดักก่อน แล้วค่อยเป็นผลของช่อง (คิวใน cards.js) */
const arrive=()=>{S.ret=null;S.phase='run';enq({k:'arr',o:S.turn,hop:0})};
/* เคลื่อนที่โดยไม่รับเงินจุดเริ่ม แล้วทำงานช่องปลายทางครั้งเดียว */
function glide(p,n){const d=Math.sign(n),path=[],at=S.fx?.id||0;for(let i=0;i<Math.abs(n);i++){p.pos=(p.pos+d+N)%N;path.push(p.pos)}S.mv={id:S.seq+1,pid:p.id,path,at};arrive()}
function sendLost(p,m){fx('lost',{m:m||''});S.again=false;p.pos=LOST;p.lost=1;done(m||`${p.name} หลุดมิติ ตาหน้าต้องรอหรือจ่ายเปิดประตู`)}
const growable=p=>mine(S.P.indexOf(p)).filter(t=>S.own[t].l<TOP);
/* n = กี่ขั้นในครั้งเดียว */const mayUp=(p,t,free,n=1)=>S.own[t]?.o===S.P.indexOf(p)&&n>0&&S.own[t].l+n<=TOP&&(free||p.cash>=upCost(p,t,n));
const mayAbil=t=>S.own[t].ab!==S.round;
function land(p){const i=p.pos,t=T[i],w=S.own[i];pickRain(p,i);
 if(t.k==='prop'){
  if(!w){const c=buyCost(p,i);if(p.cash>=c){S.phase='buy';S.note=`${t.n} ยังว่าง ซื้อไหม`}else done(`${p.name} เงินไม่พอซื้อ${t.n}`)}
  else if(w.o===S.turn){if(mayUp(p,i)||mayAbil(i)){S.phase='own';S.note=`${t.n}ของคุณ เลือกอัปเกรดหรือใช้พลังพื้นที่`}else done(`${p.name} แวะตรวจ${t.n}ของตัวเอง`)}
  else rent(p)}
 else if(t.k==='card')draw(p);
 else if(t.k==='fix'||t.k==='bolt'){S.phase='station';S.note=t.k==='fix'?'จ่ายค่าบำรุงเมือง หรือจ่ายเพิ่มเพื่ออัปเกรดตึก':'จ่ายค่าไฟ หรือจ่ายเพิ่มเพื่อชาร์จพลัง';if(!mayPlus(p))pay(p,CFG.station.fee,-1)}
 else if(t.k==='lost')sendLost(p);
 else if(t.k==='wheel'){if(S.flew)done(`${p.name} พักที่ฐานบิน`);else{S.phase='wheel';S.note='ยานพร้อมบิน แตะช่องไหนก็ได้เพื่อไปลง'}}
 else if(t.k==='stage'){const x=S.pot;S.pot=CFG.money.pot;p.cash+=x;fx('pot',{t:i,v:x});done(`${p.name} คว้ารางวัลกองกลาง ${f(x)}`)}
 else done(`${p.name} หยุดที่จุดเริ่ม`)}
const mayPlus=p=>p.cash>=CFG.station.plus&&(T[p.pos].k==='bolt'?p.en<E.max:growable(p).length>0);

/* ---------- ค่าเช่า จ่ายเงิน ล้มละลาย ---------- */
const credit=(t,amt)=>{const w=S.own[t],o=S.P[w.o];o.cash+=amt;if(alive(w.boost,o))delete w.boost};
/* ค่าเช่าในเทิร์นตัวเอง: มีบัตรผ่าน VIP จะถามก่อนจ่าย */
function rent(p){const i=p.pos,w=S.own[i];if(isOff(i))return bid(p,`${T[i].n} เก็บค่าเช่าไม่ได้ตอนนี้ ${p.name} รอดไป`);
 const amt=rentOf(i,p);if(p.hand.includes('vip'))return react('rent',{o:S.turn,by:w.o,t:i,amt},['vip'],`ค่าเช่า${T[i].n} ${f(amt)} จะใช้บัตรผ่าน VIP ไหม`);pay(p,amt,w.o,'rent')}
/* กองกลาง: S.pot คือรางวัลที่ช่องหอรางวัล S.fund คือยอดที่เข้ากองกลางทั้งเกม ใช้อัปเกรดสนาม ไม่ลดเมื่อมีคนได้รางวัล */
const toPot=x=>{const a=arenaLv();S.pot+=x;S.fund+=x;const b=arenaLv();if(b>a){fx('arena',{n:b});news(`สนามอัปเกรดขั้น ${b} มูลค่าที่ดินทั้งเมือง +${Math.round(b*CFG.arenaUp*100)}%`)}},arenaLv=()=>CFG.arena.filter(x=>S.fund>=x).length;
function pay(p,amt,to,kind){
 if(p.cash>=amt){p.cash-=amt;const t=p.pos,w=S.own[t];S.debt=null;
  if(kind==='rent'&&w){const o=S.P[to];fx('rent',{t,o:to,v:amt});spend(p,'cut');credit(t,amt);charge(p,E.rentPaid);bid(p,`${p.name} จ่ายค่าเช่า ${f(amt)} ให้ ${o.name}`)}
  else{toPot(amt);fx('fee',{v:amt});done(`${p.name} จ่าย ${f(amt)} เข้ากองกลาง`)}return}
 const all=mine(S.turn).reduce((a,t)=>a+sellv(t),p.cash);
 if(all>=amt){S.debt={amt,to,kind};S.phase='debt';S.note=`ต้องจ่าย ${f(amt)} แต่เงินไม่พอ แตะตึกของคุณเพื่อขายคืนครึ่งราคา`;return}
 if(to>=0)S.P[to].cash+=all;else toPot(all);mine(S.turn).forEach(t=>delete S.own[t]);for(const t in S.trap)if(S.trap[t].by===S.turn)delete S.trap[t];S.extra=0;p.hand=[];p.buff={};p.cash=0;p.out=true;fx('bust',{o:to});S.again=false;S.debt=null;done(`${p.name} ล้มละลาย ออกจากเกม`);
 if(S.P.filter(x=>!x.out).length<2)over()}
/* ซื้อต่อ: ใครหยุดที่ตึกคู่แข่งก็ซื้อได้ ยกเว้นแลนด์มาร์ก เสนอหลังจบเรื่องค่าเช่า */
const rivalLot=(p,t)=>{const w=S.own[t];return !!w&&w.o!==S.P.indexOf(p)&&w.l<TOP},mayBuyout=(p,t)=>rivalLot(p,t)&&p.cash>=buyout(t);
function bid(p,m){done(m);const t=p.pos;if(p.out||!mayBuyout(p,t))return;S.phase='take';S.note=`ซื้อ${T[t].n}ต่อจาก ${S.P[S.own[t].o].name} ไหม`}
const roundsOn=()=>S.P.filter(x=>!x.out).length;
function claim(t,i=S.turn){S.own[t]={o:i,l:S.own[t].l}}
function seize(p,t,c,b){const o=S.P[S.own[t].o];p.cash-=c;o.cash+=c;const j=S.own[t].o;claim(t);fx('take',{t,o:j,v:c,b});say(`${p.name} ${b?'ซื้อต่อ':'ยึด'}${T[t].n}จาก ${o.name} จ่าย ${f(c)}`)}

/* ---------- คอมโบแกล้ง ----------
   การ์ดที่โดนจริงและการซื้อต่อจดคนที่โดนไว้ใน S.hits แล้ว act() เรียก comboUp() ครั้งเดียวหลังผลของท่าเกิดครบ รางวัลเลือกตึกให้เอง ไม่ต้องถามใคร */
const CB=CFG.combo,comboName=n=>CB.names[Math.min(n,CB.names.length)-1];
/* ตัวคูณของการ์ดใบถัดไปที่จะโดน */const boost=p=>CB.mult[Math.min(p.combo,CB.mult.length-1)];
const breakCombo=(i,by)=>{const p=S.P[i];if(i!==S.turn||!p.combo)return;fx('breaker',{p:by,o:i,n:p.combo});p.combo=0};
const hitOn=(j,id)=>{if(!S.hits.includes(j))S.hits.push(j);if(id)S.hid=id};
/* การ์ดใบนี้เข้าคู่ลับกับใบที่ลงไปแล้วในเทิร์นนี้ไหม คืนลำดับใน PAIRS หรือ -1 */
const pairOf=(id,l=S.cids)=>PAIRS.findIndex(([a,b])=>a===id&&l.includes(b)||b===id&&l.includes(a));
/* ตึกที่คอมโบแตะได้ เรียงจากแพงสุด ไม่รวมแลนด์มาร์ก */
const loot=j=>mine(j).filter(t=>S.own[t].l<TOP).sort((a,b)=>worth(b)-worth(a));
function comboUp(p){const l=S.hits.filter(j=>!S.P[j].out);S.hits=[];if(!l.length||p.out)return;const o=l.reduce((a,b)=>net(b)>net(a)?b:a),q=S.P[o],n=++p.combo;
 const x={o,n,g:[]};for(const j of l){const r=S.P[j];if(r.hand.length<CFG.card.hand){r.hand.push(drawId(r));x.g.push(j)}}
 const id=S.hid,k=id?pairOf(id):-1;S.hid=null;if(k>=0){const v=Math.min(q.cash,CB.pair);q.cash-=v;p.cash+=v;x.pr=k;x.pv=v}if(id)S.cids.push(id);
 const mineUp=growable(p).sort((a,b)=>S.own[b].l-S.own[a].l||worth(b)-worth(a))[0];let m='';
 if(n>=CB.draw&&p.hand.length<CFG.card.hand){p.hand.push(drawId(p));x.d=1}
 if(CB.seize.includes(n)){const t=loot(o)[0];if(t!=null){claim(t);S.own[t].l=TOP;x.t=t;m=`ยึด${T[t].n}เป็นแลนด์มาร์ก`}}
 if(n===CB.steal||CB.seize.includes(n)&&!m){const t=loot(o).filter(t=>S.own[t].l>0).sort((a,b)=>S.own[b].l-S.own[a].l)[0];if(t!=null&&mineUp!=null){S.own[t].l--;x.dn=t;S.own[mineUp].l++;x.up=mineUp;m=`ขโมยขั้นจาก${T[t].n}มาเพิ่ม${T[mineUp].n}เป็น${LV[S.own[mineUp].l]}`}}
 if(n>=CB.steal&&!m){const v=Math.min(q.cash,CB.cash);q.cash-=v;p.cash+=v;x.v=v;m=`ปล้น ${f(v)}`}
 fx('combo',x);if(n>1)news(`${p.name} ${n} HIT ${comboName(n)}${m?' '+m:''}`)}

/* ---------- จบเกม ---------- */
/* ชนะก่อนหมดเวลา: แลนด์มาร์กครบ หรือครองที่ดินทั้งด้าน ด้าน s = ช่อง s*8 ถึง s*8+7 */
const marksOf=i=>mine(i).filter(t=>S.own[t].l===TOP),lineOf=s=>T.map((_,t)=>t).filter(t=>T[t].k==='prop'&&sideOf(t)===s),lacks=(i,s)=>lineOf(s).filter(t=>S.own[t]?.o!==i);
function champ(){const n=S.P.length;for(let k=0;k<n;k++){const i=(S.turn+k)%n;if(S.P[i].out)continue;const m=marksOf(i);if(m.length>=CFG.win.landmarks)return{i,k:'lm',l:m};if(CFG.win.line)for(let s=0;s<4;s++)if(!lacks(i,s).length)return{i,k:'line',s,l:lineOf(s)}}return null}
/* ใครเหลืออีกก้าวเดียว: [{i, k, t ช่องที่ขาด, s}] */
function almost(){const l=[];S.P.forEach((p,i)=>{if(p.out)return;if(marksOf(i).length===CFG.win.landmarks-1)l.push({i,k:'lm'});if(CFG.win.line)for(let s=0;s<4;s++){const x=lacks(i,s);if(x.length===1)l.push({i,k:'line',s,t:x[0]})}});return l}
/* เรียกหลังทุกการกระทำ คืน true ถ้าจบเกม เตือนครั้งเดียวต่อเรื่องจนกว่าจะหลุดจากสภาพนั้น */
function checkWin(){if(S.phase==='over')return true;const c=champ();if(c){fx('champ',{o:c.i,w:c.k,s:c.s,l:c.l});over(c);return true}
 const l=almost(),id=x=>x.i+x.k+(x.s??''),old=S.near||[];for(const x of l)if(!old.includes(id(x))){fx('near',{o:x.i,w:x.k,s:x.s,t:x.t});news(`ระวัง! ${S.P[x.i].name} เหลืออีก 1 ${x.k==='lm'?'แลนด์มาร์ก':'ช่อง'}จะชนะ`)}S.near=l.map(id);return false}
function over(by){S.phase='over';S.ask=S.debt=S.react=S.ret=null;S.q=[];S.rank=S.P.map((_,i)=>i).sort((a,b)=>(S.P[a].out-S.P[b].out)||net(b)-net(a)||S.P[b].cash-S.P[a].cash);
 const w=S.rank[0];S.win=S.rank.filter(i=>!S.P[i].out&&net(i)===net(w)&&S.P[i].cash===S.P[w].cash);if(by){S.win=[by.i];S.rank=[by.i,...S.rank.filter(i=>i!==by.i)];S.winBy={k:by.k,s:by.s}}say(`${S.win.map(i=>S.P[i].name).join(' และ ')} คือแชมป์ Dice Heroes`)}
/* ผู้ตามท้ายคนเดียว (เสมอไม่นับ) */
const isLast=i=>{const l=S.P.map((_,k)=>k).filter(k=>!S.P[k].out);return l.length>1&&l.every(k=>k===i||net(k)>net(i))};
function next(){const q=cur();if(!q.out){const late=S.mins?part(E.comebackAt):S.t>=5*MIN;charge(q,E.turn+(late&&isLast(S.turn)?E.comeback:0))}
 /* เทิร์นพิเศษจากการ์ดควบคุมเวลา: คนเดิมเล่นต่อ ไม่นับเป็นเทิร์นของเหตุการณ์ */const x=S.extra>0&&!q.out&&!isUp();if(x){S.extra--;S.xt=1}else{S.extra=S.xt=0;evPass();if(checkWin())return;if(isUp())return over();
 do{S.turn=(S.turn+1)%S.P.length;if(S.turn===S.first)S.round++}while(cur().out)}S.tn++;
 const p=cur();S.P.forEach(o=>{o.vold=0;o.combo=0});S.cids=[];p.tc++;p.used=0;if(!x)p.atk=0;for(const k in p.buff)if(!alive(p.buff[k],p))delete p.buff[k];mine(S.turn).forEach(t=>{const w=S.own[t];if(w.boost&&!alive(w.boost,p))delete w.boost});for(const t in S.own)if(S.own[t].off<=S.tn)delete S.own[t].off;for(const t in S.trap)if(S.trap[t].till<=S.tn||S.P[S.trap[t].by].out)delete S.trap[t];
 S.dbl=0;S.again=false;S.flew=0;S.phase=p.lost?'lost':'roll';S.note=p.lost?'ยังติดอยู่ในมิติ จะรอหรือจ่ายค่าเปิดประตู':`${x?'เทิร์นพิเศษ':'ตา'}ของ ${p.name}`;evStart()}

/* ---------- อัปเกรดและพลังพื้นที่ (ระบบการ์ดอยู่ใน cards.js) ---------- */
function upgrade(p,t,c,n=1){if(c){p.cash-=c;spend(p,'up')}S.own[t].l+=n;fx('up',{t,l:S.own[t].l,v:c,n});say(`${p.name} อัปเกรด${T[t].n}เป็น${LV[S.own[t].l]}`)}
function ability(p,t){const x=T[t],v=x.v,w=S.own[t];w.ab=S.round;fx('abil',{t});const a=S.fx,say2=m=>{a.m=m;done(`${p.name} ใช้พลัง${x.n} ${m}`)},pc=Math.round(v*100)+'%';
 if(x.a==='cash'){p.cash+=v;a.v=v;say2(`รับ ${f(v)}`)}
 else if(x.a==='set'){const c=Math.min(SET_MAX,v*mine(S.turn).filter(k=>T[k].g===x.g).length);p.cash+=c;a.v=c;say2(`รับ ${f(c)}`)}
 else if(x.a==='up'){give(p,'up',v);say2(`อัปเกรดครั้งหน้าลด ${pc}`)}
 else if(x.a==='boost'){if(v>=(alive(w.boost,p)?.v||0))w.boost={v,till:p.tc+CFG.buffTurns};say2(`ค่าเช่าที่นี่ครั้งหน้า +${pc}`)}
 else if(x.a==='cut'){give(p,'cut',v);say2(`ค่าเช่าที่จ่ายครั้งหน้าลด ${pc}`)}
 else if(x.a==='draw'){say(`${p.name} ใช้พลัง${x.n} จั่วการ์ด`);draw(p,v)}
 else if(x.a==='step'){give(p,'step',v,CFG.buffTurns,{pm:0});say2(`ทอยครั้งหน้า +${v} แต้ม`)}
 else if(x.a==='pm'){give(p,'step',v,CFG.buffTurns,{pm:1});say2(`ทอยครั้งหน้าเลือกบวกหรือลบ ${v} แต้มได้`)}
 else if(x.a==='energy'){const g=charge(p,v);say2(`ได้พลัง ${g}`)}}
const abilText=t=>{const x=T[t],pc=Math.round(x.v*100)+'%';return{cash:`รับ ${f(x.v)}`,set:`รับ ${f(x.v)} ต่อที่ดินในย่านที่คุณครอง (สูงสุด ${f(SET_MAX)})`,up:`อัปเกรดครั้งถัดไปลด ${pc}`,boost:`ค่าเช่าช่องนี้ครั้งถัดไป +${pc}`,cut:`ค่าเช่าที่จ่ายครั้งถัดไปลด ${pc}`,draw:`จั่วการ์ด ${x.v} ใบ`,step:`ทอยครั้งถัดไป +${x.v} แต้ม`,pm:`ทอยครั้งถัดไปเลือกบวกหรือลบ ${x.v} แต้ม`,energy:`พลัง +${x.v}`}[x.a]};

/* ---------- ทอยและปรับแต้ม ---------- */
const clampStep=n=>Math.max(CFG.dice.minSteps,Math.min(CFG.dice.maxSteps,n));
const stepsOf=(p,v=0)=>{const b=alive(p.buff.step,p);return clampStep(S.dice[0]+S.dice[1]+(b&&!b.pm?b.v:0)+v-bv(p,'legs'))};
/* ตัวเลือกปรับแต้มหลังทอย จากพลังพื้นที่ */
const shifts=p=>{const b=alive(p.buff.step,p);return b?.pm?[-b.v,b.v]:[]};
/* d = ชุดที่เลือกจากการ์ดควบคุมโชคชะตา */
function throwDice(p,d=[1+R(6),1+R(6)]){S.dice=d;S.rollId++;const two=CFG.dice.doublesAgain&&d[0]===d[1];S.again=two;if(two)S.dbl++;const l=bv(p,'legs');say(`${p.name} ทอยได้ ${d[0]+d[1]}${two?' แต้มคู่':''}${l?` ขาสั่นลด ${l}`:''}`);
 if(shifts(p).length){S.phase='rolled';S.note=`ทอยได้ ${d[0]+d[1]} ปรับแต้มก่อนเดินได้`}else go(p,0)}
function go(p,v){const n=stepsOf(p,v),b=alive(p.buff.step,p);if(b&&(!b.pm||v))delete p.buff.step;const l=bv(p,'legs');if(l){delete p.buff.legs;fx('shaky',{v:l})}
 bossHit(p,S.dice[0]+S.dice[1]);
 if(S.again&&S.dbl>=CFG.dice.doublesTrap)return sendLost(p,`แต้มคู่ ${S.dbl} ครั้งติด ${p.name} เร็วจนหลุดมิติ`);walk(p,n)}

/* ---------- ทุกการกระทำในเกมผ่านฟังก์ชันนี้จุดเดียว คืน false ถ้าทำไม่ได้ (กันกดซ้ำ) ---------- */
function act(a,v){if(!S||S.phase==='over')return false;const p=cur(),i=p.pos,t=T[i],ph=S.phase;
 if(a==='timeout')return act(...safe());
 if(ph==='react'){if(!(a==='counter'&&answer(v)||a==='pass'&&answer()))return false}
 else if(a==='use'){if(!playCard(p,v))return false}
 else if(a==='debug'){return debugGive(p,v)}
 else if(a==='set'&&ph==='sets'&&S.sets[v]){const d=S.sets[v];S.sets=null;throwDice(p,d)}
 else if(a==='roll'&&ph==='roll')throwDice(p);
 else if(a==='go'&&ph==='rolled')go(p,0);
 else if(a==='strike'&&strikeOk(p))strike(p);
 else if(a==='keep'&&keepOk(p)){const k=S.ev.d[S.turn],c=keepCost(k);p.cash-=c;toPot(c);delete S.ev.d[S.turn];fx('keep',{t:k,v:c});news(`${p.name} จ่าย ${f(c)} เก็บ${T[k].n}ไว้`)}
 else if(a==='shift'&&ph==='rolled'&&shifts(p).includes(v))go(p,v);
 else if(a==='pick'&&ph==='ask'&&S.ask.tiles.includes(v)){S.ask=null;p.cash-=CFG.station.plus;upgrade(p,v,0);done()}
 else if(a==='back'&&ph==='ask'){const o=S.ask.from;S.ask=null;S.phase=o;S.note='เลือกอีกครั้ง'}
 else if(a==='yes'&&ph==='buy'&&!S.own[i]&&p.cash>=buyCost(p,i)){const c=buyCost(p,i);p.cash-=c;spend(p,'buy');S.own[i]={o:S.turn,l:0};fx('buy',{t:i,v:c});done(`${p.name} ซื้อ${t.n}${full(t.g,S.turn)?` ครบ${GN[t.g]} ค่าเช่า ×${CFG.rent.district}`:''}`)}
 else if(a==='up'&&ph==='own'&&[1,2,3].includes(v??=1)&&mayUp(p,i,false,v)){upgrade(p,i,upCost(p,i,v),v);done()}
 else if(a==='abil'&&ph==='own'&&mayAbil(i))ability(p,i);
 else if(a==='yes'&&ph==='take'&&mayBuyout(p,i)){const c=buyout(i);hitOn(S.own[i].o);seize(p,i,c,1);done()}
 else if(a==='no'&&['buy','own','take','wheel'].includes(ph))done(ph==='wheel'?`${p.name} จอดยานพักก่อน`:'');
 else if(a==='tile'&&ph==='wheel'&&v!==FLY&&T[v]){S.flew=1;say(`${p.name} บินไปลง${T[v].n}`);glide(p,(v-i+N)%N)}
 else if(a==='drop'&&ph==='discard'&&p.hand.includes(v)){p.hand.splice(p.hand.indexOf(v),1);full3(p)||done(`${p.name} ทิ้งการ์ด 1 ใบ`)}
 else if(a==='fee'&&ph==='station')pay(p,CFG.station.fee,-1);
 else if(a==='plus'&&ph==='station'&&mayPlus(p)){if(t.k==='fix'){S.ask={k:'fix',tiles:growable(p),from:'station'};S.phase='ask';S.note='เลือกตึกที่จะอัปเกรด'}else{p.cash-=CFG.station.plus;const g=charge(p,CFG.station.charge);fx('abil',{t:i,v:-CFG.station.plus,m:`จ่าย ${f(CFG.station.plus)} ได้พลัง +${g}`});done(`${p.name} ชาร์จพลัง +${g}`)}}
 else if(a==='bail'&&ph==='lost'&&p.cash>=CFG.money.bail){p.cash-=CFG.money.bail;toPot(CFG.money.bail);fx('fee',{v:CFG.money.bail,b:1});p.lost=0;S.phase='roll';say(`${p.name} เปิดประตูมิติ กลับมาแล้ว`)}
 else if(a==='stay'&&ph==='lost'){p.lost=0;done(`${p.name} นั่งรอ 1 เทิร์น`)}
 else if(a==='tile'&&ph==='debt'&&S.own[v]?.o===S.turn){p.cash+=sellv(v);fx('sell',{t:v,v:sellv(v)});say(`${p.name} ขาย${T[v].n}ได้ ${f(sellv(v))}`);delete S.own[v];const d=S.debt;if(p.cash>=d.amt)pay(p,d.amt,d.to,d.kind);else S.note=`ยังขาดอีก ${f(d.amt-p.cash)} แตะตึกเพื่อขายต่อ`}
 else if(a==='auto'&&ph==='debt'){while(S.phase==='debt')act('tile',mine(S.turn)[0])}
 else if(a==='next'&&ph==='end'){if(S.again&&!p.out&&!isUp()){S.again=false;S.phase='roll';S.note=`${p.name} ได้ทอยอีกครั้ง`}else next()}
 else return false;
 runQ();if(S.hits.length&&!S.q.length&&!['react','over'].includes(S.phase))comboUp(p);checkWin();return true}
/* หมดเวลาตัดสินใจ: เลือกทางปลอดภัย ไม่ซื้อ ไม่อัปเกรด */
const safe=()=>{const p=cur();switch(S.phase){case'react':return['pass'];case'sets':return['set',0];case'lost':return['stay'];case'rolled':return['go'];case'discard':return['drop',p.hand.at(-1)];case'station':return['fee'];
 case'ask':return['back'];case'debt':return['auto'];case'end':return['next'];case'roll':return['roll'];default:return['no']}};
