$('vF').onclick=()=>$('vF').textContent=V.follow()?'กล้อง: ตามเกม':'กล้อง: นิ่ง';
$('vR').onclick=()=>V.reset();
$('vC').onclick=()=>$('vC').textContent=V.clay()?'ลงสี':'ดินปั้น';
$('vL').onclick=()=>$('vL').textContent='เส้น: '+['ไม่มี','บาง','กลาง','หนา'][V.line()];
function openGame(){show(true);shown={};seen={roll:S.rollId,mv:S.mv?.id,over:0,fx:S.fx?.id,evn:S.ev?S.evn:-1,rush:isRush(),up:isUp()};clk=now();S.P.forEach((p,i)=>shown[i]=p.pos);seen.cash=S.P.map(p=>p.cash);disp=[...seen.cash];live={};for(const k in goalCash)delete goalCash[k];$('fly').textContent='';seen.seq=S.seq;seen.own=JSON.parse(JSON.stringify(S.own));seen.turn=-1;seen.ph=S.phase;seen.out=S.P.filter(p=>p.out).length;seen.lost=S.P.filter(p=>p.lost).length;V.mode('game');V.people(S.P.map(p=>p.ch));V.setDice(S.dice);busy=false;scrollTo(0,0);if($('dlg').open)$('dlg').close();sync()}
const toks=()=>V.place(S.P.map((p,i)=>shown[i]),S.turn,S.P.map(p=>p.out));
async function sync(){clearTimeout(timer);clearTimeout(helpT);help=0;if(busy){again=true;return}busy=true;
 do{again=false;const g=S.gid;
  if(S.rollId!==seen.roll){seen.roll=S.rollId;panel(true);if(S.dice[1]){const ms=V.roll(S.dice);if(!ms)SFX.play('roll');V.setDice(S.dice);if(ms)await wait(ms+60);if(!S||S.gid!==g)break;V.total(S.dice,S.again);await wait(calm?500:1500)}}
  if(!S||S.gid!==g)break;V.setDice(S.dice);
  if(S.mv&&S.mv.id!==seen.mv){seen.mv=S.mv.id;panel(true);const k=S.P.findIndex(p=>p.id===S.mv.pid),path=S.mv.path;toks();if(!calm){await wait(200);V.fast(path.length>12);V.run(k,path.length);let left=path.length;for(const x of path){if(!S)break;shown[k]=x;toks();SFX.play('step',path.length-left);V.count(k,left--);await wait(path.length>12?105:265)}V.count();}}
  /* ย้ายที่โดยไม่ได้เดิน เช่น หลุดมิติ สลับที่ ให้กล้องตามไปดูก่อน */
  if(S&&!calm&&S.P.some((p,i)=>!p.out&&p.pos!==shown[i])){S.P.forEach((p,i)=>shown[i]=p.pos);V.run(S.turn,1);toks();await wait(750);if(!S||S.gid!==g)break}
  if(S)S.P.forEach((p,i)=>shown[i]=p.pos)
 }while(again&&S);
 busy=false;V.look('home',420);if(!S)return;paint();
 if(S.phase==='over'){if(!seen.over){seen.over=1;(S.win||[]).forEach(i=>V.act(i,'cheer'));result()}return}
 if(cur().bot&&runsBots())timer=setTimeout(()=>{if(S&&!$('game').hidden&&cur().bot&&!busy)bot()},({end:1000,card:1600,rent:1100,ask:1000}[S.phase]||850)+V.morphing());
 else if(mode==='online'&&cur().id!==me)helpT=setTimeout(()=>{help=1;paint()},25000)}
