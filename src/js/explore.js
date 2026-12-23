const pv = { el: new Audio(), id: null, resume: !1, timer: null, art: null };
function stopPreview(e) {
  clearTimeout(pv.timer);
  try {
    (pv.el.pause(), pv.el.removeAttribute("src"), pv.el.load());
  } catch (e) {}
  (pv.art && pv.art.classList.remove("pv", "pvload"), (pv.art = null));
  const t = pv.id;
  ((pv.id = null), pv.resume && ((pv.resume = !1), audio.play()), t && !e && toast("Preview stopped"));
}
async function preview(e, t) {
  if (!e || !e.id || /^local_/.test(e.id)) return;
  if (pv.id === e.id) return stopPreview();
  (stopPreview(!0),
    (pv.id = e.id),
    (pv.art = t && t.querySelector(".art")),
    pv.art && pv.art.classList.add("pv", "pvload"),
    (pv.resume = !audio.paused && !!P.cur),
    pv.resume && audio.pause(),
    toast("Preview · " + e.title));
  let s = null;
  const i = inLib(e.id);
  if (i) s = "file://" + i.file;
  else {
    const t = [];
    try {
      const i = await fastStream(e.id, t);
      i && (s = "function" == typeof relayUrl78 && !1 !== prefs.relay78 ? relayUrl78(i.url, i.ua) : i.url);
    } catch (e) {}
  }
  if (pv.id === e.id) {
    if (!s) return (toast("Preview unavailable for this song"), stopPreview(!0));
    ((pv.el.src = s),
      (pv.el.onloadedmetadata = () => {
        if (pv.id !== e.id) return;
        const t = pv.el.duration;
        isFinite(t) && t > 60 && (pv.el.currentTime = 0.3 * t);
      }),
      (pv.el.onplaying = () => {
        pv.art && pv.art.classList.remove("pvload");
      }),
      (pv.el.onerror = () => {
        pv.id === e.id && (toast("Preview blocked — try Download"), stopPreview(!0));
      }),
      (pv.el.onended = () => stopPreview(!0)),
      pv.el.play().catch(() => {}),
      (pv.timer = setTimeout(() => stopPreview(!0), 3e4)));
  }
}
function openItem(e) {
  "artist" === e.kind
    ? openArtist(e.id, e.title)
    : "album" === e.kind
      ? openAlbum(e.id)
      : "playlist" === e.kind
        ? openMusicPlaylist(e.id, e.title)
        : "mood" === e.kind
          ? openMood(e)
          : "mix" === e.kind
            ? startRadio(e.seed)
            : "song" === e.kind && (inLib(e.id) ? playIds([e.id], 0) : resultMenu(e));
}
function onItemsClick(e, t) {
  const s = e.target.closest("[data-dl]"),
    i = e.target.closest("[data-play]"),
    a = e.target.closest("[data-retry]");
  if (a) return retryJob(a.dataset.retry);
  if (i) return playIds([i.dataset.play], 0);
  const r = e.target.closest("[data-tile]");
  if (r) {
    const e = REG.get(r.dataset.tile);
    return void (e && openItem(e));
  }
  const d = e.target.closest("[data-expand]");
  if (d && t) {
    const e = t().find((e) => e.title === d.dataset.expand);
    return void (
      e && (d.closest(".shelf").outerHTML = shelfHTML(e, { all: !0, numbered: !1 !== e.numbered }))
    );
  }
  const n = e.target.closest("[data-dlall]");
  if (n && t) {
    const e = t().find((e) => e.title === n.dataset.dlall);
    if (e) {
      const t = e.items.filter((e) => "song" === e.kind);
      (t.forEach((e) => enqueue(e, {})), toast("Queued " + t.length + " tracks"));
    }
    return;
  }
  const l = e.target.closest("[data-r]"),
    o = l && REG.get(l.dataset.r);
  return o
    ? s
      ? enqueue(o, {})
      : o.kind && "song" !== o.kind
        ? openItem(o)
        : e.target.closest(".art")
          ? preview(o, l)
          : inLib(o.id)
            ? playIds([o.id], 0)
            : void resultMenu(o)
    : void 0;
}
((pv.el.preload = "auto"),
  audio.addEventListener("play", () => {
    pv.id && ((pv.resume = !1), stopPreview(!0));
  }));
