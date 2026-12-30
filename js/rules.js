/* ---------- กติกา V2 ----------
   ตัวเลขทั้งหมดอยู่ใน config.js ไฟล์นี้ไม่แตะหน้าจอ ทุกการเปลี่ยนสถานะผ่าน act() และเวลาผ่าน advance()
   S.phase: lost, roll, rolled, rent, buy, own, take, wheel, card, discard, station, ask, debt, end, over
   เลเวลเก็บเป็นดัชนี l 0–3 = LV1–LV4 */
const LV=['LV1','LV2','LV3','แลนด์มาร์ก'],TOP=LV.length-1,E=CFG.energy;
let S=null;
const cur=()=>S.P[S.turn],mine=i=>Object.keys(S.own).map(Number).filter(t=>S.own[t].o===i).sort((a,b)=>T[a].p-T[b].p);
const say=m=>{S.note=m;S.log.unshift(m);S.log.length=Math.min(S.log.length,8)};
/* ลงบันทึกโดยไม่ทับคำถามที่ผู้เล่นกำลังตอบ */const news=m=>{const n=S.note;say(m);S.note=n};
const done=m=>{if(m)say(m);S.phase='end'};
const HP=p=>HERO[p.ch]||{p:{},a:{},u:{}},card=k=>CARDS.findIndex(c=>c.k===k),has=(p,k)=>p.hand.includes(card(k));
const rivals=()=>S.P.map((_,i)=>i).filter(i=>i!==S.turn&&!S.P[i].out);
const ev=k=>S.ev?.k===k?S.ev:null,evv=k=>ev(k)?EVENTS.find(x=>x.k===k).v:0;
/* บัฟ: p.buff[ชนิด] = {v, till} ชนิดเดียวกันไม่ซ้อน ใช้ค่าสูงกว่า till = เทิร์นที่เท่าไรของเจ้าของ (null = จนกว่าจะใช้) */
const alive=(b,p)=>b&&(b.till==null||p.tc<=b.till)?b:null,bv=(p,k)=>alive(p.buff[k],p)?.v||0;
const give=(p,k,v,turns=CFG.buffTurns,x={})=>{if(v>=bv(p,k))p.buff[k]={v,till:turns==null?null:p.tc+turns,...x}};
/* ส่วนลดชนิดเดียวกันใช้ค่าสูงสุด บัฟหมดไปเมื่อเป็นตัวที่ได้ใช้จริงเท่านั้น */
const best=(p,k,...o)=>Math.max(bv(p,k),...o),spend=(p,k,...o)=>{if(p.buff[k]&&bv(p,k)>Math.max(0,...o))delete p.buff[k]};

/* ---------- ราคา ---------- */
const up=t=>T[t].u,worth=t=>T[t].p+S.own[t].l*up(t),sellv=t=>Math.round(worth(t)*CFG.sell);
const net=i=>S.P[i].cash+mine(i).reduce((a,t)=>a+worth(t),0)-(S.debt&&i===S.turn?S.debt.amt:0);
const buyCost=(p,t)=>Math.round(T[t].p*(1-best(p,'buy',evv('crash')))),upCost=(p,t)=>Math.round(up(t)*(1-best(p,'up',HP(p).p.up||0,evv('festival'))));
const takeCost=(p,t)=>Math.round(worth(t)*CFG.takeover.price*(1-(HP(p).p.take||0)));
const full=(g,i)=>T.every((x,t)=>x.g!==g||S.own[t]?.o===i);
const limit=()=>S.mins*MIN,part=x=>S.mins>0&&S.t>=limit()*x,phaseNo=()=>S.mins?CFG.phases.filter(x=>S.t>=limit()*x.at).length-1:0,isRush=()=>part(CFG.phases.at(-1).at),isUp=()=>part(1);
const isOff=t=>S.own[t]?.off>S.tn||ev('villain')?.g===T[t].g;
/* ค่าเช่า = ฐาน × ครบย่าน × เหตุการณ์ × โค้งสุดท้าย × โบนัสเจ้าของ แล้วค่อยหักส่วนลดของคนจ่าย */
const rentOf=(t,p)=>{const w=S.own[t],o=S.P[w.o];if(isOff(t))return 0;
 const r=T[t].r[w.l]*(full(T[t].g,w.o)?CFG.rent.district:1)*(1+evv('boom'))*(isRush()?1+CFG.rush.rent:1)*(1+Math.max(alive(w.boost,o)?.v||0,bv(o,'recv')));
 return Math.round(r*(1-(p?best(p,'cut',HP(p).p.cut||0):0)))};

