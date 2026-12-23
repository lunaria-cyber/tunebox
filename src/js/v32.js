const NR32 = Object.assign({ items: [], at: 0, running: !1, last: null }, load("newrel32", {}));
NR32.running = !1;
const NR_DAYS32 = 14,
  NR_MAX32 = 50,
  saveNR32 = () => save("newrel32", { items: NR32.items, at: NR32.at, last: NR32.last }),
  day32 = (e) => {
    const t = new Date(e);
    return (
      t.getFullYear() +
      "-" +
      String(t.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(t.getDate()).padStart(2, "0")
    );
  },
  relAge32 = (e) => {
    const t = Date.parse(e + "T12:00:00");
    return isNaN(t) ? 99 : (Date.now() - t) / 864e5;
  };
function due32(e) {
  e = e || new Date();
  const t = new Date(e);
  t.setHours(6, 0, 0, 0);
  const s = e >= t ? t : new Date(t.getTime() - 864e5);
  return !NR32.at || NR32.at < s.getTime();
}
function nextSix32() {
  const e = new Date(),
    t = new Date(e);
  return (t.setHours(6, 0, 0, 0), t <= e && t.setDate(t.getDate() + 1), t);
}
async function fromYourArtists32(e, t) {
  const s = ("undefined" != typeof savedArtists ? savedArtists : [])
      .map((e) => ({ name: e.name, w: 3, fol: !0 }))
      .filter((e) => e.name)
      .slice(0, 40),
    a = s.concat(
      Object.values(t)
        .filter((e) => e.w > 0.5 && !s.some((t) => same29(t.name, e.name)))
        .sort((e, t) => t.w - e.w)
        .slice(0, 24),
    );
  for (const t of a) {
    try {
      const s = await dzArtist29(t.name);
      if (!s) continue;
      const a = await dz29("/artist/" + s.id + "/albums?limit=25", 0.4);
      for (const n of (a && a.data) || []) {
        const a = relAge32(n.release_date);
        a < -1.2 ||
          a > 14 ||
          e.push({
            src: "yours",
            dz: n.id,
            title: n.title,
            artist: s.name,
            rel: n.release_date,
            type: n.record_type || "",
            art: n.cover_xl || n.cover_big || n.cover_medium || "",
            score: 3 + Math.min(4, t.w),
          });
      }
    } catch (e) {
      log("new releases", t.name, e.message);
    }
    await sleep(160);
  }
}
async function fromDeezerNew32(e, t) {
  try {
    const s = await dz29("/editorial/0/releases?limit=60", 0.4);
    for (const a of (s && s.data) || []) {
      const s = relAge32(a.release_date);
      if (s < -1.2 || s > 14) continue;
      const n = (a.artist && a.artist.name) || "",
        r = t[ak29(n)];
      e.push({
        src: "all",
        dz: a.id,
        title: a.title,
        artist: n,
        rel: a.release_date,
        type: a.record_type || "",
        art: a.cover_xl || a.cover_big || a.cover_medium || "",
        score:
          1 +
          (r ? Math.min(3, Math.max(0, r.w)) : 0) +
          (a.fans ? Math.min(1, Math.log10(1 + a.fans) / 6) : 0),
      });
    }
  } catch (e) {
    log("new releases deezer", e.message);
  }
}
async function fromYouTube32(e, t) {
  try {
    const s = await withTimeout(getNewReleases(), 15e3, "new releases"),
      a = day32(Date.now());
    s.forEach((s, n) =>
      s.items.slice(0, 20).forEach((s, r) => {
        if (!s || !s.id) return;
        const i = mArtist5(s.artist || s.subtitle || ""),
          o = t[ak29(i)],
          l =
            "album" === s.kind || /^MPRE/.test(s.id)
              ? "album"
              : "song" === s.kind || "video" === s.kind
                ? "song"
                : null;
        l &&
          e.push({
            src: o ? "yours" : "all",
            yt: s.id,
            ytKind: l,
            title: s.title,
            artist: i,
            rel: a,
            undated: !0,
            art: s.thumb || s.art || "",
            item: s,
            score: 1.2 - 0.02 * r - 0.1 * n + (o ? 2 + Math.min(3, o.w) : 0),
          });
      }),
    );
  } catch (e) {
    log("new releases youtube", e.message);
  }
}
async function songsOf32(e) {
  if (e.yt && "song" === e.ytKind) return [Object.assign({ source: "youtube" }, e.item)];
  if (e.yt)
    try {
      return (await withTimeout(getAlbumPage(e.yt), 12e3, "album")).tracks
        .slice(0, e.score > 2.5 ? 3 : 2)
        .map((e) => Object.assign({ source: "youtube" }, e));
    } catch (e) {
      return [];
    }
  let t = [];
  try {
    const s = await dz29("/album/" + e.dz + "/tracks?limit=30", 3);
    t = ((s && s.data) || []).filter((e) => !junkTitle29(e.title));
  } catch (e) {
    return [];
  }
  const s = /single/i.test(e.type) ? 1 : "yours" === e.src ? 3 : 2,
    a = t
      .slice()
      .sort((e, t) => (t.rank || 0) - (e.rank || 0))
      .slice(0, s),
    n = [];
  for (const t of a) {
    const s = await searchSongs((t.title_short || t.title) + " " + e.artist, 4),
      a = norm(t.title_short || t.title).replace(/\s*\(.*$/, ""),
      r =
        s.find((t) => same29(t.artist, e.artist) && norm(t.title).includes(a)) ||
        s.find(
          (t) =>
            norm(t.title).includes(a) &&
            norm(t.artist || "").includes(ak29(e.artist).replace(/^the /, "").split(" ")[0]),
        );
    r && n.push(Object.assign({}, r, { album: e.title, art: r.art || e.art }));
  }
  return n;
}
async function refreshNewReleases32(e) {
  if (NR32.running) return !1;
  if (!online()) return (log("new releases: offline, will retry"), !1);
  ((NR32.running = !0), renderNR32());
  const t = Date.now(),
    s = new Set(NR32.items.map((e) => e.id));
  for (const [e, t] of Object.entries(CROWD29.cache))
    /^\/(editorial\/0\/releases|artist\/\d+\/albums)/.test(e) &&
      Date.now() - t.at > 36e5 &&
      delete CROWD29.cache[e];
  try {
    let a = {};
    try {
      a = profile29();
    } catch (e) {}
    const n = [];
    await Promise.all([fromYourArtists32(n, a), fromDeezerNew32(n, a), fromYouTube32(n, a)]);
    const r = new Map();
    for (const e of n) {
      const t = ak29(e.artist) + "|" + norm(e.title).replace(/\s*\(.*$/, ""),
        s = r.get(t);
      (!s || (s.undated && !e.undated) || e.score > s.score + 0.5) &&
        r.set(t, Object.assign({}, e, { score: Math.max(e.score, s ? s.score : 0) }));
    }
    const i = [...r.values()]
        .filter((e) => !(djTaste.block || {})[ak29(e.artist)])
        .sort((e, t) => t.score - e.score || relAge32(e.rel) - relAge32(t.rel))
        .slice(0, 34),
      o = [];
    for (let e = 0; e < i.length && o.length < 50; e += 3)
      (
        await Promise.all(
          i.slice(e, e + 3).map((e) =>
            songsOf32(e)
              .then((t) => t.map((t) => ({ t, c: e })))
              .catch(() => []),
          ),
        )
      ).forEach((e) => e.forEach((e) => o.push(e)));
    const l = NR32.items.filter(
        (e) => relAge32(e.rel) <= 14 && (!e.undated || (Date.now() - e.added) / 864e5 <= 10),
      ),
      c = new Set(l.map((e) => e.id)),
      songKey = (e, t) => ak29(t) + "|" + norm(ctitle5(e || "")).replace(/\s*\(.*$/, ""),
      d = new Set(l.map((e) => songKey(e.title, e.artist)));
    let u = 0;
    for (const { t: e, c: t } of o) {
      const a = songKey(e.title, e.artist || t.artist);
      e &&
        isSongId(e.id) &&
        !c.has(e.id) &&
        !d.has(a) &&
        (c.add(e.id),
        d.add(a),
        (u += s.has(e.id) ? 0 : 1),
        l.push({
          id: e.id,
          rel: t.rel,
          undated: !!t.undated,
          added: Date.now(),
          yours: "yours" === t.src,
          score: t.score,
          title: e.title,
          artist: e.artist || t.artist,
        }),
        remember(Object.assign({}, e, { album: e.album || t.title })));
    }
    (l.sort(order32),
      (NR32.items = l.slice(0, 50)),
      (NR32.at = Date.now()),
      (NR32.last = { at: NR32.at, added: u, total: NR32.items.length, ms: Date.now() - t, why: e || "" }),
      saveNR32());
    try {
      flushMeta();
    } catch (e) {}
    if ((log("new releases updated", JSON.stringify(NR32.last)), u && !document.hidden))
      toast("🆕 New Releases updated · " + plural(u, "new song"), 3500);
    else if (u && hasNative && Native.notify && !1 !== prefs.nrNotify)
      try {
        Native.notify(
          4207,
          "New Releases",
          plural(u, "new song") +
            " from " +
            list30(
              [
                ...new Set(
                  NR32.items
                    .slice(0, 12)
                    .filter((e) => e.added >= t)
                    .map((e) => mArtist5(e.artist)),
                ),
              ].slice(0, 3),
            ),
        );
      } catch (e) {}
    return !0;
  } catch (e) {
    return (log("new releases failed", e.message), !1);
  } finally {
    ((NR32.running = !1), renderNR32());
  }
}
window.refreshNewReleases32 = refreshNewReleases32;
const isFol32 = (e) =>
  "undefined" != typeof savedArtists && !!e && savedArtists.some((t) => same29(t.name, e));
function order32(e, t) {
  const s = isFol32(e.artist) ? 1 : 0,
    a = isFol32(t.artist) ? 1 : 0;
  return s !== a
    ? a - s
    : Math.floor(relAge32(e.rel)) +
        (e.undated ? 1 : 0) -
        (Math.floor(relAge32(t.rel)) + (t.undated ? 1 : 0)) ||
        t.yours - e.yours ||
        t.score - e.score;
}
((window.order32 = order32),
  (SMART["smart:new"] = {
    name: "New Releases",
    ids: () =>
      NR32.items
        .slice()
        .sort(order32)
        .map((e) => e.id)
        .filter((e) => trackById(e)),
  }),
  (SMART_INFO["smart:new"] = [
    "sparkle",
    "New songs from your artists and across music · updates every day at 6 AM",
  ]));
const _metaKeep32 = metaKeep;
function nrStatus32() {
  if (NR32.running) return "Updating now…";
  const e = NR32.at ? new Date(NR32.at) : null;
  return (
    (e
      ? "Updated " +
        (day32(NR32.at) === day32(Date.now()) ? "today" : e.toLocaleDateString([], { weekday: "short" })) +
        " at " +
        e.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
      : "Not updated yet") +
    " · next update " +
    (day32(nextSix32().getTime()) === day32(Date.now()) ? "today" : "tomorrow") +
    " at 6 AM"
  );
}
function renderNR32() {
  if ("undefined" != typeof openPl && "smart:new" === openPl && $("#libPlaylists"))
    try {
      renderPlaylists();
    } catch (e) {}
}
metaKeep = function () {
  const e = _metaKeep32.apply(this, arguments);
  return (NR32.items.forEach((t) => e.add(t.id)), e);
};
const _renderPlPage32 = renderPlaylistPage;
((renderPlaylistPage = function (e) {
  const t = _renderPlPage32.apply(this, arguments);
  if ("smart:new" === openPl) {
    const t = e.querySelector(".desc7");
    t &&
      !e.querySelector(".nr32") &&
      t.insertAdjacentHTML(
        "afterend",
        `<div class="nr32"><span>${esc(nrStatus32())}</span><button class="btn ghost small" data-nr32="now" ${NR32.running ? "disabled" : ""}>${NR32.running ? "Updating…" : "Update now"}</button></div>`,
      );
    const s = Date.now() - 72e6;
    (e.querySelectorAll("[data-id],[data-play]").forEach((e) => {
      const t = e.dataset.id || e.dataset.play,
        a = NR32.items.find((e) => e.id === t);
      if (!a || e.querySelector(".new32")) return;
      const n = e.querySelector(".s");
      n &&
        n.insertAdjacentHTML(
          "afterbegin",
          (a.added >= s ? '<span class="new32">NEW</span>' : "") +
            (isFol32(a.artist) ? '<span class="fol32">FOLLOWING</span>' : "") +
            (a.rel && !a.undated
              ? `<span class="rel32">${esc(new Date(a.rel + "T12:00:00").toLocaleDateString([], { month: "short", day: "numeric" }))} · </span>`
              : ""),
        );
    }),
      NR32.items.length ||
        NR32.running ||
        e.querySelector(".nr32e") ||
        e
          .querySelector(".nr32")
          .insertAdjacentHTML(
            "afterend",
            '<p class="nr32e stat">Your first New Releases playlist is being made — this takes about a minute.</p>',
          ));
  }
  return t;
}),
  document.addEventListener(
    "click",
    (e) => {
      e.target.closest("[data-nr32='now']") && (e.stopPropagation(), refreshNewReleases32("by hand"));
    },
    !0,
  ));
let nrRetry32 = 0;
function tick32() {
  !1 === prefs.newRel32 ||
    NR32.running ||
    (due32() &&
      Date.now() >= nrRetry32 &&
      ((nrRetry32 = Date.now() + 9e5), refreshNewReleases32(NR32.at ? "6 AM" : "first time")));
}
if (
  (setTimeout(tick32, 9e3),
  setInterval(tick32, 6e4),
  document.addEventListener("visibilitychange", () => {
    document.hidden || setTimeout(tick32, 1500);
  }),
  "undefined" != typeof LOCAL30)
) {
  const e = understand30;
  understand30 = async function (t) {
    const s = clean30(t).replace(/ \?/g, "").replace(/'/g, "");
    return /\b(new releases?|new music today|whats new( today| this week)?|anything new|new songs? (out|today|this week)|lo nuevo|nuevos lanzamientos)\b/.test(
      s,
    ) && !/^(add|queue)\b/.test(s)
      ? { k: "nr32" }
      : e(t);
  };
  const t = answer30;
  ((answer30 = async function (e) {
    if ("nr32" !== e.k) return t.apply(this, arguments);
    const s = SMART["smart:new"].ids().map(trackById).filter(Boolean);
    if (!s.length)
      return (
        refreshNewReleases32("asked the DJ"),
        reply30("I'm putting your New Releases together right now — give me a minute.")
      );
    const a = NR32.items.filter((e) => e.yours).map((e) => mArtist5(e.artist)),
      n = [...new Set(a.length ? a : s.map((e) => mArtist5(e.artist)))].slice(0, 3);
    return reply30(s.length + " new songs this week" + (n.length ? ", including " + list30(n) : "") + ".", {
      label: "Play New Releases",
      run: () => {
        (playList(s, 0, "New Releases"), reply30("Here's what's new."));
      },
    });
  }),
    LOCAL30.push("nr32"));
}
const _ITEMS32 = ITEMS;
((ITEMS = function () {
  const e = _ITEMS32(),
    t = e.findIndex((e) => "endless" === e.id);
  return (
    e.splice(
      t >= 0 ? t + 1 : e.length,
      0,
      {
        cat: "play",
        id: "newRel32",
        type: "toggle",
        title: "New Releases playlist",
        desc: () => (!1 === prefs.newRel32 ? "Off" : nrStatus32()),
        kw: "new releases daily playlist 6am new music",
      },
      {
        cat: "play",
        id: "nrNotify",
        type: "toggle",
        title: "Tell me when New Releases updates",
        desc: "A notification when new songs are added",
      },
    ),
    e
  );
}),
  null == prefs.newRel32 && (prefs.newRel32 = !0),
  null == prefs.nrNotify && (prefs.nrNotify = !0));
