const FIX54 = { busy: !1, tried: load("fix54", {}), q: [] },
  needsFix54 = (e) =>
    e && e.external && !FIX54.tried[e.id] && (!e.artist || "Local file" === e.artist || !e.album || !e.thumb);
async function lookup54(e) {
  const t = ctitle5(e.title || "", e.artist),
    s = e.artist && "Local file" !== e.artist ? mArtist5(e.artist) : "";
  if (!t || t.length < 2) return null;
  const i = await withTimeout(
      getJSON(
        "https://itunes.apple.com/search?entity=song&limit=10&term=" +
          encodeURIComponent((t + " " + s).trim()),
      ),
      9e3,
      "itunes",
    ),
    n = (i && i.results) || [],
    a = norm(t),
    o = +e.durSec || 0,
    r = n.find((e) => {
      const t = norm((e.trackName || "").replace(/\s*[\(\[].*?[\)\]]\s*/g, " "));
      return !(
        (t !== a && !t.startsWith(a + " ") && !a.startsWith(t + " ")) ||
        (s && !same29(e.artistName || "", s)) ||
        (o && e.trackTimeMillis && Math.abs(e.trackTimeMillis / 1e3 - o) > 12)
      );
    });
  return r
    ? {
        artist: r.artistName,
        album: r.collectionName || "",
        thumb: (r.artworkUrl100 || "").replace(/100x100bb/, "600x600bb"),
        year: (r.releaseDate || "").slice(0, 4),
        genre: r.primaryGenreName || "",
        title: s ? null : r.trackName,
      }
    : null;
}
async function fixOne54(e, t) {
  ((FIX54.tried[e.id] = Date.now()), save("fix54", FIX54.tried));
  let s = null;
  try {
    s = await lookup54(e);
  } catch (e) {
    log("fix info", e.message);
  }
  if (!s) return (t || toast("Couldn't find this song's info"), !1);
  if (
    ((e.artist && "Local file" !== e.artist) || (e.artist = s.artist),
    !e.album && s.album && (e.album = s.album),
    !e.thumb && s.thumb && (e.thumb = s.thumb),
    s.title && /^track ?\d+$|^audio ?\d+|^\d+$/i.test(e.title || "") && (e.title = s.title),
    s.year && !e.year && (e.year = s.year),
    s.genre && !e.genre && (e.genre = s.genre),
    (e.fixed54 = 1),
    !t)
  ) {
    saveLib();
    try {
      renderLibrary();
    } catch (e) {}
    toast("Updated: " + e.title + " · " + e.artist, 2200);
  }
  return !0;
}
async function fixAll54(e) {
  if (FIX54.busy || !1 === navigator.onLine) return 0;
  FIX54.busy = !0;
  let t = 0,
    s = 0;
  try {
    const i = library
      .filter((t) =>
        e ? t.external && (!t.artist || "Local file" === t.artist || !t.album || !t.thumb) : needsFix54(t),
      )
      .slice(0, e ? 400 : 12);
    e && i.forEach((e) => delete FIX54.tried[e.id]);
    for (const n of i)
      (s++,
        (await fixOne54(n, !0)) && t++,
        await sleep(e ? 1200 : 3e3),
        e && s % 10 == 0 && toast("Fixing song info… " + s + "/" + i.length, 1500));
  } finally {
    FIX54.busy = !1;
  }
  if (t) {
    saveLib();
    try {
      renderLibrary();
    } catch (e) {}
  }
  return (
    e && toast(t ? "Filled in info for " + t + " song" + (1 === t ? "" : "s") : "Nothing found to fix", 2600),
    t
  );
}
((window.fixOne54 = fixOne54),
  (window.fixAll54 = fixAll54),
  null == prefs.autoFix54 && (prefs.autoFix54 = !0),
  setTimeout(() => {
    prefs.autoFix54 && hasNative && fixAll54(!1);
  }, 45e3),
  setInterval(() => {
    prefs.autoFix54 && hasNative && fixAll54(!1);
  }, 12e5));
