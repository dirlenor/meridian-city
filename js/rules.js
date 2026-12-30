/* ---------- กติกา V2 ----------
   ตัวเลขทั้งหมดอยู่ใน config.js ไฟล์นี้ไม่แตะหน้าจอ ทุกการเปลี่ยนสถานะผ่าน act() และเวลาผ่าน advance()
   S.phase: lost, roll, rolled, rent, buy, own, take, wheel, card, discard, station, stash, ask, debt, end, over
   S.box กล่องปริศนา {ช่อง: คนวาง}, S.trap หลุมกับดัก {ช่อง: คนวาง}, S.got การ์ดที่เพิ่งได้, S.duel ผลดวลล่าสุด, S.fxs เหตุการณ์หลังสุดไม่เกิน 16 อัน (หน้าจอเล่าทีละอันใน story.js)
   เลเวลเก็บเป็นดัชนี l 0–3 = LV1–LV4 */
const LV=['LV1','LV2','LV3','แลนด์มาร์ก'],TOP=LV.length-1,E=CFG.energy;
let S=null;
const cur=()=>S.P[S.turn],mine=i=>Object.keys(S.own).map(Number).filter(t=>S.own[t].o===i).sort((a,b)=>T[a].p-T[b].p);
const say=m=>{S.note=m;S.log.unshift(m);S.log.length=Math.min(S.log.length,8)};
/* ลงบันทึกโดยไม่ทับคำถามที่ผู้เล่นกำลังตอบ */const news=m=>{const n=S.note;say(m);S.note=n};
const done=m=>{if(m)say(m);S.phase='end'};
const HP=p=>HERO[p.ch]||{p:{},a:[{},{}],u:{}},card=k=>CARDS.findIndex(c=>c.k===k);
const rivals=()=>S.P.map((_,i)=>i).filter(i=>i!==S.turn&&!S.P[i].out);
const ev=k=>S.ev?.k===k?S.ev:null,EVT=k=>EVENTS.find(x=>x.k===k);
/* ช่องปลายทางของคนที่ j เมื่อเดิน n ช่อง: ช่วงย้อนศร คนที่ยังไม่ได้เล่นเดินถอยหลัง */
const dir=(j=S.turn)=>ev('reverse')&&(j===S.turn||S.ev.q.includes(j))?-1:1,dest=(pos,n,j=S.turn)=>{const d=dir(j);if(Object.keys(S.trap).length)for(let i=1;i<n;i++){const t=(pos+d*i+N*2)%N;if(caught(t,j))return t}return(pos+d*n+N*2)%N};
/* หลุมกับดักของคนอื่นที่ช่องนี้ */const caught=(t,j)=>S.trap[t]!=null&&S.trap[t]!==j&&!S.P[S.trap[t]].out;
/* บัฟ: p.buff[ชนิด] = {v, till} ชนิดเดียวกันไม่ซ้อน ใช้ค่าสูงกว่า till = เทิร์นที่เท่าไรของเจ้าของ (null = จนกว่าจะใช้) */
const alive=(b,p)=>b&&(b.till==null||p.tc<=b.till)?b:null,bv=(p,k)=>alive(p.buff[k],p)?.v||0;
const give=(p,k,v,turns=CFG.buffTurns,x={})=>{if(v>=bv(p,k))p.buff[k]={v,till:turns==null?null:p.tc+turns,...x}};
/* ส่วนลดชนิดเดียวกันใช้ค่าสูงสุด บัฟหมดไปเมื่อเป็นตัวที่ได้ใช้จริงเท่านั้น */
const best=(p,k,...o)=>Math.max(bv(p,k),...o),spend=(p,k,...o)=>{if(p.buff[k]&&bv(p,k)>Math.max(0,...o))delete p.buff[k]};

/* ---------- ราคา ---------- */
/* สนามยิ่งอัปเกรด ที่ดินทั้งเมืองยิ่งแพง */
const grow=()=>1+CFG.arenaUp*arenaLv(),r100=v=>Math.round(v/100)*100,price=t=>r100(T[t].p*grow()),baseRent=(t,l)=>r100(T[t].r[l]*grow());
const up=t=>T[t].u,worth=t=>r100((T[t].p+S.own[t].l*up(t))*grow()),sellv=t=>Math.round(worth(t)*CFG.sell);
/* หนี้ของ LUX นับในทรัพย์สินด้วย: คนกู้ติดลบ เจ้าหนี้เป็นบวก */
const loanOf=p=>p.buff.loan&&!S.P[p.buff.loan.by].out?p.buff.loan:null;
const net=i=>S.P[i].cash+mine(i).reduce((a,t)=>a+worth(t),0)-(S.debt&&i===S.turn?S.debt.amt:0)-(loanOf(S.P[i])?.v||0)+S.P.reduce((a,q)=>a+(!q.out&&loanOf(q)?.by===i?q.buff.loan.v:0),0);
const buyCost=(p,t)=>Math.round(price(t)*(1-best(p,'buy'))),upCost=(p,t,n=1)=>Math.round(up(t)*n*(1-best(p,'up')));
const takeCost=(p,t,far)=>Math.round(worth(t)*((far?HP(p).u.v:HP(p).a[0].v)||1)),buyout=(t,p)=>Math.round(worth(t)*CFG.takeover.price*(1-(p?bv(p,'buy'):0)));
const full=(g,i)=>T.every((x,t)=>x.g!==g||S.own[t]?.o===i);
const limit=()=>S.mins*MIN,part=x=>S.mins>0&&S.t>=limit()*x,phaseNo=()=>S.mins?CFG.phases.filter(x=>S.t>=limit()*x.at).length-1:0,isRush=()=>part(CFG.phases.at(-1).at),isUp=()=>part(1);
const isOff=t=>S.own[t]?.off>S.tn;
/* ค่าเช่า = ฐาน × ครบย่าน × เหตุการณ์ × โค้งสุดท้าย × โบนัสเจ้าของ แล้วค่อยหักส่วนลดของคนจ่าย */
const rentOf=(t,p)=>{const w=S.own[t],o=S.P[w.o];if(isOff(t))return 0;
 const r=baseRent(t,w.l)*(full(T[t].g,w.o)?CFG.rent.district:1)*(isRush()?1+CFG.rush.rent:1)*(1+Math.max(alive(w.boost,o)?.v||0,alive(w.hype,o)?.v||0));
 return Math.round(r*(1-(p?best(p,'cut'):0)))};
/* ธงของ VEX บนตึกคนอื่น */
const flagOf=t=>{const g=S.own[t]?.flag;return g&&!S.P[g.by].out&&alive(g,S.P[g.by])?g:null};

/* ---------- เริ่มเกม ---------- */
function newGame(seats,mins=CFG.time.minutes,cash=CFG.money.start,prompt=CFG.time.prompt){
 S={v:CFG.version,gid:Date.now()+'-'+R(1e6),seq:0,mins,prompt,t:0,evn:0,evAt:CFG.events.every,ev:null,P:seats.slice(0,CFG.players.max).map(x=>({id:x.id,name:x.name,ch:x.ch,bot:!!x.bot,cash,pos:0,en:E.start,hand:[],buff:{},tc:0,lost:0,used:0,played:0,vold:0,combo:0,ct:0,out:false})),
  own:{},turn:0,round:1,tn:0,pot:CFG.money.pot,fund:0,phase:'roll',dice:[3,5],rollId:0,dbl:0,again:false,deck:[],trash:[],log:[],note:'',mv:null,fx:null,fxs:[],box:{},trap:{},got:null,hits:[],duel:null,cards:null,ask:null,debt:null};
 S.turn=S.first=R(S.P.length);S.deck=shuffle(CARDS.map((_,i)=>i));for(let k=0;k<CFG.combo.hand;k++)for(const p of S.P)p.hand.push(drawOne());cur().tc=1;say(`${cur().name} ได้เริ่มก่อน`)}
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
function pickRain(p,t){const e=ev('rain'),v=e?.r[t];if(!v)return;delete e.r[t];p.cash+=v;fx('rain',{t,v});say(`${p.name} เก็บเงินฝน ${f(v)}`)}
/* เก็บค่าหัว: เดินผ่านหรือใช้ท่าใส่สำเร็จ เทิร์นละครั้ง */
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
 if(x.k==='toss'&&!q.out&&!q.lost){const to=T.map((_,i)=>i).filter(i=>i!==LOST&&i!==q.pos);q.pos=to[R(to.length)];S.mv=null;msg=`จับ ${q.name} เหวี่ยงไป${T[q.pos].n}`}
 fx('bossact',{a:x.k,l,o:x.o,m:msg});say('บอส'+msg)}
