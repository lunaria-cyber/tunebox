import struct,sys,os,hashlib
def read(path):
    d=open(path,'rb').read()
    assert d[-8:]==b'TBXPACK1'
    off=struct.unpack('<Q',d[-16:-8])[0]
    p=off; assert d[p:p+4]==b'TBXP'; h=d[p+4:p+20]; p+=20
    n=struct.unpack('<I',d[p:p+4])[0]; p+=4
    ents=[]
    for i in range(n):
        l=struct.unpack('<H',d[p:p+2])[0]; p+=2; name=d[p:p+l].decode(); p+=l
        s=struct.unpack('<I',d[p:p+4])[0]; p+=4; ents.append((name,d[p:p+s])); p+=s
    assert p==len(d)-16, (p,len(d))
    return d[:off],h,ents
def write(path,exe,ents):
    h=hashlib.sha1(b''.join(n.encode()+b for n,b in ents)).hexdigest()[:16].encode()
    out=bytearray(exe); off=len(out)
    out+=b'TBXP'+h+struct.pack('<I',len(ents))
    for n,b in ents:
        nb=n.encode(); out+=struct.pack('<H',len(nb))+nb+struct.pack('<I',len(b))+b
    out+=struct.pack('<Q',off)+b'TBXPACK1'
    open(path,'wb').write(out)
if __name__=='__main__':
    exe,h,ents=read(sys.argv[1]); print(len(exe),h)
    for n,b in ents: print(n,len(b))
    if len(sys.argv)>2:
        for n,b in ents:
            fp=os.path.join(sys.argv[2],n); os.makedirs(os.path.dirname(fp),exist_ok=True); open(fp,'wb').write(b)
