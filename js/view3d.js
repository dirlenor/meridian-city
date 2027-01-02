/* ---------- ฉาก 3D: WebGL2 ล้วน ไม่ใช้ไลบรารี ----------
   ทุกชิ้นประกอบจากกล่อง ทรงกระบอก ทรงกลม (blocking) แก้รูปทรงได้ในฟังก์ชัน house, person, decor */
const V=(()=>{
const cv=$('cv'),A=14,Y=.25,D=1.4;let gl,prog,dep,mprog,mdep,atlas,smap,sfb,SM=2048;
const batches=new Set(),view={x:0,z:0,y:0,zoom:30,ox:0,oy:0},goal={...view};
let clay=0,line=1,follow=true,user=null,mode='home',toks=[],spinT=0,lift=[],hits=[],curT=0,dice=[],last=0;
/* รูปทรงพื้นฐาน */
const tri=(o,a,b,c,na,nb,nc,ha,hb,hc)=>{const u=[0,1,2].map(i=>b[i]-a[i]),v=[0,1,2].map(i=>c[i]-a[i]),x=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],m=na.map((_,i)=>na[i]+nb[i]+nc[i]);
 const f=x[0]*m[0]+x[1]*m[1]+x[2]*m[2]<0;o.push([a,na,ha],...(f?[[c,nc,hc],[b,nb,hb]]:[[b,nb,hb],[c,nc,hc]]))};
const BOX=(()=>{const o=[];for(let ax=0;ax<3;ax++)for(const s of[-1,1]){const P=(a,b)=>{const p=[0,0,0];p[ax]=s;p[(ax+1)%3]=a;p[(ax+2)%3]=b;return p},n=[0,0,0];n[ax]=s;const c=[P(-1,-1),P(1,-1),P(1,1),P(-1,1)],h=p=>p.map(v=>v/2);tri(o,h(c[0]),h(c[1]),h(c[2]),n,n,n,c[0],c[1],c[2]);tri(o,h(c[0]),h(c[2]),h(c[3]),n,n,n,c[0],c[2],c[3])}return o})();
const cylC={},cyl=(t=1,g=14)=>cylC[t+'_'+g]??=(()=>{const o=[],P=(i,y)=>{const a=(i+.5)/g*Math.PI*2,r=(y>0?t:1)*.5;return[Math.cos(a)*r,y/2,Math.sin(a)*r]},Nn=i=>{const a=(i+.5)/g*Math.PI*2;return[Math.cos(a),(1-t)*.5,Math.sin(a)]},H=(i,y)=>{const n=Nn(i);return t===0&&y>0?[0,1,0]:[n[0],y,n[2]]};
 for(let i=0;i<g;i++){const j=i+1,U=[0,1,0],W=[0,-1,0];tri(o,P(i,-1),P(j,-1),P(j,1),Nn(i),Nn(j),Nn(j),H(i,-1),H(j,-1),H(j,1));if(t)tri(o,P(i,-1),P(j,1),P(i,1),Nn(i),Nn(j),Nn(i),H(i,-1),H(j,1),H(i,1));
  if(t)tri(o,[0,.5,0],P(i,1),P(j,1),U,U,U,U,H(i,1),H(j,1));tri(o,[0,-.5,0],P(i,-1),P(j,-1),W,W,W,W,H(i,-1),H(j,-1))}return o})();
const sph=(g,k)=>{const o=[],P=(i,j)=>{const a=i/g*Math.PI*2,b=j/k*Math.PI;return[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)]},h=p=>p.map(v=>v/2);for(let i=0;i<g;i++)for(let j=0;j<k;j++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);if(j<k-1)tri(o,h(a),h(c),h(d),a,c,d,a,c,d);if(j)tri(o,h(a),h(b),h(c),a,b,c,a,b,c)}return o},SPH=sph(16,10);
/* กล่องมุมมน รัศมีจริงไม่ยืดตามสเกล q = จำนวนชั้นของมุมโค้ง (0 = แบบหยาบ) */
const rbC={},RB=(s,r,q=0)=>rbC[s.map(v=>v.toFixed(3))+'_'+r.toFixed(3)+'_'+q]??=(()=>{const o=[],H=s.map(v=>v/2),e1=q?Array.from({length:q+1},(_,k)=>r-r*Math.tan((1-k/q)*Math.PI/4)):[0,r*.42,r],g=h=>[...e1.map(v=>v-h),...e1.map(v=>h-v).reverse()],n1=e1.length*2-1;for(let ax=0;ax<3;ax++)for(const e of[-1,1]){const u=(ax+1)%3,v=(ax+2)%3,A1=g(H[u]),B1=g(H[v]),P=(i,j)=>{const p=[0,0,0];p[ax]=e*H[ax];p[u]=A1[i];p[v]=B1[j];const c=p.map((x,k)=>Math.max(-H[k]+r,Math.min(H[k]-r,x))),d=p.map((x,k)=>x-c[k]),l=Math.hypot(...d),n=d.map(x=>x/l);return[c.map((x,k)=>x+n[k]*r),n]};
 for(let i=0;i<n1;i++)for(let j=0;j<n1;j++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);tri(o,a[0],b[0],c[0],a[1],b[1],c[1],a[1],b[1],c[1]);tri(o,a[0],c[0],d[0],a[1],c[1],d[1],a[1],c[1],d[1])}}return o})();
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
const rot=(v,r)=>{let[x,y,z]=v,c,s;if(r[0]){c=Math.cos(r[0]);s=Math.sin(r[0]);[y,z]=[y*c-z*s,y*s+z*c]}if(r[2]){c=Math.cos(r[2]);s=Math.sin(r[2]);[x,y]=[x*c-y*s,x*s+y*c]}if(r[1]){c=Math.cos(r[1]);s=Math.sin(r[1]);[x,z]=[x*c+z*s,-x*s+z*c]}return[x,y,z]};
class Mesh{constructor(){this.d=[];this.m=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];this.on=true;batches.add(this)}
 add(P,c,p,s,r=[0,0,0],mt=-1){c=hex(c);if(!Array.isArray(s))s=[s,s,s];for(const[a,n,h]of P){const v=rot(a.map((x,i)=>x*s[i]),r);let q=n.map((x,i)=>x/s[i]);const l=Math.hypot(...q)||1;q=rot(q.map(x=>x/l),r);this.d.push(v[0]+p[0],v[1]+p[1],v[2]+p[2],...q,...rot(h,r),...c,mt,-1)}return this}
 rb(c,p,s,r=.06,ro=[0,0,0],mt=-1){return this.add(RB(s,Math.min(r,...s.map(v=>v/2-.001))),c,p,1,ro,mt)}
 face(o,R,Up,w,h,uv,col){const n=[R[1]*Up[2]-R[2]*Up[1],R[2]*Up[0]-R[0]*Up[2],R[0]*Up[1]-R[1]*Up[0]],c=[[-1,-1,0,1],[1,-1,1,1],[1,1,1,0],[-1,1,0,0]].map(a=>[0,1,2].map(i=>o[i]+R[i]*a[0]*w/2+Up[i]*a[1]*h/2).concat(n,[0,0,0],hex(col),uv[0]+a[2]*(uv[2]-uv[0]),uv[1]+a[3]*(uv[3]-uv[1])));[0,1,2,0,2,3].forEach(i=>this.d.push(...c[i]));return this}
 /* แผ่นเรียบ กว้าง w (แนวตัวหนังสือ) ลึก h ไม่มีเส้นขอบ dir = หมุนกี่เสี้ยว (0 = ตามแกน x) uv = [u0,v0,u1,v1] ไม่ใส่ = สีล้วน */
 quad(x,y,z,w,h,tint,dir=0,uv){const qa=dir*Math.PI/2,qc=Math.round(Math.cos(qa)),qs=Math.round(Math.sin(qa)),c=[[-1,-1,0,1],[-1,1,0,3],[1,1,2,3],[1,-1,2,1]].map(a=>[x+a[0]*w/2*qc+a[1]*h/2*qs,y,z-a[0]*w/2*qs+a[1]*h/2*qc,0,1,0,0,0,0,...tint,uv?uv[a[2]]:-1,uv?uv[a[3]]:-1]);[0,1,2,0,2,3].forEach(i=>this.d.push(...c[i]));return this}
 up(){this.f=new Float32Array(this.d);this.n=this.f.length/A;this.d=[];this.load();return this}
 load(){if(!this.f)return;this.b=this.b&&gl.isBuffer(this.b)?this.b:gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.b);gl.bufferData(gl.ARRAY_BUFFER,this.f,gl.STATIC_DRAW);if(!this.v||!gl.isVertexArray(this.v)){this.v=gl.createVertexArray();gl.bindVertexArray(this.v);[3,3,3,3,2].reduce((o,n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,A*4,o*4);return o+n},0);gl.bindVertexArray(null)}}
 set(x,y,z,ry=0,rx=0,k=1){const X=rot([k,0,0],[rx,ry,0]),U=rot([0,k,0],[rx,ry,0]),Z=rot([0,0,k],[rx,ry,0]);this.m=[...X,0,...U,0,...Z,0,x,y,z,1]}
 kill(){batches.delete(this);if(this.b)gl.deleteBuffer(this.b);if(this.v)gl.deleteVertexArray(this.v)}}
/* ตำแหน่งช่อง */
/* ช่องข้างกว้าง 1 เริ่มที่ 3.5 จากกลาง ยาวออกไปจนชิดขอบในของเกาะ (วัดจากโมเดล: แกน x 5.34 แกน z 5.42) มุมนอกสอดใต้ขอบโค้ง */
const EX=5.34,EZ=5.42,ax=o=>[-o,...Array.from({length:8},(_,i)=>i-3.5),o],ex=ax(EX),ez=ax(EZ);
/* yaw/pitch = มุมกล้อง ของบนกระดานไม่ขึ้นกับมุมกล้องเลย */
/* YAWH = มุมภาพรวมที่กล้องกลับมาเสมอ, YAW0 = แนวทแยงของกระดาน ใช้วางดาวเคราะห์ */
const YAW0=Math.PI/4,YAWH=36.5*Math.PI/180,PIT0=Math.asin(1/Math.sqrt(3));let yaw=YAWH,pitch=PIT0,vy=0,back=false;
/* sx, sz = ทิศออกนอกกระดานของช่องนั้น ตึกอยู่ฝั่งในและหันหน้าออก ชื่อช่องอยู่ฝั่งนอก เหมือนกันทั้งสี่ด้าน
   dir = ทิศตัวหนังสือ ฐานหันออกนอกกระดาน ช่องมุมหันตามแถวหน้า (0, 8) และแถวหลัง (16, 24) */
const cell=i=>{const[c,r]=at(i),x0=ex[c],x1=ex[c+1],z0=ez[r],z1=ez[r+1],cor=x1-x0>1.2&&z1-z0>1.2,side=!cor&&(c===0||c===8),mx=(x0+x1)/2,mz=(z0+z1)/2,sx=mx<0?-1:1,sz=mz<0?-1:1,hx=(x1-x0)/2,hz=(z1-z0)/2;
 return{x0,x1,z0,z1,cor,side,sx,sz,dir:side?(sx>0?1:3):sz>0?0:2,lx:side?mx+sx*.22:mx,lz:side||cor?mz:mz+sz*.22,bx:side?mx-sx*(hx-.21):cor?mx-sx*.3:mx,bz:side?mz:cor?mz-sz*.3:mz-sz*(hz-.21)}};const C=T.map((_,i)=>cell(i));
/* ตึกร้าน 4 ขั้น */
/* ---------- โมเดลจากไฟล์ (js/models.js สร้างด้วย tools/convert.py) ---------- */
const models={},raw=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
function model(set){for(const[k,d]of Object.entries(set)){const o=models[k]={...d,P:raw(d.p,Uint16Array),N:raw(d.n,Int8Array),H:raw(d.h,Int8Array),U:raw(d.u,Uint16Array),I:raw(d.i,Uint16Array)};for(const x of'pnhui')delete o[x];if(d.m){o.J=raw(d.j,Uint8Array);o.W=raw(d.w,Uint8Array);o.M=d.mq?Float32Array.from(raw(d.m,Int16Array),v=>v/d.mq):raw(d.m,Float32Array)}
 o.img=new Image();o.img.onload=()=>{o.ready=1;upModel(o);if(k==='island')base.on=false};o.img.src=d.tex;delete o.tex;delete o.m;delete o.j;delete o.w}}
function upModel(o){if(!gl||!o.ready)return;const buf=(a,t=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,a,gl.STATIC_DRAW)},at=(i,n,t,nm)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,nm,0,0)};
 o.v=gl.createVertexArray();gl.bindVertexArray(o.v);buf(o.P);at(0,3,gl.UNSIGNED_SHORT,true);buf(o.N);at(1,3,gl.BYTE,true);buf(o.H);at(2,3,gl.BYTE,true);buf(o.U);at(4,2,gl.UNSIGNED_SHORT,true);if(o.J){buf(o.J);at(5,4,gl.UNSIGNED_BYTE,false);buf(o.W);at(6,4,gl.UNSIGNED_BYTE,true)}buf(o.I,gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);
 o.t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o.t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,o.img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}
/* ตัวที่วางในฉาก: m ตำแหน่ง, bones ท่ากระดูก, glow สีเรือง */
const props=new Set();
/* ผสมสองเฟรมที่ติดกัน และผสมระหว่างท่า (idle, walking, running) */
function boneMix(o,out,mix){out.fill(0);for(const[clip,t,w]of mix){if(w<=0)continue;const[s,n,d]=o.clips[clip],x=((t/d)%1+1)%1*n,a=Math.floor(x)%n,u=x-Math.floor(x),z=o.nj*12,A=(s+a)*z,B=(s+(a+1)%n)*z;for(let i=0;i<z;i++)out[i]+=w*(o.M[A+i]*(1-u)+o.M[B+i]*u)}}
const GLOW=-2,GOLD=-3;
/* ---------- ฮีโร่ 8 ตัว แยกชิ้นส่วนเพื่อขยับแขนขา ---------- 
   ท่าเคลื่อนที่: cloud ขี่เมฆ, stomp กระทืบ, run วิ่ง, roll กลิ้ง, moon ขี่พระจันทร์, heli ใบพัด, leap กระโดดไกล, warp หายตัว */
const MV={wan:'cloud',kim:'stomp',wai:'run',mit:'roll',mae:'moon',oh:'heli',sab:'leap',maya:'warp'},PARTS=['body','head','aL','aR','lL','lR','ex'];
const mat=(t,r=[0,0,0],k=[1,1,1])=>[...rot([k[0],0,0],r),0,...rot([0,k[1],0],r),0,...rot([0,0,k[2]],r),0,...t,1];
const mul=(a,b)=>{const o=[];for(let c=0;c<4;c++)for(let r=0;r<4;r++)o.push(a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3]);return o};
/* ฮีโร่ที่มีโมเดลและกระดูกจาก Meshy: ท่าเดินตามระยะ [ใกล้ 1–3 ช่อง, กลาง 4–6, ไกล] และความเร็วของแต่ละท่า
   dash กับ spin เล่นครั้งเดียวตอนออกตัวแล้วต่อด้วย running ท่าพิเศษ cheer กับ hit เรียกผ่าน V.act()
   LUX ตีลังกา (flip) ตอนชนะและซื้อกิจการ HEX หมุนตัว (spin) แทน cheer */
const RIG={zig:['walking','walking','running'],aegis:['walking','running','sprint'],vex:['walking','skip','dash'],lux:['walking','running','dash'],nova:['walking','running','running'],hex:['strut','waddle','spin']},RATE={walking:1.9,running:1.9,sprint:1.5,skip:1.6,dash:1.35,cheer:1.1,hit:1.4,strut:2.1,waddle:1.8,spin:1.1,flip:1.2},SHOT=new Set(['cheer','hit','flip','spin']);
function rigged(k){const it={o:k,on:true,m:mat([0,0,0]),bones:new Float32Array(156*4),glow:0},o={st:'rig',k,it,m:it.m,ph:0,vg:0,w:{idle:1},kill(){props.delete(it)},set on(v){it.on=v}};props.add(it);
 o.play=(clip,sec)=>{const C=models[k]?.clips||{};if(C.flip&&(clip==='hit'||clip==='cheer'&&!sec))clip='flip';else if(clip==='cheer'&&!C.cheer)clip='spin';const c=C[clip];if(!c||calm)return 0;const d=Math.min(sec||c[2],c[2])/RATE[clip];o.one={clip,t:0,d};return d*1000};
 o.pose=(x,y,z,ry,go,u,t,dt,k2)=>{const M=models[k],e=calm?1:Math.min(1,dt*11);if(go&&!o.was)o.ph=0;o.was=go;o.ph+=dt;o.vg+=((o.vold?1:0)-o.vg)*Math.min(1,dt*3);if(go)o.one=null;
  let on='idle';if(go){const f=o.far||1;on=RIG[k][place.fast||f>6?2:f>3?1:0];if((on==='dash'||on==='spin')&&o.ph*RATE[on]>(M?.clips?.[on]?.[2]||0)*.93)on='running'}else if(o.one){o.one.t+=dt;if(o.one.t<o.one.d-.12)on=o.one.clip;else o.one=null}
  if(M?.ready){if(!M.clips[on])on='idle';if(o.one)o.last=o.one.t;const m=[];o.w[on]??=0;for(const c in o.w){o.w[c]+=((c===on?1:0)-o.w[c])*e;if(c!==on&&o.w[c]<.01){delete o.w[c];continue}}
   const sum=Object.values(o.w).reduce((a,b)=>a+b,0);for(const c in o.w)m.push([c,c==='idle'?(calm?0:t/1000):!go&&SHOT.has(c)?Math.min((o.one?.clip===c?o.last:o.last+=dt)*RATE[c],M.clips[c][2]*.985):o.ph*RATE[c],o.w[c]/sum]);boneMix(M,it.bones,m)}
  const s=.62*k2*(1+o.vg*.3+(o.vg>.02&&o.vg<.98?Math.sin(t/45)*.04:0));it.glow=o.vg*(calm?1:.75+Math.sin(t/140)*.25);it.m=mat([x,y,z],[0,ry,0],[s,s,s]);o.m=mat([x,y+o.vg*.25,z],[0,ry,0])};return o}