function bossLose(){const l=[];S.P.forEach((q,i)=>{if(q.out)return;const m=Math.min(q.cash,BOSS.fine);q.cash-=m;toPot(m);l.push([i,-m])});say('บอสถล่มเมือง ทุกคนจ่ายค่าซ่อมเข้ากองกลาง');S.bossEnd={id:(S.bossEnd?.id||0)+1,win:false,by:-1,l};S.ev=null}
function strike(p){const d=[1+R(6),1+R(6)];charge(p,-BOSS.cost);S.ev.st=S.tn;S.strike={id:(S.strike?.id||0)+1,p:S.turn,d};bossHit(p,d[0]+d[1])}

/* ---------- เดินและหยุดช่อง ---------- */
const salary=p=>{const h=HP(p).p;return CFG.money.salary+(h.interest?Math.min(h.max,Math.round(p.cash*h.interest)):0)};
/* เดินปกติ รับเงินเมื่อผ่านหรือหยุดจุดเริ่ม */
function walk(p,n){const path=[],z=HP(p).p.zap,hit=[],b=ev('bomb'),d=dir();let got=0,met=-1,head=-1,stuck=null;for(let i=0;i<n;i++){p.pos=(p.pos+d+N)%N;path.push(p.pos);pickRain(p,p.pos);
  for(const j of rivals())if(S.P[j].pos===p.pos){if(z&&!hit.includes(j)){hit.push(j);charge(p,-charge(S.P[j],-z))}if(b&&met<0&&(b.o===S.turn||b.o===j))met=j;if(ev('bounty')?.o===j)head=j}
  if(p.pos===0){got=salary(p);p.cash+=got}
  if(caught(p.pos,S.turn)){stuck={t:p.pos,o:S.trap[p.pos]};delete S.trap[p.pos];break}}
 S.mv={id:S.seq+1,pid:p.id,path};if(hit.length){fx('zap',{l:hit});say(`${p.name} วิ่งช็อต ดูดพลังจาก ${hit.map(j=>S.P[j].name).join(' และ ')}`)}
 /* ระเบิดเปลี่ยนมือครั้งเดียวต่อการเดิน */if(met>=0){const from=b.o;b.o=from===S.turn?met:S.turn;fx('pass',{f:from,o:b.o});say(`ระเบิดไปอยู่กับ ${S.P[b.o].name}`)}
 if(head>=0)headhunt(p,head);if(got){fx('salary',{v:got});say(`${p.name} ผ่านจุดเริ่ม รับ ${f(got)}`)}if(stuck){fx('stuck',stuck);say(`${p.name} ตกหลุมของ ${S.P[stuck.o].name} ต้องหยุดที่${T[stuck.t].n}`)}land(p,!!got)}
/* เคลื่อนที่ด้วยพลังหรือการ์ด ไม่รับเงินจุดเริ่ม แล้วทำงานช่องปลายทางครั้งเดียว */
function glide(p,n){const d=Math.sign(n),path=[];for(let i=0;i<Math.abs(n);i++){p.pos=(p.pos+d+N)%N;path.push(p.pos)}S.mv={id:S.seq+1,pid:p.id,path};land(p)}
function sendLost(p,m){fx('lost',{m:m||''});S.again=false;p.pos=LOST;p.lost=1;if(m)S.mv=null;done(m||`${p.name} หลุดมิติ ตาหน้าต้องรอหรือจ่ายเปิดประตู`)}
const banned=p=>!!bv(p,'ban'),growable=p=>banned(p)?[]:mine(S.P.indexOf(p)).filter(t=>S.own[t].l<TOP);
/* n = กี่ขั้นในครั้งเดียว */const mayUp=(p,t,free,n=1)=>S.own[t]?.o===S.P.indexOf(p)&&n>0&&S.own[t].l+n<=TOP&&!banned(p)&&(free||p.cash>=upCost(p,t,n));
const mayAbil=t=>S.own[t].ab!==S.round;
function land(p,got){const i=p.pos,t=T[i],w=S.own[i];pickRain(p,i);openBox(p,i);
 if(t.k==='prop'){
  if(!w){const c=buyCost(p,i);if(p.cash>=c||ready(p,'buy').length){S.phase='buy';S.note=`${t.n} ยังว่าง ซื้อไหม`}else done(`${p.name} เงินไม่พอซื้อ${t.n}`)}
  else if(w.o===S.turn){if(mayUp(p,i)||mayAbil(i)){S.phase='own';S.note=`${t.n}ของคุณ เลือกอัปเกรดหรือใช้พลังพื้นที่`}else done(`${p.name} แวะตรวจ${t.n}ของตัวเอง`)}
  else rent(p)}
 else if(t.k==='card')draw(CFG.draw);
 else if(t.k==='fix'||t.k==='bolt'){S.phase='station';S.note=t.k==='fix'?'จ่ายค่าบำรุงเมือง หรือจ่ายเพิ่มเพื่ออัปเกรดตึก':'จ่ายค่าไฟ หรือจ่ายเพิ่มเพื่อชาร์จพลัง';if(!mayPlus(p)&&!ready(p,'station').length)pay(p,CFG.station.fee,-1)}
 else if(t.k==='lost')sendLost(p);
 else if(t.k==='wheel'){if(S.flew)done(`${p.name} พักที่ฐานบิน`);else{S.phase='wheel';S.note='ยานพร้อมบิน แตะช่องไหนก็ได้เพื่อไปลง'}}
 else if(t.k==='stage'){const x=S.pot;S.pot=CFG.money.pot;p.cash+=x;fx('pot',{t:i,v:x});done(`${p.name} คว้ารางวัลกองกลาง ${f(x)}`)}
 else done(got?'':`${p.name} แวะที่จุดเริ่ม`)}
const mayPlus=p=>p.cash>=CFG.station.plus&&(T[p.pos].k==='bolt'?p.en<E.max:growable(p).length>0);
/* กล่องปริศนาของ HEX: คู่แข่งที่มาหยุดต้องเปิด เก็บได้ไม่เกินเงินที่มี */
function openBox(p,i){const by=S.box[i];if(by==null||by===S.turn)return;delete S.box[i];const o=S.P[by],s=HERO.hex.a[0],x=!o.out&&RNG()<s.odds?Math.min(p.cash,s.v):0;if(o.out)return;p.cash-=x;o.cash+=x;fx('box',{t:i,o:by,v:x});say(x?`กล่องปริศนาระเบิด! ${p.name} จ่าย ${o.name} ${f(x)}`:`${p.name} เปิดกล่องปริศนา ว่างเปล่า รอดไป`)}