/* ช่องที่แตะเลือกได้ตอนนี้ */
const canTap=i=>canAct()&&(S.phase==='wheel'?i!==FLY:S.phase==='debt'?S.own[i]?.o===S.turn:S.phase==='ask'&&!!S.ask.tiles?.includes(i));
const BN={up:v=>`อัปเกรดลด ${pc(v)}`,buy:v=>`ซื้อที่ดินลด ${pc(v)}`,cut:v=>`จ่ายค่าเช่าลด ${pc(v)}`,recv:v=>`รับค่าเช่า +${pc(v)}`,guard:()=>'โล่กันค่าเช่า',step:(v,b)=>`แต้มเดิน ${b.pm?'±':'+'}${v}`};
const buffs=p=>Object.entries(p.buff).filter(([,b])=>alive(b,p)).map(([k,b])=>BN[k](b.v,b)+(b.till==null?'':` (อีก ${b.till-p.tc} เทิร์น)`));
function paint(){V.board(S.own,S.P,T.map((_,i)=>i).filter(canTap));S.P.forEach((p,i)=>V.vold(i,!!p.vold));
 V.marks([...T.keys()].filter(t=>S.own[t]&&isOff(t)).map(t=>[t,S.own[t].off>S.tn?'ไฟดับ':'งดค่าเช่า']));
 S.P.forEach((p,i)=>{const d=p.cash-seen.cash[i];if(d){live[i]=(live[i]||0)+1;money(i,d)}seen.cash[i]=p.cash});
 $('pl').className='n'+S.P.length;$('pl').innerHTML=S.P.map((p,i)=>{const b=buffs(p).length,tag=[p.lost?'หลุดมิติ':'',p.mute?'สกิลถูกปิด':'',p.hand.length?`การ์ด ${p.hand.length}`:'',b?`บัฟ ${b}`:''].filter(Boolean).join(' · ');
  return`<button style="--c:${CH[p.ch].c}" class="p ${i===S.turn?'on':''} ${p.out?'out':''}" data-p="${i}">${face(p.ch)}<span><span>${esc(p.name)}</span><b>${p.out?'ล้มละลาย':f(disp[i]??p.cash)}</b><i class="en ${p.en>=E.ultimate?'max':p.en>=E.active?'mid':''}" role="img" aria-label="พลัง ${p.en}"><i style="width:${p.en}%"></i><u>${p.en}</u></i><em>${tag}</em></span></button>`}).join('');
 $('pl').querySelectorAll('button').forEach(b=>b.onclick=()=>who(+b.dataset.p));
 $('pot').textContent='กองกลาง '+f(S.pot);clock();banner();
 $('log').innerHTML=S.log.slice(0,6).map(x=>`<div>${esc(x)}</div>`).join('');toks();panel();hear();
 const k=[S.gid,S.tn,S.phase,S.rollId,S.ask?.k,S.debt?.amt].join();if(k!==seen.ask){seen.ask=k;seen.at=now();seen.tick=0}}
/* ---------- นาฬิกา ---------- */
function clock(){if(!S)return;const t=S.t+(busy&&!mayWrite()?0:lap()),e=S.ev&&EVENTS.find(x=>x.k===S.ev.k);$('rd').textContent=`รอบ ${S.round}`;
 $('tm').innerHTML=S.mins?`<b>${mmss(limit()-t)}</b> ${CFG.phases[phaseNo()].n}`:`<b>${mmss(t)}</b>`;$('tm').className=S.mins&&limit()-t<MIN?'hot':isRush()?'rush':'';
 $('ev').hidden=!e;if(e)$('ev').textContent=`${e.n}${S.ev.g?' '+GN[S.ev.g]:''}: ${e.d} ${mmss(S.ev.end-t)}`}
/* ทุก 1/4 วินาที: เดินนาฬิกา เริ่มและจบเหตุการณ์ และเลือกทางปลอดภัยแทนเมื่อหมดเวลาคิด */
setInterval(()=>{if(!S||$('game').hidden||S.phase==='over')return;clock();const bar=$('tb');if(busy||!mayWrite()){if(bar)bar.hidden=true;return}
 if(lap()>=nextBeat()){if(lapse())return commit()}
 const on=canAct()&&S.prompt>0;if(bar)bar.hidden=!on;if(!on)return;if($('dlg').open)seen.at+=250;const left=S.prompt-(now()-seen.at)/1000;if(bar)bar.firstChild.style.width=Math.max(0,left/S.prompt*100)+'%';
 if(left<=3&&Math.ceil(left)!==seen.tick&&left>0){seen.tick=Math.ceil(left);SFX.play('tick')}if(left<=0){seen.at=now();play('timeout')}},250);
let banT=0;function ban(h,d,c){const e=$('ban');clearTimeout(banT);e.innerHTML=`<div style="--c:${c}"><b>${h}</b><span>${d}</span></div>`;e.hidden=false;banT=setTimeout(()=>e.hidden=true,3400)}
function banner(){if(S.ev&&seen.evn!==S.evn){const e=EVENTS.find(x=>x.k===S.ev.k);ban(e.n,(S.ev.g?GN[S.ev.g]+' ':'')+e.d,S.ev.g?G[S.ev.g]:'#7a4fd0');SFX.play('event');if(S.ev.g)T.forEach((t,i)=>t.g===S.ev.g&&V.flash({t:i,c:'#c4162e'}))}seen.evn=S.ev?S.evn:-1;
 if(isUp()&&!seen.up&&S.phase!=='over'){ban('หมดเวลา','เล่นเทิร์นนี้ให้จบ แล้วนับทรัพย์สิน','#c4162e');SFX.play('rush')}else if(isRush()&&!seen.rush){ban('โค้งสุดท้าย','ค่าเช่าทุกที่ +'+pc(CFG.rush.rent),'#e08a00');SFX.play('rush')}seen.rush=isRush();seen.up=isUp()}
