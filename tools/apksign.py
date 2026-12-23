import struct,hashlib,sys,os,datetime
from cryptography import x509
from cryptography.x509.oid import NameOID
from cryptography.hazmat.primitives import hashes,serialization
from cryptography.hazmat.primitives.asymmetric import rsa,padding
from cryptography.hazmat.primitives.serialization import pkcs12
KEEP='/mnt/user-data/outputs/tunebox-keep/tunebox-signing.p12'; PW=b'tunebox'
def key():
    if not os.path.exists(KEEP):
        k=rsa.generate_private_key(public_exponent=65537,key_size=2048)
        n=x509.Name([x509.NameAttribute(NameOID.COMMON_NAME,'Tunebox')])
        now=datetime.datetime(2026,1,1)
        c=x509.CertificateBuilder().subject_name(n).issuer_name(n).public_key(k.public_key()).serial_number(x509.random_serial_number()).not_valid_before(now).not_valid_after(now+datetime.timedelta(days=365*40)).sign(k,hashes.SHA256())
        open(KEEP,'wb').write(pkcs12.serialize_key_and_certificates(b'tunebox',k,c,None,serialization.BestAvailableEncryption(PW)))
    k,c,_=pkcs12.load_key_and_certificates(open(KEEP,'rb').read(),PW); return k,c
lp=lambda b: struct.pack('<I',len(b))+b
def digest(sections):
    ch=[]
    for s in sections:
        for i in range(0,len(s),1<<20):
            p=s[i:i+(1<<20)]; ch.append(hashlib.sha256(b'\xa5'+struct.pack('<I',len(p))+p).digest())
    return hashlib.sha256(b'\x5a'+struct.pack('<I',len(ch))+b''.join(ch)).digest()
def sign(inp,out):
    d=open(inp,'rb').read(); e=d.rfind(b'PK\x05\x06'); eocd=d[e:]
    cdsz,cdoff=struct.unpack('<II',eocd[12:20]); pre=d[:cdoff]; cd=d[cdoff:cdoff+cdsz]
    k,c=key(); dg=digest([pre,cd,eocd])
    sd=lp(lp(struct.pack('<I',0x0103)+lp(dg)))+lp(lp(c.public_bytes(serialization.Encoding.DER)))+lp(b'')
    sig=k.sign(sd,padding.PKCS1v15(),hashes.SHA256())
    signer=lp(sd)+lp(lp(struct.pack('<I',0x0103)+lp(sig)))+lp(k.public_key().public_bytes(serialization.Encoding.DER,serialization.PublicFormat.SubjectPublicKeyInfo))
    val=lp(lp(signer)); pair=struct.pack('<Q',len(val)+4)+struct.pack('<I',0x7109871a)+val
    size=len(pair)+8+16; blk=struct.pack('<Q',size)+pair+struct.pack('<Q',size)+b'APK Sig Block 42'
    eocd2=eocd[:16]+struct.pack('<I',cdoff+len(blk))+eocd[20:]
    open(out,'wb').write(pre+blk+cd+eocd2)
if __name__=='__main__': sign(sys.argv[1],sys.argv[2])
