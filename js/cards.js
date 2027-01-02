/* ---------- ระบบการ์ด ----------
   ข้อมูลการ์ดอยู่ใน config.js (CARDS, HERO, CATS, CFG.card) ไฟล์นี้คือกลไก ไม่แตะหน้าจอ แบ่งเป็น:
   ทะเบียน spec() · จั่ว drawId() · ตรวจเป้า targets() whyNot() · สุ่ม rollR() · ผล EFF · กับดัก TRAPS · ตอบโต้ react() answer() · คิว enq() runQ()
   ลำดับ: playCard() ตรวจ → หักการ์ด → สุ่มครั้งเดียวเก็บในคิว → เป้าหมายตอบโต้ได้ (phase react) → เกิดผล → กลับไปช่วงเดิม
   S.q = คิวผลที่รอทำ, S.react = สิ่งที่รอให้ S.react.o ตัดสินใจ, S.ret = ช่วงที่ต้องกลับไปหลังผลการ์ดจบ ทุกอย่างเป็น JSON */
const HTARGET={smash:'building',bill:'rival',raid:'building',send:'rival',tax:'all',duel:'building'};
/* การ์ดฮีโร่ใช้รูปแบบเดียวกับการ์ดอื่น */
const HCARD=Object.fromEntries(Object.keys(HERO).map(k=>[k,{id:k,hero:1,category:'hero',name:CH[k].en,nameTh:CH[k].u[0],d:CH[k].u[1],targetType:HTARGET[HERO[k].k],effectType:HERO[k].k,randomRange:HERO[k].r,unit:HERO[k].r?'%':'',canBeCountered:true}]));
const spec=id=>CARD[id]||HCARD[id],catOf=c=>c.hero?{n:'การ์ดฮีโร่',en:'HERO',c:CH[c.id].c}:CATS[c.category];
/* ใครต้องตัดสินใจตอนนี้: ปกติคือคนที่ถึงตา ช่วงตอบโต้คือคนที่โดน */
const actor=()=>S.phase==='react'?S.react.o:S.turn;
const rollR=r=>r.min+r.step*R(Math.floor((r.max-r.min)/r.step)+1);
const TURN=['lost','roll','buy','own','take','station','wheel','end'],LAND_PH=['buy','own','take','station','wheel'];

/* ---------- จั่วการ์ด ---------- */
/* สุ่มหมวดตามโอกาส แล้วสุ่มการ์ดในหมวด คนที่ใช้หรือถือการ์ดตำนานแล้วไม่ได้ตำนานอีก */
function drawId(p,only){const l=Object.keys(CATS).filter(k=>only?only.includes(k):k!=='legend'||p.leg<CFG.card.legendary&&!p.hand.some(id=>CARD[id].category==='legend'));let r=RNG()*l.reduce((a,k)=>a+CATS[k].rate,0);const k=l.find(k=>(r-=CATS[k].rate)<0)||l[0],c=CARDS.filter(c=>c.category===k);return c[R(c.length)].id}
const full3=p=>{if(p.hand.length<=CFG.card.hand)return false;S.phase='discard';S.note=`การ์ดเกิน ${CFG.card.hand} ใบ เลือกทิ้ง 1 ใบ`;return true};
function draw(p,n=1){for(let i=0;i<n;i++)p.hand.push(drawId(p));fx('draw',{n});full3(p)||done(`${p.name} ได้การ์ด ${n} ใบ`)}

