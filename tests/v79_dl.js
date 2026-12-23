// Nothing streams → download-then-play (the known-working downloader) plays the file without replacing the queue.
// Everything fails (download too) → exactly one message per song, it moves on, and a queue of failing songs stops
// instead of looping forever.
const { boot, until, check } = require("./v79_harness");
const { ytRoute } = require("./v79_harness");
(async () => {
  const sc = { relay: "5555|tok", route: ytRoute({}), ytjs: {}, media: () => "ok" };
  const T = await boot(sc);
  try {
    T.ev(`scSearch76 = async () => ({ items: [] });
      window.__dl = [];
      downloadAudio = async (e, p) => {
        window.__dl.push(e.id); p(40); await sleep(300); p(90);
        if (window.__dlFail) throw new Error("HTTP 403");
        const o = { id: e.id, title: e.title, artist: e.artist, durSec: e.durSec, duration: fmt(e.durSec), file: "/m/" + e.id + ".webm", size: 4e6, source: "youtube", added: Date.now(), plays: 0 };
        return (library.unshift(o), saveLib(), o);
      };`);
    T.ev(`playList([{id:"aaaaaaaaaaa",title:"Song One",artist:"Artist",durSec:200,source:"youtube"},{id:"bbbbbbbbbbb",title:"Song Two",artist:"Artist",durSec:100,source:"youtube"}],0)`);
    await until(() => T.logs().some((l) => /play ▶/.test(l)), 40000, "download-then-play");
    console.log(T.logs().filter((l) => /play /.test(l)).slice(-6).map((l) => "    " + l).join("\n"));
    check(T.ev("JSON.stringify(window.__dl)") === '["aaaaaaaaaaa"]', "the downloader was invoked once for the song");
    check(T.media.seen[T.media.seen.length - 1] === "file:///m/aaaaaaaaaaa.webm", "the downloaded file is what plays");
    check(T.logs().some((l) => /play ▶ “Song One”: step f downloaded file/.test(l)), "log names step f");
    check(T.ev("P.queue.length") === 2 && T.ev("P.idx") === 0, "queue kept (not replaced by the download)");
    check(T.toasts.filter((t) => /Downloading “Song One” to play/.test(t)).length === 1, "one progress toast");
    check(T.ev("!!inLib('aaaaaaaaaaa')"), "saved to the library");

    // total failure: three songs, nothing works anywhere, the download fails too
    T.ev("window.__dlFail = true; window.__dl = []");
    T.toasts.length = 0;
    let loads = 0;
    T.ev("loadCur = (function(o){return function(){window.__loads=(window.__loads||0)+1;return o.apply(this,arguments)}})(loadCur)");
    T.ev(`playList([{id:"ccccccccccc",title:"C1",artist:"X",durSec:100,source:"youtube"},{id:"ddddddddddd",title:"C2",artist:"X",durSec:100,source:"youtube"},{id:"eeeeeeeeeee",title:"C3",artist:"X",durSec:100,source:"youtube"}],0)`);
    await until(() => T.toasts.some((t) => /in a row/.test(t)), 60000, "the stop message");
    await new Promise((r) => setTimeout(r, 4000));
    loads = T.ev("window.__loads");
    const mine = T.toasts.filter((t) => /Can't play|in a row/.test(t));
    console.log(T.toasts.map((t) => "    toast: " + t).join("\n"));
    check(T.ev("JSON.stringify(window.__dl)") === '["ccccccccccc","ddddddddddd","eeeeeeeeeee"]', "download-then-play tried once per song");
    check(mine.length === 3, "exactly one message per failed song (" + mine.length + ")");
    check(/Can't play “C1”: YouTube is blocking playback right now \(Sign in to confirm you're not a bot\) — skipping/.test(mine[0]), "message carries the real reason");
    check(!T.toasts.some((t) => /^Failed: /.test(t)), "no extra downloader failure toasts");
    check(!T.toasts.some((t) => /Stream blocked/.test(t)), "no 'Stream blocked' toasts");
    check(T.ev("P.idx") === 2 && loads === 3, "advanced C1→C2→C3 and stopped (loads " + loads + ")");
    check(T.ev("!document.querySelector('#sheet.show .why7')"), "no blocking error sheet");
    check(T.errs.length === 0, "no JS errors (" + T.errs.slice(0, 2).join(" ; ") + ")");
    console.log("PASS v79_dl");
    T.close();
    process.exit(0);
  } catch (e) {
    console.log(e.message);
    console.log(T.logs().slice(-40).join("\n"));
    T.close();
    process.exit(1);
  }
})();