const _songSheet54 = songSheet;
((songSheet = function (e) {
  const t = _songSheet54.apply(this, arguments),
    s = e && e.id ? inLib(e.id) : null;
  if (s && s.external && !$('#sheetBody [data-o="fix54"]')) {
    const e = [...$$("#sheetBody .opt")].pop();
    (e &&
      e.insertAdjacentHTML(
        "beforebegin",
        opt("fix54", ICON.search, "Fix song info", "Find the artist, album and cover online"),
      ),
      (FIXT54.t = s));
  }
  return t;
}),
  (window.songSheet = songSheet));
const FIXT54 = { t: null };
$("#sheet").addEventListener(
  "click",
  (e) => {
    e.target.closest('[data-o="fix54"]') &&
      (e.stopPropagation(), closeSheet(), FIXT54.t && fixOne54(FIXT54.t, !1));
  },
  !0,
);
const dupKey54 = (e) =>
  norm(ctitle5(splitArtistTitle(e).title || e.title || "", e.artist)) +
  "|" +
  (e.artist && "Local file" !== e.artist ? norm(mArtist5(e.artist)).replace(/ topic$/, "") : "?");
function dupGroups54() {
  const e = {};
  for (const t of library) (e[dupKey54(t)] = e[dupKey54(t)] || []).push(t);
  for (const t of Object.keys(e)) {
    if (!t.endsWith("|?")) continue;
    const s = t.slice(0, -2);
    for (const i of e[t].slice()) {
      const n = Object.keys(e).find(
        (n) =>
          n !== t &&
          n.startsWith(s + "|") &&
          e[n].some((e) => !i.durSec || !e.durSec || Math.abs(e.durSec - i.durSec) <= 3),
      );
      n && (e[n].push(i), (e[t] = e[t].filter((e) => e !== i)));
    }
  }
  return Object.values(e).filter((e) => e.length > 1);
}
const best54 = (e) =>
  e
    .slice()
    .sort(
      (e, t) =>
        (e.external ? 1 : 0) - (t.external ? 1 : 0) ||
        (t.size || 0) - (e.size || 0) ||
        (t.plays || 0) - (e.plays || 0),
    )[0];
