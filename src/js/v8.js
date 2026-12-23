const STR8 = { prefetched: "", lastPos: 0, lastMove: Date.now(), recovering: !1 };
function nextUp8() {
  const e = P.queue[P.idx + 1] || (1 === prefs.repeat && P.queue.length > 1 ? P.queue[0] : null);
  return e && !e.file && !inLib(e.id) && isSongId(e.id) ? e : null;
}
async function streamRecover(e, t) {
  if (!e || e.file || e.live || e.direct || !isSongId(e.id) || STR8.recovering) return !1;
  if (((e._rec = (e._rec || 0) + 1), e._rec > 2)) return !1;
  STR8.recovering = !0;
  const s = Math.max(STR8.lastPos, audio.currentTime || 0),
    a = !audio.paused || "error" === t;
  (log("stream recover:", e.title, t, "at", s.toFixed(1)), setStatus("RECONNECTING…"), dropStream(e.id));
  const n = await fastStream(e.id, [], { fresh: !0 });
  if (((STR8.recovering = !1), P.cur !== e)) return !0;
  if (!n) return !1;
  ((e.streamUrl = n.url), (e.loud = n.loud), (e._s = n), ENG.setSrc(n.url, e));
  const seekTo = () => {
    audio.removeEventListener("loadedmetadata", seekTo);
    try {
      s > 1 && (audio.currentTime = s);
    } catch (e) {}
    a && audio.play().catch(() => {});
  };
  return (audio.addEventListener("loadedmetadata", seekTo), (STR8.lastMove = Date.now()), !0);
}
(audio.addEventListener("timeupdate", () => {
  const e = P.cur;
  if (!e) return;
  const t = audio.currentTime || 0,
    s = audio.duration;
  if (
    (Math.abs(t - STR8.lastPos) > 0.05 && ((STR8.lastPos = t), (STR8.lastMove = Date.now())),
    t > 15 || (s && isFinite(s) && s - t < 45))
  ) {
    const a = nextUp8();
    a &&
      STR8.prefetched !== a.id &&
      !cachedStream(a.id) &&
      ((STR8.prefetched = a.id), fastStream(a.id, []).then((e) => e && log("prefetched next:", a.title)));
    const n = s && isFinite(s) ? s - t : 999,
      i = a && cachedStream(a.id);
    if (i && !audio.paused && 2 !== prefs.repeat && !P.sleepEnd && !e.live) {
      const e = +prefs.crossfade || 0;
      if (e > 0 && n <= e && n > 0.3 && !P.xfading)
        return ((P.xfading = !0), void next(!1, Math.max(0.5, n)));
      prefs.gapless &&
        n < 12 &&
        STR8.preloaded !== a.id &&
        ((STR8.preloaded = a.id), ENG.preloadStream(i.url));
    }
  }
}),
  setInterval(() => {
    const e = P.cur;
    if (!e || e.file || e.live || audio.paused || !1 === navigator.onLine || STR8.recovering)
      return void (STR8.lastMove = Date.now());
    const t = audio.currentTime || 0;
    (Math.abs(t - (STR8.wdPos || 0)) > 0.05 && ((STR8.wdPos = t), (STR8.lastMove = Date.now())),
      Date.now() - STR8.lastMove > 15e3 && ((STR8.lastMove = Date.now()), streamRecover(e, "stalled")));
  }, 3e3));
const _loadCur8 = loadCur;
function parseTopCard8(e) {
  const t = ((e.title && e.title.runs) || [])[0] || {},
    s = t.navigationEndpoint || {},
    a = e.thumbnail && e.thumbnail.musicThumbnailRenderer,
    n = bigArt(bestThumb(a && a.thumbnail && a.thumbnail.thumbnails)),
    i = txt(e.subtitle),
    r = i.split(" • ").map((e) => e.trim());
  if (s.watchEndpoint && s.watchEndpoint.videoId) {
    const e = s.watchEndpoint.videoId,
      a = r.find((e) => /^\d+:\d{2}(:\d{2})?$/.test(e)) || "",
      i = r.filter((e) => e && !/^(Song|Video)$/i.test(e) && e !== a && !/views?$|plays?$/i.test(e))[0] || "";
    return {
      kind: "song",
      id: e,
      title: t.text || "",
      artist: i,
      duration: a,
      durSec: parseDur(a),
      thumb: n || ytThumb(e),
      square: !0,
      source: "youtube",
    };
  }
  const o = s.browseEndpoint;
  if (!o || !o.browseId) return null;
  const l =
    ((o.browseEndpointContextSupportedConfigs || {}).browseEndpointContextMusicConfig || {}).pageType || "";
  return {
    kind:
      /ARTIST/.test(l) || /^UC/.test(o.browseId)
        ? "artist"
        : /ALBUM/.test(l) || /^MPRE/.test(o.browseId)
          ? "album"
          : "playlist",
    id: o.browseId,
    title: t.text || "",
    subtitle: i,
    thumb: n,
  };
}
function parseSearchAll8(e) {
  const t = { top: null, songs: [], videos: [], artists: [], albums: [], pls: [] },
    s = new Set();
  return (
    walk(e, (e, a) => {
      if ("musicCardShelfRenderer" === e && a && !t.top)
        return (
          (t.top = parseTopCard8(a)),
          walk(a.contents, (e, a) => {
            if ("musicResponsiveListItemRenderer" === e) {
              const e = parseMusicItem(a);
              return (e && !s.has(e.id) && (s.add(e.id), t.songs.push(e)), !1);
            }
          }),
          !1
        );
      if ("musicShelfRenderer" === e && a) {
        const e = norm(txt(a.title));
        return (
          (a.contents || []).forEach((a) => {
            const n = a.musicResponsiveListItemRenderer;
            if (!n) return;
            if (/^(songs|videos)$/.test(e) || (!e && parseMusicItem(n))) {
              const a = parseMusicItem(n);
              return void (a && !s.has(a.id) && (s.add(a.id), ("videos" === e ? t.videos : t.songs).push(a)));
            }
            const i = rawItem(a);
            i &&
              !s.has(i.id) &&
              (s.add(i.id),
              "artist" !== i.kind || /profiles|podcasts|episodes/.test(e)
                ? "album" === i.kind
                  ? t.albums.push(i)
                  : "playlist" !== i.kind || /podcasts|episodes/.test(e) || t.pls.push(i)
                : t.artists.push(i));
          }),
          !1
        );
      }
    }),
    t.top &&
      "song" === t.top.kind &&
      !t.songs.some((e) => e.id === t.top.id) &&
      t.songs.unshift(Object.assign({}, t.top)),
    !t.songs.length && t.videos.length && (t.songs = t.videos),
    t
  );
}
async function ytmSearchAll(e) {
  return parseSearchAll8(await yt("search", { query: e }, "MUSIC"));
}
loadCur = async function (e, t) {
  ((STR8.lastPos = 0), (STR8.lastMove = Date.now()));
  const s = P.queue[P.idx];
  return (s && (s._rec = 0), _loadCur8(e, t));
};
const SRCH8 = { tok: 0, cache: new Map() },
  _doSearch8 = doSearch,
  _topResult8 = topResult;
