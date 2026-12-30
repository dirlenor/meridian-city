/* ---------- หน้าเมนู ---------- */
/* หน้าเลือกตัวละคร ใช้ร่วมกันทั้งเล่นเครื่องเดียวกันและห้องออนไลน์
   ch = ตัวที่เลือก, used = {ตัวละคร: ชื่อคนที่เลือกไปแล้ว}, seats = แถบผู้เล่น, opts = แถบตั้งค่า, foot = ปุ่มเริ่ม */
const ICO=(d,s=24)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const IC={back:'M15 4l-8 8 8 8',next:'M9 4l8 8-8 8',star:'M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3-5.6-3.1-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z',bolt:'M13 2L5 14h6l-1 8 9-13h-6z',crown:'M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5z',clock:'M12 3a9 9 0 100 18 9 9 0 000-18M12 7v5l3.5 2',coin:'M4 7c0-4 16-4 16 0s-16 4-16 0v10c0 4 16 4 16 0V7M4 12c0 4 16 4 16 0',think:'M9 21h6M10 17c0-3-4-4-4-8a6 6 0 0112 0c0 4-4 5-4 8z',plus:'M12 5v14M5 12h14',x:'M6 6l12 12M18 6L6 18',play:'M7 4l13 8-13 8z'};
const pic=k=>CH[k].a?`<img src="art/${k}-s.webp" alt="" draggable="false">`:face(k);
const topBar=(t,id='bk')=>`<header class="ptop"><button class="hexb" id="${id}">${ICO(IC.back,20)}<span>${t}</span></button><img src="art/logo.webp" width="1200" height="661" alt="Dice Heroes"><button class="hexb sq" id="pSnd" aria-label="เปิดปิดเสียงทั้งหมด"></button></header>`;
const sndBtn=()=>{const b=$('pSnd'),d=()=>{b.innerHTML=$('bSnd').innerHTML};d();b.onclick=()=>{$('bSnd').click();d()}};
let lastPick='',phT=0;
function moves(k){const c=CH[k],E=CFG.energy;if(!c.a)return`<p>${power(k)}</p>`;const r=(cl,i,l,[n,d],e)=>`<li class="${cl}"><i>${ICO(IC[i],20)}</i><span><small>${l}</small><b>${n}</b></span><p>${d}</p>${e?`<em>พลัง ${e}</em>`:''}</li>`;
 return`<ul>${r('','star','PASSIVE',c.p)}${c.a.map(a=>r('','bolt','ACTIVE',a,E.active)).join('')}${r('ul','crown','ULTIMATE',c.u,E.ultimate)}</ul>`}
function picker({ch,used,back,seats,opts,foot,pick,wait}){const c=CH[ch],fresh=ch!==lastPick||!document.querySelector('.pk'),free=CK.filter(k=>k===ch||!used[k]),sx=document.querySelector('.cards')?.scrollLeft||0;lastPick=ch;show(false);
 $('menu').innerHTML=`<div class="pk ${fresh?'fresh':''}" style="--c:${c.c}">${topBar(back)}<div class="ptitle"><h2>เลือกตัวละคร</h2><p>${wait||'เลือกฮีโร่ที่จะพาคุณคว้าชัยทั้งเมือง'}</p></div>${seats}
 <section class="phero"><button class="arr" data-go="-1" aria-label="ตัวก่อนหน้า">${ICO(IC.back,34)}</button><div class="podium" aria-hidden="true">${V.has(ch)?'':`<span class="ph">${pic(ch)}</span>`}</div>
 <div class="card"><div class="ch1"><div><h3>${c.n}</h3>${c.en?`<strong>${c.en}</strong>`:''}</div>${c.tag?`<span class="tag">${c.tag}</span>`:''}</div>${c.bio?`<p class="bio">${c.bio}</p>`:''}${moves(ch)}</div><button class="arr r" data-go="1" aria-label="ตัวถัดไป">${ICO(IC.next,34)}</button><div class="cards">${CK.map(k=>`<button data-ch="${k}" style="--c:${CH[k].c}" class="${k===ch?'on':''}" aria-pressed="${k===ch}" ${used[k]&&k!==ch?'disabled':''}>${pic(k)}<b>${CH[k].n}</b>${used[k]&&k!==ch?`<small>${esc(used[k])}</small>`:''}</button>`).join('')}</div></section>${opts}<div class="pfoot">${foot}</div></div>`;
 V.hero(ch);sndBtn();document.querySelector('.cards').scrollLeft=sx;
 clearInterval(phT);if(!V.has(ch))phT=setInterval(()=>{if(V.has(ch)){clearInterval(phT);document.querySelector('.ph')?.remove()}},200);
 $('menu').querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>pick(b.dataset.ch));
 $('menu').querySelectorAll('[data-go]').forEach(b=>{b.disabled=free.length<2;b.onclick=()=>pick(free[(free.indexOf(ch)+ +b.dataset.go+free.length)%free.length])});
 const p=document.querySelector('.podium');let x=null;p.onpointerdown=e=>{x=e.clientX;p.setPointerCapture(e.pointerId)};p.onpointermove=e=>{if(x!=null){V.spin((e.clientX-x)*.012);x=e.clientX}};p.onpointerup=p.onpointercancel=()=>x=null}
