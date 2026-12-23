Object.assign(prefs, Object.assign({ freshFinds: !0 }, load("prefs", {})));
let FR22 = load("fresh22", { day: "", items: [], at: 0 });
const FRB22 = { busy: !1 },
  today22 = () => new Date().toISOString().slice(0, 10);
function recentYear22(e) {
  const t = String(e || "").match(/\b(20\d\d)\b/);
  if (!t) return !1;
  const s = +t[1],
    r = new Date(),
    i = r.getFullYear();
  return s === i || (s === i - 1 && r.getMonth() <= 2);
}
function heardRecently22() {
  const e = Date.now() - 2592e6,
    t = new Set();
  return (
    (H7.log || []).forEach((s) => {
      s[1] > e && t.add(s[0]);
    }),
    liked.forEach((e) => t.add(e)),
    library.forEach((e) => t.add(e.id)),
    t
  );
}
async function buildFresh22(e) {
  if (FRB22.busy || !1 === navigator.onLine) return FR22.items;
  if (!e && (prefs.dataSaver || prefs.wifiOnly) && hasNative && Native.isMetered && Native.isMetered())
    return FR22.items;
  if (!e && FR22.day === today22() && FR22.items.length) return FR22.items;
  FRB22.busy = !0;
  try {
    let e = [];
    try {
      e = topArtists(14);
    } catch (e) {}
    savedArtists.slice(0, 6).forEach((t) => {
      t && t.name && !e.includes(t.name) && e.push(t.name);
    });
    const t = heardRecently22(),
      s = new Set(),
      r = [];
    for (const i of e.slice(0, 10)) {
      await new Promise((e) => setTimeout(e, 1500));
      try {
        const e = await withTimeout(artistIdFor(i), 8e3, "artist");
        if (!e) continue;
        const a = await withTimeout(artistPageCached(e), 1e4, "artist page"),
          n = [];
        for (const e of a.shelves)
          for (const t of e.items)
            "album" === t.kind && recentYear22(t.subtitle) && !n.some((e) => e.id === t.id) && n.push(t);
        const o = [];
        for (const e of n.slice(0, 1)) {
          const r = await withTimeout(getAlbumPage(e.id), 1e4, "release").catch(() => null);
          r &&
            r.tracks.slice(0, /single|ep/i.test(e.subtitle || "") ? 3 : 2).forEach((r) => {
              const a = norm(cleanTitle(r.title || "")) + "|" + norm(i);
              !isSongId(r.id) ||
                t.has(r.id) ||
                s.has(a) ||
                (s.add(a),
                o.push(Object.assign({ source: "youtube" }, r, { artist: r.artist || i, fresh: e.title })));
            });
        }
        o.length && r.push(o);
      } catch (e) {}
      if (r.reduce((e, t) => e + t.length, 0) >= 40) break;
    }
    const i = [];
    for (let e = 0; i.length < 30 && r.some((t) => t.length > e); e++)
      r.forEach((t) => {
        t[e] && i.length < 30 && i.push(t[e]);
      });
    (i.forEach((e) => {
      "function" == typeof remember && remember(e);
    }),
      "function" == typeof saveMeta && saveMeta(),
      (FR22 = {
        day: today22(),
        items: i.map((e) => ({
          id: e.id,
          title: e.title,
          artist: e.artist,
          thumb: e.thumb,
          durSec: e.durSec,
          fresh: e.fresh,
          source: "youtube",
        })),
        at: Date.now(),
      }),
      save("fresh22", FR22),
      log("fresh finds:", FR22.items.length, "songs from", r.length, "artists"));
    try {
      renderHome();
    } catch (e) {}
    FR22.items.length && "function" == typeof autoWrite8 && autoWrite8();
  } finally {
    FRB22.busy = !1;
  }
  return FR22.items;
}
function playFresh22(e) {
  const t = FR22.items;
  if (!t.length) return (toast("Fresh Finds is still being put together"), void buildFresh22(!0));
  ((P.closed = !1),
    playList(
      t.map((e) => Object.assign({}, e)),
      e || 0,
      "FRESH FINDS",
    ));
}
(setTimeout(() => {
  prefs.freshFinds && FR22.day !== today22() && buildFresh22(!1);
}, 45e3),
  setInterval(() => {
    prefs.freshFinds && FR22.day !== today22() && !FRB22.busy && buildFresh22(!1);
  }, 36e5));
