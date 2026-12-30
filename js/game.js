$('vF').onclick=()=>$('vF').textContent=V.follow()?'กล้อง: ตามเกม':'กล้อง: นิ่ง';
$('vR').onclick=()=>V.reset();
$('vC').onclick=()=>$('vC').textContent=V.clay()?'ลงสี':'ดินปั้น';
$('vL').onclick=()=>$('vL').textContent='เส้น: '+['ไม่มี','บาง','กลาง','หนา'][V.line()];
function openGame(){show(true);shown={};seen={roll:S.rollId,mv:S.mv?.id,over:0};S.P.forEach((p,i)=>shown[i]=p.pos);seen.cash=S.P.map(p=>p.cash);disp=[...seen.cash];live={};for(const k in goalCash)delete goalCash[k];$('fly').textContent='';seen.seq=S.seq;seen.own=JSON.parse(JSON.stringify(S.own));seen.turn=-1;seen.ph=S.phase;seen.out=S.P.filter(p=>p.out).length;seen.lost=S.P.filter(p=>p.lost).length;V.mode('game');V.people(S.P.map(p=>p.ch));V.setDice(S.dice);busy=false;scrollTo(0,0);if($('dlg').open)$('dlg').close();sync()}
const toks=()=>V.place(S.P.map((p,i)=>shown[i]),S.turn,S.P.map(p=>p.out));
async function sync(){clearTimeout(timer);clearTimeout(helpT);help=0;if(busy){again=true;return}busy=true;
 do{again=false;const g=S.gid;
  if(S.rollId!==seen.roll){seen.roll=S.rollId;panel(true);if(S.dice[1]){const ms=V.roll(S.dice);if(!ms)SFX.play('roll');V.setDice(S.dice);if(ms)await wait(ms+60);if(!S||S.gid!==g)break;V.total(S.dice);await wait(calm?500:1500)}}
  if(!S||S.gid!==g)break;V.setDice(S.dice);
  if(S.mv&&S.mv.id!==seen.mv){seen.mv=S.mv.id;panel(true);const k=S.P.findIndex(p=>p.id===S.mv.pid),path=S.mv.path;toks();if(!calm){await wait(200);V.fast(path.length>12);V.run(k,path.length);let left=path.length;for(const x of path){if(!S)break;shown[k]=x;toks();SFX.play('step',path.length-left);V.count(k,left--);await wait(path.length>12?105:265)}V.count();}}
  /* ย้ายที่โดยไม่ได้เดิน เช่น หลุดมิติ สลับที่ ให้กล้องตามไปดูก่อน */
  if(S&&!calm&&S.P.some((p,i)=>!p.out&&p.pos!==shown[i])){S.P.forEach((p,i)=>shown[i]=p.pos);V.run(S.turn,1);toks();await wait(750);if(!S||S.gid!==g)break}
  if(S)S.P.forEach((p,i)=>shown[i]=p.pos)
 }while(again&&S);
 busy=false;V.look('home',420);if(!S)return;paint();
 if(S.phase==='over'){if(!seen.over){seen.over=1;result()}return}
 if(cur().bot&&runsBots())timer=setTimeout(()=>{if(S&&!$('game').hidden&&cur().bot&&!busy){botMove();commit()}},(S.phase==='end'?1100:850)+V.morphing());
 else if(mode==='online'&&cur().id!==me)helpT=setTimeout(()=>{help=1;paint()},25000)}
function paint(){const hitW=canAct()&&S.phase==='wheel',hitD=canAct()&&S.phase==='debt',hitR=canAct()&&S.phase==='reserve';
 const hit=T.map((_,i)=>i).filter(i=>hitW&&i!==FLY||hitD&&S.own[i]?.o===S.turn||hitR&&canReserve(i));V.board(S.own,S.P,hit);V.reserve(S.P);S.P.forEach((p,i)=>{const d=p.cash-seen.cash[i];if(d){live[i]=(live[i]||0)+1;money(i,d)}seen.cash[i]=p.cash});
 $('pl').innerHTML=S.P.map((p,i)=>`<button style="--c:${CH[p.ch].c}" class="p ${i===S.turn?'on':''} ${p.out?'out':''}" data-p="${i}">${face(p.ch)}<span><span>${esc(p.name)}</span><b>${p.out?'ล้มละลาย':f(disp[i]??p.cash)}</b><em>${CH[p.ch].k} ${CH[p.ch].d}</em></span></button>`).join('');
 $('pl').querySelectorAll('button').forEach(b=>b.onclick=()=>who(+b.dataset.p));
 $('rd').textContent=`รอบ ${S.round}${S.max?'/'+S.max:''}`;$('pot').textContent='กองกลาง '+f(S.pot);
 $('log').innerHTML=S.log.slice(0,6).map(x=>`<div>${esc(x)}</div>`).join('');toks();panel();hear()}