/* ---------- ตรวจเป้าหมาย ---------- */
const rivalTiles=()=>Object.keys(S.own).map(Number).filter(t=>S.own[t].o!==S.turn&&!S.P[S.own[t].o].out);
/* ใส่คนเดิมได้ไม่เกินกี่ครั้งต่อรอบ (นับใหม่เมื่อถึงตาของเขา) */
/* เหลือคู่แข่งคนเดียวใส่ได้มากขึ้น ไม่อย่างนั้นต่อคอมโบไม่ได้ */const perTarget=()=>rivals().length>1?CFG.card.perTarget:CFG.card.duelTarget,hittable=j=>S.P[j].atk<perTarget(),foes=fn=>({players:rivals().filter(j=>hittable(j)&&fn(S.P[j],j))}),lots=fn=>({tiles:rivalTiles().filter(t=>hittable(S.own[t].o)&&fn(S.own[t],t))});
const myTraps=i=>Object.keys(S.trap).filter(t=>S.trap[t].by===i).length,trapSpots=()=>({tiles:T.map((_,t)=>t).filter(t=>t%8&&!S.trap[t])});
const soft=w=>w.l<TOP;
/* ผลของการ์ดแต่ละแบบ: tg เป้าที่เลือกได้ no ข้อความเมื่อไม่มีเป้า run ทำผล (x = {by คนใช้, o คนโดน, t ช่อง, v ค่าที่สุ่มได้}) */
const EFF={
 push:{tg:()=>foes(q=>!q.lost),no:'ไม่มีคู่แข่งที่ย้ายได้ตอนนี้',run(x){const q=S.P[x.o];if(q.lost)return miss(x);shove(x.o,x.v,x.dir,1,x.id)}},
 swap:{tg:p=>p.lost?{players:[]}:foes(q=>!q.lost),no:'ไม่มีคู่แข่งที่สลับที่ได้ตอนนี้',run(x){const p=S.P[x.by],q=S.P[x.o];[p.pos,q.pos]=[q.pos,p.pos];fx('swap',{p:x.by,o:x.o});say(`${p.name} สลับที่กับ ${q.name}`)}},
 legs:{tg:()=>foes(q=>!bv(q,'legs')),no:'คู่แข่งขาสั่นอยู่แล้ว',run(x){const q=S.P[x.o];give(q,'legs',x.v,null);fx('legs',{p:x.by,o:x.o,v:x.v});say(`${q.name} ขาสั่น ทอยครั้งหน้าแต้มลด ${x.v}`)}},
 steal:{tg:()=>foes(q=>q.cash>0),no:'คู่แข่งไม่มีเงินให้ขโมย',run(x){const q=S.P[x.o],v=Math.min(q.cash,x.v);q.cash-=v;S.P[x.by].cash+=v;fx('thief',{p:x.by,o:x.o,v});say(`${S.P[x.by].name} ขโมยเงิน ${q.name} ${f(v)}`)}},
 crash:{tg:()=>lots(w=>w.l>0&&soft(w)),no:'ยังไม่มีตึกคู่แข่งที่เป็น LV2 หรือ LV3',pick:w=>w.l>0&&soft(w),run(x){const w=S.own[x.t];if(!w||!w.l||!soft(w))return miss(x);const n=Math.min(w.l,x.v);w.l-=n;fx('crash',{p:x.by,o:w.o,t:x.t,l:w.l,v:n});say(`${T[x.t].n}ของ ${S.P[w.o].name} ถล่ม เหลือ ${LV[w.l]}`)}},
 shut:{tg:()=>lots((w,t)=>!isOff(t)),no:'ไม่มีตึกคู่แข่งให้ปิด',pick:(w,t)=>!isOff(t),run(x){const w=S.own[x.t];if(!w)return miss(x);shutFor(x.t,x.v);fx('off',{p:x.by,t:x.t,o:w.o,m:x.v});say(`${T[x.t].n}ของ ${S.P[w.o].name} ถูกปิด เก็บค่าเช่าไม่ได้ ${x.v} รอบ`)}},
 drain:{tg:()=>foes(q=>q.en>0),no:'คู่แข่งไม่มีพลังให้ดูด',run(x){const v=-charge(S.P[x.o],-x.v);charge(S.P[x.by],v);fx('drain',{p:x.by,o:x.o,v});say(`${S.P[x.by].name} ดูดพลัง ${S.P[x.o].name} ${v}`)}},
 trapCash:{trap:1},trapSlide:{trap:1},trapWarp:{trap:1},trapNet:{trap:1},
 recover:{ok:p=>sick(p).length>0,no:'คุณยังไม่มีผลร้ายติดตัว',run(x){const p=S.P[x.by],l=sick(p);delete p.buff.legs;delete p.buff.net;mine(x.by).forEach(t=>delete S.own[t].off);fx('recover',{p:x.by,l});say(`${p.name} กู้คืนระบบ ล้าง${l.join(' ')}`)}},
 time:{ok:()=>!S.xt,no:'กำลังอยู่ในเทิร์นพิเศษ',run(x){S.extra+=x.v;fx('time',{p:x.by,v:x.v});say(`${S.P[x.by].name} ได้เล่นต่ออีก ${x.v} เทิร์น`)}},
 destiny:{run(x,c){S.sets=Array.from({length:c.sets},()=>[1+R(6),1+R(6)]);S.ret=null;S.phase='sets';S.note='เลือกลูกเต๋า 1 ชุดไว้เดิน'}},
 empire:{tg:(p,c)=>({tiles:rivalTiles().filter(t=>rivalLot(p,t)&&p.cash>=Math.round(worth(t)*c.randomRange.max/100))}),no:'เงินไม่พอซื้อตึกคู่แข่งหลังไหนเลย',run(x){const p=S.P[x.by];hitOn(S.own[x.t].o);seize(p,x.t,Math.round(worth(x.t)*x.v/100),1)}},
 hope:{ok:()=>isLast(S.turn),no:'ใช้ได้เฉพาะคนที่ทรัพย์สินน้อยที่สุด',run(x){const p=S.P[x.by],e=charge(p,x.e);p.cash+=x.v;fx('hope',{p:x.by,v:x.v,e});say(`${p.name} ได้พลังแห่งความหวัง ${f(x.v)} และพลัง ${e}`)}},
 /* การ์ดฮีโร่ */
 smash:{tg:()=>lots(soft),no:'ยังไม่มีตึกคู่แข่งให้ทุบ',run(x){const w=S.own[x.t],h=HERO.zig,p=S.P[x.by];if(!w||!soft(w))return miss(x);p.vold=1;const shut=!w.l;if(shut)shutFor(x.t,h.rounds);else w.l-=Math.min(w.l,Math.floor(h.down*(x.m||1)));const u=growable(p).sort((a,b)=>S.own[b].l-S.own[a].l||worth(b)-worth(a))[0];if(u!=null)S.own[u].l+=h.up;fx('smash',{p:x.by,t:x.t,o:w.o,l:w.l,shut:shut?h.rounds:0,u,ul:u!=null?S.own[u].l:0});say(`${p.name} ทุบ${T[x.t].n}${u!=null?` แล้ว${T[u].n}เป็น${LV[S.own[u].l]}`:''}`)}},
 bill:{ok:p=>mine(S.P.indexOf(p)).some(t=>rentOf(t)>0),tg:()=>foes(q=>q.cash>0),no:'ต้องมีตึกที่เก็บค่าเช่าได้ก่อน',run(x){const t=dearest(x.by),q=S.P[x.o];if(t==null)return miss(x);const v=Math.min(q.cash,Math.round(Math.min(HERO.aegis.max,rentOf(t))*(x.m||1)));q.cash-=v;S.P[x.by].cash+=v;fx('billed',{p:x.by,o:x.o,t,v});say(`${q.name} โดนโยนบิล จ่ายค่าเช่า${T[t].n}ให้ ${S.P[x.by].name} ${f(v)}`)}},
 raid:{tg:p=>({tiles:rivalTiles().filter(t=>hittable(S.own[t].o)&&rivalLot(p,t)&&p.cash>=raidCost(t))}),no:'เงินไม่พอซื้อตึกคู่แข่งหลังไหนเลย',run(x){const p=S.P[x.by];if(!S.own[x.t]||p.cash<raidCost(x.t))return miss(x);seize(p,x.t,raidCost(x.t));const w=S.own[x.t];if(HERO.vex.up&&w.l<TOP){const n=Math.min(TOP-w.l,HERO.vex.up);w.l+=n;fx('up',{p:x.by,t:x.t,l:w.l,v:0,n})}}},
 send:{tg:()=>({...foes(q=>!q.lost),dest:T.map((_,t)=>t).filter(t=>t!==LOST)}),no:'ไม่มีคู่แข่งที่ส่งไปได้ตอนนี้',run(x){const q=S.P[x.o];if(q.lost)return miss(x);q.pos=x.to;fx('sent',{p:x.by,o:x.o,t:x.to,n:x.id});say(`${S.P[x.by].name} พา ${q.name} ไปทิ้งที่${T[x.to].n}`);enq({k:'arr',o:x.o,hop:1,auto:1})}},
 tax:{ok:()=>rivals().some(j=>S.P[j].cash>0&&hittable(j)),no:'คู่แข่งไม่มีเงินให้เก็บ',run(x){const q=S.P[x.o],v=Math.min(Math.round(HERO.lux.max*(x.m||1)),Math.round(q.cash*Math.min(100,x.v)/100));q.cash-=v;S.P[x.by].cash+=v;fx('tax',{p:x.by,o:x.o,v});say(`${q.name} จ่ายภาษีให้ ${S.P[x.by].name} ${f(v)}`)}},
 /* ทอยคนละสองลูก เสมอ = คนท้าชนะ */
 duel:{ok:p=>p.cash>=HERO.hex.v,tg:p=>({tiles:rivalTiles().filter(t=>hittable(S.own[t].o)&&rivalLot(p,t))}),no:`ต้องมีเงิน ${f(HERO.hex.v)} และมีตึกคู่แข่งให้ท้าชิง`,run(x){const w=S.own[x.t],p=S.P[x.by],q=S.P[x.o];if(!w)return miss(x);const me=[1+R(6),1+R(6)],you=[1+R(6),1+R(6)],win=me[0]+me[1]>=you[0]+you[1],v=win?0:Math.min(p.cash,HERO.hex.v);S.duel={id:(S.duel?.id||0)+1,p:x.by,o:x.o,t:x.t,me,you,win};if(win)claim(x.t);else{p.cash-=v;q.cash+=v}fx('duel',{p:x.by,t:x.t,o:x.o,win,v});say(win?`${p.name} ชนะดวล ได้${T[x.t].n}ไปฟรี`:`${p.name} แพ้ดวล จ่าย ${q.name} ${f(v)}`)}}};
