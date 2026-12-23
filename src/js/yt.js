const WEB_UA =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36",
  CLIENTS = {
    WEB: {
      host: "www.youtube.com",
      num: 1,
      ua: WEB_UA,
      ctx: { clientName: "WEB", clientVersion: "2.20260708.00.00" },
    },
    MUSIC: {
      host: "music.youtube.com",
      num: 67,
      ua: WEB_UA,
      ctx: { clientName: "WEB_REMIX", clientVersion: "1.20260707.12.00" },
    },
    VISIONOS: {
      host: "www.youtube.com",
      num: 101,
      ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 15_7_3) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15",
      ctx: {
        clientName: "VISIONOS",
        clientVersion: "1.02",
        deviceMake: "Apple",
        deviceModel: "RealityDevice17,1",
        osName: "visionOS",
        osVersion: "26.5.23O471",
      },
    },
    ANDROID_VR: {
      host: "www.youtube.com",
      num: 28,
      ua: "com.google.android.apps.youtube.vr.oculus/1.65.10 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) gzip",
      ctx: {
        clientName: "ANDROID_VR",
        clientVersion: "1.65.10",
        deviceMake: "Oculus",
        deviceModel: "Quest 3",
        androidSdkVersion: 32,
        osName: "Android",
        osVersion: "12L",
      },
    },
    IOS: {
      host: "www.youtube.com",
      num: 5,
      ua: "com.google.ios.youtube/21.26.4 (iPhone16,2; U; CPU iOS 18_3_2 like Mac OS X;)",
      ctx: {
        clientName: "IOS",
        clientVersion: "21.26.4",
        deviceMake: "Apple",
        deviceModel: "iPhone16,2",
        osName: "iPhone",
        osVersion: "18.3.2.22D82",
      },
    },
  },
  ALL_PLAYERS = ["VISIONOS", "YTJS_TV", "ANDROID_VR", "IOS", "YTJS_WEB_EMBEDDED", "YTJS_TV_SIMPLY"];