/* ---------- ค่าเช่า จ่ายเงิน ล้มละลาย ---------- */
/* ทางป้องกันก่อนจ่ายค่าเช่า: เลขการ์ดในมือ และ 'a' = สกิล */const guards=p=>{const l=ready(p,'rent');if(skillOk(p,1,'rent'))l.push('a');return l};
/* แบ่งค่าเช่าให้เจ้าของ และคนที่ปักธงไว้ */
function credit(t,amt){const w=S.own[t],g=flagOf(t),x=g?Math.round(amt*g.v):0;S.P[w.o].cash+=amt-x;if(x){S.P[g.by].cash+=x;fx('share',{t,o:g.by,v:x})}return x}
function rent(p){const i=p.pos,w=S.own[i],b=alive(p.buff.bill,p);if(isOff(i))return bid(p,`${T[i].n} เก็บค่าเช่าไม่ได้ตอนนี้ ${p.name} รอดไป`);
 /* โยนบิล: คนที่ถูกเลือกจ่ายแทนเท่าที่มี ที่เหลือ AEGIS จ่ายเอง */
 if(b&&!S.P[b.by].out){const q=S.P[b.by],amt=rentOf(i,p);if(w.o===b.by){fx('bill',{o:b.by,t:i,v:0});return bid(p,`${p.name} โยนบิลคืนเจ้าของ ${q.name} ไม่ได้ค่าเช่า${T[i].n}`)}
  const x=Math.min(q.cash,amt);if(x>0){q.cash-=x;credit(i,x);fx('bill',{o:b.by,t:i,v:x});const m=`${q.name} จ่ายค่าเช่าแทน ${p.name} ${f(x)}`;if(x>=amt)return bid(p,m);say(m);return pay(p,amt-x,w.o,'rent')}}
 if(S.phase!=='rent'&&guards(p).length){S.phase='rent';S.note=`ค่าเช่า${T[i].n} ${f(rentOf(i,p))} จะป้องกันไหม`;return}
 pay(p,rentOf(i,p),w.o,'rent')}
/* กองกลาง: S.pot คือรางวัลที่ช่องหอรางวัล S.fund คือยอดที่เข้ากองกลางทั้งเกม ใช้อัปเกรดสนาม ไม่ลดเมื่อมีคนได้รางวัล */
const toPot=x=>{const a=arenaLv();S.pot+=x;S.fund+=x;const b=arenaLv();if(b>a){fx('arena',{n:b});news(`สนามอัปเกรดขั้น ${b} มูลค่าที่ดินทั้งเมือง +${Math.round(b*CFG.arenaUp*100)}%`)}},arenaLv=()=>CFG.arena.filter(x=>S.fund>=x).length;
function pay(p,amt,to,kind){
 if(p.cash>=amt){p.cash-=amt;const t=p.pos,w=S.own[t];S.debt=null;
  if(kind==='rent'&&w){const o=S.P[to];fx('rent',{t,o:to,v:amt});const x=credit(t,amt);spend(p,'cut');if(alive(w.boost,o)?.v>=(alive(w.hype,o)?.v||0))delete w.boost;
   charge(HP(o).p.grab?o:p,E.rentPaid);bid(p,`${p.name} จ่ายค่าเช่า ${f(amt)} ให้ ${o.name}${x?` (${S.P[flagOf(t).by].name} แบ่งไป ${f(x)})`:''}`);}
  else if(to>=0){S.P[to].cash+=amt;fx('repay',{o:to,v:amt});done(`${p.name} ${kind==='loan'?'ใช้หนี้':'จ่าย'} ${f(amt)} ให้ ${S.P[to].name}`)}
  else{toPot(amt);fx('fee',{v:amt});done(`${p.name} จ่าย ${f(amt)} เข้ากองกลาง`)}return}
 const all=mine(S.turn).reduce((a,t)=>a+sellv(t),p.cash);
 if(all>=amt){S.debt={amt,to,kind};S.phase='debt';S.note=`ต้องจ่าย ${f(amt)} แต่เงินไม่พอ แตะตึกของคุณเพื่อขายคืนครึ่งราคา`;return}
 if(to>=0)S.P[to].cash+=all;else toPot(all);mine(S.turn).forEach(t=>delete S.own[t]);S.trash.push(...p.hand);p.hand=[];p.buff={};p.cash=0;p.out=true;fx('bust',{o:to});S.again=false;S.debt=null;done(`${p.name} ล้มละลาย ออกจากเกม`);
 if(S.P.filter(x=>!x.out).length<2)over()}
/* ยึดได้: ไม่ใช่แลนด์มาร์ก ไม่ใช่หลังสุดท้ายของเจ้าของ และไม่เพิ่งถูกยึด */
const stealable=(p,t)=>{const w=S.own[t];return !!w&&w.o!==S.P.indexOf(p)&&w.l<=CFG.takeover.maxLevel&&!locked(t)&&!(w.hold>S.tn)&&mine(w.o).length>1};
/* ซื้อต่อ: ใครหยุดที่ตึกคู่แข่งก็ซื้อได้ ยกเว้นแลนด์มาร์ก เสนอหลังจบเรื่องค่าเช่า ท่ายึดกิจการของ VEX คือซื้อต่อแบบลดราคา */
const rivalLot=(p,t)=>{const w=S.own[t];return !!w&&w.o!==S.P.indexOf(p)&&w.l<TOP&&!locked(t)},mayBuyout=(p,t)=>rivalLot(p,t)&&p.cash>=buyout(t,p);
function bid(p,m){done(m);const t=p.pos;if(p.out||!(mayBuyout(p,t)||skillOk(p,1,'take')||ready(p,'take').length))return;S.phase='take';S.note=`ซื้อ${T[t].n}ต่อจาก ${S.P[S.own[t].o].name} ไหม`}
const maySeize=(p,t,far)=>(far?stealable(p,t):rivalLot(p,t))&&p.cash>=takeCost(p,t,far),roundsOn=()=>S.P.filter(x=>!x.out).length;
function claim(t){S.own[t]={o:S.turn,l:S.own[t].l,hold:S.tn+CFG.takeover.hold*roundsOn()}}
function seize(p,t,c,b){const o=S.P[S.own[t].o];p.cash-=c;o.cash+=c;const j=S.own[t].o;claim(t);fx('take',{t,o:j,v:c,b});say(`${p.name} ${b?'ซื้อต่อ':'ยึด'}${T[t].n}จาก ${o.name} จ่าย ${f(c)}`)}

/* ---------- คอมโบแกล้ง ----------
   aim() และการซื้อต่อจดคนที่โดนไว้ใน S.hits แล้ว act() เรียก comboUp() ครั้งเดียวหลังผลของท่าเกิดครบ รางวัลเลือกตึกให้เอง ไม่ต้องถามใคร */
const COMBO=['','เริ่มคอมโบ','ขโมยขั้นตึก','ยึดเป็นแลนด์มาร์ก'],comboMax=COMBO.length-1;
const hitOn=j=>{if(!S.hits.includes(j))S.hits.push(j)};
/* ตึกที่คอมโบแตะได้ เรียงจากแพงสุด ไม่รวมแลนด์มาร์กและตึกที่ล็อก */
const loot=j=>mine(j).filter(t=>S.own[t].l<TOP&&!locked(t)).sort((a,b)=>worth(b)-worth(a));
function comboUp(p){const l=S.hits.filter(j=>!S.P[j].out);S.hits=[];if(!l.length||p.out)return;const i=S.turn,o=l.reduce((a,b)=>net(b)>net(a)?b:a),q=S.P[o],n=p.combo=Math.min(comboMax,p.combo+1);p.ct=p.tc;p.used=p.played=0;
 const x={o,n,g:[]};for(const j of l){const r=S.P[j];r.combo=Math.max(0,r.combo-CFG.combo.lose);if(r.hand.length<CFG.hand){const c=drawOne();if(c!=null){r.hand.push(c);x.g.push(j)}}}
 const mineUp=growable(p).sort((a,b)=>S.own[b].l-S.own[a].l||worth(b)-worth(a))[0];let m='';
 if(n===3){const t=loot(o)[0];if(t!=null){claim(t);S.own[t].l=TOP;x.t=t;m=`ยึด${T[t].n}เป็นแลนด์มาร์ก`}}
 if(n===2){const t=loot(o).filter(t=>S.own[t].l>0).sort((a,b)=>S.own[b].l-S.own[a].l)[0];if(t!=null&&mineUp!=null){S.own[t].l--;x.dn=t;S.own[mineUp].l++;x.up=mineUp;m=`ขโมยขั้นจาก${T[t].n}มาเพิ่ม${T[mineUp].n}เป็น${LV[S.own[mineUp].l]}`}}
 if(n>1&&!m){const v=Math.min(q.cash,CFG.combo.cash);q.cash-=v;p.cash+=v;x.v=v;m=`ปล้น ${f(v)}`}
 fx('combo',x);if(n===comboMax)p.combo=0;news(`${p.name} คอมโบแกล้ง ×${n}${m?' '+m:''}`)}

