// Shared helpers for review_* tests: desktop page boot (out/desk + out/assets with the EXE's prompt() bridge).
const path = require('path'), fs = require('fs');
const { ROOT } = require('./v84_harness');
const { JSDOM, VirtualConsole } = require(ROOT + '/tools/node_modules/jsdom');
const A = ROOT + '/out/assets', D = ROOT + '/out/desk';
const read = (f) => fs.readFileSync(f, 'utf8').replace(/<\/script>/g, '<\\/script>');

function bootDesk(ls) {
  const errs = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => { const m = String((e.detail && e.detail.stack) || e.message); if (!/Not implemented/.test(m)) errs.push(m.split('\n').slice(0, 3).join(' | ')); });
  vc.on('error', (...a) => errs.push('console.error: ' + a.join(' ').slice(0, 200)));
  const html = fs.readFileSync(D + '/index.html', 'utf8')
    .replace('<script src="app.bundle.js"></script>', () => '<script>' + read(A + '/app.bundle.js') + '</script>')
    .replace('<script src="desktop.js"></script>', () => '<script>' + read(D + '/desktop.js') + '</script>')
    .replace('<head>', () => '<head><script>' + read(D + '/bridge.js') + '</script>');
  const dom = new JSDOM(html, {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://tunebox.local/index.html', virtualConsole: vc,
    beforeParse(w) {
      for (const k in ls) w.localStorage.setItem(k, typeof ls[k] === 'string' ? ls[k] : JSON.stringify(ls[k]));
      const R = { musicDir: 'C:/Users/u/Music', fileSize: '1000', freeSpace: '50000000000', sdk: '0', storageOk: '1', writeText: '0', poll: '[]', sysInfo: '{"cores":8,"ram":16384,"major":10,"build":19045,"os64":1}', discordStatus: 'off' };
      w.prompt = (m) => (typeof m === 'string' && m.startsWith('__tbx__') ? (R[m.slice(7)] != null ? R[m.slice(7)] : null) : null);
      w.fetch = async () => ({ ok: false, status: 503, json: async () => ({}), text: async () => '', headers: new Map() });
      w.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
      w.HTMLMediaElement.prototype.pause = function () {};
      w.HTMLMediaElement.prototype.load = function () {};
      w.HTMLCanvasElement.prototype.getContext = function () { return new Proxy({}, { get: (t, k) => (k === 'canvas' ? this : k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' || k === 'createImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : typeof k === 'string' ? () => ({ addColorStop() {} }) : undefined), set: () => true }); };
      w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.requestIdleCallback = (f) => setTimeout(() => f({ timeRemaining: () => 10, didTimeout: false }), 1);
      w.scrollTo = () => {};
      w.Element.prototype.scrollIntoView = function () {};
      w.AudioContext = undefined;
      w.innerWidth = 1366; w.innerHeight = 768;
    },
  });
  return { w: dom.window, errs, ev: (s) => dom.window.eval(s), close: () => { try { dom.window.close(); } catch (e) {} } };
}

module.exports = { bootDesk };
