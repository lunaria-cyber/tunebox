const MFY34 = Object.assign({ at: 0, mixes: [], running: !1 }, load("mfy34", {}));
MFY34.running = !1;
const saveMFY34 = () => save("mfy34", { at: MFY34.at, mixes: MFY34.mixes }),
  MIXH34 = [190, 300, 30, 140, 260];
async function groups34(e) {
  const t = profile29(),
    s = Object.values(t)
      .filter((e) => e.w > 0.4)
      .sort((e, t) => t.w - e.w)
      .slice(0, 16);
  if (s.length < 2) return s.length ? [[s[0].name]] : [];
  const n = {};
  for (const e of s) {
    n[ak29(e.name)] = new Set();
    try {
      const t = await dzArtist29(e.name);
      if (t) {
        const s = await dz29("/artist/" + t.id + "/related?limit=40", 14);
        ((s && s.data) || []).forEach((t) => n[ak29(e.name)].add(ak29(t.name)));
      }
    } catch (e) {}
  }
  const near = (e, t) =>
      n[ak29(e)].has(ak29(t)) ||
      n[ak29(t)].has(ak29(e)) ||
      [...n[ak29(e)]].filter((e) => n[ak29(t)].has(e)).length >= 4,
    a = s.map((e) => e.name),
    i = [];
  for (; a.length && i.length < e;) {
    const e = [a.shift()];
    for (let t = 0; t < a.length && e.length < 4;)
      e.some((e) => near(e, a[t])) ? e.push(a.splice(t, 1)[0]) : t++;
    i.push(e);
  }
  return (
    i.forEach((e) => {
      1 === e.length && a.length && e.push(a.shift());
    }),
    i.filter((e) => e.length)
  );
}
async function buildMix34(e) {
  const t = new Map(),
    by = (t) => e.some((e) => same29(t.artist || "", e));
  (allSongs().forEach((e) => {
    by(e) && !blocked33(e) && t.set(e.altOf || e.id, e);
  }),
    Object.keys(H7.songs).forEach((s) => {
      if (t.has(s)) return;
      const n = meta31(s);
      if (n && n.artist && e.some((e) => same29(n.artist, e))) {
        const e = track31(s);
        e && t.set(s, e);
      }
    }));
  const score = (e) => {
      const t = H7.songs[e.altOf || e.id] || {};
      return (t.n || 0) - 1.5 * (t.s || 0) + (liked.has(e.id) ? 4 : 0) + 3 * Math.random();
    },
    s = [...t.values()]
      .filter((e) => (H7.songs[e.id] || {}).s < 4 || !H7.songs[e.id])
      .sort((e, t) => score(t) - score(e))
      .slice(0, 16);
  let n = [];
  if (online()) {
    const a = s.find((e) => isSongId(e.id));
    if (a)
      try {
        const e = await withTimeout(getRadio(a.id), 12e3, "radio");
        n = songsOnly(e.items).filter((e) => !t.has(e.id) && !blocked33(e));
      } catch (e) {}
    if (n.length < 6)
      try {
        n = n.concat((await crowdPicks29(6, { seeds: e.slice(0, 2) })).filter((e) => !t.has(e.id)));
      } catch (e) {}
    if (s.length < 4)
      for (const s of e)
        n = (await searchSongs(s, 4)).filter((e) => same29(e.artist, s) && !t.has(e.id)).concat(n);
  }
  const a = [],
    i = new Set();
  let r = 0,
    o = 0;
  const push = (e) => {
    e && !i.has(e.id) && (i.add(e.id), a.push(e));
  };
  for (; a.length < 30 && (r < s.length || o < n.length);) (push(s[r++]), push(s[r++]), push(n[o++]));
  return (
    a.forEach((e) => {
      inLib(e.id) || remember(e);
    }),
    a.map((e) => e.id)
  );
}
async function buildDiscover34() {
  let e = [];
  try {
    e = (await crowdPicks29(14)).filter(
      (e) => !((e.why29 && e.why29.known) || trackById(e.id) || blocked33(e)),
    );
  } catch (e) {}
  if (e.length < 14)
    try {
      e = e.concat(
        (await crowdPicks29(10)).filter(
          (t) => !((t.why29 && t.why29.known) || e.some((e) => e.id === t.id) || blocked33(t)),
        ),
      );
    } catch (e) {}
  return (
    e.forEach((e) => remember(e)),
    {
      ids: e.slice(0, 25).map((e) => e.id),
      via: [...new Set([].concat(...e.map((e) => (e.why29 && e.why29.via) || [])))].slice(0, 3),
    }
  );
}
async function refreshMFY34(e) {
  if (MFY34.running || !online()) return !1;
  MFY34.running = !0;
  try {
    const t = await groups34(4),
      s = [];
    for (let e = 0; e < t.length; e++) {
      const n = await buildMix34(t[e]);
      n.length >= 5 &&
        s.push({ id: "mix:" + (s.length + 1), name: "Daily Mix " + (s.length + 1), artists: t[e], ids: n });
    }
    const n = await buildDiscover34();
    if (
      (n.ids.length >= 5 &&
        s.push({ id: "mix:discover", name: "Discover Mix", artists: n.via, ids: n.ids, discover: !0 }),
      s.length)
    ) {
      ((MFY34.mixes = s), (MFY34.at = Date.now()), saveMFY34());
      try {
        flushMeta();
      } catch (e) {}
    }
    (registerMixes34(), log("made for you", e || "", s.map((e) => e.name + " " + e.ids.length).join(", ")));
    try {
      !document.hidden && $("#homeOut .home7") && renderHome();
    } catch (e) {}
    return !0;
  } catch (e) {
    return (log("made for you failed", e.message), !1);
  } finally {
    MFY34.running = !1;
  }
}
function dueMFY34() {
  const e = new Date(),
    t = new Date(e);
  t.setHours(6, 0, 0, 0);
  const s = e >= t ? t : new Date(t - 864e5);
  return !MFY34.at || MFY34.at < s.getTime();
}
window.refreshMFY34 = refreshMFY34;
let mfyRetry34 = 0;
(setInterval(() => {
  dueMFY34() &&
    Date.now() >= mfyRetry34 &&
    ("undefined" == typeof NR32 || !NR32.running) &&
    ((mfyRetry34 = Date.now() + 9e5), refreshMFY34(MFY34.at ? "6 AM" : "first time"));
}, 3e4),
  setTimeout(() => {
    dueMFY34() && ((mfyRetry34 = Date.now() + 9e5), refreshMFY34(MFY34.at ? "6 AM" : "first time"));
  }, 2e4));
