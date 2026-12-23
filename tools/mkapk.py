import zipfile,struct,sys,os,subprocess,shutil
apksign_ks='/mnt/user-data/outputs/tunebox-keep/tunebox-signing.p12'
ver,vc=sys.argv[1],int(sys.argv[2])
src=zipfile.ZipFile('orig/Tunebox.apk')
m=bytearray(src.read('AndroidManifest.xml'))
o='9.39.2'.encode('utf-16le'); i=m.find(o); nv=ver.encode('utf-16le')
assert len(nv)==len(o), 'version string must be same length as 9.39.2 (6 chars) e.g. 9.40.0'
m[i:i+len(o)]=nv
pat=struct.pack('<HBBI',8,0,0x10,86); k=m.find(pat); assert k>0; m[k:k+8]=struct.pack('<HBBI',8,0,0x10,vc)
tmp='out/unsigned.apk'
with zipfile.ZipFile(tmp,'w') as z:
    for info in src.infolist():
        n=info.filename
        if n.startswith('META-INF/'): continue
        if n.startswith('assets/'): continue
        data=bytes(m) if n=='AndroidManifest.xml' else src.read(n)
        zi=zipfile.ZipInfo(n,date_time=(1980,1,1,0,0,0)); zi.compress_type=info.compress_type
        z.writestr(zi,data)
    for root,_,files in os.walk('out/assets'):
        for f in sorted(files):
            p=os.path.join(root,f); n='assets/'+os.path.relpath(p,'out/assets')
            zi=zipfile.ZipInfo(n,date_time=(1980,1,1,0,0,0)); zi.compress_type=zipfile.ZIP_STORED if f.endswith(('.png','.woff2')) else zipfile.ZIP_DEFLATED
            z.writestr(zi,open(p,'rb').read())
subprocess.check_call(['python3','-c','import sys;sys.path.insert(0,"tools");import apksign;apksign.key()'])
subprocess.call(['jarsigner','-storetype','pkcs12','-keystore',apksign_ks,'-storepass','tunebox','-sigalg','SHA256withRSA','-digestalg','SHA-256','-sigfile','TUNEBOX',tmp,'tunebox'])
subprocess.check_call(['python3','tools/zalign.py',tmp,'out/aligned.apk'])
subprocess.check_call(['python3','tools/apksign.py','out/aligned.apk','out/Tunebox.apk'])
os.remove(tmp); os.remove('out/aligned.apk')
