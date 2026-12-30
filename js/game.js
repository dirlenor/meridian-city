function openGame(){show(true);shown={};seen={roll:S.rollId,mv:S.mv?.id,over:0,fx:S.fx?.id||0,cut:S.fx?.id||0,bh:S.fx?.id||0,duel:S.duel?.id,strike:S.strike?.id,bend:S.bossEnd?.id,arena:arenaLv(),evn:S.ev?S.evn:-1,rush:isRush(),up:isUp()};clk=now();S.P.forEach((p,i)=>shown[i]=p.pos);seen.cash=S.P.map(p=>p.cash);disp=[...seen.cash];live={};for(const k in goalCash)delete goalCash[k];$('fly').textContent='';seen.seq=S.seq;seen.own=JSON.parse(JSON.stringify(S.own));seen.turn=-1;seen.ph=S.phase;seen.out=S.P.filter(p=>p.out).length;seen.lost=S.P.filter(p=>p.lost).length;V.mode('game');V.boss('set',S.ev?.k==='boss');V.stage(arenaLv(),true);CUTIN.load(S.P.map(p=>p.ch));V.people(S.P.map(p=>p.ch));V.setDice(S.dice);busy=false;scrollTo(0,0);if($('dlg').open)$('dlg').close();sync()}
const toks=()=>V.place(S.P.map((p,i)=>shown[i]),S.turn,S.P.map(p=>p.out));
const READ=2700;/* การ์ดกลางจอต้องค้างอย่างน้อยเท่านี้ (มิลลิวินาที) */
async function sync(){clearTimeout(timer);clearTimeout(helpT);help=0;if(busy){again=true;return}busy=true;
 do{again=false;const g=S.gid;
  /* ฉากเปิดตัวท่า เล่นก่อนผลของมัน ทุกเครื่องเห็นเหมือนกัน */
  {const l=(S.fxs||[]).filter(x=>x.id>seen.cut&&x.k==='skill');seen.cut=S.fx?.id||0;for(const x of l){panel(true);const p=S.P[x.p],j=x.o??S.own[x.t]?.o;await CUTIN.play(p.ch,x.n,{name:p.name,to:j!=null&&j!==x.p?S.P[j].name:''});if(!S||S.gid!==g)break}if(!S||S.gid!==g)break}
  if(S.duel&&S.duel.id!==seen.duel){seen.duel=S.duel.id;await duelShow(S.duel,g);if(!S||S.gid!==g)break}
  if(S.rollId!==seen.roll){seen.roll=S.rollId;panel(true);if(S.dice[0]){const ms=V.roll(S.dice);if(!ms)SFX.play('roll');V.setDice(S.dice);if(ms)await wait(ms+60);if(!S||S.gid!==g)break;V.total(S.dice,S.again);await wait(calm?500:1500)}}
  if(!S||S.gid!==g)break;await bossShow(g);if(!S||S.gid!==g)break;V.setDice(S.dice);
  if(S.mv&&S.mv.id!==seen.mv){seen.mv=S.mv.id;panel(true);const k=S.P.findIndex(p=>p.id===S.mv.pid),path=S.mv.path;toks();if(!calm){await wait(200);V.fast(path.length>12);V.run(k,path.length);let left=path.length;for(const x of path){if(!S)break;shown[k]=x;toks();SFX.play('step',path.length-left);V.count(k,left--);await wait(path.length>12?105:265)}V.count();}}
  /* ย้ายที่โดยไม่ได้เดิน เช่น หลุดมิติ สลับที่ ให้กล้องตามไปดูก่อน */
  if(S&&!calm&&S.P.some((p,i)=>!p.out&&p.pos!==shown[i])){S.P.forEach((p,i)=>shown[i]=p.pos);V.run(S.turn,1);toks();await wait(750);if(!S||S.gid!==g)break}
  if(S)S.P.forEach((p,i)=>shown[i]=p.pos)
 }while(again&&S);
 busy=false;V.look('home',420);if(!S)return;paint();
 if(S.phase==='over'){if(!seen.over){seen.over=1;(S.win||[]).forEach(i=>V.act(i,'cheer'));result()}return}
 if(cur().bot&&runsBots())timer=setTimeout(()=>{if(S&&!$('game').hidden&&cur().bot&&!busy)bot()},(S.phase==='roll'?950:S.phase==='rolled'||S.phase==='ask'?1300:Math.max(S.phase==='end'?1500:1100,READ-(now()-seen.midAt)))+V.morphing());
 else if(mode==='online'&&cur().id!==me)helpT=setTimeout(()=>{help=1;paint()},25000)}
