// Shared jsdom harness for the v80 tests: boots src/ (unminified, in ORDER) with a mock window.Native
// (HTTP via Native.start/poll, files via fileSize) and a scriptable HTMLMediaElement.
// Running this file directly does nothing (exit 0).
const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..');
const { JSDOM, VirtualConsole } = require(ROOT + '/tools/node_modules/jsdom');

function bundle() {
  const order = fs.readFileSync(ROOT + '/src/ORDER', 'utf8').trim().split('\n');
  return '"use strict";\n' + order.map(f => '// ---- ' + f + '\n' + fs.readFileSync(ROOT + '/src/js/' + f, 'utf8')).join('\n;\n');
}

async function boot(opts) {
  opts = opts || {};
  const errs = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errs.push('jsdomError: ' + ((e.detail && e.detail.stack) || e.message).split('\n').slice(0, 4).join(' | ')));
  const net = { routes: [], calls: [], fallback: () => ({ status: 404, body: '' }) };
  net.on = (re, fn) => net.routes.unshift({ re, fn });
  const files = Object.assign({}, opts.files || {});
  const nat = {};
  const NUM = { fileSize: 1, sdk: 1, freeSpace: 1, copyRange: 1 };
  const BOOL = { deleteFile: 1, storageOk: 1, mkdirs: 1, renameFile: 1, writeText: 1, writeB64: 1, audioPerm: 1, isMetered: 0 };
  const names = 'poll start progress cancel musicDir publicDir fileSize deleteFile renameFile mkdirs readText writeText readB64 writeB64 copyRange freeSpace storageOk audioPerm locPerm isMetered canWriteSettings sdk queryAudio pickFiles pickAny openIntent shareText shareFile notify keepScreen setAlarm cancelAlarm takeAlarm listen trim setRingtone exit media mediaStop scan requestPerm requestLoc requestFix requestStorage requestAudioPerm icyStart takeShared lastLocation discord discordStatus authListen smtc audioDevices setAudioDevice backupServer localIps miniWindow convertMedia probeMedia sysInfo selfUpdate streamRelay mediaLike mediaQueue mediaModes mediaLikeStyle mediaError audioState carMode audioOutput ttsInit ttsStop ttsSpeak ttsVoices vibrate micPerm requestMic batteryOk askBattery autoPending installApk setRingtone readB'.split(' ');
  names.forEach(n => { nat[n] = () => (NUM[n] ? -1 : BOOL[n] ? !!BOOL[n] : ''); });
  const pending = new Map();
  let seq = 0;
  Object.assign(nat, {
    musicDir: () => '/sdcard/Music', publicDir: () => '/sdcard/Download', sdk: () => 33,
    fileSize: p => (p in files ? files[p] : -1),
    deleteFile: p => { net.deleted = (net.deleted || []).concat(p); delete files[p]; return true; },
    renameFile: (a, b) => { if (!(a in files)) return false; files[b] = files[a]; delete files[a]; return true; },
    copyRange: (src, off, dst, app) => { const n = files[src] > 0 ? files[src] : -1; if (n < 0) return -1; files[dst] = (app && files[dst] > 0 ? files[dst] : 0) + n; return n; },
    streamRelay: () => '',
    convertMedia: undefined,
    start: (id, method, url, headers, body, file) => {
      net.calls.push({ method, url, headers, body, file });
      // first matching route that answers (a route returning null falls through to older routes)
      let res = null;
      for (const r of net.routes) if (r.re.test(url) && (res = r.fn({ method, url, headers, body, file }))) break;
      Promise.resolve(res || net.fallback({ method, url }))
        .then(res => {
          res = res || { status: 404, body: '' };
          if (file && (res.status === 200 || res.status === 206)) { files[file] = (res.size || 20000); pending.set(id, res.status + '\naudio/mpeg||' + url + '\n' + (res.size || 20000)); }
          else pending.set(id, res.status === -1 ? '-1\n' + (res.body || 'no connection') : res.status + '\n' + (res.ctype || 'application/json') + '||' + url + '\n' + (typeof res.body === 'string' ? res.body : JSON.stringify(res.body)));
        });
    },
    poll: id => { if (!pending.has(id)) return null; const v = pending.get(id); pending.delete(id); return v; },
    progress: () => '',
  });
  delete nat.convertMedia;
  const S = new WeakMap();
  const media = {
    st(el) { let s = S.get(el); if (!s) S.set(el, (s = { t: 0, start: 0, paused: true, dur: NaN, rs: 0, err: null, plays: 0 })); return s; },
    el: null,
    load(el, o) { const s = media.st(el); s.rs = 4; s.dur = (o && o.duration) || 200; if (s.start) { s.t = s.start; s.start = 0; } fire(el, 'loadedmetadata'); fire(el, 'canplay'); if (!s.paused) fire(el, 'playing'); },
    tick(el, to) { const s = media.st(el); s.t = to; fire(el, 'timeupdate'); },
    error(el, code) { media.st(el).err = { code: code || 2 }; fire(el, 'error'); },
    fire: (el, n) => fire(el, n),
  };
  let W;
  function fire(el, n) { el.dispatchEvent(new W.Event(n)); }
  const html = fs.readFileSync(ROOT + '/src/index.html', 'utf8').replace(/<script src="app\.bundle\.js"><\/script>/, () => '<script>' + bundle().replace(/<\/script>/g, '<\\/script>') + '</script>');
  const dom = new JSDOM(html, {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://appassets.androidplatform.net/assets/index.html', virtualConsole: vc,
    beforeParse(w) {
      W = w;
      if (opts.storage) for (const k in opts.storage) w.localStorage.setItem(k, JSON.stringify(opts.storage[k]));
      w.Native = nat;
      w.fetch = async () => ({ ok: false, status: 503, json: async () => ({}), text: async () => '', headers: new Map() });
      w.matchMedia = w.matchMedia || (q => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }));
      const P = w.HTMLMediaElement.prototype;
      const srcD = Object.getOwnPropertyDescriptor(P, 'src');
      Object.defineProperty(P, 'src', { configurable: true, get() { return srcD.get.call(this); }, set(v) { srcD.set.call(this, v); const s = media.st(this); Object.assign(s, { t: 0, start: 0, rs: 0, dur: NaN, err: null, paused: true }); (s.srcs = s.srcs || []).push(v); } });
      Object.defineProperty(P, 'currentTime', { configurable: true, get() { const s = media.st(this); return s.rs === 0 && s.start ? s.start : s.t; }, set(v) { const s = media.st(this); if (s.rs === 0) s.start = +v; else { s.t = +v; setTimeout(() => fire(this, 'seeking'), 0); } } });
      Object.defineProperty(P, 'paused', { configurable: true, get() { return media.st(this).paused; } });
      Object.defineProperty(P, 'duration', { configurable: true, get() { return media.st(this).dur; } });
      Object.defineProperty(P, 'readyState', { configurable: true, get() { return media.st(this).rs; } });
      Object.defineProperty(P, 'error', { configurable: true, get() { return media.st(this).err; } });
      Object.defineProperty(P, 'buffered', { configurable: true, get() { return { length: 0, start() { return 0; }, end() { return 0; } }; } });
      P.play = function () { const s = media.st(this); s.plays++; if (s.paused) { s.paused = false; fire(this, 'play'); } return Promise.resolve(); };
      P.pause = function () { const s = media.st(this); if (!s.paused) { s.paused = true; fire(this, 'pause'); } };
      P.load = function () {};
      w.HTMLCanvasElement.prototype.getContext = function () { return new Proxy({}, { get: (t, k) => (k === 'canvas' ? this : k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' || k === 'createImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : typeof k === 'string' ? () => ({ addColorStop() {} }) : undefined), set: () => true }); };
      w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.requestIdleCallback = f => setTimeout(() => f({ timeRemaining: () => 10, didTimeout: false }), 1);
      w.scrollTo = () => {};
      w.Element.prototype.scrollIntoView = function () {};
      w.AudioContext = undefined;
      let online = true;
      Object.defineProperty(w.navigator, 'onLine', { configurable: true, get: () => online });
      net.setOnline = v => { online = v; w.dispatchEvent(new w.Event(v ? 'online' : 'offline')); };
    },
  });
  const w = dom.window;
  await sleep(opts.bootMs || 2500);
  const ev = s => w.eval(s);
  // fast timings for tests
  ev('R80.cfg.stallMs=600; R80.cfg.netPollMs=200; R80.cfg.okResetMs=60000; RB80.base=40; RB80.max=200;');
  return { w, ev, net, files, media, errs, el: () => ev('ENG.el'), logs: () => ev('logLines.slice()'), close: () => w.close() };
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, ms, what) {
  const t0 = Date.now();
  while (Date.now() - t0 < (ms || 4000)) { try { const v = fn(); if (v) return v; } catch (e) {} await sleep(25); }
  throw new Error('timed out waiting for ' + (what || fn.toString()));
}
let failed = 0, passed = 0;
async function test(name, fn) {
  try { await fn(); passed++; console.log('ok   ' + name); }
  catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + (e.stack || e).toString().split('\n').slice(0, 3).join('\n     ')); if (test.onFail) try { test.onFail(); } catch (x) {} }
}
function done() { console.log(passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0); }
function assert(c, m) { if (!c) throw new Error('assert: ' + m); }

