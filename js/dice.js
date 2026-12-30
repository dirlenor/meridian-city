/* ---------- ฟิสิกส์ลูกเต๋า ----------
   แต้มถูกสุ่มใน rules.js ไปแล้ว ไฟล์นี้แค่จำลองการกลิ้งให้จบที่แต้มนั้น:
   จำลองวัตถุแข็งสองก้อนตก กระเด้ง ชนกัน และชนขอบลาน แล้วดูว่าหน้าไหนหงาย จากนั้นหมุนลายบนเต๋าตั้งแต่ต้นให้หน้านั้นเป็นแต้มที่ต้องการ
   (เต๋าเป็นลูกบาศก์สมมาตร การหมุนลายจึงไม่เปลี่ยนการเคลื่อนที่) ไม่แตะ DOM และไม่แตะ S */
const DICE=(()=>{
const UP={1:[0,1,0],6:[0,-1,0],2:[0,0,1],5:[0,0,-1],3:[1,0,0],4:[-1,0,0]};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mad=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],len=a=>Math.hypot(...a),nrm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qv=(q,v)=>{const t=crs(q,v).map(x=>x*2),c=crs(q,t);return[v[0]+q[3]*t[0]+c[0],v[1]+q[3]*t[1]+c[1],v[2]+q[3]*t[2]+c[2]]},inv=q=>[-q[0],-q[1],-q[2],q[3]];
/* หมุนสั้นสุดจาก a ไป b */
const arc=(a,b)=>{const d=dot(a,b);if(d<-.9999)return[...nrm(crs(a,Math.abs(a[0])>.7?[0,1,0]:[1,0,0])),0];return nrm([...crs(a,b),1+d])};
const mix=(a,b,t)=>{const s=dot(a,b)+a[3]*b[3]<0?-1:1;return nrm(a.map((x,i)=>x*(1-t)+b[i]*s*t))};
/* แกนของเต๋าที่ชี้ขึ้นมากสุด และค่าความตั้งตรง */
const top=q=>{const u=qv(inv(q),[0,1,0]),k=u.map(Math.abs).indexOf(Math.max(...u.map(Math.abs))),a=[0,0,0];a[k]=Math.sign(u[k]);return[a,Math.abs(u[k])]};
/* จำลองหนึ่งครั้ง s = ขนาดเต๋า, R = รัศมีในขอบลาน, fy = พื้น, g = สุ่ม 0–1 */
function sim(s,R,fy,g){
 const dt=1/240,rr=s*.27,hi=s/2-rr,iI=6/(s*s),G=s*34,a=g()*Math.PI*2,F=[Math.cos(a),0,Math.sin(a)],Z=[-F[2],0,F[0]],q0=()=>nrm([g()-.5,g()-.5,g()-.5,g()-.5]);
 const B=[-1,1].map(e=>({p:mad(mad([0,fy+s*(1.7+g()*.5),0],F,-R*.55),Z,e*s*(.75+g()*.1)),q:q0(),v:mad(mad([0,-s*(1+g()*2),0],F,s*(5.5+g()*2)),Z,-e*s*(1.3+g()*1.6)),w:[(g()-.5)*26,(g()<.5?-1:1)*(16+g()*14),(g()-.5)*26]})),/* ลูกที่หยุดทีหลัง หมุนแรงกว่าและโดนหน่วงช้ากว่า */late=g()<.5?0:1;B[late].w[1]*=1.5;
 const cor=[];for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])cor.push([x*hi,y*hi,z*hi]);
 /* จุดบนผิวที่ใช้ตรวจเต๋าชนเต๋า */const pts=[...cor];for(let i=0;i<3;i++){const b=(i+1)%3,c=(i+2)%3;for(const x of[-1,1]){const p=[0,0,0];p[i]=x*hi;pts.push(p);for(const y of[-1,1]){const e=[0,0,0];e[b]=x*hi;e[c]=y*hi;pts.push(e)}}}
 const vel=(b,r)=>{const c=crs(b.w,r);return[b.v[0]+c[0],b.v[1]+c[1],b.v[2]+c[2]]},kick=(b,r,n,j)=>{b.v=mad(b.v,n,j);b.w=mad(b.w,crs(r,n),j*iI)};
 /* แรงดลที่จุดสัมผัส n ชี้เข้าหา A, B1 ว่างได้ (พื้นหรือขอบ) */
 const hit=(A,ra,B1,rb,n,e,mu)=>{const rel=()=>{const u=vel(A,ra);if(!B1)return u;const w=vel(B1,rb);return[u[0]-w[0],u[1]-w[1],u[2]-w[2]]},mass=d=>{const x=crs(ra,d),y=B1?crs(rb,d):0;return 1+iI*dot(x,x)+(B1?1+iI*dot(y,y):0)};
  const u=rel(),vn=dot(u,n);if(vn>=0)return 0;const j=-(1+(vn<-s*1.6?e:0))*vn/mass(n);kick(A,ra,n,j);if(B1)kick(B1,rb,n,-j);
  const u2=rel(),t=mad(u2,n,-dot(u2,n)),l=len(t);if(l>1e-6){const d=t.map(x=>x/l),f=Math.min(mu*j,l/mass(d));kick(A,ra,d,-f);if(B1)kick(B1,rb,d,f)}return-vn};
 const fr=[],hits=[];let clash=0,still=0,last=[-1,-1,-1],T=0;const note=(k,v)=>{if(v>s*1.4&&T-last[k]>.05){last[k]=T;hits.push([T,Math.min(1,v/(s*8)),k])}};
 for(let n=0;n<240*2.8;n++){T=n*dt;if(n%4===0)fr.push(B.map(b=>[...b.p,...b.q]));
  for(const b of B){b.v[1]-=G*dt;b.p=mad(b.p,b.v,dt);const w=qm([...b.w,0],b.q);b.q=nrm(b.q.map((x,i)=>x+w[i]*dt/2))}
  for(const b of B){let dy=0,dr=0,rn=null;for(const c of cor){const r=qv(b.q,c),y=b.p[1]+r[1]-rr-fy;if(y<0){note(0,hit(b,mad(r,[0,-1,0],rr),null,null,[0,1,0],.42,.42));dy=Math.max(dy,-y)}
    const X=b.p[0]+r[0],Q=b.p[2]+r[2],d=Math.hypot(X,Q);if(d+rr>R){const m=[-X/d,0,-Q/d];note(1,hit(b,mad(r,m,-rr),null,null,m,.5,.2));if(d+rr-R>dr){dr=d+rr-R;rn=m}}}
   b.p[1]+=dy*.6;if(rn)b.p=mad(b.p,rn,dr)}
  if(len(mad(B[0].p,B[1].p,-1))<s*1.75){let bd=0,bc=null;for(const k of[0,1]){const A=B[k],C=B[1-k];for(const c of pts){const w=mad(A.p,qv(A.q,c),1),l=qv(inv(C.q),mad(w,C.p,-1)),q=l.map(x=>Math.max(-hi,Math.min(hi,x))),o=mad(l,q,-1),d=len(o),pen=2*rr-d;if(pen>bd){let m=o;if(d<1e-5){const x=l.map(Math.abs),i=x.indexOf(Math.max(...x));m=[0,0,0];m[i]=Math.sign(l[i])||1}bd=pen;bc=[A,C,w,qv(C.q,nrm(m))]}}}
   if(bc){const[A,C,w,m]=bc,x=mad(w,m,-rr),v=hit(A,mad(x,A.p,-1),C,mad(x,C.p,-1),m,.45,.2);if(v>s)clash++;note(2,v);A.p=mad(A.p,m,bd*.4);C.p=mad(C.p,m,-bd*.4)}}
  /* หน่วงมากขึ้นเรื่อย ๆ ให้หยุดทันใจ */for(const b of B){const k=1-dt*(.25+Math.max(0,T-(b===B[late]?1.05:.4))*(b===B[late]?5:7));b.w=b.w.map(x=>x*k);b.v[0]*=1-dt*.4;b.v[2]*=1-dt*.4}
  still=B.every(b=>len(b.v)<s*.35&&len(b.w)<.6&&top(b.q)[1]>.995&&b.p[1]<fy+s*.56)?still+1:0;if(still>10)break}
 fr.push(B.map(b=>[...b.p,...b.q]));
 /* stop = เวลาที่แต่ละลูกนิ่ง (เฟรมสุดท้ายที่ยังขยับเห็นได้) */const E=fr[fr.length-1],stop=[0,1].map(i=>{let k=fr.length-1;while(k>0&&len(mad(fr[k][i].slice(0,3),E[i].slice(0,3),-1))<s*.03&&Math.abs(dot(fr[k][i].slice(3),E[i].slice(3))+fr[k][i][6]*E[i][6])>.9992)k--;return k*4*dt});
 return{fr,hits,clash,stop,dt:4*dt,ok:still>10}}