/* ช่องที่แตะเลือกได้ตอนนี้ */
const canTap=i=>canAct()&&(S.phase==='wheel'?i!==FLY:S.phase==='debt'?S.own[i]?.o===S.turn:S.phase==='ask'&&!!S.ask.tiles?.includes(i));
const BN={up:v=>`อัปเกรดลด ${pc(v)}`,buy:v=>`ซื้อที่ดินลด ${pc(v)}`,cut:v=>`จ่ายค่าเช่าลด ${pc(v)}`,ban:()=>'ห้ามอัปเกรดตึก',single:()=>'ทอยครั้งหน้าได้ลูกเดียว',fate:v=>`แต้มทอยครั้งหน้าถูกกำหนดเป็น ${v}`,mirror:()=>'โล่สะท้อนท่าแรกที่โดน',bill:(v,b)=>`${S.P[b.by].name} จ่ายค่าเช่าแทน`,loan:(v,b)=>`ต้องคืน ${f(v)} ให้ ${S.P[b.by].name}`,step:(v,b)=>`แต้มเดิน ${b.pm?'±':'+'}${v}`};
const buffs=p=>Object.entries(p.buff).filter(([,b])=>alive(b,p)).map(([k,b])=>BN[k](b.v,b)+(b.till==null?'':` (อีก ${left(S.P.indexOf(p),b)} เทิร์น)`));
/* ป้ายผลที่ติดตัวผู้เล่น: [ข้อความสั้น, ดี/ร้าย] นับเทิร์นของคนนั้น */
const CHIP={ban:(b,n)=>['ห้ามสร้าง '+n],loan:(b,n)=>[`หนี้ ${b.v/1000}k อีก ${n}`],single:()=>['เต๋าลูกเดียว'],fate:b=>['ล็อกแต้ม '+b.v],mirror:(b,n)=>['โล่สะท้อน '+n,1],bill:(b,n)=>['โยนบิล '+n,1]};
const left=(i,b)=>b.till-S.P[i].tc+(i===S.turn?1:0),chips=i=>Object.entries(S.P[i].buff).filter(([k,b])=>CHIP[k]&&alive(b,S.P[i])).map(([k,b])=>{const c=CHIP[k](b,left(i,b));return`<i class="${c[1]?'good':''}">${c[0]}</i>`}).join('');
/* ดวลของ HEX: ทอยคนละรอบกลางลาน */
async function duelShow(d,g){panel(true);V.calmBoard();for(const[i,v]of[[d.p,d.me],[d.o,d.you]]){ban(`${esc(S.P[i].name)} ทอย`,`ชิง${T[d.t].n}`,CH[S.P[i].ch].c,1);const ms=V.roll(v);if(!ms)V.setDice(v);await wait(ms+60);if(!S||S.gid!==g)return;V.total(v,false);await wait(calm?700:1500);if(!S||S.gid!==g)return}
 const w=d.win?d.p:d.o;ban(`${esc(S.P[w].name)} ชนะดวล!`,d.win?`ได้${T[d.t].n}ไปฟรี`:`รับเงิน ${f(HERO.hex.u.v)}`,CH[S.P[w].ch].c,1);V.look('home',200);V.act(w,'cheer',1.6);await wait(1200)}
/* บอส: ทอยโจมตีเสริม → ลูกพลังพุ่งใส่ → ฉากจบ (ล้ม หรือทุบเมือง) และฉากเปิดตัวตอนบอสมา เทียบ id กับ seen ทุกเครื่องเล่นเหมือนกัน */
async function bossShow(g){const ok=()=>S&&S.gid===g,k=S.strike;
 if(k&&k.id!==seen.strike){seen.strike=k.id;const p=S.P[k.p];panel(true);ban(`${esc(p.name)} โจมตีบอส!`,'ทอยแล้วตีตามแต้ม',CH[p.ch].c,1);V.act(k.p,'cheer',1);const ms=V.roll(k.d);if(!ms)V.setDice(k.d);await wait(ms+60);if(!ok())return;V.total(k.d,false);await wait(calm?600:1300);if(!ok())return}
 const hits=(S.fxs||[]).filter(x=>x.k==='bosshit'&&x.id>seen.bh);seen.bh=S.fx?.id||0;
 for(const x of hits){panel(true);const ms=V.boss('hit',x.v,CH[S.P[x.p].ch].c);setTimeout(()=>ok()&&hpBar(x.hp,x.max),calm?0:430);await wait(ms);if(!ok())return}
 const b=S.bossEnd;if(b&&b.id!==seen.bend){seen.bend=b.id;panel(true);$('ev').hidden=true;const ms=V.boss(b.win?'die':'atk'),row=b.l.map(([i,m])=>`<i style="--c:${CH[S.P[i].ch].c}">${face(S.P[i].ch)}<u>${m<0?'−':'+'}${f(Math.abs(m))}</u></i>`).join('');
  setTimeout(()=>ok()&&ban(b.win?'ล้มบอสได้แล้ว!':'บอสถล่มเมือง!',`${b.win?`${esc(S.P[b.by].name)} ปิดฉาก รับเพิ่ม ${f(BOSS.last)} ที่เหลือแบ่งตามดาเมจ`:'ทุกคนจ่ายค่าซ่อมเข้ากองกลาง'}<span class="pay">${row}</span>`,b.win?'#ffb52e':'#c4162e',1),calm?0:b.win?1250:1450);await wait(ms+1500);if(!ok())return}
 if(S.ev?.k==='boss'&&seen.evn!==S.evn){panel(true);banner();await wait(V.boss('in')+200)}else if(S.ev?.k!=='boss')V.boss('set',false)}