((topResult = function (e) {
  return e && e.top && e.top.id && e.top.title ? e.top : _topResult8(e);
}),
  (doSearch = async function (e, t) {
    if ("all" !== prefs.srcMode || t) return _doSearch8(e, t);
    if (!(e = String(e || "").trim())) return;
    const s = ++SRCH8.tok;
    ($("#v-search").classList.remove("idle"),
      (resQuery = e),
      (resCont = null),
      (searchHist = [e].concat(searchHist.filter((t) => t.toLowerCase() !== e.toLowerCase())).slice(0, 15)),
      save("history", searchHist),
      renderHistory());
    const show8 = (t, a) => {
        s === SRCH8.tok &&
          ((results = t.songs.slice()),
          [t.top, ...t.songs, ...t.artists, ...t.albums, ...t.pls].filter(Boolean).forEach(reg),
          (allRes = Object.assign({ q: e }, t)),
          renderAll(),
          log("search", a, e, t.songs.length, t.artists.length, t.albums.length, t.pls.length));
      },
      a = norm(e) + "|" + (prefs.gl || ""),
      n = SRCH8.cache.get(a);
    if (n && Date.now() - n.t < 6e5) return (show8(n.r, "cache"), void ($("#v-search").scrollTop = 0));
    (($("#results").innerHTML = '<div class="loader"><i></i><i></i><i></i><i></i><i></i></div>'),
      (searching = !0));
    try {
      let t = null;
      try {
        t = await withTimeout(ytmSearchAll(e), 9e3, "search");
      } catch (e) {
        log("search all (single)", e.message);
      }
      if (s !== SRCH8.tok) return;
      if (t && (t.songs.length || t.artists.length || t.albums.length)) {
        (show8(t, "single"), ($("#v-search").scrollTop = 0));
        const get = (t) =>
            withTimeout(searchYT(e, t), 12e3, t).then(
              (e) => e.items,
              () => [],
            ),
          [n, i, r] = await Promise.all([
            t.artists.length < 3 ? get("artists") : [],
            t.albums.length < 3 ? get("albums") : [],
            t.pls.length < 3 ? get("playlists") : [],
          ]),
          add = (e, t) => {
            const s = new Set(e.map((e) => e.id));
            t.forEach((t) => {
              s.has(t.id) || (s.add(t.id), e.push(t));
            });
          };
        if (
          (add(t.artists, n),
          add(t.albums, i),
          add(t.pls, r),
          SRCH8.cache.set(a, { t: Date.now(), r: t }),
          s === SRCH8.tok && (n.length || i.length || r.length))
        ) {
          const e = $("#v-search").scrollTop;
          (show8(t, "filled"), ($("#v-search").scrollTop = e));
        }
      } else
        ((searching = !1),
          await _doSearch8(e, !1),
          s === SRCH8.tok &&
            allRes &&
            allRes.q === e &&
            SRCH8.cache.set(a, {
              t: Date.now(),
              r: {
                top: null,
                songs: allRes.songs,
                artists: allRes.artists,
                albums: allRes.albums,
                pls: allRes.pls,
              },
            }));
      SRCH8.cache.size > 40 && SRCH8.cache.delete(SRCH8.cache.keys().next().value);
    } finally {
      s === SRCH8.tok && (searching = !1);
    }
  }),
  (window.doSearch = doSearch));
const _suggest8 = suggest,
  SUG8 = new Map();