function person(k){if(RIG[k])return rigged(k);const p={};PARTS.forEach(n=>p[n]=new Mesh());const c=CH[k].c,B=p.body,H=p.head,X=p.ex,GL=-4;
 const eyes=(y,z,dx=.095,s=.075,col='#23253a')=>{for(const e of[-1,1])H.add(SPH,col,[e*dx,y,z],[s*.85,s*1.25,s*.5],undefined,GL).add(SPH,'#ffffff',[e*dx+.012,y+.022,z+.018],s*.36)};
 const limb=(suit,hand,boot)=>{for(const n of['aL','aR'])p[n].add(SPH,suit,[0,-.04,0],[.12,.17,.12],undefined,GL).add(SPH,hand,[0,-.13,.01],.125,undefined,GL);for(const n of['lL','lR'])p[n].add(cyl(.9),suit,[0,-.06,0],[.13,.14,.13]).add(SPH,boot,[0,-.13,.03],[.16,.12,.22],undefined,GL)};
 const suit=(main,belt)=>B.add(SPH,main,[0,.02,0],[.34,.36,.29],undefined,GL).add(cyl(),belt,[0,-.06,0],[.325,.045,.28]);
 const cape=(col,l=.36)=>{B.rb(col,[0,-.02,-.17],[.34,l,.035],.016,[.22,0,0]).add(cyl(),col,[0,.15,-.02],[.24,.06,.24])};
 if(k==='wan'){/* เมฆา ผมเป็นก้อนเมฆ */suit(c,'#ffffff');B.add(cyl(.55),c,[0,-.09,0],[.42,.14,.38]);limb('#ffd9e8','#f6c7a0','#ffffff');H.add(SPH,'#f6c7a0',[0,0,0],.46);[[0,.17,-.05,.36],[-.18,.12,-.04,.26],[.18,.12,-.04,.26],[-.23,-.04,-.06,.22],[.23,-.04,-.06,.22],[0,.02,-.17,.34],[.08,.25,0,.2]].forEach((a,i)=>H.add(SPH,i%2?'#ffc9de':'#ffe3ee',a.slice(0,3),a[3]));eyes(-.01,.215);for(const e of[-1,1])H.add(SPH,'#ff9db8',[e*.15,-.08,.185],[.07,.045,.03]);[[0,0,0,.38],[-.2,-.02,.02,.28],[.2,-.02,.02,.28],[.05,-.03,.17,.26],[-.05,-.03,-.17,.26]].forEach(a=>X.add(SPH,'#ffffff',a.slice(0,3),[a[3],a[3]*.62,a[3]]))}
 if(k==='kim'){/* คชา ช้าง */suit(c,'#7a4a12');B.add(SPH,'#ffe08a',[0,.02,.13],[.13,.13,.05],undefined,GOLD);cape('#6a3fa0');limb('#8ea2bb','#8ea2bb','#7a4a12');H.add(SPH,'#8ea2bb',[0,.01,0],[.48,.46,.44]);for(const e of[-1,1])H.add(SPH,'#8ea2bb',[e*.29,.02,-.03],[.3,.36,.09],[0,e*-.35,0]).add(SPH,'#d9a9b8',[e*.3,.02,.0],[.2,.25,.07],[0,e*-.35,0]).add(cyl(0),'#ffffff',[e*.1,-.16,.22],[.06,.14,.06],[2.4,0,0]);[[0,-.05,.25,.15],[0,-.13,.29,.13],[0,-.2,.31,.115],[0,-.25,.36,.1]].forEach(a=>H.add(SPH,'#9db0c8',a.slice(0,3),a[3]));eyes(.05,.2,.12);H.rb('#6a3fa0',[0,.21,-.01],[.3,.07,.28],.03)}
 if(k==='wai'){/* เทอร์โบ หมาแว่นตานักบิน */suit(c,'#ffffff');limb(c,'#fff0dc','#e5484d');for(const n of['lL','lR'])for(const z of[-.05,.1])p[n].add(SPH,'#23253a',[0,-.18,z],.07);H.add(SPH,'#d9954f',[0,0,0],[.46,.44,.44]).add(SPH,'#fff0dc',[0,-.08,.18],[.22,.17,.2]).add(SPH,'#23253a',[0,-.04,.285],[.08,.06,.05],undefined,GL);for(const e of[-1,1])H.add(SPH,'#8a5530',[e*.23,.02,-.03],[.12,.34,.2],[0,0,e*.35]);eyes(.03,.2,.1);H.rb('#23253a',[0,.16,.0],[.44,.06,.42],.03);for(const e of[-1,1])H.add(cyl(),'#5cc8ff',[e*.09,.17,.2],[.14,.05,.14],[1.35,0,0],GL);X.add(SPH,'#d9954f',[0,.04,-.04],[.09,.22,.09],[-.5,0,0]).rb('#ffd43b',[-.06,.2,-.1],[.09,.05,.26],.02).rb('#ffd43b',[.06,.17,-.1],[.09,.05,.22],.02)}
 if(k==='mit'){/* ลุงนิ่ม ตัวลิ่น ม้วนเป็นลูกบอล */suit('#e6cfa6',c);limb('#c79f6c','#e6cfa6','#7c5a34');H.add(SPH,'#e6cfa6',[0,-.02,.03],[.4,.38,.42]).add(SPH,'#e6cfa6',[0,-.08,.23],[.16,.13,.22]).add(SPH,'#23253a',[0,-.06,.34],.05);for(let r=0;r<3;r++)for(let i=-2;i<3;i++)H.add(SPH,r%2?'#a97a45':'#8d6236',[i*.095,.13+r*.035-Math.abs(i)*.03,.08-r*.11],[.14,.09,.16]);eyes(.02,.205,.1,.065);for(const e of[-1,1])H.add(SPH,'#ffffff',[e*.1,.09,.2],[.1,.03,.04],[0,0,e*.25]);for(let r=0;r<4;r++)for(let i=-1;i<2;i++)B.add(SPH,r%2?'#a97a45':'#8d6236',[i*.11,.12-r*.08,-.12-r*.012],[.15,.12,.09]);X.add(SPH,'#7c5530',[0,0,0],.44);for(let a=0;a<9;a++)for(let i=-1;i<2;i++){const t=a/9*Math.PI*2+(i?0:.35);X.add(SPH,(a+i)&1?'#a97a45':'#8d6236',[i*.12,Math.cos(t)*(i?.17:.2),Math.sin(t)*(i?.17:.2)],[.16,.13,.13])}}
 if(k==='mae'){/* ดารา ขี่พระจันทร์เสี้ยว */suit(c,'#ffd65a');B.add(cyl(.5),c,[0,-.1,0],[.44,.16,.4]);limb('#cdb6f5','#e8b48c','#4b2a91');H.add(SPH,'#e8b48c',[0,0,0],.45).add(SPH,'#3a2675',[0,.06,-.06],[.5,.46,.44]).add(SPH,'#3a2675',[-.2,-.12,-.1],[.18,.36,.2]).add(SPH,'#3a2675',[.2,-.12,-.1],[.18,.36,.2]);for(const e of[-1,1])H.add(SPH,'#3a2675',[e*.18,.24,-.04],.18).add(SPH,'#ffd65a',[e*.18,.34,-.04],.06,undefined,GLOW);eyes(-.02,.205);H.add(cyl(0,4),'#ffe27a',[0,.15,.2],[.08,.09,.05],undefined,GLOW).add(cyl(0,4),'#ffe27a',[0,.1,.205],[.08,.09,.05],[Math.PI,0,0],GLOW);for(let i=0;i<13;i++){const t=Math.PI*(1.08+.84*i/12),w=Math.sin(Math.PI*i/12);X.add(SPH,'#ffd65a',[Math.cos(t)*.34,Math.sin(t)*.34+.2,0],[.06+.13*w,.06+.13*w,.07+.13*w],undefined,GOLD)}}
 if(k==='oh'){/* น็อต หุ่นยนต์ใบพัด */B.rb('#eef0f7',[0,.02,0],[.32,.32,.27],.08,undefined,GL).add(cyl(),c,[0,.04,.135],[.14,.03,.14],[Math.PI/2,0,0]).add(cyl(),'#5cf0ff',[0,.04,.15],[.08,.02,.08],[Math.PI/2,0,0],GLOW);limb(c,'#eef0f7',c);H.rb('#eef0f7',[0,0,0],[.5,.38,.4],.12,undefined,GL).rb('#23253a',[0,-.01,.19],[.38,.24,.05],.024,undefined,GL);for(const e of[-1,1])H.add(SPH,'#5cf0ff',[e*.09,0,.215],[.07,.1,.02],undefined,GLOW).add(cyl(),c,[e*.26,0,0],[.16,.07,.16],[0,0,Math.PI/2],GL);H.rb('#5cf0ff',[0,-.08,.216],[.08,.018,.015],.005,undefined,GLOW).add(cyl(),'#8a8fa8',[0,.24,0],[.05,.14,.05]);X.add(SPH,c,[0,0,0],.09,undefined,GL);for(const e of[-1,1])X.rb('#ffd43b',[e*.2,0,0],[.34,.025,.1],.01,[e*.25,0,0])}
 if(k==='sab'){/* กบซ่า */suit('#39414d','#e0457b');B.add(cyl(),'#e0457b',[0,.17,0],[.27,.08,.27]).rb('#e0457b',[.08,.08,-.18],[.09,.28,.03],.014,[.5,0,.2]);limb('#5cc46a','#8fe08a','#5cc46a');H.add(SPH,'#5cc46a',[0,-.02,0],[.52,.38,.44]).add(SPH,'#c9f2b0',[0,-.1,.06],[.42,.2,.36]);for(const e of[-1,1])H.add(SPH,'#5cc46a',[e*.15,.17,.06],.2).add(SPH,'#ffffff',[e*.15,.18,.12],.14,undefined,GL).add(SPH,'#23253a',[e*.15,.18,.185],[.075,.09,.03],undefined,GL);H.rb('#2f7a43',[0,-.07,.215],[.2,.018,.02],.006)}
 if(k==='maya'){/* มายา จิ้งจอก */suit(c,'#ffd65a');cape('#3a2675',.4);limb('#39264f','#ffffff','#39264f');H.add(SPH,'#ee7a3c',[0,0,0],[.48,.42,.42]);for(const e of[-1,1])H.add(SPH,'#ffffff',[e*.12,-.08,.13],[.24,.18,.2]).add(cyl(0,4),'#ee7a3c',[e*.17,.25,-.02],[.2,.26,.14],[0,0,e*-.2]).add(cyl(0,4),'#39264f',[e*.18,.31,-.02],[.11,.13,.09],[0,0,e*-.2]);H.add(SPH,'#ee7a3c',[0,-.05,.2],[.13,.11,.18]).add(SPH,'#23253a',[0,-.03,.29],.055);eyes(.02,.2,.11);[[0,0,0,.14],[0,.09,-.07,.18],[0,.2,-.1,.2],[0,.31,-.07,.17]].forEach(a=>X.add(SPH,'#ee7a3c',a.slice(0,3),a[3]));X.add(SPH,'#ffffff',[0,.4,-.02],.13)}
 for(const n of PARTS)if(p[n].d.length)p[n].up();
 const o={p,k,st:MV[k],m:mat([0,0,0]),lift:0,sp:0,kill(){PARTS.forEach(n=>p[n].kill())},set on(v){PARTS.forEach(n=>p[n].on=v)}};
 /* ท่าทางต่อเฟรม: go = กำลังเดินทาง, u = ความคืบหน้าในช่องนี้ 0–1 */
 o.pose=(x,y,z,ry,go,u,t,dt,k2,cur)=>{const s=o.st,T1=t/1000,ph=t/1000*(s==='run'?26:s==='stomp'?9:12),fly=s==='cloud'||s==='moon'||s==='heli';o.lift+=((fly?(go?.55:s==='heli'?0:.16):0)-o.lift)*(calm?1:Math.min(1,dt*8));
  const br=calm?0:Math.sin(T1*3+o.k.charCodeAt(1)),arc=Math.sin(u*Math.PI);let hy=0,lean=0,rollz=0,sq=1,yawA=0,big=k2,swA=0,swL=0,aOut=.35,arms=0,ball=false;
  if(go){if(s==='run'){swA=Math.sin(ph)*1.3;swL=Math.sin(ph)*1.15;lean=.42;hy=Math.abs(Math.sin(ph))*.05}
   else if(s==='stomp'){swL=Math.sin(u*Math.PI*2)*.7;swA=-swL*.8;hy=arc*.16;rollz=Math.sin(u*Math.PI*2)*.13;sq=u>.82||u<.1?.84:1.04}
   else if(s==='roll'){ball=true;hy=arc*.1;o.sp+=dt*17}
   else if(s==='leap'){hy=arc*.95;lean=.25*(1-2*u);sq=.8+arc*.4;swL=.9*arc;arms=-2.3*arc}
   else if(s==='warp'){const g=u<.5?1-u*2:u*2-1;big=k2*Math.max(.04,g);yawA=(1-g)*9;hy=(1-g)*.35;arms=-2.4}
   else if(s==='cloud'){lean=.18;rollz=Math.sin(T1*7)*.09;arms=-.5}else if(s==='moon'){lean=.12;rollz=Math.sin(T1*5)*.12;arms=-1.9}else{lean=.36;swL=.5;arms=.7}}
  else{sq=1+br*.018;swA=br*.06;if(cur&&!calm){if(s==='leap')hy=Math.max(0,Math.sin(T1*5))*.12;else if(s==='stomp')rollz=Math.sin(T1*4)*.06}}
  const fy=y+hy+o.lift+(fly?br*.025:0),root=mat([x,fy,z],[lean,ry+yawA,rollz],[big,big*sq,big]);o.m=mat([x,fy,z],[0,ry,0]);
  const put=(n,l)=>p[n].m=mul(root,l),sit=s==='cloud'&&k!=='lux'||s==='moon';
  if(s==='roll'){p.ex.on=ball&&p.body.on0!==false;for(const n of PARTS)if(n!=='ex')p[n].on=!ball}
  put('body',mat([0,.35,0]));put('head',mat([0,.7+br*.008,.0],[go&&s==='run'?-.3:0,0,br*.03]));
  const wave=cur&&!go&&!calm&&s!=='stomp'?1:0;put('aL',mat([-.2,.43,.01],[arms+swA,0,-aOut-(s==='heli'&&go?.7:0)]));put('aR',mat([.2,.43,.01],[arms-swA,0,wave?2.5+Math.sin(T1*9)*.35:aOut+(s==='heli'&&go?.7:0)]));
  put('lL',mat([-.09,.2,0],[sit?-1.1:swL,0,0]));put('lR',mat([.09,.2,0],[sit?-1.1:(s==='leap'||s==='heli')?swL:-swL,0,0]));
  if(s==='cloud')put('ex',mat([0,.02,0],[0,Math.sin(T1)*.2,0]));if(s==='moon')put('ex',mat([0,.04,0],[0,0,Math.sin(T1*2)*.08]));if(s==='heli')put('ex',mat([0,1.02,0],[0,T1*(go?38:calm?0:5),0]));if(s==='warp')put('ex',mat([0,.26,-.17],[0,0,calm?0:Math.sin(T1*3.4)*.3]));if(s==='run')put('ex',mat([0,.27,-.2],[0,0,Math.sin(T1*(go?24:8))*.5]));if(s==='roll')p.ex.m=mat([x,fy+.25*k2,z],[o.sp,ry,0],[k2,k2,k2]);
  o.top=ball?.75:1.15};
 return o}
/* ขั้นของสนาม: now = ขั้นที่เห็น, t0 = เวลาที่ขั้นล่าสุดเริ่มโผล่ ชิ้นใหม่เรืองแสงพุ่งขึ้นจากพื้น สีทั้งสนามค่อย ๆ เปลี่ยนตาม */
const arena={p:[],now:0,born:[-1e9,0,0,0,0]};
function stage(n,quick){n=Math.max(0,Math.min(4,n));if(n===arena.now)return 0;const up=n>arena.now&&!quick&&!calm&&mode==='game',t=performance.now();for(let k=1;k<5;k++)if(k>arena.now&&k<=n)arena.born[k]=up?t+500+(k-arena.now-1)*500:-1e9;arena.now=n;
 if(!up)return 0;const ms=2600;cut('arena');look('home',ms);SFX.play('stage');actEnd=t+ms;setTimeout(()=>shine(0,0,PR+.75,PY-.2,3.2,hex(ARENA[n].c)),450);return ms}
function drawArena(dt){const r=models.arena?.ready,g=ARENA[arena.now],e=calm?1:1-Math.exp(-dt*2.2),t=performance.now(),c=hex(g.c);pad.on=!r;arena.p.forEach((q,k)=>{q.on=!!r&&k<=arena.now&&t>=arena.born[k];if(!q.on){q.tint=[...c];q.ta=g.a;return}
 q.tint=q.tint.map((v,i)=>v+(c[i]-v)*e);q.ta+=(g.a-q.ta)*e;q.lift+=(g.l-q.lift)*e;const u=k?Math.min(1,(t-arena.born[k])/1300):1,b=u<1?1-Math.exp(-6*u)*Math.cos(u*11)*(1-u):1;q.heat=u<1?Math.pow(1-u,1.4):0;
 q.m=mat([0,FY+.1418*SH*b-(1-Math.min(1,b))*.5,0],[0,YAWH,0],[SA*(.86+.14*b),SH*Math.max(.02,b),SA*(.86+.14*b)])})}
const base=new Mesh(),land=new Mesh(),ring=new Mesh(),arrow=new Mesh();
/* ลานทอยเต๋ากลางเกาะ: DS = ขนาดเต๋า, PR = รัศมีลาน, PY = ผิวลาน DX, DZ = ที่วางก่อนทอยครั้งแรก การกลิ้งอยู่ใน js/dice.js */
const DS=.58,PR=1.8,PY=.45,DX=i=>(i-.5)*.86,DZ=i=>(.5-i)*.86,pad=new Mesh();
/* สนามกลางจาก Meshy แบ่ง 5 ชิ้นใหญ่ (parts ใน models.js) โผล่ทีละขั้นตามเงินที่เข้ากองกลาง SA, SH = ขนาดแนวนอนกับแนวตั้ง
   ARENA = สีของแต่ละขั้น [สีหินและเส้นแสง, ความเข้มของสีที่ย้อม, ความสว่าง] ขั้นสุดท้ายใช้สีจริงของโมเดล */
const SA=6.88,SH=4.2,ARENA=[['#5d6684',.88,.9],['#2f7fe0',.62,1],['#12b39a',.5,1.06],['#ff7a3c',.42,1.1],['#ffd35c',0,1.22]].map(([c,a,l])=>({c,a,l}));
/* เกาะจาก Meshy: ISL = ขนาดในฉาก, FY = ความสูงผิวลาน (ในโมเดลลานอยู่ที่ y .145 และช่องมุมพอดีขอบโค้งที่ .363)
   วางของใหม่บนลานผ่าน props โดยให้ฐานอยู่ที่ FY กลางลานเป็นที่ทอยเต๋า ที่ว่างที่เหลือคือสี่มุมในของกรอบ x, z ตั้งแต่ -3.5 ถึง 3.5 */
const ISL=13.5,FY=.06;
function decor(){const X=D+3.5;
 props.add({o:'island',on:true,m:mat([0,FY-.145*ISL,0],[0,0,0],[ISL,ISL,ISL])});
 /* ลานชั่วคราวระหว่างรอโหลดโมเดล */base.rb('#2f3052',[0,FY-.3,0],[X*2+.6,.6,X*2+.6],.2).up();
 /* ลานสำรองระหว่างรอโหลดโมเดล */pad.add(cyl(1,96),'#8f88b8',[0,PY-.2,0],[PR*2+.3,.4,PR*2+.3]).add(cyl(1,96),'#23253a',[0,PY-.05,0],[PR*2-.1,.1,PR*2-.1]).up();
 arena.p=[0,1,2,3,4].map(k=>{const q={o:'arena',part:k,on:false,m:mat([0,0,0]),tint:hex(ARENA[0].c),ta:ARENA[0].a,lift:.9};props.add(q);return q});
 /* แผ่นฐานใต้การ์ดทั้งวง */for(const e of[-1,1])ring.add(BOX,'#cfc9e0',[0,(FY+Y)/2,e*(EZ+3.5)/2],[EX*2,Y-FY,EZ-3.5]).add(BOX,'#cfc9e0',[e*(EX+3.5)/2,(FY+Y)/2,0],[EX-3.5,Y-FY,7]);ring.up();arrow.add(cyl(.0,4),'#ffd43b',[0,0,0],[.3,.26,.3],[Math.PI,0,0],GLOW).up()}