/* แสงและข้อความตาม S.fx เรียกจาก hear() */
function effect(x){const h=CH[S.P[x.p].ch];if(x.k==='take')V.act(x.p,'hit',0,true);else if(x.k==='shield'||x.k==='skill')V.act(x.p,'cheer',1.4);
 if(x.k==='skill')V.flash({i:x.p,c:h.c,m:h.a[0]&&(x.n===2?h.u:h.a)[0]});else if(x.k==='abil')V.flash({t:x.t,c:T[x.t].g?G[T[x.t].g]:'#f5a800'});else if(x.k==='shield')V.flash({i:x.p,c:'#5cdcff',m:'กันค่าเช่า!'});
 else if(x.k==='take')V.flash({t:x.t,c:h.c,m:'ซื้อกิจการ!'});else if(x.k==='off')V.flash({t:x.t,c:'#c4162e',m:'ไฟดับ!'});else if(x.k==='mute')V.flash({i:x.o,c:'#c4162e',m:'โดนแฮก!'});else if(x.k==='swap'){V.flash({i:x.p,c:h.c});V.flash({i:x.o,c:h.c,m:'สลับที่!'})}
 if(S.P[x.p].vold)V.flash({i:x.p,c:h.c,m:'The Ziger Vold!'})}
/* ---------- แผงคำสั่ง ---------- */
const cardBox=(id,tag='p',x='')=>`<${tag} class="cd ${CARDS[id].c}" ${x}><b>${CARDS[id].n}</b> ${CARDS[id].d}</${tag}>`;
function panel(mute){const p=cur(),e=$('panel'),i=p.pos,t=T[i],ph=S.phase,h=CH[p.ch],B=(a,l,c='',v='',d='')=>`<button data-a="${a}" data-v="${v}" class="${c}" ${d}>${l}</button>`;let b='',x='',n='';
 const sk=(k,a)=>{const s=HP(p)[k===1?'a':'u'];if(!s.k)return'';const okk=skillOk(p,k),late=!WHEN[s.k].includes('roll');return B(a||'skill',`${(k===1?h.a:h.u)[0]}<small>${late&&p.en>=skillCost(k)?(s.k==='pm'?'ใช้หลังทอย':'ใช้หลังจ่ายค่าเช่า'):'พลัง '+skillCost(k)}</small>`,k===2?'ult':'skl',k,okk?'':'disabled')};
 if(!mute){
 if(ph==='over')b=B('res','ดูผลเกม','go');
 else if(!canAct()){b=help?B('help','เดินแทนให้'):'';if(ph==='card')x=S.cards.map(k=>cardBox(k)).join('')}
 else if(ph==='roll'){b=B('roll','ทอยเต๋า','go wide')+sk(1)+sk(2)+p.hand.map(id=>B('use',`${CARDS[id].n}<small>${{reroll:'ใช้หลังทอย',shield:'ใช้ตอนจ่ายค่าเช่า'}[CARDS[id].k]||'ใช้การ์ด'}</small>`,'cb '+CARDS[id].c,id,cardOk(p,id)?'':'disabled')).join('')}
 else if(ph==='rolled'){const to=v=>{const s=stepsOf(p,v);return`${s} ช่อง<small>${T[(i+s)%N].n}</small>`},sh=shifts(p);b=B('go','เดิน '+to(0),'go')+Object.keys(sh).map(Number).sort((a,c)=>a-c).map(v=>B('shift',`${v>0?'+':'−'}${Math.abs(v)}: ${to(v)}`,sh[v]==='skill'?'skl':'',v)).join('')+(canReroll(p)?B('reroll',`ทอยใหม่<small>${S.proc?'สายฟ้า':'การ์ด'}</small>`):'')}
 else if(ph==='ask'){const a=S.ask;n=a.nums?'n':'';b=(a.nums||[]).map(k=>B('pick',a.k==='portal'?`${k>0?'+':'−'}${Math.abs(k)}`:k,'go',k)).join('')+(a.players||[]).map(k=>B('pick',`${esc(S.P[k].name)}<small>${a.k==='hack'||a.k==='mute'?'พลัง '+S.P[k].en:'อยู่ที่'+T[S.P[k].pos].n}</small>`,'go',k)).join('');
  if(a.tiles)b=a.tiles.slice(0,8).map(k=>B('pick',`${T[k].n}<small>${a.k==='farTake'?f(takeCost(p,k)):a.k==='drone'?f(upCost(p,k)):a.k==='blackout'?'ค่าเช่า '+f(rentOf(k,p)):'เป็น'+LV[S.own[k].l+1]}</small>`,'',k)).join('');if(a.from)b+=B('back','ยกเลิก')}
 else if(ph==='rent'){const g=guards(p);b=B('yes','จ่าย '+f(rentOf(i,p)),'go')+(g.includes('shield')?B('guard','เกราะพลังงาน<small>การ์ด</small>','cb tac','"shield"'):'')+(g.includes('a')?B('guard',h.a[0]+`<small>พลัง ${E.active}</small>`,'skl','"a"'):'')+(g.includes('u')?B('guard',h.u[0]+`<small>พลัง ${E.ultimate}</small>`,'ult','"u"'):'')}
 else if(ph==='buy'){x=`<p class="hint">ค่าเช่าเริ่มต้น ${f(t.r[0])} · พลังพื้นที่: ${abilText(i)}</p>`;b=B('yes','ซื้อ '+f(buyCost(p,i)),'go')+B('no','ไม่ซื้อ')}
 else if(ph==='own'){const w=S.own[i];b=(w.l<TOP?B('up',`อัปเกรด ${f(upCost(p,i))}<small>ค่าเช่าเป็น ${f(t.r[w.l+1])}</small>`,'go','',mayUp(p,i)?'':'disabled'):'')+B('abil',`ใช้พลังพื้นที่<small>${abilText(i)}</small>`,w.l<TOP?'':'go','',mayAbil(i)?'':'disabled')+B('no','ผ่าน')}
 else if(ph==='take')b=B('yes',`ซื้อกิจการ ${f(takeCost(p,i))}<small>พลัง ${E.active}</small>`,'go')+B('no','ไม่ซื้อ');
 else if(ph==='wheel')b=B('no','ไม่ไปไหน');
 else if(ph==='card'){if(S.cards.length>1)b=S.cards.map(k=>cardBox(k,'button',`data-a="card" data-v="${k}"`)).join('');else{x=cardBox(S.cards[0]);b=B('card',['tac','dis'].includes(CARDS[S.cards[0]].c)?'เก็บไว้ในมือ':'ตกลง','go',S.cards[0])}}
 else if(ph==='discard')b=p.hand.map(k=>cardBox(k,'button',`data-a="drop" data-v="${k}"`)).join('');
 else if(ph==='station')b=B('fee','จ่าย '+f(CFG.station.fee)+'<small>เข้ากองกลาง</small>')+B('plus',f(CFG.station.plus)+`<small>${t.k==='fix'?'อัปเกรดตึก 1 ขั้น':'ชาร์จพลัง '+CFG.station.charge}</small>`,'go');
 else if(ph==='lost')b=B('bail','จ่าย '+f(CFG.money.bail)+' แล้วทอย','go','',p.cash<CFG.money.bail?'disabled':'')+B('stay','รอ 1 เทิร์น');
 else if(ph==='debt')b=B('auto','ขายให้อัตโนมัติ','go');
 else if(ph==='end')b=B('next',S.again&&!isUp()?'ทอยอีกครั้ง':'จบเทิร์น','go')}
 e.innerHTML=`<i id="tb" hidden><i></i></i><div><p class="who" style="--c:${h.c}">${esc(p.name)}</p><p>${mute?'กำลังเดิน…':esc(netErr||S.note)}</p></div>${x}<div class="b ${n}">${b}</div>`;
 e.querySelectorAll('[data-a]').forEach(k=>k.onclick=()=>{const a=k.dataset.a,v=k.dataset.v;if(a==='res')return result();if(a==='help'){if(!busy)bot();return}play(a,v===''?undefined:v[0]==='"'?v.slice(1,-1):+v)})}