suggest = async function (e) {
  const t = norm(e);
  if (SUG8.has(t)) return SUG8.get(t);
  const s = await _suggest8(e);
  return (SUG8.set(t, s), SUG8.size > 200 && SUG8.delete(SUG8.keys().next().value), s);
};
const recArtist8 = (e) =>
    norm(
      String(e.artist || "")
        .replace(/\s*-\s*Topic$/i, "")
        .split(/,|&| feat\.?| ft\.?| x | and /i)[0],
    ),
  recKey8 = (e) =>
    norm(cleanTitle(e.title || ""))
      .replace(/\b(remaster(ed)?|\d{4} version|single version|radio edit)\b/g, "")
      .trim() +
    "|" +
    recArtist8(e);
function smartRecs8(e, t) {
  t = t || {};
  const s = Date.now(),
    a = new Set();
  (H7.log || []).slice(-300).forEach((e) => {
    s - e[1] < 72e5 && a.add(e[0]);
  });
  const n = new Set((t.exclude || []).filter(Boolean).map(recKey8)),
    i = new Set((t.exclude || []).filter(Boolean).map((e) => e.id)),
    r = [],
    o = [];
  for (const t of e || []) {
    if (!t || !t.id) continue;
    const e = recArtist8(t),
      s = H7.songs[t.id];
    if ((djTaste.skipIds[t.id] || 0) >= 2 || djTaste.block[e]) continue;
    if (s && (s.s || 0) >= 3 && !s.n) continue;
    const l = recKey8(t);
    i.has(t.id) || n.has(l) || (n.add(l), i.add(t.id), (a.has(t.id) ? o : r).push(t));
  }
  const l = r.concat(o);
  let c = t.after ? recArtist8(t.after) : "";
  for (let e = 0; e < l.length; e++) {
    if (c && recArtist8(l[e]) === c) {
      const t = l.findIndex((t, s) => s > e && s <= e + 5 && recArtist8(t) !== c);
      if (t > 0) {
        const [s] = l.splice(t, 1);
        l.splice(e, 0, s);
      }
    }
    c = recArtist8(l[e]);
  }
  return l;
}
let _getRadio8 = getRadio;
getRadio = async function (e, t) {
  const s = await _getRadio8(e, t),
    a = s.items.length,
    n = P.queue.slice(Math.max(0, P.idx - 30), P.idx + 1);
  return (
    (s.items = smartRecs8(s.items, { exclude: n, after: P.queue[P.queue.length - 1] })),
    a !== s.items.length && log("smart radio: kept", s.items.length, "of", a),
    s
  );
};
const _next8 = next;
((next = function (e, t, ...s) {
  const a = P.cur;
  try {
    if (
      !e &&
      !t &&
      a &&
      isSongId(a.id) &&
      !a.live &&
      (audio.currentTime || 0) < 30 &&
      (audio.currentTime || 0) > 1 &&
      ("undefined" == typeof DJ || !DJ.on)
    ) {
      djTaste.skipIds[a.id] = (djTaste.skipIds[a.id] || 0) + 0.5;
      const e = recArtist8(a);
      (e && (djTaste.skipA[e] = (djTaste.skipA[e] || 0) + 0.25),
        "function" == typeof saveTaste && saveTaste());
    }
  } catch (e) {}
  return _next8(e, t, ...s);
}),
  (window.next = next));
