/* ---------- บอท ---------- เลือกหนึ่งการกระทำต่อครั้งแล้วส่งผ่าน act() เหมือนคนเล่น */
const botMove=(()=>{const HOLD=3000;
const top=(l,fn)=>l.reduce((b,x)=>b==null||fn(x)>fn(b)?x:b,null);
/* ค่าของการหยุดช่องนี้ คิดเป็นเงินโดยประมาณ */
const val=t=>val0(t)+(ev('rain')?.r[t]||0);
/* ช่องนี้ทำให้ j ชนะทั้งด้านไหม และตึกคู่แข่งนี้คุ้มซื้อต่อแค่ไหน (คิดเป็นเงิน) */
const nearWin=(j,t)=>{const l=lacks(j,sideOf(t));return CFG.win.line&&l.length===1&&l[0]===t};
const want=(p,t)=>{const j=S.own[t].o,me=S.turn,a=lacks(me,sideOf(t)).length,b=lacks(j,sideOf(t)).length;return(nearWin(me,t)?90000:0)+(b<=1?20000:0)+(a<=2?9000:0)+T.filter((y,k)=>k!==t&&y.g===T[t].g&&S.own[k]?.o===me).length*T[t].p*.4+rentOf(t)*.7+(S.own[t].l===TOP-1&&marksOf(me).length>0?9000:0)-(buyout(t)-worth(t))};
const val0=t=>{const p=cur(),x=T[t],w=S.own[t],c=p.cash;if(x.k==='prop'){
  if(!w){const n=buyCost(p,t);if(c<n+8000)return 0;return (nearWin(S.turn,t)?60000:rivals().some(j=>nearWin(j,t))?25000:0)+x.p*.55+T.filter((y,k)=>y.g===x.g&&S.own[k]?.o===S.turn).length*x.p*.3}
  if(w.o===S.turn)return mayUp(p,t)&&c>upCost(p,t)+15000?gain(t)*2:1500;return -rentOf(t,p)+(w.l<TOP&&c-rentOf(t,p)>=buyout(t)?want(p,t)*.5:0)}
 return{start:0,card:2500,stage:S.pot,wheel:9000,fix:-CFG.station.fee,bolt:-CFG.station.fee,lost:-14000}[x.k]};
const gain=t=>(S.own[t].l===TOP-1?[4000,14000,90000][Math.min(2,marksOf(S.own[t].o).length)]:0)+(T[t].r[S.own[t].l+1]-T[t].r[S.own[t].l])*(full(T[t].g,S.own[t].o)?1.5:1);
/* ค่าเฉลี่ยของการทอยจากช่องนี้ */
const hope=pos=>{let s=0;for(let a=1;a<7;a++)for(let b=1;b<7;b++)s+=val(dest(pos,a+b));return s/36};
const risk=pos=>{let m=0;for(let n=2;n<13;n++){const t=dest(pos,n),w=S.own[t];if(w&&w.o!==S.turn)m=Math.max(m,rentOf(t,cur()))}return m};
/* ---- คะแนนการ์ด: [เงินโดยประมาณ, เป้าหมาย] คิดจากค่าเฉลี่ยของช่วงสุ่มเท่านั้น ไม่ดูผลจริงและไม่ดูการ์ดในมือคนอื่น ---- */
const lead=j=>1+.5*Math.max(0,Math.min(1,(net(j)-net(S.turn))/60000)),own1=t=>S.own[t].o,pickBest=(l,fn,key)=>{const x=top(l||[],fn);return x==null?[0]:[fn(x),{[key]:x}]},mid=r=>(r.min+r.max)/2,vals=r=>{const l=[];for(let v=r.min;v<=r.max;v+=r.step)l.push(v);return l},avg=(l,fn)=>l.reduce((a,x)=>a+fn(x),0)/l.length;
/* โอกาสคร่าว ๆ ที่คู่แข่งของเจ้าของตึกจะมาหยุดในหนึ่งรอบ */
const odd=(j,t)=>{const d=((t-S.P[j].pos)*dir(j)+N)%N;return S.P[j].lost?.02:d>=2&&d<=12?(6-Math.abs(d-7))/36:.04},hits=t=>S.P.reduce((a,q,j)=>a+(q.out||j===own1(t)?0:odd(j,t)),0);
/* HIT ถัดไปคุ้มเท่าไร รวมโอกาสต่อไปถึงขั้นรางวัลด้วยการ์ดที่เหลือในมือ */
const prize=(p,n)=>n<2?1500:n>=CB.draw&&n<CB.steal?4500:n===CB.steal?7000+Math.max(0,...growable(p).map(gain))*.7:CB.seize.includes(n)?[30000,45000,120000][Math.min(2,marksOf(S.turn).length)]:5000;
const fuel=p=>usable(p).filter(id=>hits1(id==='hero'?HCARD[p.ch]:CARD[id])).length,chain=p=>{let v=0;for(let k=1,w=1,m=fuel(p);k<=m;k++,w*=.75)v+=prize(p,p.combo+k)*w;return v};
const fee=(p,j)=>chain(p)+(S.P[j].combo>1?3000:0)+(ev('bounty')?.o===j&&S.ev.at!==S.tn?EVT('bounty').v:0);
/* คู่แข่ง j ไปหยุดช่อง t เสียหายเท่าไร รวมที่เข้ากระเป๋าเรา */
const doom=(j,t)=>{const q=S.P[j],w=S.own[t],x=T[t],tr=caught(t,j)?5000:0;if(x.k==='lost')return 7000;if(!w)return tr+(x.k==='stage'?-S.pot:x.k==='card'?-2500:x.k==='fix'||x.k==='bolt'?5000:0);return tr+(w.o===j?0:Math.min(q.cash,rentOf(t,q))*(w.o===S.turn?1.8:.8))};
const moved=(j,r,ds)=>avg(ds,d=>avg(vals(r),v=>doom(j,(S.P[j].pos+d*v+N)%N)));
/* วางกับดักช่องที่คู่แข่งมีโอกาสมาหยุดมาก คะแนนต่อการโดนหนึ่งครั้ง */
const lay=(l,v)=>pickBest(l,t=>rivals().reduce((a,j)=>a+odd(j,t)*v*lead(j),0)*2.6,'t');
const CS={
 reverse:(p,a,c)=>pickBest(a.players,j=>moved(j,c.randomRange,[-1])+fee(p,j),'o'),hole:(p,a,c)=>pickBest(a.players,j=>moved(j,c.randomRange,[-1,1])+fee(p,j),'o'),
 swap:(p,a)=>[avg(a.players,j=>(hope(S.P[j].pos)-hope(p.pos))*(S.phase==='roll'?1:.5)+fee(p,j))],legs:(p,a)=>pickBest(a.players,j=>1500*lead(j)+fee(p,j),'o'),
 thief:(p,a,c)=>pickBest(a.players,j=>avg(vals(c.randomRange),v=>Math.min(v,S.P[j].cash))*(.9+.4*lead(j))+fee(p,j),'o'),
 crash:(p,a)=>pickBest(a.tiles,t=>{const l=S.own[t].l;return up(t)+(T[t].r[l]-T[t].r[l-1])*.8+(l===TOP-1&&marksOf(own1(t)).length>1?20000:0)+fee(p,own1(t))},'t'),
 shut:(p,a)=>pickBest(a.tiles,t=>rentOf(t)*hits(t)*1.6*lead(own1(t))+odd(S.turn,t)*rentOf(t,p)*2+fee(p,own1(t)),'t'),
 drain:(p,a,c)=>pickBest(a.players,j=>Math.min(mid(c.randomRange),S.P[j].en)*130*lead(j)+fee(p,j),'o'),
 bomb:(p,a)=>lay(a.tiles,10000),ice:(p,a)=>lay(a.tiles,6000),portal:(p,a)=>lay(a.tiles,6000),net:(p,a)=>lay(a.tiles,6500),
 recover:p=>[(bv(p,'legs')?1800:0)+(bv(p,'net')&&p.en>=80?6000:bv(p,'net')?2000:0)+mine(S.turn).filter(isOff).reduce((a,t)=>a+T[t].r[S.own[t].l]*.35,0)],
 time:p=>[9000+hope(p.pos)+p.hand.length*800],destiny:p=>[S.phase==='roll'?4500+Math.max(0,-hope(p.pos)):0],
 empire:(p,a,c)=>pickBest(a.tiles.filter(t=>p.cash-worth(t)*c.randomRange.max/100>=10000),t=>want(p,t)+6000,'t'),hope:()=>[30000],
 /* การ์ดฮีโร่ */
 smash:(p,a)=>pickBest(a.tiles,t=>{const l=S.own[t].l,g=growable(p).sort((x,y)=>S.own[y].l-S.own[x].l||worth(y)-worth(x))[0];return(l?up(t)+(T[t].r[l]-T[t].r[l-1]):rentOf(t)*.4)+(g!=null?gain(g)+up(g):0)+fee(p,own1(t))},'t'),
 bill:(p,a)=>{const t=dearest(S.turn),r=t==null?0:Math.min(HERO.aegis.max,rentOf(t));return pickBest(a.players,j=>Math.min(S.P[j].cash,r)*1.3*lead(j)+fee(p,j),'o')},
 raid:(p,a)=>pickBest(a.tiles.filter(t=>p.cash-raidCost(t)>=8000),t=>worth(t)*.5+want(p,t)*.5+fee(p,own1(t)),'t'),
 send:(p,a)=>{let b=[0];for(const o of a.players){const to=top(a.dest.filter(t=>t!==S.P[o].pos),t=>doom(o,t)),v=doom(o,to)+fee(p,o);if(v>b[0])b=[v,{o,to}]}return b},
 tax:(p,a,c)=>[rivals().reduce((s,j)=>s+Math.min(HERO.lux.max,S.P[j].cash*mid(c.randomRange)/100),0)*1.2+chain(p)],
 duel:(p,a)=>pickBest(a.tiles,t=>worth(t)*.56+rentOf(t)*.5-4400+fee(p,own1(t)),'t')};
const rate1=(p,id)=>{const c=id==='hero'?HCARD[p.ch]:CARD[id];return CS[c.hero?c.effectType:id](p,targets(p,c),c)};
/* ใช้เมื่อคุ้ม: การ์ดฮีโร่ต้องคุ้มกว่า เพราะใช้พลังทั้งหลอด มือเต็มยอมใช้ง่ายขึ้น */
const need=(p,id)=>id==='hero'?9000:CARD[id].category==='legend'?8000:p.hand.length>=CFG.card.hand?1500:3200;
/* ต่อคอมโบได้ ลงใบเบาก่อน เก็บใบที่ตัวคูณช่วยมากไว้ท้าย มีใบเดียวและยังไม่เริ่มคอมโบ รอให้มีคู่ก่อนถ้าไม่คุ้มพอ */
function bestCard(p){const l=[];let m=boost(p);for(const id of usable(p)){const c=id==='hero'?HCARD[p.ch]:CARD[id];let[v,x]=rate1(p,id);if(scales(c)&&m>1)v*=1+(m-1)*.5;if(pairOf(c.id)>=0)v+=CB.pair;if(v>need(p,id)+(hits1(c)&&!p.combo&&fuel(p)<2&&p.hand.length<CFG.card.hand&&id!=='hero'?HOLD:0))l.push([v,{id,...x},scales(c)?1:0])}
 if(!l.length)return null;const h=l.filter(x=>hits1(x[1].id==='hero'?HCARD[p.ch]:CARD[x[1].id]));return['use',(h.length>1?h.sort((a,b)=>a[2]-b[2]||a[0]-b[0])[0]:l.sort((a,b)=>b[0]-a[0])[0])[1]]}
/* ตอบโต้: ใช้การ์ดเมื่อความเสียหายที่กำลังจะโดนมากพอ */
function reply(){const r=S.react,q=S.P[r.o],has=k=>r.opts.includes(k);if(r.kind==='rent')return r.amt>=5000||r.amt>q.cash*.5?['counter','vip']:['pass'];
 if(r.kind==='trap')return r.n==='bomb'||r.n==='net'&&q.en>=70||q.hand.length>=CFG.card.hand?['counter','shield']:['pass'];
 const t=r.t,w=S.own[t],hurt={thief:()=>r.v,crash:()=>up(t)*r.v+T[t].r[w.l]*.6,shut:()=>rentOf(t)*.5*r.v,drain:()=>r.v*130,legs:()=>1000,swap:()=>2500,reverse:()=>at(r.o,-1),hole:()=>at(r.o,r.x.dir),
  zig:()=>12000,aegis:()=>12000,vex:()=>worth(t)*.5,nova:()=>rentAt(r.o,r.x.to),lux:()=>q.cash*r.v/100,hex:()=>worth(t)*.5}[r.n]?.()??5000;
 const c=S.P[r.by].combo>1?12000:0;return hurt+c<4500?['pass']:has('reflect')?['counter','reflect']:['counter','shield']}
const rentAt=(j,t)=>{const w=S.own[t];return T[t].k==='lost'?7000:w&&w.o!==j?rentOf(t,S.P[j]):0},at=(j,d)=>rentAt(j,(S.P[j].pos+d*S.react.v+N)%N);
/* ตีบอสเสริมเมื่อยังมีหวังล้มได้หรือขัดจังหวะท่าของมันได้ และพลังยังไม่ใกล้เต็ม */
const blow=p=>strikeOk(p)&&p.en<75&&(S.ev.hp<=S.ev.q.length*14||!S.ev.stun);
/* สลับโฉนด: จ่ายเก็บไว้เมื่อเงินเหลือพอ และตึกมีค่าจริง */
const hold=p=>{if(!keepOk(p))return false;const t=S.ev.d[S.turn];return p.cash-keepCost(t)>=25000&&(S.own[t].l>0||full(T[t].g,S.turn))};
function choose(p){const c=p.cash,i=p.pos;switch(S.phase){
 case'react':return reply();
 case'roll':case'end':return hold(p)?['keep']:blow(p)?['strike']:bestCard(p)||[S.phase==='roll'?'roll':'next'];
 case'sets':return['set',top([...S.sets.keys()],k=>val(dest(i,clampStep(S.sets[k][0]+S.sets[k][1]-bv(p,'legs'))))+(S.sets[k][0]===S.sets[k][1]?3000:0))];
 case'ask':return['pick',top(S.ask.tiles,gain)];
 case'rolled':{const at=v=>val(dest(i,stepsOf(p,v))),b=top(shifts(p),at);return at(b)>at(0)?['shift',b]:['go']}
 case'buy':return[c-buyCost(p,i)>=8000?'yes':'no'];
 case'own':{/* อัปให้สูงสุดเท่าที่เงินเหลือพอ */const n=[3,2,1].find(n=>mayUp(p,i,false,n)&&c-upCost(p,i,n)>=(S.own[i].l+n===TOP?3000:15000));if(n)return['up',n]}return mayAbil(i)?['abil']:['no'];
 case'take':{const x=want(p,i),need=x>=60000?0:x>=20000?6000:15000;return[mayBuyout(p,i)&&x>0&&c-buyout(i)>=need?'yes':'no']}
 case'wheel':return['tile',top(T.map((_,k)=>k).filter(k=>k!==FLY),val)];
 case'discard':{/* ทิ้งใบที่มีประโยชน์น้อยสุด */const w={shield:7,reflect:8,vip:6,thief:6,hole:5,reverse:5,bomb:5,crash:5,recover:1,legs:2,drain:3};return['drop',top(p.hand,id=>-(CARD[id].category==='legend'?9:w[id]??4))]}
 case'station':return mayPlus(p)&&(T[i].k==='fix'?c>=30000:c>=45000)?['plus']:['fee'];
 case'lost':return blow(p)?['strike']:[c>=50000?'bail':'stay'];default:return safe()}}
return()=>act(...choose(cur()))})();
