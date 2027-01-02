/* จำลองเกมบอทล้วนหลาย seed เพื่อดูว่าไม่ค้าง เงินไม่ผิด และดูสมดุล
   node tests/simulate.js [จำนวนเกม] [seed แรก] [คู่: 1 = ตารางตัวต่อตัว]
   เวลาต่อการกระทำประมาณจากจังหวะแอนิเมชันจริงรวมเวลาคิดของคน แก้ได้ที่ PACE */
const load=require('./load'),n=+process.argv[2]||600,from=+process.argv[3]||1,duel=+process.argv[4]||0;
load(`
const PACE={roll:8500,end:1500,x:4000},st={games:0,endless:0,bust:0,ko:0,min:0,turns:0,rounds:0,cash:[],own:0,lm:0,come:0,comeN:0,skill:{},cards:0,by:{},rent:0,rentN:0,ev:0},H={},duo={};
const H0=k=>H[k]??={g:0,w:0,a:0,u:0};
function play(chs,mins){newGame(chs.map((c,i)=>({id:'x'+i,name:c,ch:c,bot:true})),mins);let k=0,half=null;
 while(S.phase!=='over'){if(++k>30000){st.endless++;return null}advance(PACE[S.phase]||PACE.x);if(S.phase==='over')break;const p=cur(),ph=S.phase,en=p.en;
  const f0=S.fx?.id||0;if(botMove()===false)throw Error('ค้างที่ '+ph+' '+JSON.stringify([S.ask,S.react,S.ret,p.hand,p.buff,S.log.slice(0,3)]));
    const nf=S.fxs.filter(x=>x.id>f0);for(const x of nf)if(x.k==='use'){if(CARD[x.n]){st.cards++;st.by[x.n]=(st.by[x.n]||0)+1}else H0(x.n).u++}else if(x.k==='block'||x.k==='reflect'||x.k==='vip'){st.cards++;st.ct=(st.ct||0)+1}else if(x.k==='spring')st.sp=(st.sp||0)+1;else if(x.k==='combo'){st.cb=(st.cb||0)+1;if(x.n===CB.steal)st.c3=(st.c3||0)+1;if(x.n===CB.draw)st.c2=(st.c2||0)+1;if(x.n===4)st.c4=(st.c4||0)+1}else if(x.k==='breaker')st.br=(st.br||0)+1;if(nf.some(x=>x.b===1&&x.k==='take'))st.bo=(st.bo||0)+1;for(const q of S.P)if(q.cash<0||!Number.isInteger(q.cash)||q.en<0||q.en>100||q.hand.length>CFG.card.hand+2)throw Error('ค่าผิด '+JSON.stringify(q));
  if(JSON.stringify(S)!==JSON.stringify(JSON.parse(JSON.stringify(S))))throw Error('S ไม่เป็น JSON');
  if(!half&&S.mins&&S.t>=limit()/2)half=S.P.map((_,i)=>i).sort((a,b)=>net(b)-net(a))}
 return{half,k}}
for(let s=${from};s<${from}+${n};s++){setSeed(s);const all=shuffle([...V2]);
 if(${duel}){const[a,b]=all,r=play([a,b],20);if(!r)continue;const w=S.win.length>1?null:S.P[S.win[0]].ch;const d=duo[[a,b].sort()]??={n:0};d.n++;if(w)d[w]=(d[w]||0)+1;continue}
 const chs=all.slice(0,2+s%3),r=play(chs,20);if(!r)continue;st.games++;st.min+=S.t/MIN;st.turns+=S.tn;st.rounds+=S.round;st.bust+=S.P.filter(p=>p.out).length;if(!isUp())st.ko++;const wb={lm:'WLM',line:'line'}[S.winBy?.k]||(isUp()?'time':'out');st[wb]=(st[wb]||0)+1;S.P.forEach((p,i)=>{H0(p.ch).g++;if(!p.out)st.cash.push(p.cash)});for(const i of S.win)H0(S.P[i].ch).w+=1/S.win.length;
 st.own+=Object.keys(S.own).length;st.lm+=Object.values(S.own).filter(w=>w.l===TOP).length;if(r.half){st.comeN++;if(r.half[0]!==S.win[0])st.come++}}
if(${duel}){for(const[k,d]of Object.entries(duo)){const[a,b]=k.split(',');console.log('duel',a,b,d.n,d[a]||0,d[b]||0)}}
else{const g=st.games,q=st.cash.sort((a,b)=>a-b);console.log('RESULT '+JSON.stringify({games:g,endless:st.endless,ko:st.ko,bust:st.bust,min:st.min,turns:st.turns,rounds:st.rounds,own:st.own,lm:st.lm,come:st.come,comeN:st.comeN,cards:st.cards,byLm:st.WLM||0,byLine:st.line||0,byTime:st.time||0,bo:st.bo||0,cb:st.cb||0,c3:st.c3||0,c2:st.c2||0,c4:st.c4||0,br:st.br||0,ct:st.ct||0,sp:st.sp||0,by:st.by,med:q[q.length>>1],H}))}
`);