const REL8 = new Map();
async function getRelated8(e) {
  if (REL8.has(e)) return REL8.get(e);
  const t = (async () => {
    const t = await yt("next", { videoId: e, isAudioOnly: !0, enablePersistentPlaylistPanel: !0 }, "MUSIC");
    let s = "";
    if (
      (walk(
        t,
        (e, t) =>
          !s &&
          ("browseEndpoint" === e && t && /^MPTRt/.test(t.browseId || "") ? ((s = t.browseId), !1) : void 0),
      ),
      !s)
    )
      return { shelves: [], about: "" };
    const a = await yt("browse", { browseId: s }, "MUSIC");
    let n = "";
    return (
      walk(
        a,
        (e, t) =>
          !n && ("musicDescriptionShelfRenderer" === e && t ? ((n = txt(t.description)), !1) : void 0),
      ),
      {
        shelves: parseShelvesRaw(a)
          .map((t) => Object.assign({}, t, { items: t.items.filter((t) => t.id !== e) }))
          .filter((e) => e.items.length),
        about: n,
      }
    );
  })().catch((t) => (REL8.delete(e), log("related", t.message), { shelves: [], about: "" }));
  return (REL8.set(e, t), REL8.size > 30 && REL8.delete(REL8.keys().next().value), t);
}
function relatedHTML8(e) {
  const t = [],
    s = [];
  e.shelves.forEach((e) => e.items.forEach((e) => ("song" === e.kind ? t : s).push(e)));
  const a = smartRecs8(t, { exclude: P.queue.slice(Math.max(0, P.idx - 20), P.idx + 6) }).slice(0, 6);
  return a.length || s.length
    ? (a.forEach(reg),
      `<div class="bh7">${icon7("sparkle")}Related <span class="r8">from YouTube Music</span></div>` +
        (a.length
          ? `<div class="list">${a.map((e) => `<div class="row" data-rel8="${esc(e.id)}">${artHTML({ title: e.title, thumb: e.thumb })}<div class="meta"><div class="t">${esc(e.title)}</div><div class="s">${esc(e.artist || "")}</div></div><button class="ib" data-relq8="${esc(e.id)}" title="Add to queue">${ICON.queue || "+"}</button></div>`).join("")}</div>`
          : "") +
        (s.length ? `<div class="hscroll rel8t">${s.slice(0, 12).map(tileHTML).join("")}</div>` : ""))
    : "";
}
const _renderBelow8 = renderBelow7;
function recapData8(e) {
  const t = new Date(),
    s = t.getFullYear(),
    a =
      "month" === e
        ? new Date(s, t.getMonth(), 1).getTime()
        : "all" === e
          ? 0
          : "last" === e
            ? new Date(s - 1, 0, 1).getTime()
            : new Date(s, 0, 1).getTime(),
    n = "last" === e ? new Date(s, 0, 1).getTime() : Infinity,
    i =
      "month" === e
        ? t.toLocaleDateString([], { month: "long", year: "numeric" })
        : "all" === e
          ? "All time"
          : String("last" === e ? s - 1 : s),
    r = ("function" == typeof histRange ? histRange("all") : H7.log).filter((e) => e[1] >= a && e[1] < n),
    o = r.filter((e) => !e[3]),
    l = r.reduce((e, t) => e + (t[2] || 0), 0),
    c = {},
    d = {},
    u = new Array(24).fill(0),
    p = new Array(7).fill(0),
    h = {};
  for (const e of o) {
    const t = mArtist5(e[4] || "") || "",
      s = new Date(e[1]);
    ((c[e[0]] = c[e[0]] || { n: 0, s: 0, t: e[5], a: e[4] }),
      c[e[0]].n++,
      (c[e[0]].s += e[2] || 0),
      t && ((d[t] = d[t] || { n: 0, s: 0, first: e[1] }), d[t].n++, (d[t].s += e[2] || 0)),
      (u[s.getHours()] += e[2] || 0),
      (p[s.getDay()] += e[2] || 0));
    const a = s.toDateString();
    h[a] = (h[a] || 0) + (e[2] || 0);
  }
  const g = Object.entries(c)
      .sort((e, t) => t[1].n - e[1].n || t[1].s - e[1].s)
      .slice(0, 5),
    f = Object.entries(d)
      .sort((e, t) => t[1].s - e[1].s)
      .slice(0, 5),
    m = {};
  for (const e of H7.log) {
    const t = mArtist5(e[4] || "");
    !t || e[3] || t in m || (m[t] = e[1]);
  }
  const y = Object.keys(d).filter((e) => m[e] >= a && m[e] < n && a > 0),
    v = y.sort((e, t) => d[t].s - d[e].s)[0] || "",
    b = u.indexOf(Math.max(...u)),
    w = p.indexOf(Math.max(...p)),
    T = Object.entries(h).sort((e, t) => t[1] - e[1])[0],
    S = Object.keys(h)
      .map((e) => new Date(e).getTime())
      .sort((e, t) => e - t);
  let R = S.length ? 1 : 0,
    $ = 1;
  for (let e = 1; e < S.length; e++)
    (($ = 1 === Math.round((S[e] - S[e - 1]) / 864e5) ? $ + 1 : 1), (R = Math.max(R, $)));
  const x =
      b < 5
        ? ["Night owl", "Most of your listening happens after midnight."]
        : b < 12
          ? ["Early riser", "You start the day with music."]
          : b < 18
            ? ["Daytime listener", "Your music fills the afternoon."]
            : ["Evening listener", "Music is how you wind down."],
    L = o.length ? Object.keys(c).length / o.length : 0,
    M =
      (r.length ? (r.length - o.length) / r.length : 0) > 0.45
        ? ["The Curator", "You skip fast and keep only the best."]
        : L > 0.75
          ? ["The Explorer", "You rarely play the same song twice."]
          : L < 0.3
            ? ["The Loyalist", "When you love a song, you really love it."]
            : ["The All-Rounder", "A healthy mix of favorites and new finds."];
  return {
    range: e,
    label: i,
    sec: l,
    plays: o.length,
    songs: Object.keys(c).length,
    artists: Object.keys(d).length,
    topT: g,
    topA: f,
    newA: y.length,
    bestNew: v,
    peakH: b,
    peakD: w,
    busiest: T,
    streak: R,
    clock: x,
    persona: M,
    hours: u,
    dow: p,
  };
}
((renderBelow7 = function (e) {
  _renderBelow8(e);
  const t = $("#below7"),
    s = P.cur;
  if (
    !t ||
    !t.innerHTML ||
    !s ||
    s.live ||
    !isSongId(s.altOf || s.id) ||
    !1 === navigator.onLine ||
    $("#rel8")
  )
    return;
  const a = s.altOf || s.id;
  (t.insertAdjacentHTML(
    "beforeend",
    `<div class="bc7" id="rel8"><div class="bh7">${icon7("sparkle")}Related</div><p class="stat">Loading…</p></div>`,
  ),
    getRelated8(a).then((e) => {
      const t = $("#rel8");
      if (!t || P.cur !== s) return;
      const a = relatedHTML8(e);
      if ((a ? (t.innerHTML = a) : t.remove(), e.about)) {
        const t = $("#wiki7");
        t && (t.textContent = e.about.slice(0, 320) + (e.about.length > 320 ? "…" : ""));
      }
    }));
}),
  $("#below7").addEventListener(
    "click",
    (e) => {
      const t = e.target.closest("[data-relq8]");
      if (t) {
        e.stopPropagation();
        const s = REG.get(t.dataset.relq8);
        return void (s && addQueue(asTrack(s)));
      }
      const s = e.target.closest("[data-rel8]");
      if (s) {
        const e = REG.get(s.dataset.rel8);
        return void (e && (P.queue.splice(P.idx + 1, 0, asTrack(e)), P.idx++, loadCur(!0)));
      }
      const a = e.target.closest("#rel8 [data-tile]");
      if (a) {
        const e = REG.get(a.dataset.tile);
        e && (document.body.classList.contains("dl7") || closeFull(), openItem(e));
      }
    },
    !0,
  ));