const miss=x=>{fx('miss',{p:x.by,o:x.o});say('ไม่มีผล')},shutFor=(t,n)=>S.own[t].off=Math.max(S.own[t].off||0,S.tn+n*roundsOn());
/* คอมโบทำให้ VEX ซื้อถูกลง: หารด้วยตัวคูณ */const raidCost=t=>Math.round(worth(t)*HERO.vex.v/boost(S.P[S.turn])),dearest=i=>mine(i).filter(t=>rentOf(t)>0).sort((a,b)=>rentOf(b)-rentOf(a))[0];
/* ผลร้ายที่ติดตัว ล้างได้ด้วยกู้คืนระบบ */
const sick=p=>[bv(p,'legs')&&'ขาสั่น',bv(p,'net')&&'ตาข่าย',mine(S.P.indexOf(p)).some(isOff)&&'ตึกที่ถูกปิด'].filter(Boolean);
/* เป้าที่เลือกได้: null = ไม่ต้องเลือก, {players}, {tiles}, {players, dest} */
function targets(p,c){const e=EFF[c.effectType];if(c.targetType==='tile')return myTraps(S.P.indexOf(p))<CFG.card.traps?trapSpots():{tiles:[]};return e?.tg?e.tg(p,c):null}
const heroCost=()=>Math.round(E.hero*(ev('frenzy')?EVT('frenzy').v:1));
/* ทำไมใช้การ์ดนี้ไม่ได้ตอนนี้ ('' = ใช้ได้) หน้าจอใช้บอกเหตุผลบนการ์ด id 'hero' = การ์ดฮีโร่ของคนนั้น */
function whyNot(p,id,ph=S.phase){const hero=id==='hero',c=hero?HCARD[p.ch]:CARD[id],i=S.P.indexOf(p);if(!c||p.out||!hero&&!p.hand.includes(id))return'ไม่มีการ์ดนี้';
 if(c.targetType==='react')return'เกมจะถามเองตอนคุณโดนโจมตีหรือเหยียบกับดัก';if(c.targetType==='rent')return'เกมจะถามเองตอนคุณต้องจ่ายค่าเช่า';
 if(i!==S.turn)return'ใช้ได้ในเทิร์นของคุณ';
 if(hero){if(bv(p,'net'))return'โดนตาข่าย ใช้การ์ดฮีโร่ไม่ได้';if(p.en<heroCost())return`ต้องมีพลัง ${heroCost()} (ตอนนี้ ${p.en})`}
 if(c.category==='legend'){if(S.xt)return'ใช้การ์ดตำนานในเทิร์นพิเศษไม่ได้';if(p.leg>=CFG.card.legendary)return`ใช้การ์ดตำนานได้เกมละ ${CFG.card.legendary} ใบ`}
 if(c.maxUsesPerGame&&(p.uses[id]||0)>=c.maxUsesPerGame)return'ใช้ครบจำนวนในเกมนี้แล้ว';
 if(!(c.when||TURN).includes(ph))return c.when?.[0]==='roll'?'ใช้ได้ก่อนทอยเต๋า':'รอจังหวะนี้จบก่อน';
 const e=EFF[c.effectType];if(e.ok&&!e.ok(p))return e.no;
 if(c.targetType==='tile'&&myTraps(i)>=CFG.card.traps)return`วางกับดักได้พร้อมกัน ${CFG.card.traps} อัน`;
 const a=targets(p,c);if(a&&!(a.tiles||a.players).length)return rivals().length&&rivals().every(j=>!hittable(j))&&c.targetType!=='tile'?`โจมตีคนเดิมได้ ${perTarget()} ครั้งต่อรอบ`:e.no||'ไม่มีเป้าหมาย';return''}