let playerOrder = load("playerOrder3", ALL_PLAYERS.slice());
ALL_PLAYERS.forEach((t) => {
  playerOrder.includes(t) || playerOrder.push(t);
});
let visitorData = store.getItem("visitorData") || "";
async function yt(t, e, i) {
  const s = CLIENTS[i || "WEB"];
  ((e.context = e.context || {}),
    (e.context.client = Object.assign(
      { hl: "en", gl: prefs.gl || "US" },
      s.ctx,
      visitorData ? { visitorData } : {},
    )));
  const n = {
    "Content-Type": "application/json",
    "User-Agent": s.ua,
    "X-YouTube-Client-Name": String(s.num),
    "X-YouTube-Client-Version": s.ctx.clientVersion,
    Origin: "https://" + s.host,
    Referer: "https://" + s.host + "/",
    "Accept-Language": "en-US,en;q=0.9",
    Accept: "application/json",
    "Accept-Encoding": "gzip",
    Cookie: "SOCS=CAI; PREF=hl=en&gl=" + (prefs.gl || "US"),
  };
  visitorData && (n["X-Goog-Visitor-Id"] = visitorData);
  const r = await http(
    "POST",
    "https://" + s.host + "/youtubei/v1/" + t + "?prettyPrint=false",
    n,
    JSON.stringify(e),
  );
  if (-1 === r.status) throw (setNet(!1), new Error("No connection (" + r.body.slice(0, 60) + ")"));
  setNet(!0);
  const a = parseJSONReply(r, i || "WEB");
  if (r.status >= 400) throw new Error((a.error && a.error.message) || "HTTP " + r.status);
  const o = a.responseContext && a.responseContext.visitorData;
  return (o && o !== visitorData && ((visitorData = o), store.setItem("visitorData", o)), a);
}
async function ensureVisitor() {
  if (!visitorData)
    try {
      await yt("search", { query: "music", params: "EgIQAfABAQ==" }, "WEB");
    } catch (t) {
      log("visitor fetch failed", t.message);
    }
}
const txt = (t) => (t ? t.simpleText || (t.runs ? t.runs.map((t) => t.text).join("") : t.content || "") : "");
function walk(t, e) {
  if (t && "object" == typeof t)
    if (Array.isArray(t)) for (const i of t) walk(i, e);
    else for (const i in t) !1 !== e(i, t[i], t) && walk(t[i], e);
}
const bestThumb = (t) => {
    const e = ((t = t || [])[t.length - 1] || {}).url || "";
    return e.startsWith("//") ? "https:" + e : e;
  },
  ytThumb = (t) => "https://i.ytimg.com/vi/" + t + "/hqdefault.jpg",
  bigArt = (t) => (t ? t.replace(/=w\d+-h\d+[^&?#]*/, "=w544-h544-l90-rj") : t);
function findCont(t) {
  let e = null;
  return (
    walk(
      t,
      (t, i) =>
        !e &&
        ("continuationCommand" === t && i && i.token
          ? ((e = i.token), !1)
          : "nextContinuationData" === t && i && i.continuation
            ? ((e = i.continuation), !1)
            : void 0),
    ),
    e
  );
}
function parseWebSearch(t) {
  const e = [],
    i = new Set();
  return (
    walk(t, (t, s) => {
      if ("videoRenderer" === t && s && s.videoId)
        return (
          !i.has(s.videoId) &&
            s.lengthText &&
            (i.add(s.videoId),
            e.push({
              id: s.videoId,
              title: txt(s.title),
              artist: txt(s.ownerText || s.longBylineText || s.shortBylineText),
              duration: txt(s.lengthText),
              durSec: parseDur(txt(s.lengthText)),
              extra: txt(s.shortViewCountText),
              thumb: bestThumb(s.thumbnail && s.thumbnail.thumbnails) || ytThumb(s.videoId),
              source: "youtube",
            })),
          !1
        );
    }),
    { items: e, cont: findCont(t) }
  );
}
function isExplicit(t) {
  let e = !1;
  return (
    walk(
      t && t.badges,
      (t, i) => !e && ("iconType" === t && "MUSIC_EXPLICIT_BADGE" === i ? ((e = !0), !1) : void 0),
    ),
    e
  );
}
function parseMusicItem(t) {
  let e = (t.playlistItemData && t.playlistItemData.videoId) || null;
  if (
    (e || walk(t, (t, i) => !e && ("watchEndpoint" === t && i && i.videoId ? ((e = i.videoId), !1) : void 0)),
    !e)
  )
    return null;
  const i = (t.flexColumns || []).map(
      (t) => t.musicResponsiveListItemFlexColumnRenderer && t.musicResponsiveListItemFlexColumnRenderer.text,
    ),
    s = txt(i[0]);
  let n = "",
    r = "";
  for (const t of i.slice(1))
    for (const e of (t && t.runs) || []) {
      const t = e.navigationEndpoint && e.navigationEndpoint.browseEndpoint;
      (t && /^UC/.test(t.browseId || "") && !n && (n = t.browseId),
        t && /^MPRE/.test(t.browseId || "") && !r && (r = t.browseId));
    }
  const a = txt(i[1])
    .split(" • ")
    .map((t) => t.trim())
    .filter(Boolean);
  let o = "",
    l = "",
    c = "";
  const u = [];
  for (const t of a)
    /^\d+:\d{2}(:\d{2})?$/.test(t)
      ? (o = t)
      : /^(Song|Video|Episode)$/i.test(t) || /views?$|plays?$/i.test(t) || u.push(t);
  if (((l = u[0] || ""), (c = u[1] || ""), !o)) {
    const e = (t.fixedColumns || [])
      .map((t) =>
        txt(
          t.musicResponsiveListItemFixedColumnRenderer && t.musicResponsiveListItemFixedColumnRenderer.text,
        ),
      )
      .join("");
    /\d+:\d{2}/.test(e) && (o = e);
  }
  const d =
    t.thumbnail &&
    t.thumbnail.musicThumbnailRenderer &&
    t.thumbnail.musicThumbnailRenderer.thumbnail &&
    t.thumbnail.musicThumbnailRenderer.thumbnail.thumbnails;
  return {
    id: e,
    title: s,
    artist: l,
    album: c,
    artistId: n,
    albumId: r,
    duration: o,
    durSec: parseDur(o),
    extra: c,
    thumb: bigArt(bestThumb(d)) || ytThumb(e),
    square: !0,
    source: "youtube",
    explicit: isExplicit(t) || void 0,
  };
}
function parseMusicSearch(t) {
  const e = [],
    i = new Set();
  return (
    walk(t, (t, s) => {
      if ("musicResponsiveListItemRenderer" === t) {
        const t = parseMusicItem(s);
        return (t && !i.has(t.id) && t.title && (i.add(t.id), e.push(t)), !1);
      }
    }),
    { items: e, cont: findCont(t) }
  );
}
const YTM_PARAMS = {
  songs: "EgWKAQIIAWoKEAoQAxAEEAkQBQ==",
  albums: "EgWKAQIYAWoKEAoQAxAEEAkQBQ==",
  artists: "EgWKAQIgAWoKEAoQAxAEEAkQBQ==",
  playlists: "EgeKAQQoADgBagwQAxAJEAQQDhAKEAU==",
  cplaylists: "EgeKAQQoAEABagoQChADEAQQCRAF",
};
function parseBrowseResults(t, e, i) {
  const s = [];
  return (
    walk(t, (t, n) => {
      if ("musicResponsiveListItemRenderer" === t) {
        const t = rawItem({ musicResponsiveListItemRenderer: n });
        return (
          !t || "song" === t.kind || (i && t.kind !== i) || e.has(t.id) || (e.add(t.id), s.push(t)),
          !1
        );
      }
    }),
    s
  );
}
async function searchYT(t, e, i) {
  if (("music" === e && (e = "songs"), "yt" === e && (e = "videos"), "songs" === e)) {
    const e = i ? { continuation: i } : { query: t, params: YTM_PARAMS.songs },
      s = parseMusicSearch(await yt("search", e, "MUSIC"));
    return i || s.items.length ? s : searchYT(t, "videos");
  }
  if ("videos" === e) {
    const e = i ? { continuation: i } : { query: t, params: "EgIQAfABAQ==" };
    return parseWebSearch(await yt("search", e, "WEB"));
  }
  const s = "albums" === e ? "album" : "artists" === e ? "artist" : "playlist",
    n = new Set(),
    r = await yt("search", i ? { continuation: i } : { query: t, params: YTM_PARAMS[e] }, "MUSIC");
  let a = parseBrowseResults(r, n, s);
  if ("playlists" === e && !i)
    try {
      a = a.concat(
        parseBrowseResults(await yt("search", { query: t, params: YTM_PARAMS.cplaylists }, "MUSIC"), n, s),
      );
    } catch (t) {
      log("community playlists", t.message);
    }
  return { items: a, cont: findCont(r) };
}
async function suggest(t) {
  const e = await http(
    "GET",
    "https://suggestqueries-clients6.youtube.com/complete/search?client=firefox&ds=yt&hl=en&q=" +
      encodeURIComponent(t),
    { "User-Agent": WEB_UA, "Accept-Encoding": "gzip" },
  );
  if (200 !== e.status) return [];
  try {
    return (JSON.parse(e.body)[1] || []).slice(0, 7).map((t) => (Array.isArray(t) ? t[0] : t));
  } catch (t) {
    return [];
  }
}
function vmText(t) {
  return t ? ("string" == typeof t ? t : t.content || txt(t) || "") : "";
}
function parseLockup(t) {
  const e = t.contentId;
  if (!e || !/^[A-Za-z0-9_-]{11}$/.test(e) || (t.contentType && !/VIDEO/.test(t.contentType))) return null;
  const i = (t.metadata && t.metadata.lockupMetadataViewModel) || {},
    s = vmText(i.title);
  let n = "",
    r = "";
  return (
    walk(
      i.metadata,
      (t, e) =>
        !n &&
        ("text" === t && e && e.content && !/views?|ago|•/.test(e.content) ? ((n = e.content), !1) : void 0),
    ),
    walk(
      t.contentImage,
      (t, e) =>
        !r &&
        ("text" === t && "string" == typeof e && /^\d+:\d{2}(:\d{2})?$/.test(e.trim())
          ? ((r = e.trim()), !1)
          : void 0),
    ),
    s
      ? { id: e, title: s, artist: n, duration: r, durSec: parseDur(r), thumb: ytThumb(e), source: "youtube" }
      : null
  );
}
async function ytPlaylist(t, e) {
  const i = [],
    s = new Set();
  let n = "YouTube playlist",
    r = "",
    a = "",
    o = await yt("browse", { browseId: "VL" + t }, "WEB");
  for (let t = 0; t < 60; t++) {
    (walk(o, (e, o) => {
      if ("playlistVideoRenderer" === e && o && o.videoId)
        return (
          s.has(o.videoId) ||
            !1 === o.isPlayable ||
            (s.add(o.videoId),
            i.push({
              id: o.videoId,
              title: txt(o.title),
              artist: txt(o.shortBylineText),
              durSec: +o.lengthSeconds || parseDur(txt(o.lengthText)),
              duration: txt(o.lengthText) || fmt(+o.lengthSeconds),
              thumb: ytThumb(o.videoId),
              source: "youtube",
            })),
          !1
        );
      if ("lockupViewModel" === e && o) {
        const t = parseLockup(o);
        return (t && !s.has(t.id) && (s.add(t.id), i.push(t)), !1);
      }
      if ("playlistPanelVideoRenderer" === e && o && o.videoId && !s.has(o.videoId))
        return (
          s.add(o.videoId),
          i.push({
            id: o.videoId,
            title: txt(o.title),
            artist: txt(o.longBylineText || o.shortBylineText),
            durSec: parseDur(txt(o.lengthText)),
            duration: txt(o.lengthText),
            thumb: ytThumb(o.videoId),
            source: "youtube",
          }),
          !1
        );
      (0 === t && "pageHeaderRenderer" === e && o && o.pageTitle && (n = o.pageTitle),
        0 === t && "playlistHeaderRenderer" === e && o && ((n = txt(o.title) || n), (r = txt(o.ownerText))),
        0 === t &&
          "microformatDataRenderer" === e &&
          o &&
          o.title &&
          ((n = o.title), (a = bestThumb(o.thumbnail && o.thumbnail.thumbnails))));
    }),
      e && e(i.length));
    const l = findCont(o);
    if (!l || i.length >= 5e3) break;
    o = await yt("browse", { continuation: l }, "WEB");
  }
  return {
    kind: "playlist",
    source: "youtube",
    title: n,
    subtitle: r,
    art: a || (i[0] && i[0].thumb),
    tracks: i,
  };
}
function pickAudio(t) {
  let e = t.filter((t) => void 0 !== t.url && /^audio\//.test(t.mime) && !t.dub);
  if ((e.length || (e = t.filter((t) => void 0 !== t.url && /^audio\//.test(t.mime))), !e.length))
    return null;
  const i = "opus" !== prefs.fmt;
  let s = e.filter((t) => /mp4/.test(t.mime) === i);
  return (
    s.length || (s = e),
    (s = s.filter((t) => !t.drc).length ? s.filter((t) => !t.drc) : s),
    s.sort((t, e) => (t.bitrate || 0) - (e.bitrate || 0)),
    "low" === prefs.quality
      ? s[0]
      : "medium" === prefs.quality
        ? s.reduce(
            (t, e) => (Math.abs((e.bitrate || 0) - 128e3) < Math.abs((t.bitrate || 0) - 128e3) ? e : t),
            s[0],
          )
        : s[s.length - 1]
  );
}
function pickVideo(t, e) {
  const i = t.filter((t) => /^video\//.test(t.mime) && (t.height || 0) <= (e || 480) && !/av01/.test(t.mime));
  if (!i.length) return null;
  const score = (t) => 10 * (t.height || 0) + (/avc1|mp4/.test(t.mime) ? 5 : 0) + (t.progressive ? -3 : 0);
  return (i.sort((t, e) => score(e) - score(t)), i[0]);
}
async function viaInnertube(t, e) {
  const i = CLIENTS[e],
    s = await yt(
      "player",
      {
        videoId: t,
        contentCheckOk: !0,
        racyCheckOk: !0,
        playbackContext: { contentPlaybackContext: { html5Preference: "HTML5_PREF_WANTS" } },
      },
      e,
    ),
    n = s.playabilityStatus || {};
  if ("OK" !== n.status) throw new Error(n.reason || n.status || "unplayable");
  if (!s.streamingData || !(s.streamingData.adaptiveFormats || []).some((t) => t.url))
    throw new Error(s.streamingData ? "ciphered formats only" : "no streaming data");
  const r = s.streamingData || {},
    a = (r.adaptiveFormats || [])
      .filter((t) => t.url)
      .map((t) => ({
        url: t.url,
        mime: t.mimeType || "",
        bitrate: t.bitrate,
        len: +t.contentLength || 0,
        itag: t.itag,
        drc: !!t.isDrc,
        height: t.height || 0,
        dub: !(!t.audioTrack || !1 !== t.audioTrack.audioIsDefault),
        loud: t.loudnessDb,
      }))
      .concat(
        (r.formats || [])
          .filter((t) => t.url)
          .map((t) => ({
            url: t.url,
            mime: t.mimeType || "",
            height: t.height || 0,
            len: +t.contentLength || 0,
            progressive: !0,
          })),
      ),
    o = pickAudio(a),
    l = s.videoDetails || {},
    c =
      (s.playerConfig && s.playerConfig.audioConfig && s.playerConfig.audioConfig.loudnessDb) ??
      (o && o.loud);
  return {
    src: e,
    url: o && o.url,
    mime: o && o.mime,
    len: o && o.len,
    ranged: "param",
    ua: i.ua,
    loud: c,
    all: a,
    noAudio: !o,
    details: { title: l.title, author: l.author, durSec: +l.lengthSeconds || 0 },
  };
}
let invCache = load("invCache", { t: 0, list: [] });
async function invidiousInstances() {
  const t = (prefs.invidious || "")
    .split(/[\s,]+/)
    .filter((t) => /^https?:\/\//.test(t))
    .map((t) => t.replace(/\/+$/, ""));
  if (Date.now() - invCache.t > 216e5 || !invCache.list.length)
    try {
      const t = await getJSON("https://api.invidious.io/instances.json?sort_by=health");
      ((invCache = {
        t: Date.now(),
        list: t
          .filter((t) => t[1] && t[1].api && "https" === t[1].type)
          .map((t) => t[1].uri.replace(/\/+$/, ""))
          .slice(0, 6),
      }),
        save("invCache", invCache));
    } catch (t) {
      log("invidious list failed", t.message);
    }
  return t.concat(invCache.list).slice(0, 6);
}
async function viaInvidious(t, e) {
  const i = await getJSON(e + "/api/v1/videos/" + t + "?local=true"),
    fix = (t) => (t && t.startsWith("/") ? e + t : t),
    s = (i.adaptiveFormats || [])
      .map((t) => ({
        url: fix(t.url),
        mime: t.type || "",
        bitrate: +t.bitrate || 0,
        len: +t.clen || 0,
        height: parseInt(t.resolution) || 0,
      }))
      .concat(
        (i.formatStreams || []).map((t) => ({
          url: fix(t.url),
          mime: t.type || "",
          height: parseInt(t.resolution) || 0,
          progressive: !0,
        })),
      ),
    n = pickAudio(s);
  if (!n) throw new Error("no audio");
  return {
    src: "invidious " + e.replace(/^https?:\/\//, ""),
    url: n.url,
    mime: n.mime,
    len: n.len,
    ranged: "header",
    ua: WEB_UA,
    all: s,
    details: { title: i.title, author: i.author, durSec: +i.lengthSeconds || 0 },
  };
}
async function viaPiped(t, e) {
  const i = await getJSON(e + "/streams/" + t),
    s = (i.audioStreams || [])
      .map((t) => ({
        url: t.url,
        mime: t.mimeType || "",
        bitrate: +t.bitrate || 0,
        len: +t.contentLength || 0,
        dub: t.audioTrackType && "ORIGINAL" !== t.audioTrackType,
      }))
      .concat(
        (i.videoStreams || []).map((t) => ({
          url: t.url,
          mime: t.mimeType || "",
          height: t.height || 0,
          progressive: !t.videoOnly,
          len: +t.contentLength || 0,
        })),
      ),
    n = pickAudio(s);
  if (!n) throw new Error("no audio");
  return {
    src: "piped " + e.replace(/^https?:\/\//, ""),
    url: n.url,
    mime: n.mime,
    len: n.len,
    ranged: "header",
    ua: WEB_UA,
    all: s,
    details: { title: i.title, author: i.uploader, durSec: +i.duration || 0 },
  };
}
async function* streamCandidates(t, e, i) {
  ((i = i || {}), await ensureVisitor());
  for (const s of playerOrder.slice())
    try {
      const e = s.startsWith("YTJS_")
        ? await withTimeout(viaYtjs(t, s.slice(5)), ytjsP ? 3e4 : 6e4, "youtubei.js")
        : await withTimeout(viaInnertube(t, s), 3e4, s);
      if (e.noAudio && !i.video) throw new Error("no direct audio");
      (log("stream ok via", s), yield e);
    } catch (t) {
      (e.push(s + ": " + t.message), log(s, "->", t.message));
    }
  if (prefs.fallback) {
    for (const i of await invidiousInstances())
      try {
        yield await viaInvidious(t, i);
      } catch (t) {
        e.push("inv " + i.replace(/^https?:\/\//, "") + ": " + t.message);
      }
    for (const i of (prefs.piped || "")
      .split(/[\s,]+/)
      .filter((t) => /^https?:\/\//.test(t))
      .map((t) => t.replace(/\/+$/, "")))
      try {
        yield await viaPiped(t, i);
      } catch (t) {
        e.push("piped " + i.replace(/^https?:\/\//, "") + ": " + t.message);
      }
  }
}
const SCACHE = new Map(),
  SINFLIGHT = new Map(),
  urlExpiry = (t) => {
    const e = /[?&]expire=(\d+)/.exec(t || "");
    return e ? 1e3 * +e[1] : Date.now() + 72e5;
  };
function cachedStream(t) {
  const e = SCACHE.get(t);
  return e && e.exp - Date.now() > 12e4 ? e.s : (e && SCACHE.delete(t), null);
}
function dropStream(t) {
  SCACHE.delete(t);
}
function bestForPlay(t) {
  if (!t || !t.all || "low" === prefs.quality || "medium" === prefs.quality || prefs.dataSaver) return t;
  const e = t.all.filter((t) => t.url && /^audio\//.test(t.mime) && !t.dub && !t.drc);
  if (!e.length) return t;
  const i = e
    .filter((t) => {
      try {
        const e = document.createElement("audio");
        return !e.canPlayType || "" !== e.canPlayType(t.mime);
      } catch (t) {
        return !0;
      }
    })
    .sort((t, e) => (e.bitrate || 0) - (t.bitrate || 0))[0];
  return !i ||
    i.url === t.url ||
    (i.bitrate || 0) <= ((t.all.find((e) => e.url === t.url) || {}).bitrate || 0)
    ? t
    : Object.assign({}, t, {
        url: i.url,
        mime: i.mime,
        len: i.len,
        loud: null != i.loud ? i.loud : t.loud,
        bitrate: i.bitrate,
      });
}
async function fastStream(t, e, i) {
  e = e || [];
  const s = !(i = i || {}).video && !i.fresh && cachedStream(t);
  if (s) return s;
  if (!i.video && SINFLIGHT.has(t)) return SINFLIGHT.get(t);
  const n = (async () => {
    await ensureVisitor();
    const s = playerOrder.slice(),
      n = await new Promise((n) => {
        let r = 0,
          a = 0,
          o = !1,
          l = null;
        const finish = (t) => {
            o || ((o = !0), clearTimeout(l), n(t));
          },
          launch = () => {
            if ((clearTimeout(l), o)) return;
            if (r >= s.length) return void (a || finish(null));
            const n = s[r++];
            (a++,
              (n.startsWith("YTJS_")
                ? withTimeout(viaYtjs(t, n.slice(5)), ytjsP ? 2e4 : 45e3, "youtubei.js")
                : withTimeout(viaInnertube(t, n), 12e3, n)
              )
                .then((t) => {
                  if (t.noAudio && !i.video) throw new Error("no direct audio");
                  return t;
                })
                .then(
                  (t) => {
                    (a--, log("stream ok via", n), finish(t));
                  },
                  (t) => {
                    (a--,
                      e.push(n + ": " + (t && t.message)),
                      log(n, "->", t && t.message),
                      o || launch(),
                      !a && r >= s.length && finish(null));
                  },
                ),
              (l = setTimeout(launch, 2500)));
          };
        launch();
      });
    if (n) return n;
    if (!prefs.fallback) return null;
    for (const i of await invidiousInstances())
      try {
        return await withTimeout(viaInvidious(t, i), 12e3, "invidious");
      } catch (t) {
        e.push("inv " + i.replace(/^https?:\/\//, "") + ": " + t.message);
      }
    for (const i of (prefs.piped || "")
      .split(/[\s,]+/)
      .filter((t) => /^https?:\/\//.test(t))
      .map((t) => t.replace(/\/+$/, "")))
      try {
        return await withTimeout(viaPiped(t, i), 12e3, "piped");
      } catch (t) {
        e.push("piped " + i.replace(/^https?:\/\//, "") + ": " + t.message);
      }
    return null;
  })().then(
    (e) => {
      if ((SINFLIGHT.delete(t), !e)) return null;
      const s = i.video ? e : bestForPlay(e);
      return (
        i.video || SCACHE.set(t, { s, exp: urlExpiry(s.url) }),
        SCACHE.size > 60 && SCACHE.delete(SCACHE.keys().next().value),
        s
      );
    },
    (i) => (SINFLIGHT.delete(t), e.push(i.message), null),
  );
  return (i.video || SINFLIGHT.set(t, n), n);
}
function promoteClient(t) {
  ALL_PLAYERS.includes(t) &&
    ((playerOrder = [t].concat(playerOrder.filter((e) => e !== t))), save("playerOrder3", playerOrder));
}
function parseLink(t) {
  let e = (t = String(t || "").trim()).match(/spotify:(track|album|playlist|artist):([A-Za-z0-9]{22})/);
  if (e) return { kind: "spotify", type: e[1], id: e[2] };
  if (
    ((e = t.match(
      /(?:open|play)\.spotify\.com\/(?:[^\s?#]*\/)?(track|album|playlist|artist)\/([A-Za-z0-9]{22})/i,
    )),
    e)
  )
    return { kind: "spotify", type: e[1].toLowerCase(), id: e[2] };
  if (((e = t.match(/https?:\/\/(spotify\.link|spoti\.fi)\/[A-Za-z0-9]+/i)), e))
    return { kind: "spotify-short", url: e[0] };
  if (((e = t.match(/music\.youtube\.com\/browse\/(MPRE[\w-]+)/)), e)) return { kind: "ytalbum", id: e[1] };
  e = t.match(/[?&]list=([A-Za-z0-9_-]{10,})/);
  const i = t.match(/(?:[?&]v=|youtu\.be\/|\/shorts\/|\/live\/|\/embed\/)([A-Za-z0-9_-]{11})/);
  return e && /^RD/.test(e[1])
    ? { kind: "ytmix", id: e[1], v: i ? i[1] : e[1].length >= 13 ? e[1].slice(-11) : null }
    : !e || /^(UL|LL|WL)$/.test(e[1]) || (i && !/\/playlist\?/.test(t))
      ? i
        ? { kind: "ytvideo", id: i[1], list: e ? e[1] : null }
        : /^[A-Za-z0-9_-]{11}$/.test(t)
          ? { kind: "ytvideo", id: t }
          : null
      : { kind: "ytlist", id: e[1] };
}
async function resolveSpotifyShort(t) {
  const e = (await http("GET", t, { "User-Agent": WEB_UA })).body.match(
    /open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|artist)\/([A-Za-z0-9]{22})/,
  );
  if (!e) throw new Error("Couldn't read that Spotify short link");
  return { kind: "spotify", type: e[1], id: e[2] };
}
function spTracksFromJson(t) {
  const e = [],
    i = new Set(),
    names = (t) =>
      (Array.isArray(t) ? t : (t && t.items) || [])
        .map((t) => t.name || (t.profile && t.profile.name))
        .filter(Boolean)
        .join(", "),
    img = (t) => {
      if (!t) return "";
      const e = (t.sources || []).slice().sort((t, e) => (e.width || 0) - (t.width || 0));
      return (e[0] && e[0].url) || t.url || "";
    };
  return (
    walk(t, (t, s, n) => {
      if ("uri" !== t || "string" != typeof s) return;
      const r = s.match(/^spotify:track:([A-Za-z0-9]{22})$/);
      if (!r || i.has(r[1])) return;
      const a = n.title || n.name;
      if (!a || "string" != typeof a) return;
      const o =
          "number" == typeof n.duration
            ? n.duration
            : (n.duration && n.duration.totalMilliseconds) ||
              (n.trackDuration && n.trackDuration.totalMilliseconds) ||
              n.duration_ms ||
              0,
        l = n.albumOfTrack || n.album || {};
      (i.add(r[1]),
        e.push({
          title: a,
          artist:
            ("string" == typeof n.subtitle && n.subtitle) || names(n.artists) || names(n.firstArtist) || "",
          durSec: Math.round(o / 1e3),
          album: l.name || "",
          art: img(l.coverArt || (l.images && { sources: l.images })),
          spotify: r[1],
        }));
    }),
    e
  );
}
function spFindMeta(t) {
  let e = null;
  return (
    walk(
      t,
      (t, i) =>
        !e && ("entity" === t && i && "object" == typeof i && (i.name || i.title) ? ((e = i), !1) : void 0),
    ),
    e
  );
}
const htmlUnesc = (t) =>
  String(t || "")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
function spJsonBlobs(t) {
  const e = [];
  for (const i of t.matchAll(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/g))
    try {
      e.push(JSON.parse(i[1]));
    } catch (t) {}
  for (const i of t.matchAll(
    /<script[^>]*id="(?:initialState|initial-state|resource)"[^>]*>([\s\S]*?)<\/script>/g,
  )) {
    const t = i[1].trim();
    try {
      e.push(JSON.parse(t));
      continue;
    } catch (t) {}
    try {
      e.push(JSON.parse(new TextDecoder().decode(b64ToBytes(t))));
    } catch (t) {}
  }
  for (const i of t.matchAll(/<script[^>]*type="application\/(?:ld\+)?json"[^>]*>([\s\S]*?)<\/script>/g))
    try {
      e.push(JSON.parse(i[1]));
    } catch (t) {}
  return e;
}
async function spGet(t) {
  const e = await http("GET", t, {
    "User-Agent": WEB_UA,
    Accept: "text/html,application/xhtml+xml",
    "Accept-Language": "en-US,en;q=0.9",
    "Accept-Encoding": "gzip",
  });
  if (-1 === e.status) throw new Error("No connection");
  if (e.status >= 400) throw new Error("Spotify HTTP " + e.status);
  return e.body;
}
async function spotifyFetch(t, e) {
  const i = [];
  let s = "",
    n = "",
    r = "",
    a = [];
  const merge = (t, e) => {
      t.length > a.length && ((a = t), log("spotify via", e, t.length, "tracks"));
    },
    meta = (t, e) => {
      const i = t.match(new RegExp('<meta[^>]+(?:property|name)="' + e + '"[^>]+content="([^"]*)"'));
      return i ? htmlUnesc(i[1]) : "";
    };
  try {
    const o = await spGet("https://open.spotify.com/embed/" + t + "/" + e);
    for (const t of spJsonBlobs(o)) {
      const e = spFindMeta(t);
      (e &&
        ((s = s || e.name || e.title),
        (n =
          n ||
          ("string" == typeof e.subtitle ? e.subtitle : "") ||
          (e.artists || []).map((t) => t.name).join(", ")),
        (r = r || bestThumbSp(e.coverArt || (e.visualIdentity && e.visualIdentity.image)))),
        merge(spTracksFromJson(t), "embed"));
    }
    a.length || i.push("embed: no track data");
  } catch (t) {
    i.push("embed: " + t.message);
  }
  let o = "";
  if (!a.length || ("track" !== t && a.length >= 99))
    try {
      o = await spGet("https://open.spotify.com/" + t + "/" + e);
      for (const t of spJsonBlobs(o)) merge(spTracksFromJson(t), "web page");
      ((s = s || meta(o, "og:title")),
        (r = r || meta(o, "og:image")),
        n || (n = (meta(o, "og:description").split(" · ")[0] || "").trim()));
    } catch (t) {
      i.push("page: " + t.message);
    }
  let l = !1;
  if ((("playlist" === t || "album" === t) && a.length >= 99 && (l = !0), !a.length && o && "track" !== t)) {
    const t = [
        ...new Set([...o.matchAll(/open\.spotify\.com\/track\/([A-Za-z0-9]{22})/g)].map((t) => t[1])),
      ].slice(0, 150),
      e = [];
    for (let i = 0; i < t.length; i += 5)
      (
        await Promise.all(
          t.slice(i, i + 5).map((t) =>
            spGet("https://open.spotify.com/embed/track/" + t)
              .then((t) => {
                for (const e of spJsonBlobs(t)) {
                  const t = spTracksFromJson(e)[0];
                  if (t) return t;
                }
                return null;
              })
              .catch(() => null),
          ),
        )
      ).forEach((t) => t && e.push(t));
    (merge(e, "track links"), e.length || i.push("track links: " + t.length + " found, none readable"));
  }
  if (!a.length && "track" === t)
    try {
      const t = o || (await spGet("https://open.spotify.com/track/" + e)),
        i = meta(t, "og:title"),
        s = meta(t, "og:description");
      i &&
        (a = [
          {
            title: i,
            artist: (s.split(" · ")[0] || "").trim(),
            durSec: +meta(t, "music:duration") || 0,
            art: meta(t, "og:image"),
            spotify: e,
          },
        ]);
    } catch (t) {
      i.push("meta: " + t.message);
    }
  if (!a.length)
    throw (
      log("spotify failed:", i.join(" | ")),
      new Error(
        "artist" === t || "track" === t
          ? "Couldn't read this Spotify link"
          : "Spotify didn't share this " +
              t +
              "'s track list (it may be private or region-locked). Details in System → log.",
      )
    );
  return (
    "album" === t &&
      a.forEach((t) => {
        (t.art || (t.art = r), t.album || (t.album = s));
      }),
    "track" === t && ((s = a[0].title), (n = n || a[0].artist)),
    {
      kind: t,
      source: "spotify",
      title: s || "Spotify " + t,
      subtitle: n,
      art: r || a[0].art,
      tracks: a,
      capped: l || void 0,
    }
  );
}
const spTrackIds = (t) => [
  ...new Set(
    [
      ...String(t || "").matchAll(
        /(?:open\.spotify\.com\/(?:[^\s?#\/]+\/)?track\/|spotify:track:)([A-Za-z0-9]{22})/g,
      ),
    ].map((t) => t[1]),
  ),
];
async function spotifyTracksByIds(t, e, i) {
  const s = new Map((e || []).filter((t) => t.spotify).map((t) => [t.spotify, t])),
    n = new Array(t.length).fill(null);
  t.forEach((t, e) => {
    s.has(t) && (n[e] = s.get(t));
  });
  const r = t.map((t, e) => [t, e]).filter(([, t]) => !n[t]);
  let a = 0,
    o = t.length - r.length;
  const worker = async () => {
    for (; a < r.length;) {
      const [e, s] = r[a++];
      try {
        const t = await spGet("https://open.spotify.com/embed/track/" + e);
        for (const e of spJsonBlobs(t)) {
          const t = spTracksFromJson(e)[0];
          if (t) {
            n[s] = t;
            break;
          }
        }
      } catch (t) {
        log("spotify track", e, t.message);
      }
      (o++, i && i(o, t.length));
    }
  };
  return (await Promise.all([worker(), worker(), worker(), worker(), worker()]), n.filter(Boolean));
}
function bestThumbSp(t) {
  if (!t) return "";
  const e = (t.sources || []).slice().sort((t, e) => (e.width || 0) - (t.width || 0));
  return (e[0] && e[0].url) || t.url || "";
}
async function spotifyOg(t, e) {
  const i = await http("GET", "https://open.spotify.com/" + t + "/" + e, {
      "User-Agent": WEB_UA,
      "Accept-Language": "en-US,en;q=0.9",
      "Accept-Encoding": "gzip",
    }),
    meta = (t) => {
      const e = i.body.match(new RegExp('<meta[^>]+(?:property|name)="' + t + '"[^>]+content="([^"]*)"'));
      return e
        ? e[1]
            .replace(/&amp;/g, "&")
            .replace(/&#x27;|&#39;/g, "'")
            .replace(/&quot;/g, '"')
        : "";
    },
    s = meta("og:title"),
    n = meta("og:description"),
    r = meta("og:image");
  if (!s) throw new Error("Couldn't read Spotify page");
  if ("track" !== t) throw new Error("Spotify didn't share the track list for this " + t);
  const a = (n.split(" · ")[0] || "").trim();
  return {
    kind: "track",
    source: "spotify",
    title: s,
    subtitle: a,
    art: r,
    tracks: [{ title: s, artist: a, durSec: +meta("music:duration") || 0, art: r, spotify: e }],
  };
}
const norm = (t) =>
    String(t || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/&/g, " and ")
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim(),
  tokens = (t) =>
    norm(t)
      .split(" ")
      .filter(
        (t) =>
          t.length > 1 &&
          ![
            "the",
            "feat",
            "ft",
            "official",
            "audio",
            "video",
            "music",
            "lyrics",
            "lyric",
            "hd",
            "hq",
            "and",
          ].includes(t),
      ),
  BAD = [
    "live",
    "cover",
    "remix",
    "karaoke",
    "instrumental",
    "sped",
    "slowed",
    "reverb",
    "8d",
    "nightcore",
    "acoustic",
    "version",
    "mashup",
    "reaction",
    "tutorial",
    "bass boosted",
    "1 hour",
    "loop",
  ];
function matchScore(t, e) {
  let i = 0;
  const s = tokens(e.title),
    n = norm(t.title + " " + t.artist),
    r = s.filter((t) => n.includes(t)).length;
  if (
    ((i += s.length ? (r / s.length) * 45 : 0),
    String(e.artist || "")
      .split(/,|&| x | feat\.? /i)
      .map(norm)
      .filter(Boolean)
      .some((t) => n.includes(t)) && (i += 22),
    e.durSec && t.durSec)
  ) {
    const s = Math.abs(t.durSec - e.durSec);
    i += s <= 3 ? 35 : s <= 7 ? 26 : s <= 15 ? 12 : s <= 30 ? 0 : -35;
  }
  (/ - topic$/i.test(t.artist) && (i += 8), t.square && (i += 6));
  const a = norm(e.title);
  for (const t of BAD) n.includes(t) && !a.includes(t) && (i -= 22);
  return i;
}
async function findOnYouTube(t) {
  const e = (t.artist ? t.artist.split(",")[0] + " " : "") + t.title;
  let i = null;
  for (const s of ["music", "yt"]) {
    let n;
    try {
      n = await searchYT(e, s);
    } catch (t) {
      log("match search", s, t.message);
      continue;
    }
    for (const e of n.items.slice(0, 10)) {
      const s = matchScore(e, t);
      (!i || s > i.sc) && (i = { sc: s, c: e });
    }
    if (i && i.sc >= 70) break;
  }
  if ((log("match", e, "→", i ? i.c.title + " [" + Math.round(i.sc) + "]" : "none"), !i || i.sc < 30))
    throw new Error("No good match on YouTube");
  return i.c;
}
let ytjsP = null,
  ytjsScript = null;
function loadYtjsScript() {
  return window.YTJS
    ? Promise.resolve()
    : (ytjsScript ||
        (ytjsScript = new Promise((t, e) => {
          const i = document.createElement("script");
          i.src = "ytjs.min.js";
          const s = setTimeout(() => {
            ((ytjsScript = null), e(new Error("youtubei.js load timeout")));
          }, 2e4);
          ((i.onload = () => {
            (clearTimeout(s), window.YTJS ? t() : ((ytjsScript = null), e(new Error("youtubei.js missing"))));
          }),
            (i.onerror = () => {
              (clearTimeout(s), (ytjsScript = null), e(new Error("youtubei.js failed to load")));
            }),
            document.head.appendChild(i));
        })),
      ytjsScript);
}
function ytjs() {
  if (!window.YTJS) return loadYtjsScript().then(ytjs);
  if (!ytjsP) {
    const { Innertube: t, UniversalCache: e, Platform: i } = window.YTJS;
    ((i.shim.eval = (t, e) =>
      new Function(
        t.output +
          "\nreturn process(" +
          JSON.stringify(e.n || "") +
          "," +
          JSON.stringify(e.sp || "") +
          "," +
          JSON.stringify(e.sig || "") +
          ");",
      )()),
      (ytjsP = t
        .create({
          fetch: nativeFetch,
          generate_session_locally: !0,
          retrieve_player: !0,
          lang: "en",
          location: prefs.gl || "US",
          cache: new e(!1),
        })
        .then(
          (t) => (
            log("youtubei.js ready · player", (t.session.player && t.session.player.player_id) || "?"),
            t
          ),
        )
        .catch((t) => {
          throw ((ytjsP = null), t);
        })));
  }
  return ytjsP;
}
function resetYtjs() {
  ytjsP = null;
}
async function viaYtjs(t, e) {
  const i = await ytjs(),
    s = await i.getBasicInfo(t, { client: e }),
    n = s.playability_status || {};
  if (n.status && "OK" !== n.status) throw new Error(n.reason || n.status);
  const r = s.streaming_data;
  if (!r) throw new Error("no streaming data");
  const a = (r.adaptive_formats || [])
    .map((t) => ({
      f: t,
      mime: t.mime_type || "",
      bitrate: t.bitrate || 0,
      len: +t.content_length || 0,
      height: t.height || 0,
      drc: !!t.is_drc,
      dub: !(!t.audio_track || !1 !== t.audio_track.audio_is_default),
      loud: t.loudness_db,
    }))
    .concat(
      (r.formats || []).map((t) => ({
        f: t,
        mime: t.mime_type || "",
        height: t.height || 0,
        len: +t.content_length || 0,
        progressive: !0,
      })),
    );
  a.forEach((t) => {
    t.url = null;
  });
  const o = i.session.player,
    resolve = async (t) => (t.url || (t.url = await t.f.decipher(o)), t.url),
    l = pickAudio(a);
  l && (await resolve(l));
  const c = s.basic_info || {};
  return {
    src: "YTJS_" + e,
    url: l && l.url,
    mime: l && l.mime,
    len: l && l.len,
    ranged: "param",
    ua: i.session.user_agent || WEB_UA,
    loud: l && l.loud,
    all: a,
    resolve,
    noAudio: !l,
    details: { title: c.title, author: c.author, durSec: c.duration || 0 },
  };
}
async function resolveFmt(t, e) {
  return e ? (!e.url && t.resolve && (await t.resolve(e)), e.url) : null;
}
function rawItem(t) {
  if (t.musicResponsiveListItemRenderer) {
    const e = t.musicResponsiveListItemRenderer,
      i = e.navigationEndpoint && e.navigationEndpoint.browseEndpoint;
    if (i && i.browseId) {
      const t =
          ((i.browseEndpointContextSupportedConfigs || {}).browseEndpointContextMusicConfig || {}).pageType ||
          "",
        s = (e.flexColumns || []).map((t) =>
          txt(
            t.musicResponsiveListItemFlexColumnRenderer && t.musicResponsiveListItemFlexColumnRenderer.text,
          ),
        ),
        n = e.thumbnail && e.thumbnail.musicThumbnailRenderer && e.thumbnail.musicThumbnailRenderer.thumbnail;
      return {
        kind: /ARTIST/.test(t) ? "artist" : /ALBUM/.test(t) ? "album" : "playlist",
        id: i.browseId,
        title: s[0],
        subtitle: s[1] || "",
        thumb: bigArt(bestThumb(n && n.thumbnails)),
      };
    }
    const s = parseMusicItem(e);
    return s ? Object.assign({ kind: "song" }, s) : null;
  }
  if (t.musicTwoRowItemRenderer) {
    const e = t.musicTwoRowItemRenderer,
      i = e.navigationEndpoint || {},
      s =
        e.thumbnailRenderer &&
        e.thumbnailRenderer.musicThumbnailRenderer &&
        e.thumbnailRenderer.musicThumbnailRenderer.thumbnail,
      n = { title: txt(e.title), subtitle: txt(e.subtitle), thumb: bigArt(bestThumb(s && s.thumbnails)) };
    if (i.watchEndpoint && i.watchEndpoint.videoId)
      return Object.assign(n, {
        kind: "song",
        id: i.watchEndpoint.videoId,
        artist: n.subtitle.split(" • ")[0],
        source: "youtube",
        thumb: n.thumb || ytThumb(i.watchEndpoint.videoId),
      });
    const r = i.browseEndpoint;
    if (r && r.browseId) {
      const t =
        ((r.browseEndpointContextSupportedConfigs || {}).browseEndpointContextMusicConfig || {}).pageType ||
        "";
      return Object.assign(n, {
        kind: /ARTIST/.test(t) ? "artist" : /ALBUM/.test(t) ? "album" : "playlist",
        id: r.browseId,
      });
    }
  }
  return null;
}
function parseShelvesRaw(t) {
  const e = [];
  return (
    walk(t, (t, i) => {
      if ("musicCarouselShelfRenderer" === t) {
        const t =
            i.header &&
            (i.header.musicCarouselShelfBasicHeaderRenderer || i.header.musicCarouselShelfHeaderRenderer),
          s = (i.contents || []).map(rawItem).filter(Boolean);
        return (s.length && e.push({ title: txt(t && t.title) || "", items: s }), !1);
      }
      if ("musicShelfRenderer" === t || "musicPlaylistShelfRenderer" === t) {
        const t = (i.contents || []).map(rawItem).filter(Boolean);
        return (
          t.length &&
            e.push({
              title: txt(i.title) || "",
              items: t,
              more:
                i.bottomEndpoint &&
                i.bottomEndpoint.browseEndpoint &&
                i.bottomEndpoint.browseEndpoint.browseId,
            }),
          !1
        );
      }
    }),
    e
  );
}
function rawHeader(t) {
  let e = null;
  return (
    walk(t, (t, i) => {
      if (e) return !1;
      if (
        /^music(Immersive|Visual|Detail|Responsive|Editable)?(Playlist)?Header(Renderer)?$/.test(t) &&
        i &&
        i.title
      ) {
        const t =
          (i.thumbnail &&
            (i.thumbnail.musicThumbnailRenderer || i.thumbnail.croppedSquareThumbnailRenderer) &&
            (i.thumbnail.musicThumbnailRenderer || i.thumbnail.croppedSquareThumbnailRenderer).thumbnail) ||
          (i.foregroundThumbnail &&
            i.foregroundThumbnail.musicThumbnailRenderer &&
            i.foregroundThumbnail.musicThumbnailRenderer.thumbnail);
        return (
          (e = {
            title: txt(i.title),
            subtitle: txt(i.straplineTextOne) || txt(i.subtitle),
            info: txt(i.secondSubtitle) || txt(i.subtitle),
            thumb: bigArt(bestThumb(t && t.thumbnails)),
            desc: txt(
              i.description &&
                (i.description.musicDescriptionShelfRenderer
                  ? i.description.musicDescriptionShelfRenderer.description
                  : i.description),
            ),
          }),
          !1
        );
      }
    }),
    e || { title: "", subtitle: "", thumb: "" }
  );
}
async function getCharts(t) {
  return parseShelvesRaw(
    await yt("browse", { browseId: "FEmusic_charts", formData: { selectedValues: [t || "ZZ"] } }, "MUSIC"),
  );
}
async function getExplore() {
  return parseShelvesRaw(await yt("browse", { browseId: "FEmusic_explore" }, "MUSIC"));
}
async function getArtistPage(t) {
  const e = await yt("browse", { browseId: t }, "MUSIC");
  return { header: rawHeader(e), shelves: parseShelvesRaw(e) };
}
async function getAlbumPage(t) {
  const e = await yt("browse", { browseId: t }, "MUSIC"),
    i = rawHeader(e),
    s = parseShelvesRaw(e),
    n = [];
  for (const t of s) for (const e of t.items) "song" !== e.kind || n.some((t) => t.id === e.id) || n.push(e);
  return (
    n.forEach((t) => {
      (t.artist || (t.artist = i.subtitle),
        t.album || (t.album = i.title),
        (t.thumb && !/i\.ytimg/.test(t.thumb)) || (t.art = i.thumb),
        (t.square = !0));
    }),
    { header: i, tracks: n, shelves: s.filter((t) => t.items.some((t) => "song" !== t.kind)) }
  );
}
async function getMusicPlaylist(t) {
  const e = t.startsWith("VL") ? t : "VL" + t,
    i = await musicPlaylistRaw(e).catch(() => ({ header: {}, tracks: [] }));
  if (i.tracks.length) return i;
  const s = await getYtPlaylistAny(e.replace(/^VL/, ""));
  return { header: { title: s.title, subtitle: s.subtitle, thumb: s.art }, tracks: s.tracks };
}
async function findArtistId(t) {
  const e = await yt("search", { query: t, params: "EgWKAQIgAWoKEAoQAxAEEAkQBQ==" }, "MUSIC");
  let i = null;
  return (
    walk(
      e,
      (t, e) =>
        !i && ("browseEndpoint" === t && e && /^UC/.test(e.browseId || "") ? ((i = e.browseId), !1) : void 0),
    ),
    i
  );
}
function parsePanel(t) {
  const e = [];
  return (
    walk(t, (t, i) => {
      if ("playlistPanelVideoRenderer" === t && i && i.videoId) {
        const t = txt(i.longBylineText || i.shortBylineText).split(" • ");
        return (
          e.push({
            id: i.videoId,
            title: txt(i.title),
            artist: t[0] || "",
            album: t[1] && !/^\d{4}$/.test(t[1]) ? t[1] : "",
            duration: txt(i.lengthText),
            durSec: parseDur(txt(i.lengthText)),
            thumb: bigArt(bestThumb(i.thumbnail && i.thumbnail.thumbnails)) || ytThumb(i.videoId),
            square: !0,
            source: "youtube",
            explicit: isExplicit(i) || void 0,
          }),
          !1
        );
      }
    }),
    e
  );
}
async function getRadio(t, e) {
  const i = e
      ? { continuation: e }
      : {
          videoId: t,
          playlistId: "RDAMVM" + t,
          isAudioOnly: !0,
          tunerSettingValue: "AUTOMIX_SETTING_NORMAL",
          enablePersistentPlaylistPanel: !0,
        },
    s = await yt("next", i, "MUSIC");
  let n = null;
  return (
    walk(
      s,
      (t, e) =>
        !n &&
        (("nextRadioContinuationData" === t || "nextContinuationData" === t) && e && e.continuation
          ? ((n = e.continuation), !1)
          : void 0),
    ),
    { items: parsePanel(s), cont: n }
  );
}
function cleanTitle(t) {
  return String(t || "")
    .replace(
      /\s*[\(\[][^\)\]]*(official|video|audio|lyric|visuali[sz]er|mv|hd|4k|remaster|explicit|clean|live at)[^\)\]]*[\)\]]/gi,
      "",
    )
    .replace(/\s*(\||｜).*$/, "")
    .replace(/\s+(ft\.?|feat\.?)\s.*$/i, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}
function splitArtistTitle(t) {
  let e = cleanTitle(t.title),
    i = String(t.artist || "")
      .replace(/\s*-\s*Topic$/i, "")
      .replace(/VEVO$/i, "")
      .trim();
  const s = e.match(/^(.+?)\s+[-–—]\s+(.+)$/);
  return (
    s &&
      (!i || norm(s[1]).includes(norm(i)) || norm(i).includes(norm(s[1])) || "spotify" !== t.source) &&
      ((i = s[1].trim()), (e = s[2].trim())),
    { title: e, artist: i.split(/,| & | x /i)[0].trim() }
  );
}
function parseLRC(t) {
  const e = [];
  let i = 0;
  for (const s of String(t || "").split(/\r?\n/)) {
    const t = s.match(/^\[offset:\s*([+-]?\d+)\]/i);
    if (t) {
      i = +t[1] / 1e3;
      continue;
    }
    const n = [...s.matchAll(/\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g)];
    if (!n.length) continue;
    const r = s
      .replace(/\[[^\]]*\]/g, "")
      .replace(/<\d+:\d+(?:\.\d+)?>/g, "")
      .trim();
    for (const t of n)
      e.push({
        t: 60 * +t[1] + +t[2] + (t[3] ? +("0." + t[3].padStart(2, "0").slice(0, 3)) : 0) - i,
        text: r,
      });
  }
  return e.sort((t, e) => t.t - e.t);
}
async function lrclib(t) {
  const { title: e, artist: i } = splitArtistTitle(t),
    s = {
      "User-Agent": "Tunebox/3.0 (Android music player)",
      "Lrclib-Client": "Tunebox v3.0",
      "Accept-Encoding": "gzip",
    },
    q = (t) => encodeURIComponent(t || ""),
    pick = (e) => {
      e = (e || []).filter((t) => t && (t.syncedLyrics || t.plainLyrics));
      const i = t.durSec || 0;
      e.sort(
        (t, e) =>
          (e.syncedLyrics ? 100 : 0) -
          (i ? Math.abs((e.duration || 0) - i) : 0) -
          ((t.syncedLyrics ? 100 : 0) - (i ? Math.abs((t.duration || 0) - i) : 0)),
      );
      const s = e[0];
      return s && i && s.duration && Math.abs(s.duration - i) > 12 ? null : s || null;
    };
  if (i) {
    try {
      const n = await http(
        "GET",
        `https://lrclib.net/api/get?track_name=${q(e)}&artist_name=${q(i)}${t.album ? "&album_name=" + q(t.album) : ""}${t.durSec ? "&duration=" + Math.round(t.durSec) : ""}`,
        s,
      );
      if (200 === n.status) {
        const t = parseJSONReply(n, "lrclib");
        if (t.syncedLyrics || t.plainLyrics) return t;
      }
    } catch (t) {
      log("lrclib get", t.message);
    }
    try {
      const t = pick(
        await getJSON(`https://lrclib.net/api/search?track_name=${q(e)}&artist_name=${q(i)}`, s),
      );
      if (t) return t;
    } catch (t) {
      log("lrclib search", t.message);
    }
  }
  try {
    return pick(await getJSON(`https://lrclib.net/api/search?q=${q((i + " " + e).trim())}`, s));
  } catch (t) {
    log("lrclib q", t.message);
  }
  return null;
}
async function ytmLyrics(t) {
  const e = await yt("next", { videoId: t, isAudioOnly: !0 }, "MUSIC");
  let i = null;
  if (
    (walk(
      e,
      (t, e) =>
        !i &&
        ("browseEndpoint" === t && e && /^MPLYt/.test(e.browseId || "") ? ((i = e.browseId), !1) : void 0),
    ),
    !i)
  )
    return null;
  const s = await yt("browse", { browseId: i }, "MUSIC");
  let n = "",
    r = "";
  return (
    walk(s, (t, e) => {
      if ("musicDescriptionShelfRenderer" === t && e)
        return ((n = txt(e.description)), (r = txt(e.footer)), !1);
    }),
    n ? { plainLyrics: n, source: r } : null
  );
}
async function fetchLyrics(t) {
  let e = null;
  try {
    const i = await lrclib(t);
    i &&
      (e = {
        lrc: i.syncedLyrics || "",
        plain: i.plainLyrics || "",
        src: "LRCLIB",
        instrumental: !!i.instrumental,
      });
  } catch (t) {
    log("lyrics lrclib", t.message);
  }
  if ((!e || !e.lrc) && t.id && !/^local_/.test(t.id))
    try {
      const i = await ytmLyrics(t.id);
      i && !e && (e = { lrc: "", plain: i.plainLyrics, src: i.source || "YouTube Music" });
    } catch (t) {
      log("lyrics ytm", t.message);
    }
  return e;
}
async function getYtPlaylistAny(t, e) {
  const i = [],
    done = (t, e) => (log("playlist via", e, t.tracks.length, "tracks"), (t.via = e), t);
  try {
    const s = await withTimeout(ytPlaylist(t, e), 24e4, "web");
    if (s.tracks.length) return done(s, "YouTube web");
    i.push("web: 0 tracks");
  } catch (t) {
    i.push("web: " + t.message);
  }
  try {
    const e = await withTimeout(musicPlaylistRaw("VL" + t), 6e4, "music");
    if (e.tracks.length)
      return done(
        {
          kind: "playlist",
          source: "youtube",
          title: e.header.title || "YouTube playlist",
          subtitle: e.header.subtitle,
          art: e.header.thumb || e.tracks[0].thumb,
          tracks: e.tracks,
        },
        "YouTube Music",
      );
    i.push("music: 0 tracks");
  } catch (t) {
    i.push("music: " + t.message);
  }
  try {
    const s = await withTimeout(ytjsPlaylist(t, e), 9e4, "youtubei.js");
    if (s.tracks.length) return done(s, "youtubei.js");
    i.push("youtubei.js: 0 tracks");
  } catch (t) {
    i.push("youtubei.js: " + t.message);
  }
  if (prefs.fallback) {
    for (const e of (await invidiousInstances().catch(() => [])).slice(0, 3))
      try {
        const i = [];
        let s = "",
          n = "";
        for (let r = 1; r <= 10; r++) {
          const a = await getJSON(e + "/api/v1/playlists/" + t + "?page=" + r);
          ((s = a.title || s), (n = a.author || n));
          const o = (a.videos || []).filter((t) => t.videoId && !i.some((e) => e.id === t.videoId));
          if (
            (o.forEach((t) =>
              i.push({
                id: t.videoId,
                title: t.title,
                artist: t.author,
                durSec: t.lengthSeconds || 0,
                duration: fmt(t.lengthSeconds),
                thumb: ytThumb(t.videoId),
                source: "youtube",
              }),
            ),
            !o.length || i.length >= (a.videoCount || 0))
          )
            break;
        }
        if (i.length)
          return done(
            {
              kind: "playlist",
              source: "youtube",
              title: s || "YouTube playlist",
              subtitle: n,
              art: i[0].thumb,
              tracks: i,
            },
            "Invidious",
          );
      } catch (t) {
        i.push("invidious: " + t.message);
      }
    for (const e of (prefs.piped || "")
      .split(/[\s,]+/)
      .filter((t) => /^https?:\/\//.test(t))
      .map((t) => t.replace(/\/+$/, ""))
      .slice(0, 3))
      try {
        let i = await getJSON(e + "/playlists/" + t);
        const s = [],
          n = i.name,
          r = i.uploader;
        for (
          let n = 0;
          n < 10 &&
          i &&
          ((i.relatedStreams || []).forEach((t) => {
            const e = (t.url || "").match(/v=([A-Za-z0-9_-]{11})/);
            e &&
              !s.some((t) => t.id === e[1]) &&
              s.push({
                id: e[1],
                title: t.title,
                artist: (t.uploaderName || "").replace(/ - Topic$/, ""),
                durSec: t.duration || 0,
                duration: fmt(t.duration),
                thumb: ytThumb(e[1]),
                source: "youtube",
              });
          }),
          i.nextpage);
          n++
        )
          i = await getJSON(
            e + "/nextpage/playlists/" + t + "?nextpage=" + encodeURIComponent(i.nextpage),
          ).catch(() => null);
        if (s.length)
          return done(
            {
              kind: "playlist",
              source: "youtube",
              title: n || "YouTube playlist",
              subtitle: r,
              art: s[0].thumb,
              tracks: s,
            },
            "Piped",
          );
      } catch (t) {
        i.push("piped: " + t.message);
      }
  }
  log("playlist failed:", i.join(" | "));
  const s = new Error(
    "Couldn't read this playlist. It may be private, or YouTube blocked every method. Details are in System → log.",
  );
  throw ((s.details = i), s);
}
async function musicPlaylistRaw(t) {
  let e = await yt("browse", { browseId: t }, "MUSIC");
  const i = rawHeader(e),
    s = [],
    n = new Set();
  for (let t = 0; t < 20; t++) {
    walk(e, (t, e) => {
      if ("musicResponsiveListItemRenderer" === t) {
        const t = parseMusicItem(e);
        return (t && !n.has(t.id) && (n.add(t.id), s.push(t)), !1);
      }
    });
    const t = findCont(e);
    if (!t || s.length >= 1e3) break;
    e = await yt("browse", { continuation: t }, "MUSIC");
  }
  return { header: i, tracks: s };
}
async function ytjsPlaylist(t, e) {
  const i = await ytjs();
  let s = await i.getPlaylist(t);
  const n = [],
    r = new Set(),
    take = (t) => {
      for (const e of t || []) {
        const t = e.id || e.content_id || (e.endpoint && e.endpoint.payload && e.endpoint.payload.videoId);
        if (!t || r.has(t) || !/^[A-Za-z0-9_-]{11}$/.test(t)) continue;
        r.add(t);
        const i = String(
            (e.title && (e.title.text || e.title.toString())) ||
              (e.metadata && e.metadata.title && (e.metadata.title.text || e.metadata.title.toString())) ||
              "",
          ),
          s = String((e.author && e.author.name) || "").replace(/ - Topic$/, ""),
          a = (e.duration && e.duration.seconds) || 0;
        n.push({
          id: t,
          title: i,
          artist: s,
          durSec: a,
          duration: fmt(a),
          thumb: ytThumb(t),
          source: "youtube",
        });
      }
    };
  take(s.items || s.videos);
  for (let t = 0; t < 25 && s.has_continuation && n.length < 1e3; t++)
    ((s = await s.getContinuation()), take(s.items || s.videos), e && e(n.length));
  const a = s.info || {};
  return {
    kind: "playlist",
    source: "youtube",
    title: a.title || "YouTube playlist",
    subtitle: (a.author && a.author.name) || "",
    art: n[0] && n[0].thumb,
    tracks: n,
  };
}
async function ytMix(t, e) {
  const i = { playlistId: t };
  e && (i.videoId = e);
  let s = [];
  try {
    s = parsePanel(await yt("next", i, "WEB"));
  } catch (t) {
    log("mix web", t.message);
  }
  if (!s.length)
    try {
      s = parsePanel(await yt("next", Object.assign({ isAudioOnly: !0 }, i), "MUSIC"));
    } catch (t) {
      log("mix music", t.message);
    }
  if (!s.length) throw new Error("Couldn't read this YouTube Mix");
  return {
    kind: "playlist",
    source: "youtube",
    title: "YouTube Mix",
    subtitle: s[0].artist,
    art: s[0].thumb,
    tracks: s,
  };
}
const argbHex = (t) => (null == t ? "" : "#" + ((Number(t) >>> 0) & 16777215).toString(16).padStart(6, "0"));
async function getMoods() {
  const t = await yt("browse", { browseId: "FEmusic_moods_and_genres" }, "MUSIC"),
    e = [];
  if (
    (walk(t, (t, i) => {
      if ("gridRenderer" === t && i) {
        const t = i.header && (i.header.gridHeaderRenderer || i.header.musicCarouselShelfBasicHeaderRenderer),
          s = (i.items || [])
            .map((t) => t.musicNavigationButtonRenderer)
            .filter(Boolean)
            .map((t) => {
              const e = (t.clickCommand && t.clickCommand.browseEndpoint) || {};
              return {
                title: txt(t.buttonText),
                color: argbHex(t.solid && t.solid.leftStripeColor),
                browseId: e.browseId,
                params: e.params,
              };
            })
            .filter((t) => t.browseId && t.title);
        return (s.length && e.push({ title: txt(t && t.title) || "", items: s }), !1);
      }
    }),
    !e.length)
  ) {
    const i = [];
    (walk(t, (t, e) => {
      if ("musicNavigationButtonRenderer" === t && e) {
        const t = (e.clickCommand && e.clickCommand.browseEndpoint) || {};
        return (
          t.browseId &&
            i.push({
              title: txt(e.buttonText),
              color: argbHex(e.solid && e.solid.leftStripeColor),
              browseId: t.browseId,
              params: t.params,
            }),
          !1
        );
      }
    }),
      i.length && e.push({ title: "Moods & genres", items: i }));
  }
  return e;
}
async function getMoodCategory(t, e) {
  const i = await yt("browse", e ? { browseId: t, params: e } : { browseId: t }, "MUSIC");
  return { header: rawHeader(i), shelves: parseShelvesRaw(i) };
}
async function getNewReleases() {
  return parseShelvesRaw(await yt("browse", { browseId: "FEmusic_new_releases" }, "MUSIC"));
}
async function getMusicHome() {
  return parseShelvesRaw(await yt("browse", { browseId: "FEmusic_home" }, "MUSIC"));
}