const hourLbl8 = (e) => new Date(2020, 0, 1, e).toLocaleTimeString([], { hour: "numeric" }),
  dayLbl8 = (e) => ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][e];
function recapSlides8(e) {
  const t = Math.round(e.sec / 60),
    art = (t) => {
      const s = trackById(t);
      return s
        ? artHTML(s)
        : artHTML({
            title: (e.topT.find((e) => e[0] === t) || [0, { t: "?" }])[1].t,
            thumb: isSongId(t) ? ytThumb(t) : "",
          });
    },
    s = [];
  if (
    (s.push(
      `<div class="rc8s rc8i"><span class="rc8k">Tunebox Recap</span><h1>${esc(e.label)}</h1><p>Here's what your ${"month" === e.range ? "month" : "all" === e.range ? "listening" : "year"} sounded like.</p><span class="rc8tap">Tap to continue</span></div>`,
    ),
    s.push(
      `<div class="rc8s"><span class="rc8k">You listened for</span><h1 class="rc8n">${t.toLocaleString()}</h1><h2>minutes</h2><p>${t >= 1440 ? "That's " + (t / 1440).toFixed(1) + " full days of music." : t >= 60 ? "That's " + (t / 60).toFixed(1) + " hours." : "Every minute counts."} ${e.plays} plays across ${e.songs} different songs.</p></div>`,
    ),
    e.topT[0])
  ) {
    const [t, a] = e.topT[0];
    s.push(
      `<div class="rc8s"><span class="rc8k">Your top song</span><div class="rc8art">${art(t)}</div><h2>${esc(a.t || "")}</h2><p>${esc(a.a || "")} · played ${a.n} time${1 === a.n ? "" : "s"}</p></div>`,
    );
  }
  (e.topT.length > 1 &&
    s.push(
      `<div class="rc8s"><span class="rc8k">Your top songs</span><ol class="rc8l">${e.topT.map(([e, t]) => `<li>${art(e)}<div><b>${esc(t.t || "")}</b><span>${esc(t.a || "")} · ${t.n} plays</span></div></li>`).join("")}</ol></div>`,
    ),
    e.topA[0] &&
      s.push(
        `<div class="rc8s"><span class="rc8k">Your top artist</span><div class="rc8av" style="--h:${hue(e.topA[0][0])}">${esc(e.topA[0][0].slice(0, 1))}</div><h2>${esc(e.topA[0][0])}</h2><p>${Math.round(e.topA[0][1].s / 60).toLocaleString()} minutes together</p>\n    ${
          e.topA.length > 1
            ? `<ol class="rc8l rc8la">${e.topA
                .slice(1)
                .map(
                  ([e, t], s) =>
                    `<li><span class="rc8n2">${s + 2}</span><div><b>${esc(e)}</b><span>${Math.round(t.s / 60)} min</span></div></li>`,
                )
                .join("")}</ol>`
            : ""
        }</div>`,
      ));
  const a = Math.max(1, ...e.hours);
  return (
    s.push(
      `<div class="rc8s"><span class="rc8k">Your listening clock</span><h2>${esc(e.clock[0])}</h2><p>${esc(e.clock[1])} Peak: ${hourLbl8(e.peakH)} on ${dayLbl8(e.peakD)}s.</p><div class="rc8clock">${e.hours.map((t, s) => `<i style="height:${Math.max(4, (t / a) * 100)}%" class="${s === e.peakH ? "pk" : ""}"></i>`).join("")}</div><div class="rc8ax"><span>12a</span><span>6a</span><span>12p</span><span>6p</span><span>12a</span></div></div>`,
    ),
    e.newA &&
      s.push(
        `<div class="rc8s"><span class="rc8k">New discoveries</span><h1 class="rc8n">${e.newA}</h1><h2>new artist${1 === e.newA ? "" : "s"}</h2><p>${e.bestNew ? "Your favorite find: <b>" + esc(e.bestNew) + "</b>." : ""}</p></div>`,
      ),
    s.push(
      `<div class="rc8s"><span class="rc8k">Dedication</span><h1 class="rc8n">${e.streak}</h1><h2>day streak</h2><p>${e.busiest ? "Your biggest day was " + new Date(e.busiest[0]).toLocaleDateString([], { month: "long", day: "numeric" }) + " with " + Math.round(e.busiest[1] / 60) + " minutes." : ""}</p></div>`,
    ),
    s.push(
      `<div class="rc8s"><span class="rc8k">Your listening personality</span><h1 class="rc8p">${esc(e.persona[0])}</h1><p>${esc(e.persona[1])}</p></div>`,
    ),
    s.push(
      `<div class="rc8s rc8end"><span class="rc8k">${esc(e.label)} · Tunebox</span>\n    <div class="rc8sum"><div><b>${t.toLocaleString()}</b><span>minutes</span></div><div><b>${e.songs}</b><span>songs</span></div><div><b>${e.artists}</b><span>artists</span></div><div><b>${e.streak}</b><span>day streak</span></div></div>\n    <div class="rc8cols"><div><span class="rc8k">Top songs</span>${e.topT.map(([e, t], s) => `<p>${s + 1}. ${esc(t.t || "")}</p>`).join("")}</div><div><span class="rc8k">Top artists</span>${e.topA.map(([e], t) => `<p>${t + 1}. ${esc(e)}</p>`).join("")}</div></div>\n    <div class="rc8btns"><button class="btn" data-rc8="share">${ICON.share || ""}Share</button>${e.topT.length ? `<button class="btn mag" data-rc8="play">${ICON.play}Play top songs</button>` : ""}<button class="btn ghost" data-rc8="close">Done</button></div></div>`,
    ),
    s
  );
}
function openRecap8(e) {
  const t = recapData8(
    (e = e || (0 === new Date().getMonth() && new Date().getDate() <= 15 ? "last" : "year")),
  );
  if (!t.plays) return void toast("Not enough listening yet for a recap — play some music first");
  const s = recapSlides8(t);
  (document.getElementById("recap8") && document.getElementById("recap8").remove(),
    document.body.insertAdjacentHTML(
      "beforeend",
      `<div id="recap8" style="--h1:${hue(t.topA[0] ? t.topA[0][0] : "tunebox")}"><div class="rc8bar">${s.map(() => "<i><b></b></i>").join("")}</div>\n    <div class="rc8top"><div class="chips">${[
        ["year", "This year"],
        ["last", String(new Date().getFullYear() - 1)],
        ["month", "This month"],
        ["all", "All time"],
      ]
        .map(([t, s]) => `<button class="chip ${t === e ? "on" : ""}" data-rc8r="${t}">${s}</button>`)
        .join(
          "",
        )}</div><button class="ib" data-rc8="close" aria-label="Close">✕</button></div>\n    <div class="rc8stage">${s.map((e, t) => `<section class="${t ? "" : "on"}">${e}</section>`).join("")}</div></div>`,
    ));
  const a = $("#recap8"),
    n = [...a.querySelectorAll(".rc8stage section")],
    i = [...a.querySelectorAll(".rc8bar b")];
  let r = 0,
    o = null;
  const go = (e) => {
    ((r = Math.max(0, Math.min(n.length - 1, e))),
      n.forEach((e, t) => e.classList.toggle("on", t === r)),
      i.forEach((e, t) => {
        ((e.style.transition = "none"), (e.style.width = t < r ? "100%" : "0%"));
      }),
      clearTimeout(o),
      r < n.length - 1
        ? (requestAnimationFrame(() => {
            const e = i[r];
            ((e.style.transition = "width 6s linear"), (e.style.width = "100%"));
          }),
          (o = setTimeout(() => go(r + 1), 6e3)))
        : (i[r].style.width = "100%"));
  };
  (a.addEventListener("click", (e) => {
    const s = e.target.closest("[data-rc8r]");
    if (s) return (clearTimeout(o), openRecap8(s.dataset.rc8r));
    const n = e.target.closest("[data-rc8]");
    if (n) {
      const e = n.dataset.rc8;
      return (
        "close" === e && (clearTimeout(o), a.remove()),
        "share" === e && recapShare8(t),
        void (
          "play" === e &&
          (clearTimeout(o),
          a.remove(),
          playIds(
            t.topT
              .map((e) => e[0])
              .filter((e) => trackById(e))
              .concat([]),
            0,
            "RECAP · " + t.label.toUpperCase(),
          ))
        )
      );
    }
    if (e.target.closest(".rc8top")) return;
    const i = e.clientX / innerWidth;
    go(i < 0.3 ? r - 1 : r + 1);
  }),
    addEventListener("keydown", function k(e) {
      if (!document.getElementById("recap8")) return removeEventListener("keydown", k);
      (("ArrowRight" !== e.key && " " !== e.key) || go(r + 1),
        "ArrowLeft" === e.key && go(r - 1),
        "Escape" === e.key && (clearTimeout(o), a.remove()));
    }),
    go(0));
}
async function recapShare8(e) {
  const t = 1080,
    s = 1920,
    a = document.createElement("canvas");
  ((a.width = t), (a.height = s));
  const n = a.getContext("2d"),
    i = hue(e.topA[0] ? e.topA[0][0] : "tunebox"),
    r = n.createLinearGradient(0, 0, t, s);
  (r.addColorStop(0, `hsl(${i},70%,32%)`),
    r.addColorStop(1, `hsl(${(i + 60) % 360},70%,14%)`),
    (n.fillStyle = r),
    n.fillRect(0, 0, t, s));
  const font = (e, t) => `${e} ${t}px Rajdhani, system-ui, sans-serif`;
  ((n.fillStyle = "rgba(255,255,255,.7)"),
    (n.font = font(700, 40)),
    n.fillText("TUNEBOX RECAP", 90, 170),
    (n.fillStyle = "#fff"),
    (n.font = font(800, 120)),
    n.fillText(e.label, 90, 300));
  const stat = (e, t, s, a) => {
    ((n.fillStyle = "#fff"),
      (n.font = font(800, 110)),
      n.fillText(e, s, a),
      (n.fillStyle = "rgba(255,255,255,.7)"),
      (n.font = font(600, 40)),
      n.fillText(t, s, a + 56));
  };
  (stat(Math.round(e.sec / 60).toLocaleString(), "minutes listened", 90, 500),
    stat(String(e.streak), "day streak", 600, 500));
  const list = (e, t, s) => {
    ((n.fillStyle = "rgba(255,255,255,.7)"),
      (n.font = font(700, 40)),
      n.fillText(e.toUpperCase(), 90, s),
      t.forEach((e, t) => {
        ((n.fillStyle = "#fff"), (n.font = font(700, 54)));
        let a = t + 1 + ".  " + e;
        for (; n.measureText(a).width > 900 && a.length > 4;) a = a.slice(0, -2);
        (a !== t + 1 + ".  " + e && (a += "…"), n.fillText(a, 90, s + 80 + 76 * t));
      }));
  };
  (list(
    "Top songs",
    e.topT.map(([e, t]) => t.t || ""),
    760,
  ),
    list(
      "Top artists",
      e.topA.map(([e]) => e),
      1240,
    ),
    (n.fillStyle = "rgba(255,255,255,.85)"),
    (n.font = font(700, 48)),
    n.fillText(e.persona[0], 90, 1760),
    (n.fillStyle = "rgba(255,255,255,.55)"),
    (n.font = font(600, 36)),
    n.fillText(e.clock[0] + " · peak " + hourLbl8(e.peakH), 90, 1820),
    await saveShareCanvas(a, {
      title: "My " + e.label + " on Tunebox",
      artist: Math.round(e.sec / 60).toLocaleString() + " minutes",
    }));
}
const _renderStats8 = renderStats;
((renderStats = function () {
  _renderStats8();
  const e = $("#libStats");
  if (!e || e.querySelector(".rc8card")) return;
  const t = new Date().getFullYear();
  e.insertAdjacentHTML(
    "afterbegin",
    `<button class="rc8card" data-rc8open="year"><span class="rc8k">Tunebox Recap</span><b>Your ${t} in music</b><span>Top songs, artists, your listening clock and more</span></button>`,
  );
}),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-rc8open]");
    t && openRecap8(t.dataset.rc8open);
  }));