function mergeGroup54(e) {
  const t = best54(e),
    s = e.filter((e) => e !== t),
    i = new Set(s.map((e) => e.id)),
    n = H7.songs[t.id] || (H7.songs[t.id] = { n: 0, s: 0, sec: 0, f: Date.now(), l: 0 });
  for (const e of s) {
    const s = H7.songs[e.id];
    (s &&
      ((n.n += s.n || 0),
      (n.s += s.s || 0),
      (n.sec += s.sec || 0),
      (n.f = Math.min(n.f || Infinity, s.f || Infinity)),
      (n.l = Math.max(n.l || 0, s.l || 0)),
      delete H7.songs[e.id]),
      (t.plays = (t.plays || 0) + (e.plays || 0)));
  }
  (H7.log.forEach((e) => {
    i.has(e[0]) && (e[0] = t.id);
  }),
    s.some((e) => liked.has(e.id)) && liked.add(t.id),
    s.forEach((e) => liked.delete(e.id)),
    playlists.forEach((e) => {
      if (!e.ids.some((e) => i.has(e))) return;
      const s = [];
      (e.ids.forEach((e) => {
        const n = i.has(e) ? t.id : e;
        s.includes(n) || s.push(n);
      }),
        (e.ids = s));
    }));
  for (const e of s)
    for (const s of ["artist", "album", "thumb", "year", "genre", "loud"])
      (t[s] && "Local file" !== t[s]) || !e[s] || "Local file" === e[s] || (t[s] = e[s]);
  (saveLiked(), savePl());
  try {
    saveH7(!0);
  } catch (e) {
    save("hist7", H7);
  }
  const a = toast;
  toast = () => {};
  try {
    s.forEach((e) => deleteSong(e.id));
  } finally {
    toast = a;
  }
  return (
    s.some((e) => e.external) &&
      "undefined" != typeof MF46 &&
      (s.filter((e) => e.external && e.file).forEach((e) => MF46.ignore.add(e.file)),
      save("mfIgnore46", [...MF46.ignore])),
    { keep: t, dropped: s.length }
  );
}
((window.mergeGroup54 = mergeGroup54),
  (window.dupGroups54 = dupGroups54),
  (dupSheet = function () {
    const e = dupGroups54();
    if (!e.length) return void toast("No duplicates found");
    const row = (e, t) =>
      `<div class="row" style="margin:0 8px 4px;${t ? "" : "opacity:.6"}">${artHTML(e)}<div class="meta"><div class="t">${esc(e.title)}</div><div class="s"><span>${esc(e.artist || "")} · ${e.external ? "phone file" : "download"}${e.size ? " · " + fmtBytes(e.size) : ""} · ${e.plays || 0} plays${t ? " · KEEP" : ""}</span></div></div></div>`;
    openSheet(
      `<div class="h"><div class="meta"><div class="t">Duplicates · ${e.length}</div><div class="s">Merging keeps the best copy and moves plays, likes and playlists to it. Phone files are never deleted — they just leave Tunebox.</div></div></div>` +
        e
          .map((e, t) => {
            const s = best54(e);
            return `<div class="dupg54">${row(s, !0)}${e
              .filter((e) => e !== s)
              .map((e) => row(e, !1))
              .join(
                "",
              )}<button class="btn ghost small" data-o="m:${t}">Merge these ${e.length}</button></div>`;
          })
          .join("") +
        `<div style="padding:8px 14px 14px"><button class="btn full" data-o="all">Merge all ${e.length}</button></div>`,
      (t) => {
        if ("all" === t) {
          let t = 0;
          (e.forEach((e) => (t += mergeGroup54(e).dropped)),
            toast("Merged " + t + " duplicate" + (1 === t ? "" : "s"), 2400));
          try {
            renderLibrary();
          } catch (e) {}
          return !1;
        }
        if (t.startsWith("m:")) {
          const s = e[+t.slice(2)];
          return (
            s && (mergeGroup54(s), toast("Merged · " + s[0].title, 1800)),
            setTimeout(dupSheet, 50),
            !0
          );
        }
      },
    );
  }),
  (window.dupSheet = dupSheet),
  Array.isArray(prefs.mfHide54) || (prefs.mfHide54 = []));
const hiddenDir54 = (e) => prefs.mfHide54.some((t) => e && (e === t || e.startsWith(t + "/")));
window.hiddenDir54 = hiddenDir54;
const _scanFiles54 = scanFiles46;
function setFolderHidden54(e, t) {
  const s = prefs.mfHide54.indexOf(e);
  if ((t && s < 0 && prefs.mfHide54.push(e), !t && s >= 0 && prefs.mfHide54.splice(s, 1), savePrefs(), t)) {
    const e = library.filter((e) => e.auto46 && hiddenDir54(e.file)),
      t = new Set(e.map((e) => e.id));
    ((library = library.filter((e) => !t.has(e.id))),
      playlists.forEach((e) => (e.ids = e.ids.filter((e) => !t.has(e)))),
      saveLib(),
      savePl());
    try {
      renderLibrary();
    } catch (e) {}
    toast("Hidden from My files · " + e.length + " songs · the files stay on your phone", 2600);
  } else (toast("Shown in My files again"), scanFiles46(!1));
}
((scanFiles46 = async function () {
  const e = await _scanFiles54.apply(this, arguments),
    t = library.filter((e) => e.auto46 && hiddenDir54(e.file));
  if (t.length) {
    const e = new Set(t.map((e) => e.id));
    ((library = library.filter((t) => !e.has(t.id))),
      playlists.forEach((t) => (t.ids = t.ids.filter((t) => !e.has(t)))),
      saveLib(),
      savePl());
    try {
      renderLibrary();
    } catch (e) {}
  }
  return e;
}),
  (window.scanFiles46 = scanFiles46),
  (window.setFolderHidden54 = setFolderHidden54));
