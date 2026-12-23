const UNDO53 = { fn: null, t: null };
function offerUndo53(e, t) {
  const s = $("#undo53");
  ((UNDO53.fn = t),
    (s.querySelector("span").textContent = e),
    s.classList.add("show"),
    clearTimeout(UNDO53.t),
    (UNDO53.t = setTimeout(() => {
      (s.classList.remove("show"), (UNDO53.fn = null));
    }, 6e3)));
}
(document.body.insertAdjacentHTML(
  "beforeend",
  '<div id="undo53" role="status" aria-live="polite"><span></span><button data-undo53="1">Undo</button></div>',
),
  (window.offerUndo53 = offerUndo53));
const _openSheet53 = openSheet;
function qSnap53() {
  const e = P.cur;
  return { q: P.queue.slice(), orig: P.orig ? P.orig.slice() : null, cur: e };
}
function qRestore53(e) {
  const t = P.cur;
  ((P.queue = e.q.slice()), (P.orig = e.orig));
  const s = P.queue.indexOf(t);
  s >= 0
    ? (P.idx = s)
    : (P.queue.splice(Math.max(0, e.q.indexOf(e.cur)) + 1, 0, t), (P.idx = P.queue.indexOf(t)));
  try {
    "function" == typeof pushQueue11 && pushQueue11();
  } catch (e) {}
  toast("Queue restored", 1400);
}
function swipe53(e, t) {
  const s = Q49.rows.get(e.dataset.q49);
  if (!s) return;
  const n = P.queue.indexOf(s);
  if (n <= P.idx) return;
  const a = qSnap53();
  if ((P.queue.splice(n, 1), "remove" === t)) {
    if (P.orig) {
      const e = P.orig.indexOf(s);
      e >= 0 && P.orig.splice(e, 1);
    }
    offerUndo53("Removed “" + s.title + "”", () => qRestore53(a));
  } else (P.queue.splice(P.idx + 1, 0, s), offerUndo53("“" + s.title + "” plays next", () => qRestore53(a)));
  renderQ49(!0);
}
((openSheet = function () {
  const e = _openSheet53.apply(this, arguments);
  return (
    setTimeout(() => {
      !Q49.open &&
        $("#undo53").classList.contains("show") &&
        (clearTimeout(UNDO53.t), $("#undo53").classList.remove("show"), (UNDO53.fn = null));
    }, 0),
    e
  );
}),
  (window.openSheet = openSheet),
  $("#undo53").addEventListener("click", (e) => {
    if (!e.target.closest("[data-undo53]") || !UNDO53.fn) return;
    const t = UNDO53.fn;
    ((UNDO53.fn = null), $("#undo53").classList.remove("show"));
    try {
      t();
    } catch (e) {
      log("undo", e.message);
    }
    Q49.open && renderQ49(!0);
  }),
  $("#sheet").addEventListener(
    "click",
    (e) => {
      if (!Q49.open) return;
      const t = e.target.closest("[data-qa49]"),
        s = e.target.closest("[data-qrm49]");
      if (!((t && /^(clear|shuffle)$/.test(t.dataset.qa49)) || s)) return;
      const n = qSnap53(),
        a = s
          ? "Removed “" + ((tOf49(s) || {}).title || "song") + "”"
          : "clear" === t.dataset.qa49
            ? "Cleared Up next"
            : "Shuffled Up next";
      setTimeout(() => offerUndo53(a, () => qRestore53(n)), 30);
    },
    !0,
  ),
  (() => {
    let e = null,
      t = 0,
      s = 0,
      n = 0,
      a = null;
    const i = $("#sheet");
    (i.addEventListener(
      "touchstart",
      (i) => {
        Q49.open && !i.target.closest("button")
          ? ((e = i.target.closest(".q49.up")),
            e && ((t = i.touches[0].clientX), (s = i.touches[0].clientY), (n = 0), (a = null)))
          : (e = null);
      },
      { passive: !0 },
    ),
      i.addEventListener(
        "touchmove",
        (i) => {
          if (!e) return;
          const o = i.touches[0].clientX - t,
            r = i.touches[0].clientY - s;
          (null === a &&
            (Math.abs(o) > 12 || Math.abs(r) > 12) &&
            (a = Math.abs(o) > 1.3 * Math.abs(r) ? "x" : "y"),
            "x" === a &&
              ((n = o),
              (e.style.transform = `translateX(${n}px)`),
              e.classList.add("sw53"),
              e.classList.toggle("swr53", n > 80),
              e.classList.toggle("swl53", n < -80),
              i.cancelable && i.preventDefault()));
        },
        { passive: !1 },
      ),
      i.addEventListener("touchend", () => {
        if (!e) return;
        const t = e;
        ((e = null),
          (t.style.transform = ""),
          t.classList.remove("sw53", "swr53", "swl53"),
          "x" !== a || Math.abs(n) < 80 || swipe53(t, n < 0 ? "remove" : "next"));
      }));
  })(),
  (window.swipe53 = swipe53));
