"""เพิ่มหรือแทนโมเดลจาก Meshy ใน js/models.js ทีละตัว ตัวอื่นคงเดิม (ต้องมี numpy, Pillow และ scipy ถ้ามีกระดูก)
   python3 tools/convert.py island=island.glb              โมเดลนิ่ง (texture 1024)
   python3 tools/convert.py island=island.glb@2048         กำหนดขนาด texture
   python3 tools/convert.py zig=hero.glb                   มีกระดูก ต้องมีท่า Walking, Running ท่าอื่นดูชื่อและช่วงที่ใช้ใน ROLE
   python3 tools/convert.py shop=shop.fbx,shop.png         FBX พร้อมภาพ
   ของชิ้นเล็กที่วางซ้ำเยอะ ลดสามเหลี่ยมด้วย tools/slim.mjs ก่อน
   python3 tools/convert.py -shop                          ลบออก"""
import sys,json,struct,io,base64,os,numpy as np
sys.path.insert(0,os.path.dirname(__file__))
from fbx import parse
from PIL import Image
b64=lambda a:base64.b64encode(a.tobytes() if hasattr(a,'tobytes') else a).decode()
def webp(im,s,q=82):
  o=io.BytesIO();im.convert('RGB').resize((s,s),Image.LANCZOS).save(o,'WEBP',quality=q,method=6);return 'data:image/webp;base64,'+b64(o.getvalue())
def hull(P,N):
  _,i=np.unique(np.round(P/np.ptp(P)*4000).astype(int),axis=0,return_inverse=True);i=i.ravel();h=np.zeros((i.max()+1,3));np.add.at(h,i,N);h=h[i];return h/np.maximum(np.linalg.norm(h,axis=1,keepdims=True),1e-6)
def pack(P,N,U,I,extra={}):
  lo,hi=P.min(0),P.max(0);sc=(hi-lo).max()
  return dict(lo=[float(x) for x in lo],sc=float(sc),size=[float(x) for x in hi-lo],p=b64(np.round((P-lo)/sc*65535).astype('<u2')),n=b64(np.round(N*127).astype('i1')),h=b64(np.round(hull(P,N)*127).astype('i1')),u=b64(np.round(np.clip(U,0,1)*65535).astype('<u2')),i=b64(I.astype('<u2')),**extra)
def fbxm(fbx,png,tx):
  g=[c for n in parse(fbx) if n[0]=='Objects' for c in n[2] if c[0]=='Geometry'][0];k={c[0]:c for c in g[2]}
  V=k['Vertices'][1][0].reshape(-1,3);pi=k['PolygonVertexIndex'][1][0].astype(int);sub=lambda l,n:[c for c in k[l][2] if c[0]==n][0][1][0]
  N=sub('LayerElementNormal','Normals').reshape(-1,3)[sub('LayerElementNormal','NormalsIndex')];U=sub('LayerElementUV','UV').reshape(-1,2)[sub('LayerElementUV','UVIndex')]
  vi=np.where(pi<0,-pi-1,pi);C=np.hstack([V[vi],N,U*[1,-1]+[0,1]]);_,f,inv=np.unique(np.round(C,5),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();C=C[f]
  T=[];s=0
  for e in np.where(pi<0)[0]:
    for a in range(s+1,e):T.append((inv[s],inv[a],inv[a+1]))
    s=e+1
  assert len(C)<65536;print('verts',len(C),'tris',len(T),'size',np.ptp(V,axis=0),V.min(0));return pack(C[:,:3],C[:,3:6],C[:,6:],np.array(T),dict(tex=webp(Image.open(png),tx)))
def glbm(glb,tx,key=''):
  b=open(glb,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
  def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']];c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);sz=np.dtype(t).itemsize*c;st=v.get('byteStride',sz)
    if st==sz:r=np.frombuffer(B,t,a['count']*c,o)
    else:r=np.concatenate([np.frombuffer(B,t,c,o+k*st) for k in range(a['count'])])
    return r.reshape(-1,c).astype(float)
  def image(i):v=j['bufferViews'][j['images'][i]['bufferView']];return Image.open(io.BytesIO(B[v.get('byteOffset',0):][:v['byteLength']]))
  q=j['meshes'][0]['primitives'][0];A={k:acc(v) for k,v in q['attributes'].items()};I=acc(q['indices']).reshape(-1,3).astype(int)
  img=image(j['textures'][j['materials'][q['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source'])
  assert len(A['POSITION'])<65536,'จุดเกิน 65535 ลด polygon ใน Meshy ก่อน'
  if j.get('skins'):return hero(j,acc,A,I,img,tx,LOOK.get(key,0))
  use,I=np.unique(I,return_inverse=True);I=I.reshape(-1,3);A={k:v[use] for k,v in A.items()}
  ex={}
  if key in STAGE:I,ex['parts']=split(A['POSITION'],I,STAGE[key])
  print('verts',len(A['POSITION']),'tris',len(I),'min',A['POSITION'].min(0),'max',A['POSITION'].max(0),ex);return pack(A['POSITION'],A['NORMAL'],A['TEXCOORD_0'],I,dict(tex=webp(img,tx),**ex))
# โมเดลที่โผล่ทีละขั้น: เลขชิ้น (ก้อนสามเหลี่ยมที่ต่อกัน เรียงตามลำดับจุดในไฟล์) ของแต่ละขั้น ชิ้นที่ไม่อยู่ในตารางคือขั้น 0
STAGE={'arena':[[11,29,16,18,31,32,15,33,8,41,12,30,0,1,3,25,42,45],[4,7,14,35,40,43,23,26,27],[13,34,10,37,39],[6,9,19,20,22,36,38,44]]}
def split(P,I,groups):
  from scipy.sparse import coo_matrix
  from scipy.sparse.csgraph import connected_components
  _,w=np.unique(np.round(P,4),axis=0,return_inverse=True);E=w.ravel()[I];n,l=connected_components(coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,2]])),shape=(E.max()+1,)*2),False)
  of=np.zeros(n,int)
  for k,g in enumerate(groups):of[g]=k+1
  s=of[l[E[:,0]]];o=np.argsort(s,kind='stable');c=np.bincount(s,minlength=len(groups)+1);return I[o],[[int(a*3),int(b*3)] for a,b in zip(np.cumsum(c)-c,c)]
