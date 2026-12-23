(Object.assign(prefs, Object.assign({ srcMode: "all", libFilter: "all" }, load("prefs", {}))),
  ["all", "songs", "videos", "albums", "artists", "playlists", "soundcloud"].includes(prefs.srcMode) ||
    (prefs.srcMode = "all"));
let savedAlbums = load("savedAlbums", []),
  savedArtists = load("savedArtists", []),
  recentIds = load("recentIds", []);
const isSongId = (t) => /^[A-Za-z0-9_-]{11}$/.test(t || ""),
  isDlId = (t) => isSongId(t) || /^(sc|bc|ht|fm|jm|am)\d+$|^ia[0-9a-z]{14}$/.test(t || ""),
  META_KEYS = [
    "id",
    "title",
    "artist",
    "album",
    "thumb",
    "art",
    "durSec",
    "duration",
    "artistId",
    "albumId",
    "source",
    "square",
    "explicit",
    "plays",
    "lastPlayed",
    "added",
  ];
function remember(t) {
  if (!t || !isSongId(t.id) || inLib(t.id)) return trackById(t && t.id);
  const e = songMeta[t.id] || (songMeta[t.id] = { id: t.id, source: "youtube", added: Date.now() });
  for (const s of META_KEYS) null != t[s] && "" !== t[s] && (e[s] = t[s]);
  return (!e.durSec && e.duration && (e.durSec = parseDur(e.duration)), saveMeta(), e);
}
let metaT = null;
function saveMeta() {
  (clearTimeout(metaT),
    (metaT = setTimeout(() => {
      const t = metaKeep();
      for (const e of Object.keys(songMeta)) (t.has(e) && !inLib(e)) || delete songMeta[e];
      try {
        store.setItem(
          "songMeta",
          JSON.stringify(songMeta, (t, e) =>
            "streamUrl" === t || "loud" === t || "_" === t[0] ? void 0 : e,
          ),
        );
      } catch (t) {
        log("songMeta", t.message);
      }
    }, 400)));
}
function metaKeep() {
  const t = new Set([...liked, ...recentIds.slice(0, 80)]);
  return (
    playlists.forEach((e) => e.ids.forEach((e) => t.add(e))),
    "function" == typeof histKeepIds && histKeepIds().forEach((e) => t.add(e)),
    t
  );
}
const flushMeta = () => {
  (clearTimeout(metaT), (metaT = null));
  const t = metaKeep();
  for (const e of Object.keys(songMeta)) (t.has(e) && !inLib(e)) || delete songMeta[e];
  store.setItem(
    "songMeta",
    JSON.stringify(songMeta, (t, e) => ("streamUrl" === t || "loud" === t || "_" === t[0] ? void 0 : e)),
  );
};
function recentTracks(t) {
  const e = [],
    s = new Set();
  for (const a of recentIds) {
    const i = trackById(a);
    if ((i && !s.has(a) && (s.add(a), e.push(i)), e.length >= (t || 12))) break;
  }
  return (
    e.length < (t || 12) &&
      library
        .filter((t) => t.lastPlayed && !s.has(t.id))
        .sort((t, e) => e.lastPlayed - t.lastPlayed)
        .slice(0, (t || 12) - e.length)
        .forEach((t) => e.push(t)),
    e
  );
}
addEventListener("pagehide", flushMeta);
const _toggleLike6 = toggleLike;
toggleLike = function (t) {
  if (!inLib(t)) {
    const e = (P.cur && P.cur.id === t && P.cur) || REG.get(t) || songMeta[t];
    e && remember(e);
  }
  (_toggleLike6(t),
    saveMeta(),
    prefs.dlLiked &&
      liked.has(t) &&
      isDlId(t) &&
      !inLib(t) &&
      !jobFor(t) &&
      enqueue(Object.assign({ id: t, title: t }, songMeta[t] || REG.get(t) || {}), {}),
    "library" === curView && "playlists" === libMode && renderPlaylists());
};
const _addToPlaylist6 = addToPlaylist;
addToPlaylist = function (t, e, s) {
  if (!inLib(e)) {
    const t = REG.get(e) || (P.cur && P.cur.id === e && P.cur) || songMeta[e];
    t && remember(t);
  }
  (_addToPlaylist6(t, e, s), saveMeta());
  const a = playlists.find((e) => e.id === t);
  a &&
    a.dl &&
    isDlId(e) &&
    !inLib(e) &&
    !jobFor(e) &&
    enqueue(Object.assign({ id: e, title: e }, songMeta[e] || REG.get(e) || {}), { playlist: t });
};
let offlineSkips = 0;
const _loadCur6 = loadCur;
loadCur = async function () {
  const t = P.queue[P.idx];
  return !t || t.file || t.live || t.direct || !isSongId(t.id) || !1 !== navigator.onLine
    ? ((offlineSkips = 0),
      "function" == typeof trackStarting && trackStarting(t),
      !t ||
        !isSongId(t.id) ||
        t.live ||
        t.direct ||
        t.podGuid ||
        (inLib(t.id) || remember(t),
        (recentIds = [t.id].concat(recentIds.filter((e) => e !== t.id)).slice(0, 80)),
        save("recentIds", recentIds)),
      _loadCur6.apply(this, arguments))
    : ++offlineSkips <= P.queue.length
      ? (toast("Offline — skipping songs that aren't downloaded"),
        (P.idx = (P.idx + 1) % P.queue.length),
        loadCur.apply(this, arguments))
      : ((offlineSkips = 0), void toast("You're offline and nothing here is downloaded"));
};
const asTrack = (t) => trackById(t.id) || Object.assign({ source: "youtube" }, t);
function playFromList(t, e, s) {
  let a = e && (e.closest(".list") || e.closest(".hscroll"));
  !a && e && e.closest("#results") && (a = $("#results"));
  let i = a
    ? [...a.querySelectorAll("[data-r],[data-tile]")]
        .map((t) => REG.get(t.dataset.r || t.dataset.tile))
        .filter((t) => t && (!t.kind || "song" === t.kind) && isSongId(t.id))
    : [];
  i.some((e) => e.id === t.id) || (i = [t]);
  const l = i.map(asTrack),
    o = Math.max(
      0,
      i.findIndex((e) => e.id === t.id),
    );
  playList(
    l,
    o,
    s ||
      ("search" === curView
        ? "SEARCH"
        : ($("#page").classList.contains("show") && $("#pageTitle").textContent) || "PLAYING"),
  );
}
function catalogMenu(t) {
  (reg(t), songSheet(asTrack(t)));
}
resultMenu = function (t) {
  (reg(t), songSheet(asTrack(t)));
};
const _openItem6 = openItem;
openItem = function (t) {
  return t.kind && "song" !== t.kind ? _openItem6(t) : playFromList(t, null);
};
const _onItemsClick6 = onItemsClick;
onItemsClick = function (t, e) {
  const s = t.target.closest("[data-more6]");
  if (s) {
    const t = REG.get(s.dataset.more6);
    return void (t && catalogMenu(t));
  }
  if (!t.target.closest("[data-dl],[data-play],[data-retry],[data-expand],[data-dlall],[data-pa2]")) {
    const e = t.target.closest("[data-r]"),
      s = e && REG.get(e.dataset.r);
    if (s && (!s.kind || "song" === s.kind)) return playFromList(s, e);
    const a = t.target.closest("[data-tile]"),
      i = a && REG.get(a.dataset.tile);
    if (i && (!i.kind || "song" === i.kind)) return playFromList(i, a);
  }
  return _onItemsClick6(t, e);
};
const moreBtn = (t) =>
    `<button class="ib more6" data-more6="${esc(t)}" aria-label="More">${ICON.more}</button>`,
  addMore = (t, e) =>
    (e.kind && "song" !== e.kind) || !isSongId(e.id) ? t : t.replace(/<\/div>\s*$/, moreBtn(e.id) + "</div>"),
  _itemRow6 = itemRow;