/* ---------- เริ่มเกม ---------- */
function newGame(seats,mins=CFG.time.minutes,cash=CFG.money.start,prompt=CFG.time.prompt){
 S={v:CFG.version,gid:Date.now()+'-'+R(1e6),seq:0,mins,prompt,t:0,evn:0,ev:null,P:seats.slice(0,CFG.players.max).map(x=>({id:x.id,name:x.name,ch:x.ch,bot:!!x.bot,cash,pos:0,en:E.start,hand:[],buff:{},tc:0,lost:0,mute:0,took:0,used:0,played:0,vold:0,out:false})),
  own:{},turn:0,round:1,tn:0,pot:CFG.money.pot,phase:'roll',dice:[3,5],rollId:0,dbl:0,again:false,deck:[],trash:[],log:[],note:'',mv:null,fx:null,cards:null,ask:null,debt:null};
 S.turn=S.first=R(S.P.length);S.deck=shuffle(CARDS.map((_,i)=>i));cur().tc=1;say(`${cur().name} ได้เริ่มก่อน`)}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
/* fx = เหตุการณ์ล่าสุดให้ฉากกับเสียงเล่นตาม t ช่อง, p ผู้เล่น */
const fx=(k,x={})=>S.fx={id:(S.fx?.id||0)+1,k,p:S.turn,...x};
const charge=(p,n)=>{const a=p.en;p.en=Math.max(0,Math.min(E.max,p.en+n));return p.en-a};

/* ---------- เวลาและเหตุการณ์ทั่วเมือง ----------
   หน้าจอเป็นคนบอกว่าเวลาผ่านไปเท่าไร คืน true ถ้ามีอะไรเปลี่ยนจนต้องส่งสถานะ */
function advance(ms){if(!S||S.phase==='over')return false;const a=S.t;S.t+=Math.max(0,Math.round(ms));let ch=false;
 if(S.mins){const r=limit()*CFG.phases.at(-1).at;if(a<r&&S.t>=r){news(`โค้งสุดท้าย! ค่าเช่าทุกที่ +${CFG.rush.rent*100}%`);fx('rush');ch=true}if(a<limit()&&S.t>=limit()){news('หมดเวลา เล่นเทิร์นนี้ให้จบแล้วนับทรัพย์สิน');fx('timeup');ch=true}}
 return ch}
/* อีกกี่มิลลิวินาทีจะมีอะไรเปลี่ยน */
const nextBeat=()=>{const l=S.mins?[limit()*CFG.phases.at(-1).at,limit()].filter(x=>x>S.t):[];return l.length?Math.min(...l)-S.t:Infinity};
/* เหตุการณ์นับเป็นเทิร์น ไม่นับเวลา: S.ev.q คือคนที่ยังไม่ได้เล่นในเหตุการณ์นี้ จบเมื่อทุกคนได้เล่นเท่ากัน จะรอหรือลากเวลาก็ไม่ได้เปรียบ */
function evPass(){if(!S.ev)return;const q=[...S.ev.q||[]],k=q.indexOf(S.turn);if(k>=0)q.splice(k,1);S.ev.q=q.filter(i=>!S.P[i].out);if(!S.ev.q.length){say(`${EVENTS.find(x=>x.k===S.ev.k).n} จบแล้ว`);S.ev=null}}
function evStart(){const n=Math.floor(S.t/CFG.events.every);if(S.ev||n<=S.evn)return;S.evn=n;const x=EVENTS[R(EVENTS.length)],g=x.k==='villain'?Object.keys(GN)[R(7)]:null,q=[];
 for(let r=0;r<CFG.events.turns;r++)for(let i=0;i<S.P.length;i++){const k=(S.turn+i)%S.P.length;if(!S.P[k].out)q.push(k)}S.ev={k:x.k,g,q};news(`${x.n}! ${g?GN[g]:''}${x.d}`);fx('event',{e:x.k,g})}

/* ---------- เดินและหยุดช่อง ---------- */
const salary=p=>HP(p).p.salary||CFG.money.salary;
/* เดินปกติ รับเงินเมื่อผ่านหรือหยุดจุดเริ่ม */
function walk(p,n){const path=[];let got=0;for(let i=0;i<n;i++){p.pos=(p.pos+1)%N;path.push(p.pos);if(p.pos===0){got=salary(p);p.cash+=got}}
 S.mv={id:S.seq+1,pid:p.id,path};if(got)say(`${p.name} ผ่านจุดเริ่ม รับ ${f(got)}`);land(p,!!got)}
