// v79 — starting a song can't fail: a guaranteed, ordered fallback chain per song.
// (a) local file → (b) cached stream → (c) YouTube clients raced 2-at-a-time, each via the relay then direct
// → (d) Invidious/Piped proxied audio → (e) the same recording on other services → (f) download, then play
// → (g) one clear message and move on. Errors before the first "playing" advance the chain for THIS song only;
// clients are benched globally only after failing on several different songs.

// ---- 1. TV_SAMSUNG client (TVHTML5 as a Samsung Tizen TV; formats are ciphered → deciphered with youtubei.js' player)
CLIENTS.TV_SAMSUNG = {
  host: "www.youtube.com",
  num: 7,
  ua: "Mozilla/5.0 (SMART-TV; LINUX; Tizen 7.0) AppleWebKit/537.36 (KHTML, like Gecko) 94.0.4606.31/7.0 TV Safari/537.36",
  ctx: {
    clientName: "TVHTML5",
    clientVersion: "5.20260707",
    deviceMake: "Samsung",
    deviceModel: "UKS9800",
    osName: "Tizen",
    osVersion: "7.0",
  },
};
ALL_PLAYERS.includes("YTJS_TV_SAMSUNG") || ALL_PLAYERS.splice(1, 0, "YTJS_TV_SAMSUNG");
SAFE78.includes("YTJS_TV_SAMSUNG") || SAFE78.splice(1, 0, "YTJS_TV_SAMSUNG");
// clients that need a GVS PO token (which Tunebox can't mint) go last; they mostly answer "not a bot"/ciphered-only
const LATE79 = ["IOS", "ANDROID_VR", "YTJS_TV_SIMPLY"];
order78 = function (e, r) {
  const t = Date.now(),
    ok = (c) => !(BENCH78[c] > t || (r && r.has(c))),
    n = e
      .filter((c) => SAFE78.includes(c))
      .concat(
        e.filter((c) => !SAFE78.includes(c) && !LATE79.includes(c)),
        e.filter((c) => LATE79.includes(c)),
      ),
    s = n.filter(ok);
  return s.length ? s.concat(n.filter((c) => !ok(c))) : n;
};
window.order78 = order78;
(() => {
  let e = playerOrder.filter((c) => ALL_PLAYERS.includes(c));
  ALL_PLAYERS.forEach((c) => e.includes(c) || e.push(c));
  if (!load("tvs79", !1)) {
    e = e.filter((c) => "YTJS_TV_SAMSUNG" !== c);
    e.splice(Math.min(1, e.length), 0, "YTJS_TV_SAMSUNG");
    save("tvs79", !0);
  }
  playerOrder = order78(e);
  save("playerOrder3", playerOrder);
})();
async function viaTvSamsung79(t) {
  const e = await ytjs(),
    i = e.session && e.session.player;
  if (!i) throw new Error("no player script");
  await withTimeout(ensureVisitor(), 4e3, "visitor").catch(() => {});
  const s = await yt(
      "player",
      {
        videoId: t,
        contentCheckOk: !0,
        racyCheckOk: !0,
        playbackContext: {
          contentPlaybackContext: {
            html5Preference: "HTML5_PREF_WANTS",
            signatureTimestamp: i.signature_timestamp || i.sts || void 0,
          },
        },
      },
      "TV_SAMSUNG",
    ),
    n = s.playabilityStatus || {};
  if ("OK" !== n.status) throw new Error(n.reason || n.status || "unplayable");
  const r = s.streamingData;
  if (!r) throw new Error("no streaming data");
  const fm = (f, p) => ({
      f,
      url: null,
      mime: f.mimeType || "",
      bitrate: f.bitrate || 0,
      len: +f.contentLength || 0,
      itag: f.itag,
      drc: !!f.isDrc,
      height: f.height || 0,
      dub: !(!f.audioTrack || !1 !== f.audioTrack.audioIsDefault),
      loud: f.loudnessDb,
      progressive: p || void 0,
    }),
    a = (r.adaptiveFormats || []).map((f) => fm(f)).concat((r.formats || []).map((f) => fm(f, !0))),
    resolve = async (f) => (
      f.url || (f.url = await i.decipher(f.f.url, f.f.signatureCipher, f.f.cipher)),
      f.url
    ),
    o = pickAudio(a);
  o && (await resolve(o));
  const l = s.videoDetails || {};
  return {
    src: "YTJS_TV_SAMSUNG",
    url: o && o.url,
    mime: o && o.mime,
    len: o && o.len,
    ranged: "param",
    ua: CLIENTS.TV_SAMSUNG.ua,
    loud:
      (s.playerConfig && s.playerConfig.audioConfig && s.playerConfig.audioConfig.loudnessDb) ??
      (o && o.loud),
    all: a,
    resolve,
    noAudio: !o,
    details: { title: l.title, author: l.author, durSec: +l.lengthSeconds || 0 },
  };
}
const _viaYtjs79 = viaYtjs;
((viaYtjs = function (t, e) {
  return "TV_SAMSUNG" === e ? viaTvSamsung79(t) : _viaYtjs79.apply(this, arguments);
}),
  (window.viaYtjs = viaYtjs));

// ---- 3. smarter benching: per video first, globally only after failing on 3 different songs within 20 min
const CF79 = {},
  BN79 = {};