const show=g=>{$('menu').hidden=g;$('game').hidden=!g};
/* หน้าแรก: โลโก้ กระดาน และปุ่ม START กดแล้วค่อยเลือกวิธีเล่น */
function home(){show(false);scrollTo(0,0);
 $('menu').innerHTML=`<div class="front"><h1><img src="art/logo.webp" width="1200" height="657" alt="Dice Heroes"></h1><div class="pick"><button class="start" id="mS">START</button></div></div>`;V.home();$('mS').onclick=modes}
function modes(){const sv=mem.get(SAVE),k=document.querySelector('.pick');
 k.innerHTML=`<div class="modes">${sv?`<button class="go" id="mR">เล่นต่อจากเดิม<small>${sv.mins?'เหลือ '+mmss(limitOf(sv)-sv.t)+' นาที':'รอบที่ '+ +sv.round} ตาของ ${esc(sv.P[sv.turn].name)}</small></button>`:''}<button class="${sv?'':'go'}" id="mL">เล่นเครื่องเดียวกัน<small>ส่งเครื่องวนกัน ${CFG.players.min}–${CFG.players.max} คน มีบอทให้</small></button><button id="mO">เล่นออนไลน์<small>แต่ละคนใช้เครื่องตัวเอง เข้าด้วยรหัสห้อง</small></button></div>`;
 $('mL').onclick=setup;$('mO').onclick=()=>online();if(sv)$('mR').onclick=()=>{mode='local';S=sv;openGame()};k.querySelector('button').focus({preventScroll:true})}
