/* ---------- กติกา (แก้ค่าเกมได้ตรงนี้) ---------- */
const SALARY=250,BAIL=100,TAX=120,STEAL=30,LV=['ระดับ 1','ระดับ 2','ระดับ 3','แลนด์มาร์ก'],RENT=[.3,.8,1.6,2.6];
const CARDS=[
{n:'ช่วยแมวลงจากต้นไม้ ชาวเมืองให้รางวัล ฿150',v:5,do:p=>gain(p,150)},
{n:'หยุดรถไฟได้ทันเวลา นายกเทศมนตรีมอบ ฿250',v:9,do:p=>gain(p,250)},
{n:'บินชนป้ายโฆษณา จ่ายค่าเสียหาย ฿100',v:-4,do:p=>pay(p,100,-1)},
{n:'หุ่นยักษ์อาละวาด ซ่อมตึกหลังละ ฿40',v:-3,do:p=>{const n=mine(S.turn).length;n?pay(p,n*40,-1):done('ไม่มีตึกให้ซ่อม รอดไป')}},
{n:'วันแฟนคลับฮีโร่ เก็บคนละ ฿60',v:6,do:p=>{let t=0;S.P.forEach((o,i)=>{if(i!==S.turn&&!o.out){const x=Math.min(60,o.cash);o.cash-=x;t+=x}});gain(p,t)}},
{n:'มีสัญญาณเรียกตัว กลับไปจุดเริ่ม',v:5,do:p=>go(p,(N-p.pos)%N||N)},
{n:'ลมพายุพัด ถอยหลัง 3 ช่อง',v:-1,do:p=>go(p,-3)},
{n:'ไล่ตามวายร้าย เดินหน้า 3 ช่อง',v:1,do:p=>go(p,3)},
{n:'โดนประตูมิติดูด ไปช่องหลุดมิติ',v:-6,do:p=>sendLost(p)},
{n:'ได้บัตรวีไอพี ค่าเช่าครั้งหน้าฟรี',v:6,do:p=>{p.vip=1;done('เก็บบัตรวีไอพีไว้แล้ว')}},
{n:'ทีมก่อสร้างอัปเกรดตึกถูกสุดให้ฟรี 1 ขั้น',v:4,do:p=>{const t=mine(S.turn).find(i=>S.own[i].l<3);if(t==null)return done('ยังไม่มีตึกให้อัปเกรด');S.own[t].l++;done(`${T[t].n} เป็น${LV[S.own[t].l]}แล้ว`)}},
{n:'ยานพร้อมออกบิน ไปที่ฐานบิน',v:7,do:p=>go(p,(FLY-p.pos+N)%N||N)}];

let S=null;
const cur=()=>S.P[S.turn],mine=i=>Object.keys(S.own).map(Number).filter(t=>S.own[t].o===i).sort((a,b)=>T[a].p-T[b].p);
const say=m=>{S.note=m;S.log.unshift(m);S.log.length=Math.min(S.log.length,8)};
const up=t=>T[t].p/2,worth=t=>T[t].p+S.own[t].l*up(t),sellv=t=>Math.round(worth(t)/2);
const net=i=>S.P[i].cash+mine(i).reduce((a,t)=>a+worth(t),0);
const buyCost=(p,t)=>Math.round(T[t].p*(p.ch==='wan'?.65:1)),upCost=(p,t)=>Math.round(up(t)*(p.ch==='oh'?.25:1));
const full=(g,i)=>T.every((x,t)=>x.g!==g||S.own[t]?.o===i);
const heat=()=>S.max?1:1+Math.max(0,S.round-15)*.15;
const rentOf=(t,p)=>{const w=S.own[t];return Math.round(T[t].p*RENT[w.l]*(full(T[t].g,w.o)?1.5:1)*(p?.ch==='mit'?.7:1)*heat()/5)*5};
const done=m=>{if(m)say(m);S.phase='end'};
const gain=(p,n)=>{p.cash+=n;done(`${p.name} ได้รับ ${f(n)}`)};
function newGame(seats,max,cash){S={gid:Date.now()+'-'+R(1e6),seq:0,P:seats.map(x=>({id:x.id,name:x.name,ch:x.ch,bot:!!x.bot,cash,pos:0,cd:0,lost:0,vip:0,out:false})),own:{},turn:R(seats.length),round:1,max,moves:0,pot:100,phase:'roll',dice:[3,5],rollId:0,dbl:0,again:false,log:[],note:'',mv:null,cards:null,debt:null};S.first=S.turn;say(`${cur().name} ได้เริ่มก่อน`)}
function sendLost(p){S.again=false;if(p.ch==='mit'){return done('ลุงนิ่มม้วนตัวหนีทัน ไม่หลุดมิติ')}
 p.pos=LOST;p.lost=1;S.mv=null;done(`${p.name} หลุดมิติ ต้องรอประตูเปิด`)}