itemRow = function (t, e, s) {
  return addMore(_itemRow6(t, e, s), t);
};
const _resultRow6 = resultRow;
resultRow = function (t, e) {
  return addMore(_resultRow6(t, e), t);
};
const CHIPS = [
    ["all", "All"],
    ["songs", "Songs"],
    ["artists", "Artists"],
    ["albums", "Albums"],
    ["playlists", "Playlists"],
    ["videos", "Videos"],
  ],
  BROWSE6 = [
    ["Made for you", "home", 330],
    ["Charts", "charts", 10],
    ["New releases", "new", 145],
    ["Podcasts", "pods", 25],
    ["Live radio", "live", 200],
    ["Police scanner", "scanner", 0],
    ["Pop", "Pop", 300],
    ["Hip-Hop", "Hip-hop", 35],
    ["R&B", "R&B & Soul", 270],
    ["Latin", "Latin", 15],
    ["Dance & Electronic", "Dance & electronic", 190],
    ["Rock", "Rock", 355],
    ["Indie & Alternative", "Indie & alternative", 120],
    ["K-Pop", "K-Pop", 320],
    ["Country", "Country & Americana", 40],
    ["Afrobeats", "African", 95],
    ["Jazz", "Jazz", 220],
    ["Classical", "Classical", 250],
    ["Metal", "Metal", 0],
    ["Reggae", "Reggae & Caribbean", 110],
    ["Folk & Acoustic", "Folk & acoustic", 60],
    ["Soundtracks", "Film & TV", 280],
    ["Chill", "Chill", 180],
    ["Workout", "Workout", 15],
    ["Party", "Party", 310],
    ["Focus", "Focus", 205],
    ["Sleep", "Sleep", 240],
    ["Romance", "Romance", 340],
    ["Feel good", "Feel good", 50],
    ["Sad", "Sad", 230],
    ["Commute", "Commute", 160],
    ["Gaming", "Gaming", 280],
    ["2000s", "2000s", 30],
    ["90s", "1990s", 300],
    ["80s", "1980s", 330],
  ];
