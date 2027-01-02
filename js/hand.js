/* ---------- มือการ์ด ---------- (HAND: แถวการ์ดล่างจอ ดูการ์ด เลือกเป้าหมาย ประวัติ โหมดทดสอบ)
   เลือกเป้าหมายเกิดบนเครื่องของคนใช้เท่านั้น ยกเลิกได้ฟรีและไม่มีใครรู้ ยืนยันแล้วจึงส่ง act('use', {id, o, t, to}) ครั้งเดียว ผลสุ่มเกิดในกติกาตอนนั้น
   REVEAL: ฉากเปิดการ์ดกับตัวเลขวิ่ง จบที่ค่าที่เก็บไว้ในสถานะเกมเสมอ ไม่สุ่มเอง */
/* คนที่นั่งหน้าจอนี้ (null = ไม่มีใครควรเห็นการ์ด) เครื่องเดียวหลายคนเห็นเฉพาะมือของคนที่กำลังตัดสินใจ */
const viewer=()=>{if(!S)return null;if(mode==='online'){const i=S.P.findIndex(p=>p.id===me);return i<0||S.P[i].out?null:i}const l=S.P.map((_,i)=>i).filter(i=>!S.P[i].bot);if(l.length===1)return S.P[l[0]].out?null:l[0];return S.P[actor()].bot?null:actor()};
const resText=(c,v,x={})=>v==null?'':c.unit==='฿'?f(v):c.unit==='%'?v+'%':c.effectType==='push'?`${x.dir<0?'ถอยหลัง':'เดินหน้า'} ${v} ช่อง`:`${v} ${c.unit||''}`;
const HAND=(()=>{
let pick=null;/* {id, c, a เป้าที่เลือกได้, o, t, to} */
const faceOf=i=>`<i class="fc">${face(S.P[i].ch)}</i>`,me1=()=>{const v=viewer();return v!=null&&v===S.turn&&canAct()};
function row(){const v=viewer();if(v==null||S.phase==='over'||S.phase==='discard'&&me1())return'';const p=S.P[v],mine1=me1(),c=heroCost(),H=(id,x)=>{const k=id==='hero'?p.ch:id,ok=mine1&&cardOk(p,id);const c1=spec(k),pr=ok&&CARD[k]&&(pairOf(k)>=0||pairOf(k,p.hand.filter(y=>y!==k&&cardOk(p,y)))>=0),mx=ok&&scales(c1)&&p.combo?`<em class="mx">×${boost(p)}</em>`:'';return cardMini(k,`data-h="${id}" aria-label="${spec(k).nameTh}${ok?' ใช้ได้':''}"`,(ok?'ok':'no')+(seen.newc?.[0]===S.seq&&seen.newc[1].includes(id)?' new':'')+(pr?' pair':''),'button',x+mx+(pr?'<em class="pr">✨คู่ลับ</em>':''))};
 return`<div class="hand">${H('hero',`<span class="pw"><i style="width:${Math.min(100,p.en/c*100)}%"></i><u>${p.en>=c?'พร้อมใช้':p.en+'/'+c}</u></span>`)}${p.hand.map(id=>H(id,'')).join('')}${Array.from({length:Math.max(0,CFG.card.hand-p.hand.length)},()=>'<span class="cm slot">ว่าง</span>').join('')}</div>`}
const bind=e=>e.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>open(b.dataset.h));
/* ดูการ์ดใบใหญ่ พร้อมบอกว่าใช้ได้ไหม เพราะอะไร */
function open(id){const v=viewer();if(v==null)return;const p=S.P[v],k=id==='hero'?p.ch:id,c=spec(k),why=busy?'รอให้ฉากนี้จบก่อน':!me1()&&!['react','rent'].includes(c.targetType)?'ใช้ได้ในเทิร์นของคุณ':whyNot(p,id),a=why?null:targets(p,c),need=a&&c.targetType!=='random';
 dialog(cardFace(k,{info:1})+`<p class="why ${why?'':'y'}">${why||(need?'ใช้ได้เลย เลือกเป้าหมายก่อนยืนยัน':'ใช้ได้เลย')}</p>`,'sheet',why?'':`<button class="go" id="uc">${need?'เลือกเป้าหมาย':'ใช้การ์ด'}</button>`);SFX.play('card');
 if(!why)$('uc').onclick=()=>{$('dlg').close();if(busy||!me1()||!cardOk(S.P[v],id))return;need?start(id):use({id})}}
const use=v=>{stop();play('use',v)};
function start(id){const p=cur(),c=spec(id==='hero'?p.ch:id);pick={id,c,a:targets(p,c),key:S.seq};if(pick.a.players?.length===1)pick.o=pick.a.players[0];draw()}
function stop(){if(!pick)return;pick=null;const e=$('aim');if(e)e.hidden=true;$('game').classList.remove('aiming');V.link();V.ghost();V.look('home');if(S&&!$('game').hidden)V.board(S.own,S.P,T.map((_,i)=>i).filter(canTap))}
/* ช่องที่แตะได้ตอนเลือกเป้า */
const spots=()=>{const{a,o}=pick;return a.tiles?a.tiles:a.dest&&o!=null?a.dest.filter(t=>t!==S.P[o].pos):a.players.map(j=>S.P[j].pos)};
const ready=()=>pick.a.tiles?pick.t!=null:pick.o!=null&&(!pick.a.dest||pick.to!=null);
/* ป้ายตัวอย่างบนกระดาน: ใช้ช่วงสุ่มคูณคอมโบเท่านั้น ไม่รู้ผลจริงล่วงหน้า */
function preview(){const{c,a,o,t,to}=pick,m=scales(c)?boost(cur()):1,r=c.randomRange,lo=r&&Math.round(r.min*m),hi=r&&Math.round(r.max*m),fee=k=>{const w=S.own[k];return w&&w.o!==o&&!isOff(k)?`<small>−${f(rentOf(k,S.P[o]))}</small>`:T[k].k==='lost'?'<small>หลุดมิติ</small>':''},L=w=>LV[w].replace('LEVEL ','LV');
 if(c.effectType==='push'&&o!=null){const l=[],pos=S.P[o].pos;for(let b=r.min;b<=r.max;b+=r.step){const v=Math.round(b*m);for(const d of c.dir?[c.dir]:[-1,1]){const k=((pos+d*v)%N+N)%N;if(!l.some(x=>x[0]===k))l.push([k,`${c.dir?'':d<0?'−':'+'}${v}${fee(k)}`,fee(k)?'bad':''])}}return l}
 if(c.effectType==='send'&&to!=null)return[[to,'🛸'+fee(to),'bad']];
 if(c.effectType==='swap')return a.players.map(j=>[S.P[j].pos,'🔄','']);
 if(t!=null){const w=S.own[t];if(c.effectType==='crash')return[[t,`☄️ ${LV[w.l]} ➜ ${LV[Math.max(0,w.l-lo)]}${hi>lo&&w.l>lo?' / '+LV[Math.max(0,w.l-hi)]:''}`,'bad']];if(c.effectType==='smash')return[[t,w.l?`🔨 ${LV[w.l]} ➜ ${LV[Math.max(0,w.l-Math.floor(HERO.zig.down*m))]}`:'⛔','bad']];if(c.effectType==='shut')return[[t,`⛔ ${lo}–${hi} รอบ`,'bad']];return[[t,SYM[c.id][0],'']]}
 if(o!=null){const k=S.P[o].pos;if(c.effectType==='steal')return[[k,`💰 −${lo/1e3}–${Math.min(hi,S.P[o].cash)/1e3|0}K`,'bad']];if(c.effectType==='drain')return[[k,`⚡ −${lo}–${hi}`,'bad']];if(c.effectType==='legs')return[[k,`🦵 −${lo}–${hi}`,'bad']];if(c.effectType==='bill')return[[k,`🧾 −${f(Math.min(S.P[o].cash,Math.round(Math.min(HERO.aegis.max,rentOf(dearest(S.turn)))*m)))}`,'bad']]}
 return[]}
/* เป้านี้จะเกิดอะไรขึ้น ใช้ช่วงสุ่มเท่านั้น */
function note(){const{c,o,t,to}=pick,w=t!=null&&S.own[t],n=i=>esc(S.P[i].name),mm=scales(c)?boost(cur()):1,r=(c.randomRange?`สุ่ม ${rngU(c.randomRange,c.unit)}`:'')+(mm>1?` <b>×${mm}</b>`:'');
 return({push:()=>`${n(o)} ${c.dir<0?'ถอยหลัง':'ถูกดูดไปสุ่มทิศ'} ${r}`,legs:()=>`${n(o)} ทอยครั้งหน้าแต้มลด ${r}`,steal:()=>`ขโมยจาก ${n(o)} ${r}`,drain:()=>`ดูดจาก ${n(o)} ${r}`,crash:()=>`${T[t].n}ของ ${n(w.o)} ตอนนี้ ${LV[w.l]} ลด ${r}`,shut:()=>`${T[t].n} งดเก็บค่าเช่า ${f(rentOf(t))} ${r}`,empire:()=>`${T[t].n} ${LV[w.l]} ราคา ${f(worth(t)*c.randomRange.min/100)} ถึง ${f(worth(t)*c.randomRange.max/100)}`,
  smash:()=>`${T[t].n}ของ ${n(w.o)} ${w.l?`เหลือ ${LV[w.l-1]}`:'ปิด 1 รอบ'}`,bill:()=>`${n(o)} จ่ายให้คุณ ${f(Math.min(S.P[o].cash,HERO.aegis.max,rentOf(dearest(S.turn))))}`,raid:()=>`ซื้อ${T[t].n}ของ ${n(w.o)} จ่าย ${f(raidCost(t))} แล้วเพิ่ม ${HERO.vex.up} ขั้น`,send:()=>`ส่ง ${n(o)} ไปที่${T[to].n}${S.own[to]&&S.own[to].o!==o&&rentOf(to)?` จ่ายค่าเช่า ${f(rentOf(to,S.P[o]))}`:''}`,duel:()=>`ชิง${T[t].n}จาก ${n(w.o)} แพ้จ่าย ${f(HERO.hex.v)}`}[c.effectType]||(()=>`วางที่${T[t].n} ${r}`))()}
function draw(){const{c,a,o,t,to,id}=pick,e=$('aim')||(()=>{const d=document.createElement('div');d.id='aim';d.setAttribute('aria-live','polite');$('game').append(d);return d})(),done=ready(),dest=a.dest&&o!=null;let l='';
 if(a.players&&!dest||a.players&&a.dest&&a.players.length>1&&!done)l=a.players.map(j=>`<button data-o="${j}" ${o===j?'class="go"':''}>${faceOf(j)}${esc(S.P[j].name)}<small>${c.effectType==='drain'?'พลัง '+S.P[j].en:f(S.P[j].cash)} · ${T[S.P[j].pos].n}</small></button>`).join('');
 else if(a.tiles&&c.targetType==='building'&&!done)l=a.tiles.sort((x,y)=>worth(y)-worth(x)).slice(0,6).map(k=>`<button data-t="${k}">${T[k].n}<small>${esc(S.P[S.own[k].o].name)} · ${LV[S.own[k].l]}</small></button>`).join('');
 e.style.setProperty('--c',catOf(c).c);e.hidden=false;$('game').classList.add('aiming');
 e.innerHTML=`<header>${cardMini(id==='hero'?cur().ch:id,'','','span')}<div><h3>${done?'ยืนยันใช้การ์ด?':a.tiles?c.targetType==='tile'?'แตะช่องที่จะวางกับดัก':'แตะตึกคู่แข่งที่สว่าง':dest?`แตะช่องที่จะส่ง ${esc(S.P[o].name)} ไป`:'เลือกคู่แข่ง'}</h3><p>${done?note():SYM[id==='hero'?cur().ch:id].slice(0,2).join(' ')}</p></div><button class="ib" data-inf="${id==='hero'?cur().ch:id}" aria-label="ดูเงื่อนไข">ⓘ</button></header><div class="b">${l}${done?'<button class="go" id="ay">ยืนยันใช้</button>':''}<button class="x" id="ax">ยกเลิก</button></div>`;
 e.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{pick.o=+b.dataset.o;pick.to=null;draw()});e.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>tap(+b.dataset.t));$('ax').onclick=()=>{stop();paint()};if(done)$('ay').onclick=()=>{const{id,o,t,to}=pick;use({id,o:o??undefined,t:t??undefined,to:to??undefined})};
 V.board(S.own,S.P,spots(),1);const pv=preview();V.ghost(pv);if(pv.length)V.focus(pv.map(x=>({t:x[0]})));else V.look('home');const q=t!=null?{t}:to!=null?{t:to}:o!=null?{i:o}:null;V.link(q&&(to!=null?{i:o}:{i:S.turn}),q,catOf(c).c)}
