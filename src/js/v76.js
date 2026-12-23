const SC76 = { api: "https://api-v2.soundcloud.com/", cid: load("scCid76", ""), inflight: null, meta: {} },
  isSc76 = (t) => /^sc\d+$/.test(t || "");
// ---- v80: typed resolver failures shared by every per-service resolver (v76 SoundCloud, v77 sources)
class ResolveError80 extends Error {
  constructor(t, e, s, r) {
    (super(e), (this.code = t), (this.service = s || ""), (this.retryable = !!r));
  }
}
const RB80 = { base: 1e3, max: 8e3 },
  rerr80 = (t, e, s, r) => new ResolveError80(e, s, t, r),
  httpsUp80 = (t) =>
    String(t || "")
      .replace(/^\/\//, "https://")
      .replace(/^http:\/\//i, "https://");
function statusErr80(t, e, s) {
  const r = e.status,
    a = (s ? s + " — " : "") + "HTTP " + r;
  return -1 === r
    ? rerr80(t, "offline", t + ": no connection", !0)
    : 429 === r
      ? rerr80(t, "rate_limited", t + " is rate-limiting requests (" + a + ")", !0)
      : 401 === r
        ? rerr80(t, "auth", t + " refused the key (" + a + ")")
        : 403 === r
          ? rerr80(t, "forbidden", t + " refused access (" + a + ")")
          : 404 === r || 410 === r
            ? rerr80(t, "not_found", t + ": not found (" + a + ")")
            : 451 === r
              ? rerr80(t, "geo", t + ": blocked in your country (" + a + ")")
              : rerr80(t, "server", t + " error (" + a + ")", r >= 500);
}
async function rget80(t, e, s, r, a, i) {
  for (let n = 0; ; n++) {
    const o = await http(e, s, r, a || "");
    if (-1 === o.status && n < 1) {
      await sleep(Math.min(RB80.max, RB80.base / 2));
      continue;
    }
    if (-1 === o.status) throw statusErr80(t, o);
    if ((429 === o.status || 502 === o.status || 503 === o.status || 504 === o.status) && n < ((i && i.tries) || 3) - 1) {
      const e = Math.min(RB80.max, RB80.base * Math.pow(2, n));
      (log(t + ":", "HTTP " + o.status, "· backing off", Math.round(e / 100) / 10 + "s"), await sleep(e));
      continue;
    }
    if (429 === o.status) throw statusErr80(t, o);
    return o;
  }
}
function jsonOr80(t, e) {
  const s = String(e.body || "")
    .replace(/^﻿/, "")
    .trim();
  try {
    return JSON.parse(s);
  } catch (e) {
    throw rerr80(t, "bad_reply", t + " sent an unreadable reply" + (/^</.test(s) ? " (a web page)" : ""));
  }
}
function failPush80(t, e, s) {
  const r = (s && s.code) || "error",
    a = String((s && s.message) || s || "failed"),
    i = a.toUpperCase().startsWith(e.toUpperCase()) ? a : e + ": " + a;
  return (
    t &&
      (t.push(i + " [" + r + "]"),
      (t.code80 = r),
      (t.fails80 = t.fails80 || []).push({ service: e, code: r, retryable: !!(s && s.retryable), msg: a })),
    log("resolve fail [" + r + "]", i.slice(0, 160)),
    r
  );
}
async function scClientId76(t) {
  if (SC76.cid && !t) return SC76.cid;
  if (SC76.inflight) return SC76.inflight;
  SC76.inflight = (async () => {
    const t = await rget80("SoundCloud", "GET", "https://soundcloud.com/", {
      "User-Agent": WEB_UA,
      "Accept-Language": "en-US,en;q=0.9",
    });
    if (200 !== t.status) throw statusErr80("SoundCloud", t, "couldn't open soundcloud.com");
    const found = (t) => {
        const e = /client_id\s*[:=]\s*["']([0-9a-zA-Z]{32})["']/.exec(t) || /[?&]client_id=([0-9a-zA-Z]{32})\b/.exec(t);
        return e && e[1];
      },
      keep = (t) => (
        (SC76.cid = t), (SC76.cidAt = Date.now()), save("scCid76", t), log("soundcloud: got a client id"), t
      ),
      e = [...String(t.body || "").matchAll(/<script[^>]+src="([^"]+)"/g)]
        .map((t) => t[1])
        .map((t) => (/^\/[^/]/.test(t) ? "https://soundcloud.com" + t : httpsUp80(t)))
        .filter((t) => /^https:/.test(t))
        .reverse()
        .slice(0, 14);
    for (const t of e) {
      const e = await rget80("SoundCloud", "GET", t, { "User-Agent": WEB_UA }).catch(() => null),
        s = e && 200 === e.status && found(e.body || "");
      if (s) return keep(s);
    }
    const s = found(t.body || "");
    if (s) return keep(s);
    throw rerr80("SoundCloud", "auth", "couldn't connect to SoundCloud (no client id found — site changed?)", !0);
  })();
  try {
    return await SC76.inflight;
  } finally {
    SC76.inflight = null;
  }
}
async function scApi76(t, e) {
  let s = !1;
  for (let n = 0; n < 3; n++) {
    const r = await scClientId76(!1),
      a = new URL(/^https?:/.test(t) ? httpsUp80(t) : SC76.api + t);
    (Object.entries(e || {}).forEach(([t, e]) => a.searchParams.set(t, e)),
      a.searchParams.set("client_id", r));
    const i = await rget80("SoundCloud", "GET", a.toString(), {
      "User-Agent": WEB_UA,
      Accept: "application/json",
      Origin: "https://soundcloud.com",
      Referer: "https://soundcloud.com/",
    });
    if ((401 === i.status || 403 === i.status) && !s) {
      (log("soundcloud: client id refused (HTTP " + i.status + ") · getting a new one"),
        (s = !0),
        (SC76.cid = ""),
        save("scCid76", ""),
        await scClientId76(!0));
      continue;
    }
    if (200 !== i.status) throw statusErr80("SoundCloud", i);
    return jsonOr80("SoundCloud", i);
  }
  throw rerr80("SoundCloud", "auth", "SoundCloud keeps refusing the client id");
}
const scArt76 = (t) =>
  t ? t.replace(/-(large|t\d+x\d+|crop|small|badge|tiny|mini)\.(jpg|png)/, "-t500x500.$2") : "";
function scTrack76(t) {
  if (!t || (t.kind && "track" !== t.kind)) return null;
  const e = {
    id: "sc" + t.id,
    scId: String(t.id),
    source: "soundcloud",
    kind: "song",
    title: t.title || "Untitled",
    artist: (t.publisher_metadata && t.publisher_metadata.artist) || (t.user && t.user.username) || "",
    durSec: Math.round((t.full_duration || t.duration || 0) / 1e3),
    thumb: scArt76(t.artwork_url || (t.user && t.user.avatar_url)),
    scUrl: t.permalink_url || "",
    extra: "SoundCloud",
  };
  return (
    (e.duration = e.durSec ? fmt(e.durSec) : ""),
    ("SNIP" === t.policy ||
      (t.media &&
        (t.media.transcodings || []).length &&
        (t.media.transcodings || []).every((t) => t.snipped))) &&
      (e.preview76 = !0),
    (SC76.meta[e.id] = {
      media: t.media,
      auth: t.track_authorization,
      policy: t.policy,
      full: t.full_duration || t.duration || 0,
      at: Date.now(),
    }),
    e
  );
}
async function scSearch76(t, e) {
  const s = e
    ? await scApi76(e)
    : await scApi76("search/tracks", { q: t, limit: 30, linked_partitioning: 1 });
  return { items: (s.collection || []).map(scTrack76).filter(Boolean), cont: s.next_href || null };
}
async function scResolve76(t) {
  const e = await scApi76("resolve", { url: t.split("?")[0] });
  if ("track" === e.kind) return { title: e.title, items: [scTrack76(e)].filter(Boolean) };
  if ("playlist" === e.kind) {
    let t = e.tracks || [];
    const s = t.filter((t) => !t.title).map((t) => t.id);
    for (let e = 0; e < s.length; e += 50) {
      const r = await scApi76("tracks", { ids: s.slice(e, e + 50).join(",") }),
        a = new Map(r.map((t) => [t.id, t]));
      t = t.map((t) => (t.title ? t : a.get(t.id) || t));
    }
    return { title: e.title, playlist: !0, items: t.map(scTrack76).filter(Boolean) };
  }
  if ("user" === e.kind) {
    const t = await scApi76("users/" + e.id + "/tracks", { limit: 50 });
    return { title: e.username, items: (t.collection || []).map(scTrack76).filter(Boolean) };
  }
  throw new Error("That SoundCloud link isn't a track, playlist or artist");
}
async function scMedia76(t, e) {
  const s = SC76.meta[t];
  return s && s.media && !e && Date.now() - (s.at || 0) < 6e5
    ? s
    : (scTrack76(await scApi76("tracks/" + t.slice(2))), SC76.meta[t]);
}
// v80: a transcoding is a preview when SoundCloud says so, when its URL is a preview URL, or when it is ~30 s of a longer track
function scPreview80(t, e) {
  const s = +(t && t.duration) || 0,
    r = +((e && e.full) || 0);
  return !!(
    !t ||
    t.snipped ||
    /\/preview\//.test(t.url || "") ||
    (r > 35e3 && s > 0 && s <= 31e3 && r - s > 5e3)
  );
}
async function scStreams76(t, e) {
  let s = await scMedia76(t, e && e.fresh);
  if ("BLOCK" === s.policy) throw rerr80("SoundCloud", "geo", "SoundCloud blocks this track in your country");
  const r = [];
  let a = null;
  for (let e = 0; e < 2; e++) {
    const i = ((s.media || {}).transcodings || []).filter((t) => t && t.url && t.format),
      n = (t) => /encrypted|ctr-|cbc-/.test((t.format || {}).protocol || "") || /\/encrypted-hls/.test(t.url),
      o = "SNIP" === s.policy ? [] : i.filter((t) => !n(t) && !scPreview80(t, s) && !/^abr/.test(t.preset || ""));
    if (!o.length)
      throw i.length && i.every(n)
        ? rerr80("SoundCloud", "encrypted", "SoundCloud only has an encrypted stream for this track")
        : "SNIP" === s.policy || (i.length && i.some((t) => scPreview80(t, s)))
          ? rerr80("SoundCloud", "preview_only", "SoundCloud only gives a 30-second preview of this track (Go+)")
          : rerr80("SoundCloud", "no_stream", "SoundCloud has no playable stream for this track");
    const rank = (t) => {
      const e = "progressive" === (t.format || {}).protocol,
        s = t.preset || "";
      return (e ? 0 : 10) + (/aac/.test(s) ? 0 : /mp3/.test(s) ? 1 : 2);
    };
    o.sort((t, e) => rank(t) - rank(e));
    for (const t of o)
      try {
        const e = s.auth ? { track_authorization: s.auth } : {},
          i = await scApi76(t.url, e),
          n = httpsUp80(i && "object" == typeof i ? i.url : "");
        if (!/^https:/.test(n)) {
          a = rerr80("SoundCloud", "bad_reply", "SoundCloud sent no stream address");
          continue;
        }
        if (/\/preview\/|cf-preview-media/.test(n)) {
          a = rerr80("SoundCloud", "preview_only", "SoundCloud only gives a 30-second preview of this track (Go+)");
          continue;
        }
        const o = ((t.format || {}).mime_type || "audio/mpeg").split(";")[0];
        r.push({
          src: "SOUNDCLOUD",
          url: n,
          hls: "hls" === (t.format || {}).protocol || /\.m3u8/.test(n),
          mime: o,
          ext: /mp4|aac/.test(o) || /aac/.test(t.preset) ? "m4a" : /ogg|opus/.test(o) ? "opus" : "mp3",
          ua: WEB_UA,
          preset: t.preset,
          len: 0,
          durSec: Math.round((+t.duration || +s.full || 0) / 1e3),
        });
      } catch (e) {
        ((a = e), log("soundcloud stream", t.preset, e.message));
      }
    if (r.length) return r;
    if (e || !a || !/auth|forbidden/.test(a.code || "")) break;
    (log("soundcloud: stream refused · refreshing the track's authorization"), (s = await scMedia76(t, !0)));
  }
  throw a instanceof ResolveError80 ? a : rerr80("SoundCloud", "no_stream", "SoundCloud didn't give a stream", !0);
}
async function scHlsToFile76(t, e, s) {
  const r = { "User-Agent": WEB_UA },
    list = async (t) => {
      const e = await rget80("SoundCloud", "GET", t, r);
      if (200 !== e.status) throw statusErr80("SoundCloud", e, "playlist");
      return String(e.body || "");
    };
  let a = t.url,
    i = await list(a);
  if (/#EXT-X-STREAM-INF/.test(i)) {
    const t = i.split(/\r?\n/).find((t) => t.trim() && !t.startsWith("#"));
    if (!t) throw rerr80("SoundCloud", "bad_reply", "empty master playlist");
    ((a = new URL(t.trim(), a).toString()), (i = await list(a)));
  }
  if (!/^#EXTM3U/.test(i.trim())) throw rerr80("SoundCloud", "bad_reply", "not an HLS playlist");
  const n = /#EXT-X-KEY:METHOD=([A-Z0-9-]+)/.exec(i);
  if (n && "NONE" !== n[1]) throw rerr80("SoundCloud", "encrypted", "SoundCloud sent an encrypted stream");
  const abs = (t) => new URL(t, a).toString(),
    o = i.split(/\r?\n/).map((t) => t.trim()),
    c = (o.find((t) => /^#EXT-X-MAP:/.test(t)) || "").match(/URI="([^"]+)"/),
    l = o.filter((t) => t && !t.startsWith("#")).map(abs);
  if (!l.length) throw rerr80("SoundCloud", "bad_reply", "empty playlist");
  const d = (c ? [abs(c[1])] : []).concat(l),
    u = e + ".seg";
  try {
    Native.deleteFile(e);
  } catch (t) {}
  let p = 0;
  for (let t = 0; t < d.length; t++) {
    let a = !1,
      i = 0;
    for (let e = 0; e < 4 && !a; e++) {
      const s = await http("GET", d[t], r, "", u, !1);
      ((i = s.status),
        (200 === s.status || 206 === s.status) && +s.body > 0
          ? (a = !0)
          : await sleep(Math.min(RB80.max, (429 === s.status ? RB80.base : RB80.base / 2) * Math.pow(2, e))));
    }
    if (!a) {
      try {
        Native.deleteFile(u);
      } catch (t) {}
      const e = statusErr80("SoundCloud", { status: i }, "piece " + (t + 1) + " of " + d.length);
      throw ((e.message = "piece " + (t + 1) + " of " + d.length + " failed (HTTP " + i + ")"), e);
    }
    const n = Native.copyRange(u, 0, e, t > 0);
    if (n < 0) throw rerr80("SoundCloud", "server", "couldn't join the pieces");
    ((p += n), s && s(Math.min(97, Math.round((100 * (t + 1)) / d.length))));
  }
  try {
    Native.deleteFile(u);
  } catch (t) {}
  return p;
}
const _fastStream76 = fastStream;
((fastStream = async function (t, e, s) {
  if (!isSc76(t)) return _fastStream76.apply(this, arguments);
  e = e || [];
  try {
    const e = await scStreams76(t, s),
      r = e.find((t) => !t.hls);
    if (r) return r;
    const a = musicDir + "/.tunebox-data/sc-stream-" + t + "." + e[0].ext,
      i = a + ".tmp";
    try {
      Native.mkdirs(musicDir + "/.tunebox-data");
    } catch (t) {}
    if (!(+Native.fileSize(a) > 10240)) {
      setStatus && setStatus("PREPARING SOUNDCLOUD STREAM…");
      const t = await scHlsToFile76(e[0], i, (t) => {
        try {
          setStatus("PREPARING SOUNDCLOUD STREAM · " + t + "%");
        } catch (t) {}
      });
      if (!(t > 10240) || !Native.renameFile(i, a))
        throw rerr80("SoundCloud", "server", "couldn't save the SoundCloud stream");
    }
    return Object.assign({}, e[0], { url: "file://" + a, hls: !1 });
  } catch (s) {
    return (failPush80(e, "SOUNDCLOUD", s), null);
  }
}),
  (window.fastStream = fastStream));
const _streamCandidates76 = streamCandidates;
((streamCandidates = async function* (t, e, s) {
  if (!isSc76(t)) return void (yield* _streamCandidates76(t, e, s));
  let r = [];
  try {
    r = await scStreams76(t, s);
  } catch (t) {
    return void failPush80(e, "SOUNDCLOUD", t);
  }
  for (const t of r) yield t;
}),
  (window.streamCandidates = streamCandidates));
const SCLINK76 = /^https?:\/\/(?:www\.|m\.|on\.)?soundcloud\.com\/\S+/i,
  _searchYT76 = searchYT;
((searchYT = async function (t, e, s) {
  if (SCLINK76.test(String(t || "").trim())) {
    let e = t.trim();
    if (/on\.soundcloud\.com/.test(e)) {
      const t = await http("GET", e, { "User-Agent": WEB_UA }),
        s = /https:\/\/soundcloud\.com\/[^"'\s<>]+/.exec(t.body || "");
      s && (e = s[0]);
    }
    const s = await scResolve76(e);
    return { items: s.items, cont: null, scTitle: s.title };
  }
  return "soundcloud" === e ? scSearch76(t, s) : _searchYT76.apply(this, arguments);
}),
  (window.searchYT = searchYT),
  (() => {
    const t = $("#srchChips");
    t &&
      !t.querySelector('[data-sm="soundcloud"]') &&
      t.insertAdjacentHTML(
        "beforeend",
        `<button class="chip sc76 ${"soundcloud" === prefs.srcMode ? "on" : ""}" data-sm="soundcloud">SoundCloud</button>`,
      );
  })());
const _doSearch76 = doSearch;
((doSearch = async function (t, e) {
  if (!e && SCLINK76.test(String(t || "").trim()) && "all" === prefs.srcMode) {
    const s = prefs.srcMode;
    prefs.srcMode = "songs";
    try {
      return await _doSearch76.call(this, t, e);
    } finally {
      prefs.srcMode = s;
    }
  }
  return _doSearch76.apply(this, arguments);
}),
  (window.doSearch = doSearch));
