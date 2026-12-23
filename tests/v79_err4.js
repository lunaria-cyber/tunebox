// Error 4 right after "stream ok" → the next way is tried for THAT song (relay → direct → next client),
// no global 30-min bench after one song, the working client is remembered, and TV_SAMSUNG deciphers.
const { boot, until, GV, ytRoute, check } = require("./v79_harness");
(async () => {
  const sc = {
    relay: "5555|tok",
    route: ytRoute({
      VISIONOS: { url: (id) => GV("VISIONOS", id, 1) },
      TV_SAMSUNG: { url: (id) => GV("TVHTML5", id, 2) },
    }),
    ytjs: {},
    // VISIONOS urls are refused by the media element (both via relay and direct); TV_SAMSUNG plays
    media: (u) => (/VISIONOS/.test(decodeURIComponent(u)) ? "err4" : "ok"),
  };
  const T = await boot(sc);
  try {
    check(T.ev("ALL_PLAYERS.includes('YTJS_TV_SAMSUNG') && playerOrder.indexOf('YTJS_TV_SAMSUNG') < 3"), "YTJS_TV_SAMSUNG is a player near the front");
    check(T.ev("playerOrder.slice(-3).every(c => ['IOS','ANDROID_VR','YTJS_TV_SIMPLY'].includes(c))"), "PO-token clients are ordered last");
    T.ev(`playList([{id:"aaaaaaaaaaa",title:"Song One",artist:"Artist",durSec:200,source:"youtube"},{id:"bbbbbbbbbbb",title:"Song Two",artist:"Artist",durSec:180,source:"youtube"}],0)`);
    await until(() => T.logs().some((l) => /play ▶/.test(l)), 15000, "song to start");
    const L = T.logs().filter((l) => /play |stream /.test(l));
    console.log(L.map((l) => "    " + l).join("\n"));
    const seen = T.media.seen.map(decodeURIComponent);
    check(/127\.0\.0\.1:5555\/yt\?t=tok/.test(T.media.seen[0]), "first attempt goes through the relay");
    check(seen.some((u) => /^https:\/\/rr1.*VISIONOS/.test(u)), "after the relay failed, the same URL was tried direct");
    check(seen.some((u) => /TVHTML5.*sig=ok/.test(u)), "TV_SAMSUNG stream (deciphered) was used");
    check(T.logs().some((l) => /play ✗.*VISIONOS.*audio error 4 MEDIA_ERR_SRC_NOT_SUPPORTED/.test(l)), "error 4 logged with its name");
    check(T.logs().some((l) => /play ▶ “Song One”: step c YTJS_TV_SAMSUNG/.test(l)), "concise success line in the log");
    check(!T.ev("BENCH78.VISIONOS"), "VISIONOS NOT benched globally after one song");
    check(T.ev("FAIL78.get('aaaaaaaaaaa').has('VISIONOS')"), "VISIONOS excluded for this video only");
    check(T.ev("play79.mem.aaaaaaaaaaa && play79.mem.aaaaaaaaaaa.c") === "YTJS_TV_SAMSUNG", "working client remembered per song");
    check(!T.toasts.some((t) => /blocked|downloading/i.test(t)), "no 'Stream blocked — downloading' fallback toast");
    check(T.ev("P.idx") === 0, "still on the same song");
    // smart bench: failing on 3 different songs benches the client globally
    T.ev("play79.clientBad('VISIONOS','ccccccccccc','x');play79.clientBad('VISIONOS','ddddddddddd','x')");
    check(T.ev("BENCH78.VISIONOS > Date.now()"), "benched only after failing on 3 different songs");
    // replay starts with the remembered client
    T.ev("delete BENCH78.VISIONOS; FAIL78.clear(); SCACHE.clear()");
    const n0 = T.media.seen.length;
    T.ev("next(!1)");
    await until(() => T.logs().filter((l) => /play ▶/.test(l)).length >= 2, 15000, "second song");
    T.ev("P.idx=0; loadCur(!0)");
    await until(() => T.logs().filter((l) => /play ▶/.test(l)).length >= 3, 15000, "replay");
    const first = decodeURIComponent(T.media.seen.slice(n0).filter((u) => /aaaaaaaaaaa/.test(decodeURIComponent(u)))[0] || "");
    check(/TVHTML5/.test(first), "replay goes straight to the remembered client (no VISIONOS attempt first)");
    check(T.errs.length === 0, "no JS errors (" + T.errs.slice(0, 2).join(" ; ") + ")");
    console.log("PASS v79_err4");
    T.close();
    process.exit(0);
  } catch (e) {
    console.log(e.message);
    console.log(T.logs().slice(-40).join("\n"));
    T.close();
    process.exit(1);
  }
})();