const _queueHTML53 = queueHTML49;
async function briefing53() {
  const e = isEs(),
    t = [];
  try {
    const s = await withTimeout(weather33(!0), 5e3, "weather");
    s && t.push(e ? "Hoy: " + weatherWords33(s, !0) + "." : "Right now it's " + weatherWords33(s, !1) + ".");
  } catch (e) {}
  let s = [];
  try {
    if (
      ((s = (NR32.items || []).filter((e) => relAge32(e.rel) <= 1.5 && isFol32(e.artist)).slice(0, 4)),
      s.length)
    ) {
      const n = [...new Set(s.map((e) => mArtist5(e.artist)))].slice(0, 2);
      t.push(
        e
          ? (1 === s.length ? "Hay una canción nueva de " : "Hay " + s.length + " canciones nuevas de ") +
              n.join(" y ") +
              " — te las pongo primero."
          : (1 === s.length ? "There's a new song from " : s.length + " new songs from ") +
              n.join(" and ") +
              " came out — I'll play " +
              (1 === s.length ? "it" : "them") +
              " first.",
      );
    }
  } catch (e) {}
  return { text: t.join(" "), fresh: s };
}
((queueHTML49 = function () {
  let e = _queueHTML53.apply(this, arguments);
  if (
    P.queue.length - P.idx - 1 < 5 &&
    "function" == typeof endlessOn25 &&
    endlessOn25() &&
    P.cur &&
    !P.cur.live &&
    !P.cur.scanner &&
    !P.cur.episode &&
    !P.cur.podcast
  ) {
    const t = "function" == typeof seed25 ? seed25() : null,
      s = `<div class="smart53"><div class="meta"><div class="t">Coming up: songs like “${esc(t ? t.title : P.cur.title)}”</div><div class="s">Autoplay keeps the music going when the queue ends</div></div><button class="btn small" data-qa53="add">Add them now</button></div>`,
      n = e.indexOf('<button class="label q49l q49p"');
    e = n >= 0 ? e.slice(0, n) + s + e.slice(n) : e + s;
  }
  return e;
}),
  $("#sheet").addEventListener(
    "click",
    async (e) => {
      const t = e.target.closest('[data-qa53="add"]');
      if (!t || !Q49.open) return;
      (e.stopPropagation(), (t.disabled = !0), (t.textContent = "Adding…"));
      const s = P.queue.length;
      let n = !1;
      try {
        n = await extend25();
      } catch (e) {}
      if (!n || P.queue.length === s)
        return (
          (t.disabled = !1),
          (t.textContent = "Add them now"),
          void toast("Couldn't find more songs right now")
        );
      const a = P.queue.length - s;
      (offerUndo53("Added " + a + " songs", () => {
        P.queue.splice(s, a);
      }),
        renderQ49(!0));
    },
    !0,
  ));