function browseHTML() {
  const t = searchHist.slice(0, 6);
  return `<div class="browse6">\n    ${t.length ? `<div class="label">Recent searches <button class="r linkbtn" data-clrhist="1">Clear</button></div><div class="list recent6">${t.map((t) => `<div class="row" data-h="${esc(t)}"><span class="hico">${ICON.hist}</span><div class="meta"><div class="t">${esc(t)}</div></div><button class="ib" data-rmh="${esc(t)}">${ICON.close}</button></div>`).join("")}</div>` : ""}\n    <div class="label">Browse all</div>\n    <div class="bgrid6">${BROWSE6.map(([t, e, s], a) => `<button class="btile6" data-browse="${esc(e)}" data-bname="${esc(t)}" style="--h:${s};--i:${a}"><span>${esc(t)}</span><i></i></button>`).join("")}</div></div>`;
}
function renderSearchIdle() {
  $("#v-search").classList.contains("idle") && ($("#results").innerHTML = browseHTML());
}
(!(function buildSearchView() {
  const t = $("#v-search").querySelector('div[style*="sticky"]');
  (($("#srcSeg").style.display = "none"),
    t.insertAdjacentHTML("afterbegin", '<h1 class="ptitle6">Search</h1>'),
    $("#searchForm").insertAdjacentHTML(
      "afterend",
      `<div class="chips scroll srch6" id="srchChips">${CHIPS.map(([t, e]) => `<button class="chip ${prefs.srcMode === t ? "on" : ""}" data-sm="${t}">${e}</button>`).join("")}</div>`,
    ),
    ($("#q").placeholder = "What do you want to listen to?"));
  const e = $('#searchForm button[type="submit"]');
  (e && (e.style.display = "none"),
    ($("#srchChips").onclick = (t) => {
      const e = t.target.closest("[data-sm]");
      e &&
        ((prefs.srcMode = e.dataset.sm),
        savePrefs(),
        $$("#srchChips .chip").forEach((t) => t.classList.toggle("on", t === e)),
        resQuery && !$("#v-search").classList.contains("idle") && doSearch(resQuery));
    }));
})(),
  new MutationObserver(() => {
    ($("#v-search").classList.contains("idle") && renderSearchIdle(),
      ($("#srchChips").style.display = $("#v-search").classList.contains("idle") ? "none" : ""));
  }).observe($("#v-search"), { attributes: !0, attributeFilter: ["class"] }));