/* ---------- จบเกม ---------- */
/* ชนะก่อนหมดเวลา: แลนด์มาร์กครบ หรือครองที่ดินทั้งด้าน ด้าน s = ช่อง s*8 ถึง s*8+7 */
const marksOf=i=>mine(i).filter(t=>S.own[t].l===TOP),lineOf=s=>T.map((_,t)=>t).filter(t=>T[t].k==='prop'&&sideOf(t)===s),lacks=(i,s)=>lineOf(s).filter(t=>S.own[t]?.o!==i);
function champ(){const n=S.P.length;for(let k=0;k<n;k++){const i=(S.turn+k)%n;if(S.P[i].out)continue;const m=marksOf(i);if(m.length>=CFG.win.landmarks)return{i,k:'lm',l:m};if(CFG.win.line)for(let s=0;s<4;s++)if(!lacks(i,s).length)return{i,k:'line',s,l:lineOf(s)}}return null}
/* ใครเหลืออีกก้าวเดียว: [{i, k, t ช่องที่ขาด, s}] */
function almost(){const l=[];S.P.forEach((p,i)=>{if(p.out)return;if(marksOf(i).length===CFG.win.landmarks-1)l.push({i,k:'lm'});if(CFG.win.line)for(let s=0;s<4;s++){const x=lacks(i,s);if(x.length===1)l.push({i,k:'line',s,t:x[0]})}});return l}
/* เรียกหลังทุกการกระทำ คืน true ถ้าจบเกม เตือนครั้งเดียวต่อเรื่องจนกว่าจะหลุดจากสภาพนั้น */
function checkWin(){if(S.phase==='over')return true;const c=champ();if(c){fx('champ',{o:c.i,w:c.k,s:c.s,l:c.l});over(c);return true}
 const l=almost(),id=x=>x.i+x.k+(x.s??''),old=S.near||[];for(const x of l)if(!old.includes(id(x))){fx('near',{o:x.i,w:x.k,s:x.s,t:x.t});news(`ระวัง! ${S.P[x.i].name} เหลืออีก 1 ${x.k==='lm'?'แลนด์มาร์ก':'ช่อง'}จะชนะ`)}S.near=l.map(id);return false}
function over(by){S.phase='over';S.ask=S.cards=S.debt=null;S.rank=S.P.map((_,i)=>i).sort((a,b)=>(S.P[a].out-S.P[b].out)||net(b)-net(a)||S.P[b].cash-S.P[a].cash);
 const w=S.rank[0];S.win=S.rank.filter(i=>!S.P[i].out&&net(i)===net(w)&&S.P[i].cash===S.P[w].cash);if(by){S.win=[by.i];S.rank=[by.i,...S.rank.filter(i=>i!==by.i)];S.winBy={k:by.k,s:by.s}}say(`${S.win.map(i=>S.P[i].name).join(' และ ')} คือแชมป์ Dice Heroes`)}
/* ผู้ตามท้ายคนเดียว (เสมอไม่นับ) */
const isLast=i=>{const l=S.P.map((_,k)=>k).filter(k=>!S.P[k].out);return l.length>1&&l.every(k=>k===i||net(k)>net(i))};
function next(){const q=cur();if(!q.out){const late=S.mins?part(E.comebackAt):S.t>=5*MIN;charge(q,E.turn+(late&&isLast(S.turn)?E.comeback:0))}
 evPass();if(checkWin())return;if(isUp())return over();
 do{S.turn=(S.turn+1)%S.P.length;if(S.turn===S.first)S.round++}while(cur().out);S.tn++;
 const p=cur();S.P.forEach(o=>o.vold=0);p.tc++;p.used=p.played=0;if(p.tc-p.ct>CFG.combo.keep)p.combo=0;for(const k in p.buff)if(!alive(p.buff[k],p))delete p.buff[k];mine(S.turn).forEach(t=>{const w=S.own[t];for(const k of['boost','hype'])if(w[k]&&!alive(w[k],p))delete w[k]});for(const t in S.own){const w=S.own[t];if(w.off<=S.tn)delete w.off;if(w.lock<=S.tn)delete w.lock;if(w.hold<=S.tn)delete w.hold;if(w.flag&&!flagOf(+t))delete w.flag}
 S.dbl=0;S.again=false;S.flew=0;S.phase=p.lost?'lost':'roll';S.note=p.lost?'ยังติดอยู่ในมิติ จะรอหรือจ่ายค่าเปิดประตู':`ตาของ ${p.name}`;evStart()}

/* ---------- การ์ดภารกิจ ----------
   หยุดช่องภารกิจ (card) เลือก 1 ใบ เข้ามือ ถ้าใช้ได้เลยจะถาม (stash, S.got) ไม่ใช้ก็เก็บเป็นการ์ดลับ ทุกใบใช้ผ่าน act('use', id)
   ข้อความและ fx ก่อนใช้ห้ามบอกว่าเป็นการ์ดอะไร */
function drawOne(){if(!S.deck.length){S.deck=shuffle(S.trash);S.trash=[]}return S.deck.pop()}
function draw(n){S.cards=[];for(let i=0;i<n;i++){const c=drawOne();if(c!=null)S.cards.push(c)}if(!S.cards.length){S.cards=null;return done('ไม่มีการ์ดเหลือในกอง')}S.phase='card';S.note=S.cards.length>1?`เลือก 1 จาก ${S.cards.length} ใบ`:'ได้การ์ด 1 ใบ'}
function takeCard(p,id){S.cards.filter(x=>x!==id).forEach(x=>S.deck.splice(R(S.deck.length+1),0,x));S.cards=null;p.hand.push(id);S.got=id;if(cardOk(p,id,'stash')){S.phase='stash';S.note='จะใช้เลยหรือเก็บไว้';return}keep(p)}
function keep(p){S.got=null;fx('stash');full3(p)||done(`${p.name} เก็บการ์ดลับ 1 ใบ`)}
const full3=p=>{if(p.hand.length<=CFG.hand)return false;S.phase='discard';S.note='การ์ดเต็มมือ เลือกทิ้ง 1 ใบ';return true};
/* ใช้การ์ดในมือได้ไหมในช่วงนี้ */
const RENTC=['shield','insure','rebound'],muted=p=>!!bv(p,'mute'),off3=(t,p,k)=>Math.round((k==='take'?worth(t)*CFG.takeover.price:price(t))*(1-CARDS[card('deal')].v));
const cardOk=(p,id,ph=S.phase)=>{const c=CARDS[id],t=p.pos;if(!c||!p.hand.includes(id)||p.played||p.out||muted(p)||ph==='stash'&&S.got!==id)return false;
 if(c.w==='auto')return false;if(c.w==='end')return(ph==='end'||ph==='stash')&&!S.again&&!isUp();
 if(c.w==='buy')return ph==='buy'?!S.own[t]&&p.cash>=off3(t,p):ph==='take'&&rivalLot(p,t)&&p.cash>=off3(t,p,'take');
 if(c.w)return ph===c.w&&(c.k!=='insure'||S.pot>0)&&(c.k!=='rebound'||S.P[S.own[t].o].cash>0);
 if(ph!=='roll'&&ph!=='stash')return false;const a=AIMC[c.k]?.(p,c);return !a||(a.tiles||a.players||a.nums).length>0};