const cardOk=(p,id,ph)=>!whyNot(p,id,ph),usable=p=>['hero',...new Set(p.hand)].filter(id=>cardOk(p,id));

/* ---------- ใช้การ์ด ---------- */
/* การ์ดที่นับเป็น HIT และการ์ดที่ตัวคูณคอมโบมีผล */
const hits1=c=>['move','attack','hero'].includes(c.category),scales=c=>hits1(c)&&(!!c.randomRange||['smash','bill'].includes(c.effectType));
const spendCard=(p,id)=>{p.hand.splice(p.hand.indexOf(id),1);p.uses[id]=(p.uses[id]||0)+1};
/* v = {id, o คู่แข่ง, t ช่อง, to ช่องปลายทาง} คืน false ถ้าใช้ไม่ได้ ไม่หักอะไร */
function playCard(p,v){const id=v?.id;if(!id||!cardOk(p,id))return false;const hero=id==='hero',c=hero?HCARD[p.ch]:CARD[id],a=targets(p,c);let{o,t,to}=v;
 if(c.targetType==='random')o=a.players[R(a.players.length)];
 else if(a?.tiles){if(!a.tiles.includes(t))return false;o=c.targetType==='tile'?undefined:S.own[t].o}
 else if(a?.players){if(!a.players.includes(o))return false;if(a.dest&&(!a.dest.includes(to)||to===S.P[o].pos))return false}
 S.ret={ph:S.phase,note:S.note,pos:p.pos};S.phase='run';
 if(hero)p.en-=heroCost();else spendCard(p,id);if(c.category==='legend')p.leg++;p.used++;
 const x={k:'hit',id:c.id,by:S.turn};if(o!=null)x.o=o;if(t!=null&&a?.tiles)x.t=t;if(to!=null&&a?.dest)x.to=to;
 const trap=EFF[c.effectType].trap;/* สุ่มครั้งเดียวที่นี่ กับดักสุ่มตอนมีคนเหยียบ */
 if(c.randomRange&&!trap)x.v=rollR(c.randomRange);/* คอมโบคูณเฉพาะการ์ดที่ใส่คู่แข่ง b = ค่าที่สุ่มได้ก่อนคูณ */if(scales(c)){x.m=boost(p);if(x.v!=null){x.b=x.v;x.v=Math.round(x.v*x.m)}}if(c.energy)x.e=rollR(c.energy);if(c.dir!=null)x.dir=c.dir||(R(2)?1:-1);
 fx('use',{n:c.id,o:x.o,t:x.t,to:x.to,v:x.v,b:x.b,m:x.m>1?x.m:undefined,h:hits1(c)?p.combo+1:undefined,e:x.e,dir:x.dir});say(`${p.name} ใช้การ์ด${c.nameTh}`);
 if(trap){S.trap[t]={n:c.id,by:S.turn,till:S.tn+CFG.card.trapRounds*roundsOn()};say(`${p.name} วาง${c.nameTh}ที่${T[t].n}`)}
 else if(c.targetType==='all')for(const j of rivals()){if(hittable(j)&&S.P[j].cash>0){S.P[j].atk++;enq({...x,o:j})}}
 else{if(o!=null&&['move','attack','hero'].includes(c.category))S.P[o].atk++;enq(x)}
 return true}

