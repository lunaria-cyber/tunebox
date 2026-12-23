// v83: boots the Windows desktop page (out/desk + out/assets, as packed in the EXE) in jsdom with the EXE's
// prompt() bridge stubbed, and checks the desktop/theme fixes. Run after tools/build.sh. Exit 0 = pass.
const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..');
const { JSDOM, VirtualConsole } = require(ROOT + '/tools/node_modules/jsdom');
const A = ROOT + '/out/assets', D = ROOT + '/out/desk';
const read = (f) => fs.readFileSync(f, 'utf8').replace(/<\/script>/g, '<\\/script>');

function boot(ls) {
  const errs = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => { const m = String((e.detail && e.detail.stack) || e.message); if (!/Not implemented/.test(m)) errs.push(m.split('\n').slice(0, 3).join(' | ')); });
  vc.on('error', (...a) => errs.push('console.error: ' + a.join(' ').slice(0, 200)));
  let html = fs.readFileSync(D + '/index.html', 'utf8')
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
  return { w: dom.window, errs };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const lib = [0, 1, 2].map((i) => ({ id: 'local_t' + i, title: ['Tap Dance', 'Glass Horizon', 'Echoes'][i], artist: 'Nova', file: 'C:/Users/u/Music/s' + i + '.mp3', size: 1e6, thumb: '', source: 'local', added: Date.now() - i, plays: 3, durSec: 200, duration: '3:20' }));
let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };

(async () => {
  // 1. Game theme saved without its player (synced prefs / restored backup): used to throw a TDZ error on TP61
  //    inside applyTheme and kill the whole app.
  for (const theme of ['edge', 'undead']) {
    const { w, errs } = boot({ prefs: { toured: true, theme, playerStyle: 'minimal', v7player: 1, perf66: 'off' }, library: lib });
    await sleep(2500);
    ok(errs.length === 0, theme + ' theme boots without errors' + (errs.length ? ': ' + errs[0] : ''));
    ok(w.document.body.dataset.player === theme, theme + ' theme switched the player to its own style');
    w.close();
  }

  const { w, errs } = boot({ prefs: { toured: true, theme: 'cyber', perf66: 'off', v7player: 1 }, library: lib });
  await sleep(3000);
  const $ = (s) => w.document.querySelector(s);
  ok(errs.length === 0, 'desktop page boots without errors' + (errs.length ? ': ' + errs[0] : ''));
  ok(w.document.body.classList.contains('desktop'), 'desktop shell active');

  // 2. settings category icons: Connections had no icon path (<path d="undefined">)
  w.eval('show("settings")');
  await sleep(200);
  ok(!/d="undefined"/.test($('#v-settings').innerHTML), 'every settings category has an icon');
  ok(typeof w.eval('ICO.conn') === 'string', 'ICO.conn defined');

  // 3. desktop wording: UI phrases say click, song titles are left alone
  const div = w.document.createElement('div');
  div.innerHTML = '<p>Tap to open the lyrics</p><p>Tap Dance</p><span>Credits, details and links — tap Song info.</span>';
  w.document.body.appendChild(div);
  await sleep(50);
  ok(div.children[0].textContent === 'Click to open the lyrics', 'lyrics hint says Click on the PC');
  ok(div.children[1].textContent === 'Tap Dance', 'a song called "Tap Dance" is not rewritten');
  ok(/click Song info/.test(div.children[2].textContent), 'song-info hint rewritten');
  ok(!/tap to play/.test(w.eval('TOUR[0][2]')), 'first-run tour uses PC wording');

  // 4. Radio opened from the top bar used to stay empty (only the phone nav click rendered it)
  w.eval('show("home")');
  $('#tRadio7').click();
  await sleep(300);
  ok($('#discOut').children.length > 0, 'top-bar Radio button renders the Radio page');

  // 5. "?" opens the shortcut sheet; Escape-free keys don't fire while typing
  w.eval('show("home")');
  w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '?', bubbles: true }));
  await sleep(100);
  ok(!!$('#sheetBody .keys83'), '"?" opens the keyboard shortcut sheet');
  w.eval('closeSheet()');
  await sleep(300);

  // 6. right-click on a song row opens its menu instead of the browser menu
  w.eval('show("library"); openFolderView()');
  await sleep(300);
  const row = $('#library .row[data-lib]');
  ok(!!row, 'library row rendered');
  if (row) {
    const ev = new w.MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    row.querySelector('.meta, .c1, div').dispatchEvent(ev);
    await sleep(100);
    ok(ev.defaultPrevented, 'browser context menu suppressed on songs');
    ok($('#sheet').classList.contains('show'), 'right-click opens the song menu');
  }
  ok(errs.length === 0, 'no errors during interaction' + (errs.length ? ': ' + errs.join(' || ') : ''));
  w.close();
  console.log(fails ? fails + ' failed' : 'all passed');
  process.exit(fails ? 1 : 0);
})();
