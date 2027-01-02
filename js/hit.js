/* ---------- ตัวนับ HIT ---------- (HIT) แบบเกมต่อสู้ มุมขวาของจอ ค้างอยู่ทั้งเทิร์นที่มีคอมโบ
   add() เรียกจาก story.js ตรงจังหวะที่โดน n = HIT ที่เท่าไร dmg = เงินที่คู่แข่งเสียในจังหวะนั้น รวมไว้โชว์เป็นยอดรวมของเทิร์น */
const HIT=(()=>{let tn=-1,sum=0,n0=0;
const el=()=>$('hit')||(()=>{const d=document.createElement('div');d.id='hit';d.hidden=true;d.setAttribute('aria-live','polite');$('game').append(d);return d})();
const multS=m=>'×'+m;
function add(n,i){if(tn!==S.tn){tn=S.tn;sum=0}n0=n;const e=el(),L=Math.min(n,CB.names.length);e.hidden=false;e.className='l'+L;e.style.setProperty('--c',CH[S.P[i].ch].c);e.innerHTML=`<b><u>${n}</u> HIT</b><em>${comboName(n)}</em>${total()}`;SFX.play('combo',n);
 if(!calm){e.animate([{transform:'scale('+(1.5+L*.35)+') rotate(-9deg)',opacity:0},{transform:'scale(.9) rotate(-5deg)',opacity:1,offset:.55},{transform:'scale(1) rotate(-5deg)'}],{duration:340,easing:'ease-out'});const k=3+L*3;$('game').animate([{translate:'0'},{translate:`${-k}px ${k/2}px`},{translate:`${k}px ${-k/2}px`},{translate:`${-k/2}px ${k/3}px`},{translate:'0'}],{duration:200+L*60})}}
const total=()=>`<small ${sum?'':'hidden'}>รวม ${f(sum)}</small>`;
function dmg(v){if(tn!==S.tn){tn=S.tn;sum=0}sum+=v;const s=$('hit')?.querySelector('small');if(s){s.hidden=false;s.textContent='รวม '+f(sum)}}
function broke(i){const e=el();e.hidden=false;e.className='brk';e.innerHTML=`<b>COMBO</b><em>BREAK!</em><small>${esc(S.P[i].name)} กันได้</small>`;SFX.play('brk');if(!calm)e.animate([{transform:'scale(2.2)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:260});setTimeout(off,1700)}
function off(){const e=$('hit');if(e)e.hidden=true;n0=0}
/* คอมโบขาดเพราะจบเทิร์น หรือเริ่มเกมใหม่ */const sync=()=>{if(n0&&(!S||S.phase==='over'||tn!==S.tn||!cur().combo))off()};
/* แถบคอมโบเหนือมือการ์ด: HIT ต่อไปแรงกี่เท่า ได้อะไร */
const bonus=n=>CB.seize.includes(n)?'ยึดแลนด์มาร์ก':n===CB.steal?'ขโมยขั้นตึก':n>CB.steal?'ปล้นเงิน':'จั่วเพิ่ม 1';
const bar=p=>`<button class="combo${p.combo?' on':''}" data-cb aria-label="คอมโบ ดูเงื่อนไข"><span>${CB.mult.map((m,k)=>`<i class="${k<p.combo?'on':k===Math.min(p.combo,CB.mult.length-1)?'nx':''}">${multS(m)}</i>`).join('')}</span><b>${p.combo?'ใบต่อไป '+multS(boost(p))+' '+bonus(p.combo+1):'ลงการ์ดต่อกัน แรงขึ้นเรื่อย ๆ'}</b></button>`;
const help=()=>dialog(rules(),'combo');
const rules=()=>`<h2>🔥 คอมโบ</h2><p>ลงการ์ดใส่คู่แข่งติดกันใน<b>เทิร์นเดียว</b> ยิ่งหลายใบยิ่งแรง ใบเบาลงก่อน ใบแรงเก็บไว้ท้าย</p><table class="cbt"><tr><th>HIT</th><th>ความแรง</th><th>ได้เพิ่ม</th></tr>${[1,2,3,4,5].map(n=>n-1).map(k=>[CB.mult[Math.min(k,CB.mult.length-1)],k]).map(([m,k])=>`<tr class="${S&&cur()?.combo===k+1?'now':''}"><td><b>${k+1}${k===4?'+':''}</b> ${comboName(k+1)}</td><td><b>${multS(m)}</b></td><td>${['🎁 จั่ว 1 ใบ',k+1===CB.steal?'🏆 ขโมยขั้นตึกเขามาเพิ่มตึกเรา':CB.seize.includes(k+1)?'🚩 ยึดตึกแพงสุดเป็นแลนด์มาร์ก':k+1>CB.steal?'💰 ปล้น '+f(CB.cash):''].filter(Boolean).join('<br>')}</td></tr>`).join('')}</table><ul><li>ไม่มีตึกให้ขโมยหรือยึด จะปล้นเงิน ${f(CB.cash)} แทน</li><li>โดนโล่หรือสะท้อนกลับ <b>COMBO BREAK</b> เริ่มนับใหม่</li><li>คนที่โดนได้การ์ดแค้น 1 ใบ</li><li>ใส่คนเดิมได้ ${CFG.card.perTarget} ครั้งต่อรอบ (เหลือสองคนได้ ${CFG.card.duelTarget})</li></ul><h2>✨ คู่ลับ</h2><p>ลงครบคู่ในเทิร์นเดียว ปล้นเพิ่มทันที ${f(CB.pair)}</p><div class="prs">${PAIRS.map(([a,b,n])=>`<div>${cardMini(a,'','','span')}<i>+</i>${cardMini(b,'','','span')}<b>${n}</b></div>`).join('')}</div>`;
return{add,dmg,broke,off,sync,bar,help,rules}})();
