/* ตรวจกติกา V2 ทีละข้อ แบ่งตาม phase ของ GDD: node tests/rules.js */
const load=require('./load');
load(`
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('  ผิด:',m)}},eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+' ได้ '+JSON.stringify(a)+' ควรเป็น '+JSON.stringify(b));
const game=(chs=['zig','aegis'],o={})=>{setSeed(o.seed||1);newGame(chs.map((ch,i)=>({id:'x'+i,name:ch,ch})),o.mins??20,o.cash??100000);S.turn=S.first=0;S.P.forEach(p=>{p.tc=0;S.trash.push(...p.hand);p.hand=[]});S.deck=shuffle([...S.deck,...S.trash.splice(0)]);cur().tc=1;return S.P};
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
  at(1,2);roll(1,2);eq([p.cash,q.cash],[92000,96800],'ค่าเช่า 3200');}
 {const[p,q]=game(['zig','lux']);own(5,1);own(6,1);at(0,2);roll(1,2);eq(p.cash,96800,'ยังไม่ครบย่าน');game(['zig','lux']);[5,6,7].forEach(t=>own(t,1));at(0,2);roll(1,2);eq(S.P[0].cash,95200,'ครบย่าน ×1.5');eq(S.P[1].cash,104800,'เจ้าของรับ')}
 {const[p]=game();own(5,0);at(0,2);roll(1,2);eq(S.phase,'own','ช่องตัวเอง');act('up');eq([S.own[5].l,p.cash],[1,94400],'อัปเกรดจ่ายครึ่งราคา');own(5,0,3);at(0,2);S.phase='roll';roll(1,2);ok(act('up')===false,'LV4 อัปต่อไม่ได้')}
 {const[p]=game();at(0,20);roll(2,2);ok(S.again,'แต้มคู่ได้ทอยอีก');S.phase='end';act('next');eq([S.turn,S.phase],[0,'roll'],'ทอยอีกครั้ง');S.dbl=2;at(0,1);roll(3,3);eq([p.pos,p.lost],[8,1],'คู่ 3 ครั้งหลุดมิติ')}
 {const[p]=game();at(0,5);roll(1,2);act('next');S.phase='end';S.again=false;act('next');eq(S.phase,'lost','ติดหลุดมิติ');const c=p.cash,k=S.pot;act('bail');eq([c-p.cash,S.pot-k,S.phase],[8000,8000,'roll'],'จ่าย 8000 แล้วทอย');p.lost=1;S.phase='lost';act('stay');eq(S.phase,'end','เสีย 1 เทิร์น')}
 /* ล้มละลาย */
 {const[p,q]=game(['zig','lux']);own(31,1,3);own(1,0,1);p.cash=5000;at(0,28);const need=87200;roll(1,2);eq([S.phase,p.out,p.cash,S.own[1]],['over',true,0,undefined],'ล้มละลายและจบเกม');eq(q.cash,100000+5000+6000,'เจ้าหนี้ได้เท่าที่ขายได้');eq(S.win,[1],'ผู้ชนะ')}
 {const[p]=game(['zig','lux']);own(5,1,1);own(31,0,2);own(1,0);p.cash=1000;at(0,2);roll(1,2);eq(S.phase,'debt','เงินไม่พอต้องขาย');eq(S.debt.amt,8800,'ยอดหนี้');eq(net(0),1000+67200+8000-8800,'ทรัพย์สินหักหนี้');act('auto');eq([S.phase,p.cash,!!S.own[1],!!S.own[31]],['take',1000+4000+33600-8800,false,false],'ขายครึ่งราคาจนพอจ่าย')}
 {const[p]=game(['zig','lux']);own(31,0,2);p.cash=0;eq(sellv(31),33600,'ขายคืนครึ่งของราคาป้ายรวมอัปเกรด')}}

sect('Phase 2: พลังพื้นที่');
{const land=(t,chs,pre)=>{const P=game(chs);own(t,0);pre?.(P);at(0,(t-3+32)%32);S.own[0]=undefined;delete S.own[0];const c0=P[0].cash;roll(1,2);const c=P[0].cash,e=P[0].en;const r=act('abil');return{p:P[0],q:P[1],r,cash:P[0].cash-c,en:P[0].en-e}};
 eq(land(1).cash,2000,'สวนเมือง');eq(land(2).cash,2500,'ร้านโดนัท');eq(land(4).cash,1000,'ตลาด 1 แห่ง');eq(land(4,undefined,()=>{own(1,0);own(2,0)}).cash,3000,'ตลาด สูงสุด 3000');
 for(const[t,v]of[[5,.1],[6,.15],[7,.2]]){const x=land(t,['lux','vex']);eq(x.p.buff.up?.v,v,'ลดอัปเกรด '+t);eq(upCost(x.p,t),Math.round(T[t].u*(1-v)),'ราคาอัปเกรดหลังลด '+t)}
 {const x=land(5,['zig','vex']);give(x.p,'up',.2);give(x.p,'up',.1);eq(bv(x.p,'up'),.2,'บัฟชนิดเดียวกันใช้ค่าสูงกว่า')}
 for(const[t,v]of[[9,.1],[10,.15],[12,.2]]){land(t);eq(rentOf(t),Math.round(T[t].r[0]*(1+v)),'เพิ่มค่าเช่า '+t);act('next');at(1,(t-3+32)%32);roll(1,2);ok(!S.own[t].boost,'โบนัสค่าเช่าใช้ครั้งเดียว '+t)}
 for(const[t,v]of[[14,.1],[15,.15],[17,.2]]){const x=land(t);own(1,1);eq(rentOf(1,x.p),Math.round(2400*(1-v)),'ลดค่าเช่าที่จ่าย '+t)}
 land(19);eq(S.cards.length,1,'จั่ว 1');land(20);eq(S.cards.length,1,'จั่ว 1');{land(21);eq(S.cards.length,2,'จั่ว 2');const d=S.deck.length,[a,b]=S.cards;act('card',a);ok(S.deck.includes(b)&&!S.cards,'อีกใบคืนกอง')}
 {const x=land(23);eq(stepsOf(x.p),Math.min(12,S.dice[0]+S.dice[1]+1),'+1 แต้ม')}
 {const x=land(25);S.phase='roll';S.P[0].pos=0;S.own={};roll(2,3);eq(S.phase,'rolled','เลือก ±1');ok(act('shift',2)===false,'±2 ไม่ได้');act('shift',-1);eq(x.p.pos,4,'−1');ok(!x.p.buff.step,'ใช้แล้วหมด')}
 {const x=land(26);S.phase='roll';S.P[0].pos=1;S.own={};roll(1,2);act('shift',2);eq(x.p.pos,6,'+2')}
 eq([land(28).en,land(29).en,land(31).en],[10,15,20],'ชาร์จพลัง');
 {const x=land(1);ok(act('abil')===false,'กดซ้ำไม่ได้');S.phase='roll';S.P[0].pos=30;S.own[1]&&roll(1,2);S.P[0].pos=30;S.phase='roll';roll(1,2);ok(act('abil')===false&&S.phase==='own','หนึ่งครั้งต่อรอบ');act('up');eq(S.own[1].l,1,'แต่ยังอัปเกรดได้')}
 {const x=land(5);for(let i=0;i<3;i++){S.phase='end';S.again=false;act('next');S.phase='end';S.again=false;act('next')}eq(bv(x.p,'up'),.1,'ยังอยู่เทิร์นที่ 3');S.phase='end';act('next');S.phase='end';act('next');eq(bv(x.p,'up'),0,'หมดอายุหลัง 3 เทิร์น')}}

sect('ฮีโร่: ความสามารถชุดใหม่');
{ const nx=()=>{S.phase='end';S.again=false;act('next')},full1=p=>{p.en=100;p.combo=0;p.used=0;S.phase='roll'},use=(p,n,v)=>{full1(p);const r=act('skill',n);if(v!==undefined)act('pick',v);return r},me=()=>{while(S.turn)nx();S.phase='roll'};
 {const[p]=game();S.P[1].buff={};p.en=39;own(5,0);ok(act('skill',1)===false,'พลังไม่พอ');p.en=100;act('skill',1);eq(S.phase,'ask','เลือกเป้า');eq(p.en,100,'ยังไม่หักจนยืนยัน');ok(act('pick',9)===false,'เป้าผิด');act('back');eq(S.phase,'roll','ยกเลิกได้');act('skill',1);act('pick',5);eq([p.en,p.cash,S.own[5].l,S.phase],[60,94400,1,'roll'],'โดรนจ่ายราคา');p.en=100;own(9,1);ok(act('skill',2)===false&&act('skill',3)===false,'ใช้ท่าได้ 1 ครั้งต่อเทิร์น');ok(S.fxs.some(x=>x.k==='skill'&&x.n===1),'บันทึกเหตุการณ์ให้ฉากเปิดตัว')}
 /* ZIG */
 {const[p,q,r]=game(['zig','lux','vex']);own(5,1,1);own(6,1,3);own(9,2);use(p,3,5);ok(isOff(5),'ปิดซ่อม');eq(p.en,60,'สกิลแบบที่สองใช้ 40');for(let k=0;k<5;k++)nx();ok(isOff(5),'ยังปิดในรอบที่ 2');nx();ok(!isOff(5),'เปิดหลังครบ 2 รอบ');
  full1(p);act('skill',2);eq(S.ask.tiles,[5,9],'ทุบแลนด์มาร์กไม่ได้');act('pick',5);eq([S.own[5].l,p.en,p.vold,p.cash],[0,0,1,100000],'ทุบลง 1 เลเวล');ok(banned(q)&&!banned(r),'ห้ามเฉพาะคนที่โดน');full1(p);act('skill',2);eq(S.ask.tiles,[9],'แบนซ้ำคนเดิมไม่ได้');act('back');
  nx();at(1,5);ok(!mayUp(q,5),'อัปเกรดไม่ได้');S.phase='roll';at(1,10);S.phase='roll';roll(1,2);eq(S.phase,'end','ที่ช่างก็ไม่มีตัวเลือกอัปเกรด');for(let t=1;t<=6;t++){ok(banned(q),'ยังห้าม เทิร์นที่ '+t);nx();while(S.turn!==1)nx()}ok(!banned(q),'หมดหลัง 6 เทิร์นของคนที่โดน')}
 {const[p,q]=game(['lux','zig']);own(5,0);at(0,2);roll(1,2);act('up');eq([p.cash,q.cash],[94400,100000+Math.round(5600*HERO.zig.p.fee)],'ค่านายหน้า')}
 {const[p,q]=game(['zig','lux']);own(5,1,0);use(p,2,5);eq(S.own[5].l,0,'LV1 ไม่ลดต่ำกว่านี้');ok(banned(q),'แต่ยังห้ามอัปเกรด')}
 /* NOVA */
 {const[p,q]=game(['nova','lux']);p.en=40;q.en=20;at(1,2);{const r=force(1,2);act('roll');r()}eq(S.phase,'rolled','เร่งหลังทอย');eq(Object.keys(shifts(p)),['1'],'บวกได้อย่างเดียว');act('shift',1);eq([p.pos,p.en,q.en],[4,2,18],'+1 แล้วดูดพลังตามค่า')}
 {const[p,q]=game(['nova','lux']);use(p,3,1);nx();at(1,0);{const r=force(6);act('roll');r()}eq([S.dice,q.pos,S.again,q.buff.single],[[6,0],6,false,undefined],'ช็อต ทอยลูกเดียว ครั้งเดียว')}
 for(let v=2;v<13;v++){const[p,q]=game(['nova','lux']);use(p,2,1);eq([S.phase,p.en],['ask',100],'เลือกแต้มต่อ');act('pick',v);eq(p.en,0,'หักพลังตอนยืนยัน');nx();at(1,9);act('roll');ok(S.dice[0]+S.dice[1]===v&&S.dice.every(x=>x>0&&x<7)&&!S.again,'กำหนดแต้ม '+v);ok(q.pos===(9+v)%32&&!q.buff.fate,'เดินตามแต้ม')}
 {const[p,q]=game(['nova','lux']);q.lost=1;p.en=100;ok(!skillOk(p,2),'ใส่คนหลุดมิติไม่ได้')}
 /* VEX */
 {const[p,q]=game(['vex','lux']);own(5,1,1);own(9,1);p.en=40;at(0,2);roll(1,2);eq([S.phase,p.cash],['take',91200],'ยึดหลังจ่ายเช่า');act('skill',1);eq([p.cash,q.cash,S.own[5].o,S.own[5].l],[91200-16800,108800+16800,0,1],'ราคา 100% เลเวลเดิม');ok(S.own[5].hold>S.tn,'ห้ามยึดซ้ำ')}
 {const[p]=game(['vex','lux']);own(5,1,3);own(9,1);p.en=100;act('skill',2);eq(S.ask.tiles,[9],'แลนด์มาร์กไม่ได้');act('pick',9);eq([S.own[9].o,p.cash],[0,100000-Math.round(14400*HERO.vex.u.v)],'ล่าเหยื่อ');full1(p);ok(!skillOk(p,2),'หลังสุดท้ายยึดไม่ได้')}
 {const[p,q]=game(['lux','vex']);own(5,1);at(0,2);roll(1,2);eq([p.en,q.en],[0,10],'กดขี่: พลังไปที่ VEX')}
 {const[p,q,r]=game(['vex','lux','zig']);own(5,1,1);use(p,3,5);nx();nx();at(2,2);roll(1,2);eq([p.cash,q.cash,r.cash],[104400,104400,91200],'ธงแบ่งค่าเช่าครึ่งหนึ่ง');for(let k=0;k<10;k++)nx();ok(!S.own[5].flag,'ธงหมดอายุ')}
 /* HEX */
 {const[p,q]=game(['hex','lux']);use(p,1,5);use(p,1,6);use(p,1,7);full1(p);ok(!skillOk(p,1),'สูงสุด 3 กล่อง');at(0,2);S.phase='roll';roll(1,2);ok(S.box[5]===0,'เจ้าของกล่องไม่โดน');nx();at(1,2);{const o=RNG,z=[0,.2,.1];RNG=()=>z.length?z.shift():.9;act('roll');RNG=o}eq([p.cash,q.cash,S.box[5]],[110000,90000,undefined],'ระเบิด จ่าย 10000');nx();nx();at(1,3);S.phase='roll';{const o=RNG,z=[0,.2,.9];RNG=()=>z.length?z.shift():.9;act('roll');RNG=o}eq([q.cash,S.box[6]],[90000,undefined],'ว่างเปล่า')}
 {const[p,q]=game(['hex','lux']);at(0,30);at(1,4);use(p,3,1);eq([p.pos,q.pos,p.cash,S.phase],[4,30,100000,'roll'],'สลับที่ ไม่รับ START ไม่ทำงานช่อง');q.lost=1;full1(p);ok(!skillOk(p,3),'คนหลุดมิติสลับไม่ได้')}
 {const du=(...d)=>{const P=game(['hex','lux']);own(5,1,2);own(9,1);P[0].en=100;act('skill',2);const r=force(...d);act('pick',5);r();return P};du(3,3,2,4);eq([S.own[5].o,S.own[5].l,S.duel.win],[0,2,true],'ดวล เสมอ = ชนะ');const[p,q]=du(1,2,2,2);eq([S.own[5].o,p.cash,q.cash],[1,90000,110000],'ดวลแพ้จ่าย 10000');game(['hex','lux']);own(5,1);S.P[0].en=100;ok(!skillOk(S.P[0],2),'หลังสุดท้ายดวลไม่ได้')}
 {const[p,q,r]=game(['hex','lux','zig']);r.cash=120000;at(0,20);roll(2,2);eq([p.cash,r.cash],[100000+HERO.hex.p.steal,120000-HERO.hex.p.steal],'มือไว ขโมยคนรวยสุด')}
 /* LUX */
 {const[p]=game(['lux','zig']);at(0,31);p.cash=40000;roll(1,2);eq(p.cash,64000,'ดอกเบี้ย 10%');const[q]=game(['lux','zig']);at(0,31);roll(1,2);eq(q.cash,130000,'ไม่เกิน 10000')}
 {const[p,q]=game(['lux','zig']);const a=net(0),b=net(1);use(p,1,1);eq([p.cash,q.cash,net(0)-a,net(1)-b],[90000,110000,6000,-6000],'เงินกู้นับในทรัพย์สิน');full1(p);ok(!skillOk(p,1),'กู้ทีละก้อน');for(let k=0;k<3;k++){nx();ok(q.buff.loan,'ยังไม่ครบ');nx()}eq([p.cash,q.cash,q.buff.loan,S.turn],[106000,94000,undefined,0],'ครบ 3 เทิร์นคืน 16000')}
 {const[p,q]=game(['lux','zig']);use(p,1,1);own(31,1);q.cash=100;for(let k=0;k<5;k++)nx();S.phase='end';act('next');eq([S.phase,S.debt.amt],['debt',16000],'ไม่มีเงินคืน ต้องขาย');act('auto');eq(S.phase,'end','ขายแล้วจบเทิร์นต่อได้');act('next');eq(S.turn,0,'ไปคนถัดไป')}
 {const[p,q]=game(['lux','zig']);use(p,1,1);p.out=true;ok(!loanOf(q),'เจ้าหนี้ล้มละลาย หนี้หาย')}
 {const[p,q]=game(['lux','zig']);own(5,0);use(p,3,5);eq(rentOf(5,q),4800,'ปั่นราคา +50%');for(let k=0;k<6;k++)nx();ok(S.own[5].hype,'เทิร์นที่ 3');nx();nx();ok(!S.own[5].hype,'หมดอายุ')}
 {const[p,q]=game(['lux','zig']);use(p,2);eq([p.cash,q.cash],[116000,84000],'ภาษีสองคน 30% ไม่เกิน 16000');const[a,b,c]=game(['lux','zig','vex']);b.cash=20000;use(a,2);eq([a.cash,b.cash,c.cash],[116000,16000,88000],'ภาษี 20% ไม่เกิน 12000')}
 /* AEGIS */
 {const[p]=game(['aegis','lux']);own(5,1,2);p.en=40;at(0,2);roll(1,2);eq(S.phase,'rent','ป้องกันก่อนจ่ายได้');act('guard','a');eq([p.cash,p.en],[91000,10],'จ่ายครึ่งเดียว')}
 {const[p,q]=game(['zig','aegis']);own(5,1,1);own(9,1);nx();S.phase='roll';use(q,3);nx();q.en=0;use(p,2,5);eq([S.own[5].l,p.cash,q.cash,q.en,p.en],[1,92000,108000,35,0],'สะท้อน: ไม่มีผล จ่าย 8000 ได้พลัง 35');ok(!banned(q)&&!q.buff.mirror,'กันครั้งเดียว');use(p,3,9);ok(isOff(9)&&q.en===70,'ครั้งต่อไปโดนตามปกติ')}
 {const[p,q]=game(['lux','aegis']);q.buff.mirror={v:1,till:9};use(p,2);eq([p.cash,q.cash],[100000,100000],'กันภาษีได้ แต่ไม่ได้ค่าปรับ')}
 {const[p,q,r]=game(['aegis','lux','zig']);own(5,2,1);own(6,1);use(p,2,1);at(0,2);roll(1,2);eq([p.cash,q.cash,r.cash,S.phase],[100000,91200,108800,'take'],'LUX จ่ายแทน');S.phase='roll';at(0,3);roll(1,2);eq([p.cash,q.cash],[100000,91200],'เจ้าของคือคนรับบิล ไม่ได้อะไร');q.cash=3000;S.phase='roll';at(0,2);roll(1,2);eq([p.cash,q.cash,r.cash],[94200,0,117600],'มีไม่พอ AEGIS จ่ายส่วนที่เหลือ');for(let k=0;k<9;k++)nx();ok(!p.buff.bill,'หมดอายุ')}
 {const[p]=game();S.phase='end';act('next');eq(p.en,10,'จบเทิร์น +10');p.en=95;S.phase='end';act('next');S.phase='end';act('next');eq(p.en,100,'ไม่เกิน 100')}
 {game();toPot(8000);eq(arenaLv(),1,'สนามขั้น 1');S.pot=0;toPot(30000);eq([arenaLv(),S.fund],[4,38000],'สนามไม่ลดเมื่อกองกลางถูกเอาไป')}}

sect('Phase 2: การ์ดและช่องพิเศษ');
{eq([CARDS.length,new Set(CARDS.map(c=>c.k)).size,new Set(CARDS.map(c=>c.n)).size],[25,25,25],'25 ใบไม่ซ้ำ');ok(CARDS.every(c=>!/[{}]|undefined|NaN/.test(c.d)),'คำอธิบายครบ');
 const nx=()=>{S.phase='end';S.again=false;act('next')},last=k=>S.fxs.findLast(x=>x.k===k);
 const G=(k,chs=['zig','lux'])=>{const P=game(chs);return[...P,give1(P[0],k)]},rent1=k=>{const[p,q,id]=G(k);own(5,1,3);at(0,2);roll(1,2);return[p,q,id]};
 /* หยิบการ์ด */
 {const[p]=game();stack('fund','shield','hack');roll(1,2);eq([S.phase,S.cards.length],['card',3],'เปิด 3 ใบ');const id=card('fund');act('card',id);eq([S.phase,p.hand,p.cash],['stash',[id],100000],'ถามก่อนว่าจะใช้ไหม');eq(S.deck.length,24,'อีก 2 ใบคืนกอง');act('use',id);eq([p.cash,S.phase,p.hand.length],[110000,'end',0],'ใช้เลย')}
 {const[p]=game();stack('fund');roll(1,2);act('card',card('fund'));act('no');eq([p.cash,S.phase,p.hand.length],[100000,'end',1],'เก็บไว้');ok(!S.log.join().includes('เงินสนับสนุน')&&last('stash')&&!('n' in last('stash')),'ไม่บอกคนอื่นว่าได้ใบไหน')}
 {const[p]=game();stack('shield');roll(1,2);act('card',card('shield'));eq([S.phase,p.hand.length],['end',1],'การ์ดป้องกันเก็บเข้ามือเลย')}
 {const[p]=game();for(const k of['hack','warp','pass'])give1(p,k);stack('shield');roll(1,2);act('card',card('shield'));eq([S.phase,p.hand.length],['discard',4],'เกินมือ');act('drop',card('hack'));eq([p.hand.length,S.phase],[3,'end'],'ทิ้งเหลือ 3');ok(!S.log[0].includes('พลัง'),'ไม่บอกว่าทิ้งใบไหน')}
 {const[p,q]=game();stack('fund');p.played=1;roll(1,2);act('card',card('fund'));eq([S.phase,p.hand.length],['end',1],'ใช้การ์ดไปแล้วในเทิร์นนี้ ได้แค่เก็บ')}
 {const[p]=G('fund');give1(p,'push');act('use',card('fund'));ok(act('use',card('push'))===false,'เทิร์นละใบ')}
 {const[p,q,id]=G('hack');roll(1,2);ok(act('use',id)===false,'ใช้ผิดช่วงไม่ได้')}
 /* ป้องกัน */
 {const[p,q,id]=rent1('shield');eq([S.phase,p.cash],['rent',100000],'ถามก่อนจ่าย');act('use',id);eq([p.cash,q.cash,S.phase],[100000,100000,'end'],'เกราะ')}
 {const[p]=rent1('shield');act('yes');eq([p.cash,p.hand.length],[70800,1],'ไม่ใช้ก็จ่ายปกติ')}
 {const[p]=game(['zig','lux']);own(5,1,3);give1(p,'shield');p.played=1;at(0,2);roll(1,2);eq(p.cash,70800,'ใช้การ์ดครบแล้วไม่ถาม')}
 {const[p,q,id]=rent1('insure');act('use',id);eq([p.cash,q.cash,S.pot],[78800,129200,0],'กองกลางจ่าย 8000 ที่เหลือจ่ายเอง')}
 {const[p,q,id]=G('insure');S.pot=50000;own(5,1,3);at(0,2);roll(1,2);act('use',id);eq([p.cash,q.cash,S.pot],[100000,129200,20800],'กองกลางจ่ายหมด')}
 {const[p,q,id]=rent1('rebound');act('use',id);eq([p.cash,q.cash],[115000,85000],'พลิกบิล ไม่เกิน 15000')}
 for(const[k,c]of[['hack',1],['fine',1],['exile',1],['warp',1],['silence',1],['theft',1]]){const[p,q,id]=G(k);q.en=50;own(5,1);const m=give1(q,'counter'),pos=q.pos=20;act('use',id);act('pick',c);eq([q.en,q.cash,q.lost,q.pos,!!q.buff.mute,q.hand.length,p.hand.length],[50,100000,0,pos,false,0,0],'กระจกลับกัน '+k);eq(last('counter').o,1,'บอกว่ากระจกทำงาน '+k);ok(S.trash.includes(m),'ใช้แล้วลงกองทิ้ง')}
 {const[p,q]=game(['nova','lux']);p.en=40;give1(q,'counter');act('skill',3);act('pick',1);ok(!q.buff.single&&!q.hand.length,'กระจกลับกันสกิลด้วย')}
 {const[p,q,id]=G('exit');p.pos=8;p.lost=1;S.phase='lost';act('use',id);eq([p.lost,p.cash,S.phase],[0,100000,'roll'],'กุญแจมิติ')}
 {const[p,q,id]=G('pass');own(5,0);at(0,10);roll(1,2);eq(S.phase,'station','ถามที่ศูนย์ซ่อม');act('use',id);act('pick',5);eq([p.cash,S.own[5].l,S.phase],[100000,1,'end'],'VIP อัปเกรดฟรี')}
 {const[p,q,id]=G('pass');p.cash=100;at(0,27);roll(1,2);eq(S.phase,'station','เงินไม่พอก็ยังใช้บัตรได้');act('use',id);eq([p.cash,p.en,S.phase],[100,40,'end'],'VIP ชาร์จฟรี')}
 {const[p,q,id]=G('lock',['zig','vex']);own(5,0,1);own(6,0);act('use',id);act('pick',5);S.phase='end';act('next');at(1,2);roll(1,2);eq(S.phase,'end','ล็อกแล้วซื้อต่อไม่ได้');ok(!stealable(q,5)&&stealable(q,6),'ยึดไม่ได้');for(let i=0;i<8;i++)nx();ok(!S.own[5].lock,'หมดอายุ')}
 /* แกล้ง */
 {const[p,q,id]=G('blackout');own(5,1);act('use',id);act('pick',5);eq(rentOf(5,p),0,'ไฟดับ');at(0,2);roll(1,2);eq([p.cash,p.en],[100000,0],'ไม่เสียค่าเช่า');act('no');act('next');ok(isOff(5),'ยังดับ');S.phase='end';act('next');ok(!isOff(5),'ครบ 1 รอบ')}
 {const[p,q,id]=G('hack');q.en=15;act('use',id);act('pick',1);eq([q.en,p.en,S.phase],[0,15,'roll'],'ดูดพลังเท่าที่มี')}
 {const[p,q,id]=G('theft');ok(!cardOk(p,id),'ไม่มีใครมีการ์ดให้ขโมย');const k=give1(q,'fund');act('use',id);act('pick',1);eq([p.hand,q.hand.length],[[k],1],'ขโมยการ์ด แล้วคนโดนได้การ์ดแค้น');ok(!S.log[0].includes('เงินสนับสนุน'),'ไม่บอกว่าใบไหน')}
 {const[p,q,id]=G('glue');own(5,0,1);act('use',id);act('pick',5);eq(S.trap,{5:0},'วางหลุม');S.phase='end';act('next');at(1,2);eq(dest(2,9),5,'ทำนายปลายทางรวมหลุม');roll(4,5);eq([q.pos,q.cash,S.trap],[5,100000-8800,{}],'ต้องหยุดและจ่ายค่าเช่า')}
 {const[p,q,id]=G('glue');act('use',id);act('pick',5);at(0,2);roll(2,4);eq([p.pos,S.trap],[8,{5:0}],'คนวางไม่ตกเอง')}
 {const[p,q,id]=G('warp');at(0,5);at(1,20);act('use',id);act('pick',1);eq([p.pos,q.pos,p.cash],[20,5,100000],'สลับที่')}
 {const[p,q,id]=G('fine');for(const t of[1,2,4,5,6,9])own(t,1);act('use',id);act('pick',1);eq([p.cash,q.cash],[115000,85000],'ใบสั่งสูงสุด 15000')}
 {const[p,q,r]=G('push',['zig','lux','vex']);at(1,1);at(2,12);act('use',card('push'));eq([q.pos,r.pos,S.phase],[30,9,'roll'],'ถอยหลัง 3 ช่องทุกคน')}
 {const[p,q,id]=G('exile');act('use',id);act('pick',1);eq([q.pos,q.lost],[8,1],'ไปหลุดมิติ')}
 {const[p,q,id]=G('raze');own(5,1,2);own(6,1,3);own(7,1);act('use',id);eq(S.ask.tiles,[5],'แลนด์มาร์กกับ LV1 ไม่ได้');act('pick',5);eq(S.own[5].l,1,'ลดขั้น')}
 {const[p,q,id]=G('silence');q.en=100;give1(q,'fund');act('use',id);act('pick',1);S.phase='end';act('next');ok(!skillOk(q,2)&&!cardOk(q,card('fund')),'ปิดปาก');S.phase='end';act('next');S.phase='end';act('next');ok(skillOk(q,2)&&cardOk(q,card('fund')),'เทิร์นถัดไปใช้ได้')}
 /* เดินและเต๋า */
 {const[p,q,id]=G('portal');p.pos=30;act('use',id);eq(S.ask.nums.length,10,'±5');act('pick',3);eq([p.pos,p.cash,S.phase],[1,100000,'buy'],'ประตูมิติไม่รับ START');ok(!p.hand.length&&S.trash.includes(id),'ใช้แล้วลงกองทิ้ง')}
 {const[p,q,id]=G('reroll');roll(1,2);eq(S.phase,'rolled','เลือกทอยใหม่');act('use',id);ok(p.played&&!p.hand.includes(id),'ทอยใหม่')}
 {const[p,q,id]=G('loaded');act('use',id);act('pick',5);act('roll');eq([p.pos,p.buff.fate],[5,undefined],'เต๋าสั่งได้')}
 {const[p,q,id]=G('home');own(5,0);at(0,20);act('use',id);act('pick',5);eq([p.pos,S.phase,p.cash],[5,'own',100000],'กลับบ้านแล้วอัปเกรดได้')}
 {const[p,q,id]=G('again');S.phase='end';act('use',id);ok(S.again,'ได้ทอยอีก');act('next');eq([S.turn,S.phase],[0,'roll'],'ยังเป็นตาเดิม')}
 {const[p]=game();stack('portal');roll(1,2);act('card',card('portal'));act('use',card('portal'));act('back');eq(S.phase,'stash','เปลี่ยนใจได้');act('use',card('portal'));act('pick',1);eq([p.pos,S.phase],[4,'buy'],'ใช้ทันทีแล้วเดินต่อ')}
 /* เงินและตึก */
 {const[p,q,id]=G('fund');q.cash=200000;act('use',id);eq([p.cash,S.phase],[120000,'roll'],'คนตามหลังได้ 2 เท่า')}
 {const[p,q,id]=G('team');ok(!cardOk(p,id),'ไม่มีตึก');own(5,0);act('use',id);act('pick',5);eq([S.own[5].l,p.cash,S.phase],[1,100000,'roll'],'อัปฟรี')}
 {const[p,q,id]=G('deal');p.cash=6000;at(0,2);roll(1,2);eq(S.phase,'buy','เงินไม่พอราคาเต็มแต่พอราคาลด');ok(act('yes')===false,'ราคาเต็มไม่ได้');act('use',id);eq([p.cash,S.own[5].o,p.buff.buy],[400,0,undefined],'ซื้อลดครึ่ง')}
 {const[p,q,id]=G('deal');own(5,1);S.own[5].off=99;at(0,2);roll(1,2);const c=off3(5,p,'take');act('use',id);eq([p.cash,q.cash,S.own[5].o],[100000-c,100000+c,0],'ซื้อต่อลดครึ่ง')}
 {const[p]=game();let k=0;for(let i=0;i<200;i++){S.phase='roll';p.pos=0;p.lost=0;p.hand=[];roll(1,2);if(S.phase==='card'){k++;act('card',S.cards[0]);if(S.phase==='stash')act('no')}for(const x of p.hand.splice(0))S.trash.push(x);const all=[...S.deck,...S.trash];if(all.length!==25||new Set(all).size!==25){ok(false,'การ์ดครบ 25');break}}ok(k===200,'สับกองทิ้งใหม่ได้เรื่อย ๆ')}
 {const[p]=game();at(0,10);roll(1,2);eq(S.phase,'end','13 ไม่มีตึก จ่าย 10000 เลย');eq([p.cash,S.pot],[90000,18000],'เข้ากองกลาง');game();own(5,0);at(0,10);roll(1,2);eq(S.phase,'station','เลือกได้');act('plus');act('back');eq(S.phase,'station','ย้อนได้');act('plus');act('pick',5);eq([S.P[0].cash,S.own[5].l,S.pot],[85000,1,8000],'15000 อัปเกรด')}
 {const[p]=game();at(0,27);roll(1,2);act('plus');eq([p.cash,p.en],[85000,40],'ชาร์จ 40')}
 {const[p]=game();S.pot=33000;at(0,13);roll(1,2);eq([p.cash,S.pot],[133000,8000],'กองกลาง')}
 {const[p]=game();at(0,21);roll(1,2);eq(S.phase,'wheel','ฐานบิน');ok(act('tile',24)===false,'ห้ามบินที่เดิม');act('tile',0);eq([p.cash,p.pos],[100000,0],'บินไป START ไม่ได้เงิน');S.phase='roll';at(0,21);roll(1,2);eq(S.phase,'end','บินซ้ำในเทิร์นเดียวไม่ได้')}}

sect('Phase 3: เวลา เหตุการณ์ จบเกม');
{ const go=()=>{S.phase='end';act('next')};
 const V6=CFG.events.every;
 {game(['zig','lux','vex']);S.evk='boss';for(let k=0;k<V6-1;k++)go();advance(9*MIN);ok(!S.ev,'ก่อนถึงรอบยังไม่มี และเวลาไม่มีผล');eq(evLeft(),1,'อีก 1 เทิร์น');go();ok(S.ev&&S.ev.k!=='boss','เริ่มตามรอบ');
  S.ev={k:'frenzy',q:[0,1,2]};S.turn=0;advance(2.5*MIN);ok(S.ev.q.length===3,'ลากเวลาไม่ทำให้จบ');S.again=true;go();eq(S.ev.q,[0,1,2],'แต้มคู่ยังนับเป็นเทิร์นเดิม');go();eq(S.ev.q,[1,2],'เหลือ 2 คน');S.P[1].out=true;S.turn=2;go();ok(!S.ev,'ข้ามคนล้มละลาย');}
 {for(const n of[2,3,4]){game(['zig','lux','vex','nova'].slice(0,n));let last=0,on=0;for(let i=0;i<120;i++){const e=S.evn;go();if(S.evn>e){ok(S.tn-last>=V6,'ห่างกันอย่างน้อย '+V6);last=S.tn;on++}}ok(on>=12,n+' คน เกิด '+on+' ครั้ง')}}
 /* บอส */
 {const B=(n=3)=>{const P=game(['zig','lux','vex','nova'].slice(0,n));S.evk='x';const o=RNG;RNG=()=>0;S.tn=CFG.events.every-1;S.turn=n-1;S.phase='end';act('next');RNG=o;return P};
  let[p,q,r]=B();eq([S.ev.k,S.ev.hp,S.ev.q.length,S.turn],['boss',BOSS.hp*3,3,0],'บอสมา เลือดตามจำนวนเทิร์น');
  at(0,0);roll(1,2);eq([S.ev.hp,S.ev.dmg[0]],[BOSS.hp*3-3,3],'แต้มทอยคือดาเมจ');p.en=50;S.phase='end';{const f=force(6,6);ok(act('strike'),'โจมตีเสริม');f()}eq([p.en,S.ev.dmg[0],S.phase,p.pos],[50-BOSS.cost,15,'end',3],'จ่ายพลัง ไม่เดิน');ok(act('strike')===false,'เทิร์นละครั้ง');
  S.phase='end';act('next');q.en=BOSS.cost-1;ok(act('strike')===false,'พลังไม่พอ');S.ev.hp=5;const c=[p.cash,q.cash,r.cash];S.ev.dmg=[18,10,0];at(1,20);S.own[27]=undefined;delete S.own[27];roll(4,3);eq(S.ev,null,'ล้มแล้วเหตุการณ์จบ');
  eq([p.cash-c[0],q.cash-c[1],r.cash-c[2]],[Math.round(BOSS.reward*3*18/(BOSS.hp*3)/100)*100,Math.round(BOSS.reward*3*15/(BOSS.hp*3)/100)*100+BOSS.last,0],'แบ่งตามดาเมจ คนปิดฉากได้เพิ่ม');ok(S.bossEnd.win&&S.bossEnd.by===1,'บันทึกผล')}
 {const B=n=>{const P=game(['zig','lux','vex','nova'].slice(0,n));S.evk='x';const o=RNG;RNG=()=>0;S.tn=CFG.events.every-1;S.turn=n-1;S.phase='end';act('next');RNG=o;return P};
  const P=B(2);eq(S.ev.q,[0,1,0,1],'สองคนได้คนละ 2 เทิร์น');P[1].cash=3000;const pot=S.pot;advance(5*MIN);ok(S.ev,'ลากเวลาไม่มีผล');for(let i=0;i<4;i++){S.ev.next={k:'roar'};S.phase='end';S.again=false;act('next')}eq([S.ev,P[0].cash,P[1].cash,S.pot-pot,S.bossEnd.win],[null,100000-BOSS.fine,0,BOSS.fine+3000,false],'ไม่ล้ม จ่ายเท่าที่มี เข้ากองกลาง')}
 /* บอสโจมตีท้ายเทิร์น */
 {const B=x=>{const P=game(['zig','lux','vex']);S.evk='x';const o=RNG;RNG=()=>0;S.tn=CFG.events.every-1;S.turn=2;S.phase='end';act('next');RNG=o;S.ev.next=x;return P},E=()=>{S.phase='end';S.again=false;act('next')};
  B({k:'smash',t:5});own(5,1,2);E();eq([S.own[5].l,S.ev.q.length,!!S.ev.next,S.ev.next.k!=='smash'],[1,2,true,true],'ทุบลง 1 ขั้น แล้วเลือกท่าใหม่ไม่ซ้ำ');
  B({k:'smash',t:5});own(5,1);E();ok(S.own[5].l===0&&isOff(5),'LV1 โดนปิด');for(let i=0;i<2;i++){S.ev.next={k:'roar'};E()}ok(isOff(5),'ปิดครบหนึ่งรอบ');E();ok(!isOff(5),'ครบรอบแล้วเปิด');
  B({k:'smash',t:5});own(5,1,TOP);E();eq([S.own[5].l,!!S.own[5].off],[TOP,false],'แลนด์มาร์กไม่โดน');
  B({k:'laser',s:0});own(5,1);own(6,2);own(9,1);E();eq([isOff(5),isOff(6),isOff(9)],[true,true,false],'เลเซอร์ปิดทั้งด้าน');
  let P=B({k:'rob',o:1});P[1].cash=4000;const pot=S.pot;E();eq([P[1].cash,S.pot-pot],[0,4000],'ปล้นเท่าที่มี');P=B({k:'roar'});P.forEach(p=>p.en=30);P[1].en=5;E();eq([P[1].en,P[2].en],[0,30-BOSS.moves.roar.v],'คำรามลดพลัง');
  P=B({k:'toss',o:2});P[2].pos=4;const c=P[2].cash;E();ok(P[2].pos!==4&&P[2].pos!==LOST&&P[2].cash===c&&S.phase==='roll','เหวี่ยงไม่ทำงานช่อง');
  P=B({k:'rob',o:1});at(0,0);roll(6,5);eq(S.ev.stun,0,'ยังไม่ถึง');P[0].en=50;S.phase='end';act('strike');eq(S.ev.stun,1,'รวมสองครั้งถึงเกณฑ์');E();eq([P[1].cash,S.ev.stun,S.ev.hit],[100000,0,0],'เสียจังหวะแล้วไม่โดน เริ่มนับใหม่')}
 {game();const n={};let prev='',rep=0;for(let i=0;i<7000;i++){const k=pickEvent().k;if(k===prev)rep++;prev=k;n[k]=(n[k]||0)+1}eq([rep,Object.keys(n).length,n.swap||0],[0,EVENTS.length-1,0],'สุ่มครบ ไม่ซ้ำติดกัน ไม่มีตึกไม่ออกสลับโฉนด');ok(n.boss>n.bomb*1.4,'บอสออกบ่อยกว่า')}
 {const[p]=game(['lux','vex']);own(5,1);eq(rentOf(5,p),3200,'ค่าเช่าปกติ');S.t=15*MIN;eq(rentOf(5,p),3680,'โค้งสุดท้าย +15%')}
 /* เหตุการณ์ใหม่ X(ชนิด, ค่าเพิ่ม) = เปิดเหตุการณ์ให้สามคน คนละเทิร์น */
 const X=(k,x,chs=['zig','lux','vex'])=>{const P=game(chs);S.ev={k,q:P.map((_,i)=>i),...x};S.evAt=99;return P},kinds=()=>S.fxs.map(x=>x.k),last=k=>S.fxs.findLast(x=>x.k===k);
 {/* สลับโฉนด */const P=X('swap',{d:{0:5,1:6}});own(5,0,1);own(6,1);S.own[5].off=99;go();go();eq([S.own[5].o,S.own[6].o],[0,1],'ยังไม่ถึงเวลา');go();eq([S.own[5],S.own[6],S.ev],[{o:1,l:1},{o:2,l:0},null],'ส่งให้คนถัดไป เลเวลเดิม ล้างผลที่ติดตึก')}
 {const P=X('swap',{d:{0:5,1:6}});own(5,0,1);own(6,1);const c=keepCost(5),pot=S.pot;eq(c,Math.round(worth(5)/2),'ครึ่งมูลค่า');ok(act('keep'),'จ่ายเก็บไว้');eq([P[0].cash,S.pot-pot,S.ev.d],[100000-c,c,{1:6}],'หักเงินเข้ากองกลาง');ok(act('keep')===false,'จ่ายซ้ำไม่ได้');S.own[6].l=TOP;go();go();go();eq([S.own[5].o,S.own[6].o],[0,1],'จ่ายแล้วหรือเป็นแลนด์มาร์กไม่ถูกส่ง')}
 {const P=X('swap',{d:{0:5}});own(5,0);P[0].cash=10;ok(act('keep')===false,'เงินไม่พอ');P[1].out=true;go();S.turn=2;go();eq(S.own[5].o,2,'ข้ามคนล้มละลาย')}
 {/* ระเบิดเวลา */const P=X('bomb',{o:0});at(0,2);at(1,4);at(2,20);roll(1,2);eq([S.ev.o,!!last('pass')],[1,true],'เดินผ่านแล้วส่งต่อ');X('bomb',{o:1});at(0,2);at(1,4);at(2,20);roll(1,2);eq(S.ev.o,0,'เดินผ่านคนถือก็ติดมา');
  X('bomb',{o:2});at(0,2);at(1,4);at(2,20);roll(1,2);eq(S.ev.o,2,'ผ่านคนไม่ถือไม่มีผล');X('bomb',{o:0});at(0,2);at(1,3);at(2,4);roll(1,2);eq(S.ev.o,1,'เปลี่ยนมือครั้งเดียวต่อการเดิน')}
 {const P=X('bomb',{o:1});P[1].cash=4000;const pot=S.pot;go();go();go();eq([P[1].cash,S.pot-pot,S.ev,!!last('blast')],[0,4000,null,true],'ระเบิด หักเท่าที่มี')}
 {/* ล่าค่าหัว */const v=EVT('bounty').v;let P=X('bounty',{o:1});at(0,2);at(1,4);at(2,20);const c=P[0].cash;roll(1,2);eq([P[1].cash,P[0].cash,S.ev.got],[100000-v,c+v,1],'ผ่านแล้วได้ค่าหัว');P[0].en=100;S.phase='roll';headhunt(P[0],1);eq(P[1].cash,100000-v,'เทิร์นละครั้ง');go();go();go();eq([P[1].cash,S.ev],[100000-v,null],'ถูกเก็บแล้วไม่ได้รางวัลรอด');
  P=X('bounty',{o:1});go();go();go();eq(P[1].cash,100000+EVT('bounty').win,'ไม่มีใครเก็บ ได้รางวัล');P=X('bounty',{o:1},['nova','lux','vex']);P[0].en=100;act('skill',3);act('pick',1);eq(P[1].cash,100000-v,'ใช้ท่าใส่ก็ได้')}
 {/* พลังคลั่ง */const P=X('frenzy',{},['nova','lux','vex']);P[0].en=100;act('skill',3);act('pick',1);eq([P[0].en,P[0].used],[80,0],'ครึ่งราคา');P[0].used=2;ok(!skillOk(P[0],2)&&act('skill',2)===false,'ครบ 2 ท่า')}
 {/* ย้อนศร */const P=X('reverse',{});at(0,2);at(1,20);at(2,21);roll(1,2);eq([P[0].pos,S.mv.path,P[0].cash],[31,[1,0,31],120000],'ถอยหลัง ผ่านจุดเริ่มได้เงิน');eq([dest(5,3,1),dest(5,3,0)],[2,2],'ทำนายช่อง');S.ev.q=[0];eq(dest(5,3,1),8,'คนที่เล่นไปแล้วกลับไปเดินปกติ')}
 {/* ฝนเงิน */const P=X('rain',{r:{3:4000,5:7000,9:3000}});at(0,2);const c=P[0].cash;roll(1,2);eq([P[0].cash-c,S.ev.r],[11000,{9:3000}],'ผ่านและหยุดได้เงิน');P[0].cash-=0;S.ev.r={};S.phase='end';act('next');eq(S.ev,null,'หมดแล้วจบเลย')}
 {/* สนามเพิ่มมูลค่าที่ดิน */const[p]=game(['zig','lux']);own(5,1,1);const a=[buyCost(p,1),rentOf(5,p),worth(5),upCost(p,5)];toPot(8000);const g=1+CFG.arenaUp;eq([buyCost(p,1),rentOf(5,p),worth(5),upCost(p,5)],[a[0]*g,r100(a[1]*g),r100(a[2]*g),a[3]].map(Math.round),'ซื้อ ค่าเช่า มูลค่า เพิ่ม ค่าอัปเกรดคงเดิม');eq(last('arena').n,1,'แจ้งครั้งแรก');toPot(100);eq(S.fxs.filter(x=>x.k==='arena').length,1,'ไม่แจ้งซ้ำ');toPot(30000);eq(buyCost(p,1),8000*(1+4*CFG.arenaUp),'ขั้นสูงสุด')}
 {/* ซื้อต่อ */const[p,q]=game(['zig','lux']);own(5,1,1);at(0,2);roll(1,2);eq(S.phase,'take','ทุกตัวซื้อต่อได้');const c=buyout(5),a=p.cash,b=q.cash;eq(c,Math.round(16800*1.2),'มูลค่า +20%');ok(act('yes'),'ซื้อ');eq([p.cash,q.cash,S.own[5].o,S.own[5].l,S.phase],[a-c,b+c,0,1,'end'],'จ่ายเจ้าของเดิม แม้เป็นหลังเดียว')}
 {const[p]=game(['zig','lux']);own(5,1,TOP);at(0,2);roll(1,2);eq(S.phase,'end','แลนด์มาร์กซื้อไม่ได้')}
 {const[p]=game(['zig','lux']);own(5,1);p.cash=12000;at(0,2);roll(1,2);eq(S.phase,'end','เงินไม่พอไม่ถาม')}
 {const[p]=game(['zig','lux']);own(5,1);S.own[5].off=99;at(0,2);roll(1,2);eq([S.phase,p.cash],['take',100000],'ตึกปิดก็ซื้อต่อได้');act('timeout');eq([S.phase,S.own[5].o],['end',1],'หมดเวลา = ไม่ซื้อ')}
 {/* อัปหลายขั้น */const[p,q]=game(['lux','zig']);const own5=()=>{own(5,0);p.pos=5;S.phase='own';p.cash=100000};own5();ok(act('up',3),'อัปทีเดียวถึงแลนด์มาร์ก');eq([S.own[5].l,p.cash,q.cash,S.phase],[TOP,100000-16800,100000+Math.round(16800*HERO.zig.p.fee),'end'],'จ่ายรวม 3 ขั้น นายหน้าได้ครบ');own5();ok(act('up',4)===false&&act('up',0)===false&&act('up',1.5)===false,'จำนวนขั้นผิดไม่ได้');p.cash=11200;ok(act('up',3)===false,'เงินไม่พอ 3 ขั้น');act('up',2);eq([S.own[5].l,p.cash],[2,0],'พอ 2 ขั้น');S.phase='own';p.cash=1e5;ok(act('up',2)===false,'เกินแลนด์มาร์กไม่ได้');own5();give(p,'up',.2);act('up',2);eq([p.cash,p.buff.up],[100000-8960,undefined],'ส่วนลดใช้กับทั้งครั้ง');own5();act('up');eq(S.own[5].l,1,'ไม่ระบุ = 1 ขั้น')}
 {/* คอมโบแกล้ง */const C=()=>{const P=game(['vex','lux','zig']);P[0].en=100;return P},hk=()=>{give1(S.P[0],'hack');S.P[1].en=50;S.P[1].hand.length=0;ok(act('use',card('hack')),'ใช้ต่อได้');act('pick',1)};
  {const[p,q]=C();own(5,1,2);own(9,0);hk();eq([p.combo,p.played,q.hand.length,S.own[5].l,S.own[9].l],[1,0,1,2,0],'×1 ใช้ต่อได้ คนโดนได้การ์ดแค้น');hk();eq([p.combo,S.own[5],S.own[9]],[2,{o:1,l:1},{o:0,l:1}],'×2 ขโมยขั้น');hk();eq([p.combo,S.own[5].o,S.own[5].l,S.phase],[0,0,TOP,'roll'],'×3 ยึดเป็นแลนด์มาร์กแล้วนับใหม่');eq(S.fxs.filter(x=>x.k==='combo').map(x=>x.n),[1,2,3],'แจ้งทุกครั้ง');ok(!('c' in S.fxs.findLast(x=>x.k==='combo')),'ไม่บอกว่าการ์ดแค้นคือใบไหน')}
  {const[p,q]=C();own(5,1);hk();hk();eq([p.cash,q.cash],[100000+CFG.combo.cash,100000-CFG.combo.cash],'ไม่มีขั้นให้ขโมย = ปล้นเงิน')}
  {const[p,q]=C();own(5,1,3);own(6,1,2);S.own[6].lock=99;own(9,0);p.combo=2;p.ct=p.tc;hk();eq([S.own[5].o,S.own[6].o],[1,1],'แลนด์มาร์กกับตึกที่ล็อกยึดไม่ได้')}
  {const[p,q]=C();p.combo=2;p.ct=p.tc;own(1,0,TOP);own(9,0,TOP);own(5,1);hk();eq([S.phase,S.win],['over',[0]],'คอมโบปิดเกมได้')}
  {const[p,q]=C();p.combo=1;p.ct=p.tc;for(let k=0;k<9;k++){S.phase='end';S.again=false;act('next')}eq(p.combo,1,'ยังไม่หาย');for(let k=0;k<3;k++){S.phase='end';S.again=false;act('next')}eq(p.combo,0,'ไม่แกล้งใครนาน คอมโบหาย')}
  {const[p,q]=C();q.buff.mirror={v:1,till:null};give1(p,'hack');q.en=50;act('use',card('hack'));act('pick',1);eq([p.combo,p.played,q.combo],[0,1,1],'โดนสะท้อนไม่นับ คนสะท้อนได้คอมโบ')}
  {const P=[newGame(['zig','lux'].map((ch,i)=>({id:i,name:ch,ch}))),S.P][1];eq(P.map(x=>x.hand.length),[2,2],'แจกการ์ดตอนเริ่ม');eq(S.deck.length,21,'กองเหลือ 21')}}
 {/* ชนะทันที */const[p]=game(['zig','lux','vex']);own(1,0,TOP);own(9,0,TOP);own(17,0,2);p.cash=100000;at(0,17);S.phase='own';const q=S.P[1];q.cash=9e6;checkWin();eq([S.phase,last('near').o,S.near],['own',0,['0lm']],'เตือนเมื่อขาดอีกแห่ง');const n=S.fx.id;checkWin();eq(S.fx.id,n,'เตือนครั้งเดียว');act('up');eq([S.phase,S.win,S.rank[0],S.winBy.k],['over',[0],0,'lm'],'แลนด์มาร์กครบ 3 ชนะแม้จนกว่า');ok(act('next')===false,'จบแล้วเล่นต่อไม่ได้')}
 {const[p]=game(['zig','lux']);for(const t of lineOf(1))own(t,0);own(12,1);at(0,9);roll(1,2);eq(S.phase,'take','ขาดช่องเดียว');eq(almost()[0].t,12,'รู้ช่องที่ขาด');act('yes');eq([S.phase,S.win,S.winBy],['over',[0],{k:'line',s:1}],'ครองทั้งด้านด้วยการซื้อต่อ')}
 {const P=X('swap',{d:{0:9}});for(const t of lineOf(1))own(t,1);own(9,0);go();go();ok(S.phase!=='over','ยังไม่จบ');go();eq([S.phase,S.win],['over',[1]],'ครบทั้งด้านจากสลับโฉนด')}
 {eq([0,1,2,3].map(s=>lineOf(s).length),[6,5,5,5],'ที่ดินต่อด้าน')}
 {game();S.evk='x';for(let i=0;i<200;i++){S.ev=null;S.evAt=0;S.own={5:{o:0,l:0},6:{o:1,l:TOP},9:{o:1,l:0}};S.evk='x';evStart();const e=S.ev;if(e.k==='rain')ok(Object.keys(e.r).length===EVT('rain').tiles&&!e.r[LOST]&&!e.r[S.P[0].pos]&&Object.values(e.r).every(v=>v>=3000&&v<=10000&&v%1000===0),'ฝนถูกช่อง');if(e.k==='swap')eq(e.d,{0:5,1:9},'ไม่เลือกแลนด์มาร์ก')}}
 {const[p,q]=game();S.t=5*MIN;q.cash=90000;S.phase='end';act('next');eq(p.en,10,'ผู้นำไม่ได้โบนัส');S.phase='end';act('next');eq(q.en,15,'ผู้ตามท้าย +5');p.cash=q.cash;p.en=0;S.phase='end';act('next');eq(p.en,10,'เสมอไม่ได้โบนัส')}
 {const[p,q]=game();advance(20*MIN);ok(S.phase!=='over','จบเทิร์นก่อน');roll(1,2);act('card',S.cards[0]);while(S.phase!=='end'&&S.phase!=='over')act('timeout');act('next');eq(S.phase,'over','ไม่เริ่มเทิร์นใหม่')}
 {game();advance(20*MIN);S.again=true;S.phase='end';act('next');eq(S.phase,'over','หมดเวลาไม่ให้ทอยซ้ำ')}
 {const[p,q]=game();own(1,0);p.cash=92000;q.cash=100000;over();eq(S.win,[1],'เสมอทรัพย์สิน ใช้เงินสด');game();over();eq(S.win,[0,1],'เสมอหมด ชนะร่วม')}
 {game(['zig','lux'],{mins:0});advance(60*MIN);ok(!isUp()&&!isRush(),'ไม่จำกัดเวลา')}
 /* หมดเวลาตัดสินใจทุกช่วงต้องไปต่อได้ และ S แปลง JSON ได้ */
 for(let s=1;s<=60;s++){game(['zig','aegis','vex','nova','lux','hex'].slice(s%3,s%3+2+s%3),{seed:s});let k=0;while(S.phase!=='over'&&k++<4000){advance(4000);S=JSON.parse(JSON.stringify(S));if(act(s%2||R(3)?'timeout':'x')===false&&botMove()===false)throw Error('ค้างที่ '+S.phase);if(S.P.some(p=>p.cash<0||p.en<0||p.en>100||p.hand.length>CFG.hand+1))throw Error('ค่าผิด')}ok(S.phase==='over','timeout seed '+s)}}
{setSeed(5);const run=()=>{game(['zig','hex','lux'],{seed:77});while(S.phase!=='over'){advance(5000);botMove()}return JSON.stringify([S.P,S.own,S.log])};eq(run()===run(),true,'seed เดียวกันได้ผลเดิม')}
console.log(n+' ข้อ ผิด '+bad);if(bad)process.exit(1);
`,{process});
