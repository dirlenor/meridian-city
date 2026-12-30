/* ---------- เงินลอยเข้าการ์ด ---------- */
let disp=[];
const cardOf=i=>$('pl').querySelector(`[data-p="${i}"]`),setDisp=(i,x)=>{disp[i]=x;const b=cardOf(i)?.querySelector('b');if(b&&S&&!S.P[i].out)b.textContent=f(x)};
const goalCash={};/* ยอดที่การ์ดต้องไปถึงหลังแอนิเมชันจบ */
function money(i,d){const g=S.gid,ok=()=>S&&S.gid===g,wt=V.cash(i,d),to=(goalCash[i]??disp[i])+d;goalCash[i]=to;
 if(d<0||calm){setTimeout(()=>{if(!ok())return;SFX.play(d<0?'pay':'coin',0);let k=0;const step=()=>{if(!ok())return;k++;setDisp(i,disp[i]+d/8);if(k<8)setTimeout(step,40);else settle(i)};calm?settle(i,d):step();if(!calm)cardOf(i)?.animate([{translate:'0'},{translate:'-5px'},{translate:'5px'},{translate:'-3px'},{translate:'0'}],{duration:300})},wt+150);return}
 const n=Math.min(9,3+Math.floor(d/4000));for(let k=0;k<n;k++)setTimeout(()=>{if(!ok())return;const card=cardOf(i);if(!card)return;const a=V.screen(i),r=card.querySelector('svg').getBoundingClientRect(),x=a[0]+R(44)-22,y=a[1]+R(26)-20,X=r.left+r.width/2,Y=r.top+r.height/2,e=document.createElement('i');e.className='coin';e.textContent='฿';$('fly').append(e);
  const mx=(x+X)/2+(x<X?-1:1)*(30+R(50)),my=(y+Y)/2+30;
  let fin=0;const land=()=>{if(fin++)return;e.remove();if(!ok())return;SFX.play('coin',k);setDisp(i,disp[i]+d/n);cardOf(i)?.animate([{scale:'1'},{scale:'1.09 .94'},{scale:'1'}],{duration:150});if(k===n-1)settle(i)};
  e.animate([{transform:`translate(${x}px,${y}px) scale(0)`},{transform:`translate(${x}px,${y-26}px) scale(1.25)`,offset:.25,easing:'ease-in'},{transform:`translate(${mx}px,${my}px) scale(1.05) rotateY(180deg)`,offset:.6,easing:'ease-in'},{transform:`translate(${X}px,${Y}px) scale(.6) rotateY(360deg)`}],{duration:780,easing:'ease-out',fill:'both'}).onfinish=land;setTimeout(land,1000)},wt+500+k*75)}
let live={};function settle(i){live[i]=(live[i]||0)-1;if(live[i]<=0){live[i]=0;delete goalCash[i];setDisp(i,S.P[i].cash)}}
/* เสียงตามเหตุการณ์ เทียบสถานะก่อนหลัง จึงดังเหมือนกันทั้งบอทและเครื่องเพื่อน */
function hear(){if(seen.seq===S.seq)return;seen.seq=S.seq;const o=seen.own||{},w=S.own;let a='';for(const t in w)if(!o[t])a='buy';else if(o[t].o!==w[t].o)a='take';else if(w[t].l>o[t].l)a=w[t].l===3&&!calm?'max':'build';if(!a&&Object.keys(o).some(t=>!w[t]))a='sell';seen.own=JSON.parse(JSON.stringify(w));
 const out=S.P.filter(p=>p.out).length,lost=S.P.filter(p=>p.lost).length,ph=S.phase;if(out>(seen.out||0))a='bust';else if(lost>(seen.lost||0))a='lost';seen.out=out;seen.lost=lost;
 if(ph!==seen.ph){if(ph==='card')a='card';if(ph==='wheel')a='wheel';if(ph==='over')a='win'}seen.ph=ph;
 /* เหตุการณ์ที่ยังไม่ได้เล่นทั้งหมด เล่นไล่กัน เสียงใช้ของอันสุดท้ายที่มีเสียง */const nw=(S.fxs||[]).filter(x=>x.id>seen.fx);if(nw.length){seen.fx=S.fx.id;nw.forEach((x,i)=>{const k={skill:'skill',shield:'armor',mirror:'armor',half:'armor',hack:'zap',off:'zap',shock:'zap',zap:'zap',swap:'swap',abil:'abil',boxed:'swap',box:x.v?'boom':'abil',smash:'boom',flag:'take',hype:'event',loan:'abil',billed:'swap',steal:'swap'}[x.k];if(k&&a!=='max'&&a!=='bust'&&!(k==='skill'&&nw.length>1))a=k;const g=S.gid;i?setTimeout(()=>S&&S.gid===g&&effect(x),i*380):effect(x)})}
 if(!a&&seen.turn!==S.turn&&canAct())a='turn';seen.turn=S.turn;if(a)SFX.play(a)}
