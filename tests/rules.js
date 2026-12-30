/* ตรวจกติกา V2 ทีละข้อ แบ่งตาม phase ของ GDD: node tests/rules.js */
const load=require('./load');
load(`
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('  ผิด:',m)}},eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+' ได้ '+JSON.stringify(a)+' ควรเป็น '+JSON.stringify(b));
const game=(chs=['zig','aegis'],o={})=>{setSeed(o.seed||1);newGame(chs.map((ch,i)=>({id:'x'+i,name:ch,ch})),o.mins??20,o.cash??100000);S.turn=S.first=0;S.P.forEach(p=>p.tc=0);cur().tc=1;return S.P};
const own=(t,o,l=0)=>S.own[t]={o,l},at=(i,pos)=>{S.P[i].pos=pos},force=(...d)=>{const q=[...d.map(x=>(x-1)/6+.01)];const old=RNG;RNG=()=>q.length?q.shift():.99;const r=()=>{RNG=old};return r};
const roll=(a,b)=>{const r=force(a,b);const x=act('roll');r();return x},end=()=>{let k=0;while(S.phase!=='end'&&S.phase!=='over'&&k++<9)act('timeout');act('next')},give1=(p,k)=>{for(const l of[S.deck,S.trash,...S.P.map(x=>x.hand)]){const i=l.indexOf(card(k));if(i>=0)l.splice(i,1)}p.hand.push(card(k));return card(k)},stack=(...k)=>{for(const x of k){const i=S.deck.indexOf(card(x));S.deck.splice(i,1)}S.deck.push(...k.reverse().map(card))};
const sect=s=>console.log(s);

sect('Phase 1: กระดาน เงิน เทิร์น');
{eq(T.length,32,'32 ช่อง');eq(T.filter(x=>x.k==='prop').length,21,'ที่ดิน 21');eq([0,8,16,24].map(i=>T[i].k),['start','lost','stage','wheel'],'มุม');
 for(const t in LAND){ok(T[t].u*2===T[t].p,'อัปเกรด = ครึ่งราคา ช่อง '+t);ok(T[t].r.every((x,i)=>!i||x>T[t].r[i-1]),'ค่าเช่าเพิ่มตามเลเวล ช่อง '+t)}
 /* หยุดทุก ID 0–31 จากทุกแต้ม */
 for(let i=0;i<32;i++){const[p]=game();at(0,(i-3+32)%32);const c=p.cash;roll(1,2);eq(i===8?8:p.pos,i,'หยุดช่อง '+i);ok(['buy','card','station','wheel','end'].includes(S.phase),'ช่อง '+i+' phase '+S.phase);eq(p.cash-c,(i<=2?20000:0)+(i===16?8000:0)-(i===13?10000:0),'เงินหลังหยุดช่อง '+i)}
 {const[p]=game();at(0,31);roll(1,2);eq(p.pos,2,'31 วนไป 2');eq(p.cash,120000,'ผ่าน START ครั้งเดียว');eq(S.mv.path,[0,1,2],'เดินทีละช่อง')}
 {const[p,q]=game();at(0,2);roll(1,2);eq(S.phase,'buy','ช่องว่างซื้อได้');act('yes');eq([p.cash,S.own[5]],[88800,{o:0,l:0}],'ซื้อเป็น LV1');ok(act('yes')===false,'กดซื้อซ้ำไม่ได้');act('next');eq(S.turn,1,'ตาถัดไป');
  at(1,2);roll(1,2);eq([p.cash,q.cash],[91840,96960],'ค่าเช่า 3200 หัก 5% ของ AEGIS ได้ 3040');}
 {const[p,q]=game(['zig','lux']);own(5,1);own(6,1);at(0,2);roll(1,2);eq(p.cash,96800,'ยังไม่ครบย่าน');game(['zig','lux']);[5,6,7].forEach(t=>own(t,1));at(0,2);roll(1,2);eq(S.P[0].cash,95200,'ครบย่าน ×1.5');eq(S.P[1].cash,104800,'เจ้าของรับ')}
 {const[p]=game();own(5,0);at(0,2);roll(1,2);eq(S.phase,'own','ช่องตัวเอง');act('up');eq([S.own[5].l,p.cash],[1,100000-5040],'อัปเกรด ZIG ลด 10%');own(5,0,3);at(0,2);S.phase='roll';roll(1,2);ok(act('up')===false,'LV4 อัปต่อไม่ได้')}
 {const[p]=game();at(0,20);roll(2,2);ok(S.again,'แต้มคู่ได้ทอยอีก');S.phase='end';act('next');eq([S.turn,S.phase],[0,'roll'],'ทอยอีกครั้ง');S.dbl=2;at(0,1);roll(3,3);eq([p.pos,p.lost],[8,1],'คู่ 3 ครั้งหลุดมิติ')}
 {const[p]=game();at(0,5);roll(1,2);act('next');end();eq(S.phase,'lost','ติดหลุดมิติ');const c=p.cash,k=S.pot;act('bail');eq([c-p.cash,S.pot-k,S.phase],[8000,8000,'roll'],'จ่าย 8000 แล้วทอย');p.lost=1;S.phase='lost';act('stay');eq(S.phase,'end','เสีย 1 เทิร์น')}
 /* ล้มละลาย */
 {const[p,q]=game(['zig','lux']);own(31,1,3);own(1,0,1);p.cash=5000;at(0,28);const need=87200;roll(1,2);eq([S.phase,p.out,p.cash,S.own[1]],['over',true,0,undefined],'ล้มละลายและจบเกม');eq(q.cash,100000+5000+6000,'เจ้าหนี้ได้เท่าที่ขายได้');eq(S.win,[1],'ผู้ชนะ')}
 {const[p]=game(['zig','lux']);own(5,1,1);own(31,0,2);own(1,0);p.cash=1000;at(0,2);roll(1,2);eq(S.phase,'debt','เงินไม่พอต้องขาย');eq(S.debt.amt,8800,'ยอดหนี้');eq(net(0),1000+67200+8000-8800,'ทรัพย์สินหักหนี้');act('auto');eq([S.phase,p.cash,!!S.own[1],!!S.own[31]],['end',1000+4000+33600-8800,false,false],'ขายครึ่งราคาจนพอจ่าย')}
 {const[p]=game(['zig','lux']);own(31,0,2);p.cash=0;eq(sellv(31),33600,'ขายคืนครึ่งของราคาป้ายรวมอัปเกรด')}}

sect('Phase 2: พลังพื้นที่');
{const land=(t,chs,pre)=>{const P=game(chs);own(t,0);pre?.(P);at(0,(t-3+32)%32);S.own[0]=undefined;delete S.own[0];const c0=P[0].cash;roll(1,2);const c=P[0].cash,e=P[0].en;const r=act('abil');return{p:P[0],q:P[1],r,cash:P[0].cash-c,en:P[0].en-e}};
 eq(land(1).cash,2000,'สวนเมือง');eq(land(2).cash,2500,'ร้านโดนัท');eq(land(4).cash,1000,'ตลาด 1 แห่ง');eq(land(4,undefined,()=>{own(1,0);own(2,0)}).cash,3000,'ตลาด สูงสุด 3000');
 for(const[t,v]of[[5,.1],[6,.15],[7,.2]]){const x=land(t,['lux','vex']);eq(x.p.buff.up?.v,v,'ลดอัปเกรด '+t);eq(upCost(x.p,t),Math.round(T[t].u*(1-v)),'ราคาอัปเกรดหลังลด '+t)}
 {const x=land(5,['zig','vex']);eq(upCost(x.p,5),5040,'ZIG 10% ไม่ซ้อนกับ 10%');give(x.p,'up',.2);give(x.p,'up',.1);eq(bv(x.p,'up'),.2,'บัฟชนิดเดียวกันใช้ค่าสูงกว่า')}
 for(const[t,v]of[[9,.1],[10,.15],[12,.2]]){land(t);eq(rentOf(t),Math.round(T[t].r[0]*(1+v)),'เพิ่มค่าเช่า '+t);act('next');at(1,(t-3+32)%32);roll(1,2);ok(!S.own[t].boost,'โบนัสค่าเช่าใช้ครั้งเดียว '+t)}
 for(const[t,v]of[[14,.1],[15,.15],[17,.2]]){const x=land(t);own(1,1);eq(rentOf(1,x.p),Math.round(2400*(1-v)),'ลดค่าเช่าที่จ่าย '+t)}
 land(19);eq(S.cards.length,1,'จั่ว 1');land(20);eq(S.cards.length,1,'จั่ว 1');{land(21);eq(S.cards.length,2,'จั่ว 2');const d=S.deck.length,[a,b]=S.cards;act('card',a);ok(S.deck.includes(b)&&!S.cards,'อีกใบคืนกอง')}
 {const x=land(23);eq(stepsOf(x.p),Math.min(12,S.dice[0]+S.dice[1]+1),'+1 แต้ม')}
 {const x=land(25);S.phase='roll';S.P[0].pos=0;S.own={};roll(2,3);eq(S.phase,'rolled','เลือก ±1');ok(act('shift',2)===false,'±2 ไม่ได้');act('shift',-1);eq(x.p.pos,4,'−1');ok(!x.p.buff.step,'ใช้แล้วหมด')}
 {const x=land(26);S.phase='roll';S.P[0].pos=1;S.own={};roll(1,2);act('shift',2);eq(x.p.pos,6,'+2')}
 eq([land(28).en,land(29).en,land(31).en],[10,15,20],'ชาร์จพลัง');
 {const x=land(1);ok(act('abil')===false,'กดซ้ำไม่ได้');S.phase='roll';S.P[0].pos=30;S.own[1]&&roll(1,2);S.P[0].pos=30;S.phase='roll';roll(1,2);ok(act('abil')===false&&S.phase==='own','หนึ่งครั้งต่อรอบ');act('up');eq(S.own[1].l,1,'แต่ยังอัปเกรดได้')}
 {const x=land(5);for(let i=0;i<3;i++){S.phase='end';S.again=false;act('next');S.phase='end';S.again=false;act('next')}eq(bv(x.p,'up'),.1,'ยังอยู่เทิร์นที่ 3');S.phase='end';act('next');S.phase='end';act('next');eq(bv(x.p,'up'),0,'หมดอายุหลัง 3 เทิร์น')}}

sect('Phase 2: ฮีโร่');
{ {const[p]=game();p.en=39;own(5,0);ok(act('skill',1)===false,'พลังไม่พอ');p.en=100;act('skill',1);eq(S.phase,'ask','เลือกเป้า');eq(p.en,100,'ยังไม่หักจนยืนยัน');ok(act('pick',9)===false,'เป้าผิด');act('back');eq(S.phase,'roll','ยกเลิกได้');act('skill',1);act('pick',5);eq([p.en,p.cash,S.own[5].l,S.phase],[60,94960,1,'roll'],'โดรนจ่ายราคา');p.en=100;ok(act('skill',2)===false,'สกิลรวม 1 ครั้งต่อเทิร์น');p.used=0;const c=p.cash;act('skill',2);act('pick',5);eq([p.en,p.cash,S.own[5].l,p.vold],[0,c,2,1],'Ziger Vold ฟรี')}
 {const[p]=game(['aegis','lux']);own(5,1,2);p.en=40;at(0,2);roll(1,2);eq(S.phase,'rent','ป้องกันก่อนจ่ายได้');act('guard','a');eq(p.cash,91000,'ลด 50% (ไม่ซ้อน 5%)');eq(p.en,10,'หัก 40 แล้วได้ 10 จากการจ่าย')}
 {const[p]=game(['aegis','lux']);own(5,1,2);own(7,1,2);p.en=100;act('skill',2);at(0,2);roll(1,2);eq([p.cash,S.phase],[100000,'end'],'กันเต็มจำนวน');ok(!p.buff.guard,'ใช้แล้วหมด')}
 {const[p]=game(['aegis','lux']);p.en=100;act('skill',2);for(let i=0;i<2;i++){S.phase='end';act('next');S.phase='end';act('next')}ok(alive(p.buff.guard,p),'เทิร์นที่ 3 ยังอยู่');S.phase='end';act('next');S.phase='end';act('next');ok(!p.buff.guard,'หมดหลัง 3 เทิร์น')}
 {const[p,q]=game(['vex','lux']);own(5,1,1);p.en=30;at(0,2);roll(1,2);eq([S.phase,p.cash],['take',91200],'เสนอซื้อกิจการหลังจ่ายเช่า');const c=Math.round(16800*1.5*.95);act('yes');eq([p.cash,q.cash,S.own[5],p.en],[91200-c,108800+c,{o:0,l:1},0],'ซื้อกิจการ ระดับคงเดิม');own(6,1);p.used=0;p.en=100;ok(!skillOk(p,2,'roll'),'จำกัด 1 ครั้งต่อเกม')}
 {const[p]=game(['vex','lux']);own(5,1,3);p.en=100;ok(!skillOk(p,2),'ซื้อ LV4 ไม่ได้');own(9,1);act('skill',2);eq(S.ask.tiles,[9],'เป้าหมายเฉพาะที่ซื้อได้');act('pick',9);eq([S.own[9].o,p.cash],[0,100000-Math.round(14400*1.5*.95)],'ซื้อจากระยะไกล')}
 {const[p]=game(['nova','lux']);p.en=40;{const r=force(1,2,6);act('roll');r()}eq(S.phase,'rolled','ปรับ ±1 หลังทอย');act('shift',1);eq([p.pos,p.en],[4,0],'+1 แต้ม');game(['nova','lux']);S.P[0].en=100;act('skill',2);act('pick',11);eq([S.P[0].pos,S.dice[0]+S.dice[1],S.again],[11,11,false],'เลือกผลรวม');for(let v=2;v<13;v++){game(['nova','lux']);S.P[0].en=100;act('skill',2);act('pick',v);ok(S.P[0].pos===(v===8?8:v)&&S.dice.every(x=>x>0&&x<7),'ผลรวม '+v)}
  let c=0;for(let s=1;s<=2000;s++){game(['nova','lux'],{seed:s});act('roll');if(S.proc)c++}ok(c>240&&c<360,'โอกาสทอยใหม่ ~15% ได้ '+c/20+'%')
  game(['nova','lux']);{const q=[0,.2,0];const o=RNG;RNG=()=>q.length?q.shift():.5;act('roll');RNG=o}ok(S.proc,'ได้สิทธิ์');act('reroll');ok(!S.proc,'ทอยใหม่ได้ครั้งเดียว')}
 {const[p]=game(['lux','zig']);at(0,31);S.own={};roll(1,2);eq(p.cash,121000,'LUX รับ 21000');game(['lux','zig']);S.P[0].en=40;act('skill',1);eq([S.P[0].cash,S.P[0].en,S.phase],[105000,0,'roll'],'รับ 5000');const q=game(['lux','zig']);q[0].en=100;own(5,0);act('skill',2);S.phase='end';act('next');at(1,2);roll(1,2);eq(q[0].cash,104800,'ค่าเช่าที่รับ +50%');ok(!q[0].buff.recv,'ใช้ครั้งเดียว')}
 {const[p,q]=game(['hex','lux']);p.en=40;q.en=100;act('skill',1);act('pick',1);S.phase='end';act('next');ok(!skillOk(q,1)&&skillOk(q,2),'ปิดเฉพาะสกิล ไม่ปิดไม้ตาย');S.phase='end';act('next');ok(!q.mute,'หาย 1 เทิร์น');p.used=0;p.en=100;at(0,30);at(1,4);const c=p.cash;act('skill',2);act('pick',1);eq([p.pos,q.pos,p.cash,S.phase],[4,30,c,'roll'],'สลับที่ ไม่รับ START ไม่ทำงานช่อง')}
 {const[p]=game();S.phase='end';act('next');eq(p.en,10,'จบเทิร์น +10');p.en=95;S.phase='end';act('next');S.phase='end';act('next');eq(p.en,100,'ไม่เกิน 100')}}

sect('Phase 2: การ์ดและช่องพิเศษ');
{const pull=(k,chs=['zig','lux'],pre)=>{const P=game(chs);stack(k);pre?.(P);roll(1,2);eq(S.cards,[card(k)],'จั่ว '+k);act('card',card(k));return P};
 eq(new Set(CARDS.map(c=>c.k)).size,12,'12 แบบ');eq(pull('fund')[0].cash,112000,'เงินสนับสนุน');{const[p]=pull('invest');eq(buyCost(p,5),7840,'ลด 30%');for(let i=0;i<10;i++){S.phase='end';act('next')}eq(buyCost(p,5),7840,'อยู่จนกว่าจะซื้อ')}
 pull('team');eq(S.phase,'end','ไม่มีตึกก็ผ่าน');pull('team',undefined,()=>own(5,0));act('pick',5);eq([S.own[5].l,S.P[0].cash,S.phase],[1,100000,'end'],'อัปฟรี');
 eq(pull('villain',undefined,()=>{own(5,0);own(6,0)})[0].cash,94000,'ค่าซ่อม 2 หลัง');eq(pull('villain',['hex','lux'],()=>{own(5,0);own(6,0)})[0].cash,94600,'HEX ลด 10%');eq(pull('blast',undefined,P=>P[0].en=30)[0].en,10,'เสียพลัง 20');eq(pull('blast',undefined,P=>P[0].en=5)[0].en,0,'พลังไม่ติดลบ');{const[p]=pull('vortex');eq([p.pos,p.lost],[8,1],'ไปช่อง 8')}
 {const[p]=game();give1(p,'hack');give1(p,'warp');stack('shield');roll(1,2);act('card',card('shield'));eq([S.phase,p.hand.length],['discard',3],'เกินมือ');act('drop',card('hack'));eq([p.hand.length,S.phase],[2,'end'],'ทิ้งเหลือ 2')}
 {const[p,q]=game();p.pos=30;const id=give1(p,'portal');act('use',id);eq(S.ask.nums.length,10,'±5');act('pick',3);eq([p.pos,p.cash,S.phase],[1,100000,'buy'],'ประตูมิติไม่รับ START ทำงานช่องปลายทาง');ok(!p.hand.length&&S.trash.includes(id),'ใช้แล้วลงกองทิ้ง')}
 {const[p]=game();const id=give1(p,'reroll'),h=give1(p,'hack');roll(1,2);eq(S.phase,'rolled','เลือกทอยใหม่');ok(act('use',h)===false,'ใช้ผิดช่วงไม่ได้');act('reroll');ok(p.played&&!p.hand.includes(id),'ทอยใหม่')}
 {const[p]=game(['zig','lux']);own(5,1,3);give1(p,'shield');at(0,2);roll(1,2);eq(S.phase,'rent','ถามก่อนจ่าย');act('guard','shield');eq([p.cash,p.en],[100000,0],'กันค่าเช่า')}
 {const[p]=game(['zig','lux']);own(5,1,3);give1(p,'shield');p.played=1;at(0,2);roll(1,2);eq(p.cash,70800,'ใช้การ์ดครบ 1 ใบแล้ว ใช้ reaction ไม่ได้')}
 {const[p,q]=game(['zig','lux']);own(5,1);act('use',give1(p,'blackout'));act('pick',5);eq(rentOf(5,p),0,'ไฟดับ');at(0,2);roll(1,2);eq([p.cash,p.en],[100000,0],'ไม่เสียค่าเช่า');act('next');ok(isOff(5),'ยังดับ');S.phase='end';act('next');ok(!isOff(5),'ครบ 1 รอบ')}
 {const[p,q]=game();q.en=15;act('use',give1(p,'hack'));act('pick',1);eq([q.en,S.phase],[0,'roll'],'แฮกพลัง');ok(act('use',give1(p,'warp'))===false,'การ์ด 1 ใบต่อเทิร์น')}
 {const[p]=game();let k=0;for(let i=0;i<200;i++){S.phase='roll';p.pos=0;p.lost=0;p.hand=[];S.trash.length||0;roll(1,2);if(S.phase==='card'){k++;takeCard(p,S.cards[0]);if(S.phase==='ask')act('pick',S.ask.tiles[0]);}for(const x of p.hand.splice(0))S.trash.push(x);eq([...S.deck,...S.trash].length,12,'การ์ดครบ 12')}ok(k===200,'สับกองทิ้งใหม่ได้เรื่อย ๆ')}
 {const[p]=game();at(0,10);roll(1,2);eq(S.phase,'end','13 ไม่มีตึก จ่าย 10000 เลย');eq([p.cash,S.pot],[90000,18000],'เข้ากองกลาง');game();own(5,0);at(0,10);roll(1,2);eq(S.phase,'station','เลือกได้');act('plus');act('back');eq(S.phase,'station','ย้อนได้');act('plus');act('pick',5);eq([S.P[0].cash,S.own[5].l,S.pot],[85000,1,8000],'15000 อัปเกรด')}
 {const[p]=game();at(0,27);roll(1,2);act('plus');eq([p.cash,p.en],[85000,40],'ชาร์จ 40')}
 {const[p]=game();S.pot=33000;at(0,13);roll(1,2);eq([p.cash,S.pot],[133000,8000],'กองกลาง')}
 {const[p]=game();at(0,21);roll(1,2);eq(S.phase,'wheel','ฐานบิน');ok(act('tile',24)===false,'ห้ามบินที่เดิม');act('tile',0);eq([p.cash,p.pos],[100000,0],'บินไป START ไม่ได้เงิน');S.phase='roll';at(0,21);roll(1,2);eq(S.phase,'end','บินซ้ำในเทิร์นเดียวไม่ได้')}}

sect('Phase 3: เวลา เหตุการณ์ จบเกม');
{ const go=()=>{S.phase='end';act('next')};
 {game(['zig','lux','vex']);advance(2.9*MIN);go();ok(!S.ev,'ยังไม่ถึง 3 นาที');advance(.1*MIN);ok(!S.ev,'ไม่เริ่มกลางเทิร์น');go();ok(S.ev,'เริ่มตอนขึ้นเทิร์นใหม่');eq(S.ev.q,[2,0,1],'ทุกคนคนละเทิร์น เริ่มจากคนที่ถึงตา');
  advance(2.5*MIN);ok(S.ev&&S.ev.q.length===3,'ลากเวลาไม่ทำให้จบ');S.again=true;go();eq(S.ev.q,[2,0,1],'แต้มคู่ยังนับเป็นเทิร์นเดิม');go();eq(S.ev.q,[0,1],'เหลือ 2 คน');S.P[0].out=true;go();ok(!S.ev||S.evn===1,'ข้ามคนล้มละลาย');}
 {game();advance(3*MIN);go();const k=S.evn;go();ok(S.ev,'คนแรกเล่นแล้ว ยังไม่จบ');go();ok(!S.ev&&S.evn===k,'ครบทุกคนแล้วจบ');}
 {game();let c=0;for(let i=0;i<400&&S.phase!=='over';i++){advance(10000);const e=S.evn;go();if(S.evn>e)c++}eq(c,6,'เกิด 6 ครั้ง ที่ 3–18')}
 {game();advance(7*MIN);go();eq(S.evn,2,'ข้ามเวลาไปไกลไม่ค้างเหตุการณ์เก่า')}
 const E1=(k,g)=>S.ev={k,g:g||null,q:[0,1,0,1]};
 {const[p]=game(['lux','vex']);own(5,1);E1('villain','B');eq(rentOf(5,p),0,'วายร้ายหยุดเก็บเช่า');E1('villain','A');eq(rentOf(5,p),3200,'ย่านอื่นปกติ');E1('boom');eq(rentOf(5,p),3680,'บูม +15%');S.t=15*MIN;eq(rentOf(5,p),4232,'บูมกับโค้งสุดท้าย');S.ev=null;eq(rentOf(5,p),3680,'โค้งสุดท้าย +15%');S.t=0;E1('crash');eq(buyCost(p,1),6400,'ตลาดร่วง');give(p,'buy',.3,null);eq(buyCost(p,1),5600,'ใช้ส่วนลดสูงสุด');E1('festival');eq(upCost(p,5),4480,'เทศกาลก่อสร้าง');E1('storm');S.dice=[2,3];eq(stepsOf(p),6,'พายุ +1');S.dice=[6,6];eq(stepsOf(p),12,'ไม่เกิน 12');E1('overflow');S.phase='end';act('next');eq(p.en,15,'พลังล้น')}
 {const[p,q]=game();S.t=5*MIN;q.cash=90000;S.phase='end';act('next');eq(p.en,10,'ผู้นำไม่ได้โบนัส');S.phase='end';act('next');eq(q.en,15,'ผู้ตามท้าย +5');p.cash=q.cash;p.en=0;S.phase='end';act('next');eq(p.en,10,'เสมอไม่ได้โบนัส')}
 {const[p,q]=game();advance(20*MIN);ok(S.phase!=='over','จบเทิร์นก่อน');roll(1,2);act('card',S.cards[0]);while(S.phase!=='end'&&S.phase!=='over')act('timeout');act('next');eq(S.phase,'over','ไม่เริ่มเทิร์นใหม่')}
 {game();advance(20*MIN);S.again=true;S.phase='end';act('next');eq(S.phase,'over','หมดเวลาไม่ให้ทอยซ้ำ')}
 {const[p,q]=game();own(1,0);p.cash=92000;q.cash=100000;over();eq(S.win,[1],'เสมอทรัพย์สิน ใช้เงินสด');game();over();eq(S.win,[0,1],'เสมอหมด ชนะร่วม')}
 {game(['zig','lux'],{mins:0});advance(60*MIN);ok(!isUp()&&!isRush(),'ไม่จำกัดเวลา')}
 /* หมดเวลาตัดสินใจทุกช่วงต้องไปต่อได้ และ S แปลง JSON ได้ */
 for(let s=1;s<=60;s++){game(['zig','aegis','vex','nova','lux','hex'].slice(s%3,s%3+2+s%3),{seed:s});let k=0;while(S.phase!=='over'&&k++<4000){advance(4000);S=JSON.parse(JSON.stringify(S));if(act(s%2||R(3)?'timeout':'x')===false&&botMove()===false)throw Error('ค้างที่ '+S.phase);if(S.P.some(p=>p.cash<0||p.en<0||p.en>100||p.hand.length>3))throw Error('ค่าผิด')}ok(S.phase==='over','timeout seed '+s)}}
{setSeed(5);const run=()=>{game(['zig','hex','lux'],{seed:77});while(S.phase!=='over'){advance(5000);botMove()}return JSON.stringify([S.P,S.own,S.log])};eq(run()===run(),true,'seed เดียวกันได้ผลเดิม')}
console.log(n+' ข้อ ผิด '+bad);if(bad)process.exit(1);
`,{process});