/* แตะช่องบนกระดานตอนเลือกเป้า คืน true ถ้ารับไว้แล้ว */
function tap(i){if(!pick)return false;if(!spots().includes(i)){SFX.play('no');return true}const{a}=pick;if(a.tiles)pick.t=i;else if(a.dest&&pick.o!=null)pick.to=i;else pick.o=a.players.find(j=>S.P[j].pos===i);SFX.play('tap');draw();return true}
/* การ์ดใหม่ที่เพิ่งได้ ให้เจ้าของเห็นคนเดียว */
async function fresh(){const v=viewer(),now1=S.P.map(p=>[...p.hand]),old=seen.hand;seen.hand=now1;if(v==null||S.P[v].bot||!old&&!S.log.length)return;const had=[...(old?.[v]||[])],add=now1[v].filter(id=>{const k=had.indexOf(id);if(k<0)return true;had.splice(k,1);return false});if(!add.length||S.phase==='discard'||S.debug&&seen.dbg){seen.dbg=0;return}
 /* ระหว่างคอมโบ ใบที่จั่วเด้งเข้ามือเลย ไม่ขัดจังหวะ */if(old&&v===S.turn&&cur().combo){seen.newc=[S.seq,add];return}
 const first=!old;await REVEAL.show(`<h3>${first?'การ์ดเริ่มต้นของคุณ':'ได้การ์ดใหม่!'}</h3><div class="many">${(first?[S.P[v].ch,...add]:add).slice(0,2).map(k=>cardFace(k)).join('')}</div><div class="rg">${first?'การ์ดฮีโร่ใช้ได้ทุกครั้งที่พลังเต็ม':'เห็นแค่คุณคนเดียว'} · แตะเพื่อไปต่อ</div>`,'got',first?9000:3200)}