// SoundCloud mock: track JSON + progressive transcoding that hands out a new signed URL each time
function scMock(net, o) {
  o = o || {};
  let n = 0;
  const policyFor = secs => Buffer.from(JSON.stringify({ Statement: [{ Condition: { DateLessThan: { 'AWS:EpochTime': Math.floor(Date.now() / 1000) + secs } } }] })).toString('base64').replace(/\+/g, '-').replace(/=/g, '_').replace(/\//g, '~');
  const track = id => ({ kind: 'track', id, title: 'Song ' + id, full_duration: 200000, duration: 200000, policy: o.policy || 'ALLOW', track_authorization: 'auth' + id,
    user: { username: 'Artist' },
    media: { transcodings: o.transcodings || [{ url: 'https://api-v2.soundcloud.com/media/soundcloud:tracks:' + id + '/x/stream/progressive', preset: 'mp3_1_0', duration: 200000, snipped: false, format: { protocol: 'progressive', mime_type: 'audio/mpeg' } }] } });
  net.on(/api-v2\.soundcloud\.com\/tracks\/(\d+)/, r => (o.trackHook ? o.trackHook(r) : null) || ({ status: 200, body: track(+/tracks\/(\d+)/.exec(r.url)[1]) }));
  net.on(/api-v2\.soundcloud\.com\/media\//, r => (o.mediaHook ? o.mediaHook(r) : null) || ({ status: 200, body: { url: 'https://cf-media.sndcdn.com/abc.128.mp3?n=' + (++n) + '&Policy=' + policyFor(o.ttl || 1800) + '&Signature=x&Key-Pair-Id=k' } }));
  return { count: () => n, policyFor, track };
}
module.exports = { boot, sleep, until, test, done, assert, scMock };
if (require.main === module) console.log('v80 harness (used by tests/v80_*.js)');
