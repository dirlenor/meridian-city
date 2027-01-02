/* ---------- บทแสดงของการ์ด ---------- (ACTS) ตัวละครลงมือกับเป้าหมายจริงบนกระดาน
   SYM = สัญลักษณ์ของการ์ดแต่ละใบ [ไอคอน, คำกริยาสั้น, ตัวเลขถ้าไม่มีช่วงสุ่ม] ใช้ทั้งหน้าการ์ด มือ ฉากเปิดการ์ด และเหนือหัวตัวละคร
   PLAY[ชนิด fx หรือรหัสการ์ด] = async(x, h) เล่นก่อนผลเกิด  AFTER = เล่นหลังผลเกิด  story.js เรียกให้ ทุกท่าใช้ nap() เดียวกัน แตะข้ามได้
   อ่านค่าจาก fx อย่างเดียว ไม่แตะกติกา จบฉาก story.js เรียก V.rest() คืนทุกคนกลับที่ */
const SYM={reverse:['⏪','ดันถอยหลัง'],swap:['🔄','สลับที่','สุ่มคน'],legs:['🦵','ทอยได้น้อยลง'],hole:['🌀','ดูดไปที่อื่น'],thief:['💰','ขโมยเงิน'],crash:['☄️','ลดขั้นตึก'],shut:['⛔','ปิดตึก'],drain:['⚡','ดูดพลัง'],
 bomb:['💣','เหยียบแล้วเสียเงิน'],ice:['🧊','เหยียบแล้วลื่น'],portal:['🚪','เหยียบแล้ววาร์ป','สุ่มช่อง'],net:['🕸️','เหยียบแล้วห้ามใช้ฮีโร่'],shield:['🛡️','กันการ์ด','กัน 1 ครั้ง'],reflect:['🪞','สะท้อนใส่คนใช้','คืนเท่าเดิม'],vip:['🎫','ลดค่าเช่า'],recover:['💚','ล้างผลร้าย','ล้างหมด'],
 time:['⏳','เล่นต่อทันที'],destiny:['🎲','เลือกแต้มเอง','เลือก 1 ใน 3'],empire:['🚩','ซื้อตึกใครก็ได้'],hope:['🎁','คนท้ายรับเงิน'],
 zig:['🔨','ทุบตึกเขา เพิ่มตึกเรา','1 ขั้น'],aegis:['🧾','เก็บค่าเช่าทันที','ตึกแพงสุด'],vex:['🚩','ซื้อตึกราคาถูก',Math.round(HERO.vex.v*100)+'%'],nova:['🛸','พาไปทิ้ง','ช่องไหนก็ได้'],lux:['👑','เก็บภาษีทุกคน'],hex:['⚔️','ทอยดวลชิงตึก','ชนะได้ฟรี']};
