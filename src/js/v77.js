(prefs.src77 || (prefs.src77 = "youtube"),
  "soundcloud" === prefs.srcMode && ((prefs.src77 = "soundcloud"), (prefs.srcMode = "all")),
  prefs.conn77 || (prefs.conn77 = {}));
const SM77 = load("srcMeta77", {});
let smSave77 = 0;
function meta77(t, e) {
  return (
    e &&
      ((SM77[t] = Object.assign(SM77[t] || {}, e)),
      clearTimeout(smSave77),
      (smSave77 = setTimeout(() => {
        const t = Object.keys(SM77);
        (t.length > 4e3 && t.slice(0, t.length - 4e3).forEach((t) => delete SM77[t]),
          save("srcMeta77", SM77));
      }, 800))),
    SM77[t]
  );
}
const key77 = (t) => {
    let e = 5381;
    for (const a of String(t)) e = ((e << 5) + e + a.charCodeAt(0)) >>> 0;
    let a = 52711;
    for (const e of String(t)) a = (((a << 5) + a) ^ e.charCodeAt(0)) >>> 0;
    return e.toString(36).padStart(7, "0") + a.toString(36).padStart(7, "0");
  },
  fmtT77 = (t) => ((t.duration = t.durSec ? fmt(t.durSec) : ""), t),
  H77 = (t) => Object.assign({ "User-Agent": WEB_UA, "Accept-Language": "en-US,en;q=0.9" }, t || {});
const svc77 = (t) =>
  /bandcamp|bcbits/.test(t)
    ? "Bandcamp"
    : /archive\.org/.test(t)
      ? "Internet Archive"
      : /hearthis/.test(t)
        ? "Hearthis.at"
        : /freemusicarchive/.test(t)
          ? "Free Music Archive"
          : /jamendo/.test(t)
            ? "Jamendo"
            : /audiomack/.test(t)
              ? "Audiomack"
              : "Source";
async function getJ77(t, e) {
  const a = svc77(t),
    r = await rget80(a, "GET", httpsUp80(t), H77(Object.assign({ Accept: "application/json" }, e)));
  if (200 !== r.status) throw statusErr80(a, r);
  return jsonOr80(a, r);
}
async function getH77(t, e) {
  const a = svc77(t),
    r = await rget80(a, "GET", httpsUp80(t), H77(Object.assign({ Accept: "text/html" }, e)));
  if (200 !== r.status) throw statusErr80(a, r);
  return String(r.body || "");
}
const unesc77 = (t) =>
    "function" == typeof htmlUnesc
      ? htmlUnesc(t)
      : String(t)
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&amp;/g, "&"),
  durIso77 = (t) => {
    const e = /PT(?:(\d+)H)?(?:(\d+)M)?(?:([\d.]+)S)?/.exec(t || "");
    return e ? 3600 * (+e[1] || 0) + 60 * (+e[2] || 0) + Math.round(+e[3] || 0) : 0;
  },
  mmss77 = (t) => {
    if ("number" == typeof t) return Math.round(t);
    const e = String(t || "")
      .split(":")
      .map(Number);
    return e.some(isNaN) ? Math.round(+t || 0) : e.reduce((t, e) => 60 * t + e, 0);
  };