function clientBad79(c, vid, why) {
  if (!ALL_PLAYERS.includes(c)) return;
  const t = Date.now();
  if (vid) {
    const s = FAIL78.get(vid) || new Set();
    (s.add(c), FAIL78.set(vid, s));
  }
  const l = (CF79[c] = (CF79[c] || []).filter((x) => t - x.at < 12e5 && x.id !== vid));
  if ((l.push({ id: vid, at: t }), l.length >= 3)) {
    const n = (BN79[c] = (BN79[c] || 0) + 1),
      m = n > 1 ? 30 : 10;
    ((BENCH78[c] = t + 6e4 * m),
      (CF79[c] = []),
      log("client", c, "benched", m, "min · failed on 3 different songs (" + why + ")"));
  }
}
function clientOk79(c) {
  ((CF79[c] = []), (BN79[c] = 0), delete BENCH78[c]);
}
streamRefused78 = function (e) {
  const r = e && e._s;
  if (!r || !r.src || !isSongId(e.id) || startPhase79(e)) return;
  (log("stream refused via", r.src, "· song", e.id), clientBad79(r.src, e.id, "audio error"));
  try {
    dropStream(e.id);
  } catch (e) {}
};

// ---- relay vs direct: learnt, not assumed (relay is untested on real YouTube)
let RB79 = +load("relayBad79", 0) || 0;
const relayBad79 = () => Date.now() < RB79;
function relayVerdict79(e) {
  const t = e ? Date.now() + 18e5 : 0;
  t !== RB79 &&
    ((RB79 = t),
    save("relayBad79", t),
    log(e ? "relay failed where direct worked · going direct for 30 min" : "relay works"));
}
const relayable79 = (u) =>
  !1 !== prefs.relay78 && /^https:\/\/[^/]+\.googlevideo\.com\//.test(u || "") && !!relay78();

// ---- session state
const PLAY79 = { S: null, loading: 0, autoplay: !1, streak: 0, lastFail: 0 },
  MEM79 = load("play79mem", {}),
  MEDIAERR79 = [
    "",
    "MEDIA_ERR_ABORTED",
    "MEDIA_ERR_NETWORK",
    "MEDIA_ERR_DECODE",
    "MEDIA_ERR_SRC_NOT_SUPPORTED",
  ],
  VAR79 = [
    "live",
    "cover",
    "remix",
    "karaoke",
    "instrumental",
    "sped",
    "slowed",
    "reverb",
    "nightcore",
    "8d",
    "acoustic",
    "mashup",
    "edit",
    "boosted",
    "extended",
    "loop",
    "reaction",
    "tutorial",
    "demo",
    "acapella",
    "cappella",
    "chipmunk",
  ];
const title79 = (s) => "“" + String((s && s.title) || (s && s.id) || "?").slice(0, 60) + "”",
  chainable79 = (s) => !!s && !s.file && !s.live && !s.direct && !s.podGuid && !s.scanner && isDlId(s.id),
  startPhase79 = (s) => {
    const S = PLAY79.S;
    return !!S && S.song === s && !S.playing && !S.done && !S.dead;
  },
  label79 = (c) => (c ? c.label + (c.relay79 ? " via " + c.mode : "") : "?");
function memKey79(s) {
  return s.altOf || s.id;
}
function mem79(s) {
  const k = memKey79(s),
    m = MEM79[k];
  return m && Date.now() - m.at > ("alt" === m.k ? 30 : 3) * 864e5 ? (delete MEM79[k], null) : m || null;
}
function remember79(s, c) {
  const k = memKey79(s);
  let m = null;
  ("yt" === c.kind
    ? (m = { k: "yt", c: c.src })
    : "mirror" === c.kind
      ? (m = { k: "mirror" })
      : ("alt" !== c.kind && "altyt" !== c.kind) || !c.alt79 || (m = { k: "alt", alt: c.alt79 }),
    m ? ((m.at = Date.now()), (MEM79[k] = m)) : delete MEM79[k]);
  const ks = Object.keys(MEM79);
  (ks.length > 1500 && ks.slice(0, ks.length - 1200).forEach((x) => delete MEM79[x]),
    save("play79mem", MEM79));
}
function toast79(S, e, t) {
  S.toasted || ((S.toasted = !0), toast(e, t));
}
function status79(S, e) {
  if (P.cur === S.song && !S.dead)
    try {
      setStatus(e);
    } catch (e) {}
}
function want79(s) {
  const e =
    "youtube" === (s.source || "youtube") && isSongId(s.id)
      ? splitArtistTitle(s)
      : {
          title: cleanTitle(s.title),
          artist: String(s.artist || "")
            .split(/,| & | x /i)[0]
            .trim(),
        };
  return {
    title: e.title || s.title || "",
    artist: e.artist || "",
    raw: (s.title || "") + " " + (s.album || ""),
    durSec: s.durSec || parseDur(s.duration) || 0,
  };
}
const durOk79 = (w, d) => !w.durSec || !d || Math.abs(d - w.durSec) <= 8;
function match79(w, it) {
  if (!it || !it.id || !it.title || it.preview76) return null;
  const pad = (x) => " " + x + " ",
    ct = norm(cleanTitle(it.title)),
    ca = norm(it.artist || ""),
    hay = pad(ct + " " + ca),
    wt = norm(w.title)
      .split(" ")
      .filter((x) => x.length > 1 || /\d/.test(x));
  if (!wt.length) return null;
  const hit = wt.filter((x) => hay.includes(pad(x))).length / wt.length;
  if (hit < 0.8) return null;
  const known = pad(norm(w.title + " " + w.artist)),
    extra = ct.split(" ").filter((x) => x.length > 1 && !known.includes(pad(x))).length;
  if (extra > 3) return null;
  const raw = pad(norm(w.raw));
  for (const b of VAR79) if (hay.includes(pad(b)) && !raw.includes(pad(b))) return null;
  const wa = norm(w.artist),
    aOk = !!wa && (hay.includes(pad(wa)) || hay.includes(wa) || (ca.length > 2 && wa.includes(ca)));
  if (wa && !aOk) return null;
  if (!wa && hit < 1) return null;
  const d = it.durSec || 0;
  if (w.durSec && d && Math.abs(d - w.durSec) > 8) return null;
  return {
    it,
    needDur: !(!w.durSec || d),
    sc: 60 * hit + (aOk ? 30 : 0) + (w.durSec && d ? 10 - Math.abs(d - w.durSec) : 0) - 3 * extra,
  };
}