/* เคลื่อนที่ด้วยพลังหรือการ์ด ไม่รับเงินจุดเริ่ม แล้วทำงานช่องปลายทางครั้งเดียว */
function glide(p,n){const d=Math.sign(n),path=[];for(let i=0;i<Math.abs(n);i++){p.pos=(p.pos+d+N)%N;path.push(p.pos)}S.mv={id:S.seq+1,pid:p.id,path};land(p)}
function sendLost(p,m){S.again=false;p.pos=LOST;p.lost=1;S.mv=null;done(m||`${p.name} หลุดมิติ ตาหน้าต้องรอหรือจ่ายเปิดประตู`)}
const mayUp=(p,t,free)=>S.own[t]?.o===S.P.indexOf(p)&&S.own[t].l<TOP&&(free||p.cash>=upCost(p,t));
const mayAbil=t=>S.own[t].ab!==S.round;
function land(p,got){const i=p.pos,t=T[i],w=S.own[i];
 if(t.k==='prop'){
  if(!w){const c=buyCost(p,i);if(p.cash>=c){S.phase='buy';S.note=`${t.n} ยังว่าง ซื้อไหม`}else done(`${p.name} เงินไม่พอซื้อ${t.n}`)}
  else if(w.o===S.turn){if(mayUp(p,i)||mayAbil(i)){S.phase='own';S.note=`${t.n}ของคุณ เลือกอัปเกรดหรือใช้พลังพื้นที่`}else done(`${p.name} แวะตรวจ${t.n}ของตัวเอง`)}
  else rent(p)}
 else if(t.k==='card')draw(1);
 else if(t.k==='fix'||t.k==='bolt'){S.phase='station';S.note=t.k==='fix'?'จ่ายค่าบำรุงเมือง หรือจ่ายเพิ่มเพื่ออัปเกรดตึก':'จ่ายค่าไฟ หรือจ่ายเพิ่มเพื่อชาร์จพลัง';if(!mayPlus(p))pay(p,CFG.station.fee,-1)}
 else if(t.k==='lost')sendLost(p);
 else if(t.k==='wheel'){if(S.flew)done(`${p.name} พักที่ฐานบิน`);else{S.phase='wheel';S.note='ยานพร้อมบิน แตะช่องไหนก็ได้เพื่อไปลง'}}
 else if(t.k==='stage'){const x=S.pot;S.pot=CFG.money.pot;p.cash+=x;done(`${p.name} คว้ารางวัลกองกลาง ${f(x)}`)}
 else done(got?'':`${p.name} แวะที่จุดเริ่ม`)}
const mayPlus=p=>p.cash>=CFG.station.plus&&(T[p.pos].k==='bolt'?p.en<E.max:mine(S.turn).some(t=>S.own[t].l<TOP));

/* ---------- ค่าเช่า จ่ายเงิน ล้มละลาย ---------- */
const guards=p=>{const l=[];if(!p.played&&has(p,'shield'))l.push('shield');if(skillOk(p,1,'rent'))l.push('a');if(skillOk(p,2,'rent'))l.push('u');return l};
function rent(p){const i=p.pos,w=S.own[i];if(isOff(i))return done(`${T[i].n} เก็บค่าเช่าไม่ได้ตอนนี้ ${p.name} รอดไป`);
 if(alive(p.buff.guard,p)){delete p.buff.guard;fx('shield',{t:i});return done(`โล่ของ ${p.name} กันค่าเช่า${T[i].n}ไว้ทั้งหมด`)}
 if(S.phase!=='rent'&&guards(p).length){S.phase='rent';S.note=`ค่าเช่า${T[i].n} ${f(rentOf(i,p))} จะป้องกันไหม`;return}
 pay(p,rentOf(i,p),w.o,'rent')}
function pay(p,amt,to,kind){
 if(p.cash>=amt){p.cash-=amt;if(to>=0)S.P[to].cash+=amt;else S.pot+=amt;S.debt=null;
  if(kind==='rent'){const t=p.pos,w=S.own[t],o=S.P[to];spend(p,'cut',HP(p).p.cut||0);if(w){const b=alive(w.boost,o)?.v||0,r=bv(o,'recv');if(b>r)delete w.boost;else if(r)delete o.buff.recv}
   charge(p,E.rentPaid);done(`${p.name} จ่ายค่าเช่า ${f(amt)} ให้ ${o.name}`);if(w&&mayTake(p,t)&&skillOk(p,1,'take')){S.phase='take';S.note=`ซื้อกิจการ${T[t].n}ต่อจาก ${o.name} ไหม`}}
  else done(`${p.name} จ่าย ${f(amt)} เข้ากองกลาง`);return}
 const all=mine(S.turn).reduce((a,t)=>a+sellv(t),p.cash);
 if(all>=amt){S.debt={amt,to,kind};S.phase='debt';S.note=`ต้องจ่าย ${f(amt)} แต่เงินไม่พอ แตะตึกของคุณเพื่อขายคืนครึ่งราคา`;return}
 if(to>=0)S.P[to].cash+=all;else S.pot+=all;mine(S.turn).forEach(t=>delete S.own[t]);S.trash.push(...p.hand);p.hand=[];p.buff={};p.cash=0;p.out=true;S.again=false;S.debt=null;done(`${p.name} ล้มละลาย ออกจากเกม`);
 if(S.P.filter(x=>!x.out).length<2)over()}
