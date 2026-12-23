// Every YouTube way fails → the same recording is found on another service (title+artist+length ±8 s,
// covers rejected) and played; replay starts there. A non-YouTube song whose own resolver fails falls back
// to a YouTube match.
const { boot, until, GV, ytRoute, check } = require("./v79_harness");
(async () => {
  const sc = {
    relay: "",
    route: ytRoute({}), // every innertube client: "Sign in to confirm you're not a bot"; mirrors: offline
    ytjs: {},
    media: () => "ok",
  };
  const T = await boot(sc);
  try {
    T.ev(`scSearch76 = async (q) => { window.__scq = q; return { items: [
      {id:"sc1", title:"Song One (Cover)", artist:"Artist", durSec:200},
      {id:"sc2", title:"Song One", artist:"Artist", durSec:230},
      {id:"sc3", title:"Song One", artist:"Other Guy", durSec:200},
      {id:"sc4", title:"Song One (Sped Up)", artist:"Artist", durSec:201},
      {id:"sc5", title:"Song One", artist:"Artist", durSec:205},
      {id:"sc6", title:"Song One", artist:"Artist", durSec:200, preview76:true}
    ]}};
    scStreams76 = async (id) => { window.__scs = (window.__scs||[]).concat(id); return [{src:"SOUNDCLOUD", url:"https://cf-media.sndcdn.com/"+id+".mp3", mime:"audio/mpeg", ext:"mp3", ua:"x", len:0}] };`);
    T.ev(`playList([{id:"aaaaaaaaaaa",title:"Song One (Official Video)",artist:"Artist - Topic",durSec:200,source:"youtube"},{id:"bbbbbbbbbbb",title:"B",artist:"X",durSec:100}],0)`);
    await until(() => T.logs().some((l) => /play ▶/.test(l)), 40000, "song to start");
    console.log(T.logs().filter((l) => /play /.test(l)).map((l) => "    " + l).join("\n"));
    check(T.ev("window.__scq") === "Artist Song One", "searched other services with cleaned artist + title");
    check(T.ev("JSON.stringify(window.__scs)") === '["sc5"]', "picked the right recording (not cover / wrong length / other artist / sped up / preview)");
    check(T.media.seen.length === 1 && /sndcdn\.com\/sc5/.test(T.media.seen[0]), "played the SoundCloud stream");
    check(T.logs().some((l) => /play ▶ “Song One \(Official Video\)”: step e SoundCloud/.test(l)), "log says which source played");
    check(T.toasts.filter((t) => /from SoundCloud/.test(t)).length === 1, "exactly one toast naming the source");
    check(T.ev("P.cur.id") === "aaaaaaaaaaa" && T.ev("P.idx") === 0, "song identity kept");
    check(T.ev("play79.mem.aaaaaaaaaaa.k") === "alt", "remembered that the other source worked");
    // replay → straight to the remembered SoundCloud track
    T.ev("window.__scs=[]; loadCur(!0)");
    await until(() => T.logs().filter((l) => /play ▶/.test(l)).length >= 2, 15000, "replay");
    check(T.logs().filter((l) => /play ▶/.test(l)).pop().includes("step m"), "replay starts at the remembered source");
    // match79 duration filter unit checks
    const w = { title: "Song One", artist: "Artist", raw: "Song One", durSec: 200 };
    T.w.__w = w;
    check(T.ev("!!play79.match(__w,{id:'x',title:'Song One',artist:'Artist',durSec:208})"), "±8 s accepted");
    check(T.ev("!play79.match(__w,{id:'x',title:'Song One',artist:'Artist',durSec:209})"), "9 s off rejected");
    check(T.ev("!play79.match(__w,{id:'x',title:'Song One - Live at Wembley',artist:'Artist',durSec:200})"), "live rejected");
    T.w.__w2 = { title: "Song One (Live)", artist: "Artist", raw: "Song One (Live)", durSec: 200 };
    check(T.ev("!!play79.match(__w2,{id:'x',title:'Song One (Live)',artist:'Artist',durSec:200})"), "live accepted when the original is live");

    // non-YouTube song: SoundCloud resolver fails → YouTube match plays
    T.ev(`scStreams76 = async () => { throw new Error("SoundCloud only gives a 30-second preview of this track (Go+)") };
      findOnYouTube = async (t) => ({ id: "yyyyyyyyyyy", title: t.title, artist: t.artist, durSec: 181 });`);
    sc.route = ytRoute({ VISIONOS: { url: (id) => GV("VISIONOS", id, 3) } });
    T.ev(`playList([{id:"sc777",title:"Cloud Song",artist:"Cloud Artist",durSec:180,source:"soundcloud"}],0)`);
    await until(() => T.logs().filter((l) => /play ▶/.test(l)).length >= 3, 30000, "sc song");
    const last = T.logs().filter((l) => /play /.test(l)).slice(-4);
    console.log(last.map((l) => "    " + l).join("\n"));
    check(/play ▶ “Cloud Song”: step c VISIONOS/.test(last[last.length - 1]), "non-YouTube song fell back to a YouTube match");
    check(/yyyyyyyyyyy/.test(decodeURIComponent(T.media.seen[T.media.seen.length - 1])), "played the matched YouTube video");
    check(T.errs.length === 0, "no JS errors (" + T.errs.slice(0, 2).join(" ; ") + ")");
    console.log("PASS v79_alt");
    T.close();
    process.exit(0);
  } catch (e) {
    console.log(e.message);
    console.log(T.logs().slice(-40).join("\n"));
    T.close();
    process.exit(1);
  }
})();