const ready=(p,ph)=>p.hand.filter(id=>cardOk(p,id,ph));
const rivalTiles=all=>Object.keys(S.own).map(Number).filter(t=>S.own[t].o!==S.turn&&(all||!(S.own[t].off>S.tn))),locked=t=>S.own[t]?.lock>S.tn;
const useCard=(p,id)=>{p.hand.splice(p.hand.indexOf(id),1);S.trash.push(id);p.played=1;S.got=null;fx('use',{n:id});say(`${p.name} ใช้การ์ด${CARDS[id].n}`)};
/* เป้าหมายที่เลือกได้ของการ์ด */
const free=()=>rivals().filter(j=>!S.P[j].lost);
const AIMC={
 lock:()=>({tiles:mine(S.turn).filter(t=>S.own[t].l<TOP&&!locked(t))}),blackout:()=>({tiles:rivalTiles()}),hack:()=>({players:rivals().filter(j=>S.P[j].en>0)}),theft:()=>({players:rivals().filter(j=>S.P[j].hand.length)}),
 glue:p=>({tiles:T.map((_,t)=>t).filter(t=>t!==LOST&&S.trap[t]==null&&t!==p.pos)}),warp:()=>({players:free()}),fine:()=>({players:rivals().filter(j=>S.P[j].cash>0&&mine(j).length)}),push:()=>({players:free()}),exile:()=>({players:free()}),
 raze:()=>({tiles:rivalTiles(true).filter(t=>S.own[t].l>0&&S.own[t].l<TOP&&!locked(t))}),silence:()=>({players:rivals().filter(j=>!muted(S.P[j]))}),
 portal:(p,c)=>({nums:Array.from({length:c.v*2+1},(_,i)=>i-c.v).filter(n=>n)}),loaded:()=>({nums:[2,3,4,5,6,7,8,9,10,11,12]}),home:p=>({tiles:mine(S.turn).filter(t=>t!==p.pos)}),team:p=>({tiles:mine(S.turn).filter(t=>mayUp(p,t,true))})};
const ASKC={lock:'ล็อกตึกไหน',blackout:'เลือกตึกคู่แข่งที่จะทำให้ไฟดับ',hack:'ดูดพลังของใคร',theft:'ขโมยการ์ดของใคร',glue:'แตะช่องที่จะวางหลุมกับดัก',warp:'สลับตำแหน่งกับใคร',fine:'ออกใบสั่งให้ใคร',exile:'ส่งใครไปหลุดมิติ',raze:'เกลี่ยตึกไหน',silence:'ปิดปากใคร',portal:'ไปทางไหน กี่ช่อง',loaded:'อยากได้กี่แต้ม',home:'กลับไปตึกไหน',team:'เลือกตึกที่จะอัปเกรดฟรี'};
/* หลังใช้การ์ด: ใช้ก่อนทอยกลับไปทอย ใช้ทันทีที่ได้ถือว่าจบช่องนั้น */
const back3=(p,from)=>{S.ask=null;if(from==='roll')S.phase='roll';else full3(p)||done()};
function playCard(p,id){const c=CARDS[id],k=c.k,i=p.pos,t=T[i],w=S.own[i],from=S.phase;
 if(AIMC[k]&&k!=='push')return ask(k,{id,...AIMC[k](p,c)},ASKC[k],from);
 useCard(p,id);
 if(k==='shield'){fx('shield',{t:i});return bid(p,`${p.name} ใช้เกราะพลังงาน ไม่เสียค่าเช่า${t.n}`)}
 if(k==='insure'){const amt=rentOf(i,p),x=Math.min(S.pot,amt);S.pot-=x;credit(i,x);fx('insure',{t:i,o:w.o,v:x});if(x>=amt){spend(p,'cut');return bid(p,`กองกลางจ่ายค่าเช่าแทน ${p.name} ${f(x)}`)}return pay(p,amt-x,w.o,'rent')}
 if(k==='rebound'){const o=S.P[w.o],x=Math.min(o.cash,rentOf(i,p),c.v);o.cash-=x;p.cash+=x;fx('rebound',{t:i,o:w.o,v:x});return bid(p,`${p.name} พลิกบิล ${o.name} ต้องจ่าย ${f(x)}`)}
 if(k==='exit'){p.lost=0;S.phase='roll';S.note=`${p.name} กลับมาแล้ว ทอยได้เลย`;return}
 if(k==='pass'){if(t.k==='fix'){const l=mine(S.turn).filter(t=>mayUp(p,t,true));if(l.length)return ask('team',{tiles:l},'เลือกตึกที่จะอัปเกรดฟรี');return done(`${p.name} ไม่ต้องจ่ายค่าบำรุงเมือง`)}const g=charge(p,CFG.station.charge);return done(`${p.name} ชาร์จพลังฟรี +${g}`)}
 if(k==='deal'){p.buff.buy={v:c.v,till:p.tc};act('yes');delete p.buff.buy;return}
 if(k==='again'){S.again=true;S.dbl=0;return full3(p)||done(`${p.name} ได้ทอยอีกครั้งในเทิร์นนี้`)}
 if(k==='fund'){const x=c.v*(isLast(S.turn)?2:1);p.cash+=x;fx('fund',{v:x});say(`${p.name} รับเงินสนับสนุน ${f(x)}`)}
 if(k==='push'){const l=[];for(const j of free())if(aim(p,j,true)){const q=S.P[j];q.pos=(q.pos-c.v+N)%N;l.push(j)}S.mv=null;if(l.length)fx('push',{l,v:c.v});say(`พายุหมุนพัด ${l.map(j=>S.P[j].name).join(' และ ')||'ไม่โดนใคร'}`)}
 back3(p,from)}

/* ---------- สกิลฮีโร่ ----------
   ช่อง n: 1 กับ 3 = สกิลสองแบบ (พลัง 40), 2 = ท่าไม้ตาย (พลัง 100) พลังหักตอนยืนยันเป้าหมาย
   ทุกท่าที่ใช้ใส่คู่แข่งต้องผ่าน aim() เพื่อให้พลังติดตัวและโล่สะท้อนของ AEGIS ทำงาน */
const skillCost=n=>Math.round((n===2?E.ultimate:E.active)*(ev('frenzy')?EVT('frenzy').v:1)),skillOf=(p,n)=>n===2?HP(p).u:HP(p).a[n===3?1:0],WHEN={plus:'rolled',half:'rent',seize:'take'};
const others=k=>rivals().filter(j=>!S.P[j].lost&&!alive(S.P[j].buff[k],S.P[j]));
/* เป้าหมายที่เลือกได้ของแต่ละท่า */
const AIM={
 drone:p=>({tiles:mine(S.turn).filter(t=>mayUp(p,t))}),
 shut:()=>({tiles:rivalTiles()}),
 smash:()=>({tiles:rivalTiles(true).filter(t=>S.own[t].l<TOP&&!locked(t)&&!banned(S.P[S.own[t].o]))}),
 /* ปักได้ทีละตึก */flag:()=>({tiles:Object.keys(S.own).some(t=>flagOf(t)?.by===S.turn)?[]:rivalTiles(true).filter(t=>!flagOf(t))}),
 raid:p=>({tiles:Object.keys(S.own).map(Number).filter(t=>maySeize(p,t,true))}),
 duel:p=>({tiles:p.cash>=HP(p).u.v?Object.keys(S.own).map(Number).filter(t=>stealable(p,t)):[]}),
 box:p=>({tiles:Object.values(S.box).filter(o=>o===S.turn).length<skillOf(p,1).max?T.map((_,t)=>t).filter(t=>S.box[t]==null&&t!==LOST&&t!==p.pos):[]}),
 hype:()=>({tiles:mine(S.turn).filter(t=>!S.own[t].hype)}),
 single:()=>({players:others('single')}),fate:()=>({players:others('fate')}),swap:()=>({players:rivals().filter(j=>!S.P[j].lost)}),
 loan:p=>({players:p.cash>=skillOf(p,1).v?rivals().filter(j=>!S.P[j].buff.loan):[]}),bill:()=>({players:rivals()})};