const goDisc = (t, e) => {
  (e && ((radioSub = e), save("radioSub", e)), show("discover"));
  const s = $(`#discSeg [data-d="${t}"]`);
  s && (discMode === t ? renderDiscover() : s.click());
};
let moodCache = null;
async function openBrowse(t, e) {
  if ("home" === t) return show("home");
  if ("charts" === t) return openChartsPage();
  if ("new" === t) return openNewPage();
  if ("pods" === t) return goDisc("radio", "pods");
  if ("live" === t) return goDisc("radio", "live");
  if ("scanner" === t) return goDisc("radio", "scanner");
  let s = null;
  try {
    moodCache = moodCache || (await withTimeout(getMoods(), 9e3, "moods"));
    const e = [].concat(...moodCache.map((t) => t.items));
    s =
      e.find((e) => norm(e.title) === norm(t)) ||
      e.find((e) => norm(e.title).includes(norm(t)) || norm(t).includes(norm(e.title))) ||
      null;
  } catch (t) {
    log("browse moods", t.message);
  }
  const a = (BROWSE6.find((e) => e[1] === t) || [0, 0, 200])[2];
  pagePush(async () => {
    if ((pageOpen(e, loadingHTML), s))
      try {
        const t = await withTimeout(getMoodCategory(s.browseId, s.params), 1e4, "category");
        if (t.shelves.length)
          return (
            (pageCtx = null),
            pageOpen(
              e,
              `<div class="cathero6" style="--h:${a}"><h2>${esc(e)}</h2><div class="stat">${t.shelves.reduce((t, e) => t + e.items.length, 0)} PLAYLISTS & TRACKS</div></div>` +
                t.shelves.map((t) => shelfHTML(t, { dlAll: !1 })).join(""),
              t.shelves,
            )
          );
      } catch (t) {
        log("browse category", t.message);
      }
    const [t, i, l] = await Promise.all([
        searchYT(e + " songs", "songs").catch(() => ({ items: [] })),
        searchYT(e, "playlists").catch(() => ({ items: [] })),
        searchYT(e, "albums").catch(() => ({ items: [] })),
      ]),
      o = [
        {
          title: "Popular " + e + " songs",
          items: t.items.slice(0, 20).map((t) => Object.assign({ kind: "song" }, t)),
        },
        { title: e + " playlists", items: i.items.slice(0, 12) },
        { title: e + " albums", items: l.items.slice(0, 12) },
      ].filter((t) => t.items.length);
    ((pageCtx = {
      tracks: o[0] && o[0].items[0] && "song" === o[0].items[0].kind ? o[0].items : [],
      ctx: e.toUpperCase(),
    }),
      pageOpen(
        e,
        `<div class="cathero6" style="--h:${a}"><h2>${esc(e)}</h2>${pageCtx.tracks.length ? `<div class="row2"><button class="btn small" data-pa2="play">${ICON.play}Play</button><button class="btn small mag" data-pa2="shuffle">Shuffle</button></div>` : ""}</div>` +
          (o.length
            ? o.map((t) => shelfHTML(t, { dlAll: !1 })).join("")
            : '<div class="empty">Nothing found right now — check your connection.</div>'),
        o,
      ));
  });
}
let allRes = null;
const _doSearch6 = doSearch;
function topResult(t) {
  const e = norm(t.q),
    s = t.artists[0],
    a = t.songs[0];
  return s && (norm(s.title) === e || (e.length > 3 && norm(s.title).startsWith(e)) || (!a && s))
    ? s
    : a
      ? Object.assign({ kind: "song" }, a)
      : t.albums[0] || t.pls[0] || null;
}
function renderAll() {
  const t = allRes,
    e = $("#results");
  if (!t) return;
  if (!(t.songs.length || t.artists.length || t.albums.length || t.pls.length))
    return void (e.innerHTML =
      '<div class="empty"><div class="orb"></div><div class="big">No results</div>Try different words, or check your connection.</div>');
  const s = topResult(t),
    a =
      s &&
      ("artist" === s.kind
        ? "Artist"
        : "album" === s.kind
          ? "Album" + (s.subtitle ? " · " + s.subtitle.replace(/^Album • /, "") : "")
          : "playlist" === s.kind
            ? "Playlist"
            : "Song · " + (s.artist || ""));
  ((e.innerHTML =
    (s
      ? `<div class="label">Top result</div><div class="top6 ${"artist" === s.kind ? "round" : ""}" data-top="${esc(s.id)}">${artHTML({ title: s.title, thumb: s.thumb || s.art })}<div class="meta"><div class="t">${esc(s.title)}</div><div class="s">${esc(a)}</div></div><button class="play6" data-topplay="${esc(s.id)}" aria-label="Play">${ICON.play}</button></div>`
      : "") +
    ("function" == typeof libMatchesHTML ? libMatchesHTML(t.q) : "") +
    (t.songs.length
      ? `<div class="label">Songs <button class="r linkbtn" data-seeall="songs">See all</button></div><div class="list">${t.songs
          .slice(0, 5)
          .map((t, e) => resultRow(t, e))
          .join("")}</div>`
      : "") +
    (t.artists.length
      ? `<div class="label">Artists <button class="r linkbtn" data-seeall="artists">See all</button></div><div class="hscroll">${t.artists.slice(0, 10).map(tileHTML).join("")}</div>`
      : "") +
    (t.albums.length
      ? `<div class="label">Albums <button class="r linkbtn" data-seeall="albums">See all</button></div><div class="hscroll">${t.albums.slice(0, 10).map(tileHTML).join("")}</div>`
      : "") +
    (t.pls.length
      ? `<div class="label">Playlists <button class="r linkbtn" data-seeall="playlists">See all</button></div><div class="hscroll">${t.pls.slice(0, 10).map(tileHTML).join("")}</div>`
      : "")),
    markPlaying());
}
async function playTop(t) {
  if (!t.kind || "song" === t.kind) return playList([asTrack(t)], 0, "SEARCH");
  if ("artist" === t.kind) {
    try {
      const e = (
        (await getArtistPage(t.id)).shelves.find((t) => t.items.some((t) => "song" === t.kind)) || {
          items: [],
        }
      ).items.filter((t) => "song" === t.kind);
      if (e.length) return playList(e.map(asTrack), 0, "ARTIST · " + t.title.toUpperCase());
    } catch (t) {}
    return startRadio(allRes && allRes.songs[0]);
  }
  if ("album" === t.kind)
    try {
      const e = await getAlbumPage(t.id);
      return playList(e.tracks.map(asTrack), 0, "ALBUM · " + t.title.toUpperCase());
    } catch (t) {
      toast("Couldn't load album");
    }
  if ("playlist" === t.kind)
    try {
      const e = await getMusicPlaylist(t.id);
      return playList(e.tracks.map(asTrack), 0, "PLAYLIST · " + t.title.toUpperCase());
    } catch (t) {
      toast("Couldn't load playlist");
    }
}
((doSearch = async function (t, e) {
  if ("all" !== prefs.srcMode) return _doSearch6(t, e);
  if (e || searching) return;
  ($("#v-search").classList.remove("idle"),
    (searching = !0),
    (resQuery = t),
    (resCont = null),
    (searchHist = [t].concat(searchHist.filter((e) => e.toLowerCase() !== t.toLowerCase())).slice(0, 15)),
    save("history", searchHist),
    renderHistory(),
    ($("#results").innerHTML = '<div class="loader"><i></i><i></i><i></i><i></i><i></i></div>'));
  const get = (e) =>
    withTimeout(searchYT(t, e), 15e3, e).then(
      (t) => t.items,
      (t) => (log("search", e, t.message), []),
    );
  try {
    const [e, s, a, i] = await Promise.all([get("songs"), get("artists"), get("albums"), get("playlists")]);
    if (resQuery !== t) return;
    ((results = e.slice()),
      [...e, ...s, ...a, ...i].forEach(reg),
      (allRes = { q: t, songs: e, artists: s, albums: a, pls: i }),
      renderAll(),
      ($("#v-search").scrollTop = 0),
      log("search all", t, e.length, s.length, a.length, i.length));
  } finally {
    searching = !1;
  }
}),
  (window.doSearch = doSearch),
  ($("#results").onclick = (t) => {
    if (t.target.closest("[data-clrhist]"))
      return ((searchHist = []), save("history", searchHist), renderHistory(), void renderSearchIdle());
    const e = t.target.closest("[data-rmh]");
    if (e)
      return (
        t.stopPropagation(),
        (searchHist = searchHist.filter((t) => t !== e.dataset.rmh)),
        save("history", searchHist),
        renderHistory(),
        void renderSearchIdle()
      );
    const s = t.target.closest("[data-h]");
    if (s)
      return (($("#q").value = s.dataset.h), ($("#qClear").style.display = ""), void doSearch(s.dataset.h));
    const a = t.target.closest("[data-browse]");
    if (a) return openBrowse(a.dataset.browse, a.dataset.bname);
    const i = t.target.closest("[data-seeall]");
    if (i) {
      const t = $(`#srchChips [data-sm="${i.dataset.seeall}"]`);
      return void (t && t.click());
    }
    const l = t.target.closest("[data-topplay]");
    if (l) {
      const t = REG.get(l.dataset.topplay);
      return void (t && playTop(t));
    }
    const o = t.target.closest("[data-top]");
    if (o) {
      const t = REG.get(o.dataset.top);
      return void (t && (t.kind && "song" !== t.kind ? openItem(t) : playTop(t)));
    }
    const n = t.target.closest("[data-retry]");
    if (n) return retryJob(n.dataset.retry);
    const r = t.target.closest("[data-play]");
    if (r) return playIds([r.dataset.play], 0, "LIBRARY");
    const d = t.target.closest("[data-more6]");
    if (d) {
      const t = REG.get(d.dataset.more6) || results.find((t) => t.id === d.dataset.more6);
      return void (t && catalogMenu(t));
    }
    const c = t.target.closest("[data-dl]"),
      u = t.target.closest("[data-tile]");
    if (u) {
      const t = REG.get(u.dataset.tile);
      return void (t && openItem(t));
    }
    const p = t.target.closest("[data-r]"),
      g = p && (REG.get(p.dataset.r) || results.find((t) => t.id === p.dataset.r));
    return g
      ? g.kind && "song" !== g.kind
        ? openItem(g)
        : void (c ? enqueue(g, {}) : playFromList(g, p, "SEARCH"))
      : void 0;
  }),
  VIEWS.splice(0, VIEWS.length, "home", "search", "discover", "library", "settings", "import"));