// ---- generic race: run tasks `par` at a time (growing by 1 every `hedge` ms up to `max`), yield successes as they land
async function* race79(S, tasks, o) {
  const end = Date.now() + (o.deadline || 15e3),
    done = [];
  let i = 0,
    par = o.par || 2,
    live = 0,
    wake = null,
    hT = 0,
    got = !1;
  const ping = () => {
      const w = wake;
      ((wake = null), w && w());
    },
    launch = () => {
      for (; live < par && i < tasks.length && !S.dead && Date.now() < end;) {
        const t = tasks[i++],
          t0 = Date.now();
        (live++,
          withTimeout(Promise.resolve().then(t.run), t.ms || 8e3, t.label)
            .then(
              (v) => ({ t, v, ms: Date.now() - t0 }),
              (e) => ({ t, e, ms: Date.now() - t0 }),
            )
            .then((r) => {
              (live--, done.push(r), ping());
            }));
      }
    },
    hedge = () => {
      !got && par < (o.max || par) && (par++, launch(), (hT = setTimeout(hedge, o.hedge)));
    };
  (launch(), o.hedge && (hT = setTimeout(hedge, o.hedge)));
  try {
    for (; !S.dead;) {
      if (!done.length) {
        if (!live && (launch(), !live)) break;
        const left = end - Date.now() + 500;
        if (left <= 0) {
          (S.errs.push(o.tag + ": gave up waiting"),
            log("play ·", o.tag, "gave up waiting on", live, "slow answers"));
          break;
        }
        let tm;
        await new Promise((r) => {
          ((wake = r), (tm = setTimeout(r, left)));
        });
        clearTimeout(tm);
        continue;
      }
      const r = done.shift();
      if (r.e) {
        const m = String((r.e && r.e.message) || r.e);
        (S.errs.push(r.t.label + ": " + m),
          log("play ·", r.t.label, "→", m, r.ms + "ms"),
          o.onErr && o.onErr(r, m),
          launch());
        continue;
      }
      ((got = !0), yield r, launch());
    }
  } finally {
    clearTimeout(hT);
  }
}
// one resolved stream → candidates: through the relay and/or direct (relay first unless it was seen failing)
function* modes79(v, b) {
  const r = relayable79(v.url),
    ms = r ? (relayBad79() ? ["direct", "relay"] : ["relay", "direct"]) : ["direct"];
  for (let i = 0; i < ms.length; i++)
    yield Object.assign({}, v, b, {
      _79: !0,
      mode: ms[i],
      relay79: r,
      direct79: "direct" === ms[i],
      last79: i === ms.length - 1,
    });
}
const viaClient79 = async (vid, c) => {
  const v = c.startsWith("YTJS_") ? await viaYtjs(vid, c.slice(5)) : await viaInnertube(vid, c);
  if (!v || v.noAudio || !v.url) throw new Error("no direct audio");
  return v;
};
async function* ytRace79(S, vid, prefer, b, o) {
  await withTimeout(ensureVisitor(), 4e3, "visitor").catch(() => {});
  let ord = order78(playerOrder.slice(), FAIL78.get(vid));
  const pre = !!prefer && ord.includes(prefer);
  pre && (ord = [prefer].concat(ord.filter((c) => c !== prefer)));
  const tasks = ord.map((c) => ({
    label: c,
    ms: c.startsWith("YTJS_") ? (ytjsP ? 9e3 : 16e3) : 7e3,
    run: () => viaClient79(vid, c),
  }));
  for await (const r of race79(
    S,
    tasks,
    Object.assign(
      {
        par: pre ? 1 : 2,
        max: 3,
        hedge: pre ? 1500 : 2500,
        deadline: 16e3,
        tag: "YouTube",
        onErr: (r, m) =>
          /bot|sign in|cipher|po.?token|login_required|429|captcha/i.test(m) &&
          clientBad79(r.t.label, vid, m.slice(0, 40)),
      },
      o,
    ),
  )) {
    const v = bestForPlay(r.v);
    try {
      (SCACHE.set(vid, { s: v, exp: urlExpiry(v.url) }),
        SCACHE.size > 60 && SCACHE.delete(SCACHE.keys().next().value));
    } catch (e) {}
    (log("play · stream ok via", r.t.label, r.ms + "ms"),
      yield* modes79(v, Object.assign({ kind: "yt", src: r.t.label, vid, label: r.t.label }, b)));
  }
}
async function* mirrors79(S, vid, b) {
  let inv = [];
  try {
    inv = await withTimeout(invidiousInstances(), 5e3, "mirror list");
  } catch (e) {
    S.errs.push("mirrors: " + e.message);
  }
  const pip = (prefs.piped || "")
      .split(/[\s,]+/)
      .filter((u) => /^https?:\/\//.test(u))
      .map((u) => u.replace(/\/+$/, "")),
    host = (u) => u.replace(/^https?:\/\//, ""),
    tasks = [];
  for (let i = 0; i < Math.max(inv.length, pip.length); i++)
    (inv[i] && tasks.push({ label: "inv " + host(inv[i]), ms: 7e3, run: () => viaInvidious(vid, inv[i]) }),
      pip[i] && tasks.push({ label: "piped " + host(pip[i]), ms: 7e3, run: () => viaPiped(vid, pip[i]) }));
  if (!tasks.length) throw new Error("no mirrors configured");
  for await (const r of race79(S, tasks, { par: 3, deadline: 14e3, tag: "mirrors" }))
    yield* modes79(r.v, Object.assign({ kind: "mirror", src: r.v.src, vid, label: r.t.label }, b));
}
async function* own79(S, id, name) {
  const e = [],
    v = await withTimeout(_fastStream79(id, e), 25e3, name);
  if (!v || !v.url) throw (typed79(name, e.join(" ")), new Error(e.join(" | ") || "no stream"));
  yield Object.assign({}, v, {
    _79: !0,
    kind: "own",
    src: v.src || name,
    label: name,
    direct79: !0,
    last79: !0,
  });
}
async function* altId79(S, alt) {
  if (isSongId(alt.id))
    return void (yield* ytRace79(
      S,
      alt.id,
      null,
      { kind: "altyt", alt79: alt, label: "YouTube " + alt.id },
      { deadline: 10e3 },
    ));
  const e = [],
    v = await withTimeout(_fastStream79(alt.id, e), 12e3, alt.n);
  if (!v || !v.url) throw new Error(e.join(" | ") || "no stream");
  yield Object.assign({}, v, {
    _79: !0,
    kind: "alt",
    src: alt.n,
    alt79: alt,
    label: alt.n + " " + alt.id,
    direct79: !0,
    last79: !0,
  });
}
// typed resolver failures (v76/v77/v80 append "[code]")
const SKIP79 = /\[(preview_only|paywalled|encrypted|no_stream|not_found|geo)\]/,
  RL79 = {};
function typed79(name, msg) {
  /\[rate_limited\]/.test(msg || "") &&
    ((RL79[name] = Date.now() + 12e4), log("play ·", name, "is rate-limiting · resting it 2 min"));
}
const rested79 = (name) => RL79[name] > Date.now();
function altSources79(own) {
  const e = [];
  "soundcloud" !== own &&
    !rested79("SoundCloud") &&
    "function" == typeof scSearch76 &&
    e.push(["soundcloud", "SoundCloud", (q) => scSearch76(q)]);
  for (const k of Object.keys(SRC77))
    "youtube" === k ||
      "soundcloud" === k ||
      k === own ||
      rested79(SRC77[k].name) ||
      !SRC77[k].search ||
      !connected77(k) ||
      e.push([k, SRC77[k].name, (q) => SRC77[k].search(q)]);
  return e;
}
async function* alt79(S, own) {
  const s = S.song,
    w = want79(s);
  if (!w.title) throw new Error("no title to search for");
  // e1 · another YouTube upload, only when this upload itself is the problem (unavailable/age/region)
  if (
    isSongId(s.id) &&
    S.errs.some((e) =>
      /unavailable|private|removed|not available|copyright|age|inappropriate|country/i.test(e),
    )
  ) {
    const l = await withTimeout(otherUpload71(s, [s.id], !1), 8e3, "other uploads").catch(() => []);
    for (const c of l.filter((c) => durOk79(w, c.durSec)).slice(0, 2))
      yield* ytRace79(
        S,
        c.id,
        null,
        { kind: "altyt", alt79: { id: c.id, n: "YouTube" }, label: "other upload " + c.id },
        { deadline: 9e3 },
      );
  }
  // e2 · the same recording on other services
  const srcs = altSources79(own);
  if (!srcs.length) throw new Error("no other services available");
  status79(S, "LOOKING ON OTHER SERVICES…");
  const q = (w.artist ? w.artist + " " : "") + w.title,
    lists = await Promise.all(
      srcs.map(([k, n, f]) =>
        withTimeout(
          Promise.resolve().then(() => f(q)),
          8e3,
          n + " search",
        ).then(
          (r) => ((r && r.items) || []).map((it) => ({ it, k, n })),
          (e) => (S.errs.push(n + " search: " + e.message), []),
        ),
      ),
    ),
    m = [];
  for (const x of [].concat(...lists)) {
    const r = match79(w, x.it);
    r && m.push(Object.assign(r, { k: x.k, n: x.n }));
  }
  // Bandcamp search has no durations: read the track page for the best few
  for (const r of m.filter((r) => r.needDur && "bandcamp" === r.k).slice(0, 3))
    try {
      const u = (meta77(r.it.id) || {}).u,
        t = u && (await withTimeout(SRC77.bandcamp.tralbum(u), 6e3, "Bandcamp page")),
        f = t && t.items.find((x) => x.id === r.it.id);
      f && f.durSec && ((r.it.durSec = f.durSec), (r.needDur = !durOk79(w, f.durSec)));
    } catch (e) {}
  const ok = m.filter((r) => !r.needDur).sort((a, b) => b.sc - a.sc);
  if (
    (log(
      "play · other services:",
      m.length,
      "matches,",
      ok.length,
      "with the right length",
      ok[0] ? "· best " + ok[0].n + " “" + ok[0].it.title + "” " + fmt(ok[0].it.durSec) : "",
    ),
    !ok.length)
  )
    throw new Error("no matching recording on " + srcs.map((x) => x[1]).join(", "));
  for (const r of ok.slice(0, 4))
    try {
      const e = [],
        v = await withTimeout(_fastStream79(r.it.id, e), 12e3, r.n);
      if (!v || !v.url) throw new Error(e.join(" | ") || "no stream");
      yield Object.assign({}, v, {
        _79: !0,
        kind: "alt",
        src: r.n,
        alt79: { id: r.it.id, n: r.n },
        label: r.n + " “" + String(r.it.title).slice(0, 40) + "”",
        direct79: !0,
        last79: !0,
      });
    } catch (e) {
      (S.errs.push(r.n + ": " + e.message), log("play ·", r.n, "→", e.message), typed79(r.n, e.message));
      if (rested79(r.n)) break;
    }
}
async function* ytMatch79(S) {
  const w = want79(S.song),
    m = await withTimeout(
      findOnYouTube({ title: w.title, artist: w.artist, durSec: w.durSec }),
      9e3,
      "YouTube search",
    );
  if (!m || !isSongId(m.id)) throw new Error("no YouTube match");
  if (!durOk79(w, m.durSec)) throw new Error("YouTube match has the wrong length (" + fmt(m.durSec) + ")");
  const b = { kind: "altyt", alt79: { id: m.id, n: "YouTube" } };
  (yield* ytRace79(S, m.id, null, Object.assign({}, b), { deadline: 12e3 }),
    yield* mirrors79(S, m.id, Object.assign({}, b)));
}
const DL79 = { ms: 18e4 },
  QUIET79 = new Set();
// the chain shows one message per song: silence the downloader's own "Failed: …" toast for downloads it started
const _toast79 = toast;
toast = function (e, t) {
  if (
    "string" == typeof e &&
    /^Failed: /.test(e) &&
    [...QUIET79].some((x) => e.startsWith("Failed: " + x + " — "))
  )
    return void log("(quiet)", e);
  return _toast79.apply(this, arguments);
};
async function* dl79(S) {
  const s = S.song;
  if (!hasNative) throw new Error("downloads need the Tunebox app");
  if (prefs.wifiOnly && Native.isMetered()) throw new Error("downloads wait for Wi-Fi (setting)");
  let lib = inLib(s.id);
  if (!lib || !lib.file) {
    (toast79(S, "Downloading " + title79(s) + " to play it — streaming didn't work", 3500),
      status79(S, "DOWNLOADING TO PLAY…"));
    const it = {};
    (Object.keys(s).forEach((k) => "_" === k[0] || "streamUrl" === k || (it[k] = s[k])),
      QUIET79.add(s.title || "track"));
    const job = enqueue(it, { front: !0 }),
      key = job ? job.key : s.id,
      t0 = Date.now();
    let pct = -1;
    try {
      for (;;) {
        if (S.dead || P.cur !== s) return;
        if (((lib = inLib((job && job.item.id) || s.id)), lib && lib.file)) break;
        const j = jobFor(key);
        if (!j) throw new Error("download was cancelled");
        if ("failed" === j.state) throw new Error(j.error || "download failed");
        j.pct !== pct && ((pct = j.pct), status79(S, "DOWNLOADING TO PLAY · " + (pct || 0) + "%"));
        if (Date.now() - t0 > DL79.ms) throw new Error("download is slow — it will finish in Transfers");
        await sleep(400);
      }
    } finally {
      setTimeout(() => QUIET79.delete(s.title || "track"), 1e3);
    }
  }
  yield {
    _79: !0,
    kind: "dl",
    src: "DOWNLOAD",
    label: "downloaded file",
    url: "file://" + lib.file,
    loud: lib.loud,
    direct79: !0,
    last79: !0,
    lib79: lib,
  };
}
async function* cands79(S) {
  const s = S.song,
    id = s.id,
    m = mem79(s),
    steps = [];
  if (
    (m && "alt" === m.k && m.alt && steps.push(["m", "remembered " + m.alt.n, () => altId79(S, m.alt)]),
    isSongId(id))
  ) {
    steps.push([
      "b",
      "cached stream",
      async function* () {
        const v = cachedStream(id);
        v &&
          v.url &&
          (yield* modes79(v, {
            kind: ALL_PLAYERS.includes(v.src) ? "yt" : "mirror",
            src: v.src,
            vid: id,
            label: "cached " + v.src,
          }));
      },
    ]);
    const vids = [];
    (prefs.albumAudio && "undefined" != typeof CP18 && CP18[id] && vids.push(CP18[id]), vids.push(id));
    const y = [
        "c",
        "YouTube",
        async function* () {
          for (const v of vids) yield* ytRace79(S, v, m && "yt" === m.k ? m.c : null, {}, {});
        },
      ],
      d = [
        "d",
        "mirrors",
        async function* () {
          (status79(S, "TRYING BACKUP SERVERS…"), yield* mirrors79(S, id, {}));
        },
      ];
    (m && "mirror" === m.k ? steps.push(d, y) : steps.push(y, d),
      !1 !== prefs.altPlay79 && steps.push(["e", "other sources", () => alt79(S, null)]));
  } else {
    const k = srcOfId77(id) || (/^sc\d/.test(id) ? "soundcloud" : ""),
      n = (SRC77[k] && SRC77[k].name) || k || "source";
    (steps.push(["a", n, () => own79(S, id, n)]),
      steps.push(["c", "YouTube match", () => ytMatch79(S)]),
      !1 !== prefs.altPlay79 && steps.push(["e", "other sources", () => alt79(S, k)]));
  }
  if (S.mid) {
    const e = steps.findIndex((x) => "e" === x[0]);
    (S.midAlt && e > 0 && steps.unshift(steps.splice(e, 1)[0]),
      S.skipKinds && steps.splice(0, steps.length, ...steps.filter((x) => !S.skipKinds.includes(x[0]))));
  } else steps.push(["f", "download", () => dl79(S)]);
  for (const [k, n, g] of steps) {
    if (S.dead) return;
    // offline (browser says so, or a resolver reported a typed "[offline]" failure): network steps can't help
    if (!1 === navigator.onLine || S.errs.some((e) => /\[offline\]/.test(e))) {
      (S.errs.push("offline: no connection"), log("play · offline · skipping the remaining steps"));
      return;
    }
    S.step = k;
    const t0 = Date.now();
    let c = 0;
    try {
      for await (const x of g()) {
        if (S.dead) return;
        (c++, (x.step = k), yield x);
      }
    } catch (e) {
      (S.errs.push(n + ": " + e.message), log("play · step", k, n, "→", e.message));
    }
    c || log("play · step", k, n, "gave nothing", Date.now() - t0 + "ms");
  }
}
function newSession79(s, autoplay) {
  PLAY79.S && (PLAY79.S.dead = !0);
  const S = {
    song: s,
    t0: Date.now(),
    errs: [],
    tried: new Set(),
    cur: null,
    playing: !1,
    done: !1,
    dead: !1,
    autoplay: !!autoplay,
    toasted: !1,
    wd: 0,
    relayFailed: new Set(),
  };
  return ((S.it = cands79(S)), (PLAY79.S = S), S);
}
async function nextCand79(S) {
  for (;;) {
    if (S.dead || P.cur !== S.song) return ((S.dead = !0), null);
    let r;
    try {
      r = await S.it.next();
    } catch (e) {
      (S.errs.push(e.message), (r = { done: !0 }));
    }
    if (S.dead || P.cur !== S.song) return ((S.dead = !0), null);
    if (r.done) return ((S.exhausted = !0), null);
    const c = r.value,
      k = (c.direct79 ? "d|" : "r|") + c.url;
    if (!S.tried.has(k)) return (S.tried.add(k), (c.t79 = Date.now()), c);
  }
}
function use79(S, c) {
  const s = S.song;
  ((S.cur = c),
    (s._s = c),
    (s.streamUrl = c.url),
    (s.loud = c.loud),
    ENG.setSrc(c.url, s),
    (S.autoplay || S.wantPlay) && audio.play().catch((e) => log("play()", e.message)));
  try {
    updatePlayerUI();
  } catch (e) {}
}
async function advance79(S) {
  const c = await nextCand79(S);
  if (!S.dead && P.cur === S.song) return c ? void use79(S, c) : giveUp79(S);
}
function fail79(S, c, why) {
  if (S !== PLAY79.S || !c || S.cur !== c || S.done || S.playing || S.dead) return;
  ((S.cur = null),
    clearTimeout(S.wd),
    log("play ✗", title79(S.song) + ": step", c.step, label79(c), "→", why, Date.now() - c.t79 + "ms"),
    S.errs.push(label79(c) + ": " + why));
  (c.relay79 && "relay" === c.mode && S.relayFailed.add(c.url),
    c.vid && "yt" === c.kind && c.last79 && clientBad79(c.src, c.vid, why));
  try {
    c.vid && dropStream(c.vid);
  } catch (e) {}
  return (status79(S, "TRYING ANOTHER WAY…"), advance79(S));
}
function giveUp79(S) {
  if (S.done) return;
  ((S.done = !0),
    Date.now() - PLAY79.lastFail > 6e4 && (PLAY79.streak = 0),
    PLAY79.streak++,
    (PLAY79.lastFail = Date.now()));
  const s = S.song,
    pri = S.errs.filter(
      (e) =>
        !/^(inv |piped |mirrors|[\w. ]+ search:|SoundCloud|Bandcamp|Internet Archive|Hearthis|Free Music|Jamendo|Audiomack|YouTube: gave up|mirrors: gave up)/.test(
          e,
        ),
    ),
    [k, t] = classifyStream(pri.length ? pri : S.errs),
    raw = (
      pri.find((e) => /bot|sign in|unavailable|private|age|country|403|429|offline|connection/i.test(e)) ||
      pri[0] ||
      S.errs[0] ||
      ""
    )
      .replace(/^[^:]+:\s*/, "")
      .slice(0, 60);
  try {
    (SH7.fail++,
      SH7.streak++,
      (SH7.lastFail = Date.now()),
      (SH7.reason = k + ": " + S.errs.slice(-3).join(" | ").slice(0, 200)),
      saveSH());
  } catch (e) {}
  (log(
    "play ✗✗",
    title79(s),
    "every step failed (" + k + ") in",
    Math.round((Date.now() - S.t0) / 1e3) + "s:",
    S.errs.join(" | ").slice(0, 700),
  ),
    delete MEM79[memKey79(s)]);
  if (P.cur !== s) return;
  status79(S, t.toUpperCase());
  const more = P.queue.length > 1,
    stop = PLAY79.streak >= Math.min(8, Math.max(2, P.queue.length)),
    msg =
      more && !stop
        ? "Can't play " + title79(s) + ": " + t + (raw ? " (" + raw + ")" : "") + " — skipping"
        : stop
          ? PLAY79.streak + " songs in a row couldn't play: " + t + " — stopped"
          : "Can't play " + title79(s) + ": " + t + (raw ? " (" + raw + ")" : "");
  (toast(msg, 4e3),
    "function" == typeof inCar14 && inCar14() && "function" == typeof carMsg14 && carMsg14(msg));
  more && !stop
    ? setTimeout(() => {
        P.cur === s && next(!1);
      }, 1500)
    : (PLAY79.streak = stop ? 0 : PLAY79.streak);
}
function arm79(S, c, u) {
  if ((clearTimeout(S.wd), (c.t79 = Date.now()), /^(file|content):/.test(u || ""))) return;
  const ms = "mirror" === c.kind ? 12e3 : 1e4;
  S.wd = setTimeout(() => {
    S.cur !== c ||
      S.playing ||
      S.dead ||
      P.cur !== S.song ||
      !(S.autoplay || S.wantPlay || !audio.paused) ||
      audio.readyState >= 1 ||
      fail79(S, c, "no audio after " + ms / 1e3 + "s");
  }, ms);
}
function playing79() {
  const S = PLAY79.S;
  if (!S || S.playing || S.dead || P.cur !== S.song || !S.cur) return;
  ((S.playing = !0), clearTimeout(S.wd), (PLAY79.streak = 0));
  const c = S.cur,
    s = S.song;
  (log("play ▶", title79(s) + ": step", c.step, label79(c), "ok", Date.now() - S.t0 + "ms"),
    remember79(s, c),
    "yt" === c.kind && c.src && clientOk79(c.src));
  c.relay79 && ("relay" === c.mode ? relayVerdict79(!1) : S.relayFailed.has(c.url) && relayVerdict79(!0));
  try {
    _streamOk79(c);
  } catch (e) {}
  ("alt" === c.kind || "altyt" === c.kind) &&
    toast79(
      S,
      "Playing " + title79(s) + " from " + (c.src || "another source") + " — YouTube wouldn't stream it",
      3500,
    );
}
(audio.addEventListener("playing", playing79),
  audio.addEventListener("play", () => {
    PLAY79.S && (PLAY79.S.wantPlay = !0);
  }));

// ---- hooks into the start-of-playback path
const _streamOk79 = streamOk;
streamOk = function (e) {
  if (!e || !e._79) return _streamOk79.apply(this, arguments);
};
const _fastStream79 = fastStream;
((fastStream = async function (t, e, i) {
  const s = P.cur;
  if (!(PLAY79.loading > 0) || i || !s || s.id !== t || !chainable79(s))
    return _fastStream79.apply(this, arguments);
  const S = (s._S79 = newSession79(s, PLAY79.autoplay));
  log("play ▷", title79(s), t, PLAY79.autoplay ? "" : "(paused)");
  const c = await nextCand79(S);
  return c ? ((S.cur = c), c) : (e && e.push(...S.errs), null);
}),
  (window.fastStream = fastStream));
const _loadCur79 = loadCur;
((loadCur = async function (e) {
  (PLAY79.loading++, (PLAY79.autoplay = !!e));
  try {
    return await _loadCur79.apply(this, arguments);
  } finally {
    PLAY79.loading--;
  }
}),
  (window.loadCur = loadCur));
const _streamFailed79 = streamFailed;
((streamFailed = async function (e, t) {
  const S = e && e._S79;
  // before the song has started (e.g. v80 saw only a 30-second preview): that candidate failed → next way
  if (S && startPhase79(e) && S.cur)
    return void fail79(S, S.cur, String((t || []).slice(-1)[0] || "failed").slice(0, 120));
  // a superseded session (the same song was started again) reports nothing; an exhausted one gets one message
  return S ? (S.exhausted && PLAY79.S === S ? giveUp79(S) : void 0) : _streamFailed79.apply(this, arguments);
}),
  (window.streamFailed = streamFailed));
const _streamRecover79 = streamRecover;
((streamRecover = async function (e, t) {
  const S = PLAY79.S;
  if (e && startPhase79(e)) {
    if (S.cur) {
      const r = audio.error;
      fail79(
        S,
        S.cur,
        "error" === t
          ? "audio error " +
              (r ? r.code + " " + (MEDIAERR79[r.code] || "") : "?") +
              " at " +
              (audio.currentTime || 0).toFixed(1)
          : t,
      );
    }
    return !0;
  }
  return _streamRecover79.apply(this, arguments);
}),
  (window.streamRecover = streamRecover));
const _setSrc79 = ENG.setSrc;
ENG.setSrc = function (e, t, i) {
  const c = t && t._s;
  let r;
  c && c._79 && c.direct79 && /googlevideo\.com\//.test(e || "")
    ? ((t._relay = !1), (r = _setSrc78.call(this, e, t, i)))
    : (r = _setSrc79.apply(this, arguments));
  const S = PLAY79.S;
  return (S && t === S.song && c && c === S.cur && arm79(S, c, e), r);
};
const _preload79 = ENG.preloadStream;
ENG.preloadStream = function (e) {
  return relayBad79() ? _preloadStream78.call(this, e) : _preload79.apply(this, arguments);
};
// (a) missing / undecodable local files are handled by v80 (streamLocal80), which streams them through this chain
// ---- mid-song re-resolve (called by v80's recover80 after a song has really started)
// 1) a fresh URL from the SAME way that was playing (client / mirror / alt service / own resolver / file);
// 2) otherwise the rest of the chain (other services first for alt-sourced songs), never downloading mid-song.
// Returns a stream object (or null with reasons pushed to errs); v80 applies it at the saved position.
async function first79(g) {
  for await (const c of g) return c;
  return null;
}
async function refresh79(s, errs) {
  errs = errs || [];
  const c = s && s._s && s._s._79 ? s._s : null,
    t0 = Date.now(),
    S = { song: s, t0, errs: [], tried: new Set(), dead: !1, mid: !0, relayFailed: new Set() };
  let v = null;
  try {
    if (!c) return await _fastStream79(s.id, errs, { fresh: !0 });
    try {
      c.vid && dropStream(c.vid);
    } catch (e) {}
    const k = c.kind;
    v =
      "dl" === k
        ? (() => {
            const l = inLib(s.id) || c.lib79;
            return l &&
              l.file &&
              !(hasNative && +Native.fileSize(l.file) <= 0 && -2 !== +Native.fileSize(l.file))
              ? Object.assign({}, c, { url: "file://" + l.file })
              : null;
          })()
        : "yt" === k
          ? await first79(ytRace79(S, c.vid, c.src, {}, { deadline: 12e3 }))
          : "mirror" === k
            ? await first79(mirrors79(S, c.vid, {}))
            : "altyt" === k && c.alt79
              ? await first79(
                  ytRace79(
                    S,
                    c.alt79.id,
                    null,
                    { kind: "altyt", alt79: c.alt79, label: "YouTube " + c.alt79.id },
                    { deadline: 12e3 },
                  ),
                )
              : "alt" === k && c.alt79
                ? await first79(altId79(S, c.alt79))
                : "own" === k
                  ? await first79(own79(S, s.id, c.label))
                  : null;
  } catch (e) {
    S.errs.push((c ? c.label : "stream") + ": " + e.message);
  } finally {
    S.dead = !0;
  }
  if (v && v.url)
    return (log("resume79 ↻", title79(s), "· same way:", label79(v), Date.now() - t0 + "ms"), v);
  if (
    (errs.push(...S.errs),
    !1 === navigator.onLine || S.errs.some((e) => /\[offline\]|no connection/i.test(e)))
  )
    return null;
  log(
    "resume79 ↻",
    title79(s),
    "· same way failed (" + (S.errs.slice(-1)[0] || "?").slice(0, 80) + ") · trying the other ways",
  );
  // the chain, skipping what just failed: same source / same URL are excluded
  const S2 = {
    song: s,
    t0,
    errs: [],
    tried: new Set(c ? ["d|" + c.url, "r|" + c.url] : []),
    dead: !1,
    mid: !0,
    midAlt: !!c && /^(alt|altyt|own)$/.test(c.kind),
    relayFailed: new Set(),
  };
  S2.it = cands79(S2);
  try {
    for (;;) {
      if (P.cur !== s) return null;
      const r = await S2.it.next();
      if (r.done) break;
      const x = r.value,
        k = (x.direct79 ? "d|" : "r|") + x.url;
      if (S2.tried.has(k) || (c && c.alt79 && x.alt79 && x.alt79.id === c.alt79.id)) continue;
      return (
        log(
          "resume79 ↻",
          title79(s),
          "· now via",
          label79(x),
          "(step " + x.step + ")",
          Date.now() - t0 + "ms",
        ),
        x
      );
    }
  } finally {
    S2.dead = !0;
  }
  return (errs.push(...S2.errs), log("resume79 ↻", title79(s), "· no other way worked"), null);
}
// a mid-song switch that sticks is remembered like a start
audio.addEventListener("playing", () => {
  const s = P.cur,
    c = s && s._s;
  c && c._79 && s._S79 && s._S79.playing && c !== s._S79.cur && ((s._S79.cur = c), remember79(s, c));
});
window.refresh79 = refresh79;
window.PLAY79 = PLAY79;
window.play79 = {
  startPhase: startPhase79,
  match: match79,
  state: () => PLAY79.S,
  mem: MEM79,
  DL: DL79,
  clientBad: clientBad79,
};
null == prefs.altPlay79 && (prefs.altPlay79 = !0);
const _ITEMS79 = ITEMS;
ITEMS = function () {
  const e = _ITEMS79();
  return (
    e.push({
      cat: "net",
      id: "altPlay79",
      type: "toggle",
      title: "Play from other sources when YouTube fails",
      desc: "If YouTube won't stream a song, Tunebox plays the same recording from SoundCloud, Bandcamp, Internet Archive or your connected services (same title, artist and length — no covers or remixes).",
      kw: "fallback alternative source soundcloud bandcamp youtube fails blocked",
    }),
    e
  );
};