function dialog(h){const d=$('dlg');d.innerHTML=h+'<div class="row"><button id="dx">ปิด</button></div>';$('dx').onclick=()=>d.close();if(!d.open)d.showModal();return d}
$('dlg').onclick=e=>{if(e.target===$('dlg'))$('dlg').close()};
function tapTile(i){if(!S||busy)return;const t=T[i],w=S.own[i];if(canTap(i))return play(S.phase==='ask'?'pick':'tile',i);
 const info={start:`เดินผ่านหรือหยุด รับ ${f(CFG.money.salary)} ย้ายที่ด้วยพลังหรือการ์ดไม่ได้รับ`,card:'เปิดการ์ดภารกิจ 1 ใบ การ์ดฟ้าและแดงเก็บไว้ใช้ได้',fix:`จ่าย ${f(CFG.station.fee)} เข้ากองกลาง หรือจ่าย ${f(CFG.station.plus)} เพื่ออัปเกรดตึกของคุณ 1 ขั้น`,bolt:`จ่าย ${f(CFG.station.fee)} เข้ากองกลาง หรือจ่าย ${f(CFG.station.plus)} เพื่อชาร์จพลัง ${CFG.station.charge}`,lost:`ตาถัดไปเสีย 1 เทิร์น หรือจ่าย ${f(CFG.money.bail)} เพื่อทอยเลย`,wheel:'เลือกบินไปลงช่องไหนก็ได้ ไม่รับเงินจุดเริ่ม',stage:`รับเงินกองกลางทั้งหมด ตอนนี้มี ${f(S.pot)}`};
 dialog(`<div class="row"><span style="width:40px;height:40px;border-radius:12px;background:${t.g?G[t.g]:'#f2b632'}"></span><h2>${t.n}</h2></div>`+(t.p?`<p>${GN[t.g]} ${w?`เจ้าของคือ ${esc(S.P[w.o].name)} (${LV[w.l]})<br><b>ค่าเช่าตอนนี้ ${f(rentOf(i))}</b>${isOff(i)?' เก็บค่าเช่าไม่ได้ชั่วคราว':''}`:'ยังไม่มีเจ้าของ'}</p><p><b>พลังพื้นที่:</b> ${abilText(i)}</p><table><tr><td>ราคาซื้อ</td><td>${f(t.p)}</td></tr><tr><td>อัปเกรดขั้นละ</td><td>${f(t.u)}</td></tr>${LV.map((l,k)=>`<tr class="${w?.l===k?'now':''}"><td>ค่าเช่า ${l}</td><td>${f(t.r[k])}</td></tr>`).join('')}</table><p>ครบย่าน ค่าเช่า ×${CFG.rent.district}</p>`:`<p>${info[t.k]}</p>`))}
