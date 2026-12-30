/* ตรวจฟิสิกส์ลูกเต๋า: แต้มต้องตรง ต้องอยู่ในลาน ไม่ซ้อนกัน หยุดไม่พร้อมกัน และหยุดทันเวลา */
const D=require('../js/dice.js'),s=.58,R=1.65,fy=.22,N=+process.argv[2]||360;let bad=0,clash=0,out=0,slow=0,over=0,sum=0,mx=0,gap=0,same=0;const t0=Date.now();let from=null;
for(let n=0;n<N;n++){const v=[n%6+1,(n/6|0)%6+1],r=D.roll(v,{s,R,fy,from,ready:n%2?D.attempt({s,R,fy}):null});from=r.end;sum+=r.dur;mx=Math.max(mx,r.dur);const g=Math.abs(r.stop[0]-r.stop[1]);gap+=g;if(g<.25)same++;if(r.clash)clash++;if(!r.ok)slow++;
 r.end.forEach((e,i)=>{const m=D.matrix(e),u=D.UP[v[i]],y=m[1]*u[0]+m[5]*u[1]+m[9]*u[2];if(y<.999||Math.abs(e[1]-fy-s/2)>.002)bad++});
 for(const f of r.fr)for(const e of f){const m=D.matrix(e);let far=0,low=9;for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1]){const h=s*.23,c=[0,1,2].map(j=>m[12+j]+h*(x*m[j]+y*m[4+j]+z*m[8+j]));far=Math.max(far,Math.hypot(c[0],c[2])+s*.27);low=Math.min(low,c[1]-s*.27)}if(far>R+.04||low<fy-.06)out++}
 const[a,b]=r.end;if(Math.hypot(a[0]-b[0],a[2]-b[2])<s*.97)over++}
console.log(`${N} rolls, wrong face ${bad}, outside ${out}, overlap ${over}, unsettled ${slow}, clash ${(clash/N*100).toFixed(0)}%, stop gap ${(gap/N).toFixed(2)}s together ${same}, avg ${(sum/N).toFixed(2)}s max ${mx.toFixed(2)}s, ${((Date.now()-t0)/N).toFixed(1)}ms each`);
if(bad||out||over||slow||same>N*.02)process.exit(1);