const _show6 = show;
((show = function (t) {
  ("discover" === t && "radio" !== discMode && ((discMode = "radio"), (discLoaded.radio = !1)), _show6(t));
  const e = $$("nav button").findIndex((e) => e.dataset.v === t),
    s = $("#navInd");
  (s && ((s.style.opacity = e < 0 ? "0" : "1"), e >= 0 && (s.style.transform = `translateX(${100 * e}%)`)),
    "home" === t && renderHome(),
    "search" === t && $("#v-search").classList.contains("idle") && renderSearchIdle());
}),
  ($("#hdrTransfers").onclick = () => {
    (show("import"), setTimeout(() => $("#transfersLbl").scrollIntoView({ behavior: "smooth" }), 350));
  }),
  $('nav [data-v="search"]').addEventListener("click", () => {
    "search" === curView &&
      $("#v-search").classList.contains("idle") &&
      setTimeout(() => $("#q").focus(), 120);
  }),
  (SMART["smart:liked"].name = "Liked Songs"));
let folderOpen = !1;
const FOLDER_ART =
    '<div class="fart6"><svg viewBox="0 0 24 24"><path d="M10 4H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V8a2 2 0 00-2-2h-8l-2-2z"/></svg></div>',
  LIKED_ART =
    '<div class="lart6"><svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg></div>',
  folderSongs = () => library.filter((t) => t.file);
