/* ---------- ตัวนับ HIT ---------- (HIT) แบบเกมต่อสู้ มุมขวาของจอ ค้างอยู่ทั้งเทิร์นที่มีคอมโบ
   add() เรียกจาก story.js ตรงจังหวะที่โดน n = HIT ที่เท่าไร dmg = เงินที่คู่แข่งเสียในจังหวะนั้น รวมไว้โชว์เป็นยอดรวมของเทิร์น */
const HIT=(()=>{let tn=-1,sum=0,n0=0;
const el=()=>$('hit')||(()=>{const d=document.createElement('div');d.id='hit';d.hidden=true;d.setAttribute('aria-live','polite');$('game').append(d);return d})();
function add(n,i){if(tn!==S.tn){tn=S.tn;sum=0}n0=n;const e=el(),L=Math.min(n,CB.names.length);e.hidden=false;e.className='l'+L;e.style.setProperty('--c',CH[S.P[i].ch].c);e.innerHTML=`<b><u>${n}</u> HIT</b><em>${comboName(n)}</em>${total()}`;SFX.play('combo',n);
 if(!calm){e.animate([{transform:'scale('+(1.5+L*.35)+') rotate(-9deg)',opacity:0},{transform:'scale(.9) rotate(-5deg)',opacity:1,offset:.55},{transform:'scale(1) rotate(-5deg)'}],{duration:340,easing:'ease-out'});const k=3+L*3;$('game').animate([{translate:'0'},{translate:`${-k}px ${k/2}px`},{translate:`${k}px ${-k/2}px`},{translate:`${-k/2}px ${k/3}px`},{translate:'0'}],{duration:200+L*60})}}
const total=()=>`<small ${sum?'':'hidden'}>รวม ${f(sum)}</small>`;
function dmg(v){if(tn!==S.tn){tn=S.tn;sum=0}sum+=v;const s=$('hit')?.querySelector('small');if(s){s.hidden=false;s.textContent='รวม '+f(sum)}}
function broke(i){const e=el();e.hidden=false;e.className='brk';e.innerHTML=`<b>COMBO</b><em>BREAK!</em><small>${esc(S.P[i].name)} กันได้</small>`;SFX.play('brk');if(!calm)e.animate([{transform:'scale(2.2)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:260});setTimeout(off,1700)}
function off(){const e=$('hit');if(e)e.hidden=true;n0=0}
/* คอมโบขาดเพราะจบเทิร์น หรือเริ่มเกมใหม่ */const sync=()=>{if(n0&&(!S||S.phase==='over'||tn!==S.tn||!cur().combo))off()};
/* เกจคอมโบเหนือมือการ์ด: ช่องเท่าจำนวน HIT ที่ต้องเติม ปลายทางคือแลนด์มาร์ก */
const pips=n=>CB.mult.map((m,k)=>`<i class="${k<n?'on':''}"></i>`).join('')+'<u>🏰</u>';
const bar=p=>`<button class="combo${p.combo?' on':''}${p.combo===FULL-1?' hot':''}" data-cb aria-label="คอมโบ ${p.combo} จาก ${FULL} ดูเงื่อนไข"><span>${pips(p.combo)}</span><b>${p.combo===FULL-1?'อีก 1 ใบ!':`อีก ${FULL-p.combo} ใบ`}</b></button>`;
const help=()=>dialog(rules(),'combo');
const rules=()=>{const p=S&&S.P[viewer()??S.turn],t=p&&crown(p);return`<h2>🔥 คอมโบ</h2><div class="cbx">${pips(p?p.combo:2)}</div><p class="big">การ์ดโดนคู่แข่ง = เติม 1 ช่อง<br>ครบ <b>${FULL}</b> = ได้<b>แลนด์มาร์ก</b> 1 แห่ง</p><ul><li>ตึกแพงสุดของเราจะกลายเป็นแลนด์มาร์กทันที</li><li>เกจเก็บข้ามเทิร์นได้ ไม่ต้องรีบลงหมดมือ</li><li>ยิ่งเกจเยอะ การ์ดยิ่งแรง ${CB.mult.map(m=>'×'+m).join(' → ')}</li><li>คนโดนใช้โล่หรือสะท้อนกลับ <b>เกจหายหมด</b></li><li>ซื้อต่อตึกคู่แข่งก็เติม 1 ช่อง กับดักไม่เติม</li><li>ยังไม่มีตึกให้เปลี่ยน รับเงิน ${f(CB.cash)} จากคนที่โดนแทน</li></ul>${t!=null?`<p class="now">ตอนนี้ถ้าเต็ม: <b>${T[t].n}</b> จะเป็นแลนด์มาร์ก</p>`:''}`};
return{add,dmg,broke,off,sync,bar,help,rules}})();