/* หน้าการ์ดทุกช่อง วาดบนพื้นโปร่ง (สีกระดาษมาจาก tint) ช่องข้าง 256x480 ช่องมุม 512x480 อยู่แถวล่าง
   ด้านบนของภาพ = ฝั่งในกระดาน: แถบสีย่าน ชื่อ ที่ว่างให้ตัวละคร แล้วราคาอยู่ขอบนอก */
const AW=2304,AH=1920,SLOT=(()=>{let a=0,b=0;return C.map(c=>c.cor?[256+512*b++,1440,512]:[a%9*256,(a++/9|0)*480,256])})(),INK='#2b2d42',LINE='#8f89a8';
const ICON={
 card(x){x.rotate(-.14);x.fillStyle='#7a4fd0';x.beginPath();x.roundRect(-52,-68,104,136,16);x.fill();x.fillStyle='#fff';x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?17:38;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.fill()},
 bolt(x){x.fillStyle='#f5a800';x.beginPath();[[14,-76],[-46,12],[-6,12],[-16,76],[46,-16],[6,-16]].forEach(a=>x.lineTo(...a));x.fill()},
 fix(x){x.rotate(.6);x.fillStyle='#c98a4b';x.beginPath();x.roundRect(-10,-30,20,108,9);x.fill();x.fillStyle='#e0564f';x.beginPath();x.roundRect(-50,-66,100,42,10);x.fill()},
 start(x){x.fillStyle='#2fae66';x.beginPath();[[-96,0],[-20,-66],[-20,-28],[92,-28],[92,28],[-20,28],[-20,66]].forEach(a=>x.lineTo(...a));x.fill()},
 lost(x){x.strokeStyle='#7a4fd0';x.lineWidth=17;x.beginPath();for(let i=0;i<=90;i++){const a=i/90*Math.PI*5.2,r=6+i*.78;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.stroke()},
 stage(x){x.fillStyle=x.strokeStyle='#f0a81c';x.lineWidth=13;for(const e of[-1,1]){x.beginPath();x.arc(e*46,-36,22,0,7);x.stroke()}x.beginPath();x.moveTo(-50,-72);x.lineTo(50,-72);x.quadraticCurveTo(48,22,0,26);x.quadraticCurveTo(-48,22,-50,-72);x.fill();x.fillRect(-9,20,18,32);x.beginPath();x.roundRect(-40,48,80,24,8);x.fill()},
 wheel(x){x.rotate(.62);x.fillStyle='#e0564f';x.beginPath();x.moveTo(-28,14);x.lineTo(-58,58);x.lineTo(58,58);x.lineTo(28,14);x.fill();x.fillStyle='#4b8fe6';x.beginPath();x.moveTo(0,-88);x.quadraticCurveTo(44,-34,30,52);x.lineTo(-30,52);x.quadraticCurveTo(-44,-34,0,-88);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(0,-16,14,0,7);x.fill();x.fillStyle='#f5a800';x.beginPath();x.moveTo(-17,58);x.lineTo(0,92);x.lineTo(17,58);x.fill()}};
/* ราคาบนช่องเปลี่ยนตามขั้นสนาม g = ตัวคูณมูลค่าที่ดิน */
let priceK=1,resend=null;const prices=g=>{if(g===priceK)return;priceK=g;resend?.()};
function drawAtlas(){const c=document.createElement('canvas');c.width=AW;c.height=AH;const x=c.getContext('2d');x.textAlign='center';x.lineJoin=x.lineCap='round';const F1='Mitr,"Noto Sans Thai",sans-serif';
 const put=(t,px,py,z,mx=224,wt=500)=>{do x.font=`${wt} ${z--}px ${F1}`;while(x.measureText(t).width>mx);x.fillStyle=INK;x.fillText(t,px,py)};
 const icon=(k,px,py,z=1)=>{x.save();x.translate(px,py);x.scale(z,z);ICON[k](x);x.restore()};
 const send=()=>{x.clearRect(0,0,AW,AH);T.forEach((t,i)=>{const[X,Yy,w]=SLOT[i],m=X+w/2;
   if(C[i].cor){const o=m+(i%16?18:-18);icon(t.k,o,Yy+168,1.15);put(t.n,o,Yy+338,62,400)}
   else if(t.p){x.fillStyle=G[t.g];x.fillRect(X,Yy,w,100);x.fillStyle=LINE;x.fillRect(X,Yy+98,w,4);put(t.n,m,Yy+206,52);put(f(Math.round(t.p*priceK/100)*100),m,Yy+444,48,224,500)}
   else{put(t.n,m,Yy+82,52);icon(t.k,m,Yy+(t.k==='card'?250:236));if(t.k!=='card')put(f(CFG.station.fee),m,Yy+444,48,224,500)}
   x.strokeStyle=LINE;x.lineWidth=7;x.strokeRect(X,Yy,w,480)});
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.bindTexture(gl.TEXTURE_2D,atlas);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D)};
 resend=send;send();document.fonts&&document.fonts.load('600 40px Mitr','กข1').then(send,()=>{})}
/* ลูกเต๋า */
const PV=[[],[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]],[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]];
/* ตัวเต๋าเป็นโมเดล die (หน้าเปล่า) จุดแต้มวาดใน pips() ของ shader ตามตำแหน่งเดียวกับ PV ด้านล่าง จึงตรงกับแต้มเสมอ
   คืน Mesh ว่างไว้ถือตำแหน่ง body = เต๋าสำรองระหว่างรอโหลด และเป็นไส้ในหลังโหลดเสร็จ หน้า: 1 +y, 6 -y, 2 +z, 5 -z, 3 +x, 4 -x */
function mkDie(){const m=new Mesh(),B=m.body=new Mesh();B.add(RB([DS,DS,DS],DS*.27,6),'#ffffff',[0,0,0],1,undefined,-4);m.prop={o:'die',on:false,m:m.m,gloss:1};props.add(m.prop);
 [[1,1,1],[6,1,-1],[2,2,1],[5,2,-1],[3,0,1],[4,0,-1]].forEach(([v,ax,s])=>PV[v].forEach(([a,b])=>{const p=[0,0,0],k=DS*(v===1?.26:.19),z=[k,k,k];p[ax]=s*DS*.488;p[(ax+1)%3]=a*DS*.23;p[(ax+2)%3]=b*DS*.23;z[ax]=DS*.06;B.add(SPH,'#14a0ff',p,z,undefined,GLOW)}));B.up();return m}
/* WebGL */
const L=(()=>{const v=[.5,1,.2],l=Math.hypot(...v);return v.map(x=>x/l)})();
const lightM=(()=>{const r=[L[2],0,-L[0]],l=Math.hypot(...r);r.forEach((_,i)=>r[i]/=l);const u=[L[1]*r[2]-L[2]*r[1],L[2]*r[0]-L[0]*r[2],L[0]*r[1]-L[1]*r[0]],k=1/9.6;return[r[0]*k,u[0]*k,-L[0]*.1,0,r[1]*k,u[1]*k,-L[1]*.1,0,r[2]*k,u[2]*k,-L[2]*.1,0,0,0,0,1]})();
const mkP=(v,f)=>{const p=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(([t,s])=>{const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n'+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)});gl.linkProgram(p);const o={p};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;o[n]=gl.getUniformLocation(p,n)}return o};
function init(){gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});if(!gl)return false;
 const inp='layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 h;layout(location=3)in vec3 c;layout(location=4)in vec2 t;uniform mat4 M;';
 const VS=`uniform mat4 VP,LM;uniform vec2 px;uniform float hull;out vec3 vn,vc,vs,wp,op;out vec2 vt;void main(){vec4 w=M*vec4(p,1.);op=p;vn=mat3(M)*n;wp=w.xyz;vc=c;vt=t;vs=(LM*vec4(w.xyz+normalize(vn)*.035,1.)).xyz*.5+.5;gl_Position=VP*w;if(hull>0.){vec4 e=VP*vec4(mat3(M)*h,0.);float k=gl_Position.w;vec2 d=(e.xy*k-gl_Position.xy*e.w)/px;float l=length(d);gl_Position.xy+=(l>1e-5?d/l:vec2(0))*hull*px*k;gl_Position.z+=${(.1*FAR*NEAR/(FAR-NEAR)).toFixed(5)}/max(k,1.);if(t.x>=0.)gl_Position=vec4(2.,2.,2.,1.);}}`,FS=`in vec3 vn,vc,vs,wp,op;in vec2 vt;uniform mat4 M;uniform sampler2D tx;uniform sampler2DShadow sh;uniform float hull,clay,glow,lift,gloss;uniform vec4 tint;uniform float heat;uniform vec3 L,eye;out vec4 o;
 /* จุดแต้ม: คืนระยะจากจุดที่ใกล้สุดเป็นเวกเตอร์ในพิกัดเต๋า และรัศมีของจุด */
 vec4 pips(vec3 p){vec3 a=abs(p);int ax=a.x>a.y&&a.x>a.z?0:a.y>a.z?1:2;bool ps=p[ax]>0.;int v=ax==0?(ps?3:4):ax==1?(ps?1:6):(ps?2:5);vec2 u=ax==0?p.yz:ax==1?p.zx:p.xy,e=vec2(9.);const float g=.23;
  if(v>3)e=u-sign(u)*g;else if(v>1)e=u-vec2(sign(u.x+u.y)*g);if(v%2==1&&length(u)<length(e))e=u;if(v==6){vec2 k=u-vec2(sign(u.x)*g,0.);if(length(k)<length(e))e=k;}
  return vec4(ax==0?vec3(0.,e):ax==1?vec3(e.y,0.,e.x):vec3(e,0.),v==1?.13:.093);}
 void main(){if(hull>0.){o=vec4(mix(vc*.16+vec3(.03,.03,.07),tint.rgb,heat),1.);return;}
 vec3 n=normalize(vn),E=normalize(eye-wp),b=vc;if(vt.x>=0.){vec4 q=texture(tx,vt);b=vc*(1.-q.a)+q.rgb;
  /* tint = สีผู้เล่น: หินม่วงและเส้นฟ้าของโมเดลเปลี่ยนเป็นสีนั้น ส่วนทองกับขาวคงเดิม */
  if(tint.a>0.){float lu=dot(b,vec3(.3,.5,.2)),st=smoothstep(.04,.16,b.b-b.g)*smoothstep(-.02,.1,b.b-b.r),cy=smoothstep(.12,.3,b.b-b.r)*smoothstep(-.05,.12,b.g-b.r);b=mix(b,tint.rgb*(.5+lu*1.35),st*tint.a);b=mix(b,mix(tint.rgb,vec3(1.),.45)*(.45+lu),cy*tint.a);}}b*=lift;b=mix(b,vec3(.8,.77,.75),vt.x>=0.?clay*.7:clay);
 float mt=clay>.5?0.:-vt.x,s=0.;if(all(lessThan(abs(vs.xy-.5),vec2(.49)))){for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)s+=texture(sh,vec3(vs.xy+vec2(x,y)*.0011,vs.z-.0016));s/=9.;}else s=1.;
 float d=max(dot(n,L),0.),df=smoothstep(.0,.75,d)*s;vec3 H=normalize(L+E),am=mix(vec3(.46,.42,.56),vec3(.72,.72,.84),n.y*.5+.5);
 if(n.y<.6&&wp.y>.2)am*=mix(.72,1.,smoothstep(0.,.45,wp.y-.27));vec3 c=b*(am*.92+vec3(.5,.45,.36)*df);float sp=max(dot(n,H),0.);
 if(mt>3.5)c+=smoothstep(.955,.985,sp)*.2*s+pow(1.-max(dot(n,E),0.),3.)*.12;else if(mt>2.5)c=b*(am*.8+.35*df)+vec3(1.,.85,.5)*(pow(sp,18.)*.55+.12);else if(mt>1.5)c=b*1.08+vec3(.05,.03,0.);
 if(gloss>0.&&vt.x>=0.){float au=smoothstep(.25,.6,b.r-b.b);c+=gloss*mix(vec3(smoothstep(.93,.985,sp)*.22*s+pow(1.-max(dot(n,E),0.),3.)*.14),vec3(1.,.82,.42)*(pow(sp,14.)*.6+pow(1.-max(dot(n,E),0.),2.)*.3),au);}
 if(gloss>0.){vec4 k=pips(op);float l=length(k.xyz)/k.w,aa=length(fwidth(op))/k.w;vec3 up=normalize(vec3(0.,1.,0.)-E*E.y),q=normalize(mat3(M)*vec3(1.,0.,0.))*k.x+normalize(mat3(M)*vec3(0.,1.,0.))*k.y+normalize(mat3(M)*vec3(0.,0.,1.))*k.z;
  float dn=-dot(q,up)/k.w;c=mix(c,vec3(.72,.93,1.),.75*exp(-max(l-1.,0.)*5.)*smoothstep(1.9,1.,l));
  vec3 pc=mix(vec3(.0,.27,.8),vec3(.0,.56,1.),smoothstep(-.75,.1,dn));pc=mix(pc,vec3(.22,.86,1.),smoothstep(1.,.0,length(vec2(l*.75,(dn-.42)*1.1))));c=mix(c,pc,smoothstep(1.+aa,1.-aa,l));}
 c+=glow*(pow(1.-max(dot(n,E),0.),2.)*vec3(1.,.55,.1)+vec3(.12,.05,0.));if(heat>0.){float fr=1.-max(dot(n,E),0.);c=mix(c,mix(vec3(1.),tint.rgb*1.1+.12,smoothstep(.15,.85,fr)),heat);}o=vec4(c,1.);}`,DS='uniform mat4 LM;void main(){gl_Position=LM*M*vec4(p,1.);}';
 prog=mkP(inp+VS,FS);dep=mkP(inp+DS,'void main(){}');
 /* รุ่นสำหรับโมเดลจากไฟล์: ถอดพิกัดที่บีบไว้ และขยับตามกระดูก */
 const inM=sk=>'layout(location=0)in vec3 p0;layout(location=1)in vec3 n0;layout(location=2)in vec3 h0;layout(location=4)in vec2 t;'+(sk?'layout(location=5)in vec4 jn;layout(location=6)in vec4 wt;uniform vec4 B[156];':'')+'uniform mat4 M;uniform vec4 lo;uniform float orb;const vec3 c=vec3(.35);',
  un=sk=>'void main(){vec3 p=lo.xyz+p0*lo.w,n=n0,h=h0;'+(sk?'vec4 r0=vec4(0.),r1=r0,r2=r0;for(int k=0;k<4;k++){int b=int(jn[k]+.5)*3;r0+=wt[k]*B[b];r1+=wt[k]*B[b+1];r2+=wt[k]*B[b+2];}vec4 q=vec4(p,1.);p=vec3(dot(r0,q),dot(r1,q),dot(r2,q));n=vec3(dot(r0.xyz,n),dot(r1.xyz,n),dot(r2.xyz,n));h=vec3(dot(r0.xyz,h),dot(r1.xyz,h),dot(r2.xyz,h));':/* orb = หลอมรูปทรงเป็นลูกกลม 0–1 */'if(orb>0.){vec3 d=normalize(p+vec3(1e-4));p=mix(p,d*.36,orb);n=normalize(mix(n,d,orb));h=mix(h,d,orb);}');
 mprog=[0,1].map(sk=>mkP(inM(sk)+VS.replace('void main(){',un(sk)).replace('if(t.x>=0.)gl_Position=vec4(2.,2.,2.,1.);',''),FS));mdep=[0,1].map(sk=>mkP(inM(sk)+DS.replace('void main(){',un(sk)),'void main(){}'));Object.values(models).forEach(upModel);
 atlas=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,atlas);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);
 smap=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,smap);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SM,SM);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 sfb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,sfb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,smap,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);batches.forEach(b=>{b.b=b.v=null;b.load()});drawAtlas();initSky();initBeam();return true}
/* ---------- ฉากอวกาศ ----------
   ท้องฟ้าวาดเต็มจอตามทิศของสายตา จึงหมุนตามกล้องแต่ไม่ขยับเมื่อเลื่อนหรือซูม
   PLANETS: q = เสี้ยวที่มองเห็น (0 = มุมเริ่มต้น), x, y = องศาจากกลางจอ, r = รัศมีเป็นองศา, k = 0 โลกมีเมฆ 1 ลายแถบ 2 หิน, ring = มีวงแหวน */
const PLANETS=[
 {q:0,x:19,y:17,r:11.5,k:0,a:'#1f56c4',b:'#5f9fe6'},{q:0,x:-8.5,y:12.5,r:1.9,k:1,a:'#f0a35c',b:'#ffe0a8',ring:1},{q:0,x:-19,y:4,r:1.1,k:2,a:'#8d86b8',b:'#cfc8ee'},
 {q:1,x:-12,y:14,r:5.5,k:1,a:'#8a4fd0',b:'#f08ac8',ring:1},{q:1,x:12,y:12,r:1.5,k:2,a:'#7f8fc0',b:'#cfe0ff'},
 {q:2,x:12,y:14.5,r:6,k:2,a:'#5b5190',b:'#9486c4'},{q:2,x:-9,y:12,r:1.8,k:0,a:'#1f9e9a',b:'#c8fff0'},
 {q:3,x:-14,y:15,r:7.5,k:1,a:'#d8604a',b:'#ffc27a'},{q:3,x:10,y:12,r:2,k:0,a:'#4a58d8',b:'#d5c8ff'}],NP=PLANETS.length;
let sky,cloud,noise,quadV,cloudV,cloudB;
const rnd=(n=>()=>{n=n*16807%2147483647;return n/2147483647})(7);
/* เมฆ: กลุ่มก้อนนุ่มลอยช้า ๆ สองวง วงในอยู่ใต้ขอบเกาะ วงนอกอยู่ไกลออกไป เว้นระยะไม่ให้ตัดกับหน้าผา
   u = ระยะแผ่ตามแนวนอนของจอ เมฆจึงแบนกว้างเสมอไม่ว่าหมุนไปทางไหน */
const PUFFS=[];for(let i=0;i<17;i++){const far=i>8,a0=(far?i-9:i)/(far?8:9)*Math.PI*2+rnd()*.4,r=far?17+rnd()*4:11.2+rnd()*1.6,y=far?-5.5+rnd()*3:-5.2-rnd()*1.6,k=far?1.35:1,n=5+(rnd()*3|0);
 for(let j=0;j<n;j++){const u=(j/(n-1)-.5)*2;PUFFS.push({a:a0,u:u*(far?3.4:2.1),r:r+(rnd()-.5)*.8,y:y+(1-u*u)*.55*k+(rnd()-.5)*.25,s:(1.05+(1-u*u)*.95+rnd()*.3)*k,v:far?.006:.01,t:rnd()})}}