const ASK={drone:'เลือกตึกของคุณที่จะส่งโดรนไปอัปเกรด',shut:'เลือกตึกคู่แข่งที่จะปิดซ่อม',smash:'ทุบตึกไหน เจ้าของห้ามอัปเกรดด้วย',flag:'ปักธงตึกไหน',raid:'บังคับซื้อตึกไหน',duel:'ท้าดวลชิงตึกไหน',box:'แตะช่องที่จะวางกล่องปริศนา',hype:'ปั่นราคาตึกไหน',single:'ช็อตใคร',fate:'กำหนดแต้มของใคร',swap:'สลับตำแหน่งกับใคร',loan:'ยัดเยียดเงินกู้ให้ใคร',bill:'โยนบิลให้ใคร'};
function skillOk(p,n,ph=S.phase){const k=skillOf(p,n)?.k;if(!k||muted(p)||p.used>=(ev('frenzy')?EVT('frenzy').max:1)||p.en<skillCost(n)||(WHEN[k]||'roll')!==ph)return false;
 if(k==='seize')return maySeize(p,p.pos);const a=AIM[k]?.(p);return !a||(a.tiles||a.players).length>0}
const useSkill=(p,n,x={})=>{p.en-=skillCost(n);p.used++;fx('skill',{n,...x})};
function ask(k,x,note,from){S.ask={k,...x,from};S.phase='ask';S.note=note}
/* ใช้ท่าใส่คู่แข่ง: คืน false ถ้าโล่สะท้อนกันไว้ (all = ท่าที่โดนทั้งโต๊ะ ไม่ต้องจ่ายค่าปรับ) */
function aim(p,j,all){const q=S.P[j],r=HP(q).p.rage;if(r)charge(q,r);if(!alive(q.buff.mirror,q)){const c=card('counter');if(!q.hand.includes(c)){headhunt(p,j);hitOn(j);return true}q.hand.splice(q.hand.indexOf(c),1);S.trash.push(c);fx('counter',{o:j});say(`${q.name} มีกระจกลับ! ${p.name} ทำอะไรไม่ได้`);return false}delete q.buff.mirror;/* สะท้อนสำเร็จนับเป็นคอมโบของ AEGIS แต่ไม่ให้รางวัลทันที */q.combo=Math.min(comboMax-1,q.combo+1);q.ct=q.tc;const x=all?0:Math.min(p.cash,HERO.aegis.a[1].fine);p.cash-=x;q.cash+=x;fx('mirror',{o:j,v:x});say(`โล่ของ ${q.name} สะท้อนกลับ!${x?` ${p.name} จ่าย ${f(x)}`:' ไม่โดนผลใด ๆ'}`);return false}
function skill(p,n){const s=skillOf(p,n),k=s.k;
 if(AIM[k])return ask(k,{n,...AIM[k](p)},ASK[k],'roll');
 useSkill(p,n);
 if(k==='half'){give(p,'cut',s.v,0);fx('half');say(`${p.name} ตั้งโล่ จ่ายค่าเช่าแค่ ${Math.round((1-s.v)*100)}%`)}
 if(k==='mirror'){give(p,'mirror',1,s.turns);fx('mirrorup',{v:s.turns});say(`${p.name} กางโล่สะท้อน ${s.turns} เทิร์น`)}
 if(k==='tax'){const l=rivals(),q=l.length<2?s.duo:s,m=[],got=[];for(const j of l)if(aim(p,j,true)){const o=S.P[j],x=Math.min(q.max,Math.round(o.cash*q.v));o.cash-=x;p.cash+=x;m.push(x);got.push([j,x])}fx('tax',{l:got});say(`${p.name} เก็บภาษีเศรษฐี รวม ${f(m.reduce((a,b)=>a+b,0))}`)}}