const _renderHome8 = renderHome;
((renderHome = function () {
  _renderHome8();
  const e = new Date().getMonth(),
    t = new Date().getDate();
  if (!(11 === e || (0 === e && t <= 15))) return;
  const s = $("#homeOut");
  if (!s || s.querySelector(".rc8card") || !(H7.log || []).length) return;
  const a = s.querySelector(".greet7");
  (a || s.firstElementChild || s).insertAdjacentHTML(
    a ? "afterend" : "afterbegin",
    `<button class="rc8card" data-rc8open="${0 === e ? "last" : "year"}"><span class="rc8k">Tunebox Recap</span><b>Your ${0 === e ? new Date().getFullYear() - 1 : new Date().getFullYear()} is ready</b><span>Tap to see your year in music</span></button>`,
  );
}),
  null == prefs.lockLyrics && (prefs.lockLyrics = !1));
const _pushMedia8 = pushMedia;
pushMedia = function () {
  const e = P.cur;
  if (
    prefs.lockLyrics &&
    hasNative &&
    e &&
    !P.closed &&
    lyr.t === e &&
    lyr.lines &&
    lyr.lines.length &&
    lyr.idx >= 0
  ) {
    const t = (lyr.lines[lyr.idx] || {}).text || "";
    if (t) {
      const s = e.thumb && e.thumb.startsWith("file://") ? e.thumb.slice(7).split("?")[0] : "";
      return void Native.media(
        e.title || "",
        "♪ " + t,
        s,
        !audio.paused,
        Math.round(1e3 * (audio.currentTime || 0)),
        e.live || !isFinite(audio.duration || 0) ? 0 : Math.round(1e3 * (audio.duration || e.durSec || 0)),
      );
    }
  }
  return _pushMedia8();
};
const _lyrSync8 = lyr.sync.bind(lyr);
lyr.sync = function (e, t) {
  const s = this.idx,
    a = _lyrSync8(e, t);
  return (prefs.lockLyrics && this.idx !== s && pushMedia(), a);
};
const _ITEMS8 = ITEMS;
function autoTree8() {
  const song = (e, t) => ({ id: t, title: e.title || "", sub: e.artist || "" }),
    e = ("function" == typeof recentPlayedIds ? recentPlayedIds(40) : []).filter((e) => trackById(e)),
    t = [...liked]
      .reverse()
      .filter((e) => trackById(e))
      .slice(0, 200),
    s = {
      root: [
        { id: "recent", title: "Recently played", browsable: !0 },
        { id: "liked", title: "Liked songs", browsable: !0 },
        { id: "pls", title: "Playlists", browsable: !0 },
        { id: "dl", title: "My files", browsable: !0 },
      ],
      recent: e.map((e) => song(trackById(e), "song:recent:" + e)),
      liked: t.map((e) => song(trackById(e), "song:liked:" + e)),
      pls: playlists
        .filter((e) => e.ids && e.ids.length)
        .slice(0, 60)
        .map((e) => ({ id: "pl:" + e.id, title: e.name, sub: e.ids.length + " songs", browsable: !0 })),
      dl: library
        .slice()
        .sort((e, t) => (t.added || 0) - (e.added || 0))
        .slice(0, 200)
        .map((e) => song(e, "song:dl:" + e.id)),
    };
  playlists
    .filter((e) => e.ids && e.ids.length)
    .slice(0, 60)
    .forEach((e) => {
      s["pl:" + e.id] = e.ids
        .filter((e) => trackById(e))
        .slice(0, 200)
        .map((t) => song(trackById(t), "song:pl." + e.id + ":" + t));
    });
  const a = new Set();
  return (
    (s.all = [].concat(s.recent, s.liked, s.dl).filter((e) => {
      const t = e.id.split(":").pop();
      return !a.has(t) && (a.add(t), !0);
    })),
    s
  );
}
ITEMS = function () {
  const e = _ITEMS8(),
    t = e.findIndex((e) => "lyrics" === e.cat) + 1;
  return (
    e.splice(t > 0 ? t : e.length, 0, {
      cat: "lyrics",
      id: "lockLyrics",
      type: "toggle",
      title: "Lyrics on the lock screen",
      desc: "Show the line being sung in the media notification and on the lock screen (synced lyrics only)",
      apply: () => pushMedia(),
      kw: "notification lockscreen karaoke",
    }),
    e
  );
};
let autoT8 = null,
  autoLast8 = "";