function go(p,n){const path=[],d=n<0?-1:1;let extra='';for(let i=0;i<Math.abs(n);i++){p.pos=(p.pos+d+N)%N;path.push(p.pos);
  if(p.pos===0&&d>0){p.cash+=SALARY;extra=`ผ่านจุดเริ่ม รับ ${f(SALARY)}`;}
  if(p.ch==='sab')S.P.forEach(o=>{if(o!==p&&!o.out&&o.pos===p.pos){const x=Math.min(STEAL,o.cash);if(x){o.cash-=x;p.cash+=x;say(`${p.name} ฉก ${f(x)} จาก ${o.name}`)}}})}
 S.mv={id:S.seq+1,pid:p.id,path};if(extra)say(`${p.name} ${extra}`);land(p)}
function land(p){const i=p.pos,t=T[i],w=S.own[i];
 if(t.k==='prop'){
  const by=S.P.find(o=>o!==p&&!o.out&&o.rsv?.t===i),hit=p.rsv?.t===i;if(hit){p.rsv=null;p.vold=1}
  if(by&&!w)done(`${by.name} ส่งเกราะจอง${t.n}ไว้ ซื้อไม่ได้`);
  else if(!w){const c=buyCost(p,i);if(p.cash>=c){S.phase='buy';S.note=hit?`รวมร่างเป็น The Ziger Vold ซื้อ${t.n}แล้วอัปเกรดฟรี 2 เลเวล`:`${t.n} ยังว่าง ซื้อไหม`}else done(`${p.name} เงินไม่พอซื้อ${t.n}`)}
  else if(w.o===S.turn){const c=upCost(p,i);if(w.l<3&&p.cash>=c){S.phase='up';S.note=`${t.n}ของคุณเอง อัปเกรดเป็น${LV[w.l+1]}ไหม`}else done(`${p.name} แวะตรวจ${t.n}ของตัวเอง`)}
  else if(p.vip){p.vip=0;done(`${p.name} ใช้บัตรวีไอพี ไม่เสียค่าเช่า${t.n}`)}
  else pay(p,rentOf(i,p),w.o,'rent')}
 else if(t.k==='card'){const a=R(CARDS.length);let b=R(CARDS.length-1);if(b>=a)b++;S.cards=p.ch==='mae'?[a,b]:[a];if(p.ch==='mae')p.cash+=80;S.phase='card';S.note=p.ch==='mae'?'อ่านดวงดาว เลือกภารกิจที่ต้องการ':`${p.name} เปิดการ์ดภารกิจ`}
 else if(t.k==='tax')pay(p,TAX,-1);
 else if(t.k==='lost')sendLost(p);
 else if(t.k==='wheel'){S.phase='wheel';S.note='ยานพร้อมบิน แตะช่องไหนก็ได้เพื่อไปลง'}
 else if(t.k==='stage'){const x=S.pot;S.pot=100;gain(p,x);S.note=S.log[0]=`${p.name} คว้ารางวัลกองกลาง ${f(x)}`}
 else done(`${p.name} แวะพักที่จุดเริ่ม`)}
function pay(p,amt,to,kind){
 if(p.cash>=amt){p.cash-=amt;if(to>=0)S.P[to].cash+=amt;else S.pot+=amt;S.debt=null;
  done(to>=0?`${p.name} จ่ายค่าเช่า ${f(amt)} ให้ ${S.P[to].name}`:`${p.name} จ่าย ${f(amt)} เข้ากองกลาง`);
  if(kind==='rent'&&p.ch==='kim'&&p.cash>=Math.round(worth(p.pos)*1.5))S.phase='take';return}
 const all=mine(S.turn).reduce((a,t)=>a+sellv(t),p.cash);
 if(all>=amt){S.debt={amt,to,kind};S.phase='debt';S.note=`ต้องจ่าย ${f(amt)} แต่เงินไม่พอ แตะตึกของคุณเพื่อขายคืนครึ่งราคา`;return}
 if(to>=0)S.P[to].cash+=all;else S.pot+=all;mine(S.turn).forEach(t=>delete S.own[t]);p.cash=0;p.out=true;p.rsv=null;S.again=false;S.debt=null;done(`${p.name} ล้มละลาย ออกจากงาน`);
 if(S.P.filter(x=>!x.out).length<2)over()}