const mixDesc34 = (e) =>
  e.discover
    ? "New artists that fans of " +
      (e.artists.length ? list30(e.artists) : "your favourites") +
      " love · updated daily"
    : list30(e.artists.slice(0, 3)) + (e.artists.length > 3 ? " and more" : "") + " · updated daily";
function registerMixes34() {
  (Object.keys(SMART)
    .filter((e) => /^mix:/.test(e))
    .forEach((e) => {
      (delete SMART[e], delete SMART_INFO[e]);
    }),
    MFY34.mixes.forEach((e) => {
      ((SMART[e.id] = { name: e.name, ids: () => e.ids.filter((e) => trackById(e)) }),
        (SMART_INFO[e.id] = ["sparkle", mixDesc34(e)]));
    }));
}
registerMixes34();
const _metaKeep34 = metaKeep;
function mixArt34(e) {
  const t = MFY34.mixes.findIndex((t) => t.id === e),
    s = MFY34.mixes[t];
  return "smart:new" === e
    ? '<span class="mixart mfy34 mfy35" style="--h:330"><b>New</b><em class="long">Releases</em></span>'
    : s
      ? `<span class="mixart mfy34" style="--h:${MIXH34[t % MIXH34.length]}"><b>${s.discover ? "Discover" : "Daily Mix"}</b><em>${s.discover ? "Mix" : t + 1}</em></span>`
      : "";
}
metaKeep = function () {
  const e = _metaKeep34.apply(this, arguments);
  return (MFY34.mixes.forEach((t) => t.ids.forEach((t) => e.add(t))), e);
};
const _collCover34 = collCover;
function mfyTiles34() {
  const e = [],
    t = void 0 !== SMART["smart:new"] ? SMART["smart:new"].ids() : [];
  if (t.length) {
    const s =
      "undefined" != typeof NR32
        ? NR32.items.filter((e) => isFol32(e.artist)).map((e) => mArtist5(e.artist))
        : [];
    e.push({
      id: "smart:new",
      name: "New Releases",
      sub: s.length ? [...new Set(s)].slice(0, 3).join(", ") : plural(t.length, "new song"),
    });
  }
  return (
    MFY34.mixes.forEach((t) => {
      SMART[t.id] &&
        SMART[t.id].ids().length &&
        e.push({ id: t.id, name: t.name, sub: t.discover ? "New to you" : t.artists.slice(0, 3).join(", ") });
    }),
    e
  );
}
collCover = function (e) {
  return e && (/^mix:/.test(e.id) || "smart:new" === e.id)
    ? `<div class="mfycov34">${mixArt34(e.id)}</div>`
    : _collCover34.apply(this, arguments);
};
const _renderHome34 = renderHome;
renderHome = function () {
  const e = _renderHome34.apply(this, arguments);
  try {
    const t = $("#homeOut .home7");
    if (!t) return e;
    const s = mfyTiles34();
    let n = [...t.querySelectorAll(".label")].find((e) => /^Made for you/.test(e.textContent));
    const a = `<div class="label">Made for you</div><div class="hscroll51">${s.map((e) => `<button class="mix52 mfy34t" data-hpl7="${esc(e.id)}"><span class="mfycov34">${mixArt34(e.id)}</span><span class="t">${esc(e.name)}</span><span class="s">${esc(e.sub)}</span></button>`).join("")}${MFY34.running && !s.length ? '<div class="stat" style="padding:20px 6px">Making your mixes…</div>' : ""}</div>`;
    if (n) s.length ? (n.parentElement.innerHTML = a) : n.parentElement.remove();
    else if (s.length) {
      const e = [...t.querySelectorAll(".label")].find((e) => /Jump back in/.test(e.textContent));
      (e ? e.parentElement : t.querySelector(".rcgrid7")).insertAdjacentHTML(
        "afterend",
        `<div data-hf="music">${a}</div>`,
      );
    }
  } catch (e) {
    log("made for you home", e.message);
  }
  return e;
};
const _renderPlPage34 = renderPlaylistPage;
if (
  ((renderPlaylistPage = function (e) {
    const t = _renderPlPage34.apply(this, arguments);
    if (/^mix:/.test(openPl) && !e.querySelector(".nr32")) {
      const t = e.querySelector(".desc7"),
        s = MFY34.at ? new Date(MFY34.at) : null;
      t &&
        t.insertAdjacentHTML(
          "afterend",
          `<div class="nr32"><span>${s ? "Made " + (s.toDateString() === new Date().toDateString() ? "today" : s.toLocaleDateString([], { weekday: "short" })) + " · next mix tomorrow at 6 AM" : ""}</span><button class="btn ghost small" data-mfy34="now" ${MFY34.running ? "disabled" : ""}>${MFY34.running ? "Mixing…" : "Remix now"}</button></div>`,
        );
    }
    return t;
  }),
  document.addEventListener(
    "click",
    async (e) => {
      const t = e.target.closest("[data-mfy34='now']");
      if (t) {
        (e.stopPropagation(), (t.disabled = !0), (t.textContent = "Mixing…"), await refreshMFY34("by hand"));
        try {
          renderPlaylists();
        } catch (e) {}
      }
    },
    !0,
  ),
  "undefined" != typeof MIX11)
)
  try {
    MFY34.mixes.forEach((e, t) => {
      MIX11["daily" + (t + 1)] = [e.name, e.id];
    });
  } catch (e) {}