const cloudD=new Float32Array(PUFFS.length*5);
function initSky(){
 const N=256,o=new Uint8Array(N*N*4),v=new Float32Array(N*N);for(let c=4,w=.5;c<=64;c*=2,w/=2){const g=Array.from({length:c*c},rnd),e=t=>t*t*(3-2*t);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x/N*c,Z=y/N*c,i=X|0,j=Z|0,u=e(X-i),q=e(Z-j),i1=(i+1)%c,j1=(j+1)%c;v[y*N+x]+=w*((g[j*c+i]*(1-u)+g[j*c+i1]*u)*(1-q)+(g[j1*c+i]*(1-u)+g[j1*c+i1]*u)*q)}}
 v.forEach((x,i)=>{o[i*4]=o[i*4+1]=o[i*4+2]=Math.max(0,Math.min(255,x*263));o[i*4+3]=255});
 noise=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,noise);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,o);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 sky=mkP('layout(location=0)in vec2 p;uniform vec3 R,U,F;uniform vec4 pr;out vec3 d;void main(){gl_Position=vec4(p,1.,1.);vec2 q=(p-pr.zw)/pr.xy;d=F+R*q.x+U*q.y;}',
 `in vec3 d;uniform sampler2D tx;uniform float t,px;uniform vec4 P[${NP}],Q[${NP}];uniform vec3 A[${NP}],B[${NP}];uniform vec4 Z;uniform float zs;out vec4 o;
 float jag(float y,float k){return(textureLod(tx,vec2(y*.09+k,k*3.1),0.).r-.5)*.34+(textureLod(tx,vec2(y*.42+k*2.,k),0.).r-.5)*.09;}
 float ns(vec3 v,float k){vec3 w=v*v;return texture(tx,v.yz*k).r*w.x+texture(tx,v.zx*k+.37).r*w.y+texture(tx,v.xy*k+.71).r*w.z;}
 vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
 float stars(vec3 v,float n,float den,float big){vec3 a=abs(v);float f;vec2 q;if(a.x>a.y&&a.x>a.z){q=v.yz/a.x;f=v.x>0.?1.:2.;}else if(a.y>a.z){q=v.zx/a.y;f=v.y>0.?3.:4.;}else{q=v.xy/a.z;f=v.z>0.?5.:6.;}
  q*=n;vec2 c=floor(q);vec3 h=h3(vec3(c+n,f*17.+n));if(h.z>den)return 0.;vec2 e=(q-c-.2-.6*h.xy)/(n*px);float m=h.z/den,s=mix(.7,1.5,m*m)*big,l=length(e),g=exp(-l*l/(s*s));
  if(big>1.2)g+=.55*m*max(0.,1.-l/(s*7.))*exp(-min(abs(e.x),abs(e.y))*1.6/s);return g*mix(.35,1.,m)*(.78+.22*sin(t*(1.+h.x*2.)+h.y*40.));}
 void main(){vec3 v=normalize(d);float e=clamp(-v.y,0.,1.);vec3 c=mix(vec3(.008,.01,.028),vec3(.026,.02,.06),smoothstep(.1,.95,e));
  float a=ns(v,.55),b=ns(v.zxy+.13,1.3),w=smoothstep(.42,.8,a*.72+b*.36);c+=w*mix(vec3(.03,.07,.2),vec3(.17,.05,.22),smoothstep(.35,.65,ns(v.yzx,.4)))*.6;c*=.82+.36*b;
  float st=stars(v,34.,.5,.9)*.8+stars(v,13.,.3,1.7);c+=st*mix(vec3(.75,.88,1.),vec3(1.,.9,.78),b);
  for(int i=0;i<${NP};i++){vec3 C=P[i].xyz;float r=P[i].w,q=dot(v,C);if(q<.7)continue;vec3 p=(v/q-C)/r;float l=length(p);if(l>2.6)continue;
   vec3 u=normalize(vec3(0.,1.,0.)-C*C.y),x=cross(C,u),S=normalize(u*.62-x*.62-C*.5);vec2 s=vec2(dot(p,x),dot(p,u));float aa=px*1.2/r,k=Q[i].x;
   vec3 gc=mix(A[i],B[i],.45);c+=gc*exp(-max(l-1.,0.)*(k>1.5?16.:9.))*smoothstep(1.6,1.,l)*(k>1.5?.08:.3)*smoothstep(-.9,.5,dot(p,S));
   vec2 g=vec2(s.x*.94+s.y*.34,(s.y*.94-s.x*.34)*3.3);float gr=length(g),rg=Q[i].y*smoothstep(1.4,1.4+aa*3.,gr)*smoothstep(2.15,2.15-aa*3.,gr)*(.62+.38*smoothstep(-.4,.4,sin(gr*24.)));vec3 rc=mix(B[i],vec3(1.),.25)*.9;
   if(g.y>0.)c=mix(c,rc*.8,rg*.85);
   if(l<1.+aa){float z=sqrt(max(0.,1.-l*l));vec3 n=p-C*z;vec2 m=s/(1.+z);float f;
    if(k<.5){float y=texture(tx,m*.33+Q[i].z+vec2(t*.0012,0.)).r;f=smoothstep(.5,.72,y+.12*texture(tx,m*1.3+Q[i].z).r-.06);}
    else if(k<1.5){float y=dot(s,vec2(-.34,.94));f=.5+.5*sin(y*11.+4.*texture(tx,vec2(m.x*.25,y*.5)+Q[i].z).r);f=smoothstep(.15,.85,f);}
    else{float y=texture(tx,m*.5+Q[i].z).r;f=smoothstep(.36,.62,y);}
    vec3 col=mix(A[i],B[i],f*.85);float L=dot(n,S);col*=.06+.86*smoothstep(-.25,.75,L);col=mix(col,vec3(.02,.018,.05),.35*smoothstep(.3,-.4,L));
    col+=mix(B[i],vec3(.6,.85,1.),.5)*pow(1.-z,3.)*(k>1.5?.1:.4)*smoothstep(-.4,.5,L);c=mix(c,col,smoothstep(1.+aa,1.-aa,l));}
   if(g.y<=0.)c=mix(c,rc,rg);}
  /* ฟ้าแลบ: Z = ทิศและความสว่าง zs = รูปทรงของเส้น มีเส้นหลักกับกิ่งสองกิ่ง */
  if(Z.w>0.){float q=dot(v,Z.xyz);if(q>.7){vec3 p=v/q-Z.xyz,u=normalize(vec3(0.,1.,0.)-Z.xyz*Z.y),x=cross(Z.xyz,u);vec2 s=vec2(dot(p,x),dot(p,u));float y=s.y/.17,m=jag(y,zs),k=0.;
   for(int i=0;i<3;i++){float y0=i==0?1.:i==1?.35:-.1,sd=i==1?1.:-1.,o1=i==0?0.:(y0-y)*.075*sd+jag(y,zs+float(i)*.31)*.5-jag(y0,zs+float(i)*.31)*.5,w=abs(s.x-m-o1),e=smoothstep(y0+.02,y0-.08,y)*smoothstep(i==0?-1.:y0-.75,i==0?-.6:y0-.2,y);k+=e*(i==0?1.:.6)*(exp(-w*w/(px*px*3.2))*1.6+exp(-w*70.)*.32);}
   c+=Z.w*(k*vec3(.66,.82,1.)+exp(-dot(s,s)*26.)*vec3(.1,.12,.3)*(.4+w*1.4));}}
  o=vec4(c,1.);}`);
 cloud=mkP('layout(location=0)in vec2 p;layout(location=1)in vec4 c;layout(location=2)in float s;uniform mat4 VP;uniform vec3 R,U;out vec2 q;out float k;void main(){q=p;k=s;gl_Position=VP*vec4(c.xyz+(R*p.x+U*p.y*.86)*c.w,1.);}',
 `in vec2 q;in float k;uniform sampler2D tx;uniform float t;out vec4 o;void main(){float l=length(q),n=texture(tx,q*.17+k+vec2(t*.002,0.)).r,a=smoothstep(1.,.35,l+(n-.5)*.75);a*=smoothstep(1.,.85,l);if(a<.004)discard;float h=smoothstep(-.8,.75,q.y+(n-.5)*.9);vec3 c=mix(vec3(.05,.05,.11),vec3(.3,.32,.44),h);a*=.7;o=vec4(c*a,a);}`);
 const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b},q=buf(new Float32Array([-1,-1,1,-1,-1,1,1,1])),at=(i,n,st,of,dv)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,st,of);gl.vertexAttribDivisor(i,dv)};
 quadV=gl.createVertexArray();gl.bindVertexArray(quadV);at(0,2,0,0,0);cloudV=gl.createVertexArray();gl.bindVertexArray(cloudV);at(0,2,0,0,0);cloudB=buf(cloudD);at(1,4,20,0,1);at(2,1,20,16,1);gl.bindVertexArray(null);
 const T1=x=>Math.tan(x*Math.PI/180),se=Math.sin(PIT0),ce=Math.cos(PIT0),P=[],Q=[],Ca=[],Cb=[];PLANETS.forEach((o,i)=>{const w=YAW0+o.q*Math.PI/2,S1=Math.sin(w),C1=Math.cos(w),x=T1(o.x),y=T1(o.y),c=[-S1*ce+C1*x-S1*se*y,-se+ce*y,-C1*ce-S1*x-C1*se*y],l=Math.hypot(...c);P.push(...c.map(v=>v/l),T1(o.r));Q.push(o.k,o.ring||0,i*.37,0);Ca.push(...hex(o.a));Cb.push(...hex(o.b))});
 gl.useProgram(sky.p);gl.uniform4fv(sky['P[0]'],P);gl.uniform4fv(sky['Q[0]'],Q);gl.uniform3fv(sky['A[0]'],Ca);gl.uniform3fv(sky['B[0]'],Cb)}
/* กำแพงแสงรอบลานทอยตอนได้แต้มคู่: ทรงกระบอกโปร่งบวกแสง พุ่งขึ้น ค้าง แล้วจาง */
const BEAM=2300,BN=72;let beam,beamV;
function initBeam(){beam=mkP('layout(location=0)in vec2 p;uniform mat4 VP;uniform vec3 g;uniform vec2 ct;out vec2 q;out float f;void main(){float r=g.x*(1.+p.y*.05);q=p;f=p.x*6.2831853;gl_Position=VP*vec4(ct.x+sin(f)*r,g.y+p.y*g.z,ct.y+cos(f)*r,1.);}',
 `in vec2 q;in float f;uniform sampler2D tx;uniform float t,a;uniform vec3 col;out vec4 o;void main(){float y=q.y,s=texture(tx,vec2(q.x*5.,y*.22-t*.55)).r,s2=texture(tx,vec2(q.x*13.,y*.12-t*.9)).r;
  float ray=smoothstep(.42,.8,s)*.9+smoothstep(.55,.85,s2)*.7,fall=pow(1.-y,1.5),base=exp(-y*16.),ring=smoothstep(.035,0.,abs(fract(y*1.6-t*1.1)-.5))*.35;
  float k=(.2+ray+ring)*fall+base*1.3;vec3 c=mix(col,vec3(1.,.78,.25),smoothstep(.45,.75,s2)*.75);c=mix(c,vec3(1.),base*.6);o=vec4(c*k*a,0.);}`);
 const d=[];for(let i=0;i<=BN;i++)d.push(i/BN,0,i/BN,1);const b=gl.createBuffer();beamV=gl.createVertexArray();gl.bindVertexArray(beamV);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null)}
/* beams = แสงที่กำลังเล่น {x, z, r รัศมี, y ฐาน, h สูง, c สี, t0} */
const beams=[],shine=(x,z,r,y,h,c)=>beams.push({x,z,r,y,h,c,t0:performance.now()});
function drawBeam(VPm){const now=performance.now();while(beams[0]&&now-beams[0].t0>BEAM)beams.shift();if(!beams.length||mode!=='game')return;gl.useProgram(beam.p);gl.uniform1i(beam.tx,0);gl.uniformMatrix4fv(beam.VP,false,VPm);gl.bindVertexArray(beamV);
 for(const b of beams){const e=now-b.t0,u=calm?1:Math.min(1,e/420),up=1-Math.pow(1-u,3),a=Math.min(1,e/(calm?400:90))*Math.max(0,Math.min(1,(BEAM-e)/800));if(e<0)continue;gl.uniform1f(beam.t,calm?0:e/1000);gl.uniform2f(beam.ct,b.x,b.z);gl.uniform3fv(beam.col,b.c);
  /* สองชั้น: ชั้นในสว่าง ชั้นนอกบางและสูงกว่า */for(const[r,h,k]of[[b.r,b.h,.75],[b.r*1.1,b.h*1.32,.35]]){gl.uniform3f(beam.g,r,b.y,h*up);gl.uniform1f(beam.a,a*k);gl.drawArrays(gl.TRIANGLE_STRIP,0,BN*2+2)}}}
/* ---------- ของที่ผ่านมาเป็นครั้งคราว: ฟ้าแลบ จรวด ยาน ----------
   อยู่หลังเกาะเสมอ (วัดจากมุมกล้องตอนเริ่ม) จึงไม่บังกระดาน ปิดทั้งหมดเมื่อผู้เล่นขอลดการเคลื่อนไหว */
const zap={d:[0,0,-1],a:0,s:0,t0:-1e9,next:5000},craft={m:[],one:null,next:3500};
function buildCraft(){const r=new Mesh(),u=new Mesh(),q=[0,0,Math.PI/2],b=[0,0,-Math.PI/2];
 r.add(cyl(1,18),'#e9ecf7',[0,0,0],[.5,1.3,.5],b).add(cyl(0,18),'#ff5a4d',[.95,0,0],[.5,.6,.5],b).add(cyl(1,18),'#ff5a4d',[-.45,0,0],[.53,.16,.53],b).add(cyl(.7,14),'#6a6f92',[-.76,0,0],[.44,.22,.44],q).add(SPH,'#5cdcff',[.3,.1,.2],[.24,.24,.16],undefined,GLOW).add(cyl(0,12),'#ffd43b',[-1.35,0,0],[.34,1,.34],q,GLOW).add(cyl(0,12),'#ff8a2b',[-1.7,0,0],[.22,1.9,.22],q,GLOW);
 for(let k=0;k<3;k++){const a=k*Math.PI*2/3+.5;r.rb('#ff5a4d',[-.62,Math.cos(a)*.34,Math.sin(a)*.34],[.42,.3,.06],.02,[a,0,0])}
 u.add(SPH,'#8f7be8',[0,0,0],[2,.42,2]).add(SPH,'#5cdcff',[0,.2,0],[.95,.8,.95],undefined,GLOW).add(cyl(1,30),'#ffb52e',[0,-.02,0],[2.08,.09,2.08],undefined,GLOW).add(SPH,'#3a3566',[0,-.16,0],[1.2,.34,1.2]);for(let k=0;k<8;k++){const a=k*Math.PI/4;u.add(SPH,'#ffffff',[Math.cos(a)*.8,.1,Math.sin(a)*.8],.13,undefined,GLOW)}
 for(const m of[r,u]){m.up();m.on=false}craft.m=[r,u]}
function fly(t,dt){const now=performance.now();if(calm||mode==='off'){zap.a=0;craft.m.forEach(m=>m.on=false);craft.one=null;return}
 if(now>zap.next){const cam=camera(innerWidth,innerHeight),x=(Math.random()*1.5-.75)/cam.a,y=(.45+Math.random()*.35-view.oy)/cam.b,d=[0,1,2].map(i=>cam.F[i]+cam.R[i]*x+cam.U[i]*y),l=Math.hypot(...d);Object.assign(zap,{d:d.map(v=>v/l),s:Math.random(),t0:now,next:now+4500+Math.random()*7500})}
 /* กะพริบสองจังหวะแล้วดับ */const e=(now-zap.t0)/1000;zap.a=e<.5?(e<.07?1:e<.12?.25:Math.exp(-(e-.12)*7)):0;
 if(!craft.one&&now>craft.next&&craft.m.length){const cam=camera(innerWidth,innerHeight),k=Math.random()<.5?0:1,sd=Math.random()<.5?-1:1,z=cam.dist+17,w=z/cam.a,h=z/cam.b,y0=(.3+Math.random()*.45)*h,P=(x,y)=>[0,1,2].map(i=>cam.eye[i]+cam.F[i]*z+cam.R[i]*x+cam.U[i]*y);craft.one={k,a:P(-sd*(w*1.15+3),y0),b:P(sd*(w*1.15+3),y0+(Math.random()-.35)*h*.35),t0:now,d:(k?7500:4200)*(1+Math.min(1,w/14)*.4)}}
 const o=craft.one;craft.m.forEach((m,i)=>m.on=!!o&&o.k===i);if(!o)return;const u=(now-o.t0)/o.d;if(u>=1){craft.one=null;craft.m.forEach(m=>m.on=false);craft.next=now+9000+Math.random()*14000;return}
 const q=o.a.map((v,i)=>v+(o.b[i]-v)*u),v=o.b.map((x,i)=>x-o.a[i]),yw=Math.atan2(-v[2],v[0]),pt1=Math.atan2(v[1],Math.hypot(v[0],v[2])),m=craft.m[o.k];q[1]+=o.k?Math.sin(t/420)*.35:0;m.m=o.k?mat(q,[Math.sin(t/500)*.16,t/900,0],[1.15,1.15,1.15]):mul(mat(q,[0,yw,0]),mul(mat([0,0,0],[0,0,pt1]),mat([0,0,0],[t/300,0,0],[1.1,1.1,1.1])))}
/* ---------- บอสบุกเมือง ----------
   ลอยหลังมุมไกลของเกาะเสมอ (ตามมุมกล้อง) จึงไม่บังกระดาน ประกอบจากชิ้นส่วน: ตัว ขากรรไกร หมัดสองข้าง และลูกพลังที่ยิงใส่
   st: in โผล่, idle, atk ทุบเมืองแล้วบินหนี, die ระเบิด, off   แทนด้วยโมเดล Meshy ได้ที่ bossMove() */