/* v = แต้มสองลูก, from = ท่าเดิม [[x,y,z,qx,qy,qz,qw], ...] ถ้ามี จะยกขึ้นมือก่อนโยน
   คืน {dt, fr, hits, stop, dur, end} เวลาเป็นวินาที stop = เวลาที่แต่ละลูกหยุด hits = [เวลา, แรง 0–1, 0 พื้น 1 ขอบ 2 ชนกัน] */
/* GAP = สองลูกต้องหยุดห่างกันอย่างน้อยกี่วินาที */const GAP=.35;
const score=r=>{const T=r.fr.length*r.dt;return(r.ok?0:9)+(r.clash?0:3)+Math.max(0,T-2.3)*4+Math.max(0,GAP-Math.abs(r.stop[0]-r.stop[1]))*6};
/* ลองหนึ่งครั้ง คืนผลเมื่อใช้ได้ ส่งต่อให้ roll ผ่าน ready (ใช้ได้ครั้งเดียว) */
const attempt=({s,R,fy,rnd=Math.random})=>{const r=sim(s,R,fy,rnd);return score(r)?null:r};
function roll(v,{s,R,fy,from,ready,rnd=Math.random}){let r,best=ready;for(let k=0;k<40&&!ready;k++){r=sim(s,R,fy,rnd);r.sc=score(r);if(!best||r.sc<best.sc)best=r;if(!r.sc)break}
 r=best;const L=r.fr[r.fr.length-1];
 L.forEach((e,i)=>{const q=e.slice(3),[ax]=top(q),lay=arc(UP[v[i]],ax),flat=qm(arc(qv(q,ax),[0,1,0]),q),n=r.fr.length,m=Math.min(9,n);
  r.fr.forEach((f,k)=>{const u=Math.max(0,(k-(n-1-m))/m),w=u*u*(3-2*u),p=f[i].slice(0,3),Q=mix(f[i].slice(3),flat,w);p[1]+=(fy+s/2-p[1])*w;f[i]=[...p,...qm(Q,lay)]})});
 if(from){const n=11,A=r.fr[0],pre=[];for(let k=0;k<n;k++){const u=k/n,w=u*u*(3-2*u);pre.push(A.map((e,i)=>{const o=from[i]||e;return[0,1,2].map(j=>o[j]+(e[j]-o[j])*w+(j===1?Math.sin(u*Math.PI)*s*.25:0)).concat(mix(o.slice(3),e.slice(3),w))}))}r.fr=[...pre,...r.fr];r.hits=r.hits.map(h=>[h[0]+n*r.dt,h[1],h[2]]);r.stop=r.stop.map(t=>t+n*r.dt)}
 return{...r,dur:(r.fr.length-1)*r.dt,end:r.fr[r.fr.length-1]}}
/* ท่าวางนิ่ง และท่าที่เวลา t */
const rest=(v,x,y,z)=>[x,y,z,...arc(UP[v],[0,1,0])],at=(r,t)=>{const x=Math.max(0,Math.min(r.fr.length-1.001,t/r.dt)),k=x|0,u=x-k,a=r.fr[k],b=r.fr[k+1];return a.map((e,i)=>[0,1,2].map(j=>e[j]+(b[i][j]-e[j])*u).concat(mix(e.slice(3),b[i].slice(3),u)))};
const matrix=p=>{const q=p.slice(3);return[...qv(q,[1,0,0]),0,...qv(q,[0,1,0]),0,...qv(q,[0,0,1]),0,p[0],p[1],p[2],1]};
return{roll,attempt,rest,at,matrix,UP}})();
if(typeof module!=='undefined')module.exports=DICE;
