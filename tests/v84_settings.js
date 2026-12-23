// Regressions: every Settings toggle/select/slider/text survives a restart; the Crossfade slider isn't undone by
// Automatic crossfade; malformed saved library/playlists/likes don't break start-up; Move to Music folder copies,
// verifies, then removes only the app-folder copy, skips failures, and resumes after an interruption.
const { boot, wait, check } = require('./v84_harness');
(async () => {
  const files = new Map();
  const A = boot({ files });
  await wait(4000);
  const o = JSON.parse(A.ev(`(()=>{const out={};const its=ITEMS().filter(e=>e.id&&["toggle","select","slider","text"].includes(e.type));
    const seen=new Set();
    for(const e of its){const k=e.key||e.id;if(seen.has(k)||(e.get&&/alertsOn/.test(e.id)))continue;seen.add(k);try{const cur=valOf(e);let v;
      if(e.type==="toggle")v=!cur;else if(e.type==="select"){const o=(typeof e.options==="function"?e.options():e.options).map(x=>Array.isArray(x)?x[0]:x);v=o.find(x=>String(x)!==String(cur));if(v===undefined)continue;}
      else if(e.type==="slider")v=(+cur===+e.min)?+e.max:+e.min;else v="https://x.example";
      setVal(e,v);out[e.id]={want:JSON.stringify(valOf(e)),cur:JSON.stringify(cur)};}catch(x){out[e.id]={err:x.message}}}
    store.flush&&store.flush();return JSON.stringify(out)})()`));
  A.close();
  const B = boot({ files });
  await wait(4000);
  const now = JSON.parse(B.ev(`JSON.stringify(Object.fromEntries(ITEMS().filter(e=>e.id).map(e=>{try{return [e.id,JSON.stringify(valOf(e))]}catch(x){return [e.id,"ERR"]}})))`));
  const bad = Object.keys(o).filter((k) => o[k].err || (o[k].want !== o[k].cur && now[k] !== o[k].want));
  check(Object.keys(o).length > 100 && bad.length === 0, Object.keys(o).length + ' settings persist across restart', bad.map((k) => [k, o[k], now[k]]));
  B.ev('prefs.xfAuto55=true;setVal(itemById("crossfade"),3)');
  check(+B.ev('prefs.xfBase55') === 3 && +B.ev('valOf(itemById("crossfade"))') === 3, 'Crossfade slider sets the automatic-crossfade base');
  B.close();
  // malformed storage
  const C = boot({ files: new Map([['/data/app/Music/e.m4a', 'z'.repeat(3000)]]), ls: { library: [null, 5, { id: 'eeeeeeeeeee', title: 42, artist: { x: 1 }, file: '/data/app/Music/e.m4a' }, { title: 'no id' }], playlists: [{ id: 'q' }, null, { name: 'n', ids: [null, 'eeeeeeeeeee'] }], liked: { bad: 1 } } });
  await wait(4000);
  C.ev('renderPlaylists();renderLibrary();show("library")');
  await wait(500);
  check(C.ev('library.length') === 1 && C.ev('typeof library[0].title') === 'string' && C.ev('playlists.every(p=>Array.isArray(p.ids)&&p.id)'), 'malformed library/playlists cleaned up');
  check(C.errs.length === 0, 'no errors with malformed storage', C.errs);
  C.close();
  // move to Music folder
  const MD = '/data/app/Music', PUB = '/storage/emulated/0/Music/Tunebox';
  const lib = [1, 2, 3].map((i) => ({ id: ('m' + i).padEnd(11, 'q'), title: 'T' + i, artist: 'A', file: MD + '/' + ('m' + i).padEnd(11, 'q') + '.m4a' }));
  const f2 = new Map(lib.map((s) => [s.file, 'y'.repeat(4000)]));
  const D = boot({ files: f2, ls: { library: lib }, native: { copyRange(a, off, b) { if (/m2/.test(a)) return -1; f2.set(b, f2.get(a)); return f2.get(a).length; } } });
  await wait(4000);
  // pretend an earlier run already copied song 3 but was interrupted before switching the library
  f2.set(PUB + '/A - T3 [m3qqqqqqqqq].m4a', 'y'.repeat(4000));
  D.ev('moveToPublic()'); await wait(400);
  D.ev('document.querySelector("#dlg .btn:not(.ghost)")?.click()'); await wait(1500);
  const st = JSON.parse(D.ev('JSON.stringify(library.map(s=>s.file))'));
  check(st.filter((f) => f.startsWith(PUB)).length === 2 && st.some((f) => f === MD + '/m2qqqqqqqqq.m4a'), 'moved verified copies, failed one stays', st);
  check(f2.has(MD + '/m2qqqqqqqqq.m4a') && !f2.has(MD + '/m1qqqqqqqqq.m4a') && !f2.has(MD + '/m3qqqqqqqqq.m4a') && f2.has(PUB + '/A - T3 [m3qqqqqqqqq].m4a') && ![...f2.keys()].some((k) => /\(2\)/.test(k)), 'app copy removed only after a verified copy; interrupted copy reused');
  check(D.errs.length === 0, 'no errors moving', D.errs);
  process.exit(process.exitCode || 0);
})();