const _renderFolders54 = renderFolders;
((renderFolders = async function () {
  const e = await _renderFolders54.apply(this, arguments);
  if (openFolder && $("#libFolders") && !$("#libFolders [data-fh54]")) {
    const e = $("#libFolders .phead .row2"),
      t = prefs.mfHide54.includes(openFolder);
    e &&
      e.insertAdjacentHTML(
        "beforeend",
        `<button class="btn ghost small" data-fh54="${t ? "show" : "hide"}">${t ? "Show in My files" : "Hide from My files"}</button>`,
      );
  }
  return e;
}),
  (window.renderFolders = renderFolders),
  document.addEventListener(
    "click",
    (e) => {
      const t = e.target.closest("[data-fh54]");
      t &&
        openFolder &&
        (e.stopPropagation(),
        setFolderHidden54(openFolder, "hide" === t.dataset.fh54),
        setTimeout(() => renderFolders(!1), 60));
    },
    !0,
  ));
const dayStart54 = (e = new Date()) => new Date(e.getFullYear(), e.getMonth(), e.getDate()).getTime();
function week54() {
  const e = (new Date().getDay() + 6) % 7,
    t = dayStart54() - 864e5 * e,
    s = e <= 1,
    i = s ? t - 6048e5 : t,
    n = s ? t : Date.now(),
    a = i - 6048e5,
    inR = (e, t) => H7.log.filter((s) => s[1] >= e && s[1] < t),
    o = inR(i, n),
    r = inR(a, i),
    l = o.reduce((e, t) => e + t[2], 0),
    d = r.reduce((e, t) => e + t[2], 0),
    c = {};
  o.filter((e) => !e[3]).forEach((e) => {
    ((c[e[0]] = c[e[0]] || { n: 0, t: e[5], a: e[4] }), c[e[0]].n++);
  });
  const f = Object.entries(c).sort((e, t) => t[1].n - e[1].n)[0],
    u = new Set(H7.log.filter((e) => e[1] < i).map((e) => mArtist5(e[4] || ""))),
    h = {};
  o.filter((e) => !e[3]).forEach((e) => {
    const t = mArtist5(e[4] || "");
    t && !u.has(t) && (h[t] = (h[t] || 0) + 1);
  });
  const p = Object.entries(h)
    .sort((e, t) => t[1] - e[1])
    .find((e) => e[1] >= 2);
  return {
    label: s ? "Your week" : "This week so far",
    sec: l,
    prevSec: d,
    top: f,
    fresh: p && p[0],
    plays: o.length,
  };
}
function onThisDay54() {
  const e = new Date();
  for (const [t, s] of [
    [1, "a year ago"],
    [2, "two years ago"],
  ]) {
    const i = new Date(e.getFullYear() - t, e.getMonth(), e.getDate()),
      n = i.getTime(),
      a = n + 864e5,
      o = H7.log.filter((e) => e[1] >= n && e[1] < a && !e[3]);
    if (o.length >= 3) {
      const e = {};
      return (
        o.forEach((t) => {
          ((e[t[0]] = e[t[0]] || { n: 0, t: t[5], a: t[4] }), e[t[0]].n++);
        }),
        {
          label: "On this day · " + s,
          year: i.getFullYear(),
          songs: Object.entries(e)
            .sort((e, t) => t[1].n - e[1].n)
            .slice(0, 8),
        }
      );
    }
  }
  return null;
}
((window.week54 = week54), (window.onThisDay54 = onThisDay54));
const hm54 = (e) => (e >= 3600 ? (e / 3600).toFixed(1) + " h" : Math.round(e / 60) + " min"),
  _renderHome54 = renderHome;