function who(i){const p=S.P[i],c=CH[p.ch],l=mine(i),b=buffs(p),open=mode==='local'?i===S.turn||S.P.filter(x=>!x.bot).length<2&&!p.bot:p.id===me;dialog(`<div class="char">${face(p.ch)}<span><b>${esc(p.name)} <small>${c.n} ${c.t||''}</small></b>${power(p.ch)}</span></div><p>เงินสด ${f(p.cash)} · ทรัพย์สินรวม ${f(net(i))} · พลัง ${p.en}/${E.max}</p>${b.length?`<p>${b.map(esc).join('<br>')}</p>`:''}${p.hand.length?open?p.hand.map(k=>cardBox(k)).join(''):`<p>ถือการ์ด ${p.hand.length} ใบ</p>`:''}${l.length?`<table>${l.map(t=>`<tr><td>${T[t].n} (${LV[S.own[t].l]})</td><td>ค่าเช่า ${f(rentOf(t))}</td></tr>`).join('')}</table>`:'<p>ยังไม่มีตึก</p>'}`)}
function result(){const w=S.win||[S.rank[0]];dialog(`<div style="display:flex;gap:8px;width:${w.length>1?200:120}px;margin:auto">${w.map(i=>face(S.P[i].ch)).join('')}</div><h2 style="text-align:center">${w.map(i=>esc(S.P[i].name)).join(' และ ')} ชนะ${w.length>1?'ร่วมกัน':''}</h2><table>${S.rank.map((i,k)=>`<tr><td>${w.includes(i)?1:k+1}. ${esc(S.P[i].name)}</td><td>${S.P[i].out?'ล้มละลาย':f(net(i))}</td></tr>`).join('')}</table><p>คิดจากเงินสดรวมราคาที่ดินและอัปเกรด</p><div class="row"><button class="go" id="re">เล่นอีกรอบ</button></div>`);
 $('re').onclick=()=>{$('dlg').close();if(mode==='local'){newGame(S.P,S.mins,opt.cash,S.prompt);mem.set(SAVE,S);openGame()}else db.doc('mrooms/'+room).set({stage:'lobby',...DEF,...S.opt,at:Date.now()}).catch(e=>{netErr=why(e);paint()})}}