const _renderHome22 = renderHome;
((renderHome = function () {
  const e = _renderHome22.apply(this, arguments);
  try {
    const t = $("#homeOut .home7");
    if (!t || !prefs.freshFinds || !FR22.items.length || t.querySelector("#fresh22")) return e;
    const s = `<div id="fresh22" data-hf="music"><div class="label">Fresh Finds <span class="dim fr22d">new from your artists</span><button class="r linkbtn" data-fresh22="all">Play all</button></div>\n      <div class="hscroll51">${FR22.items
        .slice(0, 15)
        .map(
          (e, t) =>
            `<button class="ht51 fr22t" data-fresh22="${t}">${artHTML(e)}<span class="t">${esc(e.title)}</span><span class="s">${esc(e.artist || "")}</span></button>`,
        )
        .join("")}</div></div>`,
      r = [...t.querySelectorAll(".label")].find((e) => /Made for you|Jump back in/.test(e.textContent));
    (r ? r.parentElement : t.querySelector(".rcgrid7") || t.firstElementChild).insertAdjacentHTML(
      "afterend",
      s,
    );
  } catch (e) {
    log("fresh home", e.message);
  }
  return e;
}),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-fresh22]");
    if (!t) return;
    const s = t.dataset.fresh22;
    playFresh22("all" === s ? 0 : +s);
  }));
const _autoTree22 = autoTree8;
autoTree8 = function () {
  const e = _autoTree22();
  return (
    prefs.freshFinds &&
      FR22.items.length &&
      (e.root.splice(Math.min(1, e.root.length), 0, {
        id: "fresh",
        title: "Fresh Finds",
        sub: "New from your artists",
        browsable: !0,
      }),
      (e.fresh = FR22.items
        .filter((e) => /^[A-Za-z0-9_-]{5,64}$/.test(e.id))
        .map((e) => {
          const t = { id: "song:mix.fresh:" + e.id, title: e.title, sub: e.artist || "" };
          return (prefs.autoArt && ART11.have.has(e.id) && (t.art = artName11(e.id)), t);
        })),
      e.fresh.length > 2 &&
        e.fresh.unshift({
          id: "song:mix.fresh:_shuffle_",
          title: "Shuffle all",
          sub: e.fresh.length + " songs",
        }),
      fetchArt11(FR22.items.map((e) => e.id))),
    e
  );
};
const _mediaCmd22 = window.mediaCmd;
window.mediaCmd = (e) => {
  const t = "string" == typeof e && e.match(/^media:song:mix\.fresh:([A-Za-z0-9_-]{5,64})$/);
  if (t) {
    if (!cmdAllowed11(e)) return;
    return "_shuffle_" === t[1]
      ? ((prefs.shuffle = !0),
        savePrefs(),
        playFresh22(Math.floor(Math.random() * FR22.items.length)),
        void setTimeout(modes11, 300))
      : void playFresh22(
          Math.max(
            0,
            FR22.items.findIndex((e) => e.id === t[1]),
          ),
        );
  }
  return _mediaCmd22(e);
};
const _ITEMS22 = ITEMS;
ITEMS = function () {
  const e = _ITEMS22(),
    t = e.findIndex((e) => "play" === e.cat),
    s = {
      cat: "play",
      id: "freshFinds",
      type: "toggle",
      title: "Fresh Finds",
      desc: () =>
        "A daily mix of new releases from the artists you play" +
        (FR22.items.length ? " · " + FR22.items.length + " songs today" : ""),
      apply: () => {
        if (prefs.freshFinds) buildFresh22(!0);
        else
          try {
            renderHome();
          } catch (e) {}
      },
      kw: "new releases discover daily",
    };
  return (t >= 0 ? e.splice(t, 0, s) : e.push(s), e);
};