/* ตัวเลขใหญ่บนการ์ด s = แบบย่อสำหรับใบเล็ก */
const statOf=(c,s)=>{const r=c.randomRange;if(!r)return SYM[c.id]?.[2]||'';if(s&&c.unit==='฿')return`${r.min/1e3}–${r.max/1e3}K`;const t=c.unit==='฿'?`${r.min.toLocaleString()}–${r.max.toLocaleString()}`:rng(r,c.unit),pre={legs:'−',crash:'−',vip:'−',time:'+'}[c.id]||'';return pre+t+(c.unit&&c.unit!=='฿'&&c.unit!=='%'&&!s?' '+c.unit:'')};
const ACTS=(()=>{
const bub=(i,m,ms=1500)=>V.bub({i},m,ms);
/* h = {a คนทำ, nap, c สีฉาก}  cast = ลอยขึ้นกลางอากาศ วงเวทสีประจำตัวใต้เท้า ดูดพลังเข้าตัว แล้วปล่อยพลังพุ่งไปลงที่เป้า q (คนหรือตึก) ลอยค้างจนจบฉาก (V.rest() พาลงพื้น) */
const hue=i=>CH[S.P[i].ch].c;
const cast=async(h,q,o={})=>{const i=o.by??h.a,c=hue(i),w=o.fast||h.n>1?400:760;/* รัวคอมโบ: HIT ที่ 2 ขึ้นไปร่ายเร็ว */V.focus([{i}]);V.face(i,q);V.mo(i,'float',520,1);V.item('circle',{a:{i},hold:1,floor:1,ms:2600,c});V.burst('charge',{i},c,900);V.item('circle',{a:q,hold:1,floor:1,ms:1900,wait:420,c});SFX.play('cast');await h.nap(w);V.act(i,'cheer',1);V.focus([q]);if(o.quiet)return;SFX.play('shoot');for(let k=0;k<7;k++)V.item(k<2?'shotw':'shot',{a:{i},b:q,ms:460,wait:k*42,h:.25,c,size:1.35-k*.13});await h.nap(460)};
const fly=async(h,k,a,b,ms=520,o={})=>{V.item(k,{a,b,ms,...o});await h.nap(ms)};
const many=async(h,k,a,b,n,gap=90,ms=620,o={})=>{for(let i=0;i<n;i++){V.item(k,{a,b,ms,side:(i%3-1)*.35,...o});if(i<n-1)await h.nap(gap)}await h.nap(ms*.55)};
const PLAY={
 /* ย้ายคน */
 reverse:async(x,h)=>{bub(x.o,'😨');await cast(h,{i:x.o});V.item('arrow',{a:{i:x.o},hold:1,ms:1500});V.mo(x.o,'dizzy',620);await h.nap(300)},
 hole:async(x,h)=>{bub(x.o,'😱');await cast(h,{i:x.o});V.burst('hole',{i:x.o},h.c,1700);SFX.play('suck');await h.nap(260);V.mo(x.o,'sink',620,1);await h.nap(620)},
 swap:async(x,h)=>{await cast(h,{i:x.o});for(const i of[x.p,x.o]){V.burst('portal',{i},h.c,1300);bub(i,'🔄',1100)}SFX.play('suck');await h.nap(300);for(const i of[x.p,x.o])V.mo(i,i===x.p?'suck':'sink',480,1);await h.nap(480)},
 legs:async(x,h)=>{await cast(h,{i:x.o});V.item('bolt',{a:{i:x.o},hold:1,drop:1,ms:700});await h.nap(200);V.mo(x.o,'shake',1500);bub(x.o,'🥶')},
 sent:async(x,h)=>{bub(x.o,'😱');await cast(h,{i:x.o});V.item('ufo',{a:{i:x.o},hold:1,ms:1500,y:1.25});SFX.play('suck');await h.nap(420);V.mo(x.o,'lift',560,1);await h.nap(560)},
 /* โจมตี */
 thief:async(x,h)=>{bub(x.o,'😱');await cast(h,{i:x.o});V.mo(x.o,'dizzy',620);SFX.play('suck');V.item('bag',{a:{i:x.o},b:{i:h.a},ms:620,h:.8});await h.nap(590)},
 crash:async(x,h)=>{await cast(h,{t:x.t});V.item('meteor',{a:{t:x.t},hold:1,drop:1,far:6,ms:620});SFX.play('fall');await h.nap(430);bub(x.o,'😭')},
 off:async(x,h)=>{await cast(h,{t:x.t});V.item('sign',{a:{t:x.t},hold:1,drop:1,far:2.6,ms:1900});SFX.play('fall');await h.nap(380);bub(x.o,'😡')},
 drain:async(x,h)=>{await cast(h,{i:x.o});bub(x.o,'😵');V.mo(x.o,'shake',1300);SFX.play('suck');await many(h,'cell',{i:x.o},{i:h.a},5,110,640)},
 smash:async(x,h)=>{await cast(h,{t:x.t});bub(x.o,'😭');V.item('hammer',{a:{t:x.t},hold:1,swing:1,ms:620,size:1.5});await h.nap(430)},
 billed:async(x,h)=>{await cast(h,{i:x.o},{quiet:1});SFX.play('shoot');await fly(h,'bill',{i:h.a},{i:x.o},560,{h:1.3,spin:9});V.mo(x.o,'fall',900);bub(x.o,'🧾😱')},
 tax:async(x,h)=>{V.item('crown',{a:{i:h.a},hold:1,ms:2300});await cast(h,{i:x.o});bub(x.o,'😭');await many(h,'coin',{i:x.o},{i:h.a},5,70,480)},
 take:async(x,h)=>{await cast(h,{t:x.t});V.item('flag',{a:{t:x.t},hold:1,drop:1,far:1.8,ms:1900,c:CH[S.P[h.a].ch].c});SFX.play('fall');await h.nap(360);bub(x.o,'😡')},
 /* กับดัก x.p = คนเหยียบ */
 bomb:async(x,h)=>{bub(x.p,'😨',900);V.mo(x.p,'shake',420);SFX.play('fuse');await h.nap(480);V.mo(x.p,'launch',1150)},
 ice:async(x,h)=>{V.mo(x.p,'slip',1000);bub(x.p,'🥶');await h.nap(200)},
 portal:async(x,h)=>{V.burst('portal',{i:x.p},h.c,1300);bub(x.p,'😱');SFX.play('suck');await h.nap(260);V.mo(x.p,'sink',520,1);await h.nap(520)},
 net:async(x,h)=>{bub(x.p,'😵');await h.nap(260);V.mo(x.p,'shake',1300)},
 /* ตอบโต้ */
 block:async(x,h)=>{V.burst('shield',{i:x.p},h.c,1700);if(x.trap)return h.nap(300);await fly(h,'orb',{i:x.o},{i:x.p},420,{h:.9});V.item('orb',{a:{i:x.p},b:{i:x.p},ms:520,h:2.6,side:1.4});bub(x.p,'😎')},
 reflect:async(x,h)=>{V.burst('shield',{i:x.p},h.c,1700);await fly(h,'orb',{i:x.o},{i:x.p},420,{h:.9});SFX.play('armor');bub(x.p,'😎');await cast(h,{i:x.o},{by:x.p});V.mo(x.o,'fall',900);bub(x.o,'😵')},
 /* ใช้กับตัวเอง */
 recover:async(x,h)=>{V.mo(h.a,'joy',900);bub(h.a,'💚')},time:async(x,h)=>{V.mo(h.a,'joy',900);bub(h.a,'⏳')},hope:async(x,h)=>{for(let i=0;i<5;i++)V.item('coin',{a:{i:h.a},hold:1,drop:1,far:3,ms:620,side:(i-2)*.28,wait:i*80});V.mo(h.a,'joy',900);await h.nap(480)},
 /* เงินและเหตุการณ์ */
 rent:async(x,h)=>{V.face(x.p,{i:x.o});bub(x.p,'💸');await many(h,'coin',{i:x.p},{i:x.o},4,50,420)},
 pass:async(x,h)=>{bub(x.o,'😱');await fly(h,'tnt',{i:x.f},{i:x.o},620,{h:1.5,spin:6})},
 blast:async(x,h)=>{V.mo(x.o,'launch',1150)},
 bounty:async(x,h)=>{await cast(h,{i:x.o});bub(x.o,'🎯');await many(h,'coin',{i:x.o},{i:h.a},4,80,520)},
 deed:async(x,h)=>{await fly(h,'bill',{i:x.f},{i:x.o},620,{h:1.5,spin:5})},
 /* รางวัลคอมโบ */
 combo:async(x,h)=>{if(x.t!=null){await cast(h,{t:x.t},{fast:1});V.item('flag',{a:{t:x.t},hold:1,drop:1,far:2.4,ms:2200,c:CH[S.P[h.a].ch].c});bub(x.o,'😭');await h.nap(420)}
  else if(x.up!=null){await cast(h,{t:x.dn},{fast:1});bub(x.o,'😡');SFX.play('hop');await fly(h,'cup',{t:x.dn},{t:x.up},900,{h:2.4,spin:7})}
  else if(x.v||x.pv){await cast(h,{i:x.o},{fast:1});V.mo(x.o,'launch',900);bub(x.o,'😵');V.item('bag',{a:{i:x.o},b:{i:h.a},ms:420,h:.9});await h.nap(400)}}};
/* หลังผลเกิด: ถือของกลับบ้าน โผล่จากหลุม */
const AFTER={
 thief:async(x,h)=>{V.item('bag',{a:{i:h.a},hold:1,ms:1300});await h.nap(700)},
 hole:async(x,h)=>rise(x.o,h),swap:async(x,h)=>{rise(x.p,h);rise(x.o,h)},sent:async(x,h)=>{V.mo(x.o,'drop',520);await h.nap(420);SFX.play('land');V.mo(x.o,'squash',420);bub(x.o,'😵')},portal:async(x,h)=>rise(x.p,h)};
const rise=(i,h)=>{V.burst('portal',{i},h.c,900);V.mo(i,'rise',520);V.bub({i},'😵',1200)};
const key=x=>x.k==='shove'||x.k==='spring'?x.n:x.k;
/* ผลนี้ใช้สัญลักษณ์อะไร (ของการ์ด หรือของเหตุการณ์) */
const KSYM={rent:'💸',take:'🚩',combo:'🔥',block:'🛡️',reflect:'🪞',pass:'💣',blast:'💥',bounty:'🎯',deed:'📜',breaker:'💔',pr:'✨'},CARDK={thief:'thief',crash:'crash',off:'shut',drain:'drain',swap:'swap',legs:'legs',recover:'recover',time:'time',hope:'hope',smash:'zig',billed:'aegis',sent:'nova',tax:'lux',duel:'hex',vip:'vip'};
const cardOf1=x=>['shove','spring','block','reflect'].includes(x.k)?x.n:CARDK[x.k]||null;
return{has:x=>!!PLAY[key(x)],play:(x,h)=>PLAY[key(x)]?.(x,h),after:(x,h)=>AFTER[key(x)]?.(x,h),card:cardOf1,sym:x=>KSYM[x.k]||SYM[cardOf1(x)]?.[0]||'➜'}})();