/* ---------- คิวผล ---------- */
const enq=x=>{S.q.push(x)};
function runQ(){let k=0;while(S.q.length&&!['react','over','sets'].includes(S.phase)){if(++k>60){S.q=[];break}STEP[S.q[0].k](S.q.shift())}
 if(S.q.length||!S.ret||['react','over','sets'].includes(S.phase))return;
 /* กลับไปช่วงเดิม ถ้าตัวเองถูกย้ายออกจากช่องที่กำลังตัดสินใจ หรือหลุดมิติ ถือว่าจบช่วงนั้น */
 const r=S.ret,p=cur();S.ret=null;S.phase=r.ph;if(p.out||p.lost&&r.ph!=='lost'||LAND_PH.includes(r.ph)&&p.pos!==r.pos||r.ph==='take'&&!(rivalLot(p,p.pos)&&mayBuyout(p,p.pos))||r.ph==='own'&&!(mayUp(p,p.pos)||mayAbil(p.pos)))S.phase='end';else S.note=r.note}
const STEP={
 /* การ์ดกำลังจะโดน x.o */
 hit(x){const c=spec(x.id),q=S.P[x.o];if(q?.out)return;if(q&&x.o!==x.by&&c.canBeCountered){const l=[];if(q.hand.includes('shield'))l.push('shield');if(c.reflect&&!x.refl&&q.hand.includes('reflect'))l.push('reflect');if(l.length&&!x.refl)return react('hit',x,l,`${S.P[x.by].name} ใช้${c.nameTh}ใส่คุณ`)}land1(x)},
 /* ไปถึงช่องใหม่: ดูกับดักก่อน แล้วค่อยเป็นผลของช่อง */
 arr(x){const q=S.P[x.o],t=q.pos,tr=S.trap[t];if(caught(t,x.o)&&!(x.hop>=CFG.card.chain&&MOVER.includes(CARD[tr.n].effectType))){if(q.hand.includes('shield'))return react('trap',{...x,t,n:tr.n,by:tr.by},['shield'],`เหยียบ${CARD[tr.n].nameTh}ของ ${S.P[tr.by].name}`);return spring(x)}enq1({k:'tile',o:x.o,auto:x.auto})},
 tile(x){x.auto?visit(x.o):land(S.P[x.o])}};