const mayTake=(p,t,far)=>{const w=S.own[t];return !!w&&w.o!==S.P.indexOf(p)&&w.l<=CFG.takeover.maxLevel&&p.took<CFG.takeover.perGame&&p.cash>=takeCost(p,t)};
function takeOver(p,t){const c=takeCost(p,t),w=S.own[t],o=S.P[w.o];p.cash-=c;o.cash+=c;p.took++;S.own[t]={o:S.turn,l:w.l};fx('take',{t});say(`${p.name} ซื้อกิจการ${T[t].n}จาก ${o.name} ราคา ${f(c)}`)}

/* ---------- จบเกม ---------- */
function over(){S.phase='over';S.ask=S.cards=S.debt=null;S.rank=S.P.map((_,i)=>i).sort((a,b)=>(S.P[a].out-S.P[b].out)||net(b)-net(a)||S.P[b].cash-S.P[a].cash);
 const w=S.rank[0];S.win=S.rank.filter(i=>!S.P[i].out&&net(i)===net(w)&&S.P[i].cash===S.P[w].cash);say(`${S.win.map(i=>S.P[i].name).join(' และ ')} ครองเมือง Meridian`)}
/* ผู้ตามท้ายคนเดียว (เสมอไม่นับ) */
const isLast=i=>{const l=S.P.map((_,k)=>k).filter(k=>!S.P[k].out);return l.length>1&&l.every(k=>k===i||net(k)>net(i))};
function next(){const q=cur();if(!q.out){const late=S.mins?part(E.comebackAt):S.t>=5*MIN;charge(q,E.turn+evv('overflow')+(late&&isLast(S.turn)?E.comeback:0));q.mute=0}
 evPass();if(isUp())return over();
 do{S.turn=(S.turn+1)%S.P.length;if(S.turn===S.first)S.round++}while(cur().out);S.tn++;
 const p=cur();S.P.forEach(o=>o.vold=0);p.tc++;p.used=p.played=0;for(const k in p.buff)if(!alive(p.buff[k],p))delete p.buff[k];mine(S.turn).forEach(t=>{const w=S.own[t];if(w.boost&&!alive(w.boost,p))delete w.boost});for(const t in S.own)if(S.own[t].off<=S.tn)delete S.own[t].off;
 S.dbl=0;S.again=false;S.flew=0;S.proc=0;S.phase=p.lost?'lost':'roll';S.note=p.lost?'ยังติดอยู่ในมิติ จะรอหรือจ่ายค่าเปิดประตู':`ตาของ ${p.name}`;evStart()}

/* ---------- การ์ดภารกิจ ---------- */
function drawOne(){if(!S.deck.length){S.deck=shuffle(S.trash);S.trash=[]}return S.deck.pop()}
function draw(n){S.cards=[];for(let i=0;i<n;i++){const c=drawOne();if(c!=null)S.cards.push(c)}if(!S.cards.length){S.cards=null;return done('ไม่มีการ์ดเหลือในกอง')}S.phase='card';S.note=n>1?'เลือกเก็บ 1 ใบ อีกใบคืนกอง':`${cur().name} เปิดการ์ดภารกิจ`}
function takeCard(p,id){const c=CARDS[id];S.cards.filter(x=>x!==id).forEach(x=>S.deck.splice(R(S.deck.length+1),0,x));S.cards=null;fx('card',{c:c.c});
 if(c.c==='tac'||c.c==='dis'){p.hand.push(id);if(p.hand.length>CFG.hand){S.phase='discard';S.note='การ์ดเต็มมือ เลือกทิ้ง 1 ใบ';return}return done(`${p.name} เก็บการ์ด${c.n}`)}
 S.trash.push(id);const m=`${p.name}: ${c.n}`;
 if(c.k==='fund'){p.cash+=c.v;done(`${m} รับ ${f(c.v)}`)}
 else if(c.k==='invest'){give(p,'buy',c.v,null);done(`${m} ซื้อครั้งหน้าลด ${c.v*100}%`)}
 else if(c.k==='team'){const l=mine(S.turn).filter(t=>mayUp(p,t,true));l.length?ask('team',{tiles:l},'เลือกตึกที่จะอัปเกรดฟรี'):done(`${m} แต่ยังไม่มีตึกให้อัปเกรด`)}
 else if(c.k==='villain'){const n=mine(S.turn).length;say(m);n?pay(p,Math.round(n*c.v*(1-(HP(p).p.cardLoss||0))),-1):done(`${m} แต่ไม่มีตึกให้ซ่อม รอดไป`)}
 else if(c.k==='blast'){const x=-charge(p,-c.v);done(`${m} เสียพลัง ${x}`)}
 else if(c.k==='vortex')sendLost(p,`${m} ถูกส่งไปหลุดมิติ`)}