/* โหมดทดสอบ: หยิบการ์ดใบไหนก็ได้ทั้ง 20 ใบ */
function debug(){const d=dialog(`<h2>โหมดทดสอบการ์ด</h2><p>แตะใบที่อยากได้ ใบเก่าสุดจะถูกแทนถ้ามือเต็ม พลังกลับมาเต็มด้วย</p><div class="cgrid">${CARDS.map(c=>cardFace(c.id,{tag:'button',attr:`data-k="${c.id}"`})).join('')}</div>`,'wide');d.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{d.close();seen.dbg=1;play('debug',b.dataset.k)})}
const history=()=>dialog(`<h2>ประวัติเกม</h2><ul class="hist">${S.log.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`);
return{row,bind,stop,tap,fresh,debug,history,open,get on(){return!!pick},spots}})();

/* เปิดดูเงื่อนไขระหว่างฉาก: ฉากรอจนปิดหน้าต่าง */
const held=()=>new Promise(r=>{const k=()=>$('dlg').open&&['info','combo'].includes($('dlg').className)?setTimeout(k,120):r();k()});
const REVEAL=(()=>{let skip=null;const MINT=['แป้ก…','ได้แค่นี้เอง','เบามาก…','วันนี้ดวงพัก'];
const el=()=>$('rev')||(()=>{const d=document.createElement('div');d.id='rev';d.hidden=true;d.setAttribute('aria-live','polite');$('game').append(d);return d})();
const clockOf=()=>{let done=false,w=null;const t0=performance.now();skip=()=>{if(performance.now()-t0<250)return;done=true;w?.()};return ms=>done?null:new Promise(r=>{const t=setTimeout(r,ms);w=()=>{clearTimeout(t);r()}})};
async function show(html,cls,ms){const e=el(),nap=clockOf();e.className=cls;e.style.setProperty('--c','#ffc933');e.innerHTML=html;e.hidden=false;e.onclick=()=>skip?.();SFX.play('card');await nap(ms);e.hidden=true;skip=null}
const chip=i=>`<i class="fc" style="--k:${CH[S.P[i].ch].c}">${face(S.P[i].ch)}</i>`;
/* แถบเปิดการ์ดชิดล่าง เห็นตัวละครบนกระดานตลอด: การ์ดซ้าย ตัวเลขวิ่งขวา ถ้ามีคอมโบตัวคูณกระแทกเข้ามาแล้วตัวเลขโต
   id การ์ด, a คนใช้, o คนโดน, t ช่อง, v ค่าสุดท้าย (x.b ก่อนคูณ x.m ตัวคูณ), text ผลเป็นข้อความ, roll ข้อความที่วิ่งสลับระหว่างลุ้น, title */
async function play({id,a,o,t,v,x={},text,roll,title}){const c=spec(id),k=catOf(c),r=c.randomRange,e=el(),nap=clockOf(),b=x.b??v,rt=v=>c.effectType==='push'?v+' ช่อง':resText(c,v,x),sy=c.effectType==='push'&&x.dir>0?'⏩':SYM[id][0],res=text??rt(b),spin=roll||(r&&v!=null?(()=>{const l=[];for(let n=r.min;n<=r.max;n+=r.step)l.push(rt(n));return l})():null);
 const top=r&&v!=null&&!text&&r.max>r.min,best=top&&b===(c.low?r.min:r.max),worst=top&&b===(c.low?r.max:r.min),q=s=>e.querySelector(s),tgt=o!=null&&o!==a||t!=null;
 e.className='strip';e.style.setProperty('--c',k.c);e.innerHTML=`${cardMini(id,'','','span')}<div class="rt"><div class="who">${chip(a)}<span>${title||c.nameTh}</span>${tgt?`<i class="ar">➜</i>${o!=null&&o!==a?chip(o):''}${t!=null&&(o==null||o===a)?`<span>${T[t].n}</span>`:''}`:''}</div><div class="vr"><i>${sy}</i><b class="vl">${spin?'?':res||SYM[id][1]}</b><em class="mx" hidden></em></div><div class="lb">${SYM[id][1]}</div></div><button class="ib" data-inf="${id}" aria-label="ดูเงื่อนไข">ⓘ</button>`;e.hidden=false;e.onclick=()=>skip?.();SFX.play('flip');
 V.focus([{i:a}]);V.bub({i:a},SYM[id][0],1700);V.act(a,'cheer',1.1);
 const quick=x.h>1;await nap(spin?quick?200:380:200);if(spin&&!calm)for(let i=0,ms=45;i<(quick?6:10);i++,ms*=1.16){const d=q('.vl');if(!d)break;d.textContent=spin[(i*3+1)%spin.length];SFX.play('tickr',i);const w=nap(ms);if(!w)break;await w}
 if(e.hidden)return;const d=q('.vl');if(d&&spin)d.textContent=res;e.classList.add('done');const lb=q('.lb');
 if(best){e.classList.add('max');lb.textContent=c.low?'ถูกที่สุด!':'MAX!';SFX.play('maxfx')}else if(worst){e.classList.add('min');lb.textContent=c.low?'แพงสุดเลย…':MINT[(S.fx?.id||0)%MINT.length];SFX.play('minfx')}else if(spin)SFX.play('resfx');
 if(x.m>1){await nap(quick?260:430);const m=q('.mx');if(m){m.hidden=false;m.textContent='×'+x.m;SFX.play('mult',x.m);await nap(300);if(x.b!=null&&!text){d.textContent=rt(v);e.classList.add('boost');SFX.play('maxfx')}}}
 await nap(quick?480:best?1000:700);await held();e.hidden=true;skip=null}
return{show,play,skip:()=>skip?.()}})();