const enq1=x=>S.q.unshift(x),MOVER=['trapSlide','trapWarp'];
function land1(x){const c=spec(x.id);EFF[c.effectType].run(x,c);if(x.o!=null&&!x.refl&&x.by===S.turn&&c.category!=='legend'){hitOn(x.o,x.id);headhunt(S.P[x.by],x.o)}}
/* ย้ายคนด้วยการ์ดหรือกับดัก ไม่ได้เงินจุดเริ่ม hop = ย้ายต่อเนื่องมากี่ทอดแล้ว */
function shove(o,n,dir,hop,why,auto=1){const q=S.P[o],l=[];for(let i=0;i<n;i++){q.pos=(q.pos+dir+N)%N;l.push(q.pos)}fx('shove',{o,l,n:why,dir});say(`${q.name} ${dir<0?'ถอยหลัง':'ไปข้างหน้า'} ${n} ช่อง ไปหยุดที่${T[q.pos].n}`);enq1({k:'arr',o,hop,auto})}
/* กับดักทำงาน แล้วหายไป */
function spring(x){const q=S.P[x.o],t=q.pos,tr=S.trap[t],c=CARD[tr.n],v=c.randomRange?rollR(c.randomRange):0;delete S.trap[t];let m=v;if(c.effectType==='trapCash'){m=Math.min(q.cash,v);q.cash-=m}
 const to=c.effectType==='trapWarp'?(()=>{const l=T.map((_,i)=>i).filter(i=>i!==t&&i!==LOST);return l[R(l.length)]})():undefined;
 fx('spring',{p:x.o,o:tr.by,n:tr.n,t,v:m,r:v,to});say(`${q.name} เหยียบ${c.nameTh}ของ ${S.P[tr.by].name}`);
 if(c.effectType==='trapSlide')return shove(x.o,v,1,x.hop+1,'ice',x.auto||0);
 if(to!=null){q.pos=to;return enq1({k:'arr',o:x.o,hop:x.hop+1,auto:x.auto})}
 if(c.effectType==='trapCash'){toPot(m);news(`${q.name} โดนระเบิด เสีย ${f(m)} เข้ากองกลาง`)}
 if(c.effectType==='trapNet'&&v>bv(q,'net'))q.buff.net={v:1,till:q.tc+v};
 enq1({k:'tile',o:x.o,auto:x.auto})}
