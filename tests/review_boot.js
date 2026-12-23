// review: boot matrix across the merged v79–v84 modules — every theme (phone + desktop), old66 mode, empty
// library, first run with no storage (with and without Native), and a restored 9.39.2 backup booted again.
// Any uncaught error / console.error during boot or the first 6 s (relink at 5 s, library check at 2.5 s) fails.
const path = require('path'), fs = require('fs');
const { boot, wait, check, ROOT } = require('./v84_harness');
const { bootDesk } = require('./review_harness');

const THEMES = ['cyber', 'synth', 'aurora', 'ocean', 'sunset', 'sakura', 'matrix', 'toxic', 'ice', 'royal', 'crimson', 'ember', 'gold', 'vapor', 'mono', 'edge', 'undead', 'orbital', 'grim', 'scp', 'hell', 'plague'];
const MD = '/data/app/Music';
const song = (i) => ({ id: 'abcdefghij' + String.fromCharCode(65 + (i % 26)), title: 'Song ' + i, artist: 'Artist', file: MD + '/s' + i + '.m4a', size: 1e5, added: Date.now() - i, plays: i, durSec: 180, duration: '3:00', source: 'youtube' });

(async () => {
  // every theme, phone and desktop
  for (const theme of THEMES) {
    const files = new Map([[MD + '/s0.m4a', 'x'], [MD + '/s1.m4a', 'x']]);
    const a = boot({ files, ls: { prefs: { toured: true, theme }, library: [song(0), song(1)] } });
    await wait(1800);
    check(a.errs.length === 0, 'phone boots with theme ' + theme, a.errs.slice(0, 2));
    a.close();
    const d = bootDesk({ prefs: { toured: true, theme, v7player: 1 }, library: [] });
    await wait(1800);
    check(d.errs.length === 0, 'desktop boots with theme ' + theme, d.errs.slice(0, 2));
    d.close();
  }
  // old66 (low-end) mode, phone + desktop
  {
    const a = boot({ ls: { prefs: { toured: true, perf66: 'on' } } });
    await wait(2500);
    check(a.errs.length === 0 && a.w.document.body.classList.contains('old66'), 'phone boots in old66 mode', a.errs);
    a.close();
    const d = bootDesk({ prefs: { toured: true, perf66: 'on' } });
    await wait(2500);
    check(d.errs.length === 0, 'desktop boots in old66 mode', d.errs);
    d.close();
  }
  // first run: nothing stored at all (tour shows), with Native, without Native, desktop
  for (const [name, mk] of [
    ['phone first run', () => boot({})],
    ['web first run (no Native)', () => boot({ noNative: true })],
    ['desktop first run', () => bootDesk({})],
  ]) {
    const a = mk();
    await wait(6200);
    check(a.errs.length === 0, name + ' boots and survives 6 s', a.errs);
    a.close();
  }
  // empty library but other data
  {
    const a = boot({ ls: { prefs: { toured: true }, library: [], playlists: [], liked: [], libMissing: [] } });
    await wait(6200);
    check(a.errs.length === 0, 'empty library boots', a.errs);
    a.close();
  }
  // a 9.39.2 backup (no extra84 / platform84, v:7) restored into a fresh install, then the app boots again
  {
    const files = new Map([[MD + '/s0.m4a', 'x'], [MD + '/s1.m4a', 'x']]);
    const bk = {
      app: 'tunebox', v: 7, at: Date.now() - 864e5, version: '9.39.2',
      library: [song(0), song(1), song(2)], playlists: [{ id: 'p1', name: 'Mix', ids: [song(0).id, song(2).id] }],
      liked: [song(1).id], keyId: {}, lyrOffsets: {},
      prefs: { theme: 'scp', playerStyle: 'minimal', crossfade: 4, toured: true, lang69: 'en' },
      stats: { plays: 12 }, pods: [], moods: {}, favStations: [], scanWatch: [], searchHist: ['abc'],
    };
    const a = boot({ files });
    await wait(1500);
    a.ev('window.__r = restoreData45(' + JSON.stringify(bk) + ')');
    await wait(400);
    a.ev('store.flush && store.flush()');
    check(a.errs.length === 0, 'restoring a 9.39.2 backup throws nothing', a.errs);
    a.close();
    const b = boot({ files });
    await wait(6200);
    check(b.errs.length === 0, 'app boots after a 9.39.2 restore', b.errs);
    check(b.ev('prefs.theme') === 'scp', 'restored theme is in effect after restart');
    check(b.ev('library.length') === 2 && b.ev('playlists.length') === 1, 'restored library/playlists survive restart', b.ev('[library.length, playlists.length]'));
    check(b.ev('load("libMissing",[]).some(e=>e.id==="' + song(2).id + '")'), 'song without file remembered for "Download again"');
    b.close();
  }
  process.exit(process.exitCode || 0);
})();
