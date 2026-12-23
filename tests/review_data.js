// review: data-safety seams between v80/v81/v84 (run after tools/build.sh).
//  1. Big library (>1500): v81's background missing-file check and v84's relink at 5 s used different snapshots;
//     a song re-linked at 5 s was set aside again when the slower check finished, and entries added to
//     libMissing meanwhile (restore / set-aside) were overwritten.
//  2. Move to Music folder: the new file got ".m4a" whatever the song's format (extension read from the song
//     list instead of the file), and the app-folder copy was deleted while the library save pointing at the
//     new file was still in v81's 300 ms queue (not on disk).
//  3. Reset settings: a coalesced prefs save still queued wrote the old settings back on reload.
const { boot, wait, check } = require('./v84_harness');
const MD = '/data/app/Music', PUB = '/storage/emulated/0/Music/Tunebox';

(async () => {
  // ---- 1 ----
  {
    const files = new Map();
    const lib = [];
    for (let i = 0; i < 1600; i++) {
      const f = MD + '/t' + i + '.m4a';
      files.set(f, 'x');
      lib.push({ id: 'id' + String(i).padStart(9, '0'), title: 'T' + i, artist: 'A', file: f, size: 1, added: i, plays: 0, durSec: 100, source: 'youtube' });
    }
    // moved by the user to Music/Tunebox: listed as missing since an earlier start, found by relink
    const moved = { id: 'movedSong01', title: 'Moved', artist: 'A', file: MD + '/moved.m4a', size: 1, added: 1, plays: 7, durSec: 100, source: 'youtube' };
    files.set(PUB + '/moved.m4a', 'x');
    let slow = true;
    const a = boot({
      files,
      ls: { prefs: { toured: true }, library: lib, libMissing: [moved] },
      native: {
        fileSize: (p) => {
          if (slow) { const t = Date.now() + 3; while (Date.now() < t); } // ~3 ms per bridge call → check ends after 5 s
          return files.has(p) ? 1 : 0;
        },
      },
    });
    await wait(3000);
    // something set aside meanwhile (a restore of songs that aren't on this device, v80 set-aside …)
    a.ev('save("libMissing", load("libMissing", []).concat([{ id: "restoredX01", title: "R", file: "/gone/r.m4a" }]))');
    await wait(9000);
    slow = false;
    const st = a.ev('JSON.stringify({ inLib: !!inLib("movedSong01"), file: inLib("movedSong01") && inLib("movedSong01").file, miss: load("libMissing", []).map(e => e.id), n: library.length, pending: LIBCHK81.pending })');
    const r = JSON.parse(st);
    check(!r.pending, 'background library check finished', r);
    check(r.inLib && r.file === PUB + '/moved.m4a', 're-linked song stays in the library after the background check', r);
    check(!r.miss.includes('movedSong01'), 're-linked song is not listed as missing again', r.miss);
    check(r.miss.includes('restoredX01'), 'libMissing entries added during the check are kept', r.miss);
    check(r.n === 1601, 'library has every present song', r.n);
    check(a.errs.length === 0, 'no errors', a.errs);
    a.close();
  }
  // ---- 2 ----
  {
    const files = new Map();
    const lib = ['webm', 'opus', 'm4a', 'mp3'].map((x, i) => {
      const f = MD + '/' + 'abcdefghij' + i + '.' + x;
      files.set(f, 'audio-bytes-' + i);
      return { id: 'abcdefghij' + i, title: 'Song ' + i, artist: 'Band', file: f, size: 12, added: i, plays: 0, durSec: 100, source: 'youtube' };
    });
    const bad = [];
    let libPath = null;
    const a = boot({
      files,
      ls: { prefs: { toured: true }, library: lib },
      native: {
        deleteFile: (p) => {
          if (libPath && p.indexOf(MD + '/abcdefghij') === 0) {
            const disk = JSON.parse(files.get(libPath) || '[]');
            const e = disk.find((s) => s.file === p);
            e && bad.push(p);
          }
          files.delete(p);
          return true;
        },
      },
    });
    await wait(2500);
    libPath = a.ev('fsPath0("library")');
    check(!!libPath && a.ev('!!STORE.files'), 'file store active (Android)');
    a.ev('dialog = async () => true; ensureStorage = async () => true');
    await a.ev('moveToPublic()');
    await wait(500);
    const now = JSON.parse(a.ev('JSON.stringify(library.map(e => e.file))'));
    check(now.every((f) => f.indexOf(PUB + '/') === 0), 'all songs moved', now);
    check(['webm', 'opus', 'm4a', 'mp3'].every((x, i) => now.some((f) => f.endsWith('[abcdefghij' + i + '].' + x))), 'moved files keep their real extension', now);
    check(bad.length === 0, 'no app-folder copy deleted while the saved library still pointed at it', bad);
    const disk = JSON.parse(files.get(libPath));
    check(disk.every((s) => s.file.indexOf(PUB + '/') === 0), 'library on disk points at the moved files');
    check(lib.every((s) => !files.has(s.file)), 'app-folder copies removed after the move');
    check(a.errs.length === 0, 'no errors', a.errs);
    a.close();
  }
  // ---- 3 ----
  {
    const a = boot({ ls: { prefs: { toured: true, theme: 'gold' } } });
    await wait(2500);
    a.ev('prefs.theme = "ice"; savePrefs(); dialog = async () => true; try { Object.defineProperty(location, "reload", { value: () => {} }) } catch (e) {}');
    await a.ev('resetSettings().catch(() => {})');
    a.w.dispatchEvent(new a.w.Event('beforeunload'));
    a.w.dispatchEvent(new a.w.Event('pagehide'));
    check(a.ev('store.getItem("prefs")') == null, 'reset settings is not undone by a queued prefs save', a.ev('store.getItem("prefs")'));
    a.close();
  }
  process.exit(process.exitCode || 0);
})();
