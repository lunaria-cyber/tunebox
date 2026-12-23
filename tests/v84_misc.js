// Regressions: corrupted saved file falls back to the copy in app storage; duplicate library ids collapse;
// one download per song at a time; SoundCloud/Bandcamp ids aren't "fixed" into YouTube matches; Windows/Android
// safe file names; CSV with BOM; Deezer short links use the redirect URL; updater backs off quietly;
// songs set aside at start-up are found again by their "[id]" name.
const { boot, wait, check } = require('./v84_harness');
(async () => {
  const files = new Map();
  files.set('/data/app/Music/.tunebox-data/data/playlists.json', '[{"id":"p1","name":"Trunc');
  files.set('/storage/emulated/0/Music/Tunebox/A - B [ccccccccccc].m4a', 'x'.repeat(5000));
  const A = boot({
    files,
    ls: {
      playlists: [{ id: 'p1', name: 'Good', ids: [] }],
      library: [{ id: 'ccccccccccc', title: 'B', artist: 'A', file: '/data/app/Music/ccccccccccc.m4a' }],
    },
    http: () => '-1\noffline',
  });
  await wait(6500);
  check(A.ev('playlists.length===1&&playlists[0].name') === 'Good', 'corrupted data file falls back to the app-storage copy');
  check([...A.native._files.keys()].some((k) => /playlists\.json\.bad-/.test(k)), 'unreadable file kept as a .bad copy');
  check(A.ev('!!inLib("ccccccccccc") && inLib("ccccccccccc").file.indexOf("/storage/")===0'), 'missing song re-linked by its [id] file name at start-up');
  A.ev('library.push(Object.assign({},library[0]));saveLib()');
  check(+A.ev('library.filter(s=>s.id==="ccccccccccc").length') === 1, 'saveLib drops duplicate ids');
  // download lock + no rematch of non-YouTube ids
  A.ev(`window.__c={n:0,max:0,find:0};findOnYouTube=async()=>{__c.find++;return {id:"dQw4w9WgXcQ"}};
    streamCandidates=async function*(){__c.n++;__c.max=Math.max(__c.max,__c.n);await sleep(300);__c.n--;}`);
  A.ev('window.__r=Promise.allSettled([downloadAudio({id:"sc12345",title:"x"},()=>{}),downloadAudio({id:"sc12345",title:"x"},()=>{})])');
  await wait(3000);
  check(+A.ev('__c.max') === 1, 'same song never downloads twice at once');
  check(+A.ev('__c.find') === 0, 'SoundCloud id is not swapped for a YouTube match');
  // safe names
  const sn = A.ev('JSON.stringify([safeName("x".repeat(89)+"🎵🎵"),safeName("con"),safeName("Song..."),safeName(" .hidden"),safeName("a/b:c")])');
  const [s1, s2, s3, s4, s5] = JSON.parse(sn);
  check(!/[\ud800-\udbff]$/.test(s1) && s1.length === 91, 'emoji not split in half', s1);
  check(s2 === '_con' && s3 === 'Song' && s4 === 'hidden' && s5 === 'a b c', 'Windows-safe names', [s2, s3, s4, s5]);
  // CSV with BOM (Exportify / TuneMyMusic)
  const n = +A.ev('textList77("\\uFEFFTrack Name,Artist Name(s),Album Name,Duration (ms)\\nSong A,Art A,Alb,200000\\nSong B,\\"Art B, Art C\\",Alb,180000").length');
  check(n === 2, 'CSV with a byte-order mark is read', n);
  // Deezer short link
  A.ev(`http=async()=>({status:200,body:"",finalUrl:"https://www.deezer.com/en/playlist/123"});getJ77=async(u)=>(window.__dz=u,{title:"P",tracks:{data:[]}})`);
  await A.ev('deezer77("https://link.deezer.com/s/abc")').catch(() => {});
  check(A.ev('window.__dz') === 'https://api.deezer.com/playlist/123', 'Deezer short link follows the redirect URL');
  // updater: quiet failure + back-off
  A.ev('http=async()=>({status:-1,body:"offline"})');
  await A.ev('check70(false)');
  check(A.ev('UP70.failAt>0') && !A.ev('document.querySelector("#toast").textContent.includes("update")'), 'updater fails quietly and backs off');
  check(A.errs.length === 0, 'no errors', A.errs);
  process.exit(process.exitCode || 0);
})();