function panel(mute){const p=cur(),e=$('panel'),i=p.pos,ph=S.phase,B=(a,l,c='',v='',d='')=>`<button data-a="${a}" data-v="${v}" class="${c}" ${d}>${l}</button>`;let b='',x='',n='';
 if(!mute){const w=S.own[i];
 if(ph==='over')b=B('res','ดูผลเกม','go');
 else if(!canAct()){b=help?B('help','เดินแทนให้'):'';x=ph==='card'?S.cards.map(k=>`<p class="cd">${CARDS[k].n}</p>`).join(''):''}
 else if(ph==='roll')b=B('roll','ทอยเต๋า','go')+(['wai','maya','zig'].includes(p.ch)?B('skill',CH[p.ch].k+(p.cd?` (พัก ${p.cd})`:''),'','',p.cd?'disabled':''):'');
 else if(ph==='pick'){n='n';b=[1,2,3,4,5,6].map(k=>B('pick',k,'go',k)).join('')+B('back','ยกเลิก')}
 else if(ph==='swap')b=S.P.map((o,k)=>k===S.turn||o.out?'':B('swap',esc(o.name),'go',k)).join('')+B('back','ยกเลิก');
 else if(ph==='buy')b=B('yes','ซื้อ '+f(buyCost(p,i)),'go')+B('no','ไม่ซื้อ');
 else if(ph==='up')b=B('yes','อัปเกรด '+f(upCost(p,i)),'go')+B('no','ไว้ก่อน');
 else if(ph==='take')b=B('yes','เหมา '+f(Math.round(worth(i)*1.5)),'go')+B('no','ไม่ซื้อ');
 else if(ph==='reserve')b=B('back','ยกเลิก');
 else if(ph==='wheel')b=B('no','ไม่ไปไหน');
 else if(ph==='card'){if(S.cards.length>1)b=S.cards.map(k=>`<button class="cd" data-a="card" data-v="${k}">${CARDS[k].n}</button>`).join('');else{x=`<p class="cd">${CARDS[S.cards[0]].n}</p>`;b=B('card','ตกลง','go',S.cards[0])}}
 else if(ph==='lost')b=B('bail','จ่าย '+f(BAIL)+' แล้วทอย','go','',p.cash<BAIL?'disabled':'')+B('stay','รอ 1 เทิร์น');
 else if(ph==='debt')b=B('auto','ขายให้อัตโนมัติ','go');
 else if(ph==='end')b=B('next',S.again?'ทอยอีกครั้ง':'จบเทิร์น','go')}
 e.innerHTML=`<div><p class="who">${esc(p.name)}</p><p>${mute?'กำลังเดิน…':esc(netErr||S.note)}</p></div>${x}<div class="b ${n}">${b}</div>`;
 e.querySelectorAll('[data-a]').forEach(k=>k.onclick=()=>{const a=k.dataset.a,v=k.dataset.v;if(a==='res')return result();if(a==='help'){if(!busy){botMove();commit()}return}play(a,v===''?undefined:+v)})}
function dialog(h){const d=$('dlg');d.innerHTML=h+'<div class="row"><button id="dx">ปิด</button></div>';$('dx').onclick=()=>d.close();if(!d.open)d.showModal();return d}
$('dlg').onclick=e=>{if(e.target===$('dlg'))$('dlg').close()};
function tapTile(i){if(!S||busy)return;const t=T[i],w=S.own[i];if(canAct()&&(S.phase==='wheel'&&i!==FLY||S.phase==='debt'&&w?.o===S.turn||S.phase==='reserve'&&canReserve(i)))return play('tile',i);
 const info={start:`เดินผ่านหรือหยุด รับ ${f(SALARY)}`,card:'เปิดการ์ดภารกิจ 1 ใบ มีทั้งดีและร้าย',tax:`จ่าย ${f(TAX)} เข้ากองกลาง`,lost:`หยุด 1 เทิร์น หรือจ่าย ${f(BAIL)} เพื่อทอยเลย`,wheel:'เลือกไปลงช่องไหนก็ได้',stage:`รับเงินกองกลางทั้งหมด ตอนนี้มี ${f(S.pot)}`};
 dialog(`<div class="row"><span style="width:40px;height:40px;border-radius:12px;background:${t.g?G[t.g]:'#f2b632'}"></span><h2>${t.n}</h2></div>`+(t.p?`<p>ชุด${GN[t.g]} ${w?`เจ้าของคือ ${esc(S.P[w.o].name)} (${LV[w.l]})`:'ยังไม่มีเจ้าของ'}</p><table><tr><td>ราคาซื้อ</td><td>${f(t.p)}</td></tr><tr><td>อัปเกรดขั้นละ</td><td>${f(up(i))}</td></tr>${LV.map((l,k)=>`<tr><td>ค่าเช่า ${l}</td><td>${f(Math.round(t.p*RENT[k]/5)*5)}</td></tr>`).join('')}</table><p>ครบชุดสี ค่าเช่า ×1.5</p>`:`<p>${info[t.k]}</p>`))}