/* ใช้การ์ดในมือได้ไหมในช่วงนี้ */
const cardOk=(p,id)=>{const k=CARDS[id]?.k;if(!p.hand.includes(id)||p.played)return false;
 if(k==='reroll')return S.phase==='rolled';if(k==='shield')return S.phase==='rent';if(S.phase!=='roll')return false;
 return k==='blackout'?rivalTiles().length>0:k==='portal'||rivals().length>0};
const rivalTiles=()=>Object.keys(S.own).map(Number).filter(t=>S.own[t].o!==S.turn&&!(S.own[t].off>S.tn));
const useCard=(p,id)=>{p.hand.splice(p.hand.indexOf(id),1);S.trash.push(id);p.played=1};

/* ---------- สกิลฮีโร่ ----------
   skillOk(p, 1 สกิล | 2 ท่าไม้ตาย, ช่วง) บอกว่ากดได้ไหม พลังหักตอนยืนยันเป้าหมาย */
const skillCost=n=>n===1?E.active:E.ultimate,WHEN={drone:['roll'],free:['roll'],cut:['roll','rent'],guard:['roll','rent'],take:['take'],farTake:['roll'],pm:['rolled'],total:['roll'],cash:['roll'],recv:['roll'],mute:['roll'],swap:['roll']};
function skillOk(p,n,ph=S.phase){const s=HP(p)[n===1?'a':'u'],k=s?.k;if(!k||p.used||p.en<skillCost(n)||n===1&&p.mute||!WHEN[k].includes(ph))return false;const i=S.P.indexOf(p);
 if(k==='drone'||k==='free')return mine(i).some(t=>mayUp(p,t,k==='free'));if(k==='farTake')return Object.keys(S.own).some(t=>mayTake(p,+t));if(k==='take')return mayTake(p,p.pos);
 if(k==='mute')return rivals().some(j=>!S.P[j].mute);return true}
const useSkill=(p,n)=>{p.en-=skillCost(n);p.used=1};
function ask(k,x,note,from){S.ask={k,...x,from};S.phase='ask';S.note=note}
function skill(p,n){const s=HP(p)[n===1?'a':'u'],k=s.k,me=S.turn,own=mine(me);
 if(k==='drone')ask(k,{n,tiles:own.filter(t=>mayUp(p,t))},'เลือกตึกที่จะส่งโดรนไปอัปเกรด','roll');
 else if(k==='free')ask(k,{n,tiles:own.filter(t=>mayUp(p,t,true))},'แปลงร่าง! เลือกตึกที่จะอัปเกรดฟรี','roll');
 else if(k==='farTake')ask(k,{n,tiles:Object.keys(S.own).map(Number).filter(t=>mayTake(p,t))},'เลือกกิจการคู่แข่งที่จะซื้อ','roll');
 else if(k==='total')ask(k,{n,nums:[2,3,4,5,6,7,8,9,10,11,12]},'เลือกผลรวมลูกเต๋า','roll');
 else if(k==='mute')ask(k,{n,players:rivals().filter(j=>!S.P[j].mute)},'ปิดสกิลของใคร 1 เทิร์น','roll');
 else if(k==='swap')ask(k,{n,players:rivals()},'สลับตำแหน่งกับใคร','roll');
 else{useSkill(p,n);fx('skill',{n});
  if(k==='cash'){p.cash+=s.v;say(`${p.name} เรียกเงินทุน ${f(s.v)}`)}
  if(k==='recv'){give(p,'recv',s.v);say(`${p.name} จะรับค่าเช่าครั้งถัดไปเพิ่ม ${s.v*100}%`)}
  if(k==='cut'){give(p,'cut',s.v);say(`${p.name} ตั้งโล่ ค่าเช่าครั้งถัดไปลด ${s.v*100}%`)}
  if(k==='guard'){give(p,'guard',1,s.turns-1);say(`${p.name} กางโล่เต็มกำลัง กันค่าเช่าได้ 1 ครั้งใน ${s.turns} เทิร์น`)}}}
