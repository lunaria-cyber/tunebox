// Edge cases: 10,000-song library, offline boot, songs with missing/odd fields, emoji and RTL titles,
// a playlist entry without ids — every main screen renders without errors.
const { boot, wait, check } = require('./v84_harness');
(async () => {
  const files = new Map(), lib = [];
  for (let i = 0; i < 10000; i++) {
    const id = ('s' + i).padEnd(11, 'x'), f = '/data/app/Music/' + id + '.m4a', v = i % 5;
    files.set(f, 'x'.repeat(2000));
    lib.push(v === 0 ? { id, file: f } : v === 1 ? { id, title: 12345, artist: null, file: f } : v === 2 ? { id, title: 'مرحبا بالعالم ' + i, artist: 'فنان', file: f, durSec: 'x' } : v === 3 ? { id, title: '🎵🔥 ' + i + ' ‮', artist: '😀', album: {}, file: f } : { id, title: 'Song ' + i, artist: 'A' + (i % 50), file: f });
  }
  const A = boot({ files, ls: { library: lib, playlists: [{ id: 'p', name: 'P', ids: lib.slice(0, 500).map((s) => s.id).concat(['missingid00']) }, { id: 'q' }], liked: lib.slice(0, 50).map((s) => s.id) }, http: () => '-1\noffline' });
  await wait(9000);
  check(+A.ev('library.length') === 10000, '10k songs load offline');
  for (const s of ['show("library")', 'renderLibrary()', 'show("home")', 'renderPlaylists()', 'show("search")', 'songMenu(library[0].id)', 'closeSheet()', 'songMenu(library[3].id)', 'closeSheet()', 'playIds([library[0].id,library[2].id,library[3].id],0)', 'next()', 'next()', 'prev()', 'show("settings")', 'dupSheet()', 'closeSheet()']) {
    try { A.ev(s); } catch (e) { check(false, s, e.message); }
    await wait(300);
  }
  await wait(2000);
  check(A.errs.length === 0, 'all screens render without errors', A.errs.slice(0, 5));
  process.exit(process.exitCode || 0);
})();