/* แต้มที่รวมได้ v แบบไม่เป็นแต้มคู่เท่าที่ทำได้ */
const split=v=>{const x=v===12?6:v===2?1:v%2?Math.floor(v/2):v/2+1>6?v/2:v/2-1;return[x,v-x]};
/* ผู้เล่นเลือกเป้าหมายแล้ว */
const RUN={
 drone(p,t,a){const c=upCost(p,t);useSkill(p,a.n,{t});upgrade(p,t,c);back()},
 shut(p,t,a){useSkill(p,a.n,{t});back();if(!aim(p,S.own[t].o))return;S.own[t].off=S.tn+skillOf(p,a.n).rounds*roundsOn();fx('off',{t,o:S.own[t].o,m:skillOf(p,a.n).rounds});say(`${p.name} ส่งโดรนไปปิดซ่อม${T[t].n} เก็บค่าเช่าไม่ได้ ${skillOf(p,a.n).rounds} รอบ`)},
 smash(p,t,a){const j=S.own[t].o,q=S.P[j],n=HP(p).u.turns;p.vold=1;useSkill(p,a.n,{t});back();if(!aim(p,j))return;const w=S.own[t];if(w.l>0)w.l--;give(q,'ban',1,n,{by:S.turn});fx('smash',{t,o:j,l:w.l,n});say(`${p.name} แปลงร่างทุบ${T[t].n} ${q.name} ห้ามอัปเกรด ${n} เทิร์น`)},
 single(p,j,a){useSkill(p,a.n,{o:j});back();if(!aim(p,j))return;give(S.P[j],'single',1,null);fx('single',{o:j});say(`${p.name} ช็อต ${S.P[j].name} เทิร์นหน้าทอยได้ลูกเดียว`)},
 fate(p,j,a){ask('fate2',{n:a.n,o:j,nums:[2,3,4,5,6,7,8,9,10,11,12]},`ให้ ${S.P[j].name} เดินกี่แต้ม`,'roll')},
 fate2(p,v,a){useSkill(p,a.n,{o:a.o});back();if(!aim(p,a.o))return;give(S.P[a.o],'fate',v,null);fx('fate',{o:a.o,v});say(`${p.name} กำหนดแต้มทอยครั้งหน้าของ ${S.P[a.o].name} เป็น ${v}`)},
 flag(p,t,a){const s=skillOf(p,a.n);useSkill(p,a.n,{t});back();if(!aim(p,S.own[t].o))return;S.own[t].flag={by:S.turn,v:s.v,till:p.tc+s.turns};fx('flag',{t,o:S.own[t].o,v:s.v,n:s.turns});say(`${p.name} ปักธง${T[t].n} แบ่งค่าเช่า ${Math.round(s.v*100)}% นาน ${s.turns} เทิร์น`)},
 raid(p,t,a){useSkill(p,a.n,{t});back();if(aim(p,S.own[t].o))seize(p,t,takeCost(p,t,true))},
 box(p,t,a){useSkill(p,a.n,{t});back();S.box[t]=S.turn;fx('boxed',{t});say(`${p.name} วางกล่องปริศนาที่${T[t].n}`)},
 swap(p,j,a){useSkill(p,a.n,{o:j});back();if(aim(p,j))swapPos(p,j)},
 /* ท้าดวล: ทอยคนละสองลูก เสมอ = คนท้าชนะ */
 duel(p,t,a){const j=S.own[t].o,q=S.P[j],me=[1+R(6),1+R(6)],you=[1+R(6),1+R(6)];useSkill(p,a.n,{t});back();if(!aim(p,j))return;const win=me[0]+me[1]>=you[0]+you[1],x=win?0:Math.min(p.cash,HP(p).u.v);S.duel={id:(S.duel?.id||0)+1,p:S.turn,o:j,t,me,you,win};if(win)claim(t);else{p.cash-=x;q.cash+=x}fx('duel',{t,o:j,win});say(win?`${p.name} ชนะดวล ได้${T[t].n}ไปฟรี`:`${p.name} แพ้ดวล จ่าย ${q.name} ${f(x)}`)},
 loan(p,j,a){const s=skillOf(p,a.n),q=S.P[j];useSkill(p,a.n,{o:j});back();if(!aim(p,j))return;p.cash-=s.v;q.cash+=s.v;q.buff.loan={v:s.back,till:q.tc+s.turns,by:S.turn};fx('loan',{o:j,v:s.v,b:s.back,n:s.turns});say(`${p.name} ยัดเยียดเงินกู้ให้ ${q.name} ${f(s.v)} ต้องคืน ${f(s.back)}`)},
 hype(p,t,a){const s=skillOf(p,a.n);useSkill(p,a.n,{t});back();S.own[t].hype={v:s.v,till:p.tc+s.turns};fx('hype',{t,v:s.v,n:s.turns});say(`${p.name} ปั่นราคา${T[t].n} ค่าเช่า +${Math.round(s.v*100)}%`)},
 bill(p,j,a){const n=HP(p).u.turns;useSkill(p,a.n,{o:j});back();if(!aim(p,j))return;p.buff.bill={v:1,till:p.tc+n-1,by:j};fx('billed',{o:j,n});say(`${p.name} โยนบิลให้ ${S.P[j].name} จ่ายค่าเช่าแทน ${n} เทิร์น`)},
 team(p,t,a){if(a.id!=null)useCard(p,a.id);upgrade(p,t,0);a.id!=null?back3(p,a.from):done()},
 fix(p,t){p.cash-=CFG.station.plus;upgrade(p,t,0);done()},
 /* การ์ด */
 lock(p,t,a){const n=CARDS[a.id].rounds;useCard(p,a.id);S.own[t].lock=S.tn+n*roundsOn();fx('lock',{t,n});say(`${p.name} ล็อก${T[t].n} ${n} รอบ`);back3(p,a.from)},
 blackout(p,t,a){useCard(p,a.id);if(aim(p,S.own[t].o)){S.own[t].off=S.tn+roundsOn();fx('off',{t,o:S.own[t].o,m:1});say(`${p.name} ทำให้${T[t].n}ไฟดับ เก็บค่าเช่าไม่ได้ 1 รอบ`)}back3(p,a.from)},
 hack(p,j,a){useCard(p,a.id);if(aim(p,j)){const x=-charge(S.P[j],-CARDS[a.id].v);charge(p,x);fx('hack',{o:j,v:x});say(`${p.name} ดูดพลังของ ${S.P[j].name} ${x}`)}back3(p,a.from)},
 theft(p,j,a){const h=S.P[j].hand;useCard(p,a.id);if(aim(p,j)){p.hand.push(h.splice(R(h.length),1)[0]);fx('theft',{o:j});say(`${p.name} ขโมยการ์ดลับของ ${S.P[j].name} 1 ใบ`)}back3(p,a.from)},
 glue(p,t,a){useCard(p,a.id);S.trap[t]=S.turn;fx('trap',{t});say(`${p.name} วางหลุมกับดักที่${T[t].n}`);back3(p,a.from)},
 warp(p,j,a){useCard(p,a.id);if(aim(p,j))swapPos(p,j);back3(p,a.from)},
 fine(p,j,a){const c=CARDS[a.id],q=S.P[j];useCard(p,a.id);if(aim(p,j)){const x=Math.min(q.cash,c.max,c.v*mine(j).length);q.cash-=x;p.cash+=x;fx('fine',{o:j,v:x});say(`${q.name} จ่ายใบสั่งให้ ${p.name} ${f(x)}`)}back3(p,a.from)},
 exile(p,j,a){const q=S.P[j];useCard(p,a.id);if(aim(p,j)){q.pos=LOST;q.lost=1;S.mv=null;fx('exile',{o:j});say(`${p.name} ส่ง ${q.name} ไปหลุดมิติ`)}back3(p,a.from)},
 raze(p,t,a){const w=S.own[t];useCard(p,a.id);if(aim(p,w.o)){w.l--;fx('raze',{t,o:w.o,l:w.l});say(`${p.name} เกลี่ย${T[t].n}ของ ${S.P[w.o].name} เหลือ ${LV[w.l]}`)}back3(p,a.from)},
 silence(p,j,a){useCard(p,a.id);if(aim(p,j)){give(S.P[j],'mute',1,1);fx('silence',{o:j});say(`${p.name} ปิดปาก ${S.P[j].name} เทิร์นหน้าใช้ท่าและการ์ดไม่ได้`)}back3(p,a.from)},
 portal(p,n,a){useCard(p,a.id);if(a.from==='roll'){S.again=false;S.dbl=0}say(`${p.name} เปิดประตูมิติ ${n>0?'เดินหน้า':'ถอยหลัง'} ${Math.abs(n)} ช่อง`);glide(p,n)},
 home(p,t,a){useCard(p,a.id);if(a.from==='roll'){S.again=false;S.dbl=0}say(`${p.name} วาร์ปกลับไป${T[t].n}`);glide(p,(t-p.pos+N)%N)},
 loaded(p,v,a){useCard(p,a.id);p.buff.fate={v,till:null};fx('loaded');say(`${p.name} สั่งเต๋าไว้แล้ว ทอยครั้งหน้าจะได้ ${v}`);back3(p,a.from)}};