/* ผู้เล่นเลือกเป้าหมายแล้ว */
const RUN={
 drone(p,t,a){const c=upCost(p,t);useSkill(p,a.n);upgrade(p,t,c);back()},
 free(p,t,a){useSkill(p,a.n);p.vold=1;upgrade(p,t,0);S.note=S.log[0]=`${p.name} แปลงร่างเป็น The Ziger Vold อัปเกรด${T[t].n}ฟรี`;back()},
 farTake(p,t,a){useSkill(p,a.n);takeOver(p,t);back()},
 total(p,v,a){useSkill(p,a.n);const x=v===12?6:v%2?Math.floor(v/2):v/2+1>6||v===2?v/2:v/2-1;S.dice=[x,v-x];S.rollId++;S.again=false;fx('skill',{n:2});say(`${p.name} เร่งความเร็วแสง เลือกเดิน ${v} ช่อง`);walk(p,v)},
 mute(p,j,a){useSkill(p,a.n);S.P[j].mute=1;fx('mute',{o:j});say(`${p.name} ปิดสกิลของ ${S.P[j].name} 1 เทิร์น`);back()},
 swap(p,j,a){useSkill(p,a.n);swapPos(p,j);back()},
 team(p,t){upgrade(p,t,0);done()},
 fix(p,t){p.cash-=CFG.station.plus;upgrade(p,t,0);done()},
 portal(p,n,a){useCard(p,a.id);S.again=false;S.dbl=0;say(`${p.name} เปิดประตูมิติ ${n>0?'เดินหน้า':'ถอยหลัง'} ${Math.abs(n)} ช่อง`);glide(p,n)},
 blackout(p,t,a){useCard(p,a.id);S.own[t].off=S.tn+S.P.filter(x=>!x.out).length;fx('off',{t});say(`${p.name} ทำให้${T[t].n}ไฟดับ เก็บค่าเช่าไม่ได้ 1 รอบ`);back()},
 hack(p,j,a){useCard(p,a.id);const x=-charge(S.P[j],-CARDS[a.id].v);fx('mute',{o:j});say(`${p.name} แฮกพลังของ ${S.P[j].name} ลด ${x}`);back()},
 warp(p,j,a){useCard(p,a.id);swapPos(p,j);back()}};
const back=()=>{S.ask=null;S.phase='roll'};
/* สลับที่ ไม่รับเงินจุดเริ่ม และไม่ทำงานช่องปลายทาง */
function swapPos(p,j){const o=S.P[j];[p.pos,o.pos]=[o.pos,p.pos];S.mv=null;fx('swap',{o:j});say(`${p.name} สลับตำแหน่งกับ ${o.name}`)}
function upgrade(p,t,c){if(c){p.cash-=c;spend(p,'up',HP(p).p.up||0,evv('festival'))}S.own[t].l++;say(`${p.name} อัปเกรด${T[t].n}เป็น${LV[S.own[t].l]}`)}
function ability(p,t){const x=T[t],v=x.v,w=S.own[t];w.ab=S.round;fx('abil',{t});const say2=m=>done(`${p.name} ใช้พลัง${x.n} ${m}`),pc=Math.round(v*100)+'%';
 if(x.a==='cash'){p.cash+=v;say2(`รับ ${f(v)}`)}
 else if(x.a==='set'){const c=Math.min(SET_MAX,v*mine(S.turn).filter(k=>T[k].g===x.g).length);p.cash+=c;say2(`รับ ${f(c)}`)}
 else if(x.a==='up'){give(p,'up',v);say2(`อัปเกรดครั้งหน้าลด ${pc}`)}
 else if(x.a==='boost'){if(v>=(alive(w.boost,p)?.v||0))w.boost={v,till:p.tc+CFG.buffTurns};say2(`ค่าเช่าที่นี่ครั้งหน้า +${pc}`)}
 else if(x.a==='cut'){give(p,'cut',v);say2(`ค่าเช่าที่จ่ายครั้งหน้าลด ${pc}`)}
 else if(x.a==='draw'){say(`${p.name} ใช้พลัง${x.n} จั่วการ์ด`);draw(v)}
 else if(x.a==='step'){give(p,'step',v,CFG.buffTurns,{pm:0});say2(`ทอยครั้งหน้า +${v} แต้ม`)}
 else if(x.a==='pm'){give(p,'step',v,CFG.buffTurns,{pm:1});say2(`ทอยครั้งหน้าเลือกบวกหรือลบ ${v} แต้มได้`)}
 else if(x.a==='energy'){const g=charge(p,v);say2(`ได้พลัง ${g}`)}}