const DJS34 = { snap: load("djSnap34", null), lastId: null, pos: 0 },
  SNAP_MS34 = 864e5;
function snapshot34() {
  const e = P.queue.filter((e) => DJ.meta.has(e));
  if (e.length < 2) return;
  const t = DJ.sets.slice(-12),
    si = (e) => t.indexOf(e),
    s = P.cur && DJ.meta.has(P.cur) ? P.cur : e.find((e) => e.id === DJS34.lastId),
    n = s ? s.id : DJS34.lastId,
    a = s === P.cur ? audio.currentTime || DJS34.pos || 0 : DJS34.pos,
    i = e.slice(
      Math.max(
        0,
        e.findIndex((e) => e.id === n),
      ),
    );
  i.length < 2 ||
    ((DJS34.snap = {
      at: Date.now(),
      curId: n,
      pos: Math.max(0, a - 2),
      tracks: i.map((e) => {
        const t = {};
        for (const s of [
          "id",
          "title",
          "artist",
          "album",
          "thumb",
          "art",
          "durSec",
          "duration",
          "source",
          "file",
          "size",
          "square",
          "why29",
          "altOf",
        ])
          null != e[s] && (t[s] = e[s]);
        return t;
      }),
      metas: i.map((e) => {
        const t = DJ.meta.get(e) || {};
        return { s: si(t.set), first: !!t.first };
      }),
      sets: t.map((e) => ({
        id: e.id,
        type: e.type,
        title: e.title,
        intro: e.intro,
        v: { req: e.v && e.v.req, label: e.v && e.v.label },
      })),
      set: si(DJ.set),
      lastTypes: DJ.lastTypes.slice(-6),
      played: [...DJ.played].slice(-300),
    }),
    save("djSnap34", DJS34.snap));
}
setInterval(() => {
  DJ.on && P.cur && DJ.meta.has(P.cur) && ((DJS34.lastId = P.cur.id), (DJS34.pos = audio.currentTime || 0));
}, 2e3);
const _djStop34 = djStop;
function canResume34() {
  const e = DJS34.snap;
  return !!(e && Date.now() - e.at < 864e5 && e.tracks && e.tracks.length >= 2);
}
async function resume34() {
  const e = DJS34.snap;
  if (
    ((DJS34.snap = null),
    save("djSnap34", null),
    djHush(),
    (DJ.on = !0),
    DJ.meta.clear(),
    (DJ.skipsInSet = 0),
    (DJ.sets = e.sets.map((e) => Object.assign({ tracks: [] }, e))),
    (DJ.played = new Set(e.played || [])),
    (DJ.lastTypes = e.lastTypes || []),
    e.tracks.forEach((t, s) => {
      const n = e.metas[s] || {},
        a = DJ.sets[n.s] || DJ.sets[DJ.sets.length - 1] || { title: "DJ", type: "mood", v: {} };
      (a.tracks && a.tracks.push(t),
        DJ.meta.set(t, { set: a, first: !!n.first, intro: null, quiet: 0 === s }));
    }),
    (DJ.set = DJ.sets[e.set] || DJ.meta.get(e.tracks[0]).set),
    (DJ.startedAt33 = Date.now() - 36e5),
    (DJ.starting = !0),
    playList(e.tracks, 0, "DJ · " + String(DJ.set.title || "DJ").toUpperCase()),
    (DJ.starting = !1),
    djUI(),
    e.pos > 5)
  ) {
    const t = e.tracks[0].id;
    for (let s = 0; s < 40; s++)
      if ((await sleep(150), P.cur && P.cur.id === t && audio.readyState >= 1)) {
        const t = audio.duration;
        if (!t || e.pos < t - 8)
          try {
            audio.currentTime = e.pos;
          } catch (e) {}
        break;
      }
  }
  const t = isEs();
  ("short" !== prefs.djTalk &&
    djSay(
      t
        ? "¡Bienvenido de nuevo! Sigo donde lo dejamos."
        : pick([
            "Welcome back — picking up right where we left off.",
            "And we're back. Same set, right where you left it.",
            "Welcome back! Let's keep this going.",
          ]),
      { duck: !0, full: !0 },
    ),
    toast("🎧 Back to your DJ set · say “switch it up” for something new", 3200));
  try {
    openFull();
  } catch (e) {}
}
((djStop = function () {
  if (DJ.on)
    try {
      snapshot34();
    } catch (e) {
      log("dj save", e.message);
    }
  return _djStop34.apply(this, arguments);
}),
  (window.djStop = djStop));
const _djStart34 = djStart;
((djStart = async function (e) {
  return (e = e || {}).request || e.wake || e.fresh || e.prefer || !canResume34()
    ? _djStart34.apply(this, arguments)
    : resume34();
}),
  (window.djStart = djStart));
const _und34 = understand30;
understand30 = async function (e) {
  const t = clean30(e).replace(/ \?/g, "").replace(/'/g, "");
  return /^(start (over|fresh|a new set)|new set|fresh start|empieza de nuevo)$/.test(t)
    ? { k: "fresh34" }
    : _und34(e);
};
const _ans34 = answer30;
((answer30 = async function (e) {
  return "fresh34" !== e.k
    ? _ans34.apply(this, arguments)
    : ((DJS34.snap = null), save("djSnap34", null), DJ.on && _djStop34(!0), djStart({ fresh: !0 }));
}),
  LOCAL30.push("fresh34"));
