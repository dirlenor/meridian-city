/* ---------- ฉากเปิดตัวท่า (CUTIN) ----------
   แบบเกมต่อสู้: สกิลเป็นแถบเฉียงพาดจอกับภาพโคลสอัป ไม้ตายเต็มจอกับภาพเคลื่อนไหว 8 เฟรม
   ภาพอยู่ใน art/ (ฮีโร่-s สกิล 640x640, ฮีโร่-u ไม้ตาย 8 เฟรม 420x480 เรียง 4x2) เรนเดอร์จากโมเดลใน models.js
   play() คืน Promise ที่จบเมื่อฉากจบ แตะจอเพื่อข้ามได้ อ่านอย่างเดียว ไม่แตะ S */
const CUTIN=(()=>{
const D={s:1500,u:2900},src=(k,x)=>`art/${k}-${x}.webp`,keep={},load=l=>l.forEach(k=>['s','u'].forEach(x=>{if(!keep[k+x]){keep[k+x]=new Image();keep[k+x].src=src(k,x)}}));
const T2=Math.PI*2,rn=(a,b)=>a+Math.random()*(b-a);
/* พลังประจำตัว: mk สร้างอนุภาค, dr วาดหนึ่งตัว (x = canvas 2D, q = อนุภาค, t = อายุ 0–1, c = สี) */
const poly=(x,n,r,r2=r)=>{x.beginPath();const m=r2===r?n:n*2;for(let i=0;i<m;i++){const a=i/m*T2-Math.PI/2,k=i%2&&r2!==r?r2:r;x.lineTo(Math.cos(a)*k,Math.sin(a)*k)}x.closePath()};
const bolt=(x,x0,y0,x1,y1,w,c)=>{const n=9,p=[];for(let i=0;i<=n;i++){const u=i/n,j=i&&i<n?Math.hypot(x1-x0,y1-y0)*.09:0;p.push([x0+(x1-x0)*u+rn(-j,j),y0+(y1-y0)*u+rn(-j,j)])}for(const[lw,s]of[[w*3,c],[w,'#fff']]){x.strokeStyle=s;x.lineWidth=lw;x.beginPath();p.forEach(q=>x.lineTo(...q));x.stroke()}};
const FXS={
 /* ก้อนอิฐกับเศษหินพุ่งขึ้นจากพื้น */zig:{n:26,mk:(W,H)=>({x:rn(0,W),y:H+40,vx:rn(-90,90),vy:-rn(H*.9,H*1.7),g:H*1.5,s:rn(12,34),r:rn(0,6),w:rn(-7,7)}),dr(x,q,t,c){x.fillStyle=q.s>24?'#4a1420':c;x.fillRect(-q.s/2,-q.s/2,q.s,q.s*.7);x.fillStyle='#ffb52e';x.fillRect(-q.s/2,-q.s/2,q.s,q.s*.14)}},
 /* แผ่นโล่หกเหลี่ยมแผ่ออก */aegis:{n:16,mk:(W,H)=>({x:W*rn(.1,.9),y:H*rn(.15,.85),s:rn(26,74),r:Math.PI/6,w:0}),dr(x,q,t,c){x.scale(.5+t*.9,.5+t*.9);x.lineWidth=5;x.strokeStyle='#fff3b8';x.fillStyle='#5cdcff55';poly(x,6,q.s);x.fill();x.stroke()}},
 /* รอยกรงเล็บสีม่วงฟันเฉียง */vex:{n:12,mk:(W,H)=>({x:W*rn(.1,.95),y:H*rn(.1,.9),s:rn(150,340),r:rn(-.95,-.55),w:0}),dr(x,q,t,c){const u=Math.min(1,t*3);x.fillStyle='#ff5cf0';for(const e of[-1,0,1]){x.beginPath();x.moveTo(-q.s/2,e*24);x.quadraticCurveTo(0,e*24-11,-q.s/2+q.s*u,e*24);x.quadraticCurveTo(0,e*24+9,-q.s/2,e*24);x.fill()}}},
 /* สายฟ้าผ่า */nova:{n:18,mk:(W,H)=>({x:0,y:0,W,H,s:1,r:0,w:0}),dr(x,q,t){if(t>.55)return;const a=q.a??=rn(0,q.W),b=q.e??=a+rn(-q.W*.3,q.W*.3);bolt(x,a,-10,b,q.H*rn(.6,1),3,'#3fc4ff')}},
 /* ฝนเหรียญทอง */lux:{n:44,mk:(W,H)=>({x:rn(0,W),y:-30,vx:rn(-30,30),vy:rn(H*.5,H*1.15),g:H*.5,s:rn(13,25),r:rn(0,6),w:rn(2,9)}),dr(x,q,t){x.rotate(-q.r);x.scale(Math.cos(q.r*1.7)*.9+.1||.1,1);x.fillStyle='#b87700';poly(x,20,q.s);x.fill();x.fillStyle='#ffd43b';poly(x,20,q.s*.82);x.fill();x.fillStyle='#b87700';x.font=`700 ${q.s*1.1}px Mitr,sans-serif`;x.textAlign='center';x.fillText('฿',0,q.s*.4)}},
 /* ไพ่กับลูกเต๋าหมุนวนออก */hex:{n:24,mk:(W,H)=>{const a=rn(0,T2),v=rn(.5,1.2)*Math.max(W,H);return{x:W*.42,y:H*.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:0,s:rn(17,31),r:rn(0,6),w:rn(-9,9),d:Math.random()<.5}},dr(x,q,t,c){x.fillStyle='#fff';x.strokeStyle='#1b1c2b';x.lineWidth=3;const h=q.d?q.s:q.s*1.45;x.beginPath();x.roundRect(-q.s/2,-h/2,q.s,h,q.s*.2);x.fill();x.stroke();x.fillStyle=q.d?'#7a3fe0':c;if(q.d)for(const[a,b]of[[-1,-1],[1,1],[0,0]]){x.beginPath();x.arc(a*q.s*.25,b*q.s*.25,q.s*.1,0,7);x.fill()}else{poly(x,4,q.s*.32);x.fill()}}}};
let e,stop;
function play(k,n,o={}){const h=CH[k];if(!h?.a||!FXS[k]||document.hidden)return Promise.resolve();stop?.();const u=n===2,m=moveOf(k,n),ms=calm?1100:D[u?'u':'s'];
 e??=(()=>{const d=document.createElement('div');d.id='cut';d.setAttribute('aria-live','assertive');$('game').append(d);return d})();
 e.className=(u?'ult ':'skl ')+k;e.style.setProperty('--c',h.c);e.style.setProperty('--d',ms+'ms');e.hidden=false;
 e.innerHTML=`<div class="bg"><i class="rays"></i></div>${u?'<canvas></canvas>':''}<div class="who"><i style="background-image:url(${src(k,u?'u':'s')})"></i></div><div class="tx"><small>${u?'ท่าไม้ตาย':'สกิล'} · ${esc(o.name||h.n)}</small><b>${[...new Intl.Segmenter('th',{granularity:'grapheme'}).segment(m[0])].map((g,i)=>`<span style="--i:${i}">${g.segment===' '?'&nbsp;':esc(g.segment)}</span>`).join('')}</b>${u?`<q>${h.cry}</q>`:''}${o.to?`<em>เป้าหมาย: ${esc(o.to)}</em>`:''}</div>${u?'<i class="fl"></i>':''}`;
 SFX.play(u?'ultimate':'cutin');
 return new Promise(done=>{let raf=0;const t0=performance.now(),end=()=>{if(stop!==end)return;stop=null;cancelAnimationFrame(raf);clearTimeout(to);e.hidden=true;e.innerHTML='';done()},to=setTimeout(end,ms);stop=end;e.onclick=()=>{if(performance.now()-t0>250)end()};
  if(u&&!calm)particles(e.querySelector('canvas'),k,h.c,t0,ms,()=>stop===end,r=>raf=r)})}
function particles(cv,k,c,t0,ms,on,set){const q=Math.min(1.5,devicePixelRatio||1),W=innerWidth,H=innerHeight,x=cv.getContext('2d'),F=FXS[k],L=[];cv.width=W*q;cv.height=H*q;let last=t0,made=0;x.lineCap=x.lineJoin='round';
 const f=now=>{if(!on())return;set(requestAnimationFrame(f));const dt=Math.min(.05,(now-last)/1000),t=(now-t0)/ms;last=now;x.setTransform(q,0,0,q,0,0);x.clearRect(0,0,W,H);while(made<F.n&&t>.12+made/F.n*.6){L.push({...F.mk(W,H),b:now});made++}
  for(const p of L){const a=(now-p.b)/900;if(a>1)continue;p.vy=(p.vy||0)+(p.g||0)*dt;p.x+=(p.vx||0)*dt;p.y+=p.vy*dt;p.r+=p.w*dt;x.save();x.globalAlpha=Math.min(1,(1-a)*2.2);x.translate(p.x,p.y);x.rotate(p.r);F.dr(x,p,a,c);x.restore()}};set(requestAnimationFrame(f))}
return{play,load,get on(){return!!stop},skip:()=>stop?.()}})();
