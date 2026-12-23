// Shared jsdom harness for v84 tests: boots out/assets (phone build) with a mock Native bridge backed by an
// in-memory file system. Usage: const {boot} = require('./v84_harness'); const app = await boot({files, ls, native});
const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..');
const { JSDOM, VirtualConsole } = require(ROOT + '/tools/node_modules/jsdom');

function mockNative(opts) {
  const files = opts.files || new Map(); // path -> string
  const results = new Map();
  const calls = [];
  const N = {
    _files: files, _results: results, _calls: calls,
    _perm: opts.perm != null ? opts.perm : true,
    _pick: null,
    musicDir: () => opts.musicDir || '/data/app/Music',
    publicDir: (d) => '/storage/emulated/0/' + d,
    mkdirs: () => true,
    readText: (p) => (files.has(p) ? files.get(p) : null),
    writeText: (p, t, append) => { files.set(p, (append && files.has(p) ? files.get(p) : '') + String(t)); return true; },
    writeB64: () => true,
    readB64: () => '',
    deleteFile: (p) => { calls.push(['deleteFile', p]); files.delete(p); return true; },
    fileSize: (p) => { if (!N._perm && /^\/storage\//.test(p)) return 0; return files.has(p) ? Math.max(1, String(files.get(p)).length) : 0; },
    renameFile: (a, b) => { if (!files.has(a)) return false; files.set(b, files.get(a)); files.delete(a); return true; },
    copyRange: (a, off, b) => { if (!files.has(a)) return -1; files.set(b, files.get(a)); return String(files.get(a)).length; },
    storageOk: () => true,
    sdk: () => 34,
    audioPerm: () => N._perm,
    requestAudioPerm: () => { calls.push(['requestAudioPerm']); if (opts.grantOnRequest !== false) N._perm = true; },
    requestStorage: () => {},
    queryAudio: () => JSON.stringify(N._perm ? (opts.mediaStore || []) : []),
    scan: () => {},
    pickAny: () => { results.set('pick', N._pick); },
    pickFiles: () => {},
    poll: (id) => { if (!results.has(id)) return null; const r = results.get(id); results.delete(id); return r; },
    progress: () => '',
    start: (id, method, url) => { calls.push(['http', method, url]); const h = opts.http && opts.http(method, url); results.set(id, h || '-1\noffline'); },
    cancel: () => {},
    isMetered: () => false,
    sysInfo: () => '{}',
    freeSpace: () => 1e10,
    shareFile: () => {}, shareText: () => {}, notify: () => {},
    media: () => {}, mediaQueue: () => {}, mediaModes: () => {}, mediaLike: () => {}, mediaLikeStyle: () => {}, mediaStop: () => {}, mediaError: () => {},
    keepScreen: () => {}, vibrate: () => {}, listen: () => {}, authListen: () => {},
    batteryOk: () => true, carMode: () => false, audioOutput: () => '', audioDevices: () => '[]', audioState: () => '',
    micPerm: () => false, locPerm: () => false, takeShared: () => '', takeAlarm: () => '', autoPending: () => '',
    ttsInit: () => {}, ttsVoices: () => '[]', localIps: () => '[]', backupServer: () => '',
  };
  Object.assign(N, opts.native || {});
  return new Proxy(N, { get: (t, k) => (k in t ? t[k] : typeof k === 'string' ? () => '' : undefined), has: () => true });
}

function boot(opts) {
  opts = opts || {};
  const dir = path.resolve(ROOT, opts.dir || 'out/assets');
  const errs = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errs.push('jsdomError: ' + ((e.detail && e.detail.stack) || e.message).split('\n').slice(0, 4).join(' | ')));
  vc.on('error', (...a) => errs.push('console.error: ' + a.join(' ').slice(0, 300)));
  let html = fs.readFileSync(dir + '/index.html', 'utf8').replace(/<script src="([^"]+)"><\/script>/g, (m, s) =>
    fs.existsSync(dir + '/' + s) ? '<script>' + fs.readFileSync(dir + '/' + s, 'utf8').replace(/<\/script>/g, '<\\/script>') + '</script>' : '');
  const native = opts.noNative ? null : mockNative(opts);
  const dom = new JSDOM(html, {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://appassets.androidplatform.net/assets/index.html', virtualConsole: vc,
    beforeParse(w) {
      if (native) w.Native = native;
      if (opts.ls) for (const k in opts.ls) w.localStorage.setItem(k, typeof opts.ls[k] === 'string' ? opts.ls[k] : JSON.stringify(opts.ls[k]));
      w.fetch = async () => ({ ok: false, status: 503, json: async () => ({}), text: async () => '', headers: new Map() });
      w.matchMedia = w.matchMedia || ((q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }));
      w.HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
      w.HTMLMediaElement.prototype.pause = function () {};
      w.HTMLMediaElement.prototype.load = function () {};
      w.HTMLCanvasElement.prototype.getContext = function () {
        return new Proxy({}, { get: (t, k) => (k === 'canvas' ? this : k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' || k === 'createImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : typeof k === 'string' ? () => ({ addColorStop() {} }) : undefined), set: () => true });
      };
      w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.requestIdleCallback = (f) => setTimeout(() => f({ timeRemaining: () => 10, didTimeout: false }), 1);
      w.scrollTo = () => {};
      w.Element.prototype.scrollIntoView = function () {};
      w.AudioContext = undefined;
      if (opts.before) opts.before(w);
    },
  });
  const w = dom.window;
  return { w, dom, errs, native, ev: (s) => w.eval(s), close: () => { try { w.close(); } catch (e) {} } };
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function check(cond, msg, ctx) {
  if (!cond) { console.error('FAIL: ' + msg + (ctx ? ' :: ' + JSON.stringify(ctx).slice(0, 600) : '')); process.exitCode = 1; return false; }
  console.log('ok: ' + msg); return true;
}
module.exports = { boot, wait, check, mockNative, ROOT };