/* แถบเลือดบอสใน #ev */
function hpBar(hp,max){const e=$('ev').querySelector('.hp');if(!e)return;e.style.setProperty('--h',hp/max);e.querySelector('b').textContent=`${hp} / ${max}`;e.classList.remove('hurt');void e.offsetWidth;e.classList.add('hurt')}
/* ป้ายบนช่อง */
const tags=()=>[...T.keys()].map(t=>{const w=S.own[t],l=[];if(w){if(isOff(t))l.push('ปิดชั่วคราว');const g=flagOf(t);if(g)l.push('ธง '+S.P[g.by].name);if(alive(w.hype,S.P[w.o]))l.push('ค่าเช่า +'+pc(w.hype.v))}if(S.box[t]!=null)l.push('กล่อง ?');return[t,l.join(' · ')]}).filter(x=>x[1]);
function paint(){V.board(S.own,S.P,T.map((_,i)=>i).filter(canTap));S.P.forEach((p,i)=>V.vold(i,!!p.vold));
 V.marks(tags());const al=arenaLv();if(al!==seen.arena){const up=al>seen.arena;seen.arena=al;if(V.stage(al)||up)ban('สนามอัปเกรด!',`${ARN[al]} จากเงินกองกลาง ${f(S.fund)}`,'#e08a00')}
 S.P.forEach((p,i)=>{const d=p.cash-seen.cash[i];if(d){live[i]=(live[i]||0)+1;money(i,d)}seen.cash[i]=p.cash});
 const old={};$('pl').querySelectorAll('.p').forEach(e=>old[e.dataset.p]=e.getBoundingClientRect());
 /* เรียงตามเงินสด มากอยู่บน คนล้มละลายอยู่ล่างสุด แล้วเลื่อนจากที่เดิมไปที่ใหม่ */
 const order=S.P.map((_,i)=>i).sort((a,b)=>S.P[a].out-S.P[b].out||S.P[b].cash-S.P[a].cash||a-b);
 $('pl').className='n'+S.P.length;$('pl').innerHTML=order.map((i,k)=>{const p=S.P[i],b=buffs(p).length,tag=[p.lost?'หลุดมิติ':'',p.hand.length?`การ์ด ${p.hand.length}`:'',b?`บัฟ ${b}`:''].filter(Boolean).join(' · ');
  return`<button style="--c:${CH[p.ch].c}" class="p ${i===S.turn?'on':''} ${p.out?'out':''}" data-p="${i}"><i class="av">${face(p.ch)}<i class="rk r${k}">${k+1}</i></i><span><span>${esc(p.name)}</span><b>${p.out?'ล้มละลาย':f(disp[i]??p.cash)}</b><i class="en ${p.en>=E.ultimate?'max':p.en>=E.active?'mid':''}" role="img" aria-label="พลัง ${p.en}"><i style="width:${p.en}%"></i><u>${p.en}</u></i>${chips(i)?`<span class="st">${chips(i)}</span>`:''}<em>${tag}</em></span></button>`}).join('');
 $('pl').querySelectorAll('button').forEach(b=>{b.onclick=()=>who(+b.dataset.p);const o=old[b.dataset.p];if(!o||calm)return;const n=b.getBoundingClientRect(),x=o.left-n.left,y=o.top-n.top;if(Math.abs(x)+Math.abs(y)>4){b.style.zIndex=y>0||x>0?2:1;b.animate([{transform:`translate(${x}px,${y}px)`},{transform:`translate(${x*.5}px,${y*.5}px) scale(${y>0||x>0?1.07:.96})`},{transform:'none'}],{duration:620,easing:'cubic-bezier(.3,.9,.3,1)'})}});
 $('pot').textContent='กองกลาง '+f(S.pot);clock();banner();
 toks();panel();hear();if(V.morphing()&&S.phase==='end')hideMid();placeMid();showNews();
 /* เวลาคิดนับต่อช่วงการตัดสินใจ เปิดหน้าต่างหรือกดสกิลแล้วยกเลิกไม่ทำให้นับใหม่ */
 const k=[S.phase,S.rollId,S.ask?.k,S.debt?.amt,cur().used,cur().played,S.phase==='own'?0:cur().pos].join();if(seen.tnA!==S.gid+S.tn){seen.tnA=S.gid+S.tn;seen.asks={}}seen.at=seen.asks[k]??=now();if(k!==seen.ask){seen.ask=k;seen.tick=0}}
/* ข่าวล่าสุดกลางบน แสดงเมื่อการ์ดกลางจอไม่ได้บอกเรื่องเดียวกันอยู่แล้ว */
let newsT=0;function news1(m){const e=$('log');clearTimeout(newsT);e.textContent=m;e.hidden=false;e.style.animation='none';void e.offsetWidth;e.style.animation='';newsT=setTimeout(()=>e.hidden=true,4200)}
function showNews(){const m=netErr||S.log[0],k=S.gid+S.seq+m;if(!m||seen.news===m&&!netErr)return;const first=seen.news===undefined;seen.news=m;if(first&&!netErr||!netErr&&m.includes(' ตีบอส ')||S.ev&&m.startsWith(EVENTS.find(x=>x.k===S.ev.k).n+'!'))return;if(netErr||$('mid').hidden||!$('mid').textContent.includes(m))news1(m)}
/* ---------- นาฬิกา ---------- */
function clock(){if(!S)return;const t=S.t+(busy&&!mayWrite()?0:lap());$('rd').textContent=`รอบ ${S.round} · ${S.ev?'มีเหตุการณ์':`เหตุการณ์อีก ${evLeft()}`}`;
 $('tm').innerHTML=S.mins?`<b>${mmss(limit()-t)}</b><span class="ph"> ${CFG.phases[phaseNo()].n}</span>`:`<b>${mmss(t)}</b>`;$('tm').className=S.mins&&limit()-t<MIN?'hot':isRush()?'rush':'';}
/* ทุก 1/4 วินาที: เดินนาฬิกา และเลือกทางปลอดภัยแทนเมื่อหมดเวลาคิด */
setInterval(()=>{if(!S||$('game').hidden||S.phase==='over')return;clock();const game=$('game'),off=()=>game.classList.remove('timed');if(busy||!mayWrite())return off();
 if(lap()>=nextBeat()){if(lapse())return commit()}
 if(!canAct()||!S.prompt)return off();const left=S.prompt-(now()-seen.at)/1000;game.classList.add('timed');game.style.setProperty('--left',Math.max(0,left/S.prompt).toFixed(3));
 if(left<=3&&Math.ceil(left)!==seen.tick&&left>0){seen.tick=Math.ceil(left);SFX.play('tick')}if(left<=0){if($('dlg').open)$('dlg').close();seen.at=now();seen.asks={};play('timeout')}},250);
