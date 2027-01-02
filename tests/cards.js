/* ตรวจระบบการ์ดทั้ง 20 ใบกับการ์ดฮีโร่: node tests/cards.js */
const load=require('./load');
load(`
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('  ผิด:',m)}},eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+' ได้ '+JSON.stringify(a)+' ควรเป็น '+JSON.stringify(b));
const game=(chs=['zig','lux'],seed=1)=>{setSeed(seed);newGame(chs.map((ch,i)=>({id:'x'+i,name:ch,ch})),20,100000);S.turn=S.first=0;S.P.forEach(p=>{p.tc=0;p.hand=[];p.en=50});cur().tc=1;return S.P};
const own=(t,o,l=0)=>S.own[t]={o,l},at=(i,pos)=>S.P[i].pos=pos,last=k=>S.fxs.findLast(x=>x.k===k),use=(id,x={})=>act('use',{id,...x}),go1=(id,x)=>{S.P[1].hand=[];return use(id,x)},nx=()=>{S.phase='end';S.again=false;act('next')};
/* ให้ตัวสุ่มคืนค่านี้ตามลำดับ (0–1) */const rig=(l,fn)=>{const o=RNG;l=[...l];RNG=()=>l.length?l.shift():.5;try{return fn()}finally{RNG=o}},roll=(a,b)=>rig([(a-1)/6+.01,(b-1)/6+.01],()=>act('roll'));
/* ค่าสุ่มที่ k จาก c ค่า */const nth=(k,c)=>(k+.5)/c;
const sect=s=>console.log(s);

sect('ทะเบียนการ์ด');
{eq([CARDS.length,new Set(CARDS.map(c=>c.id)).size,new Set(CARDS.map(c=>c.nameTh)).size],[20,20,20],'20 ใบไม่ซ้ำ');eq(Object.values(CATS).reduce((a,c)=>a+c.rate,0),100,'โอกาสรวม 100');
 for(const c of CARDS){for(const k of['id','name','nameTh','category','description','targetType','effectType','canBeCountered','maxUsesPerGame','iconAsset','effectAsset'])ok(c[k]!==undefined,c.id+' ขาด '+k);ok(!/[{}]|undefined|NaN/.test(c.d),'คำอธิบาย '+c.id+' '+c.d);if(c.targetType!=='react'&&c.targetType!=='rent')ok(EFF[c.effectType],'ไม่มีผลของ '+c.id)}
 for(const k in HCARD)ok(EFF[HCARD[k].effectType]&&HCARD[k].d&&HCARD[k].targetType,'การ์ดฮีโร่ '+k);
 for(const r of[...CARDS,...Object.values(HCARD)].map(c=>c.randomRange).filter(Boolean)){const s=new Set;for(let i=0;i<3000;i++){const v=rollR(r);ok(v>=r.min&&v<=r.max&&(v-r.min)%r.step===0,'ค่าสุ่มนอกช่วง '+v);s.add(v)}eq(s.size,(r.max-r.min)/r.step+1,'ออกครบทุกค่า')}}

sect('แจกและจั่ว');
{setSeed(3);for(let i=0;i<60;i++){newGame(['zig','lux','vex','hex'].map(ch=>({id:ch,name:ch,ch})));ok(S.P.every(p=>p.hand.length===1&&['move','attack','trap'].includes(CARD[p.hand[0]].category)&&p.en===100),'เริ่มได้การ์ดแกล้ง 1 ใบ และการ์ดฮีโร่พร้อมใช้');}
 const[p]=game(),c={};for(let i=0;i<20000;i++){const k=CARD[drawId(p)].category;c[k]=(c[k]||0)+1}for(const k in CATS)ok(Math.abs(c[k]/200-CATS[k].rate)<1.5,'โอกาสหมวด '+k+' '+c[k]/200);
 p.leg=1;for(let i=0;i<2000;i++)if(CARD[drawId(p)].category==='legend')ok(false,'ใช้ตำนานแล้วต้องไม่ได้อีก');
 game();roll(1,2);eq([S.P[0].hand.length,S.phase],[1,'end'],'กล่องสมบัติให้ 1 ใบ');ok(last('draw')&&!('n' in last('draw')&&CARD[last('draw').n]),'ไม่บอกว่าใบไหน');ok(!CARDS.some(c=>S.log.join().includes(c.nameTh)),'ข้อความไม่บอกว่าใบไหน');
 {const[p]=game();p.hand=['legs','bomb','shut'];roll(1,2);eq([S.phase,p.hand.length],['discard',4],'ใบที่ 4 ต้องทิ้ง');ok(act('drop','hope')===false||p.hand.length===3,'ทิ้งใบที่ไม่มีไม่ได้');if(S.phase==='discard')act('drop','legs');eq([S.phase,p.hand.length],['end',3],'เหลือ 3')}}

sect('ใช้กี่ใบก็ได้ ทุกช่วงของเทิร์น');
{const[p,q]=game();own(5,1,1);p.hand=['thief','drain','legs','thief'];S.P[1].atk=-9;ok(['thief','drain','legs','thief'].every(k=>go1(k,{o:1})),'ลง 4 ใบติด');eq([p.hand.length,S.phase,p.combo],[CFG.card.hand,'roll',4],'ยังทอยต่อได้ และ HIT จั่วเติมมือ');
 for(const ph of['lost','roll','buy','own','take','station','wheel','end']){const[p,q]=game();own(5,ph==='own'?0:1,0);at(0,5);S.phase=ph;if(ph==='lost')p.lost=1;S.note='เดิม';p.hand=['thief'];ok(use('thief',{o:1}),'ใช้ในช่วง '+ph);eq(S.phase,ph,'กลับมาช่วงเดิม '+ph)}
 {const[p,q]=game();p.hand=['thief'];ok(use('thief',{o:0})===false&&use('thief',{o:7})===false&&use('thief')===false&&use('bomb',{t:5})===false&&act('use')===false&&act('use',{id:'__proto__'})===false,'เป้าผิดหรือไม่มีการ์ด');eq([p.hand.length,p.cash],[1,100000],'ไม่หักอะไร');ok(use('thief',{o:1}),'ครั้งแรก');ok(use('thief',{o:1})===false,'กดซ้ำไม่ได้ผลซ้ำ');eq(S.fxs.filter(x=>x.k==='use').length,1,'สุ่มครั้งเดียว')}
 {const[p,q]=game();const k=perTarget();eq(k,rivals().length>1?CFG.card.perTarget:CFG.card.duelTarget,'ลิมิตตามจำนวนคน');for(let i=0;i<k;i++){p.hand=['thief'];ok(go1('thief',{o:1}),'ยังใส่ได้')}p.hand=['legs'];ok(rivals().length>1||!cardOk(p,'legs')&&whyNot(p,'legs').includes(k+' ครั้ง'),'เกินลิมิตไม่ได้');ok(act('use',{id:'legs',o:1})===false,'โจมตีคนเดิมเกินลิมิตไม่ได้');S.P.slice(1).forEach(()=>nx());nx();ok(cardOk(p,'legs'),'รอบใหม่นับใหม่')}
 {const[p,q]=game();q.hand=['thief'];ok(whyNot(q,'thief')&&S.turn===0,'ไม่ใช่ตาตัวเองใช้ไม่ได้')}}

sect('เคลื่อนที่');
{for(let v=1;v<=6;v++){const[p,q]=game();at(1,20);const pr=T[20-v].k==='prop';if(pr)own(20-v,0,1);const c=q.cash,r=pr?rentOf(20-v,q):0;p.hand=['reverse'];rig([nth(v-1,6)],()=>use('reverse',{o:1}));eq(q.pos,20-v,'ย้อนศร '+v);if(pr)eq([q.cash,p.cash],[c-r,100000+r],'จ่ายค่าเช่าช่องที่ไปหยุด');eq(last('use').v,v,'เก็บค่าที่สุ่มไว้ให้หน้าจอ')}
 {const[p,q]=game();at(1,2);p.hand=['reverse'];rig([nth(3,6)],()=>use('reverse',{o:1}));eq([q.pos,q.cash],[30,90000],'ผ่านจุดเริ่มไม่ได้เงิน เจอสถานีพลัง')}
 {const[p,q]=game(['zig','lux','vex']);at(0,4);at(1,9);at(2,12);p.hand=['swap'];ok(use('swap'),'ไม่ต้องเลือกเป้า');const o=last('swap').o;eq([p.pos,S.P[o].pos,p.cash],[o===1?9:12,4,100000],'สลับที่ ไม่ได้เงินจุดเริ่ม');eq(S.phase,'roll','ยังทอยได้')}
 {const[p,q]=game();at(0,5);at(1,9);S.phase='buy';p.hand=['swap'];use('swap');eq(S.phase,'end','ย้ายออกจากช่องที่กำลังซื้อ ถือว่าจบช่องนั้น')}
 for(let v=1;v<=3;v++){const[p,q]=game();p.hand=['legs','legs'];rig([nth(v-1,3)],()=>use('legs',{o:1}));ok(!cardOk(p,'legs'),'สถานะเดิมไม่ซ้อน');nx();at(1,9);roll(1,3);eq([q.pos,q.buff.legs],[9+Math.max(1,4-v),undefined],'แต้มลด '+v);}
 {const[p,q]=game();p.hand=['legs'];rig([.99],()=>use('legs',{o:1}));nx();at(1,9);roll(1,1);eq(q.pos,10,'เหลืออย่างน้อย 1')}
 for(const[d,z]of[[1,.9],[-1,.1]])for(let v=4;v<=8;v++){const[p,q]=game();at(1,12);p.hand=['hole'];rig([nth(v-4,5),z],()=>use('hole',{o:1}));eq(q.pos===LOST&&q.lost?LOST:q.pos,12+d*v,'หลุมดำ '+d*v)}
 {const[p,q]=game();at(1,12);p.hand=['reverse'];rig([nth(3,6)],()=>use('reverse',{o:1}));eq([q.pos,q.lost],[8,1],'ตกหลุดมิติ');ok(!cardOk(p,'reverse'),'คนหลุดมิติย้ายไม่ได้')}
 {const[p,q]=game();at(1,19);S.pot=30000;p.hand=['reverse'];rig([nth(2,6)],()=>use('reverse',{o:1}));eq([q.cash,S.pot],[130000,8000],'พาไปหอรางวัล เขาได้เงิน')}
 {const[p,q]=game();at(1,12);p.hand=['reverse'];rig([nth(0,6)],()=>use('reverse',{o:1}));eq(q.hand.length,2,'กล่องสมบัติให้การ์ดเขา 1 ใบ กับการ์ดแค้น 1 ใบ')}
 {const[p,q]=game();own(5,0,3);q.cash=1000;at(1,6);p.hand=['reverse'];rig([.01],()=>use('reverse',{o:1}));eq([q.cash,q.out,S.phase],[0,false,'roll'],'จ่ายเท่าที่มี ไม่ล้มละลายนอกเทิร์น')}}

sect('โจมตี');
{for(const[z,v]of[[0,3000],[.999,15000]]){const[p,q]=game();p.hand=['thief'];rig([z],()=>use('thief',{o:1}));eq([p.cash,q.cash],[100000+v,100000-v],'ขโมย '+v)}
 {const[p,q]=game();q.cash=2000;p.hand=['thief'];use('thief',{o:1});eq([p.cash,q.cash],[102000,0],'ไม่เกินเงินที่มี')}
 {const[p,q]=game();own(5,1,2);own(6,1,3);own(7,1,0);p.hand=['crash'];eq(targets(p,CARD.crash).tiles,[5],'LV1 กับแลนด์มาร์กไม่ได้');rig([.99],()=>use('crash',{t:5}));eq(S.own[5],{o:1,l:0},'ลด 2 ขั้น เจ้าของเดิม');own(5,1,1);p.hand=['crash'];rig([.99],()=>use('crash',{t:5}));eq(S.own[5].l,0,'ไม่ต่ำกว่า LV1')}
 for(const[z,v]of[[0,1],[.99,2]]){const[p,q]=game();own(5,1);p.hand=['shut'];rig([z],()=>use('shut',{t:5}));for(let k=0;k<v*2-1;k++){nx();ok(isOff(5),'ยังปิด')}nx();ok(!isOff(5),'เปิดหลัง '+v+' รอบ')}
 for(const[z,v]of[[0,10],[.99,30]]){const[p,q]=game();p.hand=['drain'];rig([z],()=>use('drain',{o:1}));eq([p.en,q.en],[50+v,50-v],'ดูดพลัง '+v)}
 {const[p,q]=game();q.en=5;p.en=99;p.hand=['drain'];use('drain',{o:1});eq([p.en,q.en],[100,0],'อยู่ในช่วง 0–100')}}

sect('กับดัก');
{const P=(id,chs)=>{const P=game(chs);P[0].hand=[id];ok(use(id,{t:5}),'วาง '+id);P[0].hand=[];nx();at(1,2);return P};
 {const[p,q]=game();p.hand=['bomb','ice','net'];for(const t of[0,8,16,24])ok(use('bomb',{t})===false,'ห้ามวางมุม '+t);ok(use('bomb',{t:5})&&use('ice',{t:5})===false&&use('ice',{t:6}),'ช่องละอัน');ok(use('net',{t:7})===false&&/2 อัน/.test(whyNot(p,'net')),'ไม่เกิน 2 อันต่อคน');at(0,2);roll(1,2);eq([p.cash,Object.keys(S.trap).length],[100000,2],'กับดักตัวเองไม่มีผล')}
 {const[p,q]=P('bomb');const k=S.pot;rig([.01,.2,.99],()=>act('roll'));eq([q.cash,S.pot-k,S.trap,S.phase],[85000,15000,{},'buy'],'ระเบิด 15000 เข้ากองกลาง แล้วเล่นช่องต่อ')}
 {const[p,q]=P('bomb');q.cash=3000;roll(1,2);eq(q.cash,0,'เสียไม่เกินเงินที่มี')}
 for(let v=1;v<=5;v++){const[p,q]=P('ice');own(5+v,0,1);rig([.01,.2,nth(v-1,5)],()=>act('roll'));if(5+v!==8)eq([q.pos,S.trap],[5+v,{}],'ลื่นไป '+v);else eq(q.lost,1,'ลื่นลงหลุดมิติ')}
 {const[p,q]=P('ice');own(6,0);rig([.01,.2,.01],()=>act('roll'));eq(q.cash,100000-3600,'จ่ายค่าเช่าช่องใหม่ (ในเทิร์นตัวเองจ่ายปกติ)')}
 {const[p,q]=P('portal');own(5,0,3);rig([.01,.2,.99],()=>act('roll'));ok(q.pos===31&&S.phase==='buy','ไปช่องสุ่ม เจอผลช่องใหม่ ไม่ได้เงินจุดเริ่ม');eq(q.cash,100000,'ไม่ได้เงิน')}
 for(const[z,v]of[[0,1],[.99,2]]){const[p,q]=P('net');q.en=100;rig([.01,.2,z],()=>act('roll'));ok(!cardOk(q,'hero')&&/ตาข่าย/.test(whyNot(q,'hero')),'โดนตาข่าย');q.en=100;for(let k=0;k<v;k++){nx();nx();q.en=100;ok(!cardOk(q,'hero'),'ยังโดน เทิร์น '+(k+1));ok(S.phase==='roll'||S.phase==='lost','ยังทอยได้')}nx();nx();q.en=100;ok(cardOk(q,'hero'),'หลุดหลัง '+v+' เทิร์น')}
 {const[p]=game();p.hand=['bomb'];use('bomb',{t:5});for(let k=0;k<5;k++)nx();ok(S.trap[5],'ยังอยู่ในรอบที่ 3');nx();ok(!S.trap[5],'หมดอายุหลัง 3 รอบ')}
 /* ต่อเนื่องไม่เกิน 2 ทอด */
 {const[p,q]=game();p.hand=['ice','ice'];use('ice',{t:11});use('ice',{t:12});S.trap[13]={n:'ice',by:0,till:99};at(1,12);p.hand=['reverse'];rig([.01,.01,.01],()=>use('reverse',{o:1}));eq([q.pos,Object.keys(S.trap)],[12,['12','13']],'ย้อนศร → ลื่น แล้วหยุด ไม่วนต่อ')}
 {const[p,q]=game();for(let t=0;t<32;t++)if(t%8)S.trap[t]={n:t%2?'ice':'portal',by:0,till:99};nx();at(1,2);roll(1,2);ok(S.phase!=='run'&&!S.q.length,'กับดักเต็มกระดานก็ไม่วนไม่จบ')}}

sect('ตอบโต้');
{const A=(id,x,h,z=[.99])=>{const P=game();own(5,1,2);own(9,0,2);P[0].hand=[id];P[1].hand=h;rig(z,()=>use(id,x));return P};
 {const[p,q]=A('thief',{o:1},['shield']);eq([S.phase,actor(),S.react.v,q.cash,p.hand.length],['react',1,15000,100000,0],'ถามคนโดนก่อน ผลยังไม่เกิด');ok(act('roll')===false&&use('thief',{o:1})===false&&act('counter','reflect')===false&&act('counter','vip')===false,'ทำอย่างอื่นไม่ได้');ok(act('counter','shield'),'โล่');eq([q.cash,q.hand.length,S.phase,S.turn,p.combo],[100000,0,'roll',0,0],'กันได้ การ์ดหาย กลับมาตาเดิม ไม่นับคอมโบ');ok(act('counter','shield')===false,'กดซ้ำไม่ได้')}
 {const[p,q]=A('thief',{o:1},['shield']);S=JSON.parse(JSON.stringify(S));act('timeout');eq([S.P[1].cash,S.P[1].hand[0],S.phase],[85000,'shield','roll'],'หมดเวลา = ไม่ใช้ โดนตามปกติ');eq(S.P[1].hand.length,2,'ได้การ์ดแค้น')}
 {const[p,q]=A('thief',{o:1},['reflect']);act('counter','reflect');eq([p.cash,q.cash],[85000,115000],'สะท้อนด้วยผลสุ่มเดียวกัน')}
 {const P=game();P[0].hand=['thief','reflect','shield'];P[1].hand=['reflect'];rig([0],()=>use('thief',{o:1}));act('counter','reflect');eq([S.phase,P[0].cash,P[0].hand.length],['roll',97000,2],'สะท้อนซ้ำไม่ได้')}
 {const[p,q]=A('crash',{t:5},['reflect']);act('counter','reflect');eq([S.own[5].l,S.own[9].l],[2,0],'ใส่ตึก สะท้อนไปตึกแพงสุดของคนใช้')}
 {const P=game();at(0,20);at(1,12);P[0].hand=['reverse'];P[1].hand=['reflect'];rig([.01],()=>use('reverse',{o:1}));act('counter','reflect');eq([P[0].pos,P[1].pos,S.phase],[19,12,'roll'],'สะท้อนย้อนศร คนใช้ถอยเอง แล้วทอยต่อได้')}
 {const P=game();at(0,9);P[0].hand=['reverse'];P[1].hand=['reflect'];rig([.01],()=>use('reverse',{o:1}));act('counter','reflect');eq([P[0].lost,S.phase],[1,'end'],'สะท้อนจนคนใช้หลุดมิติ จบเทิร์น')}
 {const[p,q]=A('swap',{},['reflect']);eq(S.phase,'roll','สลับมิติสะท้อนไม่ได้ ไม่ต้องถาม')}
 {const P=game();P[0].hand=['bomb'];use('bomb',{t:5});nx();at(1,2);P[1].hand=['shield','reflect'];roll(1,2);eq([S.phase,S.react.opts,S.react.kind],['react',['shield'],'trap'],'กันกับดัก');act('counter','shield');eq([P[1].cash,S.trap,S.phase],[100000,{},'buy'],'ไม่โดน กับดักหาย แล้วซื้อช่องได้')}
 {const P=game();own(5,0,1);P[0].hand=['bomb'];use('bomb',{t:5});nx();at(1,2);P[1].hand=['shield','vip'];rig([.01,.2],()=>act('roll'));rig([0],()=>act('pass'));eq(S.react?.kind,'rent','โดนระเบิดแล้วถามค่าเช่าต่อ');rig([0],()=>act('counter','vip'));eq(P[1].cash,100000-5000-4400,'ระเบิด 5000 แล้วค่าเช่าลด 50%');eq(S.phase,'take','ซื้อต่อได้ตามปกติ')}
 for(const[z,c]of[[0,4400],[.99,0]]){const P=game();own(5,1,1);at(0,2);P[0].hand=['vip'];roll(1,2);eq([S.phase,actor()],['react',0],'ถามก่อนจ่าย');rig([z],()=>act('counter','vip'));eq([P[0].cash,P[1].cash],[100000-c,100000+c],'VIP')}
 {const P=game();own(5,1,1);at(0,2);P[0].hand=['vip'];roll(1,2);act('pass');eq([P[0].cash,P[0].hand.length],[91200,1],'ไม่ใช้ก็จ่ายเต็ม')}
 {const P=game();own(19,0,1);at(1,20);P[0].hand=['reverse'];P[1].hand=['vip'];rig([.01],()=>use('reverse',{o:1}));eq([S.react.o,S.react.kind],[1,'rent'],'ใช้ VIP นอกเทิร์นได้');rig([0],()=>act('counter','vip'));eq([P[1].cash,S.phase,S.turn],[100000-8400,'roll',0],'กลับไปตาเดิม')}
 {const[p,q]=game();own(5,0);p.hand=['recover'];ok(!cardOk(p,'recover'),'ไม่มีผลร้าย ใช้ไม่ได้');p.buff.legs={v:2,till:null};p.buff.net={v:1,till:9};S.own[5].off=99;p.cash=50;use('recover');eq([p.buff,isOff(5),p.cash],[{},false,50],'ล้างหมด ไม่คืนเงิน')}}

sect('ตำนาน');
{{const[p,q]=game();p.hand=['time','hope'];rig([.99],()=>use('time'));ok(/เกมละ 1/.test(whyNot(p,'hope')),'ตำนานเกมละ 1 ใบ');nx();eq([S.turn,S.xt],[0,1],'เทิร์นพิเศษ 1');p.leg=0;ok(/เทิร์นพิเศษ/.test(whyNot(p,'hope')),'ใช้ตำนานในเทิร์นพิเศษไม่ได้');nx();eq(S.turn,0,'เทิร์นพิเศษ 2');nx();eq([S.turn,S.xt,S.round],[1,0,1],'แล้วถึงตาคนถัดไป ไม่ข้ามใคร')}
 {const[p]=game();p.hand=['time'];rig([0],()=>use('time'));S.ev={k:'reverse',q:[0,1]};nx();eq(S.ev.q,[0,1],'เทิร์นพิเศษไม่กินคิวเหตุการณ์');nx();eq([S.ev.q,S.turn],[[1],1],'จบจริงค่อยนับ')}
 {const[p]=game();p.hand=['destiny'];S.phase='end';ok(!cardOk(p,'destiny'),'ใช้หลังทอยไม่ได้');S.phase='roll';use('destiny');eq([S.phase,S.sets.length],['sets',3],'3 ชุด');ok(act('set',3)===false&&act('roll')===false,'เลือกนอกชุดไม่ได้');const d=S.sets[2];act('set',2);eq([S.dice,p.pos%32!==0],[d,true],'เดินตามชุดที่เลือก');eq(S.sets,null,'ใช้แล้วหมด')}
 {const[p,q]=game();own(5,1,1);own(6,1,3);p.hand=['empire'];eq(targets(p,CARD.empire).tiles,[5],'แลนด์มาร์กไม่ได้');rig([.99],()=>use('empire',{t:5}));eq([S.own[5],p.cash,q.cash],[{o:0,l:1},100000-21840,121840],'130% พร้อมเลเวลเดิม เจ้าของได้เงิน');const[a]=game();own(5,1,1);a.cash=21000;a.hand=['empire'];ok(!cardOk(a,'empire'),'เงินต้องพอราคาสูงสุด')}
 {const[p,q]=game();p.hand=['hope'];ok(!cardOk(p,'hope'),'เสมอกันใช้ไม่ได้');q.cash=150000;rig([.99,.99],()=>use('hope'));eq([p.cash,p.en],[130000,90],'+30000 +40')}}

sect('การ์ดฮีโร่');
{const H=(ch,x,pre,z=[.5])=>{const P=game([ch,'lux','vex']);P[0].en=100;pre?.(P);const r=rig(z,()=>use('hero',x));return[r,...P]};
 {const[r,p,q]=H('zig',{t:5},()=>{own(5,1,2);own(9,0,1);own(10,0)});eq([r,S.own[5].l,S.own[9].l,S.own[10].l,p.en,p.cash],[true,1,2,0,0,100000],'ZIG ทุบแล้วตึกเราขึ้น');ok(/พลัง 100/.test(whyNot(p,'hero')),'พลังหมด บอกเหตุผล')}
 {const[r]=H('zig',{t:5},()=>own(5,1));ok(r&&S.own[5].l===0&&isOff(5),'LV1 ปิด 1 รอบ');const[x]=H('zig',{t:5},()=>own(5,1,3));ok(!x,'แลนด์มาร์กไม่โดน')}
 {const[r,p,q]=H('aegis',{o:1},()=>{own(5,0,1);own(6,0)});eq([p.cash,q.cash],[108800,91200],'AEGIS เก็บค่าเช่าตึกแพงสุด');const[x]=H('aegis',{o:1});ok(!x,'ไม่มีตึกใช้ไม่ได้')}
 {const[r,p,q]=H('vex',{t:5},()=>own(5,1,1));eq([S.own[5].o,S.own[5].l,p.cash],[0,1+HERO.vex.up,100000-Math.round(16800*HERO.vex.v)],'VEX ซื้อแล้วเพิ่มขั้น')}
 {const[r,p,q]=H('nova',{o:1,to:5},()=>own(5,0,2));eq([q.pos,p.cash,q.cash],[5,118000,82000],'NOVA ส่งไปจ่ายค่าเช่า');const[x]=H('nova',{o:1});ok(!x,'ต้องเลือกช่อง')}
 {const[r,p,a,b]=H('lux',{},null,[.99]);eq([p.cash,a.cash,b.cash],[100000+2*HERO.lux.max,100000-HERO.lux.max,100000-HERO.lux.max],'LUX เก็บทุกคน ไม่เกินเพดาน');const P=game(['lux','zig','vex']);P[0].en=100;P[1].hand=['shield'];rig([0],()=>use('hero'));eq(S.react.o,1,'คนมีโล่ตอบโต้ได้');act('counter','shield');eq([P[1].cash,P[2].cash,S.phase],[100000,90000,'roll'],'กันเฉพาะคนที่ใช้โล่')}
 {const[r,p,q]=H('hex',{t:5},()=>own(5,1,1),[.4,.4,.2,.5]);eq([S.own[5].o,S.duel.win],[0,true],'HEX ดวลชนะหรือเสมอได้ตึก')}
 {const P=game(['nova','lux']);P[0].en=100;P[1].hand=['reflect'];use('hero',{o:1,to:5});eq(S.phase,'roll','การ์ดฮีโร่สะท้อนไม่ได้')}}

sect('โหมดทดสอบ');
{const[p]=game();ok(act('debug','hope')===false,'เกมปกติหยิบการ์ดไม่ได้');S.debug=1;for(const c of CARDS)ok(act('debug',c.id)&&p.hand.at(-1)===c.id&&p.hand.length<=3,'หยิบ '+c.id)}

sect('สุ่มเล่นมั่ว');
{for(let s=1;s<=80;s++){game(['zig','aegis','vex','nova','lux','hex'].slice(s%3,s%3+2+s%3),s);S.P.forEach(p=>p.en=100);let k=0;while(S.phase!=='over'&&k++<6000){advance(3000);S=JSON.parse(JSON.stringify(S));const before=JSON.stringify(S.P.map(p=>p.hand.length)),p=cur(),l=S.phase==='react'?[]:usable(p),id=l[R(l.length)];let done=false;
   if(id&&R(2)){const c=id==='hero'?HCARD[p.ch]:CARD[id],a=targets(p,c),t=p.turn;done=act('use',{id,o:a?.players?.[R(a.players.length||1)],t:a?.tiles?.[R(a.tiles.length||1)],to:a?.dest?.[R(a.dest.length)]})}
   else if(S.phase==='react'&&R(2))done=act('counter',S.react.opts[0]);if(!done)act('timeout');
   if(S.P.some(p=>p.cash<0||!Number.isInteger(p.cash)||p.en<0||p.en>100||p.hand.length>CFG.card.hand+2||p.leg>1)||S.q.length&&S.phase!=='react'&&S.phase!=='over'||S.phase==='run'||Object.keys(S.trap).some(t=>t%8===0)||S.P.some((_,i)=>myTraps(i)>CFG.card.traps))throw Error('ค่าผิด seed '+s+' '+S.phase+JSON.stringify([S.P,S.q,S.log.slice(0,4)]))}ok(S.phase==='over','จบเกม seed '+s)}}
console.log(n+' ข้อ ผิด '+bad);if(bad)process.exit(1);
`,{process});