let seats=[{name:'ผู้เล่น 1',ch:'zig'},{name:'ผู้เล่น 2',ch:'nova'},{name:'บอท LUX',ch:'lux',bot:true}],sel=0;
const DEF={mins:CFG.time.minutes,cash:CFG.money.start,prompt:CFG.time.prompt};let opt={...DEF};
const mmss=t=>{t=Math.max(0,Math.ceil(t/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')},limitOf=s=>s.mins*MIN;
const optSel=(id,l,cur,lab,dis)=>`<select id="${id}" ${dis}>${l.map(x=>`<option value="${x}" ${x===cur?'selected':''}>${lab(x)}</option>`).join('')}</select>`;
const optRow=(o,dis)=>`<div class="popt"><label>${ICO(IC.clock)}<span>เวลาเล่น</span>${optSel('oM',CFG.time.minuteOptions,o.mins,x=>x?x+' นาที':'เหลือคนเดียว',dis)}</label><label>${ICO(IC.coin)}<span>เงินเริ่มต้น</span>${optSel('oC',CFG.money.startOptions,o.cash,f,dis)}</label><label>${ICO(IC.think)}<span>เวลาคิดต่อครั้ง</span>${optSel('oP',CFG.time.promptOptions,o.prompt,x=>x?x+' วินาที':'ไม่จับเวลา',dis)}</label></div>`;
const goBtn=(dis='')=>`<button class="start" id="st1" ${dis}>${ICO(IC.play,30)}เริ่มเกม</button>`;
const usedBy=(l,me)=>Object.fromEntries(l.filter(x=>x!==me).map(x=>[x.ch,x.name]));
function setup(){sel=Math.min(sel,seats.length-1);const me=seats[sel];
 picker({ch:me.ch,used:usedBy(seats,me),back:'กลับ',pick:k=>{me.ch=k;setup()},opts:optRow(opt,''),foot:goBtn(),seats:`<div class="pseats">${seats.map((x,i)=>i===sel?`<div class="ps on"><span class="n">${i+1}</span><input id="n${i}" maxlength="14" value="${esc(x.name)}" aria-label="ชื่อผู้เล่น ${i+1}"><button data-b="${i}" aria-label="สลับคนกับบอท">${x.bot?'บอท':'คน'}</button>${seats.length>CFG.players.min?`<button class="x" data-x="${i}" aria-label="ลบ">${ICO(IC.x,18)}</button>`:''}</div>`:`<button class="ps" data-s="${i}" aria-label="เลือกตัวละครให้ ${esc(x.name)}"><span class="av">${pic(x.ch)}</span><span class="nm">${esc(x.name)}</span></button>`).join('')}${seats.length<CFG.players.max?`<button class="ps add" id="add" aria-label="เพิ่มผู้เล่น">${ICO(IC.plus,20)}</button>`:''}</div>`});
 $('bk').onclick=home;$('oM').onchange=e=>opt.mins=+e.target.value;$('oC').onchange=e=>opt.cash=+e.target.value;$('oP').onchange=e=>opt.prompt=+e.target.value;
 $('n'+sel).oninput=e=>me.name=e.target.value;
 const on=(a,fn)=>$('menu').querySelectorAll(`[data-${a}]`).forEach(b=>b.onclick=()=>{fn(b.dataset[a]);setup()});
 on('s',i=>sel=+i);on('b',i=>seats[i].bot=!seats[i].bot);on('x',i=>seats.splice(i,1));
 if($('add'))$('add').onclick=()=>{seats.push({name:'ผู้เล่น '+(seats.length+1),ch:freeCh(seats)[0]});sel=seats.length-1;setup()};
 $('st1').onclick=()=>{mode='local';seats.forEach((x,i)=>x.name=x.name.trim()||'ผู้เล่น '+(i+1));newGame(seats.map((x,i)=>({...x,id:'s'+i})),opt.mins,opt.cash,opt.prompt);mem.set(SAVE,S);openGame()}}
function online(err='',code=''){show(false);leave();
 $('menu').innerHTML=`<div class="pk solo">${topBar('กลับ')}<div class="ptitle"><h2>เล่นออนไลน์</h2></div><div class="glass">${err?`<p class="err">${esc(err)}</p>`:''}<div class="seat"><label for="nm" style="padding-left:8px">ชื่อของคุณ</label><input id="nm" maxlength="14" value="${esc(mem.get('fair-name')||'')}" placeholder="เช่น นัท"></div><div class="row" style="margin-top:20px"><input class="code" id="cd" inputmode="numeric" maxlength="4" placeholder="0000" aria-label="รหัสห้อง" value="${esc(code)}"><button id="jn">เข้าห้อง</button><span>หรือ</span><button class="go" id="mk">สร้างห้องใหม่</button></div><p id="st" role="status">ทุกคนต้องล็อกอิน Claude และได้รับเชิญให้แก้ไขเกมนี้จากปุ่ม Share</p></div></div>`;V.mode('off');sndBtn();
 $('bk').onclick=home;$('jn').onclick=()=>enter($('cd').value.trim());$('mk').onclick=()=>enter('',true)}
function lobby(){if(!rdoc||rdoc.stage!=='lobby')return;show(false);const L=lead(),my=rp.find(x=>x.id===me),wr=p=>Promise.resolve(p).catch(e=>online(why(e),room)),P=id=>db.doc(`mrooms/${room}/players/${id}`);
 picker({ch:CH[my?.ch]?my.ch:CK[0],used:usedBy(rp,my),back:'ออก',pick:k=>wr(P(me).update({ch:k})),wait:`รหัสห้อง <b class="rno">${esc(room)}</b> บอกเพื่อนให้เข้าห้องด้วยรหัสนี้`,opts:optRow({...DEF,...rdoc},L?'':'disabled'),foot:L?goBtn(rp.length<2?'disabled':''):'<p class="hold">รอหัวหน้าห้องกดเริ่ม</p>',seats:`<div class="pseats all">${rp.map(x=>`<div class="ps ${x.id===me?'on':''}"><span class="av">${CH[x.ch]?pic(x.ch):''}</span><span class="nm">${esc(x.name)}${x.id===me?' (คุณ)':x.bot?' (บอท)':''}</span>${L&&x.id!==me?`<button class="x" data-x="${esc(x.id)}" aria-label="ลบ ${esc(x.name)}">${ICO(IC.x,18)}</button>`:''}</div>`).join('')}${L&&rp.length<CFG.players.max?`<button class="ps add" id="add">${ICO(IC.plus,20)}บอท</button>`:''}</div>`});
 $('bk').onclick=()=>{const p=P(me);home();leave();p.delete().catch(()=>{})};
 $('menu').querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>wr(P(b.dataset.x).delete()));
 if(L){const so=()=>wr(db.doc('mrooms/'+room).update({mins:+$('oM').value,cash:+$('oC').value,prompt:+$('oP').value}));$('oM').onchange=$('oC').onchange=$('oP').onchange=so;
  if($('add'))$('add').onclick=()=>{const k=freeCh(rp)[0];wr(P('b'+R(1e9)).set({name:'บอท'+CH[k].n,ch:k,at:Date.now(),bot:true}))};
  $('st1').onclick=()=>{const used=[],l=rp.slice(0,CFG.players.max).map(x=>{const ch=CH[x.ch]&&!used.includes(x.ch)?x.ch:CK.find(k=>!used.includes(k)&&!rp.some(y=>y.ch===k));used.push(ch);return{...x,ch}});const o={...DEF,...rdoc};newGame(l,o.mins,o.cash,o.prompt);S.opt={mins:o.mins,cash:o.cash,prompt:o.prompt};push();openGame()}}}