let banT=0;function ban(h,d,c,hi){const e=$('ban');e.className=hi?'hi':'';clearTimeout(banT);e.innerHTML=`<div style="--c:${c}"><b>${h}</b><span>${d}</span></div>`;e.hidden=false;banT=setTimeout(()=>e.hidden=true,3400)}
/* แถบเหตุการณ์ใหญ่กลางบน ค้างไว้จนจบ บอกว่าเหลือใครยังไม่ได้เล่น (จบเมื่อทุกคนเล่นครบ ไม่ใช่ตามเวลา) */
function banner(){const e=$('ev'),x=S.ev&&EVENTS.find(x=>x.k===S.ev.k),c=S.ev?.g?G[S.ev.g]:'#7a3fe0';
 if(x){const q=S.ev.q||[];if(e.dataset.k!==S.gid+S.evn){e.dataset.k=S.gid+S.evn;e.style.setProperty('--c',c);e.innerHTML=`<small>เหตุการณ์ทั่วเมือง</small><b>${x.n}</b><p>${S.ev.g?`<u>${GN[S.ev.g]}</u> `:''}${x.d}</p>${S.ev.max?`<div class="hp" style="--h:${S.ev.hp/S.ev.max}"><b>${S.ev.hp} / ${S.ev.max}</b></div>`:''}<div class="q"></div>`;e.classList.toggle('boss',!!S.ev.max);e.classList.remove('in');void e.offsetWidth;e.classList.add('in')}
  if(S.ev.max){const h=e.querySelector('.hp');h.style.setProperty('--h',S.ev.hp/S.ev.max);h.querySelector('b').textContent=`${S.ev.hp} / ${S.ev.max}`;
   /* ดาเมจรายคน ใครยังไม่ได้ตีสว่างอยู่ */e.querySelector('.q').innerHTML=S.P.map((p,i)=>p.out?'':`<i class="${i===S.turn?'now':''}" style="--c:${CH[p.ch].c}">${face(p.ch)}</i><b class="dm">${S.ev.dmg[i]}</b>`).join('')+`<span>เหลือ ${q.length} เทิร์น</span>`}
  else e.querySelector('.q').innerHTML=`${q.map(i=>`<i class="${i===S.turn?'now':''}" style="--c:${CH[S.P[i].ch].c}">${face(S.P[i].ch)}</i>`).join('')}<span>จบเมื่อเล่นครบ เหลือ ${q.length} เทิร์น</span>`}
 e.hidden=!x;if(S.ev&&seen.evn!==S.evn){if(!S.ev.max)SFX.play('event');if(S.ev.g)T.forEach((t,i)=>t.g===S.ev.g&&V.flash({t:i,c:'#c4162e'}))}seen.evn=S.ev?S.evn:-1;
 if(isUp()&&!seen.up&&S.phase!=='over'){ban('หมดเวลา','เล่นเทิร์นนี้ให้จบ แล้วนับทรัพย์สิน','#c4162e');SFX.play('rush')}else if(isRush()&&!seen.rush){ban('โค้งสุดท้าย','ค่าเช่าทุกที่ +'+pc(CFG.rush.rent),'#e08a00');SFX.play('rush')}seen.rush=isRush();seen.up=isUp()}
/* แสงและข้อความตาม S.fx เรียกจาก hear() */
const FLASH={off:x=>({t:x.t,c:'#c4162e',m:x.m?'ปิดซ่อม!':'ไฟดับ!'}),smash:x=>({t:x.t,c:'#ff5a2b',m:'ทุบ!'}),shock:x=>({i:x.o,c:'#3fc4ff',m:'ช็อต!'}),flag:x=>({t:x.t,c:'#7a3fe0',m:'ปักธง!'}),boxed:x=>({t:x.t,c:'#86bd1f',m:'วางกล่อง!'}),box:x=>({t:x.t,c:x.v?'#ff5a2b':'#cfd3ea',m:x.v?'ระเบิด!':'ว่างเปล่า'}),
 loan:x=>({i:x.o,c:'#0b9a6b',m:'รับเงินกู้!'}),hype:x=>({t:x.t,c:'#ffb52e',m:'ปั่นราคา!'}),billed:x=>({i:x.o,c:'#e0a100',m:'รับบิล!'}),bill:x=>({i:x.o,c:'#e0a100',m:'จ่ายแทน!'}),mirror:x=>({i:x.o,c:'#ffe27a',m:'สะท้อนกลับ!'}),steal:x=>({i:x.o,c:'#86bd1f',m:'โดนขโมย!'}),hack:x=>({i:x.o,c:'#c4162e',m:'โดนแฮก!'}),
 shield:x=>({i:x.p,c:'#5cdcff',m:'กันค่าเช่า!'}),take:x=>({t:x.t,c:CH[S.P[x.p].ch].c,m:'ยึดแล้ว!'}),abil:x=>({t:x.t,c:T[x.t].g?G[T[x.t].g]:'#f5a800'}),share:x=>({t:x.t,c:'#7a3fe0',m:'แบ่งค่าเช่า!'})};
function effect(x){const h=CH[S.P[x.p].ch];if(x.k==='take')V.act(x.p,'hit',0,true);else if(x.k==='shield'||x.k==='skill')V.act(x.p,'cheer',1.4);
 if(FLASH[x.k])V.flash(FLASH[x.k](x));else if(x.k==='skill')V.flash({i:x.p,c:h.c});else if(x.k==='zap')x.l.forEach(i=>V.flash({i,c:'#3fc4ff',m:'−'+HERO.nova.p.zap+' พลัง'}));else if(x.k==='swap'){V.flash({i:x.p,c:h.c});V.flash({i:x.o,c:h.c,m:'สลับที่!'})}
 if(x.k==='smash')V.flash({i:x.p,c:h.c,m:'The Ziger Vold!'})}
