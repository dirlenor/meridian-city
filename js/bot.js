/* ---------- บอท ---------- เลือกหนึ่งการกระทำต่อครั้งแล้วส่งผ่าน act() เหมือนคนเล่น */
const botMove=(()=>{
const PRI=['rebound','shield','team','deal','home','raze','fund','fine','exile','insure','again','glue','loaded','portal','silence','counter','warp','theft','reroll','lock','pass','blackout','hack','push','exit'],pri=id=>PRI.indexOf(CARDS[id].k),top=(l,fn)=>l.reduce((b,x)=>b==null||fn(x)>fn(b)?x:b,null);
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
const rich=l=>top(l,j=>net(j)+S.P[j].en*200);
/* ---- เลือกใช้ท่า: คืน [คะแนน, เป้าหมาย] ของแต่ละท่า คิดเป็นเงินโดยประมาณ ---- */
const lead=j=>1+.5*Math.max(0,Math.min(1,(net(j)-net(S.turn))/60000)),own1=t=>S.own[t].o,bestOf=(l,fn)=>{const x=top(l,fn);return x==null?[0]:[fn(x),x]};
/* โอกาสคร่าว ๆ ที่คู่แข่งของเจ้าของตึกจะมาหยุดในหนึ่งรอบ */
const hits=t=>{let s=0;S.P.forEach((q,j)=>{if(q.out||j===own1(t))return;const d=(t-q.pos+N)%N;s+=d>=2&&d<=12?(6-Math.abs(d-7))/36:.06});return s};
/* คอมโบขั้นถัดไปคุ้มเท่าไร */const chain=p=>{const n=p.combo+1,up=growable(p).map(gain);return n<2?3500:n===2?6000+Math.max(0,...up)*.7:[30000,45000,120000][Math.min(2,marksOf(S.turn).length)]};
const fee=(p,j)=>S.P[j].buff.mirror?-9000:chain(p)+(S.P[j].combo>1?3000:0)+(ev('bounty')?.o===j&&S.ev.at!==S.tn?EVT('bounty').v:0);
const MOVE={
 drone:p=>p.cash>45000?bestOf(AIM.drone(p).tiles,t=>gain(t)*.7):[0],
 shut:p=>bestOf(AIM.shut(p).tiles,t=>rentOf(t)*hits(t)*2*lead(own1(t))+fee(p,own1(t))),
 smash:p=>bestOf(AIM.smash(p).tiles,t=>{const w=S.own[t];return(w.l?up(t)+(T[t].r[w.l]-T[t].r[w.l-1])*1.5:0)+9000*lead(w.o)+fee(p,w.o)}),
 mirror:p=>p.buff.mirror?[0]:[rivals().reduce((a,j)=>a+(S.P[j].en>=80?3500:S.P[j].en>=40?1500:0),0)],
 bill:p=>[risk(p.pos)>9000?risk(p.pos)*1.2+4000+chain(p):0,rich(rivals())],
 flag:p=>bestOf(AIM.flag(p).tiles,t=>rentOf(t)*hits(t)*1.5*(isOff(t)?0:1)+fee(p,own1(t))),
 raid:p=>bestOf(AIM.raid(p).tiles.filter(t=>p.cash-takeCost(p,t,true)>=10000),t=>worth(t)*.5+rentOf(t)*.6+fee(p,own1(t))),
 single:p=>bestOf(AIM.single(p).players,j=>4200*lead(j)+fee(p,j)),
 fate:p=>bestOf(AIM.fate(p).players,j=>Math.max(...FN.map(n=>doom(j,n)))+fee(p,j)),
 box:p=>bestOf(AIM.box(p).tiles,t=>3000+rivals().reduce((a,j)=>{const d=(t-S.P[j].pos+N)%N;return a+(d>=2&&d<=12?(6-Math.abs(d-7))*500:0)},0)),
 swap:p=>bestOf(AIM.swap(p).players,j=>(hope(S.P[j].pos)-hope(p.pos))*1.3+fee(p,j)),
 duel:p=>bestOf(AIM.duel(p).tiles,t=>worth(t)*.56+rentOf(t)*.5-4400+fee(p,own1(t))),
 loan:p=>p.cash<22000?[0]:bestOf(AIM.loan(p).players,j=>6000*lead(j)+fee(p,j)),
 hype:p=>bestOf(AIM.hype(p).tiles,t=>rentOf(t)*hits(t)*1.5),
 tax:p=>[rivals().reduce((a,j)=>{const s=rivals().length<2?HP(p).u.duo:HP(p).u;return a+(S.P[j].buff.mirror?0:Math.min(s.max,S.P[j].cash*s.v))},0)*1.2]};
const FN=[2,3,4,5,6,7,8,9,10,11,12];
/* ถ้าคู่แข่ง j เดิน n ช่อง เสียหายเท่าไร และเข้ากระเป๋าเราเท่าไร */
const doom=(j,n)=>{const q=S.P[j],t=dest(q.pos,n,j),w=S.own[t],x=T[t];if(S.box[t]===S.turn)return 5000;if(x.k==='lost')return 7000;if(!w)return x.k==='prop'?-2000:x.k==='stage'?-S.pot:x.k==='fix'||x.k==='bolt'?5000:0;return w.o===j?-3000:rentOf(t,q)*(w.o===S.turn?1.8:.8)};
/* คะแนนการ์ดที่ใช้เองได้: [เงินโดยประมาณ, เป้าหมาย] */
const CS={
 lock:p=>bestOf(AIMC.lock().tiles,t=>S.own[t].l*2500+(lacks(S.turn,sideOf(t)).length<=1?6000:0)),
 blackout:p=>bestOf(AIMC.blackout().tiles,t=>rentOf(t)*hits(t)*1.2*lead(own1(t))+((t-p.pos+N)%N<13&&(t-p.pos+N)%N>1?rentOf(t,p)*.3:0)+fee(p,own1(t))),
 hack:p=>bestOf(AIMC.hack().players,j=>Math.min(25,S.P[j].en)*180*lead(j)+fee(p,j)),theft:p=>bestOf(AIMC.theft().players,j=>4800*lead(j)+fee(p,j)),
 glue:p=>bestOf(AIMC.glue(p).tiles,t=>rivals().reduce((a,j)=>{const d=((t-S.P[j].pos)*dir(j)+N)%N;return a+(d>=1&&d<=7&&!S.P[j].lost?.8*Math.max(0,doom(j,d)):0)},0)),
 warp:p=>bestOf(AIMC.warp().players,j=>(hope(S.P[j].pos)-hope(p.pos))*1.3+fee(p,j)),
 fine:p=>bestOf(AIMC.fine().players,j=>Math.min(S.P[j].cash,15000,3000*mine(j).length)*(.8+.3*lead(j))+fee(p,j)),push:p=>[2500*free().length+chain(p)],
 exile:p=>bestOf(AIMC.exile().players,j=>7500*lead(j)+fee(p,j)),
 raze:p=>bestOf(AIMC.raze().tiles,t=>{const l=S.own[t].l;return up(t)+(T[t].r[l]-T[t].r[l-1])*.7+(l===TOP-1&&marksOf(own1(t)).length>1?20000:0)+fee(p,own1(t))}),
 silence:p=>bestOf(AIMC.silence().players,j=>(S.P[j].en>=90?8500:S.P[j].en>=40?4500:1000)*lead(j)+fee(p,j)),
 portal:p=>{const x=bestOf(AIMC.portal(p,CARDS[card('portal')]).nums,n=>val((p.pos+n+N)%N));return[x[0]-(S.phase==='roll'?hope(p.pos):0),x[1]]},
 home:p=>{const x=bestOf(AIMC.home(p).tiles,val);return[x[0]-(S.phase==='roll'?hope(p.pos):0),x[1]]},
 loaded:p=>{const x=bestOf(FN,n=>val(dest(p.pos,n)));return[x[0]-hope(p.pos),x[1]]},
 team:p=>bestOf(AIMC.team(p).tiles,t=>gain(t)+up(t)),fund:()=>[isLast(S.turn)?20000:9000],again:p=>[hope(p.pos)+3500]};
const worthIt=(p,id)=>{const x=CS[CARDS[id].k]?.(p)[0]||0;return x>4200||p.hand.length>=CFG.hand&&x>1800};
function plan(p){/* ท่าและการ์ดก่อนทอย: สลับช่วงใช้สกิลกับช่วงเก็บพลังไว้ให้ไม้ตาย */
 if(skillOk(p,2)&&MOVE[HP(p).u.k](p)[0]>6500)return['skill',2];
 if(p.combo||p.en>=95||ev('frenzy')||(p.tc+S.turn*5)%18<7){const l=[1,3].filter(n=>skillOk(p,n)).map(n=>[MOVE[skillOf(p,n).k]?.(p)[0]||0,n]).sort((a,b)=>b[0]-a[0]);if(l.length&&l[0][0]>3500)return['skill',l[0][1]]}
 for(const id of ready(p))if(worthIt(p,id))return['use',id];
 return['roll']}
/* ตีบอสเสริมเมื่อยังมีหวังล้มได้หรือขัดจังหวะท่าของมันได้ และไม่ได้กำลังจะครบพลังไม้ตาย */
const blow=p=>strikeOk(p)&&p.en<85&&(S.ev.hp<=S.ev.q.length*14||!S.ev.stun);
/* สลับโฉนด: จ่ายเก็บไว้เมื่อเงินเหลือพอ และตึกมีค่าจริง */
const hold=p=>{if(!keepOk(p))return false;const t=S.ev.d[S.turn];return p.cash-keepCost(t)>=25000&&(S.own[t].l>0||full(T[t].g,S.turn))};
function choose(p){const c=p.cash,i=p.pos,a=S.ask;switch(S.phase){
 case'stash':return cardOk(p,S.got)&&worthIt(p,S.got)?['use',S.got]:['no'];case'end':{const id=ready(p)[0];return id!=null&&worthIt(p,id)?['use',id]:['next']}
 case'roll':return hold(p)?['keep']:blow(p)?['strike']:plan(p);
 case'ask':if(a.id!=null){const x=CS[a.k](p)[1],l=a.tiles||a.players||a.nums;return['pick',l.includes(x)?x:l[0]]}if(MOVE[a.k]){const x=MOVE[a.k](p)[1],l=a.tiles||a.players;return['pick',l.includes(x)?x:l[0]]}switch(a.k){case'team':case'fix':return['pick',top(a.tiles,gain)];case'fate2':return['pick',top(a.nums,n=>doom(a.o,n))];
   default:return['pick',rich(a.players)]}
 case'rolled':{const at=v=>val(dest(i,stepsOf(p,v))),s=shifts(p),b=top(Object.keys(s).map(Number),v=>at(v)-(s[v]==='skill'?2500:0)),stay=at(0);if(b!=null&&at(b)-(s[b]==='skill'?2500:0)>stay)return['shift',b];return canReroll(p)&&stay<hope(i)-1000?['use',card('reroll')]:['go']}
 case'rent':{const r=rentOf(i,p),g=guards(p);const cd=['rebound','shield','insure'].map(card).find(x=>g.includes(x));if(cd!=null&&r>=(CARDS[cd].k==='insure'?5000:6000))return['use',cd];if(g.includes('a')&&r>=7000)return['guard','a'];return['yes']}
 case'buy':if(ready(p).length&&(price(i)>=14000||c<price(i)+8000))return['use',ready(p)[0]];return[c-buyCost(p,i)>=8000?'yes':'no'];
 case'own':{/* อัปให้สูงสุดเท่าที่เงินเหลือพอ */const n=[3,2,1].find(n=>mayUp(p,i,false,n)&&c-upCost(p,i,n)>=(S.own[i].l+n===TOP?3000:15000));if(n)return['up',n]}return mayAbil(i)?['abil']:['no'];
 case'take':{if(ready(p).length&&want(p,i)+buyout(i)*.5>6000&&c-buyout(i)*.5>=6000)return['use',ready(p)[0]];const x=want(p,i),need=x>=60000?0:x>=20000?6000:15000;if(skillOk(p,1)&&c-takeCost(p,i)>=Math.min(need,12000)&&S.P[S.own[i].o].buff.mirror==null)return['skill',1];return[mayBuyout(p,i)&&x>0&&c-buyout(i)>=need?'yes':'no']}
 case'wheel':return['tile',top(T.map((_,k)=>k).filter(k=>k!==FLY),val)];
 case'card':return['card',top(S.cards,x=>-pri(x))];case'discard':return['drop',top(p.hand,pri)];
 case'station':if(ready(p).length)return['use',ready(p)[0]];return mayPlus(p)&&(T[i].k==='fix'?c>=30000:c>=45000)?['plus']:['fee'];
 case'lost':if(ready(p).length)return['use',ready(p)[0]];return blow(p)?['strike']:[c>=50000?'bail':'stay'];default:return safe()}}
return()=>act(...choose(cur()))})();