const abilText=t=>{const x=T[t],pc=Math.round(x.v*100)+'%';return{cash:`รับ ${f(x.v)}`,set:`รับ ${f(x.v)} ต่อที่ดินในย่านที่คุณครอง (สูงสุด ${f(SET_MAX)})`,up:`อัปเกรดครั้งถัดไปลด ${pc}`,boost:`ค่าเช่าช่องนี้ครั้งถัดไป +${pc}`,cut:`ค่าเช่าที่จ่ายครั้งถัดไปลด ${pc}`,draw:x.v>1?'จั่วการ์ด 2 ใบ เลือก 1':'จั่วการ์ด 1 ใบ',step:`ทอยครั้งถัดไป +${x.v} แต้ม`,pm:`ทอยครั้งถัดไปเลือกบวกหรือลบ ${x.v} แต้ม`,energy:`พลัง +${x.v}`}[x.a]};

/* ---------- ทอยและปรับแต้ม ---------- */
const clampStep=n=>Math.max(CFG.dice.minSteps,Math.min(CFG.dice.maxSteps,n));
const stepsOf=(p,v=0)=>{const b=alive(p.buff.step,p);return clampStep(S.dice[0]+S.dice[1]+evv('storm')+(b&&!b.pm?b.v:0)+v)};
/* ตัวเลือกปรับแต้มหลังทอย: จากพลังพื้นที่ก่อน แล้วจากสกิล */
const shifts=p=>{const b=alive(p.buff.step,p),o={};if(b?.pm)o[b.v]=o[-b.v]='buff';if(skillOk(p,1,'rolled')){const v=HP(p).a.v;for(const x of[-v,v])o[x]??='skill'}return o};
const canReroll=p=>S.proc?'proc':!p.played&&has(p,'reroll')?'card':'';
function throwDice(p,first){const d=[1+R(6),1+R(6)];S.dice=d;S.rollId++;const two=CFG.dice.doublesAgain&&d[0]===d[1];if(!first&&S.again)S.dbl--;S.again=two;if(two)S.dbl++;
 S.proc=first&&HP(p).p.reroll&&RNG()<HP(p).p.reroll?1:0;say(`${p.name} ทอยได้ ${d[0]+d[1]}${two?' แต้มคู่':''}`);
 if(canReroll(p)||Object.keys(shifts(p)).length){S.phase='rolled';S.note=`ทอยได้ ${d[0]+d[1]} ${S.proc?'สายฟ้าให้สิทธิ์ทอยใหม่':'ปรับแต้มก่อนเดินได้'}`}else go(p,0)}
function go(p,v){const n=stepsOf(p,v),b=alive(p.buff.step,p);if(b&&(!b.pm||shifts(p)[v]==='buff'))delete p.buff.step;S.proc=0;
 if(S.again&&S.dbl>=CFG.dice.doublesTrap)return sendLost(p,`แต้มคู่ ${S.dbl} ครั้งติด ${p.name} เร็วจนหลุดมิติ`);walk(p,n)}