/* ---------- แผงคำสั่ง ---------- */
const cardBox=(id,tag='p',x='')=>`<${tag} class="cd ${CARDS[id].c}" ${x}><b>${CARDS[id].n}</b> ${CARDS[id].d}</${tag}>`;
/* ข้อมูลช่องพิเศษ ใช้ทั้งการ์ดกลางจอและตอนแตะดู */
const info=k=>({start:`เดินผ่านหรือหยุด รับ ${f(CFG.money.salary)}`,card:'เปิดการ์ดภารกิจ 1 ใบ การ์ดฟ้าและแดงเก็บไว้ใช้ได้',fix:`จ่าย ${f(CFG.station.fee)} เข้ากองกลาง หรือจ่าย ${f(CFG.station.plus)} เพื่ออัปเกรดตึกของคุณ 1 ขั้น`,bolt:`จ่าย ${f(CFG.station.fee)} เข้ากองกลาง หรือจ่าย ${f(CFG.station.plus)} เพื่อชาร์จพลัง ${CFG.station.charge}`,lost:`ตาถัดไปเสีย 1 เทิร์น หรือจ่าย ${f(CFG.money.bail)} เพื่อทอยเลย`,wheel:'เลือกบินไปลงช่องไหนก็ได้ ไม่รับเงินจุดเริ่ม',stage:`รับเงินกองกลางทั้งหมด ตอนนี้มี ${f(S.pot)} เงินที่เข้ากองกลางยังทำให้สนามกลางเมืองอัปเกรดด้วย`})[k];
/* ข้อเท็จจริงของช่อง: เจ้าของ ราคา ค่าเช่า พลัง */
function facts(i){const t=T[i],w=S.own[i],F=(a,b,c='')=>`<div class="${c}"><small>${a}</small><b>${b}</b></div>`;if(!t.p)return`<p class="inf">${info(t.k)}</p>`;
 return`<div class="fa">${w?F('เจ้าของ',`<i style="background:${CH[S.P[w.o].ch].c}"></i>${esc(S.P[w.o].name)}`)+F('ระดับ',LV[w.l])+F('ค่าเช่า',isOff(i)?'งดเก็บ':f(rentOf(i)),'hot'):F('เจ้าของ','ยังว่าง')+F('ราคา',f(buyCost(cur(),i)),'hot')+F('ค่าเช่าเริ่มต้น',f(t.r[0]))}</div><p class="inf"><b>พลังพื้นที่</b> ${abilText(i)}</p>`}