const boss={st:'off',t0:0,hit:-1e9,m:[],p:[0,0,0]},BD=9.4,BT={in:1500,act:1300,atk:2300,die:2100},bolt={t0:-1e9},bossOn=()=>boss.st!=='off'&&mode==='game';
function buildBoss(){const B=new Mesh(),J=new Mesh(),F=[new Mesh(),new Mesh()],O=new Mesh(),S3=sph(28,18),vio='#6b39d6',dk='#2c1a5c',red='#ff3148',bone='#ffe9b8';
 B.add(S3,vio,[0,0,0],[3.5,3.1,2.9],undefined,-4).add(S3,dk,[0,-.55,.1],[3.1,2.5,2.75],undefined,-4).rb(dk,[0,.62,1.02],[2.5,.42,.7],.16,[-.25,0,0],-4);
 for(const e of[-1,1]){B.add(S3,red,[e*.66,.2,1.24],[.82,.5,.34],[.05,e*.32,e*.42],GLOW).add(SPH,'#fff3c4',[e*.6,.18,1.42],[.2,.3,.12],[0,0,e*.2],GLOW).rb(dk,[e*.68,.5,1.36],[1.05,.24,.34],.1,[0,e*.35,e*.42],-4)
  /* เขาโค้งต่อกันสามท่อน */.add(cyl(.72,16),bone,[e*1.38,1.12,-.05],[.72,.75,.72],[0,0,e*-.95],-4).add(cyl(.66,16),bone,[e*1.86,1.6,-.05],[.52,.72,.52],[0,0,e*-.45],-4).add(cyl(0,16),bone,[e*2.02,2.24,-.05],[.35,.8,.35],[0,0,e*.12],-4).add(cyl(1,18),'#ffb52e',[e*1.2,.97,-.05],[.82,.2,.82],[0,0,e*-.95],GOLD);
  for(let k=0;k<3;k++)B.add(cyl(0,8),red,[e*(1.72-k*.1),-.05-k*.55,-.1],[.36,.6,.36],[0,0,e*-1.65],GLOW)}
 for(let k=0;k<3;k++)B.add(cyl(0,10),'#ffb52e',[(k-1)*.52,1.62-Math.abs(k-1)*.12,.1],[.42,k===1?1:.7,.42],[0,0,(1-k)*.22],GOLD);
 for(let k=0;k<6;k++)B.add(cyl(0,8),bone,[(k-2.5)*.33,-.42+Math.abs(k-2.5)*.05,1.42-Math.abs(k-2.5)*.07],[.25,.38,.2],[Math.PI,0,0],-4);
 J.rb('#14092e',[0,.12,1.0],[2.1,.4,.62],.14,undefined,-4).rb(vio,[0,-.16,.98],[2.25,.42,.95],.2,undefined,-4);for(let k=0;k<5;k++)J.add(cyl(0,8),bone,[(k-2)*.4,.2,1.36-Math.abs(k-2)*.06],[.24,.36,.2],undefined,-4);
 for(const f of F){f.rb(vio,[0,0,0],[1.15,1,1.1],.3,undefined,-4).add(cyl(1,20),'#ffb52e',[0,.55,-.1],[1,.24,1],undefined,GOLD);for(let k=0;k<4;k++)f.rb(dk,[(k-1.5)*.27,-.28,.5],[.25,.42,.4],.1,undefined,-4);for(let k=0;k<3;k++)f.add(cyl(0,8),red,[(k-1)*.34,.18,.62],[.2,.34,.2],[Math.PI/2,0,0],GLOW)}
 O.add(SPH,'#ffffff',[0,0,0],.42,undefined,GLOW);for(const m of[B,J,...F,O]){m.up();m.on=false}boss.m=[B,J,...F];bolt.m=O}
/* สั่งจาก game.js: set (เปิดปิดทันที), in, hit(แต้ม, สีฮีโร่), atk, die */
function bossDo(k,v,c){const now=performance.now();if(k==='set'){boss.st=v?'idle':'off';return 0}
 if(k==='hit'){const wait=calm?0:420;if(!calm){bolt.t0=now;bolt.c=hex(c);bolt.m.tint=bolt.c}setTimeout(()=>{boss.hit=performance.now();SFX.play('bosshit');pop('−'+v,()=>[boss.p[0],boss.p[1]+2.6,boss.p[2]],'num sum dmg',1100)},wait);cut('boss');look('home',wait+800);return wait+(calm?500:850)}
 boss.st=k;boss.t0=now;boss.boom=0;SFX.play(k==='in'?'bossin':k==='act'?'bossact':k==='atk'?'bossatk':'bossdie');cut('boss');look('home',BT[k]+250);if(calm){boss.st=k==='in'||k==='act'?'idle':'off';return k==='act'?300:900}return BT[k]+250}
function bossMove(t){const now=performance.now(),e=(now-boss.t0)/(BT[boss.st]||1);if(e>=1&&BT[boss.st])boss.st=boss.st==='in'||boss.st==='act'?'idle':'off';const on=boss.st!=='off'&&mode==='game';boss.m.forEach(m=>m.on=on);bolt.m.on=false;if(!on)return;
 const s=Math.sin(yaw),c=Math.cos(yaw),h=calm?1e9:(now-boss.hit)/1000,hk=h<.55?Math.exp(-h*7)*(1-h/.55):0,tk=calm?0:t/1000;let r=BD,y=1.5+Math.sin(tk*1.7)*.16,k=1,ry=Math.sin(tk*.9)*.08,rx=-.1,fy=Math.sin(tk*2.1)*.14,fz=.7,fx=2.5,jaw=.06+Math.sin(tk*1.7)*.04,heat=hk;
 if(boss.st==='in'){const u=Math.min(1,e/.62),q=1-Math.pow(1-u,3);y=-9+(y+9)*q+Math.sin(u*Math.PI)*1.1;k=.55+.45*q;const g=ramp(e,.6,.75)*(1-ramp(e,.9,1));jaw+=g*.62;rx-=g*.18;fy+=g*1.1;fx+=g*.5;ry+=g*Math.sin(now/22)*.03}
 if(boss.st==='atk'){const up=ramp(e,0,.3)*(1-ramp(e,.36,.44)),dn=ramp(e,.36,.44)*(1-ramp(e,.6,.72)),out=ramp(e,.68,1);fy+=up*2.3-dn*1.5;fz+=dn*3.4;r-=dn*2.2;y+=up*.6-dn*.3+out*out*15;jaw+=(up+dn)*.5;rx+=dn*.28-up*.15;
  if(e>.43&&!boss.boom){boss.boom=1;SFX.play('boom');for(let i=0;i<5;i++)setTimeout(()=>{const q=C[(boss.boom+12+i*3+(i&1)*7)%N];shine(q.bx,q.bz,.7,Y,2.4,[1,.24,.2])},i*90)}}
 /* ท่าประจำเทิร์น: ง้างแล้วทุบขอบเกาะ กระแทกที่ครึ่งทาง */if(boss.st==='act'){const up=ramp(e,0,.38)*(1-ramp(e,.42,.52)),dn=ramp(e,.42,.52)*(1-ramp(e,.72,1));fy+=up*2-dn*1.2;fz+=dn*2.6;r-=dn*1.5;y+=up*.5-dn*.2;jaw+=(up+dn)*.55;rx+=dn*.22-up*.15;if(e>.5&&!boss.boom){boss.boom=1;SFX.play('boom')}}
 if(boss.st==='die'){const sh=1-ramp(e,.5,.62);ry+=Math.sin(now/26)*.12*sh;heat=Math.max(heat,ramp(e,.1,.6));k=(1+ramp(e,.3,.62)*.16)*(1-ramp(e,.62,.8));y-=ramp(e,.1,.6)*.5;jaw+=.5;if(e>.62&&!boss.boom){boss.boom=1;SFX.play('boom');for(const[a,b,l]of[[1.6,7,0],[2.6,5,90],[.7,9,40]])setTimeout(()=>shine(boss.p[0],boss.p[2],a,-1,b,[1,.72,.2]),l)}}
 r+=hk*1.5;rx-=hk*.3;const jx=hk*Math.sin(now/17)*.28,bx=-s*r+c*jx,bz=-c*r-s*jx;boss.p=[bx,y,bz];k*=1.15;const root=mat([bx,y,bz],[rx,yaw+ry,hk*Math.sin(now/30)*.12],[k,k,k]);
 boss.m[0].m=root;boss.m[1].m=mul(root,mat([0,-.78-jaw*.3,0],[jaw,0,0]));[-1,1].forEach((d,i)=>boss.m[2+i].m=mul(root,mat([d*fx,-.75+fy*(d<0?1:boss.st==='idle'?-1:1),fz],[0,d*-.12,d*.12])));for(const m of boss.m){m.heat=heat;m.tint=[1,.5,.35]}
 const b=(now-bolt.t0)/420;if(b<1){const u=b*b;bolt.m.on=true;bolt.m.heat=.75;bolt.m.m=mat([bx*u,PY+.5+(y-PY-.5)*u+Math.sin(b*Math.PI)*2.2,bz*u],[0,0,0],[1+b,1+b,1+b])}}
/* วาดหลังของทึบ: ท้องฟ้าลงเฉพาะพิกเซลที่ยังว่าง แล้วตามด้วยเมฆโปร่งเรียงจากไกลมาใกล้ */
function drawSky(cam,VPm,t,h){const T1=calm?0:t/1000;gl.disable(gl.CULL_FACE);gl.depthFunc(gl.LEQUAL);gl.depthMask(false);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,noise);
 gl.useProgram(sky.p);gl.uniform1i(sky.tx,0);gl.uniform3fv(sky.R,cam.R);gl.uniform3fv(sky.U,cam.U);gl.uniform3fv(sky.F,cam.F);gl.uniform4f(sky.pr,cam.a,cam.b,view.ox,view.oy);gl.uniform1f(sky.t,T1);gl.uniform1f(sky.px,2/(cam.b*h)*Math.max(1,h/innerHeight*.8));gl.uniform4f(sky.Z,...zap.d,zap.a);gl.uniform1f(sky.zs,zap.s);gl.bindVertexArray(quadV);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 const F=cam.F;PUFFS.map(p=>{const a=p.a+T1*p.v,x=Math.cos(a)*p.r+cam.R[0]*p.u,z=Math.sin(a)*p.r+cam.R[2]*p.u,y=p.y+Math.sin(T1*.35+p.t*6)*.1;return[x,y,z,p.s,p.t,x*F[0]+y*F[1]+z*F[2]]}).sort((a,b)=>b[5]-a[5]).forEach((p,i)=>{for(let k=0;k<5;k++)cloudD[i*5+k]=p[k]});
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(cloud.p);gl.uniform1i(cloud.tx,0);gl.uniform1f(cloud.t,T1);gl.uniformMatrix4fv(cloud.VP,false,VPm);gl.uniform3fv(cloud.R,cam.R);gl.uniform3fv(cloud.U,cam.U);gl.bindBuffer(gl.ARRAY_BUFFER,cloudB);gl.bufferSubData(gl.ARRAY_BUFFER,0,cloudD);gl.bindVertexArray(cloudV);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,PUFFS.length);drawBeam(VPm);
 gl.disable(gl.BLEND);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.enable(gl.CULL_FACE);gl.bindVertexArray(null)}
/* กล้อง perspective แบบอ่อน: มุมรับภาพ FOV วัดตามด้านสั้นของจอ มือถือกับจอใหญ่จึงลึกเท่ากัน
   view.zoom = พิกเซลต่อหน่วย ณ จุดที่มอง, DMIN = เข้าใกล้สุดเท่านี้ ซูมเกินนั้นมุมรับภาพจะแคบลงแทน กล้องจึงไม่ทะลุตึก
   ox/oy เลื่อนภาพทั้งแผ่นโดยไม่บิดมุมมอง */
const SKY='#05060f',FOV=28*Math.PI/180,DMIN=12,NEAR=1,FAR=90;
const camera=(w,h)=>{const S1=Math.sin(yaw),C1=Math.cos(yaw),se=Math.sin(pitch),ce=Math.cos(pitch),dist=Math.max(DMIN,Math.min(w,h)/(2*Math.tan(FOV/2)*view.zoom)),R=[C1,0,-S1],U=[-S1*se,ce,-C1*se],F=[-S1*ce,-se,-C1*ce];
 return{R,U,F,dist,eye:[view.x-F[0]*dist,view.y-F[1]*dist,view.z-F[2]*dist],a:2*view.zoom*dist/w,b:2*view.zoom*dist/h}};
const vp=c=>{const A1=(FAR+NEAR)/(FAR-NEAR),B1=-2*FAR*NEAR/(FAR-NEAR),{R,U,F,eye}=c,col=i=>[R[i]*c.a+F[i]*view.ox,U[i]*c.b+F[i]*view.oy,F[i]*A1,F[i]],m=[...col(0),...col(1),...col(2)];
 return[...m,...[0,1,2,3].map(r=>-(m[r]*eye[0]+m[4+r]*eye[1]+m[8+r]*eye[2])+(r===2?B1:0))]};
/* จุดในฉาก → [x, y, ระยะลึก] เป็นพิกเซลบนจอ, null ถ้าอยู่หลังกล้อง */
const project=(M,p)=>{const r=i=>M[i]*p[0]+M[4+i]*p[1]+M[8+i]*p[2]+M[12+i],w=r(3);return w<NEAR?null:[(r(0)/w+1)*innerWidth/2,(1-r(1)/w)*innerHeight/2,w]};
/* พิกเซลบนจอ → จุดบนผิวกระดาน (ยิงเส้นจากกล้อง) lim กันจุดวิ่งไปไกลเมื่อเส้นเกือบขนานพื้น */
const ground=(px,py,lim=1e6)=>{const c=camera(innerWidth,innerHeight),x=(px/innerWidth*2-1-view.ox)/c.a,y=(1-py/innerHeight*2-view.oy)/c.b,d=[0,1,2].map(i=>c.F[i]+c.R[i]*x+c.U[i]*y),t=d[1]<-1e-4?Math.min(lim,(Y-c.eye[1])/d[1]):lim;return[c.eye[0]+d[0]*t,c.eye[2]+d[2]*t]};
/* ป้ายและตัวเลขลอย เป็น HTML ที่เกาะตำแหน่งในฉาก */
const fx=$('fx'),pops=new Set(),bad={};
const pop=(html,at3,cls,ms)=>{const e=document.createElement('div');e.className='fx';e.innerHTML=`<span class="${cls}">${html}</span>`;fx.append(e);const o={e,at3};pops.add(o);if(ms)setTimeout(()=>unpop(o),ms);return o},unpop=o=>{if(o){pops.delete(o);o.e.remove()}};
const head=i=>()=>{const t=toks[i];return t?[t.m.m[12],t.m.m[13]+1.15,t.m.m[14]]:null};
/* ถ้วยเจ้าของที่: จำนวนถ้วย = เลเวล (l 0–2 = 1–3 ถ้วย) สีตามผู้เล่น เรียงบนแถบสีฝั่งในของช่อง เลเวลเต็ม (l 3) เป็นหอ citadel หลังเดียว
   ถ้วยใหม่หมุนพุ่งขึ้นจากช่องแล้วตั้งลง (born) ถ้วยเดิมเลื่อนไปที่ใหม่ */
const CUP=[[.46,[[0,0]]],[.41,[[-.22,0],[.22,0]]],[.35,[[-.31,.03],[0,-.05],[.31,.03]]]],BIG=.7,BIGZ=.14;
/* ช่วงเวลา morph เป็นวินาที: ถ้วยวนเข้าหากัน → หลอมเป็นลูกพลังงาน → คลี่เป็นหอ → ตั้งลง */
const MO=[1.1,1.55,2.2,2.75],ease=u=>u*u*(3-2*u),ramp=(t,a,b)=>ease(Math.max(0,Math.min(1,(t-a)/(b-a))));
let morphEnd=0,actEnd=0,spotI=0;
const cup=(o,k,wait=0)=>{const q={o,on:false,m:mat([0,0,0]),tint:hex(CH[k].c),born:performance.now()+wait,u:null,s:0};props.add(q);return q};
function badges(own,ps){for(let i=0;i<N;i++){const w=own[i],k=w&&ps[w.o].ch,full=w?.l===3,n=w&&!full?w.l+1:0,b=bad[i]??={k:null,c:[],big:null,mt:0},drop=()=>{b.c.forEach(q=>props.delete(q));b.c=[]};
  if(b.k!==k){drop();b.k=k;if(b.big)props.delete(b.big);b.big=null;b.mt=0}
  if(full){if(!b.big){b.big=cup('citadel',k);if(b.c.length&&!calm&&mode==='game'){b.mt=performance.now();b.boom=0;b.big.on=false;morphEnd=b.mt+MO[3]*1000;const who=toks[own[i].o]?.m;setTimeout(()=>who?.play?.('cheer',1.4),MO[2]*1000);spotI=i;cut('spot');look('home',MO[3]*1000+900)}else drop()}continue}
  if(b.big){props.delete(b.big);b.big=null;b.mt=0;drop()}
  while(b.c.length>n)props.delete(b.c.pop());while(b.c.length<n)b.c.push(cup('trophy',k,b.c.length*110))}}
/* ท่าโผล่จากพื้น: คืน [ความสูงที่ลอย, ขนาด, ยุบตัว, มุมหมุน] */
const rise=t=>{const up=t<1?Math.sin(Math.PI*Math.min(1,t/.86))*.95:0;return[up,(1-Math.pow(1-Math.min(1,t/.35),3))*(1+up*.95),t>.86&&t<1?1-Math.sin((t-.86)/.14*Math.PI)*.22:1,(1-t)*(1-t)*Math.PI*7]};
function cups(dt){const now=performance.now(),e=1-Math.exp(-dt*9);for(let i=0;i<N;i++){const b=bad[i];if(!b||!b.c.length&&!b.big)continue;const c=C[i],a=c.dir*Math.PI/2,co=Math.cos(a),si=Math.sin(a),set=(q,x,z,y,k,sq,ry)=>q.m=mat([c.bx+x*co+z*si,Y+.004+y+k*sq*.5,c.bz-x*si+z*co],[0,a+ry,0],[k*(2-sq),k*sq,k*(2-sq)]);
  if(b.mt){morph(b,(now-b.mt)/1000,set,c,co,si);continue}
  if(b.big){const q=b.big,t=calm?1:Math.min(1,(now-q.born)/1150);q.on=t>0;const[up,k,sq,r]=rise(t);set(q,0,BIGZ,up*.5,BIG*(1+(k-1)*.4)*Math.min(1,k),sq,r);continue}
  const[sz,at]=CUP[b.c.length-1];b.c.forEach((q,j)=>{const[x,z]=at[j];if(!q.u||calm){q.u=[x,z];q.s=sz}else{q.u[0]+=(x-q.u[0])*e;q.u[1]+=(z-q.u[1])*e;q.s+=(sz-q.s)*e}
   const t=calm?1:Math.min(1,(now-q.born)/1150);q.on=t>0;if(!q.on)return;const[up,k,sq,r]=rise(t);set(q,q.u[0],q.u[1],up*.75,q.s*k,sq,r);q.glow=t<1?up*.5:0})}}
/* เลเวลเต็ม: ถ้วยหลอมเป็นลูกพลังงาน (orb, heat) แล้วลูกนั้นคลี่ออกเป็นหอ สองโมเดลสลับกันตอนเป็นลูกกลมเหมือนกันพอดี จึงต่อเนื่อง */
function morph(b,t,set,c,co,si){const[A,B,E,Z]=MO,q=b.big,lift=ramp(t,0,A)*.75,spin=t<B?t*t*6:B*B*6+(1-Math.pow(1-Math.min(1,(t-B)/(Z-B)),3))*(Math.PI*2*Math.ceil(B*B*6/(Math.PI*2)+1)-B*B*6);
 if(t<B){const u=ramp(t,.1,A),n=b.c.length;b.c.forEach((g,j)=>{const w=j/n*Math.PI*2+t*t*6,r=.34*(1-u)*ramp(t,0,.3),x=g.u[0]*(1-ramp(t,0,.3)),z=g.u[1]*(1-ramp(t,0,.3));g.on=t<A||j===0;g.heat=ramp(t,.25,A);g.orb=ramp(t,A-.1,B);g.glow=0;
   set(g,x+Math.sin(w)*r,z+Math.cos(w)*r+BIGZ*u,lift,g.s*(1-u*.25)+(j===0?ramp(t,A-.05,B)*.42:0),1,spin)})}
 else{if(!b.boom){b.boom=1;b.kk=b.c[0]?b.c[0].s*.75+.42:.68;b.c.forEach(g=>props.delete(g));b.c=[];shine(c.bx+BIGZ*si,c.bz+BIGZ*co,.46,Y,1.7,q.tint)}
  const v=Math.min(1,(t-B)/(E-B)),el=1-Math.exp(-5*v)*Math.cos(v*9)*(1-v),pop=BIG*1.3,down=ramp(t,E+.1,Z-.12),land=t>Z-.12&&t<Z?1-Math.sin((t-Z+.12)/.12*Math.PI)*.16:1;
  q.on=true;q.orb=Math.max(0,1-el);q.heat=1-ramp(t,B+.25,E+.15);set(q,0,BIGZ,lift*(1-down),(b.kk+(pop-b.kk)*Math.min(1.08,el))*(1-down)+BIG*down,land,spin);
  if(t>=Z){q.orb=q.heat=0;q.born=-1e9;b.mt=0}}}