const _ringAlarm53 = ringAlarm;
((ringAlarm = async function (e) {
  if ("dj" !== alarm.src) return _ringAlarm53.apply(this, arguments);
  const t = await briefing53(),
    s = W(),
    n = s.wake.slice();
  t.text && (s.wake = n.map((e) => e + " " + t.text));
  const a = 6e4 * (+alarm.fade || 0);
  try {
    djStart49 = null;
  } catch (e) {}
  if ((ENG.setVol(a ? 0.05 : 1), await djStart({ wake: !0 }), (s.wake = n), a)) {
    const e = Date.now();
    (clearInterval(alarmFade),
      (alarmFade = setInterval(() => {
        const t = Math.min(1, (Date.now() - e) / a);
        (DJ.ducked || ENG.setVol(0.05 + 0.95 * t * t), t >= 1 && clearInterval(alarmFade));
      }, 500)));
  }
  if (t.fresh.length && DJ.on) {
    const e = t.fresh.map((e) =>
        Object.assign({ source: "youtube" }, e, {
          title: e.title,
          artist: e.artist,
          thumb: e.thumb || ytThumb(e.id),
        }),
      ),
      s = DJ.set || DJ.sets[DJ.sets.length - 1];
    (e.forEach((e) => {
      s && DJ.meta.set(e, { set: s, quiet: !0 });
    }),
      P.queue.splice(P.idx + 1, 0, ...e));
  }
  (showAlarmScreen(), !e && alarm.repeat ? scheduleAlarm() : e || ((alarm.on = !1), saveAlarm()));
}),
  (window.ringAlarm = ringAlarm),
  (window.briefing53 = briefing53),
  (EN.sets.seed53 = [
    "Building this one around {req}. Here we go.",
    "A set that starts from {req} — let's see where it takes us.",
    "You asked for it: everything here grows out of {req}.",
  ]),
  (ES.sets.seed53 = ["Una sesión construida alrededor de {req}.", "Todo esto sale de {req}. ¡Vamos!"]),
  (SETS.seed53 = {
    title: (e) => (isEs() ? "Alrededor de " : "Built around ") + (e.seedTitle || "a song"),
    net: !0,
    build: async (e) => {
      Object.assign(e, SEED53.v || {});
      const t = e.seed;
      if (!t) return [];
      const s = [t],
        n = allSongs()
          .filter((e) => e.id !== t.id && same29(mArtist5(e.artist || ""), mArtist5(t.artist || "")))
          .slice(0, 2);
      if ((s.push(...n), ytId(t.altOf || t.id) && online()))
        try {
          const e = await withTimeout(getRadio(t.altOf || t.id), 12e3, "seed radio");
          s.push(
            ...songsOnly(e.items)
              .filter((e) => e.id !== t.id && !s.some((t) => t.id === e.id))
              .slice(0, 7),
          );
        } catch (e) {
          log("seed set", e.message);
        }
      return (
        s.length < 4 &&
          s.push(...shuffled(allSongs().filter((e) => !s.includes(e) && okTrack(e))).slice(0, 6 - s.length)),
        s
      );
    },
  }));
const SEED53 = { v: null };
async function djAround53(e) {
  if (!e) return;
  if (
    ((SEED53.v = {
      seed: e,
      seedTitle: mArtist5(e.artist || "")
        ? ctitle5(e.title, e.artist) + " by " + mArtist5(e.artist)
        : e.title,
      req: ctitle5(e.title, e.artist),
    }),
    !DJ.on)
  )
    return void (await djStart({ prefer: "seed53" }).catch(() => {}));
  const t = await buildSet("seed53", {});
  t
    ? (enqueueSet(t, !0, t.intro), djSay(t.intro, { duck: !0 }), toast("🎧 " + t.title, 2400))
    : toast("Couldn't build a set from that song");
}
window.djAround53 = djAround53;
const _songSheet53 = songSheet;
((songSheet = function (e) {
  const t = _songSheet53.apply(this, arguments),
    s = (e && e.id && trackById(e.id)) || e,
    n = $('#sheetBody [data-o="radio"]');
  if (s && !s.live && !s.scanner && !s.episode && !s.podcast && !$('#sheetBody [data-o="dj53"]')) {
    const e = opt(
      "dj53",
      ICON.dj ||
        '<svg class="i" viewBox="0 0 24 24"><path d="M12 3a9 9 0 00-9 9v7a2 2 0 002 2h3v-8H5v-1a7 7 0 0114 0v1h-3v8h3a2 2 0 002-2v-7a9 9 0 00-9-9z"/></svg>',
      "DJ set around this song",
      "The AI DJ builds a set that grows out of it",
    );
    if (n) n.insertAdjacentHTML("afterend", e);
    else {
      const t = $("#sheetBody").querySelector(".opt");
      t && t.insertAdjacentHTML("beforebegin", e);
    }
    SONG53.t = s;
  }
  return t;
}),
  (window.songSheet = songSheet));
