/* ลดจำนวนสามเหลี่ยมของ GLB นิ่งก่อนส่งเข้า convert.py ใช้กับของชิ้นเล็กที่วางซ้ำหลายสิบชิ้น
   npm i --no-save meshoptimizer   แล้ว   node tools/slim.mjs in.glb out.glb 1500 */
import fs from 'fs';import {createRequire} from 'module';import {pathToFileURL} from 'url';
const {MeshoptSimplifier:M}=await import(pathToFileURL(createRequire(process.cwd()+'/').resolve('meshoptimizer')));await M.ready;
const [,,src,out,n]=process.argv,b=fs.readFileSync(src),jl=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+jl)),B=b.subarray(28+jl),q=j.meshes[0].primitives[0];
const acc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],c={SCALAR:1,VEC2:2,VEC3:3}[a.type],T={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType],o=(v.byteOffset||0)+(a.byteOffset||0),z=T.BYTES_PER_ELEMENT*c,st=v.byteStride||z,r=new T(a.count*c);for(let k=0;k<a.count;k++)new Uint8Array(r.buffer,k*z,z).set(B.subarray(o+k*st,o+k*st+z));return r};
const P=acc(q.attributes.POSITION),N=acc(q.attributes.NORMAL),U=acc(q.attributes.TEXCOORD_0),I=new Uint32Array(acc(q.indices)),A=new Float32Array(P.length/3*5);
for(let i=0;i<P.length/3;i++){A.set(N.subarray(i*3,i*3+3),i*5);A.set(U.subarray(i*2,i*2+2),i*5+3)}
const [R,err]=M.simplifyWithAttributes(I,P,3,A,5,[.3,.3,.3,.6,.6],null,n*3,.08,['Permissive']);console.log('tris',I.length/3,'->',R.length/3,'error',err.toFixed(4));
const bin=Buffer.concat([B,Buffer.from(R.buffer,R.byteOffset,R.byteLength)]);j.bufferViews.push({buffer:0,byteOffset:B.length,byteLength:R.byteLength});j.accessors.push({bufferView:j.bufferViews.length-1,componentType:5125,count:R.length,type:'SCALAR'});q.indices=j.accessors.length-1;j.buffers[0].byteLength=bin.length;
let s=Buffer.from(JSON.stringify(j));s=Buffer.concat([s,Buffer.alloc((4-s.length%4)%4,32)]);const h=Buffer.alloc(20),g=Buffer.alloc(8);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+s.length+bin.length,8);h.writeUInt32LE(s.length,12);h.write('JSON',16);g.writeUInt32LE(bin.length);g.write('BIN\0',4);fs.writeFileSync(out,Buffer.concat([h,s,g,bin]));