/* การ์ดกลางจอต้องไม่ทับแถบเหตุการณ์ และไม่ล้นขอบล่าง */
function placeMid(){const m=$('mid');if(m.hidden)return;m.style.top=m.style.maxHeight='';if(m.classList.contains('low'))return;const e=$('ev'),y=e.hidden?0:e.offsetTop+(e.offsetParent===$('game')?0:e.offsetParent.offsetTop)+e.offsetHeight+12,H=innerHeight;if(y)m.style.maxHeight=H-y-10+'px';const h=m.offsetHeight;m.style.top=Math.min(H-10-h/2,Math.max(y+h/2,H*.53))+'px'}
addEventListener('resize',()=>S&&placeMid());
let midT=0;const hideMid=()=>{clearTimeout(midT);$('mid').hidden=true};
/* #mid = การ์ดกลางจอ ทุกคนเห็นว่าหยุดที่ไหน มีอะไร ทำอะไรได้ คนที่ถึงตากดจากการ์ดได้เลย  #act = ปุ่มลูกเต๋า สกิล และการ์ดในมือ มุมขวาล่าง */
function panel(mute){const p=cur(),i=p.pos,t=T[i],ph=S.phase,h=CH[p.ch],me1=canAct(),B=(a,l,c='',v='',d='')=>`<button data-a="${a}" data-v="${v}" class="${c}" ${d}>${l}</button>`;let b='',x='',n='',a='',low=false,top='',tile=true;
 const sk=k=>{const s=skillOf(p,k),w=WHEN[s?.k];if(!s?.k)return'';return B('skill',`${moveOf(p.ch,k)[0]}<small>${w&&p.en>=skillCost(k)?{rolled:'ใช้หลังทอย',rent:'ใช้ตอนจ่ายค่าเช่า',take:'ใช้หลังจ่ายค่าเช่า'}[w]:'พลัง '+skillCost(k)}</small>`,k===2?'ult':'skl',k,skillOk(p,k)?'':'disabled')};
 const st=me1&&ev('boss')?B('strike',`⚔ โจมตีบอส<small>${S.ev.st===S.tn?'ใช้แล้วในเทิร์นนี้':'ทอยอีกชุดโดยไม่เดิน · พลัง '+BOSS.cost}</small>`,'stk','',strikeOk(p)?'':'disabled'):'';
 if(!mute){
 if(ph==='over')a=B('res','ดูผลเกม','go');
 else if(ph==='roll'){if(me1)a=`<div class="sk">${st}${sk(1)+sk(3)+sk(2)+p.hand.map(id=>B('use',`${CARDS[id].n}<small>${{reroll:'ใช้หลังทอย',shield:'ใช้ตอนจ่ายค่าเช่า'}[CARDS[id].k]||'ใช้การ์ด'}</small>`,'cb '+CARDS[id].c,id,cardOk(p,id)?'':'disabled')).join('')}</div>${B('roll',`<img src="${DICE_IMG}" alt=""><b>ทอยเต๋า</b>`,'dicebtn')}`}
 else if(ph==='rolled'){const to=v=>{const s=stepsOf(p,v);return`${s} ช่อง<small>${T[(i+s)%N].n}</small>`},sh=shifts(p);tile=false;top=`ทอยได้ ${S.dice[0]+S.dice[1]}`;b=B('go','เดิน '+to(0),'go')+Object.keys(sh).map(Number).sort((a,c)=>a-c).map(v=>B('shift',`${v>0?'+':'−'}${Math.abs(v)}: ${to(v)}`,sh[v]==='skill'?'skl':'',v)).join('')+(canReroll(p)?B('reroll','ทอยใหม่<small>การ์ด</small>'):'')}
 else if(ph==='ask'){const a=S.ask;n=a.nums?'n':'';tile=false;top=S.note;low=!!a.tiles;b=(a.nums||[]).map(k=>B('pick',a.k==='portal'?`${k>0?'+':'−'}${Math.abs(k)}`:a.o!=null?`${k}<small>${T[(S.P[a.o].pos+k)%N].n}</small>`:k,'go',k)).join('')+(a.players||[]).map(k=>B('pick',`${esc(S.P[k].name)}<small>${a.k==='hack'?'พลัง '+S.P[k].en:a.k==='loan'||a.k==='bill'?'เงิน '+f(S.P[k].cash):'อยู่ที่'+T[S.P[k].pos].n}</small>`,'go',k)).join('');
  if(a.tiles)b=a.k==='box'?'':a.tiles.slice(0,8).map(k=>B('pick',`${T[k].n}<small>${a.k==='raid'?f(takeCost(p,k,true)):a.k==='drone'?f(upCost(p,k)):['team','fix'].includes(a.k)?'เป็น'+LV[S.own[k].l+1]:a.k==='hype'?'ค่าเช่า '+f(rentOf(k)):`${esc(S.P[S.own[k].o].name)} · ${LV[S.own[k].l]}`}</small>`,'',k)).join('');if(a.from)b+=B('back','ยกเลิก')}
 else if(ph==='rent'){const g=me1?guards(p):[];b=B('yes','จ่าย '+f(rentOf(i,p)),'go')+(g.includes('shield')?B('guard','เกราะพลังงาน<small>การ์ด</small>','cb tac','"shield"'):'')+(g.includes('a')?B('guard',h.a[0][0]+`<small>จ่ายแค่ ${pc(1-HP(p).a[0].v)} · พลัง ${E.active}</small>`,'skl','"a"'):'')}
 else if(ph==='buy'){b=B('yes','ซื้อ '+f(buyCost(p,i)),'go')+B('no','ไม่ซื้อ')}
 else if(ph==='own'){const w=S.own[i];b=(w.l<TOP?B('up',`อัปเกรด ${f(upCost(p,i))}<small>ค่าเช่าเป็น ${f(t.r[w.l+1])}</small>`,'go','',mayUp(p,i)?'':'disabled'):'')+B('abil',`ใช้พลังพื้นที่<small>${abilText(i)}</small>`,w.l<TOP?'':'go','',mayAbil(i)?'':'disabled')+B('no','ผ่าน')}
 else if(ph==='take')b=B('yes',`${h.a[0][0]} ${f(takeCost(p,i))}<small>พลัง ${E.active}</small>`,'go')+B('no','ไม่ซื้อ');
 else if(ph==='wheel'){low=true;b=B('no','ไม่ไปไหน')}
 else if(ph==='card'){if(S.cards.length>1)b=S.cards.map(k=>cardBox(k,'button',`data-a="card" data-v="${k}"`)).join('');else{x=cardBox(S.cards[0]);b=B('card',['tac','dis'].includes(CARDS[S.cards[0]].c)?'เก็บไว้ในมือ':'ตกลง','go',S.cards[0])}}
 else if(ph==='discard'){tile=false;top=S.note;if(me1)b=p.hand.map(k=>cardBox(k,'button',`data-a="drop" data-v="${k}"`)).join('')}
 else if(ph==='station')b=B('fee','จ่าย '+f(CFG.station.fee)+'<small>เข้ากองกลาง</small>')+B('plus',f(CFG.station.plus)+`<small>${t.k==='fix'?'อัปเกรดตึก 1 ขั้น':'ชาร์จพลัง '+CFG.station.charge}</small>`,'go');
 else if(ph==='lost')b=st+B('bail','จ่าย '+f(CFG.money.bail)+' แล้วทอย','go','',p.cash<CFG.money.bail?'disabled':'')+B('stay','รอ 1 เทิร์น');
 else if(ph==='debt'){low=true;b=B('auto','ขายให้อัตโนมัติ','go')}
 else if(ph==='end'&&me1)a=B('next',S.again&&!isUp()?`<img src="${DICE_IMG}" alt=""><b>แต้มคู่! ไปต่อ</b>`:'<b>จบเทิร์น</b>',S.again&&!isUp()?'dicebtn':'endbtn');if(ph==='end'&&me1&&strikeOk(p))a=`<div class="sk">${st}</div>`+a}
 if(!me1&&ph!=='over')a=`<p class="wait" style="--c:${h.c}">${face(p.ch)}<span>ตาของ <b>${esc(p.name)}</b></span></p>${help&&!mute?B('help','เดินแทนให้','go'):''}`;
 $('act').innerHTML=a;const m=$('mid'),show=!mute&&!['roll','over'].includes(ph)&&(me1||ph!=='rolled'&&ph!=='discard');
 if(!show)hideMid();else{const key=[S.gid,S.tn,S.rollId,tile?i:ph+S.ask?.k,low].join(),again=seen.mid===key&&!m.hidden,ek=key+ph+S.note;
  if(ph!=='end'||seen.endK!==ek){clearTimeout(midT);const col=!tile?h.c:t.g?G[t.g]:'#f2b632',say=S.note;
   m.className=(low?'low ':'')+(again?'':'in ')+(ph==='end'?'end ':'')+(me1?'':'view');m.style.setProperty('--c',col);
   m.innerHTML=`<i class="tb"></i><header><small>${face(p.ch)}<span>${esc(p.name)}${tile?' หยุดที่':''}</span></small><h2>${tile?t.n:esc(top)}</h2>${tile&&t.g?`<em>${GN[t.g]}</em>`:''}</header><div class="bd">${tile&&!low&&!['card','debt'].includes(ph)?facts(i):''}${tile||low&&top!==say?`<p class="say">${esc(say)}</p>`:''}${x}<div class="b ${n}">${b}</div></div>`;m.hidden=false;
   if(!me1)m.querySelectorAll('button').forEach(k=>k.disabled=true);if(!again||ph==='end'&&seen.midPh!=='end')seen.midAt=again?Math.max(seen.midAt,now()-READ+1500):now();
   if(!again&&!low)SFX.play('card');seen.mid=key;seen.midPh=ph;if(ph==='end'){seen.endK=ek;midT=setTimeout(()=>m.hidden=true,3600)}}}
 for(const e of[$('act'),m])e.querySelectorAll('[data-a]').forEach(k=>k.onclick=()=>{const a=k.dataset.a,v=k.dataset.v;if(a==='res')return result();if(a==='help'){if(!busy)bot();return}play(a,v===''?undefined:v[0]==='"'?v.slice(1,-1):+v)})}