const chain=[];function cash(i,n){const now=performance.now(),d=Math.max(0,(chain[i]||0)-now);chain[i]=now+d+550;setTimeout(()=>pop((n>0?'+':'−')+f(Math.abs(n)),head(i),n>0?'cash up':'cash dn',1700),d);return d}
let VM=null;const screen=i=>{const p=head(i)(),s=p&&VM&&project(VM,p);if(!s)return[innerWidth/2,innerHeight/2];return[Math.max(20,Math.min(innerWidth-20,s[0])),Math.max(130,Math.min(innerHeight-160,s[1]))]};
/* เลขแต้มเด้งเหนือเต๋าทันทีที่ลูกนั้นหยุด (said) แล้วค่อยขึ้นผลรวม แต้มคู่มีกำแพงแสงรอบลาน */
let said=[0,0];const say1=(v,i)=>{said[i]=1;SFX.play('num'+i);pop(v,()=>[dice[i].m[12],PY+DS+.3,dice[i].m[14]],'num',900)};
function total(d,two=d[0]===d[1]){let w=260;if(!d[1])return;d.forEach((v,i)=>{if(!said[i]){setTimeout(()=>say1(v,i),i*130);w=560}});setTimeout(()=>{SFX.play(two?'double':'sum');if(two){shine(0,0,PR+.02,PY,2.5,[.16,.62,1]);SFX.play('beam')}pop(`${d[0]+d[1]}${two?'<small>แต้มคู่!</small>':''}`,()=>[0,PY+DS+.6,0],'num sum',1000)},w)}
let cnt=null;function count(i,n){if(!n){unpop(cnt);cnt=null;return}unpop(cnt);cnt=pop(n,head(i),'cnt')}
/* ป้ายย่อขยายตามระยะเล็กน้อย ให้เข้ากับตึกที่มันเกาะ */
function drawFx(M,dist){pops.forEach(o=>{const p=o.at3();if(!p)return;const s=project(M,p);o.e.style.visibility=s?'':'hidden';if(s)o.e.style.transform=`translate(${s[0].toFixed(1)}px,${s[1].toFixed(1)}px) scale(${Math.max(.85,Math.min(1.2,dist/s[2])).toFixed(3)})`})}
function turn(dx,dy){yaw-=dx*.0085;pitch=Math.max(.42,Math.min(1.15,pitch+dy*.005));back=false}
function region(){const w=innerWidth,h=innerHeight;if(mode==='hero'){const a=document.querySelector('.podium')?.getBoundingClientRect();return a?[a.left,a.top,a.right,a.bottom]:[0,0,w,h]}if(mode==='home'){const q=x=>document.querySelector(x)?.getBoundingClientRect(),a=q('.front h1'),b=q('.pick');return a&&b?[0,a.bottom-a.height*.06,w,b.top+6]:[0,0,w,h]}
 const a=$('pl').getBoundingClientRect(),wide=w>=860;/* แผงคำสั่งสูงต่ำตามปุ่ม ใช้ค่าคงที่ไว้ก่อน ภาพรวมจะได้ไม่ขยับทุกครั้งที่แผงเปลี่ยน */const e=$('ev'),eb=e.hidden?0:e.offsetTop+(e.offsetParent===$('game')?0:e.offsetParent?.offsetTop||0)+e.offsetHeight;return wide?[0,Math.max(20,eb&&eb-30),w,h-(h<800?112:140)]:[0,Math.max(a.bottom,eb&&eb-10),w,h-150]}
/* ---------- ผู้กำกับกล้อง ----------
   shot: home = ภาพรวมทั้งเกาะ, dice = ซูมลานทอย, walk = ตามตัวละคร, spot = ดูช่องที่เพิ่งเลเวลเต็ม  look(ช็อต, หน่วง) สั่งจาก game.js
   ทุกค่าวิ่งด้วยสปริงหน่วงพอดี (damp) มีความเร็วต่อเนื่อง เปลี่ยนเป้ากลางทางจึงไม่กระตุก */
let shot='home',next=null;const vl={x:0,y:0,z:0,ox:0,oy:0,zoom:0,yaw:0,pit:0};
const damp=(k,v,to,T,dt)=>{const o=2/T,x=o*dt,e=1/(1+x+.48*x*x+.235*x*x*x),c=v-to,q=(vl[k]+o*c)*dt;vl[k]=(vl[k]-o*q)*e;return to+(c+q)*e};
function look(s,ms=0){if(calm||s===shot&&!next)return;next={s,at:performance.now()+ms}}
function cut(s){if(calm&&s!=='home')return;shot=s;next=null;user=null;vy=0;back=true}
/* กล้องไปดูคนหรือช่องที่กำลังเล่าอยู่ ให้เห็นครบทุกจุด l = [{i ผู้เล่น}|{t ช่อง}] */
let pts=[];const spotOf=q=>q.t!=null?[(C[q.t].bx+C[q.t].lx)/2,(C[q.t].bz+C[q.t].lz)/2]:toks[q.i]&&[toks[q.i].b[0]+(toks[q.i].off?.b[0]||0),toks[q.i].b[1]+(toks[q.i].off?.b[1]||0)],focus=l=>{const p=l.map(spotOf).filter(Boolean);if(p.length&&mode==='game'){pts=p;cut('duo')}};
const nearYaw=()=>YAWH+Math.round((yaw-YAWH)/(2*Math.PI))*2*Math.PI;
function aim(){const[x0,y0,x1,y1]=region(),w=innerWidth,h=innerHeight,rw=x1-x0,rh=Math.max(120,y1-y0),k=toks[curT];let all=Math.min(rw/17.6,rh/(bossOn()?17:12.8));
 /* จอกว้าง: เกาะอยู่กลางจอเสมอ ย่อลงเท่าที่จำเป็นให้ขอบซ้ายของเกาะ (ลาดเฉียง) พ้นแผงผู้เล่น */
 if(mode==='game'&&w>=860){const z=Math.min(...[$('pl'),$('pot')].map(e=>{const a=e.getBoundingClientRect();return(w/2-a.right-6+.89*Math.max(0,(y0+y1)/2-a.bottom))/9.03}));all=Math.min(all,Math.max(z,all*.7))}
 goal.ox=(x0+x1)/w-1;goal.oy=1-(y0+y1)/h;if(mode==='hero'){goal.zoom=Math.min(rw/(w<760?2.5:4.3),(y1-y0)/4.35)/* มือถือ: ช่องตัวละครแคบ ให้ตัวเต็มช่อง ลานเลยออกไปหลังการ์ดได้ */;goal.x=goal.z=0;goal.y=1.95;return'home'}const s=mode==='game'&&follow&&!hits.length?shot:'home';
 if(s==='dice'){goal.zoom=Math.min(rw/5.6,rh/4.9);goal.x=goal.z=0;goal.y=PY+.35}
 else if(s==='boss'){goal.zoom=Math.min(rw/9,rh/9.5);goal.x=-Math.sin(YAWH)*BD*.72;goal.z=-Math.cos(YAWH)*BD*.72;goal.y=1.1}
 else if(s==='arena'){goal.zoom=Math.min(rw/7.6,rh/5.4);goal.x=goal.z=0;goal.y=.4}
 else if(s==='spot'){const c=C[spotI];goal.zoom=Math.min(all*(w<860?4.2:3.6),rh/3.2);goal.x=c.bx;goal.z=c.bz;goal.y=.8}
 else if(s==='duo'){const X=pts.map(p=>p[0]),Z=pts.map(p=>p[1]),a=Math.min(...X),b=Math.max(...X),c=Math.min(...Z),d=Math.max(...Z),far=Math.hypot(b-a,d-c);goal.zoom=Math.max(all,Math.min(all*(w<860?2.9:2.5),rw/(far+4.2),rh/(far*.8+4)));goal.x=(a+b)/2;goal.z=(c+d)/2;goal.y=.7}
 else if(s==='walk'&&k){goal.zoom=Math.min(all*(w<860?2.1:1.7),rh/4);goal.x=k.a[0]+(k.b[0]-k.a[0])*k.t;goal.z=k.a[1]+(k.b[1]-k.a[1])*k.t;goal.y=.7}
 else{goal.zoom=all;goal.x=goal.z=0;goal.y=bossOn()?.9:-2/* มีบอส: ย่อและจัดให้เห็นทั้งเกาะและบอสข้างหลัง ไม่มี: ฝั่งใกล้ดูใหญ่กว่า จึงมองต่ำลงให้กระดานอยู่กลางกรอบ */}
 if(user){goal.zoom=user.z;goal.x=user.x;goal.z=user.y}return s}
function moveCam(t,dt){if(next&&t>=next.at)cut(next.s);if(!pt.size&&Math.abs(vy)>.01){turn(vy,0);vy*=Math.exp(-dt*5)}
 const s=aim();if(calm||frame.snap||mode==='hero'){Object.assign(view,goal);for(const k in vl)vl[k]=0;if(back||mode==='hero'){yaw=YAWH;pitch=mode==='hero'?.2:PIT0;back=mode==='hero'}frame.snap=0;return}
 const T=user?.07:s==='dice'||s==='spot'||s==='arena'||s==='duo'?.42:s==='walk'?.36:.62;for(const k of['x','y','z','ox','oy'])view[k]=damp(k,view[k],goal[k],T,dt);view.zoom=Math.exp(damp('zoom',Math.log(view.zoom),Math.log(goal.zoom),T,dt));
 if(back){const g=nearYaw();yaw=damp('yaw',yaw,g,.6,dt);pitch=damp('pit',pitch,PIT0,.6,dt);if(Math.abs(g-yaw)+Math.abs(PIT0-pitch)+Math.abs(vl.yaw)+Math.abs(vl.pit)<.001){yaw=YAWH;pitch=PIT0;back=false}}else vl.yaw=vl.pit=0}
/* ระหว่าง morph ตัวละครบนช่องนั้นขยับไปข้าง ๆ ไม่ให้บัง (เฉพาะสองด้านใกล้กล้อง ซึ่งตัวละครยืนหน้าตึก) */
let asideU=0;const aside=k=>{const c=C[spotI],m=c.dir===0?[-.95,.1]:c.dir===1?[.1,-.95]:null;if(!m||Math.abs(k.b[0]-c.lx)>.5||Math.abs(k.b[1]-c.lz)>.5)return[0,0];return[m[0]*asideU,m[1]*asideU]};
function frame(t){requestAnimationFrame(frame);if(document.hidden||!gl||gl.isContextLost())return;if(mode==='off')return;const dt=Math.min(.1,(t-last)/1000);last=t;
 const q=Math.min(2,devicePixelRatio||1),w=Math.round(innerWidth*q),h=Math.round(innerHeight*q);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 moveCam(t,dt);prep(t);cups(dt);drawArena(dt);fly(t,dt);bossMove(t);cardFx(t);items(t);
 {const on=morphEnd-performance.now()>-650&&mode==='game'&&!calm?1:0;asideU+=(on-asideU)*(1-Math.exp(-dt*7));if(!on&&asideU<.002)asideU=0}
 let cp=null;toks.forEach((k,i)=>{k.t=Math.min(1,k.t+dt/k.dur);const u=k.t,sd=asideU?aside(k):[0,0],st=stunt(k,t),x=k.a[0]+(k.b[0]-k.a[0])*u+sd[0]+st.x,z=k.a[1]+(k.b[1]-k.a[1])*u+sd[1]+st.z,far=Math.hypot(k.b[0]-k.a[0],k.b[1]-k.a[1])>.3,on=i===curT&&mode==='game',mv=far&&u<1;if(mv)k.go=t;const go=!calm&&(mv||far&&t-(k.go||-999)<90&&k.m.st!=='warp'||st.go);k.at=[x,z];
  if(mv){let d=Math.atan2(k.b[0]-k.a[0],k.b[1]-k.a[1])-k.r;d=Math.atan2(Math.sin(d),Math.cos(d));k.r+=d*Math.min(1,dt*16)}else if(!go||st.go){const q=k.look&&where3(k.look),d0=st.dir??(q&&Math.hypot(q[0]-x,q[2]-z)>.1?Math.atan2(q[0]-x,q[2]-z):yaw);let d=d0-k.r;d=Math.atan2(Math.sin(d),Math.cos(d));k.r+=d*Math.min(1,dt*7)}
  k.m.on=!k.out;if(k.out)return;if(mode==='hero'){spin.a+=(spin.to-spin.a)*Math.min(1,dt*10);k.m.pose(0,PY,0,yaw+spin.a,false,0,t,dt,2.55,true);return}k.m.pose(x,Y+.02+st.y,z,k.r,go,mv?u:0,t,dt,(on?1.12:1)*st.s,on);if(st.m&&k.m.it)k.m.it.m=mul(k.m.it.m,st.m);if(on)cp=[x,k.m.m[13],z]});
 arrow.on=!!cp;if(cp)arrow.set(cp[0],cp[1]+1.45+Math.sin(t/220)*.07,cp[2],t/700);
 if(rolling){const T=(t-rolling.t0)/1000,p=DICE.at(rolling,T);dice.forEach((d,i)=>{d.on=mode==='game'&&rolling.v[i]>0;d.m=DICE.matrix(p[i])});while(rolling.hits[0]?.[0]<=T){const h=rolling.hits.shift();if(mode==='game')SFX.play('dice',h)}rolling.stop.forEach((e,i)=>{if(!said[i]&&T>=e&&mode==='game')say1(rolling.v[i],i)});if(T>=rolling.dur){lie=rolling.end.map((p,i)=>({v:rolling.v[i],p}));rolling=null;setDice()}}
 dice.forEach(d=>{const r=!!models.die?.ready;d.prop.on=d.on&&r;d.prop.m=mul(d.m,mat([0,0,0],[0,0,0],[DS,DS,DS]));/* โหลดแล้วย่อ body เป็นไส้ในอุดรอยแยกของโมเดล */d.body.on=d.on;d.body.m=r?mul(d.m,mat([0,0,0],[0,0,0],[.94,.94,.94])):d.m});
 if(hits.length&&!calm){const o=.07+Math.sin(t/200)*.05;land.m[13]=0;hot.on=true;hot.m[13]=o}else hot.on=hits.length>0;
 let hullNow=0;const eachM=(PP,set)=>props.forEach(q=>{const o=models[q.o];if(!q.on||!o?.ready||!o.v||mode==='hero'&&!o.J&&q.o!=='arena')return;const P=PP[o.J?1:0];if(q.heat>.05&&P.hull&&hullNow>0)return;/* ตอนเรืองแสงไม่มีเส้นขอบ */gl.useProgram(P.p);set(P);gl.uniformMatrix4fv(P.M,false,q.m);gl.uniform4f(P.lo,...o.lo,o.sc);if(P.orb)gl.uniform1f(P.orb,q.orb||0);if(o.J)gl.uniform4fv(P['B[0]'],q.bones);if(P.glow){gl.uniform1f(P.glow,q.glow||0);gl.uniform1f(P.gloss,q.gloss||0);gl.uniform4f(P.tint,...(q.tint||[0,0,0]),q.ta??(q.tint?1:0));gl.uniform1f(P.heat,q.heat||0);gl.uniform1f(P.lift,q.lift||(o.J?1.45:q.tint?1.3:1))}if(q.tint&&P.hull)gl.uniform1f(P.hull,hullNow*.5);if(P.tx){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,o.t)}gl.bindVertexArray(o.v);const pr=q.part!=null&&o.parts[q.part];gl.drawElements(gl.TRIANGLES,pr?pr[1]:o.I.length,gl.UNSIGNED_SHORT,pr?pr[0]*2:0)});
 const each=(P,f)=>batches.forEach(b=>{if(!b.on||!b.n||mode==='hero')return;gl.uniformMatrix4fv(P.M,false,b.m);if(b.tint&&P.tint){gl.uniform4f(P.tint,...b.tint,0);gl.uniform1f(P.heat,b.heat||0)}gl.bindVertexArray(b.v);gl.drawArrays(gl.TRIANGLES,0,b.n);if(b.tint&&P.tint)gl.uniform1f(P.heat,0)});
 gl.bindFramebuffer(gl.FRAMEBUFFER,sfb);gl.viewport(0,0,SM,SM);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(dep.p);gl.cullFace(gl.BACK);gl.uniformMatrix4fv(dep.LM,false,lightM);each(dep);eachM(mdep,P=>gl.uniformMatrix4fv(P.LM,false,lightM));
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);const bg=hex(SKY);gl.clearColor(...bg,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(prog.p);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,smap);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlas);
 const cam=camera(innerWidth,innerHeight),VPm=vp(cam);VM=VPm;drawFx(VPm,cam.dist);drawLink();const hw=[0,1.1,2,3.2][line]*q*Math.min(1.25,Math.max(.6,view.zoom/48));
 const set=hull=>P=>{gl.uniform1i(P.tx,0);gl.uniform1i(P.sh,1);gl.uniform1f(P.clay,clay);gl.uniform3fv(P.L,L);gl.uniform3fv(P.eye,cam.eye);gl.uniformMatrix4fv(P.VP,false,VPm);gl.uniformMatrix4fv(P.LM,false,lightM);gl.uniform2f(P.px,2/w,2/h);gl.uniform1f(P.hull,hull)};
 const pass=hull=>{hullNow=hull*.55;gl.useProgram(prog.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlas);set(hull)(prog);gl.uniform1f(prog.glow,0);gl.uniform4f(prog.tint,0,0,0,0);gl.uniform1f(prog.heat,0);gl.uniform1f(prog.lift,1);each(prog);eachM(mprog,set(hull*.55))};
 pass(0);if(line){gl.cullFace(gl.FRONT);pass(hw);gl.cullFace(gl.BACK)}drawSky(cam,VPm,t,h)}
const hot=new Mesh();let key='';
const PAPER='#e9e5dc';
/* หนึ่งช่อง: หน้าการ์ดเต็มพื้นที่ ช่องติดกันไม่มีร่อง own = กรอบสีเจ้าของ hit = ช่องที่แตะเลือกได้ (ยกขึ้นเป็นสีเหลือง) */
function tile(m,i,hit,own,dim){const c=C[i],w=c.x1-c.x0,d=c.z1-c.z0,x=(c.x0+c.x1)/2,z=(c.z0+c.z1)/2,[X,Yy,sw]=SLOT[i],q=c.dir%2;if(hit)m.add(BOX,'#f2b632',[x,Y-.05,z],[w,.1,d]);
 m.quad(x,Y+.004,z,q?d:w,q?w:d,hex(hit?'#ffe35c':dim?'#77758c':PAPER),c.dir,[X/AW,Yy/AH,(X+sw)/AW,(Yy+480)/AH]);
 if(own){const k=.07,o=hex(own),y=Y+.008;for(const e of[-1,1])m.quad(x,y,z+e*(d-k)/2,w,k,o).quad(x+e*(w-k)/2,y,z,k,d,o)}}