const snd=()=>{$('bSnd').innerHTML='<svg viewBox="0 0 24 24" width="24" height="24"><path d="M3 9h4l6-5v16l-6-5H3z" fill="currentColor"/><path d="'+(SFX.off?'M16 9l6 6M22 9l-6 6':'M16 8q3 4 0 8M19 5q5 7 0 14')+'" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';$('bSnd').setAttribute('aria-pressed',!SFX.off)};snd();$('bSnd').onclick=()=>{SFX.toggle();snd()};
addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.id!=='bSnd'&&b.dataset.a!=='roll')SFX.play('tap')});
$('bRule').onclick=()=>dialog(`<h2>กติกา</h2><ul><li>เล่น ${S?.mins||CFG.time.minutes} นาที ใครทรัพย์สินรวมมากสุดชนะ หรือชนะทันทีเมื่อเหลือคนเดียว</li><li>ทอยเต๋า เดิน แล้วซื้อที่ดินว่าง คนอื่นมาหยุดต้องจ่ายค่าเช่า</li><li>หยุดที่ดินตัวเอง เลือกอัปเกรด 1 ขั้น หรือใช้พลังพื้นที่ (รอบละครั้ง) อัปเกรดถึง LV4 เป็นแลนด์มาร์ก</li><li>ครบ 3 แห่งในย่าน ค่าเช่า ×${CFG.rent.district}</li><li>ผ่านจุดเริ่ม รับ ${f(CFG.money.salary)}</li><li>พลังเพิ่ม ${E.turn} ทุกจบเทิร์น และ ${E.rentPaid} เมื่อจ่ายค่าเช่า ใช้สกิลหรือไม้ตายได้เทิร์นละครั้ง</li><li>การ์ดฟ้าและแดงเก็บได้ ${CFG.hand} ใบ ใช้ได้เทิร์นละใบ การ์ดทองและม่วงออกผลทันที</li><li>ทุก ${CFG.events.every/MIN} นาทีมีเหตุการณ์ทั่วเมืองนาน ${CFG.events.last/1000} วินาที ช่วงสุดท้ายค่าเช่า +${pc(CFG.rush.rent)}</li><li>แต้มคู่ได้ทอยอีก แต่คู่ ${CFG.dice.doublesTrap} ครั้งติดจะหลุดมิติ</li><li>เงินไม่พอจ่าย ขายที่ดินคืนได้ครึ่งราคา ถ้ายังไม่พอคือล้มละลาย</li><li>แตะช่องไหนก็ได้เพื่อดูค่าเช่าและพลังพื้นที่ ลากนิ้วเดียวหมุนฉาก สองนิ้วเลื่อนและซูม</li></ul>${charCards('',[],false)}`);
$('bExit').onclick=()=>{const d=dialog(`<h2>ออกจากเกม</h2><p>${mode==='local'?'เกมบันทึกไว้ในเครื่องนี้ กลับมาเล่นต่อได้':'กลับเข้าห้อง '+esc(room)+' ด้วยรหัสเดิมได้'}</p><div class="row"><button class="go" id="xx">ออก</button></div>`);$('xx').onclick=()=>{d.close();clearTimeout(timer);clearTimeout(helpT);if(mode==='online')leave();S=null;home()}};

/* ---------- เริ่ม ---------- */
window.claude?.hot?.snapshot?.(()=>({S:mode==='local'&&S?(lapse(),S):null,room,seats,opt}));
async function start(d={}){if(!V.ok){$('menu').innerHTML='<div class="sheet"><div class="wrap"><h2>เครื่องนี้แสดงภาพ 3D ไม่ได้</h2><p>ลองเปิดด้วยเบราว์เซอร์รุ่นใหม่ หรือเล่นเวอร์ชัน 2D แทน</p></div></div>';return}d=d||{};if(d.seats)seats=d.seats.filter(x=>CK.includes(x.ch));if(seats.length<2)seats=[{name:'ผู้เล่น 1',ch:'zig'},{name:'บอท LUX',ch:'lux',bot:true}];if(d.opt)opt={...DEF,...d.opt};home();
 if(d.S?.v===CFG.version){S=d.S;openGame()}else{const c=d.room||mem.get('mc-room');if(c)try{await getDb();const r=await db.doc('mrooms/'+c).get();if(r.exists&&!S&&!room&&$('mL'))join(c)}catch(e){}}}
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