((renderHome = function () {
  const e = _renderHome54.apply(this, arguments);
  try {
    const t = $("#homeOut .home7");
    if (!t) return e;
    const s = prefs.homeHide || [],
      i = week54();
    if (!s.includes("week54") && i.plays >= 5 && !t.querySelector("#week54")) {
      const e = i.prevSec ? Math.round(((i.sec - i.prevSec) / i.prevSec) * 100) : null,
        s =
          i.top &&
          (trackById(i.top[0]) || {
            id: i.top[0],
            title: i.top[1].t,
            artist: i.top[1].a,
            thumb: isSongId(i.top[0]) ? ytThumb(i.top[0]) : "",
          }),
        n = `<div id="week54"><div class="label">${i.label}</div><div class="hud wk54">\n        <div class="wk54n"><b>${hm54(i.sec)}</b><span>${null == e ? "listened" : (e >= 0 ? "▲ " + e + "% more" : "▼ " + Math.abs(e) + "% less") + " than the week before"}</span></div>\n        ${s ? `<button class="wk54t" data-wk54="${esc(s.id)}">${artHTML(s)}<span><small>Top song · ${i.top[1].n} plays</small><b>${esc(s.title)}</b><em>${esc(mArtist5(s.artist || ""))}</em></span></button>` : ""}\n        ${i.fresh ? `<div class="wk54a">✨ New for you: <b>${esc(i.fresh)}</b></div>` : ""}</div></div>`;
      (t.querySelector(".rc8card") || t.querySelector(".greet7") || t.firstElementChild).insertAdjacentHTML(
        "afterend",
        n,
      );
    }
    const n = onThisDay54();
    if (n && !s.includes("otd54") && !t.querySelector("#otd54")) {
      const e = n.songs.map(
        ([e, t]) => trackById(e) || { id: e, title: t.t, artist: t.a, thumb: isSongId(e) ? ytThumb(e) : "" },
      );
      OTD54.items = e;
      const s = `<div id="otd54"><div class="label">${esc(n.label)} <button class="r linkbtn" data-otd54="all">Play all</button></div>\n        <div class="hscroll51">${e.map((e, t) => `<button class="ht51" data-otd54="${t}">${artHTML(e)}<span class="t">${esc(e.title)}</span><span class="s">${esc(mArtist5(e.artist || ""))}</span></button>`).join("")}</div></div>`,
        i = [...t.querySelectorAll(".label")].find((e) => /^Jump back in/.test(e.textContent));
      (i ? i.parentElement : t.lastElementChild).insertAdjacentHTML("afterend", s);
    }
  } catch (e) {
    log("home week/otd", e.message);
  }
  return e;
}),
  (window.renderHome = renderHome));