const KIND_TAG = { album: "ALBUM", artist: "ARTIST", playlist: "PLAYLIST" };
function resultRow(e, t) {
  return (
    reg(e),
    e.kind && "song" !== e.kind
      ? `<div class="row anim ${"artist" === e.kind ? "artistrow" : ""}" style="--i:${Math.min(t, 14)}" data-id="${esc(e.id)}" data-r="${esc(e.id)}">${artHTML({ title: e.title, thumb: e.thumb })}\n      <div class="meta"><div class="t">${esc(e.title)}</div><div class="s"><span class="tag">${KIND_TAG[e.kind] || ""}</span><span>${esc((e.subtitle || "").replace(/^(Album|Single|EP|Artist|Playlist) • /i, (e) => e))}</span></div></div>\n      <span class="ib chev"><svg viewBox="0 0 24 24"><path d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg></span></div>`
      : `<div class="row anim" style="--i:${Math.min(t, 14)}" data-id="${esc(e.id)}" data-r="${esc(e.id)}">${artHTML(e)}\n    <div class="meta"><div class="t">${esc(e.title)}</div><div class="s"><span class="eq"><i></i><i></i><i></i></span>${esc(e.artist)}${e.duration ? " · " + esc(e.duration) : ""}${e.extra && e.extra !== e.artist ? " · " + esc(e.extra) : ""}</div></div>\n    <span data-k="${esc(e.id)}">${dlButton(e.id, e.id)}</span></div>`
  );
}
(!(function upgradeSearchTabs() {
  ("music" === prefs.srcMode && (prefs.srcMode = "songs"),
    "yt" === prefs.srcMode && (prefs.srcMode = "videos"),
    $$("#srcSeg button").forEach((e) => e.classList.toggle("on", e.dataset.src === prefs.srcMode)),
    setTimeout(() => dispatchEvent(new Event("resize")), 50));
})(),
  ($("#results").onclick = (e) => {
    const t = e.target.closest("[data-dl]"),
      s = e.target.closest("[data-play]"),
      i = e.target.closest("[data-retry]");
    if (i) return retryJob(i.dataset.retry);
    if (s) return playIds([s.dataset.play], 0, "LIBRARY");
    const a = e.target.closest("[data-r]"),
      r = a && results.find((e) => e.id === a.dataset.r);
    if (r) {
      if (r.kind && "song" !== r.kind) return openItem(r);
      if (!t)
        return e.target.closest(".art")
          ? preview(r, a)
          : inLib(r.id)
            ? playIds([r.id], 0)
            : void resultMenu(r);
      enqueue(r, {});
    }
  }));
const artistIds = load("artistIds", {});
async function artistIdFor(e) {
  if (void 0 !== artistIds[e]) return artistIds[e];
  const t = await findArtistId(e).catch(() => null);
  return (t && ((artistIds[e] = t), save("artistIds", artistIds)), t);
}
const artistPageCache = new Map();
async function artistPageCached(e) {
  return (
    artistPageCache.has(e) ||
      artistPageCache.set(
        e,
        getArtistPage(e).catch((t) => {
          throw (artistPageCache.delete(e), t);
        }),
      ),
    artistPageCache.get(e)
  );
}
const ytOnly = (e) => e && !/^local_/.test(e.id),
  mainArtist = (e) =>
    (e.artist || "")
      .split(/,| & | feat\.? | ft\.? /i)[0]
      .replace(/ - Topic$/i, "")
      .replace(/VEVO$/i, "")
      .trim();
function topArtists(e) {
  const t = {};
  for (const e of library) {
    if (!ytOnly(e)) continue;
    const s = mainArtist(e);
    s &&
      !/^unknown/i.test(s) &&
      (t[s] =
        (t[s] || 0) +
        1 +
        2 * (e.plays || 0) +
        (liked.has(e.id) ? 6 : 0) +
        (e.lastPlayed && Date.now() - e.lastPlayed < 6048e5 ? 4 : 0));
  }
  const s = stats.S.years[new Date().getFullYear()];
  if (s) for (const [e, i] of Object.entries(s.artists)) t[e] = (t[e] || 0) + i / 120;
  return Object.entries(t)
    .sort((e, t) => t[1] - e[1])
    .slice(0, e)
    .map((e) => e[0]);
}
const bestTrackOf = (e) =>
    library
      .filter((t) => ytOnly(t) && mainArtist(t) === e)
      .sort(
        (e, t) => (t.plays || 0) - (e.plays || 0) + (liked.has(t.id) ? 3 : 0) - (liked.has(e.id) ? 3 : 0),
      )[0],
  pick = (e) => e[Math.floor(Math.random() * e.length)];