# ท่าพิเศษจาก Meshy: ชื่อในไฟล์ -> (ชื่อในเกม, ใช้ถึงวินาทีที่) ท่าที่ไม่อยู่ในตารางใช้ชื่อเดิม
ROLE={'run_fast_7':('sprint',9),'Happy_jump_f':('cheer',4.59),'Skip_Forward':('skip',9),'Jump_Run':('dash',9),'Jumping_Head_Scissor_Takedown':('hit',9),
  'Stylish_Walk':('strut',9),'penguin_walk':('waddle',9),'Quick_Step_and_Spin_Dodge':('spin',9),'Roll_Dodge':('dash',9),'Backflip_inplace':('flip',9),
  'Left_Uppercut_from_Guard':('hit',9),'Triple_Combo_Attack':('cheer',9)}
LOOK={'hex':.4}  # เงยหน้าขึ้นกี่เรเดียน เพราะกล้องมองจากด้านบน ฮู้ดจึงบังหน้า
SKIP={'Running_Reload_inplace','Hand_on_Hip_Gesture','Leap_of_Faith'}  # ท่าที่ไม่ใช้ ไม่ต้องเก็บ
def hero(j,acc,A,I,img,tx,look=0):
  from scipy.spatial.transform import Rotation as Ro, Slerp
  sk=j['skins'][0];J=sk['joints'];IB=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);nd=j['nodes'];par={c:i for i,x in enumerate(nd) for c in x.get('children',[])}
  bind=[(np.array(x.get('translation',[0,0,0.])),np.array(x.get('rotation',[0,0,0,1.])),np.array(x.get('scale',[1,1,1.]))) for x in nd]
  def skin(L):
    def W(i):
      t,r,s=L[i];M=np.eye(4);M[:3,:3]=Ro.from_quat(r).as_matrix()*s;M[:3,3]=t;return W(par[i])@M if i in par else M
    return np.array([(W(x)@IB[k])[:3] for k,x in enumerate(J)])
  def sample(an,t):
    L=list(bind)
    for c in an['channels']:
      s=an['samplers'][c['sampler']];X=acc(s['input']).ravel();O=acc(s['output']);i=c['target']['node'];l=list(L[i]);p=c['target']['path'];tt=np.clip(t,X[0],X[-1])
      if p=='rotation':l[1]=Slerp(X,Ro.from_quat(O))(tt).as_quat() if len(X)>1 else O[0]
      else:l[0 if p=='translation' else 2]=np.array([np.interp(tt,X,O[:,d]) for d in range(3)])
      L[i]=tuple(l)
    return L
  # เกิน 52 ชิ้น: ยุบปลายนิ้วเข้ากับข้อก่อนหน้า
  if len(J)>52:
    keep=[k for k,i in enumerate(J) if not('Hand' in nd[i].get('name','') and nd[i]['name'].endswith('3'))];new={k:n for n,k in enumerate(keep)}
    to=np.array([new.get(k,new.get(J.index(par[i])) if k not in new else 0) for k,i in enumerate(J)]);A['JOINTS_0']=to[A['JOINTS_0'].astype(int)];J=[J[k] for k in keep];IB=IB[keep]
  assert len(J)<=52,'กระดูกเกิน 52 ชิ้น'
  name={x.get('name'):i for i,x in enumerate(nd)};hip=name['mixamorig:Hips'];out=[];clips={}
  for an in j['animations']:
    if an['name'] in SKIP:continue
    d=max(j['accessors'][s['input']]['max'][0] for s in an['samplers']);nm,cut=ROLE.get(an['name'],(an['name'],99));d=min(d,cut);n=round(d*(24 if d<1.2 else 16));F=[]
    for k in range(n):
      L=sample(an,d*k/n);t,r,s=L[hip];L[hip]=(np.array([bind[hip][0][0],t[1],bind[hip][0][2]]),r,s);F.append(L)
    clips[nm]=(d,F)
  # ท่ายืน: ขาตรงจากท่าตั้งต้น แขนจากท่าเดินเฉลี่ย หายใจเบา ๆ
  wk=clips['Walking'][1];F=[]
  for k in range(24):
    L=list(bind);b1=np.sin(k/24*2*np.pi)
    for x,i in name.items():
      if x and any(w in x for w in('Arm','Hand','Shoulder')):L[i]=(bind[i][0],Ro.from_quat([f[i][1] for f in wk]).mean().as_quat(),bind[i][2])
    for x,a in(('mixamorig:Spine1',.02),('mixamorig:Head',-.025),('mixamorig:LeftArm',.04),('mixamorig:RightArm',.04)):
      if x not in name:continue
      i=name[x];L[i]=(L[i][0],(Ro.from_quat(L[i][1])*Ro.from_euler('x',a*b1)).as_quat(),L[i][2])
    F.append(L)
  clips['Idle']=(2.4,F);h=name['mixamorig:Head']
  if look:
    for k,(d,F) in clips.items():
      for L in F:L[h]=(L[h][0],(Ro.from_quat(L[h][1])*Ro.from_euler('x',-look*(1 if k=='Idle' else .6))).as_quat(),L[h][2])
  meta={};fr=[]
  for k,(d,F) in clips.items():meta[k.lower()]=[len(fr),len(F),d];fr+=[skin(L) for L in F]
  M=np.array(fr)
  # หาพื้นจริงของแต่ละท่า
  P=np.c_[A['POSITION'],np.ones(len(A['POSITION']))];W=A['WEIGHTS_0'];W=W/W.sum(1,keepdims=True);JJ=A['JOINTS_0'].astype(int)
  for k,(o,n,d) in meta.items():
    y=[sum(W[:,c]*np.einsum('ij,ij->i',M[f][JJ[:,c],1],P) for c in range(4)) for f in range(o,o+n)];print(k,n,d,'y',np.min(y),np.max(y));
    if k in('hit','dash','flip'):# ท่าล้มตัว: ยืนตามเฟรมแรก แล้วยกเฉพาะเฟรมที่ตัวจมพื้น (ผ้าคลุมกับหางจมได้นิดหน่อย)
      f0=np.min(y[0]);lo=np.array([np.percentile(v,4) for v in y])-f0;M[o:o+n,:,1,3]-=(f0+np.minimum(0,lo))[:,None]
    else:M[o:o+n,:,1,3]-=np.min(y)
  assert abs(M).max()<3.99;w=np.round(W*255);w[:,0]+=255-w.sum(1);print('hero verts',len(P),'tris',len(I),'frames',len(M))
  return pack(A['POSITION'],A['NORMAL'],A['TEXCOORD_0'],I,dict(j=b64(JJ.astype('u1')),w=b64(w.astype('u1')),nj=len(J),clips=meta,m=b64(np.round(M*8192).astype('<i2')),mq=8192,tex=webp(img,tx)))
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../js/models.js');HEAD='/* สร้างจาก tools/convert.py อย่าแก้มือ */\nV.model('
D=json.loads(open(OUT,encoding='utf8').read()[len(HEAD):].rstrip()[:-2]) if os.path.exists(OUT) else {}
if len(sys.argv)<2:sys.exit(__doc__)
for a in sys.argv[1:]:
  if a[0]=='-':del D[a[1:]];continue
  k,f=a.split('=',1);f,_,tx=f.partition('@');tx=int(tx or 1024);D[k]=fbxm(*f.split(','),tx) if ',' in f else glbm(f,tx,k)
o=HEAD+json.dumps(D,separators=(',',':'))+');\n'
open(OUT,'w',encoding='utf8').write(o);print(list(D),len(o))