let libPlace = () => {};
function openFolderView() {
  ($("#libSeg")
    .querySelectorAll("button")
    .forEach((t) => t.classList.toggle("on", "playlists" === t.dataset.l)),
    libPlace(),
    (folderOpen = !0),
    (openPl = null),
    (libMode = "songs"),
    ["#libPlaylists", "#libStats", "#libFolders", "#libAlbums", "#libArtists"].forEach((t) => {
      const e = $(t);
      e && (e.style.display = "none");
    }),
    ($("#libSongs").style.display = ""),
    $("#v-library").classList.add("folder6"),
    renderLibrary(),
    ($("#v-library").scrollTop = 0));
}
function closeFolderView(t) {
  ((folderOpen = !1),
    $("#v-library").classList.remove("folder6"),
    "function" == typeof exitSel && document.body.classList.contains("selmode") && exitSel(),
    t || ($('#libSeg [data-l="playlists"]').click(), ($("#v-library").scrollTop = 0)));
}
!(function libraryChrome() {
  $("#libSeg").parentElement.insertAdjacentHTML(
    "afterbegin",
    `<div class="libhead6"><h1 class="ptitle6">Your Library</h1><button class="ib" id="libPlus" aria-label="Create">${ICON.add}</button></div>`,
  );
  const t = $("#libSeg"),
    e = t.querySelector('[data-l="stats"]');
  e.insertAdjacentHTML(
    "beforebegin",
    '<button data-l="albums">Albums</button><button data-l="artists">Artists</button>',
  );
  const s = t.querySelector('[data-l="folders"]');
  (s && ((s.textContent = "On phone"), e.before(s)),
    t.querySelector('[data-l="songs"]').classList.add("hid6"),
    $("#libStats").insertAdjacentHTML(
      "beforebegin",
      '<div id="libAlbums" style="display:none"></div><div id="libArtists" style="display:none"></div>',
    ));
  const place = () => {
    const e = t.querySelector("button.on"),
      s = t.querySelector(".pill");
    e &&
      s &&
      ((s.style.width = e.offsetWidth + "px"), (s.style.transform = `translateX(${e.offsetLeft - 3}px)`));
  };
  libPlace = place;
  for (const e of ["albums", "artists"]) {
    const s = t.querySelector(`[data-l="${e}"]`);
    s.addEventListener("click", () => {
      (t.querySelectorAll("button").forEach((t) => t.classList.toggle("on", t === s)),
        place(),
        (libMode = e),
        (openPl = null),
        ["#libSongs", "#libPlaylists", "#libStats", "#libFolders", "#libAlbums", "#libArtists"].forEach(
          (t) => {
            const e = $(t);
            e && (e.style.display = "none");
          },
        ),
        ($("albums" === e ? "#libAlbums" : "#libArtists").style.display = ""),
        renderSaved(e));
    });
  }
  (t.addEventListener(
    "click",
    (e) => {
      const s = e.target.closest("button");
      s &&
        (folderOpen && closeFolderView(!0),
        ["albums", "artists"].includes(s.dataset.l) ||
          (["albums", "artists"].forEach((e) => t.querySelector(`[data-l="${e}"]`).classList.remove("on")),
          ($("#libAlbums").style.display = "none"),
          ($("#libArtists").style.display = "none")));
    },
    !0,
  ),
    $("#libSongs").insertAdjacentHTML(
      "afterbegin",
      `<div id="folderHead6"><button class="back" data-fh6="back">${ICON.back}Your Library</button><div class="phead">${FOLDER_ART}<div class="meta"><div class="t">My files</div><div class="stat" id="folderStat6"></div></div></div></div>`,
    ),
    ($("#folderHead6").onclick = (t) => {
      t.target.closest("[data-fh6=back]") && closeFolderView();
    }),
    ($("#libPlus").onclick = () =>
      openSheet(
        '<div class="h"><div class="meta"><div class="t">Create</div></div></div>' +
          opt("pl", ICON.plist, "New playlist", "Build a playlist from any song") +
          opt("find", ICON.search, "Find music", "Search the whole catalog") +
          opt(
            "link",
            ICON.stream,
            "Import a playlist",
            "From YouTube Music, YouTube or Spotify — streams instantly",
          ) +
          opt(
            "files",
            ICON.dl.replace('class="i" ', ""),
            window.DESKTOP ? "Add files from this PC" : "Add files from this phone",
            window.DESKTOP
              ? "Copies MP3/M4A/FLAC files into your Folder — or drag them onto the window"
              : "Copies MP3/M4A files into your Folder",
          ),
        (t) => {
          ("pl" === t &&
            setTimeout(async () => {
              const t = await dialog("NEW PLAYLIST", [{ label: "Playlist name" }], "Create");
              if (t && t[0]) {
                const e = newPlaylist(t[0]);
                (show("library"),
                  $('#libSeg [data-l="playlists"]').click(),
                  (openPl = e.id),
                  renderPlaylists());
              }
            }, 280),
            "find" === t && (show("search"), setTimeout(() => $("#q").focus(), 150)),
            "link" === t && show("import"),
            "files" === t && $("#pickBtn").click());
        },
      )));
})();
const _back6 = window.handleBack;
window.handleBack = () =>
  $("#dlg").classList.contains("show") ||
  $("#sheet").classList.contains("show") ||
  $("#full").classList.contains("open") ||
  "library" !== curView ||
  !folderOpen
    ? _back6()
    : closeFolderView();
const _renderLibrary6 = renderLibrary;
((renderLibrary = function () {
  _renderLibrary6();
  const t = folderSongs(),
    e = t.reduce((t, e) => t + (e.size || 0), 0),
    s = $("#folderStat6");
  (s &&
    (s.textContent = `${t.length} song${1 === t.length ? "" : "s"}${e ? " · " + (e / 1048576 >= 1024 ? (e / 1073741824).toFixed(1) + " GB" : Math.round(e / 1048576) + " MB") : ""} · on this ${window.DESKTOP ? "PC" : "phone"}`),
    "function" == typeof refreshDlNow && refreshDlNow(),
    library.length ||
      ($("#library").innerHTML =
        `<div class="empty"><div class="orb"></div><div class="big">Nothing downloaded yet</div>Songs you download land in this Folder and play offline. Tap ⋯ → Download on any song, or download a whole playlist.<br><br><button class="btn small" onclick="show('search')">${ICON.search}Find music</button></div>`));
}),
  $("#libPlaylists").addEventListener(
    "click",
    (t) => {
      t.target.closest("[data-folder6]") && (t.stopImmediatePropagation(), openFolderView());
    },
    !0,
  ));
const _songRow6 = songRow;
function renderSaved(t) {
  const e = $("albums" === t ? "#libAlbums" : "#libArtists"),
    s = "albums" === t ? savedAlbums : savedArtists;
  s.length
    ? (e.innerHTML = `<div class="sgrid6 ${t}">${s.map((e, s) => `<button class="sv6" data-sv="${esc(e.id)}" style="--i:${Math.min(s, 12)}">${artHTML({ title: e.title || e.name, thumb: e.thumb })}<span class="t">${esc(e.title || e.name)}</span><span class="s">${esc("albums" === t ? e.artist || "Album" : "Artist")}</span></button>`).join("")}</div>`)
    : (e.innerHTML = `<div class="empty"><div class="orb"></div><div class="big">No ${t} yet</div>${"albums" === t ? "Open any album and tap ♡ Save." : "Open any artist and tap Follow."}<br><br><button class="btn small" onclick="show('search')">${ICON.search}Find ${t}</button></div>`);
}
((songRow = function (t, e, s) {
  const a = _songRow6(t, e, s),
    i = t.file ? `<span class="dlk6" title="Downloaded">${ICON.dl.replace('class="i" ', "")}</span>` : "",
    l = liked.has(t.id) ? '<span class="lk6">♥</span>' : "";
  return a.replace('<span class="eq">', i + l + '<span class="eq">');
}),
  $("#libAlbums").addEventListener("click", (t) => {
    const e = t.target.closest("[data-sv]");
    e && openAlbum(e.dataset.sv);
  }),
  $("#libArtists").addEventListener("click", (t) => {
    const e = t.target.closest("[data-sv]");
    if (e) {
      const t = savedArtists.find((t) => t.id === e.dataset.sv);
      openArtist(e.dataset.sv, t && t.name);
    }
  }));
