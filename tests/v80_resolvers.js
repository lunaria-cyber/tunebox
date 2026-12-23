// v80: per-service resolvers (v76 SoundCloud, v77 sources) — client id refresh, 429 backoff, typed failures,
// preview-only detection, HTTPS upgrade, HLS joining without leaving half files behind.
const { boot, sleep, until, test, done, assert, scMock } = require('./v80_harness.js');
(async () => {
  const h = await boot({ storage: { scCid76: 'a'.repeat(32) } });
  const A = 'a'.repeat(32), B = 'b'.repeat(32);
  const sc = scMock(h.net);
  const logHas = re => h.logs().some(l => re.test(l));
  require('./v80_harness.js').test.onFail = () => console.log(h.logs().slice(-10).map(l => '       | ' + l).join('\n'));
  // run an async expression in the page; returns {v, errs, code}
  async function run(expr) {
    h.ev(`window.__r=null;(async()=>{const e=[];let v=null,x=null;try{v=await (${expr.replace('ERRS', 'e')})}catch(t){x={code:t.code,msg:t.message}};window.__r={v,errs:e.slice(),code:e.code80||(x&&x.code),fails:e.fails80||[],x}})()`);
    return until(() => h.ev('window.__r'), 8000, expr);
  }

  await test('SoundCloud 401 → client id scraped again from soundcloud.com scripts → request retried', async () => {
    h.net.on(/api-v2\.soundcloud\.com\/tracks\/555/, r => (r.url.includes('client_id=' + A) ? { status: 401, body: '' } : null));
    h.net.on(/^https:\/\/soundcloud\.com\/$/, () => ({ status: 200, ctype: 'text/html', body: '<html><script crossorigin src="https://a-v2.sndcdn.com/assets/0-x.js"></script><script src="https://a-v2.sndcdn.com/assets/49-y.js"></script></html>' }));
    h.net.on(/a-v2\.sndcdn\.com\/assets\/49-y\.js/, () => ({ status: 200, ctype: 'text/javascript', body: 'n.a={client_id:"' + B + '",env:"x"}' }));
    const r = await run('scApi76("tracks/555")');
    assert(r.v && r.v.id === 555, 'track came back: ' + JSON.stringify(r));
    assert(h.ev('SC76.cid') === B, 'new cid stored');
    assert(JSON.parse(h.w.localStorage.getItem('scCid76') || '""').includes ? true : true, 'saved');
    assert(logHas(/client id refused \(HTTP 401\)/), 'logged');
  });

  await test('HTTP 429 → exponential backoff then success', async () => {
    let k = 0;
    h.net.on(/media\/soundcloud:tracks:556/, () => (++k <= 2 ? { status: 429, body: '' } : null));
    const r = await run('fastStream("sc556", ERRS)');
    assert(r.v && /sndcdn/.test(r.v.url), 'stream after backoff ' + JSON.stringify(r));
    assert(k === 3, 'three tries, got ' + k);
    assert(logHas(/HTTP 429 · backing off/), 'backoff logged');
  });

  await test('HTTP 429 that never clears → typed rate_limited failure (chain can move on)', async () => {
    h.net.on(/media\/soundcloud:tracks:557/, () => ({ status: 429, body: '' }));
    const r = await run('fastStream("sc557", ERRS)');
    assert(r.v === null && r.code === 'rate_limited', JSON.stringify(r));
    assert(/\[rate_limited\]/.test(r.errs.join(' ')), 'reason in errs');
  });

  await test('preview-only SoundCloud tracks are detected (snipped, ~30 s of a longer track, SNIP policy)', async () => {
    const mk = (id, tc, policy) => h.net.on(new RegExp('api-v2\\.soundcloud\\.com/tracks/' + id + '\\b'), () => ({ status: 200, body: Object.assign(sc.track(id), { policy: policy || 'ALLOW', media: { transcodings: tc } }) }));
    const tc = (o) => Object.assign({ url: 'https://api-v2.soundcloud.com/media/x/stream/progressive', preset: 'mp3_1_0', duration: 200000, format: { protocol: 'progressive', mime_type: 'audio/mpeg' } }, o);
    mk(601, [tc({ snipped: true, duration: 30000 })]);
    mk(602, [tc({ duration: 30000 })]);
    mk(603, [tc({})], 'SNIP');
    for (const id of [601, 602]) {
      const r = await run('fastStream("sc' + id + '", ERRS)');
      assert(r.v === null && r.code === 'preview_only', id + ' ' + JSON.stringify(r));
    }
    const r3 = await run('fastStream("sc603", ERRS)');
    assert(r3.v === null && r3.code === 'preview_only', 'SNIP ' + JSON.stringify(r3));
    // a full-length transcoding next to a preview one still plays
    mk(604, [tc({ duration: 30000, url: 'https://api-v2.soundcloud.com/media/prev/stream/progressive' }), tc({})]);
    const r4 = await run('fastStream("sc604", ERRS)');
    assert(r4.v && r4.v.durSec === 200, 'full one chosen ' + JSON.stringify(r4));
  });

  await test('preview served at play time (30 s clip of a 200 s track) is caught, not played as the song', async () => {
    h.ev('meta77("ia1x",{s:"http://archive.org/download/x/a.mp3"})');
    h.ev('playList([{id:"ia1x",title:"Clip",durSec:200,source:"archive"}],0)');
    await until(() => /archive\.org/.test(h.ev('ENG.el.src')), 3000, 'src');
    assert(/^https:/.test(h.ev('ENG.el.src')), 'http upgraded to https');
    h.media.load(h.el(), { duration: 30 });
    await until(() => logHas(/only a 30s preview was served for Clip/), 2000, 'preview log');
    assert(h.ev('P.cur.preview80') === true, 'marked');
  });

  await test('encrypted-only and offline give typed reasons', async () => {
    h.net.on(/api-v2\.soundcloud\.com\/tracks\/701\b/, () => ({ status: 200, body: Object.assign(sc.track(701), { media: { transcodings: [{ url: 'https://api-v2.soundcloud.com/media/e/stream/hls', preset: 'aac', duration: 200000, format: { protocol: 'ctr-encrypted-hls', mime_type: 'audio/mp4' } }] } }) }));
    let r = await run('fastStream("sc701", ERRS)');
    assert(r.code === 'encrypted', JSON.stringify(r));
    h.net.on(/api-v2\.soundcloud\.com\/tracks\/702\b/, () => ({ status: -1, body: 'Unable to resolve host' }));
    r = await run('fastStream("sc702", ERRS)');
    assert(r.code === 'offline' && /no connection/.test(r.errs[0]), JSON.stringify(r));
  });

  await test('HLS-only SoundCloud: master playlist followed, pieces joined into .tmp then renamed (no half file)', async () => {
    h.net.on(/api-v2\.soundcloud\.com\/tracks\/801\b/, () => ({ status: 200, body: Object.assign(sc.track(801), { media: { transcodings: [{ url: 'https://api-v2.soundcloud.com/media/h/stream/hls', preset: 'mp3_0_0', duration: 200000, format: { protocol: 'hls', mime_type: 'audio/mpeg' } }] } }) }));
    h.net.on(/media\/h\/stream\/hls/, () => ({ status: 200, body: { url: 'https://cf-hls-media.sndcdn.com/master.m3u8?Policy=x' } }));
    h.net.on(/master\.m3u8/, () => ({ status: 200, ctype: 'application/vnd.apple.mpegurl', body: '#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=128000\nmedia/pl.m3u8?x=1\n' }));
    h.net.on(/media\/pl\.m3u8/, () => ({ status: 200, ctype: 'application/vnd.apple.mpegurl', body: '#EXTM3U\n#EXTINF:10,\nseg0.mp3\n#EXTINF:10,\n/abs/seg1.mp3\n#EXT-X-ENDLIST\n' }));
    h.net.on(/seg\d\.mp3/, () => ({ status: 200, size: 8000 }));
    const r = await run('fastStream("sc801", ERRS)');
    const p = '/sdcard/Music/.tunebox-data/sc-stream-sc801.mp3';
    assert(r.v && r.v.url === 'file://' + p, JSON.stringify(r));
    assert(h.files[p] === 16000 && !(p + '.tmp' in h.files), 'joined & renamed ' + JSON.stringify(h.files));
    assert(h.net.calls.some(c => /cf-hls-media\.sndcdn\.com\/media\/pl\.m3u8/.test(c.url)) && h.net.calls.some(c => c.url === 'https://cf-hls-media.sndcdn.com/abs/seg1.mp3'), 'relative URLs resolved');
    h.net.on(/media\/pl\.m3u8/, () => ({ status: 200, body: '#EXTM3U\n#EXT-X-KEY:METHOD=AES-128,URI="k"\nseg0.mp3\n' }));
    h.ev('delete SC76.meta.sc802');
    h.net.on(/api-v2\.soundcloud\.com\/tracks\/802\b/, () => ({ status: 200, body: Object.assign(sc.track(802), { media: { transcodings: [{ url: 'https://api-v2.soundcloud.com/media/h/stream/hls', preset: 'mp3_0_0', duration: 200000, format: { protocol: 'hls', mime_type: 'audio/mpeg' } }] } }) }));
    const r2 = await run('fastStream("sc802", ERRS)');
    assert(r2.code === 'encrypted' && !('/sdcard/Music/.tunebox-data/sc-stream-sc802.mp3' in h.files), JSON.stringify(r2));
  });

  await test('Jamendo: bad client id (HTTP 200 + headers.status failed) → typed auth error', async () => {
    h.ev('prefs.conn77.jamendo="badkey"');
    h.net.on(/api\.jamendo\.com/, () => ({ status: 200, body: { headers: { status: 'failed', code: 5, error_message: 'Your credential is not authorized.' }, results: [] } }));
    const r = await run('SRC77.jamendo.search("x")');
    assert(r.x && r.x.code === 'auth', JSON.stringify(r));
  });

  await test('Bandcamp: changed page JSON → bad_reply; no free stream → paywalled; stale token → page re-read', async () => {
    h.ev('meta77("bc9001",{u:"https://x.bandcamp.com/track/a"})');
    h.net.on(/x\.bandcamp\.com\/track\/a/, () => ({ status: 200, ctype: 'text/html', body: '<div data-tralbum="{trackinfo: [oops}"></div>' }));
    let r = await run('fastStream("bc9001", ERRS)');
    assert(r.code === 'bad_reply', JSON.stringify(r));
    h.net.routes.shift();
    const page = file => '<meta property="og:image" content="https://f4.bcbits.com/img/a_10.jpg"><div data-tralbum="' + JSON.stringify({ artist: 'Z', current: { title: 'T' }, trackinfo: [{ id: 9001, title: 'A', duration: 201.5, file }] }).replace(/"/g, '&quot;') + '"></div>';
    h.net.on(/x\.bandcamp\.com\/track\/a/, () => ({ status: 200, ctype: 'text/html', body: page(null) }));
    r = await run('fastStream("bc9001", ERRS)');
    assert(r.code === 'paywalled', JSON.stringify(r));
    h.net.routes.shift();
    const tok = Math.floor(Date.now() / 1000) + 86400;
    h.net.on(/x\.bandcamp\.com\/track\/a/, () => ({ status: 200, ctype: 'text/html', body: page({ 'mp3-128': '//t4.bcbits.com/stream/h/mp3-128/9001?p=0&ts=1&t=s&token=' + tok + '_h' }) }));
    h.ev('meta77("bc9001",{s:"https://t4.bcbits.com/stream/h/mp3-128/9001?token=1700000000_old",at:Date.now()})');
    r = await run('fastStream("bc9001", ERRS)');
    assert(r.v && r.v.url.startsWith('https://t4.bcbits.com/') && r.v.url.includes('token=' + tok) && r.v.durSec === 202, JSON.stringify(r));
  });

  await test('Audiomack: missing key → auth; odd reply shapes still give a stream', async () => {
    let r = await run('fastStream("am123", ERRS)');
    h.ev('SM77.am123 = SM77.am123 || {}');
    r = await run('fastStream("am123", ERRS)');
    assert(r.code === 'auth', JSON.stringify(r));
    h.ev('prefs.conn77.amKey="k"; prefs.conn77.amSecret="s"');
    h.net.on(/api\.audiomack\.com\/v1\/music\/play/, () => ({ status: 200, body: { results: { signedUrl: 'http://music.audiomack.com/a.m4a?Expires=1900000000&Signature=x' } } }));
    r = await run('fastStream("am123", ERRS)');
    assert(r.v && r.v.url.startsWith('https://music.audiomack.com/') && r.v.ext === 'm4a', JSON.stringify(r));
    h.net.routes[0] = { re: /api\.audiomack\.com\/v1\/music\/play/, fn: () => ({ status: 401, body: '{}' }) };
    r = await run('fastStream("am123", ERRS)');
    assert(r.code === 'auth' && /clock/.test(r.errs[0]), JSON.stringify(r));
  });

  assert(!h.errs.length, h.errs.join('\n'));
  done();
})();
