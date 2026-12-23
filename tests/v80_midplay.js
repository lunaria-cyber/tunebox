// v80: mid-playback recovery — stall, HTTP 403 at t>0, offline→online, cut-off stream, seek past buffer,
// pause state kept, retry cap → next song, stale preloads/caches refreshed.
const { boot, sleep, until, test, done, assert, scMock } = require('./v80_harness.js');
(async () => {
  const h = await boot({ storage: { scCid76: 'a'.repeat(32) } });
  const sc = scMock(h.net);
  const srcN = () => +(/[?&]n=(\d+)/.exec(h.ev('ENG.el.src')) || [])[1];
  async function start(ids, pos) {
    const before = srcN() || 0;
    h.ev('playList(' + JSON.stringify(ids.map(id => ({ id, title: 'Song ' + id, artist: 'A', durSec: 200, source: 'soundcloud' }))) + ',0)');
    await until(() => srcN() > before && h.ev('P.cur.id') === ids[0], 4000, 'song src');
    const el = h.el();
    h.media.load(el, { duration: 200 });
    await sleep(30);
    for (let t = 1; t <= pos; t += 10) h.media.tick(el, t);
    h.media.tick(el, pos);
    assert(h.ev('R80.started'), 'started');
    return el;
  }
  async function reloaded(prevN, pos) {
    await until(() => srcN() > prevN, 5000, 'fresh src');
    const el = h.el();
    assert(Math.abs(el.currentTime - pos) < 0.6, 'resume position ' + el.currentTime + ' vs ' + pos);
    h.media.load(el, { duration: 200 });
    await sleep(40);
    return el;
  }
  require('./v80_harness.js').test.onFail = () => console.log((h.media.st(h.el()).srcs||[]).map(s => '       src ' + s.slice(0, 60)).join('\n') + '\n' + h.logs().slice(-14).map(l => '       | ' + l).join('\n'));
  const logHas = re => h.logs().some(l => re.test(l));

  await test('stall > stallMs while online → re-resolve → resume at same position, still playing', async () => {
    const el = await start(['sc101'], 47);
    const n0 = srcN(), idx = h.ev('P.idx');
    h.media.fire(el, 'waiting');
    const el2 = await reloaded(n0, 47);
    assert(!el2.paused, 'playing again');
    assert(Math.abs(el2.currentTime - 47) < 0.6, 'at 47 after load');
    assert(h.ev('P.idx') === idx && h.ev('P.cur.id') === 'sc101', 'same queue position');
    assert(logHas(/resume80: stalled/), 'logged');
  });

  await test('HTTP 403 (error event) mid-song → fresh signed URL at the same position', async () => {
    const el = await start(['sc102'], 83);
    const n0 = srcN();
    h.media.error(el, 2);
    const el2 = await reloaded(n0, 83);
    assert(!el2.paused, 'playing');
    assert(!h.logs().some(l => /Stream blocked — downloading/.test(l)), 'no download fallback');
  });

  await test('paused song whose URL fails keeps paused state after recovery', async () => {
    const el = await start(['sc103'], 60);
    h.ev('audio.pause()');
    await sleep(20);
    const n0 = srcN();
    h.media.error(el, 2);
    const el2 = await reloaded(n0, 60);
    assert(el2.paused, 'still paused');
  });

  await test('offline → waits (no retries burned) → online → resumes at same position', async () => {
    const el = await start(['sc104'], 30);
    const n0 = srcN();
    h.net.setOnline(false);
    h.media.fire(el, 'waiting');
    await until(() => logHas(/waiting for the network at 30/), 3000, 'wait-net log');
    await sleep(500);
    assert(srcN() === n0, 'no re-resolve while offline');
    h.net.setOnline(true);
    const el2 = await reloaded(n0, 30);
    assert(!el2.paused, 'playing');
  });

  await test('network error that looks online (fetch fails) → waits for network, then resumes', async () => {
    const el = await start(['sc105'], 40);
    const n0 = srcN();
    let down = true;
    h.net.on(/api-v2\.soundcloud\.com\/media\//, r => (down ? { status: -1, body: 'Unable to resolve host' } : null));
    h.media.error(el, 2);
    await until(() => logHas(/waiting for the network at 40/), 4000, 'wait-net');
    down = false;
    h.net.routes.shift();
    await reloaded(n0, 40);
  });

  await test('stream that ends early (cut off) is resumed, not skipped', async () => {
    const el = await start(['sc106', 'sc107'], 90);
    const n0 = srcN();
    h.media.fire(el, 'ended');
    await reloaded(n0, 90);
    assert(h.ev('P.cur.id') === 'sc106', 'did not skip');
  });

  await test('seek past buffer on a stream that rejects Range → retry, other path, then back to where you were', async () => {
    const el = await start(['sc108'], 20);
    let n0 = srcN();
    el.currentTime = 150; // user seek; mock fires "seeking"; nothing plays
    await reloaded(n0, 150); // try 1 at the target
    n0 = srcN();
    await reloaded(n0, 150); // try 2 via the other stream path
    n0 = srcN();
    await reloaded(n0, 20); // try 3: give up on the seek, continue from 20
    assert(logHas(/can't jump to 150/), 'logged');
    assert(logHas(/switched stream path/), 'tried other path');
  });

  await test('retries are capped and the song hands off cleanly to the next one', async () => {
    h.ev('R80.cfg.maxConsec=2');
    const el = await start(['sc109', 'sc110'], 50);
    h.net.on(/media\/soundcloud:tracks:109/, () => ({ status: 500, body: '' }));
    h.media.error(el, 2);
    await until(() => h.ev('P.cur && P.cur.id') === 'sc110', 9000, 'next song');
    assert(logHas(/giving up on Song sc109/), 'logged give-up');
    h.net.routes.shift();
    h.ev('R80.cfg.maxConsec=3');
  });

  await test('expired signed URL detected while paused → refreshed on play', async () => {
    const el = await start(['sc111'], 70);
    h.ev('audio.pause()');
    h.ev('P.cur._s.url = P.cur._s.url.replace(/Policy=[^&]+/, "Policy=' + sc.policyFor(-10) + '")');
    const n0 = srcN();
    h.ev('audio.play()');
    const el2 = await reloaded(n0, 70);
    assert(!el2.paused, 'playing');
  });

  await test('cached/prefetched next-song stream older than its expiry window is dropped', async () => {
    const now = Math.floor(Date.now() / 1000);
    h.ev(`SCACHE.set("AAAAAAAAAAA",{s:{url:"https://r1.googlevideo.com/videoplayback?expire=${now + 60}&x=1"},exp:${(now + 60) * 1000}})`);
    h.ev(`SCACHE.set("BBBBBBBBBBB",{s:{url:"https://r1.googlevideo.com/videoplayback?expire=${now + 7200}&x=1"},exp:${(now + 7200) * 1000}})`);
    // legacy urlExpiry() would keep a URL without expire= for 2 h: v80 stamps when it was fetched
    h.ev(`(()=>{const s={url:"https://inv.example/latest_version?id=CCCCCCCCCCC"};SCACHE.set("CCCCCCCCCCC",{s,exp:Date.now()+72e5});STAMP80.set(s,Date.now()-40*60e3)})()`);
    assert(h.ev('cachedStream("AAAAAAAAAAA")') === null && !h.ev('SCACHE.has("AAAAAAAAAAA")'), 'stale googlevideo dropped');
    assert(h.ev('!!cachedStream("BBBBBBBBBBB")'), 'fresh kept');
    assert(h.ev('cachedStream("CCCCCCCCCCC")') === null, 'old no-expiry URL dropped');
    assert(h.ev('expiry80("https://t4.bcbits.com/stream/x/mp3-128/1?p=0&ts=1&t=y&token=1700000000_abc")') === 1700000000000, 'bandcamp token');
    assert(h.ev('expiry80("http://127.0.0.1:5000/yt?t=k&u=" + encodeURIComponent("https://r1.googlevideo.com/v?expire=1800000000"))') === 1800000000000, 'relay url');
  });

  await test('preloaded deck with an expired URL is not reused; a fresh one is', async () => {
    const now = Math.floor(Date.now() / 1000);
    const song = { id: 'sc120', title: 'P', durSec: 200, source: 'soundcloud' };
    const fresh = `https://cf-media.sndcdn.com/p.mp3?Expires=${now + 3600}`, stale = `https://cf-media.sndcdn.com/q.mp3?Expires=${now + 10}`;
    h.ev('P.cur=null; ENG.setSrc("https://cf-media.sndcdn.com/cur.mp3?Expires=' + (now + 3600) + '", ' + JSON.stringify(song) + ')');
    let e0 = h.el();
    h.ev(`ENG.preloadStream(${JSON.stringify(fresh)}); ENG.setSrc(${JSON.stringify(fresh)}, ${JSON.stringify(song)})`);
    assert(h.el() !== e0, 'fresh preload used (deck swap)');
    e0 = h.el();
    h.ev(`ENG.preloadStream(${JSON.stringify(stale)}); ENG.setSrc(${JSON.stringify(stale)}, ${JSON.stringify(song)})`);
    assert(h.el() === e0, 'stale preload not reused');
  });

  assert(!h.errs.length, h.errs.join('\n'));
  done();
})();