let pageInfo = null;
const artistIdByName = new Map(),
  _getArtistPage6 = getArtistPage;
getArtistPage = async function (t) {
  const e = await _getArtistPage6(t);
  return (e && e.header && e.header.title && artistIdByName.set(e.header.title, t), e);
};
const _openArtist6 = openArtist;
openArtist = function (t, e) {
  return (t && e && artistIdByName.set(e, t), _openArtist6(t, e));
};
const _pageOpen6 = pageOpen;
((pageOpen = function (t, e, s) {
  (_pageOpen6(t, e, s), (pageInfo = null));
  const a = $("#pageBody");
  if (e === loadingHTML) return;
  setTimeout(() => {
    "function" == typeof pageDecorate && pageDecorate();
  }, 0);
  const i = a.querySelector(".albhead"),
    l = a.querySelector(".hero");
  if (i && pageCtx && pageCtx.src) {
    const e = pageCtx.src.match(/browse\/([\w-]+)/);
    if (!e) return;
    const s = ((i.querySelector(".s") || {}).textContent || "")
      .split(" • ")
      .map((t) => t.trim())
      .filter((t) => t && !/^(Album|Single|EP|\d{4})$/.test(t));
    pageInfo = {
      kind: "album",
      id: e[1],
      title: (i.querySelector("h2") || {}).textContent || t,
      thumb: (i.querySelector("img") || {}).src || "",
      artist: s[0] || "",
    };
    const l = a.querySelector(".row2");
    if (!l || l.querySelector("[data-save6]")) return;
    const o = savedAlbums.some((t) => t.id === pageInfo.id);
    l.insertAdjacentHTML(
      "beforeend",
      `<button class="btn ghost small save6 ${o ? "on" : ""}" data-save6="album">${o ? "♥ Saved" : "♡ Save"}</button>`,
    );
  } else if (l) {
    const e = (l.querySelector("h2") || {}).textContent || t;
    pageInfo = {
      kind: "artist",
      id: artistIdByName.get(e) || "",
      name: e,
      thumb: (l.querySelector("img.bgimg") || {}).src || "",
    };
    const s = l.querySelector(".row2");
    if (!s || s.querySelector("[data-save6]")) return;
    const a = savedArtists.some((t) => (pageInfo.id && t.id === pageInfo.id) || t.name === e);
    s.insertAdjacentHTML(
      "beforeend",
      `<button class="btn ghost small save6 ${a ? "on" : ""}" data-save6="artist">${a ? "✓ Following" : "Follow"}</button>`,
    );
  }
}),
  $("#pageBody").addEventListener(
    "click",
    (t) => {
      const e = t.target.closest("[data-save6]");
      if (!e || !pageInfo) return;
      t.stopPropagation();
      const s = pageInfo;
      if ("album" === e.dataset.save6) {
        const t = savedAlbums.findIndex((t) => t.id === s.id);
        (t >= 0
          ? savedAlbums.splice(t, 1)
          : savedAlbums.unshift({
              id: s.id,
              title: s.title,
              artist: s.artist,
              thumb: s.thumb,
              at: Date.now(),
            }),
          save("savedAlbums", savedAlbums),
          e.classList.toggle("on", t < 0),
          (e.textContent = t < 0 ? "♥ Saved" : "♡ Save"),
          toast(t < 0 ? "Saved to Your Library" : "Removed from Your Library"));
      } else {
        const t = savedArtists.findIndex((t) => t.id === s.id || t.name === s.name);
        (t >= 0
          ? savedArtists.splice(t, 1)
          : savedArtists.unshift({ id: s.id || "", name: s.name, thumb: s.thumb, at: Date.now() }),
          save("savedArtists", savedArtists),
          e.classList.toggle("on", t < 0),
          (e.textContent = t < 0 ? "✓ Following" : "Follow"),
          toast(t < 0 ? "Following " + s.name : "Unfollowed"));
      }
    },
    !0,
  ));