function who(i){const p=S.P[i],c=CH[p.ch],l=mine(i);dialog(`<div class="char">${face(p.ch)}<span><b>${esc(p.name)} (${c.n})</b><i>${c.k}</i> ${c.d}</span></div><p>เงินสด ${f(p.cash)} ทรัพย์สินรวม ${f(net(i))}${p.cd?` พลังพักอีก ${p.cd} เทิร์น`:''}${p.vip?' มีบัตรวีไอพี':''}</p>${l.length?`<table>${l.map(t=>`<tr><td>${T[t].n} (${LV[S.own[t].l]})</td><td>ค่าเช่า ${f(rentOf(t))}</td></tr>`).join('')}</table>`:'<p>ยังไม่มีตึก</p>'}`)}
function result(){dialog(`<div style="width:120px;margin:auto">${face(S.P[S.rank[0]].ch)}</div><h2 style="text-align:center">${esc(S.P[S.rank[0]].name)} ชนะ</h2><table>${S.rank.map((i,k)=>`<tr><td>${k+1}. ${esc(S.P[i].name)}</td><td>${S.P[i].out?'ล้มละลาย':f(net(i))}</td></tr>`).join('')}</table><div class="row"><button class="go" id="re">เล่นอีกรอบ</button></div>`);
 $('re').onclick=()=>{$('dlg').close();if(mode==='local'){const l=S.P,m=S.max;newGame(l,m,opt.cash);mem.set('mc-save',S);openGame()}else db.doc('mrooms/'+room).set({stage:'lobby',max:S.opt?.max??20,cash:S.opt?.cash??1500,at:Date.now()}).catch(e=>{netErr=why(e);paint()})}}
const snd=()=>{$('bSnd').innerHTML='<svg viewBox="0 0 24 24" width="24" height="24"><path d="M3 9h4l6-5v16l-6-5H3z" fill="currentColor"/><path d="'+(SFX.off?'M16 9l6 6M22 9l-6 6':'M16 8q3 4 0 8M19 5q5 7 0 14')+'" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';$('bSnd').setAttribute('aria-pressed',!SFX.off)};snd();$('bSnd').onclick=()=>{SFX.toggle();snd()};
addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.id!=='bSnd'&&b.dataset.a!=='roll')SFX.play('tap')});
$('bRule').onclick=()=>dialog(`<h2>กติกา</h2><ul><li>ทอยเต๋า เดิน แล้วซื้อตึกที่ว่าง คนอื่นมาหยุดต้องจ่ายค่าเช่า</li><li>หยุดที่ตึกตัวเอง อัปเกรดได้ถึง 3 ขั้น ค่าเช่าแพงขึ้นมาก</li><li>ครบชุดสี ค่าเช่า ×1.5</li><li>ผ่านจุดเริ่ม รับ ${f(SALARY)}</li><li>แต้มคู่ได้ทอยอีก แต่คู่ 3 ครั้งติดจะหลุดมิติ</li><li>เงินไม่พอจ่าย ขายตึกคืนได้ครึ่งราคา ถ้ายังไม่พอคือล้มละลาย</li><li>ครบจำนวนรอบ ใครทรัพย์สินรวมมากสุดชนะ หรือชนะทันทีเมื่อเหลือคนเดียว</li><li>ป้ายรูปหน้าและสีขอบช่อง บอกว่าใครเป็นเจ้าของ</li><li>ลากนิ้วเดียวเพื่อหมุนฉาก สองนิ้วเพื่อเลื่อนและซูม</li><li>โหมดเหลือคนเดียว ค่าเช่าเพิ่ม 15% ทุกรอบหลังรอบ 15</li></ul>${charCards('',[],false)}`);
$('bExit').onclick=()=>{const d=dialog(`<h2>ออกจากเกม</h2><p>${mode==='local'?'เกมบันทึกไว้ในเครื่องนี้ กลับมาเล่นต่อได้':'กลับเข้าห้อง '+esc(room)+' ด้วยรหัสเดิมได้'}</p><div class="row"><button class="go" id="xx">ออก</button></div>`);$('xx').onclick=()=>{d.close();clearTimeout(timer);clearTimeout(helpT);if(mode==='online')leave();S=null;home()}};

/* ---------- เริ่ม ---------- */
window.claude?.hot?.snapshot?.(()=>({S:mode==='local'?S:null,room,seats,opt}));
async function start(d={}){if(!V.ok){$('menu').innerHTML='<div class="sheet"><div class="wrap"><h2>เครื่องนี้แสดงภาพ 3D ไม่ได้</h2><p>ลองเปิดด้วยเบราว์เซอร์รุ่นใหม่ หรือเล่นเวอร์ชัน 2D แทน</p></div></div>';return}d=d||{};if(d.seats)seats=d.seats;if(d.opt)opt=d.opt;home();
 if(d.S){S=d.S;openGame()}else{const c=d.room||mem.get('mc-room');if(c)try{await getDb();const r=await db.doc('mrooms/'+c).get();if(r.exists&&!S&&!room&&$('mL'))join(c)}catch(e){}}}
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
