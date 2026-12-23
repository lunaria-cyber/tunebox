// v80: local files never fail silently — missing file → stream the same song + offer re-download;
// codec the WebView can't play → stream; nothing on disk is ever deleted or changed.
const { boot, sleep, until, test, done, assert, scMock } = require('./v80_harness.js');
(async () => {
  const M = '/sdcard/Music/';
  const lib = [
    { id: 'sc900', title: 'Gone Song', artist: 'A', file: M + 'gone.mp3', durSec: 200, source: 'soundcloud', plays: 7, added: 1600000000000 },
    { id: 'sc901', title: 'Odd Codec', artist: 'B', file: M + 'odd.wma', durSec: 200, source: 'soundcloud' },
    { id: 'ph1', title: 'Phone Only', artist: 'C', file: M + 'phone.mp3', durSec: 100 },
    { id: 'sc903', title: 'Fine', artist: 'D', file: M + 'fine.mp3', durSec: 100, source: 'soundcloud' },
    { id: 'sc904', title: 'Fine 2', artist: 'D', file: M + 'fine2.mp3', durSec: 100, source: 'soundcloud' },
    { id: 'sc905', title: 'Bad Decode', artist: 'E', file: M + 'bad.mp3', durSec: 200, source: 'soundcloud' },
  ];
  const files = {}; lib.forEach(s => (files[s.file] = 4e6));
  const h = await boot({ storage: { scCid76: 'a'.repeat(32), library: lib }, files });
  scMock(h.net);
  require('./v80_harness.js').test.onFail = () => console.log(h.logs().slice(-10).map(l => '       | ' + l).join('\n'));
  const untouched = () => !(h.net.deleted || []).some(p => /\.(mp3|wma)$/.test(p) && !/tunebox-data/.test(p));

  await test('file deleted outside Tunebox → same song streams, record set aside, re-download offered', async () => {
    delete h.files[M + 'gone.mp3'];
    h.ev('playList([inLib("sc900"), inLib("sc903")], 0)');
    await until(() => /sndcdn/.test(h.ev('ENG.el.src')), 4000, 'streams instead');
    assert(h.ev('P.cur.id') === 'sc900' && !h.ev('P.cur.file'), 'playing the same song as a stream');
    assert(!h.ev('inLib("sc900")') && h.ev('load("libMissing",[]).some(e=>e.id==="sc900")'), 'set aside to libMissing');
    await until(() => h.ev('$("#dlg").classList.contains("show")'), 3000, 'offer dialog');
    assert(/missing/.test(h.ev('$("#dlg").textContent')), 'dialog text');
    h.ev('$("#dlg [data-a=ok]").click()');
    await until(() => h.ev('jobs.some(j=>j.item.id==="sc900")'), 2000, 'download queued');
    assert(untouched(), 'no user file touched');
  });

  await test('re-downloaded song keeps its play count and date added', async () => {
    const o = h.ev('(async()=>{const o={id:"sc900",title:"Gone Song",file:"' + M + 'sc900.mp3",plays:0,added:Date.now()};await postProcess(o);window.__o=o})()');
    await until(() => h.ev('window.__o'), 3000, 'postProcess');
    assert(h.ev('__o.plays') === 7 && h.ev('__o.added') === 1600000000000, 'history kept');
    assert(!h.ev('load("libMissing",[]).some(e=>e.id==="sc900")'), 'removed from missing list');
  });

  await test('format the phone cannot convert (.wma, no converter) → streams the same song instead of skipping', async () => {
    h.ev('playList([inLib("sc901"), inLib("sc903")], 0)');
    await until(() => h.ev('P.cur && P.cur.id') === 'sc901' && /sndcdn/.test(h.ev('ENG.el.src')), 4000, 'stream');
    assert(h.ev('!!inLib("sc901")'), 'still in library (file is fine, just not playable here)');
    assert(untouched(), 'no user file touched');
  });

  await test('decode error mid-file → plays the stream from the same position; next time straight to stream', async () => {
    h.ev('playList([inLib("sc905"), inLib("sc903")], 0)');
    await until(() => /bad\.mp3/.test(h.ev('ENG.el.src')), 3000, 'file src');
    const el = h.el();
    h.media.load(el, { duration: 200 });
    h.media.tick(el, 12);
    h.media.error(el, 4);
    await until(() => /sndcdn/.test(h.ev('ENG.el.src')), 4000, 'stream fallback');
    assert(h.ev('P.cur.id') === 'sc905', 'same song');
    const el2 = h.el();
    h.media.load(el2, { duration: 200 });
    await sleep(30);
    assert(Math.abs(el2.currentTime - 12) < 0.6, 'resumed at 12: ' + el2.currentTime);
    h.ev('playList([inLib("sc903"), inLib("sc905")], 1)');
    await until(() => h.ev('P.cur && P.cur.id') === 'sc905' && /sndcdn/.test(h.ev('ENG.el.src')), 4000, 'direct stream');
    assert(h.files[M + 'bad.mp3'] === 4e6 && untouched(), 'no user file touched');
  });

  await test('missing file that cannot be streamed → clear message and next song (never silent)', async () => {
    delete h.files[M + 'phone.mp3'];
    h.ev('playList([inLib("ph1"), inLib("sc903")], 0)');
    await until(() => h.logs().some(l => /local: can't play Phone Only \(missing\)/.test(l)), 3000, 'logged');
    assert(/missing/.test(h.ev('$("#toast").textContent')) || h.logs().some(l => /missing/.test(l)), 'told the user');
    await until(() => h.ev('P.cur && P.cur.id') === 'sc903', 3000, 'moved on');
    assert(untouched(), 'no user file touched');
  });

  await test('storage unavailable (most files gone at once) → nothing is set aside', async () => {
    ['fine.mp3', 'fine2.mp3', 'odd.wma', 'bad.mp3'].forEach(f => delete h.files[M + f]);
    h.ev('playList([inLib("sc903")], 0)');
    await until(() => /sndcdn/.test(h.ev('ENG.el.src')) && h.ev('P.cur.id') === 'sc903', 4000, 'streams');
    assert(h.ev('!!inLib("sc903")'), 'kept in library');
    assert(h.logs().some(l => /storage looks unavailable/.test(l)), 'logged');
  });

  assert(!h.errs.length, h.errs.join('\n'));
  done();
})();
