# zipalign: stored entries data aligned to 4 (and .so to 4096) via extra-field padding
import zipfile,sys,struct
src=zipfile.ZipFile(sys.argv[1]); out=open(sys.argv[2],'wb'); cd=b''; n=0
for info in src.infolist():
    data=src.read(info.filename); comp=info.compress_type
    import zlib
    if comp==zipfile.ZIP_DEFLATED:
        co=zlib.compressobj(9,zlib.DEFLATED,-15); body=co.compress(data)+co.flush()
    else: body=data
    name=info.filename.encode(); crc=zlib.crc32(data)&0xffffffff; off=out.tell()
    extra=b''
    if comp==zipfile.ZIP_STORED:
        al=4096 if info.filename.endswith('.so') else 4
        pos=off+30+len(name); pad=(-pos)%al; extra=b'\x00'*pad
    hdr=struct.pack('<IHHHHHIIIHH',0x04034b50,20,0,comp,0,0x21,crc,len(body),len(data),len(name),len(extra))
    out.write(hdr+name+extra+body)
    cd+=struct.pack('<IHHHHHHIIIHHHHHII',0x02014b50,20,20,0,comp,0,0x21,crc,len(body),len(data),len(name),0,0,0,0,0,off)+name; n+=1
co=out.tell(); out.write(cd); out.write(struct.pack('<IHHHHIIH',0x06054b50,0,0,n,n,len(cd),co,0)); out.close()