const back=()=>{S.ask=null;S.phase='roll'};
/* สลับที่ ไม่รับเงินจุดเริ่ม และไม่ทำงานช่องปลายทาง */
function swapPos(p,j){const o=S.P[j];[p.pos,o.pos]=[o.pos,p.pos];S.mv=null;fx('swap',{o:j});say(`${p.name} สลับตำแหน่งกับ ${o.name}`)}
function upgrade(p,t,c,n=1){let m='';const l=[];if(c){p.cash-=c;spend(p,'up');/* ค่านายหน้าของ ZIG */S.P.forEach((q,j)=>{const x=q===p||q.out?0:Math.round(c*(HP(q).p.fee||0));if(x){q.cash+=x;l.push([j,x]);m+=` ${q.name} ได้ค่านายหน้า ${f(x)}`}})}S.own[t].l+=n;fx('up',{t,l:S.own[t].l,v:c,b:l,n});say(`${p.name} อัปเกรด${T[t].n}เป็น${LV[S.own[t].l]}${m}`)}
function ability(p,t){const x=T[t],v=x.v,w=S.own[t];w.ab=S.round;fx('abil',{t});const a=S.fx,say2=m=>{a.m=m;done(`${p.name} ใช้พลัง${x.n} ${m}`)},pc=Math.round(v*100)+'%';
 if(x.a==='cash'){p.cash+=v;a.v=v;say2(`รับ ${f(v)}`)}
 else if(x.a==='set'){const c=Math.min(SET_MAX,v*mine(S.turn).filter(k=>T[k].g===x.g).length);p.cash+=c;a.v=c;say2(`รับ ${f(c)}`)}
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
const stepsOf=(p,v=0)=>{const b=alive(p.buff.step,p);return clampStep(S.dice[0]+S.dice[1]+(b&&!b.pm?b.v:0)+v)};
/* ตัวเลือกปรับแต้มหลังทอย: จากพลังพื้นที่ก่อน แล้วจากสกิล */
const shifts=p=>{const b=alive(p.buff.step,p),o={};if(b?.pm)o[b.v]=o[-b.v]='buff';if(skillOk(p,1,'rolled'))o[skillOf(p,1).v]??='skill';return o};
const canReroll=p=>cardOk(p,card('reroll'),'rolled');
/* fate = NOVA กำหนดแต้มไว้ (ไม่นับแต้มคู่), single = ทอยได้ลูกเดียว ลูกที่สองเป็น 0 */
function throwDice(p,first){const ft=first?bv(p,'fate'):0,one=!ft&&bv(p,'single'),d=ft?split(ft):[1+R(6),one?0:1+R(6)];if(ft)delete p.buff.fate;else if(one)delete p.buff.single;
 S.dice=d;S.rollId++;const two=CFG.dice.doublesAgain&&!ft&&d[0]===d[1];if(!first&&S.again)S.dbl--;S.again=two;if(two)S.dbl++;say(`${p.name} ทอยได้ ${d[0]+d[1]}${two?' แต้มคู่':ft?' ตามที่ถูกกำหนด':one?' (ลูกเดียว)':''}`);
 /* มือไวของ HEX */const st=two&&HP(p).p.steal,j=st?rivals().sort((a,b)=>S.P[b].cash-S.P[a].cash)[0]:-1;if(j>=0&&S.P[j].cash>0){const x=Math.min(st,S.P[j].cash);S.P[j].cash-=x;p.cash+=x;fx('steal',{o:j,v:x});say(`${p.name} ได้แต้มคู่ ขโมย ${f(x)} จาก ${S.P[j].name}`)}
 if(canReroll(p)||Object.keys(shifts(p)).length){S.phase='rolled';S.note=`ทอยได้ ${d[0]+d[1]} ปรับแต้มก่อนเดินได้`}else go(p,0)}
function go(p,v){const n=stepsOf(p,v),b=alive(p.buff.step,p);if(b&&(!b.pm||shifts(p)[v]==='buff'))delete p.buff.step;
 bossHit(p,S.dice[0]+S.dice[1]);
 if(S.again&&S.dbl>=CFG.dice.doublesTrap)return sendLost(p,`แต้มคู่ ${S.dbl} ครั้งติด ${p.name} เร็วจนหลุดมิติ`);walk(p,n)}

/* ---------- ทุกการกระทำในเกมผ่านฟังก์ชันนี้จุดเดียว คืน false ถ้าทำไม่ได้ (กันกดซ้ำ) ---------- */
function act(a,v){if(!S||S.phase==='over')return false;const p=cur(),i=p.pos,t=T[i],ph=S.phase;
 if(a==='timeout')return act(...safe());
 if(a==='roll'&&ph==='roll')throwDice(p,true);
 else if(a==='go'&&ph==='rolled')go(p,0);
 else if(a==='strike'&&strikeOk(p))strike(p);
 else if(a==='keep'&&keepOk(p)){const k=S.ev.d[S.turn],c=keepCost(k);p.cash-=c;toPot(c);delete S.ev.d[S.turn];fx('keep',{t:k,v:c});news(`${p.name} จ่าย ${f(c)} เก็บ${T[k].n}ไว้`)}
 else if(a==='shift'&&ph==='rolled'&&shifts(p)[v]){if(shifts(p)[v]==='skill')useSkill(p,1);go(p,v)}
 else if(a==='skill'&&ph==='roll'&&skillOk(p,v))skill(p,v);
 else if(a==='use'&&cardOk(p,v)){if(CARDS[v].k==='reroll'){useCard(p,v);throwDice(p,false)}else playCard(p,v)}
 else if(a==='pick'&&ph==='ask'&&(S.ask.tiles||S.ask.players||S.ask.nums).includes(v)){const q=S.ask;S.ask=null;RUN[q.k](p,v,q)}
 else if(a==='back'&&ph==='ask'&&S.ask.from){const o=S.ask.from;S.ask=null;S.phase=o;S.note=o==='roll'?`ตาของ ${p.name}`:o==='stash'?'จะใช้เลยหรือเก็บไว้':'เลือกอีกครั้ง'}
 else if(a==='guard'&&ph==='rent'&&v==='a'&&guards(p).includes(v)){skill(p,1);rent(p)}
 else if(a==='no'&&ph==='stash')keep(p);
 else if(a==='yes'&&ph==='rent')rent(p);
 else if(a==='yes'&&ph==='buy'&&!S.own[i]&&p.cash>=buyCost(p,i)){const c=buyCost(p,i);p.cash-=c;spend(p,'buy');S.own[i]={o:S.turn,l:0};fx('buy',{t:i,v:c});done(`${p.name} ซื้อ${t.n}${full(t.g,S.turn)?` ครบ${GN[t.g]} ค่าเช่า ×${CFG.rent.district}`:''}`)}
 else if(a==='up'&&ph==='own'&&[1,2,3].includes(v??=1)&&mayUp(p,i,false,v)){upgrade(p,i,upCost(p,i,v),v);done()}
 else if(a==='abil'&&ph==='own'&&mayAbil(i))ability(p,i);
 else if(a==='yes'&&ph==='take'&&mayBuyout(p,i)){const c=buyout(i,p);spend(p,'buy');hitOn(S.own[i].o);seize(p,i,c,1);done()}
 else if(a==='skill'&&v===1&&ph==='take'&&skillOk(p,1)){useSkill(p,1,{t:i});if(aim(p,S.own[i].o))seize(p,i,takeCost(p,i));done()}
 else if(a==='no'&&['buy','own','take','wheel'].includes(ph))done(ph==='wheel'?`${p.name} จอดยานพักก่อน`:'');
 else if(a==='tile'&&ph==='wheel'&&v!==FLY&&T[v]){S.flew=1;say(`${p.name} บินไปลง${T[v].n}`);glide(p,(v-i+N)%N)}
 else if(a==='card'&&ph==='card'&&S.cards.includes(v))takeCard(p,v);
 else if(a==='drop'&&ph==='discard'&&p.hand.includes(v)){p.hand.splice(p.hand.indexOf(v),1);S.trash.push(v);done(`${p.name} ทิ้งการ์ด 1 ใบ`)}
 else if(a==='fee'&&ph==='station')pay(p,CFG.station.fee,-1);
 else if(a==='plus'&&ph==='station'&&mayPlus(p)){if(t.k==='fix')ask('fix',{tiles:growable(p)},'เลือกตึกที่จะอัปเกรด','station');else{p.cash-=CFG.station.plus;const g=charge(p,CFG.station.charge);fx('abil',{t:i,v:-CFG.station.plus,m:`จ่าย ${f(CFG.station.plus)} ได้พลัง +${g}`});done(`${p.name} ชาร์จพลัง +${g}`)}}
 else if(a==='bail'&&ph==='lost'&&p.cash>=CFG.money.bail){p.cash-=CFG.money.bail;toPot(CFG.money.bail);fx('fee',{v:CFG.money.bail,b:1});p.lost=0;S.phase='roll';say(`${p.name} เปิดประตูมิติ กลับมาแล้ว`)}
 else if(a==='stay'&&ph==='lost'){p.lost=0;done(`${p.name} นั่งรอ 1 เทิร์น`)}
 else if(a==='tile'&&ph==='debt'&&S.own[v]?.o===S.turn){p.cash+=sellv(v);fx('sell',{t:v,v:sellv(v)});say(`${p.name} ขาย${T[v].n}ได้ ${f(sellv(v))}`);delete S.own[v];const d=S.debt;if(p.cash>=d.amt)pay(p,d.amt,d.to,d.kind);else S.note=`ยังขาดอีก ${f(d.amt-p.cash)} แตะตึกเพื่อขายต่อ`}
 else if(a==='auto'&&ph==='debt'){while(S.phase==='debt')act('tile',mine(S.turn)[0])}
 else if(a==='next'&&ph==='end'){if(S.again&&!p.out&&!isUp()){S.again=false;S.phase='roll';S.note=`${p.name} ได้ทอยอีกครั้ง`}else{/* หนี้ LUX ครบกำหนดตอนจบเทิร์น */const l=loanOf(p);if(!p.out&&l&&p.tc>=l.till){delete p.buff.loan;pay(p,l.v,l.by,'loan');if(S.phase==='end'&&!p.out)next()}else next()}}
 else return false;
 if(S.hits.length&&S.phase!=='over')comboUp(p);checkWin();return true}
/* หมดเวลาตัดสินใจ: เลือกทางปลอดภัย ไม่ซื้อ ไม่อัปเกรด */
const safe=()=>{const p=cur();switch(S.phase){case'lost':return['stay'];case'rolled':return['go'];case'rent':return['yes'];case'card':return['card',S.cards[0]];case'discard':return['drop',p.hand.at(-1)];case'station':return['fee'];
 case'ask':return S.ask.from?['back']:['pick',S.ask.tiles[0]];case'debt':return['auto'];case'end':return['next'];case'roll':return['roll'];default:return['no']}};