function over(){S.phase='over';S.rank=S.P.map((_,i)=>i).sort((a,b)=>(S.P[a].out-S.P[b].out)||net(b)-net(a));say(`${S.P[S.rank[0]].name} ครองเมือง Meridian`)}
function next(){do{S.turn=(S.turn+1)%S.P.length;if(S.turn===S.first)S.round++}while(cur().out);S.P.forEach(o=>o.vold=0);
 if(S.max&&S.round>S.max){S.round=S.max;return over()}
 const p=cur();p.cd=Math.max(0,p.cd-1);if(p.rsv&&--p.rsv.left<=0)p.rsv=null;S.dbl=0;S.again=false;S.phase=p.lost?'lost':'roll';S.note=p.lost?'ยังติดอยู่ในมิติ จะรอหรือจ่ายค่าเปิดประตู':`ตาของ ${p.name}`}
/* ทุกการกระทำในเกมผ่านฟังก์ชันนี้จุดเดียว */
function act(a,v){const p=cur(),i=p.pos,t=T[i],ph=S.phase;
 if(a==='roll'&&ph==='roll'){const d=[1+R(6),1+R(6)];S.dice=d;S.rollId++;S.again=d[0]===d[1];if(S.again)S.dbl++;
  if(S.dbl===3&&p.ch!=='mit'){say('แต้มคู่ 3 ครั้งติด เร็วจนหลุดมิติ');sendLost(p)}else{if(S.dbl>=3)S.again=false;say(`${p.name} ทอยได้ ${d[0]+d[1]}${S.again?' แต้มคู่ ได้ทอยอีก':''}`);go(p,d[0]+d[1])}}
 else if(a==='skill'&&ph==='roll'&&!p.cd&&(p.ch==='wai'||p.ch==='maya')){S.phase=p.ch==='wai'?'pick':'swap';S.note=p.ch==='wai'?'จะเดินกี่ช่อง':'สลับตำแหน่งกับใคร'}
 else if(a==='skill'&&ph==='roll'&&!p.cd&&p.ch==='zig'){S.phase='reserve';S.note='แตะตึกว่างที่จะส่งเกราะไปจอง'}
 else if(a==='tile'&&ph==='reserve'&&canReserve(v)){p.rsv={t:v,left:4};p.cd=6;S.phase='roll';say(`${p.name} ส่งเกราะไปจอง${T[v].n}`)}
 else if(a==='back'&&(ph==='pick'||ph==='swap'||ph==='reserve')){S.phase='roll';S.note=`ตาของ ${p.name}`}
 else if(a==='pick'&&ph==='pick'){p.cd=5;S.dice=[v,0];S.again=false;say(`${p.name} ใช้สปีดบูสต์ เดิน ${v} ช่อง`);go(p,v)}
 else if(a==='swap'&&ph==='swap'&&S.P[v]&&!S.P[v].out&&v!==S.turn){const o=S.P[v];[p.pos,o.pos]=[o.pos,p.pos];const x=Math.min(150,o.cash);o.cash-=x;p.cash+=x;p.cd=4;S.mv=null;S.phase='roll';say(`${p.name} สลับที่กับ ${o.name} เก็บค่าผ่านมิติ ${f(x)}`)}
 else if(a==='yes'&&ph==='buy'){p.cash-=buyCost(p,i);S.own[i]={o:S.turn,l:p.vold?2:0};done(`${p.name} ซื้อ${t.n}${full(t.g,S.turn)?` ครบชุด${GN[t.g]} ค่าเช่า ×1.5`:''}`)}
 else if(a==='yes'&&ph==='up'){p.cash-=upCost(p,i);S.own[i].l++;done(`${p.name} อัปเกรด${t.n}เป็น${LV[S.own[i].l]}`)}
 else if(a==='yes'&&ph==='take'){const c=Math.round(worth(i)*1.5),w=S.own[i];p.cash-=c;S.P[w.o].cash+=c;say(`${p.name} เหมา${t.n}จาก ${S.P[w.o].name}`);w.o=S.turn;done()}
 else if(a==='no'&&['buy','up','take','wheel'].includes(ph))done(ph==='wheel'?`${p.name} จอดยานพักก่อน`:`${p.name} ไม่${ph==='up'?'อัปเกรด':'ซื้อ'}`);
 else if(a==='tile'&&ph==='wheel'&&v!==FLY){say(`${p.name} บินไปลง${T[v].n}`);go(p,(v-i+N)%N)}
 else if(a==='card'&&ph==='card'&&S.cards.includes(v)){S.cards=null;say(`${p.name}: ${CARDS[v].n}`);CARDS[v].do(p)}
 else if(a==='bail'&&ph==='lost'&&p.cash>=BAIL){p.cash-=BAIL;S.pot+=BAIL;p.lost=0;S.phase='roll';say(`${p.name} เปิดประตูมิติ กลับมาแล้ว`)}
 else if(a==='stay'&&ph==='lost'){p.lost=0;done(`${p.name} นั่งรอ 1 เทิร์น`)}
 else if(a==='tile'&&ph==='debt'&&S.own[v]?.o===S.turn){p.cash+=sellv(v);say(`${p.name} ขาย${T[v].n}ได้ ${f(sellv(v))}`);delete S.own[v];const d=S.debt;if(p.cash>=d.amt)pay(p,d.amt,d.to,d.kind);else S.note=`ยังขาดอีก ${f(d.amt-p.cash)} แตะตึกเพื่อขายต่อ`}
 else if(a==='auto'&&ph==='debt'){while(S.phase==='debt')act0('tile',mine(S.turn)[0]);}
 else if(a==='next'&&ph==='end'){if(S.again&&!p.out){S.again=false;S.phase='roll';S.note=`${p.name} ได้ทอยอีกครั้ง`}else next()}
 else return false;
 return true}