const SONG53 = { t: null };
$("#sheet").addEventListener(
  "click",
  (e) => {
    e.target.closest('[data-o="dj53"]') && (e.stopPropagation(), closeSheet(), djAround53(SONG53.t));
  },
  !0,
);
const REC53 = { start: 0, liked: null, played: [] },
  _djStart53 = djStart;
((djStart = function () {
  return (
    DJ.on || ((REC53.start = Date.now()), (REC53.liked = new Set(liked)), (REC53.played = [])),
    _djStart53.apply(this, arguments)
  );
}),
  (window.djStart = djStart));
const _onDjTrack53 = onDjTrack;
function recap53() {
  const e = REC53.played.filter((e) => e && e.id && !e.live),
    t = Math.round((Date.now() - REC53.start) / 6e4),
    s = e.filter((e) => {
      const t = H7.songs[e.altOf || e.id];
      return !t || !t.f || t.f >= REC53.start - 6e4;
    }),
    n = e.filter((e) => liked.has(e.id) && REC53.liked && !REC53.liked.has(e.id));
  return { songs: e, mins: t, firstTime: s, newLikes: n };
}
function recapSheet53(e) {
  openSheet(
    `<div class="h"><div class="meta"><div class="t">Your DJ session</div><div class="s">${e.mins} min with ${esc(persona().name)}</div></div></div>\n    <div class="rec53"><div><b>${e.songs.length}</b><span>songs</span></div><div><b>${e.firstTime.length}</b><span>new to you</span></div><div><b>${e.newLikes.length}</b><span>liked</span></div></div>\n    ${
      e.firstTime.length
        ? `<div class="label" style="margin:10px 14px 6px">New to you</div>${e.firstTime
            .slice(0, 5)
            .map(
              (e) =>
                `<div class="row" style="margin:0 8px 6px">${artHTML(e)}<div class="meta"><div class="t">${esc(e.title)}</div><div class="s"><span>${esc(mArtist5(e.artist || ""))}</span></div></div></div>`,
            )
            .join("")}`
        : ""
    }\n    <div class="row2" style="padding:10px 14px 14px;flex-wrap:wrap">${e.firstTime.length ? '<button class="btn small" data-o="savenew">Save the new ones</button>' : ""}<button class="btn ghost small" data-o="saveall">Save all ${e.songs.length} as a playlist</button></div>`,
    (t) => {
      const save = (e, t) => {
          const s = newPlaylist(t);
          (e.forEach((e) => {
            (s.ids.includes(e.id) || s.ids.push(e.id),
              inLib(e.id) ||
                songMeta[e.id] ||
                (songMeta[e.id] = {
                  title: e.title,
                  artist: e.artist,
                  album: e.album || "",
                  thumb: e.thumb || ytThumb(e.id),
                  durSec: e.durSec || 0,
                }));
          }),
            saveMeta(),
            savePl());
          try {
            renderPlaylists();
          } catch (e) {}
          toast("Saved “" + s.name + "” · " + s.ids.length + " songs", 2400);
        },
        s = new Date().toLocaleDateString([], { month: "short", day: "numeric" });
      ("savenew" === t && save(e.firstTime, "DJ finds · " + s),
        "saveall" === t && save(e.songs, "DJ session · " + s));
    },
  );
}
((onDjTrack = function () {
  const e = _onDjTrack53.apply(this, arguments);
  try {
    DJ.on && P.cur && DJ.meta.has(P.cur) && !REC53.played.includes(P.cur) && REC53.played.push(P.cur);
  } catch (e) {}
  return e;
}),
  (window.onDjTrack = onDjTrack),
  (window.recap53 = recap53),
  (window.recapSheet53 = recapSheet53));
const _djStop53 = djStop;
((djStop = function (e) {
  const t = DJ.on,
    s = t ? recap53() : null,
    n = _djStop53.apply(this, arguments);
  return (t && !e && s && s.songs.length >= 4 && setTimeout(() => recapSheet53(s), 400), n);
}),
  (window.djStop = djStop));
