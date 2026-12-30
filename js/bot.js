/* ---------- บอท ---------- เลือกหนึ่งการกระทำต่อครั้งแล้วส่งผ่าน act() เหมือนคนเล่น */
const botMove=(()=>{
const PRI=['fund','team','invest','shield','portal','reroll','blackout','warp','hack','blast','villain','vortex'],pri=id=>PRI.indexOf(CARDS[id].k),top=(l,fn)=>l.reduce((b,x)=>b==null||fn(x)>fn(b)?x:b,null);
/* ค่าของการหยุดช่องนี้ คิดเป็นเงินโดยประมาณ */
const val=t=>{const p=cur(),x=T[t],w=S.own[t],c=p.cash;if(x.k==='prop'){
  if(!w){const n=buyCost(p,t);if(c<n+8000)return 0;return x.p*.55+T.filter((y,k)=>y.g===x.g&&S.own[k]?.o===S.turn).length*x.p*.3}
  if(w.o===S.turn)return mayUp(p,t)&&c>upCost(p,t)+15000?gain(t)*2:1500;return -rentOf(t,p)}
 return{start:0,card:2500,stage:S.pot,wheel:9000,fix:-CFG.station.fee,bolt:-CFG.station.fee,lost:-14000}[x.k]};
const gain=t=>(T[t].r[S.own[t].l+1]-T[t].r[S.own[t].l])*(full(T[t].g,S.own[t].o)?1.5:1);
/* ค่าเฉลี่ยของการทอยจากช่องนี้ */
const hope=pos=>{let s=0;for(let a=1;a<7;a++)for(let b=1;b<7;b++)s+=val((pos+a+b)%N);return s/36};
const risk=pos=>{let m=0;for(let n=2;n<13;n++){const t=(pos+n)%N,w=S.own[t];if(w&&w.o!==S.turn)m=Math.max(m,rentOf(t,cur()))}return m};
const rich=l=>top(l,j=>net(j)+S.P[j].en*200);
function plan(p){/* สกิลและการ์ดก่อนทอย คืนเป้าหมายไว้ให้ ask */
 const k1=HP(p).a.k,k2=HP(p).u.k,c=p.cash;
 if(skillOk(p,2)){if(k2==='free'||k2==='recv'&&mine(S.turn).length||k2==='guard')return['skill',2];if(k2==='farTake'){const t=top(Object.keys(S.own).map(Number).filter(t=>mayTake(p,t)&&c-takeCost(p,t)>=15000),t=>rentOf(t));if(t!=null)return['skill',2]}
  if(k2==='total'&&[2,3,4,5,6,7,8,9,10,11,12].some(n=>val((p.pos+n)%N)>9000))return['skill',2];if(k2==='swap'&&rivals().some(j=>hope(S.P[j].pos)>hope(p.pos)+2000))return['skill',2]}
 if(skillOk(p,1)){if(k1==='drone'&&(c>45000))return['skill',1];if(k1==='cut'&&!alive(p.buff.cut,p)&&risk(p.pos)>9000)return['skill',1];if(k1==='cash'&&c<45000)return['skill',1];if(k1==='mute'&&rivals().some(j=>S.P[j].en>=80&&!S.P[j].mute&&net(j)>net(S.turn)))return['skill',1]}
 for(const id of p.hand)if(cardOk(p,id)){const k=CARDS[id].k;if(k==='portal'&&[-5,-4,-3,-2,-1,1,2,3,4,5].some(n=>val((p.pos+n+N)%N)>hope(p.pos)+5000))return['use',id];
  if(k==='blackout'&&risk(p.pos)>8000)return['use',id];if(k==='hack'&&rivals().some(j=>S.P[j].en>=30))return['use',id];if(k==='warp'&&rivals().some(j=>hope(S.P[j].pos)>hope(p.pos)+2000))return['use',id]}
 return['roll']}
function choose(p){const c=p.cash,i=p.pos,a=S.ask;switch(S.phase){
 case'roll':return plan(p);
 case'ask':switch(a.k){case'drone':case'free':case'team':case'fix':return['pick',top(a.tiles,gain)];case'farTake':return['pick',top(a.tiles,t=>c-takeCost(p,t)>=15000?rentOf(t):-1)];
   case'total':return['pick',top(a.nums,n=>val((i+n)%N))];case'portal':return['pick',top(a.nums,n=>val((i+n+N)%N))];case'blackout':return['pick',top(a.tiles,t=>rentOf(t,p)*((t-i+N)%N<13&&(t-i+N)%N>1?3:1))];
   case'swap':case'warp':return['pick',top(a.players,j=>hope(S.P[j].pos))];default:return['pick',rich(a.players)]}
 case'rolled':{const at=v=>val((i+stepsOf(p,v))%N),s=shifts(p),b=top(Object.keys(s).map(Number),v=>at(v)-(s[v]==='skill'?2500:0)),stay=at(0);if(b!=null&&at(b)-(s[b]==='skill'?2500:0)>stay)return['shift',b];return canReroll(p)&&stay<hope(i)-1000?['reroll']:['go']}
 case'rent':{const r=rentOf(i,p),g=guards(p);if(g.includes('shield')&&r>=6000)return['guard','shield'];if(g.includes('u')&&r>=10000)return['guard','u'];if(g.includes('a')&&!(alive(p.buff.cut,p)?.v>=.5)&&r>=5000)return['guard','a'];return['yes']}
 case'buy':return[c-buyCost(p,i)>=8000?'yes':'no'];
 case'own':return mayUp(p,i)&&c-upCost(p,i)>=15000?['up']:mayAbil(i)?['abil']:['no'];
 case'take':return[c-takeCost(p,i)>=20000?'yes':'no'];
 case'wheel':return['tile',top(T.map((_,k)=>k).filter(k=>k!==FLY),val)];
 case'card':return['card',top(S.cards,x=>-pri(x))];case'discard':return['drop',top(p.hand,pri)];
 case'station':return mayPlus(p)&&(T[i].k==='fix'?c>=30000:c>=45000&&!p.took)?['plus']:['fee'];
 case'lost':return[c>=50000?'bail':'stay'];default:return safe()}}
return()=>act(...choose(cur()))})();