const canReserve=v=>T[v].g&&!S.own[v]&&!S.P.some(o=>o.rsv?.t===v);
const act0=act;
function botMove(){const p=cur(),c=p.cash,i=p.pos;
 const val=t=>{const x=T[t],w=S.own[t];if(x.k==='prop')return !w?(c>=buyCost(p,t)+80?x.p:0):w.o===S.turn?(w.l<3&&c>upCost(p,t)+100?x.p*1.1:20):-rentOf(t,p);return{wheel:200,stage:S.pot,card:40,start:200,tax:-120,lost:-150}[x.k]};
 switch(S.phase){
 case'roll':if(!p.cd&&p.ch==='wai'){const b=[1,2,3,4,5,6].sort((a,z)=>val((i+z)%N)-val((i+a)%N))[0];if(val((i+b)%N)>150){act('skill');return act('pick',b)}}
  if(!p.cd&&p.ch==='maya'&&R(3)===0){const o=S.P.map((x,k)=>k).filter(k=>k!==S.turn&&!S.P[k].out);act('skill');return act('swap',o[R(o.length)])}
  if(!p.cd&&p.ch==='zig'){const b=[7,8,6,9,5,10,4].map(d=>(i+d)%N).find(k=>canReserve(k)&&c>=buyCost(p,k)+60);if(b!=null){act('skill');return act('tile',b)}}
  return act('roll');
 case'pick':return act('pick',1+R(6));case'swap':case'reserve':return act('back');
 case'buy':return act(c-buyCost(p,i)>=60?'yes':'no');case'up':return act(c-upCost(p,i)>=150?'yes':'no');case'take':return act(c-Math.round(worth(i)*1.5)>=250?'yes':'no');
 case'wheel':{const b=T.map((_,k)=>k).filter(k=>k!==FLY&&k!==LOST).sort((a,z)=>val(z)-val(a))[0];return act('tile',b)}
 case'card':return act('card',[...S.cards].sort((a,b)=>CARDS[b].v-CARDS[a].v)[0]);
 case'lost':return act(c>600?'bail':'stay');case'debt':return act('auto');case'end':return act('next')}}