/* หน้าเลือกตัวละคร: ฮีโร่ตัวเดียวยืนบนสนามกลาง ซ่อนเกาะและกระดาน spin = มุมที่ลากหมุน */
const spin={a:0,to:0};function hero(k){const n=mode!=='hero';if(n){this.mode('hero');stage(4,true);count();key=''}if(n||toks[0]?.k!==k||toks.length>1){people([k]);curT=-1;spin.to=.28;spin.a=calm?.28:-2.6;shine(0,0,PR,PY,3.4,hex(CH[k].c));setTimeout(()=>{if(mode==='hero'&&toks[0]?.k===k)toks[0].m.play?.('cheer',2.6)},420)}}
let was=null;function board(own,ps,hit,dim=0){was=[JSON.parse(JSON.stringify(own)),ps];const k=JSON.stringify([own,hit,dim,ps.map(p=>p.ch)]);if(k===key)return;key=k;badges(own,ps);hits=hit;for(let i=0;i<N;i++){const h=hit.includes(i),m=h?hot:land;tile(m,i,h,own[i]&&CH[ps[own[i].o].ch].c,dim)}land.up();hot.up()}
function people(chs){marks([]);toks.forEach(t=>t.m.kill());toks=chs.map(k=>({m:person(k),k,a:[0,0],b:[0,0],t:1,dur:.16,r:Math.PI/4,out:false}))}
function place(pos,cur,out=[]){curT=cur;const by={};pos.forEach((p,i)=>{toks[i].out=!!out[i];if(!out[i])(by[p]??=[]).push(i)});for(const p in by){const l=by[p],c=C[p],n=l.length;l.forEach((i,k)=>{const cols=n>4?3:n>1?2:1,rw=Math.ceil(n/cols),g=c.cor?.44:.4,b=[c.lx+(k%cols-(cols-1)/2)*g,c.lz+((k/cols|0)-(rw-1)/2)*g],o=toks[i];if(o.b[0]!==b[0]||o.b[1]!==b[1]){o.a=o.fresh===undefined?b:[o.a[0]+(o.b[0]-o.a[0])*o.t,o.a[1]+(o.b[1]-o.a[1])*o.t];o.b=b;o.t=0;o.dur=place.fast?.1:.26}o.fresh=0})}}
/* ป้ายสถานะบนช่อง เช่น ไฟดับ: l = [[ช่อง, ข้อความ]] */
const mk={};function marks(l){const w=Object.fromEntries(l);for(const t in mk)if(w[t]!==mk[t].s){unpop(mk[t].o);delete mk[t]}for(const t in w)if(!mk[t]){const c=C[t];mk[t]={s:w[t],o:pop(esc(w[t]),()=>[c.bx,Y+.55,c.bz],/^฿/.test(w[t])?'mark gold':/^➜/.test(w[t])?'mark green':'mark')}}}
/* ของติดหัวผู้เล่น เช่น ระเบิด เป้าค่าหัว: i = ผู้เล่น (null = ไม่มี) */
let worn=null;function wear(i,s){if(worn&&(worn.i!==i||worn.s!==s||!pops.has(worn.o))){unpop(worn.o);worn=null}if(i!=null&&!worn)worn={i,s,o:pop(s,()=>{const p=head(i)();return p&&[p[0],p[1]+.35,p[2]]},'wear')}}
const whereIs=q=>{const c=q.t!=null&&C[q.t],p=c?[c.bx,Y+.5,c.bz]:head(q.i)(),s=p&&VM&&project(VM,p);return s||[innerWidth/2,innerHeight/2]};
/* อัปเดตช่องเดียวบนกระดานระหว่างเล่าเรื่อง */function reown(t,w){if(!was)return;const o=was[0];if(w)o[t]=JSON.parse(JSON.stringify(w));else delete o[t];board(o,was[1],[])}
/* ---------- กับดักบนช่องและเอฟเฟกต์การ์ด ----------
   ทุกชิ้นประกอบจากรูปทรงพื้นฐาน เพิ่มแบบใหม่ที่ตาราง FXM (ท่อนสร้าง + ท่อนขยับ u = 0–1) กับดักหมุนช้า ๆ ค้างไว้บนช่องจนทำงานหรือหมดอายุ */
const hoop=(m,c,r,y=0,w=.05,n=18,tilt=0)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r;m.add(BOX,c,tilt?[x,y+z,0]:[x,y,z],tilt?[w*1.6,2*Math.PI*r/n*1.15,w*1.6]:[w*1.6,w,2*Math.PI*r/n*1.15],tilt?[0,0,a]:[0,-a,0],GLOW)}return m};
const TM={
 bomb:m=>m.add(SPH,'#23264a',[0,.24,0],.4,undefined,-4).add(cyl(),'#c9d2f5',[0,.45,0],[.13,.08,.13]).add(SPH,'#ff7a2b',[0,.53,0],.09,undefined,GLOW).add(BOX,'#ffd43b',[0,.24,.19],[.07,.2,.03],[0,0,.5],GLOW),
 ice:m=>{[[0,0,.52,.24],[.2,.1,.32,.17],[-.19,.07,.38,.18],[.06,-.2,.28,.16],[-.1,.22,.24,.14]].forEach(([x,z,h,w],i)=>m.add(cyl(0,6),i%2?'#8fe6ff':'#dff8ff',[x,h/2,z],[w,h,w],[z*.5,i,x*-.5],-4));return m.add(cyl(1,8),'#a5ecff',[0,.02,0],[.82,.04,.82],undefined,-4)},
 portal:m=>{hoop(m,'#c065ff',.27,.38,.05,18,1);return m.add(cyl(1,24),'#3b0f74',[0,.38,0],[.5,.03,.5],[Math.PI/2,0,0],GLOW).add(SPH,'#ffffff',[0,.38,.03],.09,undefined,GLOW)},
 net:m=>{for(let k=0;k<4;k++){const a=k*Math.PI/4;for(let i=0;i<9;i++){const t=(i+.5)/9*Math.PI;m.add(BOX,'#e8c8ff',[Math.cos(a)*Math.cos(t)*.34,Math.sin(t)*.4+.02,Math.sin(a)*Math.cos(t)*.34],[.03,.03,.03],undefined,GLOW)}}hoop(m,'#a855f7',.35,.03);return hoop(m,'#a855f7',.27,.24)}};
const laidT={};function traps(l,ps){for(const t in laidT)if(!l[t]||l[t].n!==laidT[t].n||l[t].by!==laidT[t].by){laidT[t].m.kill();delete laidT[t]}for(const t in l)if(!laidT[t]){const m=new Mesh();TM[l[t].n]?.(m);hoop(m,CH[ps[l[t].by].ch].c,.42,.012,.03,24);m.up();laidT[t]={n:l[t].n,by:l[t].by,m,born:performance.now()}}}
const bst=[];const FXM={
 arrows:[(m,c)=>{for(let i=0;i<3;i++)for(const e of[-1,1])m.add(BOX,'#7fdcff',[-.3+i*.3,1.5,e*.1],[.1,.1,.3],[0,e*.8,0],GLOW)},(u,p)=>mat([p[0],p[1]+.1,p[2]],[0,yaw,0],[1,1,1].map(k=>k*(1+Math.sin(u*25)*.12)))],
 hole:[m=>{m.add(SPH,'#0a0518',[0,.25,0],[.9,.2,.9],undefined,GLOW);for(let i=1;i<5;i++)hoop(m,['#efd2ff','#c065ff','#7a3fe0','#4a1fa0'][i-1],.34+i*.13,.25-i*.02,.035,22)},(u,p)=>mat([p[0],p[1],p[2]],[.1,-u*16,.08],[1,1,1].map(()=>Math.sin(Math.min(1,u*3)*Math.PI/2)*(u>.8?(1-u)*5:1)))],
 boom:[m=>{m.add(SPH,'#fff3a8',[0,.3,0],.5,undefined,GLOW);for(let i=0;i<14;i++){const a=i*2.4,h=.15+(i%4)*.18;m.add(SPH,i%2?'#ff7a2b':'#ffc933',[Math.cos(a)*.42,h,Math.sin(a)*.42],.14+.05*(i%3),undefined,GLOW).add(BOX,'#4a4664',[Math.cos(a+1)*.5,h+.15,Math.sin(a+1)*.5],.09,[a,a,0])}},(u,p)=>mat(p,[0,u*2,0],[1,1,1].map(()=>(.3+2*Math.sqrt(u))*(u>.55?(1-u)/.45:1)))],
 ice:[m=>{TM.ice(m);for(let i=0;i<8;i++){const a=i*.785;m.add(cyl(0,6),'#dff8ff',[Math.cos(a)*.5,.14,Math.sin(a)*.5],[.13,.3,.13],[Math.sin(a)*.4,0,-Math.cos(a)*.4],-4)}},(u,p)=>mat(p,[0,0,0],[1.1,1.3*Math.min(1,u*5)*(u>.85?(1-u)/.15:1)+.01,1.1])],
 portal:[m=>{hoop(m,'#c065ff',.55,.7,.07,24,1);hoop(m,'#7fdcff',.44,.7,.05,20,1)},(u,p)=>mat(p,[0,yaw+u*12,0],[1,1,1].map(()=>Math.sin(u*Math.PI)*1.15+.01))],
 net:[m=>TM.net(m),(u,p)=>mat([p[0],p[1]+(1-Math.min(1,u*4))*1.6,p[2]],[0,u*.6,0],[1.9,2.9,1.9])],
 closed:[m=>{m.rb('#ef4444',[0,1.25,0],[1.15,.42,.09],.05).rb('#ffffff',[0,1.25,.05],[.9,.1,.02],.01,undefined,GLOW).rb('#ffffff',[0,1.25,-.05],[.9,.1,.02],.01,undefined,GLOW);for(const e of[-1,1])m.add(BOX,'#3a3f6b',[e*.42,.55,0],[.07,1,.07])},(u,p)=>mat([p[0],p[1]+(1-Math.min(1,u*5))*1.5,p[2]],[0,yaw,Math.sin(u*22)*.14*(1-u)],[1,1,1])],
 zap:[m=>{for(let i=0;i<6;i++){const a=i*1.047;m.add(BOX,i%2?'#ffe14a':'#7fdcff',[Math.cos(a)*.42,.75,Math.sin(a)*.42],[.06,.5,.06],[.4,a,.5],GLOW).add(BOX,i%2?'#ffe14a':'#7fdcff',[Math.cos(a)*.42,.38,Math.sin(a)*.42],[.06,.42,.06],[-.5,a,-.5],GLOW)}},(u,p)=>mat(p,[0,Math.floor(u*14)*1.1,0],[1,1,1].map(()=>u>.85?.01:1+(Math.floor(u*20)%2)*.15))],
 shield:[m=>{hoop(m,'#7dffb0',.62,.1);hoop(m,'#7dffb0',.66,.62,.06);hoop(m,'#ffffff',.5,1.1);for(let i=0;i<6;i++){const a=i*1.047;m.add(cyl(1,6),'#2ecc64',[Math.cos(a)*.66,.62,Math.sin(a)*.66],[.34,.03,.34],[Math.PI/2,0,0].map((v,k)=>k===1?-a+Math.PI/2:v),GLOW)}},(u,p)=>mat(p,[0,u*5,0],[1,1,1].map(()=>(1-Math.pow(1-Math.min(1,u*4),3))*(u>.85?(1-u)/.15:1)+.01))],
 beam:[m=>{for(let i=0;i<9;i++){const a=i*.698;m.add(cyl(0,4),i%2?'#ffe14a':'#ff6a5c',[Math.cos(a)*.5,.6,Math.sin(a)*.5],[.14,.6,.14],[Math.sin(a)*1.4,0,-Math.cos(a)*1.4],GLOW)}},(u,p)=>mat(p,[0,u*3,0],[1,1,1].map(()=>.5+u*1.7*(1-u)*2))],
 clock:[m=>{hoop(m,'#ffd43b',.75,.5,.06,28);hoop(m,'#7fe0ff',.55,.5,.04,24);for(let i=0;i<12;i++){const a=i*.5236;m.add(BOX,'#ffffff',[Math.cos(a)*.65,.5,Math.sin(a)*.65],[.12,.05,.05],[0,-a,0],GLOW)}m.add(BOX,'#ffffff',[.22,.52,0],[.44,.04,.05],undefined,GLOW)},(u,p)=>mat([p[0],p[1]+Math.sin(u*Math.PI)*.5,p[2]],[0,u*14,0],[1,1,1].map(()=>Math.min(1,u*5,(1-u)*5)+.01))],
 coins:[m=>{for(let i=0;i<12;i++){const a=i*2.1;m.add(cyl(1,14),'#ffc933',[Math.cos(a)*.4,.2+(i%5)*.24,Math.sin(a)*.4],[.2,.05,.2],[a,a,.6],GOLD)}},(u,p)=>mat([p[0],p[1]+u*.9,p[2]],[0,u*8,0],[1,1,1].map(()=>Math.sin(u*Math.PI)+.01))],
 heal:[m=>{for(let i=0;i<7;i++){const a=i*.9,y=.2+i*.16;m.add(BOX,'#7dffb0',[Math.cos(a)*.48,y,Math.sin(a)*.48],[.2,.065,.065],undefined,GLOW).add(BOX,'#7dffb0',[Math.cos(a)*.48,y,Math.sin(a)*.48],[.065,.2,.065],undefined,GLOW)}},(u,p)=>mat([p[0],p[1]+u*.7,p[2]],[0,u*4,0],[1,1,1].map(()=>Math.sin(u*Math.PI)+.01))],
 gold:[m=>{hoop(m,'#ffd43b',.6,.05);for(let i=0;i<14;i++){const a=i*2.4;m.add(cyl(0,4),'#ffe98a',[Math.cos(a)*(.25+.03*i),.15+i*.11,Math.sin(a)*(.25+.03*i)],[.1,.16,.1],[a,0,a],GLOW)}},(u,p)=>mat([p[0],p[1]+u*.5,p[2]],[0,u*6,0],[1,1,1].map(()=>Math.sin(Math.min(1,u*1.5)*Math.PI/2)*(u>.75?(1-u)*4:1)+.01))]};
function burst(k,q,c,ms=1500){const d=FXM[k];if(!d||calm||mode!=='game'||bst.length>5)return;const m=new Mesh();d[0](m,c);m.up();bst.push({m,f:d[1],q,t0:performance.now(),ms})}
function cardFx(t){for(const k in laidT){const o=laidT[k],c=C[k],a=calm?1:Math.min(1,(t-o.born)/600),y=Y+.02+(1-a)*(1-a)*2.2;o.m.on=mode==='game';o.m.m=mat([c.lx,y+(calm?0:Math.sin(t/500+ +k)*.02),c.lz],[0,calm?yaw:t/1300,0],[1,1,1].map(()=>1+.25*Math.sin(Math.min(1,a)*Math.PI)))}
 for(let i=bst.length;i--;){const b=bst[i],u=(t-b.t0)/b.ms;if(u>=1||mode!=='game'){b.m.kill();bst.splice(i,1);continue}const c=b.q.t!=null&&C[b.q.t],n=toks[b.q.i]?.m.m,p=c?[c.lx,Y+.02,c.lz]:n?[n[12],n[13],n[14]]:null;b.m.on=!!p&&u>0;if(p&&u>0)b.m.m=b.f(u,p)}}
/* ---------- นักแสดง ---------- (บทอยู่ใน acts.js)
   leap() กระโดดไปยืนข้างเป้า home() กลับที่ mo() ขยับตัวแบบใน MOV item() ของที่ขว้าง ตก หรือถือเหนือหัว bub() อีโมจิเหนือหัว rest() คืนทุกอย่าง
   ทั้งหมดเป็นชั้นซ้อนบนตำแหน่งจริง (k.a, k.b) จึงไม่กระทบการเดินปกติ */
const where3=q=>{if(q.c)return[0,PY,0];if(q.t!=null)return[C[q.t].bx,Y,C[q.t].bz];const k=toks[q.i];return k?.at?[k.at[0],Y,k.at[1]]:k&&[k.b[0],Y,k.b[1]]};
const wob=(u,n)=>Math.sin(u*n)*(1-u),MOV={
 float:(u,t)=>{const e=1-(1-u)**3;return{y:1.45*e+(u>=1?Math.sin(t/260)*.06:0),rx:-.16*Math.sin(u*Math.PI)}},land:u=>({y:1.45*(1-u*u),sy:u>.8?1-Math.sin((u-.8)/.2*Math.PI)*.22:1}),suck:u=>({y:1.45*(1-u),s:1-u*u*.98,ry:u*u*16}),
 bump:u=>({f:Math.sin(u*Math.PI)*.42}),shake:u=>({x:Math.sin(u*70)*.06,rz:Math.sin(u*55)*.13}),dizzy:u=>({ry:u*Math.PI*4,rz:wob(u,14)*.3}),
 sink:u=>({s:1-u*u*.98,y:-.1*u,ry:u*u*16}),rise:u=>({s:.02+.98*Math.min(1,u*1.3),ry:(1-u)*9,y:Math.sin(u*Math.PI)*.5}),lift:u=>({y:u*u*3.4,ry:u*10,s:1-u*u*.9}),drop:u=>({y:(1-u*u)*3.2,ry:(1-u)*8}),
 launch:u=>({y:Math.sin(u*Math.PI)*2.3,rx:-u*Math.PI*4}),fall:u=>({rx:-1.35*Math.min(1,u*5)*(u>.7?(1-u)/.3:1),y:.05}),slip:u=>({rz:Math.sin(u*16)*.45,rx:-.35*Math.sin(u*Math.PI)}),
 slam:u=>({y:u<.6?Math.sin(u/.6*Math.PI/2)*1.5:1.5*(1-Math.min(1,(u-.6)/.14)),sy:u>.74?1-Math.sin((u-.74)/.26*Math.PI)*.35:1}),squash:u=>({sy:1-Math.sin(u*Math.PI)*.5,sw:1+Math.sin(u*Math.PI)*.3}),joy:u=>({y:Math.abs(Math.sin(u*Math.PI*2))*.45})};
function stunt(k,t){const o={x:0,y:0,z:0,s:1,go:false,dir:null,m:null},f=k.off;if(f){const u=Math.min(1,(t-f.t0)/f.ms),e=u*u*(3-2*u);o.x=f.a[0]+(f.b[0]-f.a[0])*e;o.z=f.a[1]+(f.b[1]-f.a[1])*e;o.y=Math.sin(u*Math.PI)*f.h;if(u<1){o.go=true;o.dir=Math.atan2(f.b[0]-f.a[0],f.b[1]-f.a[1])}else if(!f.b[0]&&!f.b[1])k.off=null}
 const w=k.mo;if(w){const u=(t-w.t0)/w.ms;if(u>=1&&!w.hold)k.mo=null;else{const r=MOV[w.k](Math.max(0,Math.min(1,u)),t);o.y+=r.y||0;o.s=Math.max(.01,r.s??1);o.x+=(r.x||0)+Math.sin(k.r)*(r.f||0);o.z+=Math.cos(k.r)*(r.f||0);if(r.rx||r.ry||r.rz||r.sy)o.m=mat([0,0,0],[r.rx||0,r.ry||0,r.rz||0],[r.sw||1,r.sy||1,r.sw||1])}}return o}