/* ---------- ทุกการกระทำในเกมผ่านฟังก์ชันนี้จุดเดียว คืน false ถ้าทำไม่ได้ (กันกดซ้ำ) ---------- */
function act(a,v){if(!S||S.phase==='over')return false;const p=cur(),i=p.pos,t=T[i],ph=S.phase;
 if(a==='timeout')return act(...safe());
 if(a==='roll'&&ph==='roll')throwDice(p,true);
 else if(a==='reroll'&&ph==='rolled'&&canReroll(p)){if(!S.proc)useCard(p,card('reroll'));throwDice(p,false)}
 else if(a==='go'&&ph==='rolled')go(p,0);
 else if(a==='shift'&&ph==='rolled'&&shifts(p)[v]){if(shifts(p)[v]==='skill'){useSkill(p,1);fx('skill',{n:1})}go(p,v)}
 else if(a==='skill'&&ph==='roll'&&skillOk(p,v))skill(p,v);
 else if(a==='use'&&ph==='roll'&&cardOk(p,v)){const k=CARDS[v].k;
  if(k==='portal')ask(k,{id:v,nums:[-5,-4,-3,-2,-1,1,2,3,4,5].filter(n=>Math.abs(n)<=CARDS[v].v)},'ไปทางไหน กี่ช่อง','roll');
  else if(k==='blackout')ask(k,{id:v,tiles:rivalTiles()},'เลือกตึกคู่แข่งที่จะทำให้ไฟดับ','roll');
  else ask(k,{id:v,players:rivals()},k==='hack'?'แฮกพลังของใคร':'สลับตำแหน่งกับใคร','roll')}
 else if(a==='pick'&&ph==='ask'&&(S.ask.tiles||S.ask.players||S.ask.nums).includes(v)){const q=S.ask;S.ask=null;RUN[q.k](p,v,q)}
 else if(a==='back'&&ph==='ask'&&S.ask.from){const o=S.ask.from;S.ask=null;S.phase=o;S.note=o==='roll'?`ตาของ ${p.name}`:'เลือกอีกครั้ง'}
 else if(a==='guard'&&ph==='rent'&&guards(p).includes(v)){
  if(v==='shield'){useCard(p,card('shield'));fx('shield',{t:i});done(`${p.name} ใช้เกราะพลังงาน ไม่เสียค่าเช่า${t.n}`)}else{skill(p,v==='a'?1:2);rent(p)}}
 else if(a==='yes'&&ph==='rent')rent(p);
 else if(a==='yes'&&ph==='buy'&&!S.own[i]&&p.cash>=buyCost(p,i)){p.cash-=buyCost(p,i);spend(p,'buy',evv('crash'));S.own[i]={o:S.turn,l:0};done(`${p.name} ซื้อ${t.n}${full(t.g,S.turn)?` ครบ${GN[t.g]} ค่าเช่า ×${CFG.rent.district}`:''}`)}
 else if(a==='up'&&ph==='own'&&mayUp(p,i)){upgrade(p,i,upCost(p,i));done()}
 else if(a==='abil'&&ph==='own'&&mayAbil(i))ability(p,i);
 else if(a==='yes'&&ph==='take'&&mayTake(p,i)){useSkill(p,1);takeOver(p,i);done()}
 else if(a==='no'&&['buy','own','take','wheel'].includes(ph))done(ph==='wheel'?`${p.name} จอดยานพักก่อน`:'');
 else if(a==='tile'&&ph==='wheel'&&v!==FLY&&T[v]){S.flew=1;say(`${p.name} บินไปลง${T[v].n}`);glide(p,(v-i+N)%N)}
 else if(a==='card'&&ph==='card'&&S.cards.includes(v))takeCard(p,v);
 else if(a==='drop'&&ph==='discard'&&p.hand.includes(v)){p.hand.splice(p.hand.indexOf(v),1);S.trash.push(v);done(`${p.name} ทิ้งการ์ด${CARDS[v].n}`)}
 else if(a==='fee'&&ph==='station')pay(p,CFG.station.fee,-1);
 else if(a==='plus'&&ph==='station'&&mayPlus(p)){if(t.k==='fix')ask('fix',{tiles:mine(S.turn).filter(k=>S.own[k].l<TOP)},'เลือกตึกที่จะอัปเกรด','station');else{p.cash-=CFG.station.plus;const g=charge(p,CFG.station.charge);fx('abil',{t:i});done(`${p.name} ชาร์จพลัง +${g}`)}}
 else if(a==='bail'&&ph==='lost'&&p.cash>=CFG.money.bail){p.cash-=CFG.money.bail;S.pot+=CFG.money.bail;p.lost=0;S.phase='roll';say(`${p.name} เปิดประตูมิติ กลับมาแล้ว`)}
 else if(a==='stay'&&ph==='lost'){p.lost=0;done(`${p.name} นั่งรอ 1 เทิร์น`)}
 else if(a==='tile'&&ph==='debt'&&S.own[v]?.o===S.turn){p.cash+=sellv(v);say(`${p.name} ขาย${T[v].n}ได้ ${f(sellv(v))}`);delete S.own[v];const d=S.debt;if(p.cash>=d.amt)pay(p,d.amt,d.to,d.kind);else S.note=`ยังขาดอีก ${f(d.amt-p.cash)} แตะตึกเพื่อขายต่อ`}
 else if(a==='auto'&&ph==='debt'){while(S.phase==='debt')act('tile',mine(S.turn)[0])}
 else if(a==='next'&&ph==='end'){if(S.again&&!p.out&&!isUp()){S.again=false;S.phase='roll';S.note=`${p.name} ได้ทอยอีกครั้ง`}else next()}
 else return false;
 return true}
/* หมดเวลาตัดสินใจ: เลือกทางปลอดภัย ไม่ซื้อ ไม่อัปเกรด */
const safe=()=>{const p=cur();switch(S.phase){case'lost':return['stay'];case'rolled':return['go'];case'rent':return['yes'];case'card':return['card',S.cards[0]];case'discard':return['drop',p.hand.at(-1)];case'station':return['fee'];
 case'ask':return S.ask.from?['back']:['pick',S.ask.tiles[0]];case'debt':return['auto'];case'end':return['next'];case'roll':return['roll'];default:return['no']}};