/* คนที่ถูกย้ายไปหยุด: ผลของช่องเกิดเอง ไม่มีการซื้อ ไม่ล้มละลาย จ่ายเท่าที่มี */
function visit(o){const q=S.P[o],i=q.pos,t=T[i],w=S.own[i];pickRain(q,i,o);
 if(t.k==='prop'){if(!w||w.o===o||isOff(i))return;const amt=rentOf(i,q);if(amt<=0)return;const x={o,by:w.o,t:i,amt,auto:1};if(q.hand.includes('vip'))return react('rent',x,['vip'],`ต้องจ่ายค่าเช่า${T[i].n} ${f(amt)}`);return payAuto(x)}
 if(t.k==='card'&&q.hand.length<CFG.card.hand){q.hand.push(drawId(q));fx('draw',{p:o,n:1});return say(`${q.name} ได้การ์ด 1 ใบจากกล่องสมบัติ`)}
 if(t.k==='fix'||t.k==='bolt'){const v=Math.min(q.cash,CFG.station.fee);q.cash-=v;toPot(v);fx('fee',{p:o,v});return say(`${q.name} จ่าย ${f(v)} เข้ากองกลาง`)}
 if(t.k==='stage'){const x=S.pot;S.pot=CFG.money.pot;q.cash+=x;fx('pot',{p:o,t:i,v:x});return say(`${q.name} คว้ารางวัลกองกลาง ${f(x)}`)}
 if(t.k==='lost'){q.lost=1;if(o===S.turn)S.again=false;fx('lost',{p:o,m:''});say(`${q.name} หลุดมิติ`)}}