const offNow=k=>{const f=k.off;if(!f)return[0,0];const u=Math.min(1,(performance.now()-f.t0)/f.ms),e=u*u*(3-2*u);return[f.a[0]+(f.b[0]-f.a[0])*e,f.a[1]+(f.b[1]-f.a[1])*e]};
function slide(k,b,ms){const a=offNow(k),d=Math.hypot(b[0]-a[0],b[1]-a[1]);k.off={a,b,t0:performance.now(),ms:calm?1:ms,h:calm?0:Math.min(2.6,.45+d*.24)}}
function leap(i,q,ms=560){const k=toks[i],p=where3(q);if(!k||!p)return;const n=offNow(k),me=[k.b[0]+n[0],k.b[1]+n[1]];let dx=me[0]-p[0],dz=me[1]-p[2],d=Math.hypot(dx,dz);if(d<.3){dx=Math.cos(yaw);dz=-Math.sin(yaw);d=1}const g=q.t!=null?.72:.8;slide(k,[p[0]+dx/d*g-k.b[0],p[2]+dz/d*g-k.b[1]],ms);k.look=q;k.m.far=9}
const homeTok=(i,ms=520)=>{const k=toks[i];if(k?.off)slide(k,[0,0],ms);if(k)k.look=null};
const mo=(i,k,ms,hold)=>{if(toks[i]&&!calm)toks[i].mo={k,t0:performance.now(),ms,hold}};
/* ของประกอบฉาก */
const OBJ={
 bag:m=>m.add(SPH,'#d99a3a',[0,.2,0],[.46,.42,.46],undefined,-4).add(cyl(.5,12),'#b97a24',[0,.43,0],[.2,.14,.2]).add(cyl(1,16),'#ffd43b',[0,.2,.215],[.2,.03,.2],[Math.PI/2,0,0],GOLD).add(cyl(1,16),'#ffd43b',[0,.2,-.215],[.2,.03,.2],[Math.PI/2,0,0],GOLD).add(cyl(1,12),'#ffd43b',[.1,.5,0],[.16,.04,.16],[.6,0,.4],GOLD),
 coin:m=>m.add(cyl(1,18),'#ffc933',[0,.2,0],[.27,.06,.27],[Math.PI/2,0,0],GOLD),
 orb:m=>{m.add(SPH,'#1a0838',[0,.2,0],.3,undefined,GLOW);hoop(m,'#c065ff',.25,.2,.05,18,1);return hoop(m,'#7fdcff',.3,.2,.03,18)},
 meteor:m=>{m.add(SPH,'#5a3a33',[0,.3,0],[.62,.58,.62]).add(SPH,'#ff7a2b',[0,.38,0],[.56,.6,.56],undefined,GLOW);for(let i=0;i<7;i++)m.add(cyl(0,6),i%2?'#ffd43b':'#ff5a2b',[Math.cos(i*.9)*.17,.95+(i%3)*.16,Math.sin(i*.9)*.17],[.24,.95,.24],undefined,GLOW);return m},
 sign:m=>{for(const e of[-1,1])m.rb('#ef4444',[0,.95,e*.03],[1.2,.5,.05],.05).rb('#ffffff',[0,.95,e*.065],[.86,.13,.02],.02,undefined,GLOW);return m.add(BOX,'#3a3f6b',[-.45,.36,0],[.08,.75,.08]).add(BOX,'#3a3f6b',[.45,.36,0],[.08,.75,.08])},
 arrow:m=>{for(let i=0;i<2;i++)for(const e of[-1,1])m.add(BOX,'#7fdcff',[-.14+i*.27,.3+e*.11,0],[.12,.34,.12],[0,0,e*-.8],GLOW);return m},
 bolt:m=>m.add(BOX,'#ffe14a',[.08,.95,0],[.13,.6,.13],[0,0,-.35],GLOW).add(BOX,'#ffe14a',[0,.68,0],[.34,.1,.12],[0,0,.2],GLOW).add(BOX,'#ffe14a',[-.08,.38,0],[.11,.6,.11],[0,0,-.35],GLOW),
 cell:m=>m.add(cyl(1,12),'#2ecc64',[0,.2,0],[.17,.26,.17],undefined,GLOW).add(cyl(1,12),'#eafff0',[0,.36,0],[.09,.06,.09]).add(cyl(1,12),'#14152a',[0,.08,0],[.19,.05,.19]),
 bill:m=>{m.rb('#fffdf4',[0,.25,0],[.44,.58,.04],.02);for(let i=0;i<4;i++)for(const e of[-1,1])m.add(BOX,i?'#8d93ad':'#ef4444',[0,.44-i*.11,e*.026],[i?.3:.34,i?.03:.07,.01]);return m},
 crown:m=>{hoop(m,'#ffd43b',.2,.12,.08,16);for(let i=0;i<6;i++)m.add(cyl(0,4),'#ffd43b',[Math.cos(i*1.047)*.2,.25,Math.sin(i*1.047)*.2],[.12,.22,.12],undefined,GOLD).add(SPH,'#ff4f7b',[Math.cos(i*1.047)*.2,.38,Math.sin(i*1.047)*.2],.06,undefined,GLOW);return m},
 hammer:m=>m.add(cyl(1,10),'#8a5a2b',[0,.45,0],[.1,.95,.1]).rb('#c9d2f5',[0,.98,0],[.72,.38,.38],.06,undefined,-4).rb('#ff7a2b',[0,.98,0],[.2,.41,.41],.03,undefined,GLOW),
 flag:(m,c)=>m.add(cyl(1,8),'#f4f4ff',[0,.75,0],[.07,1.5,.07]).rb(c,[.34,1.25,0],[.62,.42,.05],.02,undefined,GLOW).add(SPH,'#ffd43b',[0,1.53,0],.13,undefined,GOLD),
 ufo:m=>m.add(SPH,'#c9d2f5',[0,.1,0],[1.15,.28,1.15],undefined,-4).add(SPH,'#7fdcff',[0,.22,0],[.5,.42,.5],undefined,GLOW).add(cyl(.35,20),'#bff3ff',[0,-.25,0],[.8,.5,.8],undefined,GLOW),
 tnt:m=>TM.bomb(m),
 cup:m=>m.add(cyl(1.9,16),'#ffc933',[0,.42,0],[.34,.36,.34],[Math.PI,0,0],GOLD).add(cyl(1,10),'#ffb01f',[0,.18,0],[.08,.18,.08],undefined,GOLD).add(cyl(1,16),'#ffb01f',[0,.06,0],[.28,.08,.28],undefined,GOLD),
 circle:(m,c)=>{/* วงเวท: สองวงซ้อน ดาวหกแฉก และเม็ดแสงรอบวง */hoop(m,c,.78,.02,.035,36);hoop(m,'#ffffff',.68,.03,.018,36);hoop(m,c,.36,.03,.025,24);for(let i=0;i<6;i++){const a=i*Math.PI/3,b=a+Math.PI*2/3,p=[Math.cos(a)*.66,Math.sin(a)*.66],q=[Math.cos(b)*.66,Math.sin(b)*.66];m.add(BOX,c,[(p[0]+q[0])/2,.03,(p[1]+q[1])/2],[Math.hypot(q[0]-p[0],q[1]-p[1]),.02,.03],[0,-Math.atan2(q[1]-p[1],q[0]-p[0]),0],GLOW).add(SPH,'#ffffff',[p[0]*1.18,.05,p[1]*1.18],.08,undefined,GLOW)}return m},
 shotw:(m,c)=>{m.add(SPH,'#ffffff',[0,.2,0],.3,undefined,GLOW);for(let i=0;i<6;i++)m.add(cyl(0,4),c,[Math.cos(i*1.047)*.2,.2+Math.sin(i*1.047)*.2,0],[.13,.3,.13],[0,0,i*1.047-Math.PI/2],GLOW);return m},
 shot:(m,c)=>m.add(SPH,c,[0,.2,0],.34,undefined,GLOW).add(SPH,'#ffffff',[0,.2,0],.2,undefined,GLOW),
};Object.assign(FXM,{charge:[(m,c)=>{for(let i=0;i<16;i++){const a=i*2.4,y=.1+(i%5)*.27;m.add(SPH,i%3?c:'#ffffff',[Math.cos(a)*.9,y,Math.sin(a)*.9],.07+.03*(i%3),undefined,GLOW)}},(u,p)=>{const k=(1-(u*1.6%1))*1.25+.05;return mat([p[0],p[1]+.1,p[2]],[0,u*9,0],[k,1,k])}]});
const its=[],high=q=>q.i!=null&&toks[q.i]?toks[q.i].m.m[13]+.5:Y+.5;
/* a จุดเริ่ม b จุดจบ h ความสูงโค้ง  hold = อยู่เหนือ a (drop ตกจากฟ้าระยะ far, swing ฟาดลง) side เยื้องข้าง wait หน่วง */
function item(k,o){if(calm||mode!=='game'||its.length>44||!OBJ[k])return;const m=new Mesh();OBJ[k](m,o.c||'#ffc933');m.up();m.on=false;its.push({m,o,t0:performance.now()+(o.wait||0)})}
function items(t){for(let i=its.length;i--;){const{m,o,t0}=its[i],u=(t-t0)/o.ms;if(u>=1||mode!=='game'){m.kill();its.splice(i,1);continue}const A=where3(o.a),B=o.b&&where3(o.b);if(u<0||!A||o.b&&!B){m.on=false;continue}m.on=true;const sx=Math.cos(yaw)*(o.side||0),sz=-Math.sin(yaw)*(o.side||0);
 if(!o.hold){const e=u*u*(3-2*u);const ya=high(o.a),yb=high(o.b);m.m=mat([A[0]+(B[0]-A[0])*e+sx*Math.sin(u*Math.PI),ya+(yb-ya)*e+Math.sin(u*Math.PI)*(o.h??1),A[2]+(B[2]-A[2])*e+sz*Math.sin(u*Math.PI)],[0,yaw+u*(o.spin||5),o.spin?u*o.spin*.5:0],[1,1,1].map(()=>(o.size||1)*1.25*Math.min(1,u*8+.3)));continue}
 if(o.floor){const k=Math.min(1,u*o.ms/300,(1-u)*6)*(o.a.i!=null&&toks[o.a.i]?.mo?.k==='float'?1.15:.95)+.01;m.m=mat([A[0],Y+.03+(o.a.i!=null?Math.max(0,high(o.a)-Y-.55)*.55:0),A[2]],[0,t/420,0],[k,1,k]);continue}
 const live=o.a.i!=null?toks[o.a.i]?.m.m:null,head1=o.a.i!=null&&!o.drop?1.12:.05,f=o.ms<800&&o.drop?1:Math.min(1,u*o.ms/360),y=(live&&!o.drop?live[13]:Y)+head1+(o.y||0)+(o.drop?(1-(o.ms<800?Math.min(1,u*1.45):f)**2)*(o.far||2):Math.sin(t/170)*.05),s=u>.88?(1-u)/.12:Math.min(1,u*9);
 m.m=mat([A[0]+sx,y+(o.swing?.5:0),A[2]+sz],[0,yaw,o.swing?(u<.45?.9*u/.45:.9-2.5*Math.min(1,(u-.45)/.22)):0],[1,1,1].map(()=>(o.size||1)*1.2*s+.01))}}
const bub=(q,m,ms=1400)=>{if(mode==='game')pop(m,()=>{if(q.t!=null)return[C[q.t].bx,Y+1.2,C[q.t].bz];const p=head(q.i)();return p&&[p[0],p[1]+.32,p[2]]},'bub',ms)};
const rest=()=>toks.forEach((k,i)=>{k.look=null;if(k.mo?.hold)k.mo=k.mo.k==='float'?{k:'land',t0:performance.now(),ms:380}:null;if(k.off&&(k.off.b[0]||k.off.b[1]))homeTok(i,420)});
/* ตัวอย่างผลตอนเลือกเป้า: ป้ายบนช่อง [[ช่อง, ข้อความ, แบบ]] */
let gh=[];const ghost=l=>{gh.forEach(unpop);gh=(l||[]).map(([t,s,c=''])=>pop(s,()=>[C[t].lx,Y+.35,C[t].lz],'gh '+c))};
/* เส้นพลังจากคนใช้การ์ดไปหาเป้าตอนเลือกเป้าหมาย */
let lk=null;function link(a,b,c){if(!a||!b){lk?.e.remove();lk=null;return}if(!lk){const d=document.createElement('div');d.innerHTML='<svg id="link"><path class="a"/><path class="b"/><path class="d"/></svg>';lk={e:d.firstChild};fx.append(lk.e)}lk.a=a;lk.b=b;lk.e.style.setProperty('--c',c)}
function drawLink(){if(!lk)return;const a=whereIs(lk.a),b=whereIs(lk.b),d=`M${a[0]} ${a[1]}Q${(a[0]+b[0])/2} ${Math.min(a[1],b[1])-90} ${b[0]} ${b[1]}`;lk.e.querySelectorAll('path').forEach(p=>p.setAttribute('d',d))}
/* แสงกับข้อความของสกิล พลังพื้นที่ และการ์ด: t ช่อง หรือ i ผู้เล่น */
function flash({t,i,c,m}){if(mode!=='game')return;const col=hex(c),p=()=>t!=null?[C[t].bx,Y+.9,C[t].bz]:head(i),a=t!=null?[C[t].bx,C[t].bz]:toks[i]?.b;if(!a)return;shine(a[0],a[1],t!=null?.44:.4,Y,1.5,col);if(m)pop(esc(m),p,'skill',1900)}
/* lie = ที่ที่เต๋าหยุดหลังทอยครั้งล่าสุด ถ้าแต้มตรงกันจะคงไว้ตรงนั้น */
let dv=[3,5],rolling=null,lie=[],pool=[],prepT=0;const RY=PY+.02,spot=i=>lie[i]?.v===dv[i]?lie[i].p:DICE.rest(dv[i]||1,DX(i),RY+DS/2,DZ(i));
function setDice(v){if(v)dv=v;if(rolling)return;dice.forEach((d,i)=>{d.on=mode==='game'&&dv[i]>0;if(d.on)d.m=DICE.matrix(spot(i))})}
/* จำลองการกลิ้งเก็บไว้ล่วงหน้าทีละครั้งตอนกล้องนิ่ง กดทอยแล้วจึงไม่ต้องคำนวณจนภาพสะดุด */
const DO={s:DS,R:PR-.15,fy:RY};function prep(t){if(calm||mode!=='game'||rolling||pool.length>1||shot!=='home'||pt.size||t-prepT<110||Math.abs(vl.x)+Math.abs(vl.z)>.02)return;prepT=t;const r=DICE.attempt(DO);if(r)pool.push(r)}
/* คืนเวลาที่ใช้กลิ้งเป็นมิลลิวินาที */
function roll(v){said=[0,v[1]?0:1];if(calm||!dice.length)return 0;const from=dice.every(d=>d.on)&&!rolling?dv.map((_,i)=>spot(i)):null;rolling={...DICE.roll([v[0],v[1]||1],{...DO,from,ready:pool.pop()}),v:[...v],t0:performance.now()};dv=v;cut('dice');return rolling.dur*1000}
/* แตะ ลาก ซูม */
const pt=new Map();let moved=0,pd=0;
const grab=()=>user??={x:view.x,y:view.z,z:view.zoom};
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{if(mode!=='game')return;cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===1)moved=0;pd=0;vy=0});
/* นิ้วเดียวหมุน สองนิ้วเลื่อนและซูม (เมาส์: ปุ่มขวาหรือ Shift เพื่อเลื่อน) */
cv.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const n=[e.clientX,e.clientY];moved+=Math.hypot(n[0]-o[0],n[1]-o[1]);if(moved<=8)return;pt.set(e.pointerId,n);
 if(pt.size===1&&!(e.buttons&2)&&!e.shiftKey){vy=(n[0]-o[0])*.6;turn(n[0]-o[0],n[1]-o[1]);return}
 const lim=camera(innerWidth,innerHeight).dist*2,a=ground(...o,lim),b=ground(...n,lim),u=grab();u.x=Math.max(-5,Math.min(5,u.x+(a[0]-b[0])/pt.size));u.y=Math.max(-5,Math.min(5,u.y+(a[1]-b[1])/pt.size));if(pt.size===2){const[p,q]=[...pt.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(pd)zoom(d/pd);pd=d}});
const end=e=>{if(pt.delete(e.pointerId)&&moved<=8&&e.type==='pointerup'&&!pt.size){const[x,z]=ground(e.clientX,e.clientY),i=C.findIndex(c=>x>=c.x0&&x<c.x1&&z>=c.z0&&z<c.z1);if(i>=0)tapTile(i)}pd=0};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
const zoom=k=>{const u=grab();u.z=Math.max(18,Math.min(170,u.z*k))};cv.addEventListener('wheel',e=>{if(mode==='game'){e.preventDefault();zoom(Math.exp(-e.deltaY*.0015))}},{passive:false});
cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',init);
const ok=init();if(ok){decor();buildCraft();buildBoss();dice=[mkDie(),mkDie()];requestAnimationFrame(frame)}
/* ท่าพิเศษของผู้เล่น i ถ้าสั่ง zoom กล้องตามเข้าไปดูจนจบท่า และบอทจะรอ */
function act(i,clip,sec,zoom){const ms=toks[i]?.m.play?.(clip,sec)||0;if(ms&&zoom){curT=i;cut('walk');look('home',ms+150);actEnd=performance.now()+ms+150}return ms}
return{ok,leap,home:homeTok,mo,item,bub,rest,ghost,face(i,q){if(toks[i])toks[i].look=q},traps,burst,link,model,act,stage,hero,boss:bossDo,spin:d=>spin.to+=d,has:k=>!RIG[k]||!!models[k]?.ready,/* เลิกไฮไลต์ช่อง โดยยังไม่เผยผลใหม่บนกระดาน */calmBoard(){if(was&&hits.length)board(was[0],was[1],[])},morphing:()=>Math.max(0,Math.max(morphEnd,actEnd)-performance.now()),marks,flash,vold(i,on){if(toks[i])toks[i].m.vold=on},board,people,place,cash,screen,prices,focus,at:whereIs,wear,reown,total,count,reset(){back=true;vy=0;user=null},roll,setDice,fast:b=>place.fast=b,run(i,n){if(toks[i])toks[i].m.far=n;look('walk')},look,mode(m){if(m!==mode)frame.snap=1;mode=m;cut('home');if(m!=='home')clearInterval(this.iv);fx.hidden=m==='off';setDice()},free(){user=null},
 home(){prices(1);this.mode('home');stage(4,true);count();people(CK);const p=[1,30,4,28,6,9,2,10,29,12,27,14,0,20].slice(0,CK.length);place(p,-1);board({5:{o:4,l:1},10:{o:0,l:0},14:{o:1,l:3},17:{o:2,l:2},20:{o:3,l:1},23:{o:5,l:0},26:{o:1,l:2},31:{o:3,l:1}},CK.map(ch=>({ch})),[]);clearInterval(this.iv);this.iv=setInterval(()=>{if(mode!=='home'||document.hidden||calm)return;const i=R(CK.length),free=(p[i]+1)%N;p[i]=free;place(p,-1)},420)},
 clay(){clay=1-clay;return clay},line(){return line=(line+1)%4},follow(){follow=!follow;user=null;return follow}}})();
