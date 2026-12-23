// Regression: a 9.39.2 backup restores completely after uninstall/reinstall (prefs, theme, connections, stats,
// podcasts, stations, moods), songs still in Music/Tunebox are re-linked (even before read permission was
// granted, and without duplicating "My files" scan entries), missing ones are remembered for "Download again".
const { boot, wait, check } = require('./v84_harness');
const PUB = '/storage/emulated/0/Music/Tunebox';
const lib = [
  { id: 'dQw4w9WgXcQ', title: 'Never', artist: 'Rick', file: PUB + '/Rick - Never [dQw4w9WgXcQ].m4a', thumb: 'file:///data/app/Music/dQw4w9WgXcQ.jpg', plays: 3 },
  { id: 'aaaaaaaaaaa', title: 'AppSong', artist: 'X', file: '/data/app/Music/aaaaaaaaaaa.m4a', thumb: '', plays: 1 },
  { id: 'bbbbbbbbbbb', title: 'Moved 🎵', artist: 'Y', file: '/storage/old-sd/Music/Tunebox/Y - Moved 🎵 [bbbbbbbbbbb].m4a', thumb: '', plays: 0 },
];
const state = {
  library: lib,
  playlists: [{ id: 'p1', name: 'Mine', ids: ['dQw4w9WgXcQ', 'aaaaaaaaaaa'] }],
  liked: ['dQw4w9WgXcQ'],
  prefs: { theme: 'neon', conn77: { jamendo: 'KEY' }, parallel: 3, lang69: 'en' },
  stats: { total: 500, since: 1600000000000, days: { '2026-12-01': 100 }, years: { 2026: { sec: 500, artists: { Rick: 500 }, tracks: { dQw4w9WgXcQ: 500 } } } },
  pods: [{ id: 'pod1', feed: 'f' }], moods: { dQw4w9WgXcQ: 'chill' }, favStations: [{ stationuuid: 's1' }],
  soundProfiles: { car: { eq: [1] } },
};
async function makeBackup() {
  const files = new Map(lib.map((s) => [s.file, 'x'.repeat(20000)]));
  const A = boot({ files, ls: state });
  await wait(2500);
  const bk = A.ev('JSON.stringify(backupData())');
  A.close();
  return bk;
}
async function restoreInto(bk, opts) {
  const files = new Map();
  files.set(PUB + '/Rick - Never [dQw4w9WgXcQ].m4a', 'x'.repeat(20000));
  files.set(PUB + '/Y - Moved 🎵 [bbbbbbbbbbb].m4a', 'x'.repeat(20000));
  files.set('/cache/pick.json', bk);
  const B = boot(Object.assign({ files }, opts));
  await wait(5500);
  B.native._pick = JSON.stringify([{ path: '/cache/pick.json', name: 'Tunebox-backup.json' }]);
  B.ev('window.__pt=[];const _pr=pollResult;pollResult=function(a,b){__pt.push([a,b]);return _pr.apply(this,arguments)}');
  B.ev('restore()');
  await wait(1200);
  B.ev('document.querySelector("#sheet [data-o=yes]").click()');
  await wait(1200);
  return B;
}
(async () => {
  const bk = await makeBackup();
  const b = JSON.parse(bk);
  check(b.extra84 && b.extra84.soundProfiles && b.platform84 === 'android', 'new backups carry extra keys + platform');
  // 1) fresh install, no read permission yet, nothing scanned
  let B = await restoreInto(bk, { perm: false, mediaStore: [{ id: 9, path: PUB + '/Y - Moved 🎵 [bbbbbbbbbbb].m4a' }] });
  check(B.ev('__pt.some(p=>p[0]==="pick"&&p[1]>=6e5)'), 'file picker waits up to 10 minutes');
  check(B.native._calls.some((c) => c[0] === 'requestAudioPerm'), 'asks for read permission before checking files');
  const ids = JSON.parse(B.ev('JSON.stringify(library.map(s=>s.id))'));
  check(ids.includes('dQw4w9WgXcQ') && ids.includes('bbbbbbbbbbb') && !ids.includes('aaaaaaaaaaa'), 'songs still on the device are re-linked, not re-downloaded', ids);
  check(B.ev('inLib("bbbbbbbbbbb").file').startsWith(PUB), 'moved song re-linked to its new path');
  check(!/^file:/.test(B.ev('inLib("dQw4w9WgXcQ").thumb')), 'dead file:// cover replaced');
  check(B.ev('prefs.theme') === 'neon' && B.ev('prefs.conn77.jamendo') === 'KEY' && +B.ev('prefs.parallel') === 3, 'settings, theme and connections restored');
  check(+B.ev('stats.S.total') === 500 && +B.ev('stats.S.since') === 1600000000000, 'stats restored');
  check(B.ev('pods.length') === 1 && B.ev('favStations.length') === 1 && B.ev('moods.dQw4w9WgXcQ') === 'chill', 'podcasts, stations, moods restored');
  check(B.ev('JSON.stringify(load("soundProfiles",{}))').includes('car'), 'extra keys restored');
  check(B.ev('load("libMissing",[]).some(s=>s.id==="aaaaaaaaaaa")'), 'missing song remembered for Download again');
  check(B.ev('[...liked].includes("dQw4w9WgXcQ") && playlists[0].ids.length===2'), 'likes and playlists restored');
  check(B.errs.length === 0, 'no errors', B.errs);
  B.close();
  // 2) permission granted at boot: My files scan already added the Music/Tunebox file as a local song
  B = await restoreInto(bk, { perm: true, mediaStore: [{ id: 7, path: PUB + '/Rick - Never [dQw4w9WgXcQ].m4a', title: 'Never', artist: 'Rick', duration: 200000 }] });
  const files = JSON.parse(B.ev('JSON.stringify(library.map(s=>s.file))'));
  check(files.filter((f) => /Never/.test(f)).length === 1 && B.ev('!!inLib("dQw4w9WgXcQ")'), 'no duplicate of a scanned file', files);
  B.close();
  // 3) restoring into a used app never overwrites current settings
  const files3 = new Map([['/cache/pick.json', bk]]);
  const C = boot({ files: files3, ls: { prefs: { theme: 'sunset' }, playlists: [{ id: 'q', name: 'Q', ids: [] }] } });
  await wait(4000);
  C.native._pick = JSON.stringify([{ path: '/cache/pick.json', name: 'b' }]);
  C.ev('restore()'); await wait(1200);
  C.ev('document.querySelector("#sheet [data-o=yes]").click()'); await wait(1200);
  check(C.ev('prefs.theme') === 'sunset' && C.ev('prefs.conn77.jamendo') === 'KEY', 'used app keeps its settings, gains missing connections');
  C.close();
  process.exit(process.exitCode || 0);
})();
