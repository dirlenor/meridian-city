import struct,zlib,numpy as np
def parse(path):
  b=open(path,'rb').read();v=struct.unpack('<I',b[23:27])[0];w=v>=7500
  def node(o):
    e,n,l=struct.unpack('<QQQ' if w else '<III',b[o:o+(24 if w else 12)]);o+=24 if w else 12
    k=b[o];o+=1
    if e==0:return None,o+k
    name=b[o:o+k].decode();o+=k;P=[]
    for _ in range(n):
      t=chr(b[o]);o+=1
      if t in'YCIFDL':
        f={'Y':'h','C':'?','I':'i','F':'f','D':'d','L':'q'}[t];s=struct.calcsize(f);P.append(struct.unpack('<'+f,b[o:o+s])[0]);o+=s
      elif t in'fdlib':
        c,en,cl=struct.unpack('<III',b[o:o+12]);o+=12;s={'f':4,'d':8,'l':8,'i':4,'b':1}[t]
        raw=b[o:o+(cl if en else c*s)];o+=len(raw);raw=zlib.decompress(raw) if en else raw
        P.append(np.frombuffer(raw,{'f':'<f4','d':'<f8','l':'<i8','i':'<i4','b':'u1'}[t]))
      else:
        s=struct.unpack('<I',b[o:o+4])[0];o+=4;P.append(b[o:o+s]);o+=s
    C=[]
    while o<e:
      c,o=node(o)
      if c is None:break
      C.append(c)
    return(name,P,C),e
  o=27;R=[]
  while True:
    c,o=node(o)
    if c is None:break
    R.append(c)
  return R