const recCache = new Map();
async function plRecs(t) {
  const e = $("#plRecs6");
  if (!e) return;
  const s = t.ids
    .map(trackById)
    .filter((t) => t && isSongId(t.id))
    .slice(-1)[0];
  if (!s)
    return void (e.innerHTML =
      '<div class="label">Recommended</div><p class="stat" style="padding:4px 2px">Add a song and suggestions appear here.</p>');
  let a = recCache.get(s.id);
  if (!a)
    try {
      ((a = (await withTimeout(getRadio(s.id), 12e3, "radio")).items.filter((t) => isSongId(t.id))),
        recCache.set(s.id, a));
    } catch (t) {
      a = [];
    }
  const i = $("#plRecs6");
  if (!i || openPl !== t.id) return;
  const l = a.filter((e) => !t.ids.includes(e.id)).slice(0, 10);
  i.innerHTML =
    '<div class="label">Recommended <span class="r">based on this playlist</span></div>' +
    (l.length
      ? `<div class="list">${l.map((t, e) => (reg(t), `<div class="row" data-r="${esc(t.id)}" data-id="${esc(t.id)}">${artHTML(t)}<div class="meta"><div class="t">${esc(t.title)}</div><div class="s">${esc(t.artist || "")}</div></div><button class="ib add6" data-addrec="${esc(t.id)}" aria-label="Add">${ICON.add}</button></div>`)).join("")}</div>`
      : '<p class="stat" style="padding:4px 2px">No suggestions right now.</p>');
}
function addSongsSheet(t) {
  openSheet(
    `<div class="h"><div class="meta"><div class="t">Add to “${esc(t.name)}”</div><div class="s">Search the whole catalog</div></div></div>\n    <div class="field" style="margin:0 12px 10px"><svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg><input id="addQ6" placeholder="Search songs" enterkeyhint="search" autocomplete="off"></div>\n    <div id="addRes6" class="list" style="padding:0 6px">${recentTracks(
      8,
    )
      .filter((e) => !t.ids.includes(e.id))
      .map((e) => addRow(e, t))
      .join("")}</div>`,
    () => !0,
  );
  const e = $("#addQ6");
  setTimeout(() => e.focus(), 300);
  let s = null;
  ((e.oninput = () => {
    (clearTimeout(s),
      (s = setTimeout(async () => {
        const s = e.value.trim();
        if (!(s.length < 2)) {
          $("#addRes6").innerHTML =
            '<div class="loader" style="padding:14px"><i></i><i></i><i></i><i></i><i></i></div>';
          try {
            const a = await searchYT(s, "songs");
            if (e.value.trim() !== s) return;
            $("#addRes6").innerHTML =
              a.items
                .slice(0, 20)
                .map((e) => (reg(e), addRow(e, t)))
                .join("") || '<p class="stat">No songs found.</p>';
          } catch (t) {
            $("#addRes6").innerHTML = `<p class="stat">Search failed: ${esc(t.message)}</p>`;
          }
        }
      }, 350)));
  }),
    ($("#addRes6").onclick = (e) => {
      const s = e.target.closest("[data-addsong]");
      if (!s) return;
      const a = REG.get(s.dataset.addsong) || trackById(s.dataset.addsong);
      a &&
        (t.ids.includes(a.id)
          ? ((t.ids = t.ids.filter((t) => t !== a.id)),
            savePl(),
            s.classList.remove("on"),
            (s.innerHTML = ICON.add))
          : (remember(a), addToPlaylist(t.id, a.id, !0), s.classList.add("on"), (s.textContent = "✓")),
        "playlists" === libMode && renderPlaylists());
    }));
}
$("#libPlaylists").addEventListener(
  "click",
  async (t) => {
    const e = openPl && plById(openPl);
    if (!e || (e.smart && "smart:liked" !== e.id)) return;
    const s = t.target.closest("[data-p6]");
    if (s) {
      if ((t.stopImmediatePropagation(), "add" === s.dataset.p6 && addSongsSheet(e), "dl" === s.dataset.p6)) {
        const t = e.ids.filter((t) => !inLib(t) && isSongId(t));
        (t.forEach((t) => enqueue(Object.assign({ id: t, title: t }, songMeta[t] || {}), { playlist: e.id })),
          toast("Downloading " + t.length + " songs"));
      }
      return;
    }
    const a = t.target.closest("[data-addrec]");
    if (a) {
      t.stopImmediatePropagation();
      const s = REG.get(a.dataset.addrec);
      return void (
        s &&
        (remember(s),
        "smart:liked" === e.id
          ? liked.has(s.id) || toggleLike(s.id)
          : (addToPlaylist(e.id, s.id, !0), toast("Added to " + e.name)),
        renderPlaylists())
      );
    }
    const i = t.target.closest("#plRecs6 [data-r]");
    if (i) {
      t.stopImmediatePropagation();
      const e = REG.get(i.dataset.r);
      e && playList([asTrack(e)], 0, "RECOMMENDED");
    }
  },
  !0,
);
const addRow = (t, e) => {
  reg(t);
  const s = e.ids.includes(t.id);
  return `<div class="row">${artHTML(t)}<div class="meta"><div class="t">${esc(t.title)}</div><div class="s">${esc(t.artist || "")}</div></div><button class="ib add6 ${s ? "on" : ""}" data-addsong="${esc(t.id)}">${s ? "✓" : ICON.add}</button></div>`;
};
($("#homeOut").addEventListener("click", (t) => {
  t.target.closest('[data-home="folder"]') && (show("library"), openFolderView());
}),
  $("#saveBtn").querySelector && ($("#saveBtn").lastChild.textContent = "Download"));
const _onPlayerUI6 = onPlayerUI;
((onPlayerUI = function (t) {
  (_onPlayerUI6(t),
    !t || t.live || t.direct || $("#likeBtn").classList.toggle("on", liked.has(t.id)),
    "function" == typeof renderBelow7 &&
      ($("#full").classList.contains("open") || document.body.classList.contains("dl7")) &&
      renderBelow7());
}),
  $("#v-search").classList.contains("idle") && renderSearchIdle(),
  ($("#srchChips").style.display = "none"),
  ($("#lq").placeholder = "Search in Folder"),
  $('#libSeg [data-l="playlists"]').click(),
  show.call(null, "home" === curView ? "home" : curView),
  renderHome());