function dialog(h){const d=$('dlg');d.innerHTML=h+'<div class="row"><button id="dx">ปิด</button></div>';$('dx').onclick=()=>d.close();if(!d.open)d.showModal();d.scrollTop=0;return d}
$('dlg').onclick=e=>{if(e.target===$('dlg'))$('dlg').close()};
function tapTile(i){if(!S||busy)return;const t=T[i],w=S.own[i];if(canTap(i))return play(S.phase==='ask'?'pick':'tile',i);
 dialog(`<div class="row"><span style="width:40px;height:40px;border-radius:12px;background:${t.g?G[t.g]:'#f2b632'}"></span><h2>${t.n}</h2></div>`+(t.p?`<p>${GN[t.g]} ${w?`เจ้าของคือ ${esc(S.P[w.o].name)} (${LV[w.l]})<br><b>ค่าเช่าตอนนี้ ${f(rentOf(i))}</b>${isOff(i)?' เก็บค่าเช่าไม่ได้ชั่วคราว':''}`:'ยังไม่มีเจ้าของ'}</p><p><b>พลังพื้นที่:</b> ${abilText(i)}</p><table><tr><td>ราคาซื้อ</td><td>${f(t.p)}</td></tr><tr><td>อัปเกรดขั้นละ</td><td>${f(t.u)}</td></tr>${LV.map((l,k)=>`<tr class="${w?.l===k?'now':''}"><td>ค่าเช่า ${l}</td><td>${f(t.r[k])}</td></tr>`).join('')}</table><p>ครบย่าน ค่าเช่า ×${CFG.rent.district}</p>`:`<p>${info(t.k)}</p>`))}
function who(i){const p=S.P[i],c=CH[p.ch],l=mine(i),b=buffs(p),open=mode==='local'?i===S.turn||S.P.filter(x=>!x.bot).length<2&&!p.bot:p.id===me;dialog(`<div class="char">${face(p.ch)}<span><b>${esc(p.name)} <small>${c.n} ${c.t||''}</small></b>${power(p.ch)}</span></div><p>เงินสด ${f(p.cash)} · ทรัพย์สินรวม ${f(net(i))} · พลัง ${p.en}/${E.max}</p>${b.length?`<p>${b.map(esc).join('<br>')}</p>`:''}${p.hand.length?open?p.hand.map(k=>cardBox(k)).join(''):`<p>ถือการ์ด ${p.hand.length} ใบ</p>`:''}${l.length?`<table>${l.map(t=>`<tr><td>${T[t].n} (${LV[S.own[t].l]})</td><td>ค่าเช่า ${f(rentOf(t))}</td></tr>`).join('')}</table>`:'<p>ยังไม่มีตึก</p>'}`)}
function result(){const w=S.win||[S.rank[0]];dialog(`<div style="display:flex;gap:8px;width:${w.length>1?200:120}px;margin:auto">${w.map(i=>face(S.P[i].ch)).join('')}</div><h2 style="text-align:center">${w.map(i=>esc(S.P[i].name)).join(' และ ')} ชนะ${w.length>1?'ร่วมกัน':''}</h2><table>${S.rank.map((i,k)=>`<tr><td>${w.includes(i)?1:k+1}. ${esc(S.P[i].name)}</td><td>${S.P[i].out?'ล้มละลาย':f(net(i))}</td></tr>`).join('')}</table><p>คิดจากเงินสดรวมราคาที่ดินและอัปเกรด</p><div class="row"><button class="go" id="re">เล่นอีกรอบ</button></div>`);
 $('re').onclick=()=>{$('dlg').close();if(mode==='local'){newGame(S.P,S.mins,opt.cash,S.prompt);mem.set(SAVE,S);openGame()}else db.doc('mrooms/'+room).set({stage:'lobby',...DEF,...S.opt,at:Date.now()}).catch(e=>{netErr=why(e);paint()})}}