let fyShelves = [],
  fyAt = 0,
  fyBusy = !1;
function mixTile(e, t, s, i, a) {
  const r = reg({ kind: "mix", id: "mix:" + e, title: e, subtitle: t, seed: s, thumb: s.thumb || s.art });
  return `<div class="tile mixtile ${a || ""}" style="--i:${i};--h:${hue(e)}" data-tile="${esc(r.id)}"><div class="mixart">${artHTML({ title: s.title, thumb: r.thumb })}<span class="mixlbl">MIX</span><span class="mixname">${esc(e.replace(/ Mix$/, ""))}</span></div>\n    <div class="t">${esc(e)}</div><div class="s">${esc(t)}</div></div>`;
}
function libTile(e, t) {
  const s = reg(Object.assign({ kind: "song" }, e));
  return `<div class="tile" style="--i:${t}" data-tile="${esc(s.id)}">${artHTML(e)}<div class="t">${esc(e.title)}</div><div class="s">${esc(e.artist || "")}</div></div>`;
}
async function renderForYou(e) {
  const t = $("#discOut");
  if (!e && fyShelves.length && Date.now() - fyAt < 72e5 && "1" === t.dataset.fy) return;
  if (fyBusy) return;
  ((fyBusy = !0), (fyShelves = []), (fyAt = Date.now()), (t.dataset.fy = "1"));
  const s = library
      .filter((e) => e.lastPlayed)
      .sort((e, t) => t.lastPlayed - e.lastPlayed)
      .slice(0, 12),
    i = topArtists(6),
    a = [...liked].map(inLib).filter(ytOnly),
    r = library
      .filter((e) => (e.plays || 0) >= 3 && e.lastPlayed && Date.now() - e.lastPlayed > 18144e5)
      .sort((e, t) => t.plays - e.plays)
      .slice(0, 12),
    d = new Date().getHours();
  let n = `<div class="fyhead"><div><div class="fygreet">${d < 5 ? "Late night" : d < 12 ? "Good morning" : d < 18 ? "Good afternoon" : "Good evening"}</div><div class="stat">BUILT FROM ${library.length} SONGS · ${i.length} TOP ARTISTS</div></div><button class="btn ghost small" id="fyRefresh">${ICON.retry.replace('class="i" ', "")}Refresh</button></div>`;
  s.length &&
    (n += `<div class="shelf"><div class="label">Jump back in</div><div class="hscroll">${s.map(libTile).join("")}</div></div>`);
  const l = [];
  (i.slice(0, 4).forEach((e) => {
    const t = bestTrackOf(e);
    t && l.push([e + " Mix", "Radio based on " + e, t]);
  }),
    a.length && l.push(["Liked Mix", "From your ♥ songs", pick(a)]));
  const o = s.filter(ytOnly);
  (o.length && l.push(["Discovery Mix", "New music like your recent plays", pick(o)]),
    l.length &&
      (n += `<div class="shelf"><div class="label">Your mixes <span class="r">endless radio</span></div><div class="hscroll">${l.map((e, t) => mixTile(e[0], e[1], e[2], t)).join("")}</div></div>`));
  const c = [],
    u = a[0] || s.find(ytOnly) || library.find(ytOnly);
  (u && c.push({ id: "fy-picked", build: () => pickedForYou(u) }),
    i.slice(0, 3).forEach((e, t) => c.push({ id: "fy-art" + t, build: () => artistShelves(e) })),
    r.length &&
      (n += `<div class="shelf"><div class="label">Forgotten favorites</div><div class="hscroll">${r.map(libTile).join("")}</div></div>`),
    c.push({ id: "fy-trend", build: trendingShelves }),
    library.length ||
      (n +=
        "<div class=\"hud card\"><p><b>Your feed grows with you.</b> Download or like a few songs and Tunebox builds personal mixes, picks and similar artists here. Meanwhile, here's what's popular.</p></div>"),
    (n += c
      .map(
        (e) =>
          `<div id="${e.id}" class="fyslot"><div class="skel"><div class="label">Loading…</div><div class="hscroll"><i></i><i></i><i></i></div></div></div>`,
      )
      .join("")),
    (t.innerHTML = n),
    ($("#fyRefresh").onclick = () => {
      ((fyBusy = !1), renderForYou(!0));
    }));
  let v = 0;
  const worker = async () => {
    for (; v < c.length;) {
      const e = c[v++];
      let t = [];
      try {
        t = await withTimeout(e.build(), 45e3, "feed");
      } catch (t) {
        log("for you", e.id, t.message);
      }
      const s = document.getElementById(e.id);
      s &&
        (t.length
          ? (fyShelves.push(...t),
            (s.innerHTML = t.map((e) => shelfHTML(e, { numbered: !1, dlAll: e.dlAll })).join("")),
            markPlaying())
          : s.remove());
    }
  };
  (await Promise.all([worker(), worker()]), (fyBusy = !1));
}
async function pickedForYou(e) {
  const t = (await getRadio(e.id)).items
    .filter((t) => t.id !== e.id && !inLib(t.id))
    .slice(0, 12)
    .map((e) => Object.assign({ kind: "song" }, e));
  return t.length ? [{ title: "Picked for you", items: t, dlAll: !0, numbered: !1 }] : [];
}
async function artistShelves(e) {
  const t = await artistIdFor(e);
  if (!t) return [];
  const s = await artistPageCached(t),
    i = [],
    a = [];
  for (const e of s.shelves)
    for (const t of e.items)
      "song" !== t.kind ||
        inLib(t.id) ||
        a.some((e) => e.id === t.id) ||
        a.push(Object.assign({}, t, { artist: t.artist || s.header.title }));
  a.length &&
    i.push({ title: "More from " + (s.header.title || e), items: a.slice(0, 6), dlAll: !1, numbered: !1 });
  const r = [];
  for (const e of s.shelves)
    for (const s of e.items) "artist" !== s.kind || s.id === t || r.some((e) => e.id === s.id) || r.push(s);
  r.length && i.push({ title: "Because you like " + (s.header.title || e), items: r.slice(0, 12) });
  const d = [];
  for (const e of s.shelves)
    for (const t of e.items) "album" !== t.kind || d.some((e) => e.id === t.id) || d.push(t);
  return (
    d.length &&
      Math.random() < 0.6 &&
      i.push({ title: "Albums by " + (s.header.title || e), items: d.slice(0, 10) }),
    i
  );
}
async function trendingShelves() {
  const e = (await getMusicHome().catch(() => [])).filter((e) => e.items.length >= 3).slice(0, 3);
  return e.length ? e : (await getCharts(prefs.chartCc || "ZZ").catch(() => [])).slice(0, 2);
}
let moodGroups = null;
async function renderMoods(e) {
  const t = $("#discOut");
  if (((t.dataset.fy = "0"), !moodGroups || e)) {
    t.innerHTML = loadingHTML;
    try {
      if (((moodGroups = await getMoods()), !moodGroups.length)) throw new Error("No categories returned");
    } catch (e) {
      return (
        (moodGroups = null),
        void (t.innerHTML = `<div class="empty"><div class="orb"></div><div class="big">Signal lost</div>${esc(e.message)}<br><br><button class="btn ghost small" onclick="renderMoods(true)">Retry</button></div>`)
      );
    }
  }
  "moods" === discMode &&
    (t.innerHTML = moodGroups
      .map(
        (e) =>
          `<div class="label">${esc(e.title)}</div><div class="moodgrid">${e.items
            .map((e, t) => {
              const s = reg({
                kind: "mood",
                id: "mood:" + e.browseId + ":" + (e.params || "") + ":" + e.title,
                title: e.title,
                browseId: e.browseId,
                params: e.params,
                color: e.color,
              });
              return `<button class="mood" style="--mc:${e.color || "var(--cyan)"};--i:${Math.min(t, 20)}" data-tile="${esc(s.id)}"><span>${esc(e.title)}</span></button>`;
            })
            .join("")}</div>`,
      )
      .join(""));
}
function openMood(e) {
  pagePush(async () => {
    pageOpen(e.title, loadingHTML);
    try {
      const t = await getMoodCategory(e.browseId, e.params);
      if (!t.shelves.length) throw new Error("Nothing in this category right now");
      ((pageCtx = null),
        pageOpen(
          e.title,
          `<div class="moodhero" style="--mc:${e.color || "var(--cyan)"}"><h2>${esc(e.title)}</h2><div class="stat">${t.shelves.reduce((e, t) => e + t.items.length, 0)} PLAYLISTS & TRACKS</div></div>` +
            t.shelves.map((e) => shelfHTML(e, { dlAll: !1 })).join(""),
          t.shelves,
        ));
    } catch (t) {
      (log("mood", t.message),
        pageOpen(e.title, `<div class="empty"><div class="big">Couldn't load</div>${esc(t.message)}</div>`));
    }
  });
}
window.renderMoods = renderMoods;
let newShelves = null;
async function renderNew(e) {
  const t = $("#discOut");
  if (((t.dataset.fy = "0"), !newShelves || e)) {
    t.innerHTML = loadingHTML;
    try {
      if (((newShelves = await getNewReleases()), !newShelves.length))
        throw new Error("Nothing new returned");
    } catch (e) {
      return (
        (newShelves = null),
        void (t.innerHTML = `<div class="empty"><div class="orb"></div><div class="big">Signal lost</div>${esc(e.message)}<br><br><button class="btn ghost small" onclick="renderNew(true)">Retry</button></div>`)
      );
    }
  }
  "new" === discMode &&
    ((t.innerHTML =
      `<div class="fyhead"><div><div class="fygreet">Fresh drops</div><div class="stat">LIVE FROM YOUTUBE MUSIC</div></div><button class="btn ghost small" onclick="renderNew(true)">${ICON.retry.replace('class="i" ', "")}Refresh</button></div>` +
      newShelves.map((e) => shelfHTML(e, { dlAll: !1 })).join("")),
    markPlaying());
}
async function renderDiscover(e) {
  if (
    (($("#ccSel").style.display = "charts" === discMode ? "" : "none"),
    stopPreview(!0),
    "foryou" === discMode)
  )
    return renderForYou(e);
  if ("moods" === discMode) return renderMoods(e);
  if ("new" === discMode) return renderNew(e);
  if ("radio" === discMode) return (($("#discOut").dataset.fy = "0"), renderRadioTab());
  const t = $("#discOut");
  t.dataset.fy = "0";
  const s = "charts:" + (prefs.chartCc || "ZZ");
  if (!e && discLoaded.charts && discLoaded.charts.key === s)
    return (
      (discShelves = discLoaded.charts.shelves),
      (t.innerHTML = discShelves.map((e) => shelfHTML(e, { numbered: !0 })).join("")),
      void markPlaying()
    );
  t.innerHTML = loadingHTML;
  try {
    const e = await getCharts(prefs.chartCc || "ZZ");
    if (!e.length) throw new Error("YouTube Music returned no charts for this region");
    ((discLoaded.charts = { key: s, shelves: e }),
      (discShelves = e),
      "discover" === curView &&
        "charts" === discMode &&
        ((t.innerHTML = e.map((e) => shelfHTML(e, { numbered: !0 })).join("")), markPlaying()));
  } catch (e) {
    (log("charts", e.message),
      (t.innerHTML = `<div class="empty"><div class="orb"></div><div class="big">Signal lost</div>${esc(e.message)}<br><br><button class="btn ghost small" onclick="renderDiscover(true)">Retry</button></div>`));
  }
}
((window.renderNew = renderNew),
  (discMode = "foryou"),
  ($("#ccSel").style.display = "none"),
  $$("#discSeg button").forEach((e) => e.classList.toggle("on", e.dataset.d === discMode)),
  (window.renderDiscover = renderDiscover));
const discClick = $("#discOut");
(discClick.replaceWith(discClick.cloneNode(!0)),
  $("#discOut").addEventListener("click", (e) => {
    const t = e.target.closest("[data-radio]");
    if (t) {
      const e = inLib(t.dataset.radio);
      return void (e && startRadio(e));
    }
    onItemsClick(e, () =>
      "foryou" === discMode ? fyShelves : "new" === discMode ? newShelves || [] : discShelves,
    );
  }),
  $$("nav button").forEach((e) =>
    e.addEventListener("click", () => {
      "discover" !== e.dataset.v || $("#discOut").innerHTML.trim() || renderDiscover();
    }),
  ),
  document.addEventListener("visibilitychange", () => {
    document.hidden && stopPreview(!0);
  }));