const OTD54 = { items: [] };
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-wk54]");
  if (t) {
    const e = trackById(t.dataset.wk54);
    return void (e && playList([e], 0, "YOUR WEEK"));
  }
  const s = e.target.closest("[data-otd54]");
  if (!s) return;
  const i = OTD54.items.filter(Boolean);
  i.length && playList(i, "all" === s.dataset.otd54 ? 0 : +s.dataset.otd54, "ON THIS DAY");
});
try {
  HOMEKEYS36.push(
    [/^Your week|^This week so far/, "week54", "Your week"],
    [/^On this day/, "otd54", "On this day"],
  );
} catch (e) {}
function moodCal54() {
  const e = dayStart54() + 864e5,
    t = e - 72576e5,
    s = Array.from({ length: 84 }, () => ({ sec: 0, e: 0, en: 0 }));
  for (const i of H7.log) {
    if (i[1] < t || i[1] >= e || i[3]) continue;
    const n = s[Math.floor((i[1] - t) / 864e5)];
    if (!n) continue;
    n.sec += i[2];
    const a = moods[i[0]];
    a && a.e >= 0 && ((n.e += a.e * i[2]), (n.en += i[2]));
  }
  const i = Math.max(1800, ...s.map((e) => e.sec));
  return {
    start: t,
    days: s.map((e, s) => ({ t: t + 864e5 * s, sec: e.sec, k: e.sec / i, en: e.en ? e.e / e.en : null })),
  };
}
function moodCalHTML54() {
  const e = moodCal54();
  if (!e.days.some((e) => e.sec)) return "";
  const t = (new Date(e.start).getDay() + 6) % 7;
  return `<div class="label">Mood calendar <span class="r">last 12 weeks</span></div><div class="hud mcal54"><div class="mcg54">${Array(
    t,
  )
    .fill('<i class="mc54e"></i>')
    .concat(
      e.days.map((e) =>
        e.sec
          ? `<i class="mc54" style="background:hsla(${null == e.en ? 220 : Math.round(230 - 230 * e.en)},85%,58%,${(0.25 + 0.75 * e.k).toFixed(2)})" title="${new Date(e.t).toLocaleDateString()} · ${Math.round(e.sec / 60)} min${null == e.en ? "" : " · " + (e.en > 0.62 ? "energetic" : e.en < 0.38 ? "calm" : "balanced")}"></i>`
          : `<i class="mc54 z" title="${new Date(e.t).toLocaleDateString()}"></i>`,
      ),
    )
    .join(
      "",
    )}</div>\n    <div class="mcl54"><span>calm</span><i style="background:hsl(230,85%,58%)"></i><i style="background:hsl(150,85%,50%)"></i><i style="background:hsl(60,85%,55%)"></i><i style="background:hsl(15,85%,58%)"></i><span>energetic</span><em>brighter = more listening</em></div></div>`;
}
((window.moodCal54 = moodCal54), (window.moodCalHTML54 = moodCalHTML54));
const _renderStats54 = renderStats;
((renderStats = function () {
  const e = _renderStats54.apply(this, arguments);
  try {
    const e = $("#libStats");
    if (e && !e.querySelector(".mcal54")) {
      const t = moodCalHTML54();
      if (t) {
        const s = [...e.querySelectorAll(".label")].find((e) => /^Top artists/.test(e.textContent));
        (s || e.lastElementChild).insertAdjacentHTML(s ? "beforebegin" : "afterend", t);
      }
    }
  } catch (e) {
    log("mood calendar", e.message);
  }
  return e;
}),
  (window.renderStats = renderStats));
const _ITEMS54 = ITEMS;
ITEMS = function () {
  const e = _ITEMS54();
  return (
    e.push(
      {
        cat: "lib",
        id: "autoFix54",
        type: "toggle",
        title: "Fix song info automatically",
        desc: "Phone files missing an artist, album or cover are looked up online, a few at a time",
        kw: "tags metadata artist album cover art fix local files",
      },
      {
        cat: "lib",
        id: "fixAll54",
        type: "button",
        title: "Fix song info now",
        btn: "Fix",
        ghost: !0,
        desc: () => {
          const e = library.filter(
            (e) => e.external && (!e.artist || "Local file" === e.artist || !e.album || !e.thumb),
          ).length;
          return e ? e + " phone songs are missing info" : "All your phone songs have their info";
        },
        run: () => fixAll54(!0),
        kw: "tags metadata fix",
      },
      {
        cat: "lib",
        id: "hidden54",
        type: "button",
        title: "Hidden folders",
        btn: "Manage",
        ghost: !0,
        desc: () =>
          prefs.mfHide54.length
            ? prefs.mfHide54.length +
              " folder" +
              (1 === prefs.mfHide54.length ? "" : "s") +
              " kept out of My files"
            : "None · open a folder in Library → On phone to hide it",
        run: () => {
          prefs.mfHide54.length
            ? openSheet(
                '<div class="h"><div class="meta"><div class="t">Hidden folders</div><div class="s">Songs in these folders stay out of My files. Tap to show them again.</div></div></div>' +
                  prefs.mfHide54.map((e) => opt("u:" + e, "📁", e.split("/").pop() || e, e)).join(""),
                (e) => {
                  e.startsWith("u:") && setFolderHidden54(e.slice(2), !1);
                },
              )
            : toast("Open Library → On phone → a folder → Hide from My files");
        },
        kw: "hidden folders my files exclude",
      },
    ),
    e
  );
};