const snd=()=>{$('bSnd').innerHTML='<svg viewBox="0 0 24 24" width="24" height="24"><path d="M3 9h4l6-5v16l-6-5H3z" fill="currentColor"/><path d="'+(SFX.off?'M16 9l6 6M22 9l-6 6':'M16 8q3 4 0 8M19 5q5 7 0 14')+'" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';$('bSnd').setAttribute('aria-pressed',!SFX.off)};snd();$('bSnd').onclick=()=>{SFX.toggle();MUSIC.sync();snd()};
addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.id!=='bSnd'&&b.dataset.a!=='roll')SFX.play('tap')});
$('bRule').onclick=()=>dialog(`<h2>กติกา</h2><ul><li>เล่น ${S?.mins||CFG.time.minutes} นาที ใครทรัพย์สินรวมมากสุดชนะ หรือชนะทันทีเมื่อเหลือคนเดียว</li><li>ทอยเต๋า เดิน แล้วซื้อที่ดินว่าง คนอื่นมาหยุดต้องจ่ายค่าเช่า</li><li>หยุดที่ดินตัวเอง เลือกอัปเกรด 1 ขั้น หรือใช้พลังพื้นที่ (รอบละครั้ง) อัปเกรดถึง LV4 เป็นแลนด์มาร์ก</li><li>ครบ 3 แห่งในย่าน ค่าเช่า ×${CFG.rent.district}</li><li>ผ่านจุดเริ่ม รับ ${f(CFG.money.salary)}</li><li>พลังเพิ่ม ${E.turn} ทุกจบเทิร์น และ ${E.rentPaid} เมื่อจ่ายค่าเช่า ใช้สกิลหรือไม้ตายได้เทิร์นละครั้ง</li><li>การ์ดฟ้าและแดงเก็บได้ ${CFG.hand} ใบ ใช้ได้เทิร์นละใบ การ์ดทองและม่วงออกผลทันที</li><li>แต่ละตัวมีสกิล 2 แบบ เลือกใช้ทีละแบบ กับท่าไม้ตาย 1 ท่า ผลชนิดเดียวกันไม่ซ้อนบนคนเดียว</li><li>ทุก ${CFG.events.every} เทิร์นมีเหตุการณ์ทั่วเมือง จบเมื่อทุกคนได้เล่นคนละ ${CFG.events.turns} เทิร์นเท่ากัน</li><li><b>บอสบุกเมือง:</b> เลือดบอสขึ้นกับจำนวนคน แต้มเต๋าทุกครั้งที่ทอยเดินคือดาเมจ และใช้พลัง ${BOSS.cost} โจมตีเสริมได้เทิร์นละครั้ง ถ้าล้มได้ แบ่งเงินรางวัล ${f(BOSS.reward)} ต่อผู้เล่นหนึ่งคนตามดาเมจ คนปิดฉากได้เพิ่ม ${f(BOSS.last)} ถ้าไม่ล้มภายในคนละ ${BOSS.turns[3]} เทิร์น (เล่นสองคน ${BOSS.turns[2]} เทิร์น) ทุกคนจ่าย ${f(BOSS.fine)} เข้ากองกลาง</li><li>เงินที่เข้ากองกลางทำให้สนามกลางเมืองอัปเกรด ${CFG.arena.length} ขั้น ใครหยุดที่หอรางวัลได้เงินกองกลางทั้งหมด</li><li>ช่วงสุดท้ายค่าเช่า +${pc(CFG.rush.rent)}</li><li>แต้มคู่ได้ทอยอีก แต่คู่ ${CFG.dice.doublesTrap} ครั้งติดจะหลุดมิติ</li><li>เงินไม่พอจ่าย ขายที่ดินคืนได้ครึ่งราคา ถ้ายังไม่พอคือล้มละลาย</li><li>แตะช่องไหนก็ได้เพื่อดูค่าเช่าและพลังพื้นที่ ลากนิ้วเดียวหมุนฉาก สองนิ้วเลื่อนและซูม</li></ul>${S?`<h2>เพิ่งเกิดอะไรขึ้น</h2><ul>${S.log.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${`<div class="chars">${CK.map(k=>`<div class="char">${face(k)}<span><b>${CH[k].n} <small>${CH[k].t||''}</small></b>${power(k)}</span></div>`).join('')}</div>`}`);
$('bExit').onclick=()=>{const d=dialog(`<h2>ออกจากเกม</h2><p>${mode==='local'?'เกมบันทึกไว้ในเครื่องนี้ กลับมาเล่นต่อได้':'กลับเข้าห้อง '+esc(room)+' ด้วยรหัสเดิมได้'}</p><div class="row"><button class="go" id="xx">ออก</button></div>`);$('xx').onclick=()=>{d.close();clearTimeout(timer);clearTimeout(helpT);if(mode==='online')leave();S=null;home()}};

/* ---------- เริ่ม ---------- */
window.claude?.hot?.snapshot?.(()=>({S:mode==='local'&&S?(lapse(),S):null,room,seats,opt}));
async function start(d={}){if(!V.ok){$('menu').innerHTML='<div class="sheet"><div class="wrap"><h2>เครื่องนี้แสดงภาพ 3D ไม่ได้</h2><p>ลองเปิดด้วยเบราว์เซอร์รุ่นใหม่ หรือเล่นเวอร์ชัน 2D แทน</p></div></div>';return}d=d||{};if(d.seats)seats=d.seats.filter(x=>CK.includes(x.ch));if(seats.length<2)seats=[{name:'ผู้เล่น 1',ch:'zig'},{name:'บอท LUX',ch:'lux',bot:true}];if(d.opt)opt={...DEF,...d.opt};home();
 if(d.S?.v===CFG.version){S=d.S;openGame()}else{const c=d.room||mem.get('mc-room');if(c)try{await getDb();const r=await db.doc('mrooms/'+c).get();if(r.exists&&!S&&!room&&($('mS')||$('mL')))join(c)}catch(e){}}}
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
