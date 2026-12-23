// review: v82's "back closes the lyrics before the player" sat in front of every older back handler, so with the
// lyrics open under the big video / car mode, Back closed the hidden lyrics instead of what was on screen.
const { boot, wait, check } = require('./v84_harness');
const MD = '/data/app/Music';

(async () => {
  const files = new Map([[MD + '/a.m4a', 'x']]);
  const a = boot({ files, before: (w) => { w.innerWidth = 390; w.innerHeight = 844; }, ls: { prefs: { toured: true }, library: [{ id: 'abcdefghijk', title: 'A', artist: 'B', file: MD + '/a.m4a', size: 1, added: 1, plays: 0, durSec: 100, source: 'youtube' }] } });
  await wait(2500);
  const open = () => a.ev("P.cur = library[0]; $('#full').classList.add('open'); lyr.open = true; $('#lyrPanel').classList.add('show')");
  // big video on top
  open();
  a.ev("window.__vb = 0; $('#vidBig').addEventListener('click', () => __vb++, true); $('#vidWrap').classList.add('big')");
  a.ev('handleBack()');
  check(a.ev('__vb') === 1, 'Back leaves the big video first');
  check(a.ev('lyr.open') === true, 'lyrics under the video stay open');
  a.ev('handleBack()');
  check(a.ev('lyr.open') === false && a.ev("$('#full').classList.contains('open')"), 'next Back closes the lyrics, player stays open');
  // car mode on top
  open();
  a.ev('window.__car = 0; car.on = true; car.show = function (v) { __car++; car.on = !!v; }');
  a.ev('handleBack()');
  check(a.ev('__car') === 1 && a.ev('lyr.open') === true, 'Back closes car mode, not the hidden lyrics');
  a.ev('handleBack()');
  check(a.ev('lyr.open') === false, 'then the lyrics');
  check(a.errs.length === 0, 'no errors', a.errs);
  a.close();
  process.exit(process.exitCode || 0);
})();