function sha1_77(t) {
  const e = t.length,
    a = new Uint32Array(80),
    r = [1732584193, 4023233417, 2562383102, 271733878, 3285377520],
    n = ((e + 9 + 63) >> 6) << 6,
    s = new Uint8Array(n);
  (s.set(t), (s[e] = 128));
  const o = 8 * e;
  for (let t = 0; t < 4; t++) s[n - 1 - t] = (o / Math.pow(2, 8 * t)) & 255;
  for (let t = 0; t < n; t += 64) {
    for (let e = 0; e < 16; e++)
      a[e] = (s[t + 4 * e] << 24) | (s[t + 4 * e + 1] << 16) | (s[t + 4 * e + 2] << 8) | s[t + 4 * e + 3];
    for (let t = 16; t < 80; t++) {
      const e = a[t - 3] ^ a[t - 8] ^ a[t - 14] ^ a[t - 16];
      a[t] = (e << 1) | (e >>> 31);
    }
    let [e, n, o, i, c] = r;
    for (let t = 0; t < 80; t++) {
      const r =
        (((e << 5) | (e >>> 27)) +
          (t < 20
            ? (n & o) | (~n & i)
            : t < 40
              ? n ^ o ^ i
              : t < 60
                ? (n & o) | (n & i) | (o & i)
                : n ^ o ^ i) +
          c +
          (t < 20 ? 1518500249 : t < 40 ? 1859775393 : t < 60 ? 2400959708 : 3395469782) +
          a[t]) >>>
        0;
      ((c = i), (i = o), (o = (n << 30) | (n >>> 2)), (n = e), (e = r));
    }
    ((r[0] = (r[0] + e) >>> 0),
      (r[1] = (r[1] + n) >>> 0),
      (r[2] = (r[2] + o) >>> 0),
      (r[3] = (r[3] + i) >>> 0),
      (r[4] = (r[4] + c) >>> 0));
  }
  const i = new Uint8Array(20);
  return (
    r.forEach((t, e) => {
      ((i[4 * e] = t >>> 24),
        (i[4 * e + 1] = (t >>> 16) & 255),
        (i[4 * e + 2] = (t >>> 8) & 255),
        (i[4 * e + 3] = 255 & t));
    }),
    i
  );
}
function hmacSha1b64_77(t, e) {
  const enc = (t) => new TextEncoder().encode(t);
  let a = enc(t);
  a.length > 64 && (a = sha1_77(a));
  const r = new Uint8Array(64);
  r.set(a);
  const n = r.map((t) => 54 ^ t),
    s = r.map((t) => 92 ^ t),
    o = enc(e),
    i = new Uint8Array(64 + o.length);
  (i.set(n), i.set(o, 64));
  const c = new Uint8Array(84);
  return (c.set(s), c.set(sha1_77(i), 64), btoa(String.fromCharCode(...sha1_77(c))));
}
const pct77 = (t) =>
  encodeURIComponent(t).replace(/[!'()*]/g, (t) => "%" + t.charCodeAt(0).toString(16).toUpperCase());
function oauth1_77(t, e, a, r, n) {
  const s = {
      oauth_consumer_key: r,
      oauth_nonce: Math.random().toString(36).slice(2) + Date.now().toString(36),
      oauth_signature_method: "HMAC-SHA1",
      oauth_timestamp: String(Math.floor(Date.now() / 1e3)),
      oauth_version: "1.0",
    },
    o = Object.assign({}, a, s),
    i =
      t +
      "&" +
      pct77(e) +
      "&" +
      pct77(
        Object.keys(o)
          .sort()
          .map((t) => pct77(t) + "=" + pct77(o[t]))
          .join("&"),
      );
  return (
    (s.oauth_signature = hmacSha1b64_77(pct77(n) + "&", i)),
    e +
      "?" +
      Object.keys(Object.assign({}, a, s))
        .map((t) => pct77(t) + "=" + pct77(Object.assign({}, a, s)[t]))
        .join("&")
  );
}
const SRC77 = {
    youtube: { name: "YouTube", color: "#ff2a2a" },
    soundcloud: {
      name: "SoundCloud",
      color: "#ff5500",
      prefix: "sc",
      search: (t, e) => scSearch76(t, e),
      link: /soundcloud\.com\//i,
      resolve: (t) => scResolve76(t),
    },
    bandcamp: {
      name: "Bandcamp",
      color: "#1da0c3",
      prefix: "bc",
      link: /bandcamp\.com\/(track|album)\/|^https?:\/\/[\w-]+\.bandcamp\.com\/?$/i,
      async search(t) {
        const e = await rget80(
          "Bandcamp",
          "POST",
          "https://bandcamp.com/api/bcsearch_public_api/1/autocomplete_elastic",
          H77({
            "Content-Type": "application/json",
            Accept: "application/json",
            Origin: "https://bandcamp.com",
            Referer: "https://bandcamp.com/",
          }),
          JSON.stringify({ search_text: t, search_filter: "t", full_page: !0, fan_id: null }),
        );
        if (200 !== e.status) throw statusErr80("Bandcamp", e);
        const a = ((jsonOr80("Bandcamp", e) || {}).auto || {}).results;
        return {
          items: (Array.isArray(a) ? a : [])
            .filter((t) => "t" === t.type && t.item_url_path)
            .map((t) => {
              const e = "bc" + t.id;
              return (
                meta77(e, { u: t.item_url_path }),
                fmtT77({
                  id: e,
                  source: "bandcamp",
                  kind: "song",
                  title: t.name,
                  artist: t.band_name || "",
                  album: t.album_name || "",
                  thumb: (t.img || "").replace(/_\d+\.jpg$/, "_10.jpg"),
                  extra: "Bandcamp",
                  durSec: 0,
                })
              );
            }),
          cont: null,
        };
      },
      async tralbum(t) {
        const e = await getH77(t),
          a = /data-tralbum=(["'])(\{.+?\})\1/.exec(e);
        if (!a) throw rerr80("Bandcamp", "no_stream", "Bandcamp page has no tracks");
        let r;
        try {
          r = JSON.parse(unesc77(a[2])) || {};
        } catch (t) {
          throw rerr80("Bandcamp", "bad_reply", "Bandcamp changed its page (unreadable track list)");
        }
        const
          n = (/<meta property="og:image" content="([^"]+)"/.exec(e) || [])[1] || "",
          s = t.replace(/^(https?:\/\/[^/]+).*$/, "$1"),
          o = (Array.isArray(r.trackinfo) ? r.trackinfo : [])
            .filter((t) => t && t.duration)
            .map((e) => {
              const a = "bc" + (e.track_id || e.id),
                o = e.title_link ? s + e.title_link : t,
                i = e.file && (e.file["mp3-128"] || Object.values(e.file)[0]);
              return i
                ? (meta77(a, { u: o, s: httpsUp80(i), at: Date.now(), d: Math.round(e.duration) }),
                  fmtT77({
                    id: a,
                    source: "bandcamp",
                    kind: "song",
                    title: e.title,
                    artist: e.artist || r.artist || "",
                    album: (r.current || {}).title || "",
                    durSec: Math.round(e.duration),
                    thumb: n,
                    extra: "Bandcamp",
                  }))
                : fmtT77({
                    source: "bandcamp",
                    title: e.title,
                    artist: e.artist || r.artist || "",
                    album: (r.current || {}).title || "",
                    durSec: Math.round(e.duration),
                    art: n,
                    thumb: n,
                  });
            });
        return { title: (r.current || {}).title || "Bandcamp", subtitle: r.artist || "", art: n, items: o };
      },
      resolve: (t) => SRC77.bandcamp.tralbum(t.split("?")[0]),
      async streams(t, r) {
        const e = meta77(t) || {};
        if (!e.u) throw rerr80("Bandcamp", "not_found", "this song's page is unknown — search for it again");
        let a = e.s;
        if (
          ((!a || (r && r.fresh) || Date.now() - (e.at || 0) > 108e5 || !streamFresh80(a, e.at)) &&
            (await SRC77.bandcamp.tralbum(e.u), (a = (meta77(t) || {}).s)),
          !a)
        )
          throw rerr80("Bandcamp", "paywalled", "Bandcamp doesn't stream this track for free (buy it to listen)");
        return [{ url: httpsUp80(a), mime: "audio/mpeg", ext: "mp3", durSec: (meta77(t) || {}).d || 0 }];
      },
    },
    archive: {
      name: "Internet Archive",
      color: "#9aa4b1",
      prefix: "ia",
      link: /archive\.org\/(details|download)\//i,
      async item(t) {
        const e = await getJ77("https://archive.org/metadata/" + encodeURIComponent(t)),
          a = (e && e.metadata) || {},
          r = (Array.isArray(e && e.files) ? e.files : []).filter(
            (t) => t && /mp3/i.test(t.format || "") && /\.mp3$/i.test(t.name || ""),
          ),
          n = new Set(),
          s = r
            .filter((t) => {
              const e = (t.title || t.name).toLowerCase();
              return !n.has(e) && (n.add(e), !0);
            })
            .sort(
              (t, e) =>
                (+t.track || 0) - (+e.track || 0) || t.name.localeCompare(e.name, void 0, { numeric: !0 }),
            ),
          o = "https://archive.org/services/img/" + encodeURIComponent(t),
          i = [].concat(a.creator || "")[0] || "",
          c = s.slice(0, 200).map((e) => {
            const r = "ia" + key77(t + "/" + e.name);
            return (
              meta77(r, {
                s:
                  "https://archive.org/download/" +
                  encodeURIComponent(t) +
                  "/" +
                  e.name.split("/").map(encodeURIComponent).join("/"),
              }),
              fmtT77({
                id: r,
                source: "archive",
                kind: "song",
                title: e.title || e.name.replace(/\.mp3$/i, "").replace(/_/g, " "),
                artist: e.creator || e.artist || i,
                album: [].concat(a.title || "")[0] || "",
                durSec: mmss77(e.length),
                thumb: o,
                extra: "Internet Archive",
              })
            );
          });
        return { title: [].concat(a.title || t)[0], subtitle: i, art: o, items: c };
      },
      async search(t) {
        const e = (
            (
              (
                await getJ77(
                  "https://archive.org/advancedsearch.php?q=" +
                    encodeURIComponent("(" + t + ") AND mediatype:(audio)") +
                    "&fl[]=identifier&rows=8&output=json&sort[]=downloads+desc",
                )
              ).response || {}
            ).docs || []
          ).map((t) => t.identifier),
          a = await Promise.all(e.map((t) => SRC77.archive.item(t).catch(() => ({ items: [] })))),
          r = norm(t),
          n = [];
        return (
          a.forEach((t) => {
            const e = t.items.filter((t) => norm(t.title + " " + t.artist).includes(r));
            n.push(...(e.length ? e : t.items).slice(0, 8));
          }),
          { items: n.slice(0, 60), cont: null }
        );
      },
      resolve(t) {
        const e = /archive\.org\/(?:details|download)\/([^/?#]+)/.exec(t);
        return SRC77.archive.item(decodeURIComponent(e[1]));
      },
      async streams(t) {
        const e = meta77(t);
        if (!e || !e.s) throw rerr80("Internet Archive", "not_found", "unknown file — search for it again");
        return [{ url: httpsUp80(e.s), mime: "audio/mpeg", ext: "mp3" }];
      },
    },
    hearthis: {
      name: "Hearthis.at",
      color: "#e6003c",
      prefix: "ht",
      link: /hearthis\.at\//i,
      conv(t) {
        const e = "ht" + t.id;
        return (
          meta77(e, { s: t.stream_url, d: t.download_url || "", u: t.permalink_url }),
          fmtT77({
            id: e,
            source: "hearthis",
            kind: "song",
            title: t.title,
            artist: (t.user || {}).username || "",
            durSec: +t.duration || 0,
            thumb: t.artwork_url || (t.user || {}).avatar_url || "",
            extra: "Hearthis.at",
          })
        );
      },
      async search(t) {
        const e = await getJ77(
          "https://api-v2.hearthis.at/search/?t=" + encodeURIComponent(t) + "&type=tracks&page=1&count=30",
        );
        return {
          items: (Array.isArray(e) ? e : []).filter((t) => t.stream_url).map((t) => SRC77.hearthis.conv(t)),
          cont: null,
        };
      },
      async resolve(t) {
        const e = await getJ77(t.replace(/^https?:\/\/(www\.)?hearthis\.at/, "https://api-v2.hearthis.at"));
        return Array.isArray(e)
          ? { title: "Hearthis.at", items: e.filter((t) => t.stream_url).map((t) => SRC77.hearthis.conv(t)) }
          : e.tracks
            ? {
                title: e.title || "Hearthis.at set",
                items: e.tracks.filter((t) => t.stream_url).map((t) => SRC77.hearthis.conv(t)),
              }
            : { title: e.title, items: [SRC77.hearthis.conv(e)] };
      },
      async streams(t) {
        const e = meta77(t);
        if (!e || !e.s) throw rerr80("Hearthis.at", "not_found", "unknown track — search for it again");
        return [
          e.d ? { url: httpsUp80(e.d), mime: "audio/mpeg", ext: "mp3", dl: !0 } : null,
          { url: httpsUp80(e.s), mime: "audio/mpeg", ext: "mp3" },
        ].filter(Boolean);
      },
    },
    fma: {
      name: "Free Music Archive",
      color: "#4caf50",
      prefix: "fm",
      link: /freemusicarchive\.org\//i,
      parse(t) {
        const e = [];
        for (const a of t.matchAll(/data-track-info=(["'])(\{.+?\})\1/g)) {
          let t;
          try {
            t = JSON.parse(unesc77(a[2]));
          } catch (t) {
            continue;
          }
          const r = t.playbackUrl || t.fileUrl || t.downloadUrl;
          if (!r || !t.id) continue;
          const n = "fm" + t.id;
          (meta77(n, { s: r, d: t.downloadUrl || "" }),
            e.push(
              fmtT77({
                id: n,
                source: "fma",
                kind: "song",
                title: t.title || "Untitled",
                artist: t.artistName || "",
                album: t.albumTitle || "",
                durSec: mmss77(t.duration),
                thumb: t.image || t.imageUrl || "",
                extra: "Free Music Archive",
              }),
            ));
        }
        const a = new Set();
        return e.filter((t) => !a.has(t.id) && a.add(t.id));
      },
      search: async (t) => ({
        items: SRC77.fma.parse(
          await getH77("https://freemusicarchive.org/search?adv=1&quicksearch=" + encodeURIComponent(t)),
        ),
        cont: null,
      }),
      async resolve(t) {
        const e = await getH77(t);
        return {
          title: ((/<title>([^<]+)/.exec(e) || [])[1] || "Free Music Archive").replace(
            /\s*[|–-]\s*Free Music Archive.*$/,
            "",
          ),
          items: SRC77.fma.parse(e),
        };
      },
      async streams(t) {
        const e = meta77(t);
        if (!e || !e.s) throw rerr80("Free Music Archive", "not_found", "unknown track — search for it again");
        return [
          e.d ? { url: httpsUp80(e.d), mime: "audio/mpeg", ext: "mp3", dl: !0 } : null,
          { url: httpsUp80(e.s), mime: "audio/mpeg", ext: "mp3" },
        ].filter(Boolean);
      },
    },
    jamendo: {
      name: "Jamendo",
      color: "#f26a21",
      prefix: "jm",
      account: "jamendo",
      link: /jamendo\.com\/(track|album|playlist)\//i,
      async api(t, e) {
        const a = (prefs.conn77.jamendo || "").trim();
        if (!a) throw rerr80("Jamendo", "auth", "Connect Jamendo first: Settings → Connections");
        const r = await getJ77(
            "https://api.jamendo.com/v3.0/" + t + "/?client_id=" + encodeURIComponent(a) + "&format=json&" + e,
          ),
          n = (r && r.headers) || {};
        if ("failed" === n.status || !r || !Array.isArray(r.results))
          throw rerr80(
            "Jamendo",
            /client|credential|key/i.test(n.error_message || "") || 5 === +n.code ? "auth" : "bad_reply",
            "Jamendo: " + (n.error_message || "unexpected reply") + (n.code ? " (code " + n.code + ")" : ""),
          );
        return r;
      },
      conv(t) {
        const e = "jm" + t.id;
        return (
          meta77(e, {
            s: httpsUp80(t.audio || "https://mp3d.jamendo.com/?trackid=" + t.id + "&format=mp32"),
            d: httpsUp80((!1 !== t.audiodownload_allowed && t.audiodownload) || ""),
          }),
          fmtT77({
            id: e,
            source: "jamendo",
            kind: "song",
            title: t.name,
            artist: t.artist_name || "",
            album: t.album_name || "",
            durSec: +t.duration || 0,
            thumb: t.image || t.album_image || "",
            extra: "Jamendo",
          })
        );
      },
      search: async (t) => ({
        items: (
          (await SRC77.jamendo.api("tracks", "limit=40&audioformat=mp32&search=" + encodeURIComponent(t)))
            .results || []
        ).map((t) => SRC77.jamendo.conv(t)),
        cont: null,
      }),
      async resolve(t) {
        const e = /jamendo\.com\/(?:[a-z]{2}\/)?(track|album|playlist)\/(\d+)/.exec(t);
        if (!e) throw new Error("Unknown Jamendo link");
        if ("track" === e[1]) {
          const t = await SRC77.jamendo.api("tracks", "id=" + e[2] + "&audioformat=mp32");
          return {
            title: ((t.results || [])[0] || {}).name || "Jamendo",
            items: (t.results || []).map((t) => SRC77.jamendo.conv(t)),
          };
        }
        if ("album" === e[1]) {
          const t =
            (
              await SRC77.jamendo.api(
                "tracks",
                "album_id=" + e[2] + "&limit=200&audioformat=mp32&order=position",
              )
            ).results || [];
          return {
            title: (t[0] || {}).album_name || "Album",
            subtitle: (t[0] || {}).artist_name || "",
            art: (t[0] || {}).album_image,
            items: t.map((t) => SRC77.jamendo.conv(t)),
          };
        }
        const a =
          ((await SRC77.jamendo.api("playlists/tracks", "id=" + e[2] + "&limit=200&audioformat=mp32"))
            .results || [])[0] || {};
        return {
          title: a.name || "Jamendo playlist",
          items: (a.tracks || []).map((t) =>
            SRC77.jamendo.conv(Object.assign({ artist_name: t.artist_name, album_image: t.image }, t)),
          ),
        };
      },
      async streams(t) {
        const e = meta77(t) || {},
          a = e.s || "https://mp3d.jamendo.com/?trackid=" + t.slice(2) + "&format=mp32";
        return [
          e.d ? { url: httpsUp80(e.d), mime: "audio/mpeg", ext: "mp3", dl: !0 } : null,
          { url: httpsUp80(a), mime: "audio/mpeg", ext: "mp3" },
        ].filter(Boolean);
      },
    },
    audiomack: {
      name: "Audiomack",
      color: "#ffa200",
      prefix: "am",
      account: "audiomack",
      link: /audiomack\.com\/[^/]+\/(song|album|playlist)\//i,
      async api(t, e) {
        const a = (prefs.conn77.amKey || "").trim(),
          r = (prefs.conn77.amSecret || "").trim();
        if (!a || !r) throw rerr80("Audiomack", "auth", "Connect Audiomack first: Settings → Connections");
        try {
          return await getJ77(oauth1_77("GET", "https://api.audiomack.com/v1/" + t, e || {}, a, r));
        } catch (t) {
          throw (
            "auth" === t.code &&
              (t.message = "Audiomack refused the key — check Settings → Connections and the phone's clock"),
            t
          );
        }
      },
      conv(t) {
        const e = "am" + t.id;
        return (
          meta77(e, { u: (t.links && t.links.self) || "" }),
          fmtT77({
            id: e,
            source: "audiomack",
            kind: "song",
            title: t.title,
            artist: t.artist || (t.uploader || {}).name || "",
            album: t.album || "",
            durSec: +t.duration || 0,
            thumb: t.image || t.image_base || "",
            extra: "Audiomack",
          })
        );
      },
      search: async (t) => ({
        items: ((await SRC77.audiomack.api("search", { q: t, show: "songs", limit: "30" })).results || [])
          .filter((t) => "song" === t.type || !t.type)
          .map((t) => SRC77.audiomack.conv(t)),
        cont: null,
      }),
      async resolve(t) {
        const e = /audiomack\.com\/([^/]+)\/(song|album|playlist)\/([^/?#]+)/.exec(t);
        if (!e) throw new Error("Unknown Audiomack link");
        const a = await SRC77.audiomack.api(
            ("song" === e[2] ? "music/song/" : "album" === e[2] ? "music/album/" : "playlist/") +
              e[1] +
              "/" +
              e[3],
          ),
          r = a.results || a,
          n = r.tracks || [r];
        return {
          title: r.title || "Audiomack",
          subtitle: r.artist || "",
          art: r.image,
          items: n
            .filter((t) => t && t.id)
            .map((t) => SRC77.audiomack.conv(Object.assign({ image: r.image }, t))),
        };
      },
      async streams(t) {
        const e = await SRC77.audiomack.api("music/play/" + t.slice(2), {
            environment: "android",
            section: "/search",
          }),
          r = e && "object" == typeof e ? e.results : null,
          a = httpsUp80(
            "string" == typeof e
              ? e.trim()
              : (e && (e.signedUrl || e.signed_url || e.url || e.streaming_url)) ||
                  ("string" == typeof r ? r : (r && (r.signedUrl || r.url || r.streaming_url)) || ""),
          );
        if (!/^https:/.test(a)) throw rerr80("Audiomack", "no_stream", "Audiomack didn't give a stream");
        return [
          {
            url: a,
            mime: /\.m4a|mp4/.test(a) ? "audio/mp4" : "audio/mpeg",
            ext: /\.m4a|mp4/.test(a) ? "m4a" : "mp3",
          },
        ];
      },
    },
  },
  srcOfId77 = (t) =>
    !t || !/^[a-z]{2}[0-9a-z]+$/.test(t) || (isSongId(t) && !SM77[t])
      ? null
      : Object.keys(SRC77).find(
          (e) => SRC77[e].prefix && "soundcloud" !== e && t.startsWith(SRC77[e].prefix),
        ) || null;
window.SRC77 = SRC77;
const connected77 = (t) => {
    const e = SRC77[t];
    return !(
      e &&
      e.account &&
      ("jamendo" === e.account
        ? !(prefs.conn77.jamendo || "").trim()
        : !(prefs.conn77.amKey || "").trim() || !(prefs.conn77.amSecret || "").trim())
    );
  },
  _fastStream77 = fastStream;
((fastStream = async function (t, e) {
  const a = srcOfId77(t);
  if (!a) return _fastStream77.apply(this, arguments);
  e = e || [];
  try {
    const e = await SRC77[a].streams(t, arguments[2] || {}),
      r = (e || []).find((t) => t && !t.dl) || (e || [])[0];
    if (!r || !r.url) throw rerr80(SRC77[a].name, "no_stream", "no stream for this track");
    return Object.assign({ src: SRC77[a].name.toUpperCase(), ua: WEB_UA, len: 0 }, r);
  } catch (t) {
    return (failPush80(e, SRC77[a].name, t), null);
  }
}),
  (window.fastStream = fastStream));
const _streamCandidates77 = streamCandidates;
((streamCandidates = async function* (t, e, a) {
  const r = srcOfId77(t);
  if (!r) return void (yield* _streamCandidates77(t, e, a));
  let n = [];
  try {
    n = await SRC77[r].streams(t, a || {});
  } catch (t) {
    return void failPush80(e, SRC77[r].name, t);
  }
  for (const t of n) yield Object.assign({ src: SRC77[r].name.toUpperCase(), ua: WEB_UA, len: 0 }, t);
}),
  (window.streamCandidates = streamCandidates));
let srcSearching77 = !1;
const _searchYT77 = searchYT;
((searchYT = async function (t, e, a) {
  return srcSearching77 && "youtube" !== prefs.src77 && SRC77[prefs.src77] && SRC77[prefs.src77].search
    ? SRC77[prefs.src77].search(t, a)
    : _searchYT77.apply(this, arguments);
}),
  (window.searchYT = searchYT));
const _doSearch77 = doSearch;
function srcBar77() {
  return `<div class="src77" id="src77"><span>Source</span><div class="srcl77">${Object.keys(SRC77)
    .map(
      (t) =>
        `<button class="sb77${prefs.src77 === t ? " on" : ""}${connected77(t) ? "" : " lock"}" data-src77="${t}" style="--sc:${SRC77[t].color}">${esc(SRC77[t].name)}${connected77(t) ? "" : " 🔒"}</button>`,
    )
    .join("")}</div></div>`;
}
function paintSrc77() {
  const t = $("#src77"),
    e = $("#searchForm");
  if (!e) return;
  (t ? (t.outerHTML = srcBar77()) : e.insertAdjacentHTML("beforebegin", srcBar77()),
    document.body.classList.toggle("src77o", "youtube" !== prefs.src77));
  const a = document.querySelector('#srchChips [data-sm="soundcloud"]');
  a && a.remove();
  const r = $("#q");
  r &&
    (r.placeholder =
      "youtube" === prefs.src77 ? "What do you want to listen to?" : "Search " + SRC77[prefs.src77].name);
}
((doSearch = async function (t, e) {
  if ("youtube" === prefs.src77 || !SRC77[prefs.src77]) return _doSearch77.apply(this, arguments);
  if (!connected77(prefs.src77))
    return (
      $("#v-search").classList.remove("idle"),
      void ($("#results").innerHTML =
        `<div class="empty"><div class="orb"></div><div class="big">Connect ${esc(SRC77[prefs.src77].name)}</div>Add it in Settings → Connections, then search again.<br><br><button class="btn ghost small" data-goconn77="1">Open Connections</button></div>`)
    );
  const a = prefs.srcMode;
  ((prefs.srcMode = "songs"), (srcSearching77 = !0));
  try {
    return await _doSearch77.apply(this, arguments);
  } finally {
    ((prefs.srcMode = a), (srcSearching77 = !1));
  }
}),
  (window.doSearch = doSearch),
  paintSrc77(),
  document.addEventListener("click", (t) => {
    const e = t.target.closest("[data-src77]");
    if (e)
      return (
        (prefs.src77 = e.dataset.src77),
        savePrefs(),
        paintSrc77(),
        void ("undefined" != typeof resQuery && resQuery && !$("#v-search").classList.contains("idle")
          ? doSearch(resQuery)
          : connected77(prefs.src77) || doSearch(""))
      );
    t.target.closest("[data-goconn77]") &&
      (show("settings"),
      setTimeout(() => {
        const t = document.querySelector('[data-cat="conn"]');
        t && t.click();
      }, 60));
  }));
const _CATS77 = CATS,
  _ITEMS77 = ITEMS;
function connSet77(t) {
  return (e) => {
    ((prefs.conn77[t] = String(e || "").trim()), savePrefs());
    try {
      paintSrc77();
    } catch (t) {}
  };
}
async function bcCollection77() {
  const t = (prefs.conn77.bcUser || "").trim();
  if (t) {
    toast("Reading your Bandcamp collection…", 2500);
    try {
      const e = await getH77("https://bandcamp.com/" + encodeURIComponent(t)),
        a = /data-blob=(["'])(\{.+?\})\1/.exec(e);
      if (!a) throw new Error("profile not found");
      const r = (JSON.parse(unesc77(a[2])).fan_data || {}).fan_id;
      if (!r) throw new Error("profile not found");
      let n = Math.floor(Date.now() / 1e3) + "::a::",
        s = [];
      for (let t = 0; t < 10; t++) {
        const t = await http(
            "POST",
            "https://bandcamp.com/api/fancollection/1/collection_items",
            H77({ "Content-Type": "application/json" }),
            JSON.stringify({ fan_id: r, older_than_token: n, count: 100 }),
          ),
          e = JSON.parse(t.body);
        if (((s = s.concat(e.items || [])), !e.more_available)) break;
        n = e.last_token;
      }
      const o = [];
      for (const t of s.slice(0, 60))
        try {
          const e = await SRC77.bandcamp.tralbum(t.item_url);
          o.push(...e.items);
        } catch (t) {}
      if (!o.length) throw new Error("no playable tracks found");
      imp77Show({
        kind: "playlist",
        source: "bandcamp",
        title: "Bandcamp collection",
        subtitle: t + " · " + s.length + " items",
        art: o[0].thumb,
        tracks: o,
      });
    } catch (t) {
      toast("Couldn't read that Bandcamp collection · " + t.message, 4e3);
    }
  } else toast("Add your Bandcamp username first", 2200);
}
((CATS = function () {
  const t = _CATS77(),
    e = ["jamendo", "audiomack"].filter(connected77).length + (prefs.conn77.bcUser ? 1 : 0);
  return (
    t.splice(
      Math.max(
        0,
        t.findIndex((t) => "net" === t.id),
      ),
      0,
      { id: "conn", name: "Connections", sum: () => (e ? e + " connected" : "Jamendo, Audiomack, Bandcamp") },
    ),
    t
  );
}),
  [
    ["connJam77", "jamendo"],
    ["connAmKey77", "amKey"],
    ["connAmSec77", "amSecret"],
    ["connBc77", "bcUser"],
  ].forEach(([t, e]) => {
    (delete prefs[t],
      Object.defineProperty(prefs, t, {
        get: () => prefs.conn77[e] || "",
        set: (t) => connSet77(e)(t),
        configurable: !0,
        enumerable: !1,
      }));
  }),
  (ITEMS = function () {
    const t = _ITEMS77(),
      txt = (e, a, r, n, s) => {
        t.push({
          cat: "conn",
          id: e,
          type: "text",
          title: r,
          ph: n,
          desc: s,
          kw: "connect account key login " + r.toLowerCase(),
        });
      };
    return (
      t.push({
        cat: "conn",
        id: "connNote77",
        type: "button",
        title: "About Connections",
        btn: "OK",
        ghost: !0,
        desc: "Music services that need an account or a key. Until Tunebox accounts exist, everything you enter here stays on this device only.",
        run: () => toast("Stored on this device only", 1600),
      }),
      txt(
        "connJam77",
        0,
        "Jamendo client ID",
        "Paste your Jamendo client ID",
        "Free: sign up at devportal.jamendo.com → My apps → create an app → copy the Client ID. Unlocks Jamendo search (500,000+ free, legal tracks).",
      ),
      txt(
        "connAmKey77",
        0,
        "Audiomack consumer key",
        "Consumer key",
        "From Audiomack's developer program (audiomack.com/data-api). Both key and secret are needed.",
      ),
      txt("connAmSec77", 0, "Audiomack consumer secret", "Consumer secret", "Stays on this device."),
      txt(
        "connBc77",
        0,
        "Bandcamp username",
        "Your Bandcamp username",
        "Lets you import the albums and tracks in your Bandcamp collection.",
      ),
      t.push({
        cat: "conn",
        id: "connBcImp77",
        type: "button",
        title: "Import my Bandcamp collection",
        btn: "Import",
        desc: () =>
          prefs.conn77.bcUser
            ? "From bandcamp.com/" + prefs.conn77.bcUser
            : "Add your Bandcamp username above first",
        run: () => bcCollection77(),
      }),
      t
    );
  }));
const IMPORTS77 = [
    [
      "deezer",
      /deezer\.com\/(?:[a-z]{2}\/)?(playlist|album|track)\/(\d+)|deezer\.page\.link\/\w+|link\.deezer\.com\/\S+/i,
    ],
    ["apple", /music\.apple\.com\/[^\s]*(playlist|album|song)\//i],
    ["tidal", /tidal\.com\/(?:browse\/)?(playlist|album|track)\/([\w-]+)/i],
    ...Object.keys(SRC77)
      .filter((t) => SRC77[t].link && "youtube" !== t)
      .map((t) => [t, SRC77[t].link]),
  ],
  _parseLink77 = parseLink;
async function deezer77(t) {
  if (/deezer\.page\.link|link\.deezer\.com/.test(t)) {
    const e = await http("GET", t, H77()),
      a = /deezer\.com\/(?:[a-z]{2}\/)?(playlist|album|track)\/(\d+)/.exec(
        (e.headers && (e.headers.location || e.headers.Location)) || (e.finalUrl || "") + " " + (e.body || ""),
      );
    if (!a) throw new Error("Couldn't open that Deezer short link");
    t = "https://www.deezer.com/" + a[1] + "/" + a[2];
  }
  const [, e, a] = /deezer\.com\/(?:[a-z]{2}\/)?(playlist|album|track)\/(\d+)/.exec(t),
    conv = (t, e) =>
      fmtT77({
        title: t.title,
        artist: (t.artist || {}).name || "",
        album: (t.album || e || {}).title || "",
        durSec: +t.duration || 0,
        art: (t.album || e || {}).cover_xl || (t.album || e || {}).cover_big || "",
        isrc: t.isrc || "",
      });
  if ("track" === e) {
    const t = await getJ77("https://api.deezer.com/track/" + a);
    if (t.error) throw new Error(t.error.message);
    return {
      kind: "track",
      title: t.title,
      subtitle: t.artist.name,
      art: t.album.cover_xl,
      tracks: [conv(t)],
    };
  }
  const r = await getJ77("https://api.deezer.com/" + e + "/" + a);
  if (r.error) throw new Error(r.error.message || "Deezer error");
  let n = ((r.tracks || {}).data || []).map((t) => conv(t, "album" === e ? r : null)),
    s = (r.tracks || {}).next;
  for (let t = 0; s && t < 40; t++) {
    const t = await getJ77(s);
    ((n = n.concat((t.data || []).map((t) => conv(t, "album" === e ? r : null)))), (s = t.next));
  }
  return {
    kind: e,
    title: r.title,
    subtitle: "album" === e ? (r.artist || {}).name : (r.creator || {}).name || "",
    art: r.picture_xl || r.cover_xl || "",
    tracks: n,
  };
}
function songsIn77(t) {
  const e = [],
    a = new Set(),
    walk = (t, r) => {
      if (!t || "object" != typeof t || r > 40) return;
      if (Array.isArray(t)) return void t.forEach((t) => walk(t, r + 1));
      const n = t.title || t.name,
        s =
          t.artistName ||
          (t.subtitleLinks && t.subtitleLinks[0] && t.subtitleLinks[0].title) ||
          (Array.isArray(t.byArtist) ? (t.byArtist[0] || {}).name : (t.byArtist || {}).name) ||
          (t.artist && t.artist.name);
      if (
        n &&
        s &&
        ("song" === t.kind ||
          "MusicRecording" === t["@type"] ||
          (t.contentDescriptor && /song/i.test(t.contentDescriptor.kind || "")) ||
          null != t.duration ||
          null != t.durationInMillis ||
          (t.duration && /^PT/.test(t.duration)))
      ) {
        const r = norm(s + " " + n);
        return void (
          a.has(r) ||
          (a.add(r),
          e.push(
            fmtT77({
              title: n,
              artist: s,
              album:
                t.albumName ||
                (t.tertiaryLinks && t.tertiaryLinks[0] && t.tertiaryLinks[0].title) ||
                (t.inAlbum || {}).name ||
                "",
              durSec: t.durationInMillis
                ? Math.round(t.durationInMillis / 1e3)
                : "number" == typeof t.duration
                  ? t.duration > 1e4
                    ? Math.round(t.duration / 1e3)
                    : t.duration
                  : durIso77(t.duration),
              art: ((t.artwork && t.artwork.dictionary && t.artwork.dictionary.url) || "")
                .replace("{w}x{h}", "600x600")
                .replace("{f}", "jpg"),
            }),
          ))
        );
      }
      for (const e of Object.values(t)) e && "object" == typeof e && walk(e, r + 1);
    };
  return (walk(t, 0), e);
}
async function apple77(t) {
  const e = await getH77(t),
    a = [];
  for (const t of e.matchAll(
    /<script[^>]*(?:id="serialized-server-data"|type="application\/(?:ld\+)?json")[^>]*>([\s\S]*?)<\/script>/g,
  ))
    try {
      a.push(JSON.parse(t[1]));
    } catch (t) {}
  let r = [];
  a.forEach((t) => {
    const e = songsIn77(t);
    e.length > r.length && (r = e);
  });
  const meta = (t) =>
    unesc77((new RegExp('<meta[^>]+property="' + t + '"[^>]+content="([^"]*)"').exec(e) || [])[1] || "");
  if (!r.length) throw new Error("Couldn't read that Apple Music page");
  const n = meta("og:image");
  return (
    r.forEach((t) => {
      t.art || (t.art = n);
    }),
    {
      kind: /\/album\//.test(t) ? "album" : /\/song\//.test(t) ? "track" : "playlist",
      title: meta("og:title").replace(/ (?:on|by) Apple Music.*$/, "") || "Apple Music",
      subtitle: meta("og:description").slice(0, 80),
      art: n,
      tracks: r,
    }
  );
}
async function tidal77(t) {
  const [, e, a] = /tidal\.com\/(?:browse\/)?(playlist|album|track)\/([\w-]+)/i.exec(t),
    r = { "x-tidal-token": "CzET4vdadNUFQ5JU" },
    api = (t) =>
      getJ77("https://api.tidal.com/v1/" + t + (t.includes("?") ? "&" : "?") + "countryCode=US", r),
    conv = (t) =>
      fmtT77({
        title: t.title + (t.version ? " (" + t.version + ")" : ""),
        artist: (t.artists || [t.artist || {}])
          .map((t) => t.name)
          .filter(Boolean)
          .join(", "),
        album: (t.album || {}).title || "",
        durSec: +t.duration || 0,
        art: (t.album || {}).cover
          ? "https://resources.tidal.com/images/" + t.album.cover.replace(/-/g, "/") + "/640x640.jpg"
          : "",
        isrc: t.isrc || "",
      });
  if ("track" === e) {
    const t = await api("tracks/" + a);
    return { kind: "track", title: t.title, subtitle: (t.artist || {}).name, tracks: [conv(t)] };
  }
  const n = await api(("playlist" === e ? "playlists/" : "albums/") + a);
  let s = [];
  for (let t = 0; t < 3e3; t += 100) {
    const r = (
      (await api(("playlist" === e ? "playlists/" : "albums/") + a + "/tracks?limit=100&offset=" + t))
        .items || []
    ).map((t) => t.item || t);
    if (((s = s.concat(r.map(conv))), r.length < 100)) break;
  }
  return {
    kind: e,
    title: n.title,
    subtitle: "album" === e ? (n.artist || {}).name : (n.creator && n.creator.name) || "",
    art: s[0] && s[0].art,
    tracks: s,
  };
}
function textList77(t) {
  const e = String(t || "")
    .replace(/\uFEFF/g, "")
    .split(/\r?\n/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (e.length < 2 || (/^https?:\/\//.test(e[0]) && e.every((t) => /^https?:\/\//.test(t)))) return [];
  const csv = (t) => {
      const e = [];
      let a = "",
        r = !1;
      for (let n = 0; n < t.length; n++) {
        const s = t[n];
        r
          ? '"' === s && '"' === t[n + 1]
            ? ((a += '"'), n++)
            : '"' === s
              ? (r = !1)
              : (a += s)
          : '"' === s
            ? (r = !0)
            : "," === s || "\t" === s || ";" === s
              ? (e.push(a), (a = ""))
              : (a += s);
      }
      return (e.push(a), e.map((t) => t.trim()));
    },
    a = csv(e[0]).map((t) => t.toLowerCase()),
    r = a.findIndex((t) => /^(track name|track|title|song|name|song name)$/.test(t)),
    n = a.findIndex((t) => /^(artist name\(s\)|artist name|artist|artists|artist\(s\))$/.test(t));
  if (r >= 0 && n >= 0) {
    const t = a.findIndex((t) => /^(album name|album)$/.test(t)),
      s = a.findIndex((t) => /duration/.test(t));
    return e
      .slice(1)
      .map(csv)
      .filter((t) => t[r])
      .map((e) =>
        fmtT77({
          title: e[r],
          artist: (e[n] || "").split(/[,;]/)[0].trim(),
          album: t >= 0 ? e[t] : "",
          durSec: s >= 0 ? (/ms/.test(a[s]) ? Math.round(+e[s] / 1e3) : mmss77(e[s])) : 0,
        }),
      );
  }
  const s = [];
  for (const t of e) {
    const e = /^(?:\d+[.)]\s*)?(.+?)\s+[-–—]\s+(.+)$/.exec(t);
    e &&
      s.push(
        fmtT77({ artist: e[1].trim(), title: e[2].replace(/\s*\(\d+:\d+\)\s*$/, "").trim(), durSec: 0 }),
      );
  }
  return s.length >= Math.ceil(0.6 * e.length) ? s : [];
}
async function importExt77(t) {
  const st = (t) => {
    const e = $("#impStatus");
    e && (e.textContent = t);
  };
  if ("deezer" === t.svc)
    return (st("Reading Deezer…"), Object.assign({ source: "deezer" }, await deezer77(t.url)));
  if ("apple" === t.svc)
    return (st("Reading Apple Music…"), Object.assign({ source: "apple" }, await apple77(t.url)));
  if ("tidal" === t.svc)
    return (st("Reading TIDAL…"), Object.assign({ source: "tidal" }, await tidal77(t.url)));
  const e = SRC77[t.svc];
  if ((st("Reading " + e.name + "…"), !connected77(t.svc)))
    throw new Error("Connect " + e.name + " first: Settings → Connections");
  const a = await e.resolve(t.url),
    r = a.items.map((t) => Object.assign({}, t, { art: t.thumb }));
  return {
    kind: r.length > 1 ? "playlist" : "track",
    source: t.svc,
    title: a.title || e.name,
    subtitle: a.subtitle || e.name,
    art: a.art || (r[0] && r[0].thumb),
    tracks: r,
  };
}
function setPasted77(t) {
  if (((t = String(t || "")), !/\n/.test(t.trim()) || spTrackIds(t).length > 1)) return !1;
  const e = t
    .trim()
    .split(/\r?\n/)
    .filter((t) => t.trim()).length;
  return (
    (window.paste77 = { text: t, label: "📋 " + e + " pasted lines" }),
    ($("#link").value = window.paste77.label),
    !0
  );
}
function imp77Show(t) {
  (show("import"),
    ($("#link").value = ""),
    (imp = t),
    (imp.link = ""),
    imp.tracks.forEach((t, e) => {
      ((t._k = t.id || "sp:" + norm(t.artist + " " + t.title)), (t._i = e));
    }),
    renderImport());
}
((parseLink = function (t) {
  const e = String(t || "").trim(),
    a = _parseLink77(e);
  if (a) return a;
  const r = (/https?:\/\/\S+/.exec(e) || [])[0];
  if (r) for (const [t, e] of IMPORTS77) if (e.test(r)) return { kind: "ext77", svc: t, url: r };
  return textList77(e).length >= 2 ? { kind: "text77" } : null;
}),
  (window.parseLink = parseLink),
  (window.importExt77 = importExt77),
  (window.textList77 = textList77),
  (window.setPasted77 = setPasted77),
  $("#link").addEventListener("paste", (t) => {
    setPasted77((t.clipboardData || window.clipboardData || { getData: () => "" }).getData("text")) &&
      (t.preventDefault(), setTimeout(analyze, 0));
  }));
const SRCNAME77 = { deezer: "DEEZER", apple: "APPLE MUSIC", tidal: "TIDAL", text: "TEXT LIST" },
  _renderImport77 = renderImport;
if (
  ((renderImport = function () {
    const t = _renderImport77.apply(this, arguments);
    try {
      if (imp && imp.source && !/^(spotify|youtube)$/.test(imp.source)) {
        const t = document.querySelector("#importOut .imp-head .tag");
        (t &&
          ((t.textContent =
            SRCNAME77[imp.source] ||
            (SRC77[imp.source] ? SRC77[imp.source].name.toUpperCase() : imp.source.toUpperCase())),
          (t.className = "tag src77t"),
          (t.style.background = SRC77[imp.source] ? SRC77[imp.source].color : "#7a5cff")),
          imp.tracks.some((t) => t.id) ||
            document.querySelector("#importOut .match77") ||
            document
              .querySelector("#importOut .imp-head")
              .insertAdjacentHTML(
                "afterend",
                `<p class="match77">These songs can't be streamed from ${esc(SRCNAME77[imp.source] ? SRCNAME77[imp.source].replace(/\b\w+/g, (t) => t[0] + t.slice(1).toLowerCase()) : "there")}, so each one is matched to the same song on YouTube (title, artist and length).</p>`,
              ));
      }
    } catch (t) {}
    return t;
  }),
  (window.renderImport = renderImport),
  "function" == typeof resolveLink)
) {
  const t = resolveLink;
  ((resolveLink = async function (e) {
    const a = parseLink(e);
    return a && "ext77" === a.kind ? { tracks: (await importExt77(a)).tracks } : t.apply(this, arguments);
  }),
    (window.resolveLink = resolveLink));
}
