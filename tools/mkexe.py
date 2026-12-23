import sys,os; sys.path.insert(0,'tools'); import pack
def walk(base):
    r={}
    for root,_,fs in os.walk(base):
        for f in fs: p=os.path.join(root,f); r[os.path.relpath(p,base).replace(os.sep,'/')]=open(p,'rb').read()
    return r
for name in ['Tunebox.exe','Tunebox-32bit.exe']:
    exe,h,ents=pack.read('orig/'+name)
    a=walk('out/assets'); dk=walk('out/desk'); new=[]
    for n,b in ents:
        if n in dk: new.append((n,dk[n]))
        elif n in a: new.append((n,a[n]))
        else: raise SystemExit('missing '+n)
    for n in sorted(set(a)-{x for x,_ in ents}): new.append((n,a[n]))
    pack.write('out/'+name,exe,new)