function payAuto(x){const q=S.P[x.o],v=Math.min(q.cash,x.amt);q.cash-=v;fx('rent',{p:x.o,t:x.t,o:x.by,v});spend(q,'cut');credit(x.t,v);charge(q,E.rentPaid);say(`${q.name} จ่ายค่าเช่า ${f(v)} ให้ ${S.P[x.by].name}`)}

/* ---------- ตอบโต้ ----------
   เปิดเฉพาะเมื่อคนที่โดนถือการ์ดที่ใช้ได้จริง คนนั้นตอบ act('counter', id) หรือ act('pass') หมดเวลา = ไม่ใช้ */
function react(kind,x,opts,note){S.react={id:(S.reactN=(S.reactN||0)+1),kind,o:x.o,by:x.by,n:x.id||x.n||null,t:x.t??null,v:x.v??null,amt:x.amt??null,opts,x};S.phase='react';S.note=note}
/* เวลาตอบ (วินาที): ค่าเช่าในเทิร์นตัวเองใช้เวลาคิดปกติ */
const reactSec=()=>S.react.kind==='rent'&&S.react.o===S.turn?S.prompt:CFG.card.react;
function answer(id){const r=S.react,x=r.x,q=S.P[x.o];if(id&&!(r.opts.includes(id)&&q.hand.includes(id)))return false;S.react=null;S.phase='run';if(id)spendCard(q,id);
 if(r.kind==='rent'){let amt=x.amt;if(id){const v=rollR(CARD.vip.randomRange);amt=Math.round(amt*(1-v/100));fx('vip',{p:x.o,o:x.by,t:x.t,v,m:x.amt-amt});news(`${q.name} ใช้บัตรผ่าน VIP ลดค่าเช่า ${v}%`)}
  if(x.auto)payAuto({...x,amt});else if(amt>0)pay(q,amt,x.by,'rent');else{spend(q,'cut');bid(q,`${q.name} ไม่ต้องจ่ายค่าเช่า${T[x.t].n}`)}return true}
 if(r.kind==='trap'){if(!id){spring({k:'arr',o:x.o,hop:x.hop,auto:x.auto});return true}delete S.trap[x.t];fx('block',{p:x.o,o:x.by,n:x.n,trap:1});say(`${q.name} ใช้โล่จักรวาลกัน${CARD[x.n].nameTh}`);enq1({k:'tile',o:x.o,auto:x.auto});return true}
 const c=spec(x.id);if(!id)land1(x);
 else if(id==='shield'){fx('block',{p:x.o,o:x.by,n:x.id});say(`${q.name} ใช้โล่จักรวาลกัน${c.nameTh}`);breakCombo(x.by,x.o)}
 else{/* สะท้อน: ค่าที่สุ่มได้ค่าเดิม ใส่ตึกก็โดนตึกแพงสุดของคนใช้ สะท้อนซ้ำไม่ได้ */const y={...x,o:x.by,by:x.o,refl:1};fx('reflect',{p:x.o,o:x.by,n:x.id,v:x.v});say(`${q.name} สะท้อน${c.nameTh}กลับไปหา ${S.P[x.by].name}`);breakCombo(x.by,x.o);
  if(c.targetType==='building'){y.t=mine(x.by).filter(t=>EFF[c.effectType].pick(S.own[t],t)).sort((a,b)=>worth(b)-worth(a))[0];if(y.t==null){miss(y);return true}}land1(y)}
 return true}

/* ---------- โหมดทดสอบการ์ด (เครื่องเดียวกันเท่านั้น) ---------- */
function debugGive(p,id){if(!S.debug||!CARD[id]||S.phase==='react')return false;if(p.hand.length>=CFG.card.hand)p.hand.shift();p.hand.push(id);p.leg=0;p.uses={};p.en=E.max;S.P.forEach(q=>q.atk=0);return true}