function autoWrite8() {
  (clearTimeout(autoT8),
    (autoT8 = setTimeout(() => {
      if (hasNative && !window.DESKTOP && Native.writeText)
        try {
          const e = JSON.stringify(autoTree8());
          e !== autoLast8 && ((autoLast8 = e), Native.writeText(musicDir + "/auto.json", e, !1));
        } catch (e) {
          log("auto list", e.message);
        }
    }, 4e3)));
}
(["savePl", "saveLib"].forEach((e) => {
  const t = window[e];
  "function" == typeof t &&
    (window[e] = function () {
      const e = t.apply(this, arguments);
      return (autoWrite8(), e);
    });
}),
  audio.addEventListener("play", autoWrite8),
  setTimeout(autoWrite8, 3e3));
const _mediaCmd8 = window.mediaCmd;
window.mediaCmd = (e) => {
  if ((e = String(e || "")).startsWith("media:")) {
    const t = e.slice(6).split(":"),
      s = t[t.length - 1],
      a = t[1] || "";
    if ("song" === t[0]) {
      const e = (
          "liked" === a
            ? [...liked].reverse()
            : "recent" === a
              ? recentPlayedIds(40)
              : "dl" === a
                ? library
                    .slice()
                    .sort((e, t) => (t.added || 0) - (e.added || 0))
                    .map((e) => e.id)
                : a.startsWith("pl.")
                  ? (playlists.find((e) => e.id === a.slice(3)) || {}).ids || []
                  : [s]
        ).filter((e) => trackById(e)),
        t = Math.max(0, e.indexOf(s));
      if (e.length)
        return (
          (P.closed = !1),
          void playIds(
            e,
            t,
            "liked" === a ? "LIKED SONGS" : a.startsWith("pl.") ? "PLAYLIST" : "ANDROID AUTO",
          )
        );
    }
    return;
  }
  if (e.startsWith("search:")) {
    const t = e.slice(7).trim();
    if (((P.closed = !1), !t)) {
      const e = recentPlayedIds(30).filter((e) => trackById(e));
      return void (e.length && playIds(e, 0, "ANDROID AUTO"));
    }
    const s = norm(t),
      a = allSongs().filter((e) => norm((e.title || "") + " " + (e.artist || "")).includes(s));
    return a.length
      ? void playList(a.slice(0, 50), 0, "VOICE · " + t.toUpperCase())
      : void withTimeout(searchYT(t, "songs"), 1e4, "voice search")
          .then((e) => {
            const s = e.items[0];
            s ? startRadio(Object.assign({ source: "youtube" }, s)) : toast("Nothing found for “" + t + "”");
          })
          .catch((e) => toast("Search failed: " + e.message));
  }
  return _mediaCmd8 ? _mediaCmd8(e) : void 0;
};
const likedNow8 = () => {
    const e = P.cur;
    return !(!e || !liked.has(e.id));
  },
  _pushMedia8b = pushMedia;
pushMedia = function () {
  try {
    hasNative && Native.mediaLike && Native.mediaLike(likedNow8());
  } catch (e) {}
  return _pushMedia8b();
};
const _toggleLike8 = toggleLike;
((toggleLike = function (e) {
  const t = _toggleLike8.apply(this, arguments),
    s = P.cur;
  return (!s || (e !== s.id && e !== s.altOf) || setTimeout(pushMedia, 50), t);
}),
  (window.toggleLike = toggleLike));
const _mediaCmd8b = window.mediaCmd;
window.mediaCmd = (e) => {
  if ("like" === e) {
    const e = P.cur;
    if (!e || e.live) return;
    return (toggleLike(e.id), void ("function" == typeof updatePlayerUI && updatePlayerUI()));
  }
  return _mediaCmd8b(e);
};
