// review: desktop "?" was handled by both v56 (older cheat sheet) and v83 (new one) — two sheets opened in a row.
// Also checks the other v83 keys don't collide with desktop.js / v56 handlers (each action runs once).
const { wait, check } = require('./v84_harness');
const { bootDesk } = require('./review_harness');

(async () => {
  const d = bootDesk({ prefs: { toured: true }, library: [] });
  await wait(2500);
  const key = (k, o) => d.w.dispatchEvent(new d.w.KeyboardEvent('keydown', Object.assign({ key: k, bubbles: true, cancelable: true }, o || {})));
  d.ev('window.__s = []; (function () { const o = openSheet; openSheet = function (h) { __s.push(/keys83/.test(h) ? "83" : /keys56/.test(h) ? "56" : "other"); return o.apply(this, arguments); }; })()');
  key('?', { shiftKey: true });
  await wait(100);
  const s = JSON.parse(d.ev('JSON.stringify(__s)'));
  check(s.length === 1 && s[0] === '83', '"?" opens exactly one shortcuts sheet (the v83 one)', s);
  check(/Ctrl \+ M/.test(d.ev('$("#sheetBody").textContent')), 'cheat sheet still lists the mini player shortcut (Ctrl + M)');
  // Ctrl+M → mini player once (v56); plain M (mute) not triggered by it
  d.ev('window.__mini = 0; (function () { const o = miniWin56; miniWin56 = function () { __mini++; return o.apply(this, arguments); }; })(); window.__mute = 0; $("#pbMute7").addEventListener("click", () => __mute++)');
  key('m', { ctrlKey: true });
  await wait(50);
  check(d.ev('__mini') === 1 && d.ev('__mute') === 0, 'Ctrl+M toggles the mini player once and does not mute', d.ev('[__mini, __mute]'));
  key('m', { ctrlKey: true });
  key('m');
  await wait(50);
  check(d.ev('__mute') === 1, 'M mutes once');
  // Space → play/pause once (desktop.js); v83 does not also handle it
  d.ev('window.__tg = 0; (function () { const o = toggle; toggle = function () { __tg++; }; window.__tgo = o; })()');
  key(' ', { code: 'Space' });
  await wait(50);
  check(d.ev('__tg') === 1, 'Space toggles playback exactly once', d.ev('__tg'));
  check(d.errs.length === 0, 'no errors', d.errs);
  d.close();
  process.exit(process.exitCode || 0);
})();
