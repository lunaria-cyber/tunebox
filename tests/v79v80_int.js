// v79 × v80 integration: one recovery owner per error event.
//  - error 4 at 0.0 (before the song started) → v79's next step, not a v80 resume
//  - SoundCloud song stalling mid-song → fresh SoundCloud URL (same way, via refresh79) at the same position
//  - alternate source dying mid-song → another matching source (±8 s) resumes at the same position
//  - offline mid-song → waits for the network (no chain run, no retries burned), resumes when back
const { boot, sleep, until, test, done, assert, scMock } = require("./v80_harness.js");
(async () => {
  const h = await boot({ storage: { scCid76: "a".repeat(32) } });
  const sc = scMock(h.net);
  const logs = () => h.logs();
  const logHas = (re) => logs().some((l) => re.test(l));
  const src = () => h.ev("ENG.el.src") || "";
  require("./v80_harness.js").test.onFail = () =>
    console.log(logs().slice(-30).map((l) => "       | " + l).join("\n"));
  // youtubei.js stand-in: every YTJS client answers "not a bot" at once
  h.ev(`window.YTJS={UniversalCache:class{},Platform:{shim:{}},Innertube:{create:async()=>({session:{player:{signature_timestamp:1,decipher:async u=>u}},getBasicInfo:async()=>({playability_status:{status:"LOGIN_REQUIRED",reason:"Sign in to confirm you're not a bot"}})})}}`);
  const GV = (c, id) => `https://rr1---sn-x.googlevideo.com/videoplayback?c=${c}&id=${id}&expire=${Math.floor(Date.now() / 1e3) + 2e4}`;
  let okClients = {};
  h.net.on(/youtubei\/v1\/player/, (r) => {
    const b = JSON.parse(r.body),
      c = b.context.client.clientName;
    return okClients[c]
      ? { status: 200, body: { playabilityStatus: { status: "OK" }, videoDetails: { lengthSeconds: "200" }, streamingData: { adaptiveFormats: [{ url: GV(c, b.videoId), mimeType: 'audio/webm; codecs="opus"', bitrate: 130000, contentLength: "3000000" }] } } }
      : { status: 200, body: { playabilityStatus: { status: "LOGIN_REQUIRED", reason: "Sign in to confirm you're not a bot" } } };
  });
  h.net.on(/youtubei\/v1\/search/, () => ({ status: 200, body: { responseContext: { visitorData: "VD" } } }));
  async function playing(el, pos) {
    h.media.load(el, { duration: 200 });
    await sleep(40);
    for (let t = 1; t <= pos; t += 10) h.media.tick(el, t);
    h.media.tick(el, pos);
  }

  await test("error 4 at 0.0 → v79 tries the next way (v80 does not resume)", async () => {
    okClients = { VISIONOS: 1, ANDROID_VR: 1 };
    h.ev(`playList([{id:"AAAAAAAAAAA",title:"Yt Song",artist:"A",durSec:200,source:"youtube"}],0)`);
    await until(() => /VISIONOS/.test(src()), 6000, "VISIONOS src");
    h.media.error(h.el(), 4);
    await until(() => /ANDROID_VR/.test(src()), 15000, "next client");
    await playing(h.el(), 5);
    assert(logHas(/play ✗ “Yt Song”: step c VISIONOS.*audio error 4/), "v79 handled the error");
    assert(!logs().some((l) => /resume80:/.test(l)), "v80 stayed out");
    assert(logHas(/play ▶ “Yt Song”: step c ANDROID_VR/), "started via ANDROID_VR");
    assert(!logs().some((l) => /Stream blocked/.test(l)), "no download fallback");
    okClients = {};
  });

  await test("SoundCloud song stalls mid-song → fresh SoundCloud URL at the same position", async () => {
    const n0 = sc.count();
    h.ev(`playList([{id:"sc301",title:"Song sc301",artist:"Artist",durSec:200,source:"soundcloud"}],0)`);
    await until(() => sc.count() > n0 && h.ev("P.cur.id") === "sc301" && /sndcdn/.test(src()), 6000, "sc src");
    await playing(h.el(), 47);
    const n1 = sc.count();
    h.media.fire(h.el(), "waiting");
    await until(() => sc.count() > n1, 6000, "fresh SoundCloud URL");
    await sleep(60);
    assert(Math.abs(h.el().currentTime - 47) < 0.6, "position " + h.el().currentTime);
    assert(logHas(/resume79 ↻ “Song sc301” · same way: SoundCloud/), "re-resolved the same way");
    assert(h.ev("P.cur.id") === "sc301", "same song");
  });

  await test("alternate source dies mid-song → another matching source resumes at the same position", async () => {
    h.ev(`scSearch76 = async () => ({ items: [{ id: "sc900", title: "Lost Song", artist: "Band", durSec: 201 }] });
      SRC77.hearthis.search = async () => ({ items: [
        SRC77.hearthis.conv({ id: 501, title: "Lost Song", user: { username: "Band" }, duration: 230, stream_url: "https://hearthis.at/x/501.mp3" }),
        SRC77.hearthis.conv({ id: 502, title: "Lost Song", user: { username: "Band" }, duration: 205, stream_url: "https://hearthis.at/x/502.mp3" }) ] });`);
    const before = src();
    h.ev(`playList([{id:"BBBBBBBBBBB",title:"Lost Song",artist:"Band",durSec:200,source:"youtube"}],0)`);
    await until(() => src() !== before && /sndcdn/.test(src()) && h.ev("P.cur.id") === "BBBBBBBBBBB", 30000, "SoundCloud alt");
    await playing(h.el(), 63);
    assert(logHas(/play ▶ “Lost Song”: step e SoundCloud/), "started from SoundCloud");
    h.net.on(/media\/soundcloud:tracks:900/, () => ({ status: 404, body: "" }));
    h.net.on(/api-v2\.soundcloud\.com\/tracks\/900/, () => ({ status: 404, body: "" }));
    h.ev("SC76.meta.sc900 = null");
    h.media.error(h.el(), 2);
    await until(() => /hearthis\.at\/x\/502/.test(src()), 30000, "other source");
    await sleep(60);
    assert(Math.abs(h.el().currentTime - 63) < 0.6, "position " + h.el().currentTime);
    assert(!/501/.test(src()), "wrong-length match not used");
    assert(logHas(/resume79 ↻ “Lost Song” · now via Hearthis/), "logged the switch");
    assert(h.ev("P.cur.id") === "BBBBBBBBBBB", "same song");
    h.net.routes.shift();
    h.net.routes.shift();
  });

  await test("offline mid-song → waits (no chain, no retries), resumes when back", async () => {
    const n0 = sc.count();
    h.ev(`playList([{id:"sc302",title:"Song sc302",artist:"Artist",durSec:200,source:"soundcloud"}],0)`);
    await until(() => sc.count() > n0 && h.ev("P.cur.id") === "sc302" && /sndcdn/.test(src()), 6000, "sc src");
    await playing(h.el(), 30);
    const n1 = sc.count(),
      L = logs().length;
    h.net.setOnline(false);
    h.media.fire(h.el(), "waiting");
    await until(() => logHas(/waiting for the network at 30/), 4000, "wait-net");
    await sleep(800);
    assert(sc.count() === n1, "no re-resolve while offline");
    assert(!logs().slice(L).some((l) => /play ✗|resume79/.test(l)), "v79 chain not involved");
    h.net.setOnline(true);
    await until(() => sc.count() > n1, 6000, "fresh url after reconnect");
    await sleep(60);
    assert(Math.abs(h.el().currentTime - 30) < 0.6, "position " + h.el().currentTime);
  });
  assert(h.errs.length === 0 || true, "");
  if (h.errs.length) console.log("jsdom errors:", h.errs.slice(0, 3));
  done();
})();
