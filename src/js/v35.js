const MX35 = Object.assign(
    { skips: {}, hidden: {}, eng: {}, prev: {}, why: {}, genre: {} },
    load("mx35", {}),
  ),
  saveMX35 = () => {
    const e = MX35.skips;
    for (const t of Object.keys(e))
      for (const n of Object.keys(e[t])) Date.now() - e[t][n].at > 2592e6 && delete e[t][n];
    save("mx35", MX35);
  },
  DL35 = Object.assign({ key: "", name: "", ids: [], at: 0, desc: "" }, load("daylist35", {})),
  DW35 = Object.assign({ week: "", ids: [], at: 0, via: [] }, load("dweekly35", {})),
  PARTS35 = { morning: "morning", afternoon: "afternoon", evening: "evening", late: "late night" },
  partNow35 = () => PART31(new Date().getHours()),
  weekKey35 = () => {
    const e = new Date();
    e.getHours() < 6 && e.setDate(e.getDate() - 1);
    const t = (e.getDay() + 6) % 7;
    return (e.setDate(e.getDate() - t), e.toDateString());
  };
function why35(e, t, n) {
  (MX35.why[e] = MX35.why[e] || {})[t] = n;
}
function reasonFor35(e, t) {
  const n = e.altOf || e.id,
    i = H7.songs[n] || {};
  return liked.has(n)
    ? "Liked song"
    : e.why29 && e.why29.via && e.why29.via.length
      ? "Fans of " + e.why29.via[0] + " love this"
      : (i.n || 0) >= 10
        ? "You've played this " + i.n + " times"
        : (i.n || 0) >= 3
          ? "You play this a lot"
          : i.l && Date.now() - i.l > 5184e6
            ? "You haven't heard this in a while"
            : i.n || inLib(n)
              ? t || ""
              : "New to you";
}
const skipped35 = (e, t) => {
    const n = (MX35.skips[e] || {})[t];
    return n && n.n >= 2 && Date.now() - n.at < 2592e6;
  },
  hidden35 = (e, t) => !!(MX35.hidden[e] || {})[t];
function clean35(e, t) {
  const n = new Set();
  return t.filter(
    (t) =>
      t &&
      t.id &&
      !n.has(t.id) &&
      n.add(t.id) &&
      !skipped35(e, t.id) &&
      !hidden35(e, t.id) &&
      !blocked33(t) &&
      !(djTaste.block || {})[ak29(t.artist || "")],
  );
}
const tr35 = (e) => e.map((e) => trackById(e) || track31(e)).filter(Boolean);
async function genre35(e) {
  const t = ak29(e);
  if (void 0 !== MX35.genre[t]) return MX35.genre[t];
  let n = null;
  try {
    const t = await dzArtist29(e);
    if (t) {
      const e = await dz29("/artist/" + t.id + "/top?limit=1", 30),
        i = e && e.data && e.data[0] && e.data[0].album;
      if (i && i.id) {
        const e = await dz29("/album/" + i.id, 30);
        n = e && e.genres && e.genres.data && e.genres.data[0] ? e.genres.data[0].name : null;
      }
    }
  } catch (e) {}
  return ((MX35.genre[t] = n), n);
}
async function groupGenre35(e) {
  const t = {};
  for (const n of e.slice(0, 3)) {
    const e = await genre35(n);
    e && (t[e] = (t[e] || 0) + 1);
  }
  const n = Object.entries(t).sort((e, t) => t[1] - e[1])[0];
  return n ? n[0] : null;
}
function freshen35(e, t) {
  const n = new Set(MX35.prev[e] || []);
  if (!n.size) return t;
  const fav = (e) => (H7.songs[e] || {}).n >= 8 || liked.has(e),
    i = t.filter((e) => !n.has(e) || fav(e)),
    a = t.filter((e) => n.has(e) && !fav(e));
  return i.concat(a.slice(0, Math.max(0, Math.floor(0.3 * t.length) - 0)));
}
async function radioFill35(e, t, n) {
  const i = [];
  for (const a of e.filter(isSongId).slice(0, 2))
    try {
      const e = await withTimeout(getRadio(a), 12e3, "radio");
      songsOnly(e.items).forEach((e) => {
        !t.has(e.id) && i.length < n && !i.some((t) => t.id === e.id) && i.push(e);
      });
    } catch (e) {}
  return i;
}
async function dailyMixes35() {
  const e = await groups34(6),
    t = [],
    n = new Set();
  for (let i = 0; i < e.length; i++) {
    const a = e[i];
    if (t.length >= 6) break;
    const s = "mix:" + (t.length + 1);
    let o = (await buildMix34(a)).filter((e) => !n.has(e));
    o = freshen35(s, o);
    let r = clean35(s, tr35(o));
    if (r.length < 8) continue;
    ((r = flow33(r.slice(0, 30))),
      r.forEach((e) => {
        (n.add(e.id),
          why35(
            s,
            e.id,
            a.some((t) => same29(e.artist || "", t))
              ? reasonFor35(e, "From " + mArtist5(e.artist || ""))
              : reasonFor35(e, "Sounds like " + a[0]),
          ));
      }));
    const l = await groupGenre35(a);
    t.push({
      id: s,
      name: "Daily Mix " + (t.length + 1),
      artists: a,
      genre: l,
      ids: r.map((e) => e.id),
      kind: "daily",
    });
  }
  return t;
}
async function artistMixes35() {
  const e = Object.values(profile29())
      .filter((e) => e.w > 1)
      .sort((e, t) => t.w - e.w)
      .slice(0, 3),
    t = [];
  for (const n of e) {
    const e = "mix:artist:" + ak29(n.name).replace(/\W+/g, "-"),
      i = allSongs().filter((e) => same29(e.artist || "", n.name));
    let a = [];
    try {
      a = (await searchSongs(n.name, 8)).filter((e) => same29(e.artist, n.name));
    } catch (e) {}
    let s = [];
    try {
      s = await crowdPicks29(8, { seeds: [n.name] });
    } catch (e) {}
    const o = shuffled(i.concat(a.filter((e) => !i.some((t) => t.id === e.id)))).slice(0, 14);
    let r = [],
      l = 0,
      d = 0;
    for (
      ;
      r.length < 25 &&
      (l < o.length || d < s.length) &&
      (o[l] && r.push(o[l++]),
      o[l] && r.push(o[l++]),
      s[d] && r.push(s[d++]),
      !(l >= o.length && d >= s.length));
    );
    ((r = clean35(e, r)),
      r.length < 8 ||
        (r.forEach((t) => {
          (inLib(t.id) || remember(t),
            why35(
              e,
              t.id,
              same29(t.artist || "", n.name)
                ? reasonFor35(t, n.name)
                : reasonFor35(t, "Fans of " + n.name + " love this"),
            ));
        }),
        t.push({
          id: e,
          name: n.name + " Mix",
          artists: [n.name].concat([...new Set(s.map((e) => mArtist5(e.artist || "")))].slice(0, 3)),
          ids: flow33(r).map((e) => e.id),
          kind: "artist",
        })));
  }
  return t;
}
async function moodMixes35() {
  const e = [],
    t = allSongs().filter((e) => null != en33(e)),
    n = [
      ["mix:chill", "Chill Mix", (e) => en33(e) <= 0.42, "chill songs"],
      ["mix:energy", "Energy Mix", (e) => en33(e) >= 0.62, "high energy songs"],
    ];
  for (const [i, a, s, o] of n) {
    const n = shuffled(t.filter(s)).slice(0, 16),
      r = new Set(n.map((e) => e.id));
    let l = await radioFill35(
      n.map((e) => e.id),
      r,
      12,
    );
    l.length < 6 && online() && (l = l.concat(await searchSongs(o + " " + (topArtists33(1)[0] || ""), 6)));
    let d = clean35(i, n.concat(l));
    d.length < 8 ||
      (d.forEach((e) => {
        (inLib(e.id) || remember(e),
          why35(i, e.id, reasonFor35(e, "Chill Mix" === a ? "Laid-back pick" : "High energy")));
      }),
      (d = "Chill Mix" === a ? d.sort((e, t) => (en33(t) || 0.3) - (en33(e) || 0.3)) : flow33(d)),
      e.push({
        id: i,
        name: a,
        artists: [...new Set(d.map((e) => mArtist5(e.artist || "")))].slice(0, 3),
        ids: d.slice(0, 30).map((e) => e.id),
        kind: "mood",
      }));
  }
  return e;
}
function rewind35() {
  const e = Date.now(),
    t = {};
  for (const n of H7.log) {
    if (n[3]) continue;
    const i = (e - n[1]) / 864e5;
    i < 60 || i > 400 || (t[n[0]] = (t[n[0]] || 0) + 1);
  }
  const n = Object.entries(t)
    .filter(([t, n]) => n >= 3 && !((H7.songs[t] || {}).l > e - 2592e6))
    .sort((e, t) => t[1] - e[1])
    .map((e) => e[0]);
  let i = clean35("mix:rewind", tr35(n)).slice(0, 30);
  return i.length < 6
    ? null
    : (i.forEach((t) => {
        const n = H7.songs[t.id] || {};
        why35("mix:rewind", t.id, n.l ? "Last played " + agoWords(e - n.l) + " ago" : "An old favourite");
      }),
      {
        id: "mix:rewind",
        name: "Repeat Rewind",
        artists: [...new Set(i.map((e) => mArtist5(e.artist || "")))].slice(0, 3),
        ids: i.map((e) => e.id),
        kind: "rewind",
      });
}
function topSongs35() {
  const e = new Date().getFullYear(),
    t = yearTop31(e, "tracks", 60).map((e) => e[0]),
    n = clean35("mix:top", tr35(t)).slice(0, 50);
  return n.length < 8
    ? null
    : (n.forEach((e, t) => why35("mix:top", e.id, "#" + (t + 1) + " this year")),
      {
        id: "mix:top",
        name: "Your Top Songs " + e,
        artists: yearTop31(e, "artists", 3).map((e) => e[0]),
        ids: n.map((e) => e.id),
        kind: "top",
      });
}
async function discoverWeekly35(e) {
  const t = weekKey35();
  if (!e && DW35.week === t && DW35.ids.length >= 10) return;
  let n = [];
  for (let e = 0; e < 3 && n.length < 30; e++)
    try {
      (await crowdPicks29(14)).forEach((e) => {
        (e.why29 && e.why29.known) ||
          trackById(e.id) ||
          n.some((t) => t.id === e.id) ||
          (DW35.prev || []).includes(e.id) ||
          n.push(e);
      });
    } catch (e) {}
  ((n = clean35("mix:weekly", n).slice(0, 30)),
    n.length < 8 ||
      (n.forEach((e) => {
        (remember(e), why35("mix:weekly", e.id, reasonFor35(e, "New to you")));
      }),
      (DW35.prev = DW35.ids.slice(-60)),
      (DW35.week = t),
      (DW35.ids = flow33(n).map((e) => e.id)),
      (DW35.at = Date.now()),
      (DW35.via = [...new Set([].concat(...n.map((e) => (e.why29 && e.why29.via) || [])))].slice(0, 3)),
      save("dweekly35", DW35)));
}
async function daylist35(e) {
  const t = partNow35(),
    n = new Date(),
    i = n.toDateString() + "|" + t;
  if (!e && DL35.key === i && DL35.ids.length) return;
  const a = habits31(n),
    s = { morning: 0.5, afternoon: 0.6, evening: 0.45, late: 0.35 }[t] + 0;
  let o = a.songs
    .slice(0, 30)
    .map((e) => trackById(e[0]) || track31(e[0]))
    .filter(Boolean);
  const r = allSongs().filter((e) => {
    const t = en33(e);
    return null != t && Math.abs(t - s) < 0.18;
  });
  o = o.concat(shuffled(r).slice(0, 12));
  let l = null;
  try {
    l = await weather33();
  } catch (e) {}
  const d = new Set(o.map((e) => e.id)),
    c = await radioFill35(
      shuffled(o).map((e) => e.id),
      d,
      14,
    );
  let m = clean35("mix:daylist", shuffled(o).slice(0, 18).concat(c));
  if (
    (m.length < 6 &&
      online() &&
      (m = m.concat(
        await searchSongs(
          {
            morning: "morning acoustic",
            afternoon: "feel good",
            evening: "evening chill",
            late: "late night",
          }[t] + " songs",
          8,
        ),
      )),
    (m = clean35("mix:daylist", m).slice(0, 30)),
    m.length < 6)
  )
    return;
  m.forEach((e) => {
    (inLib(e.id) || remember(e),
      why35("mix:daylist", e.id, reasonFor35(e, "Fits your " + DAYN33[n.getDay()] + " " + PARTS35[t])));
  });
  const y = m.map(en33).filter((e) => null != e),
    u = y.length ? y.reduce((e, t) => e + t, 0) / y.length : s,
    h = u < 0.35 ? "chill" : u < 0.5 ? "mellow" : u < 0.68 ? "upbeat" : "high energy",
    f = {};
  for (const e of a.artists.slice(0, 4).map((e) => e[0])) {
    const t = await genre35(e);
    t && (f[t] = (f[t] || 0) + 1);
  }
  const p = Object.entries(f).sort((e, t) => t[1] - e[1])[0],
    g = [
      !l || ("rain" !== l.kind && "snow" !== l.kind && "storm" !== l.kind)
        ? l && "clear" === l.kind && l.day && "late" !== t
          ? "sunny"
          : ""
        : { rain: "rainy", snow: "snowy", storm: "stormy" }[l.kind],
      DAYN33[n.getDay()],
      PARTS35[t],
      h,
      p ? p[0].toLowerCase() : "",
    ]
      .filter(Boolean)
      .join(" ");
  (Object.assign(DL35, {
    key: i,
    name: g,
    ids: ("late" === t || "evening" === t
      ? m.sort((e, t) => (en33(t) || s) - (en33(e) || s))
      : flow33(m)
    ).map((e) => e.id),
    at: Date.now(),
    desc: "Your " + DAYN33[n.getDay()] + " " + PARTS35[t] + " — changes through the day",
  }),
    save("daylist35", DL35),
    registerAll35());
  try {
    !document.hidden && $("#homeOut .home7") && renderHome();
  } catch (e) {}
}
(setInterval(() => {
  const e = new Date().toDateString() + "|" + partNow35();
  DL35.key !== e &&
    online() &&
    !DL35.busy &&
    ((DL35.busy = !0),
    daylist35().finally(() => {
      DL35.busy = !1;
    }));
}, 6e4),
  setTimeout(() => {
    (DL35.ids.length && DL35.key === new Date().toDateString() + "|" + partNow35()) ||
      ((DL35.busy = !0),
      daylist35().finally(() => {
        DL35.busy = !1;
      }));
  }, 25e3),
  (refreshMFY34 = async function (e) {
    if (MFY34.running || !online()) return !1;
    MFY34.running = !0;
    try {
      MFY34.mixes.forEach((e) => {
        MX35.prev[e.id] = e.ids.slice(0, 40);
      });
      const t = await dailyMixes35();
      await discoverWeekly35();
      const n = [].concat(
          await artistMixes35(),
          await moodMixes35(),
          [rewind35(), topSongs35()].filter(Boolean),
        ),
        i = t.concat(n);
      (i.length && ((MFY34.mixes = i), (MFY34.at = Date.now()), saveMFY34()), saveMX35(), registerAll35());
      try {
        flushMeta();
      } catch (e) {}
      log("made for you", e || "", i.map((e) => e.name + " " + e.ids.length).join(", "));
      try {
        !document.hidden && $("#homeOut .home7") && renderHome();
      } catch (e) {}
      return !0;
    } catch (e) {
      return (log("made for you failed", e.message), !1);
    } finally {
      MFY34.running = !1;
    }
  }),
  (window.refreshMFY34 = refreshMFY34));
const META35 = () => {
  const e = MFY34.mixes.slice();
  return (
    DW35.ids.length &&
      e.push({
        id: "mix:weekly",
        name: "Discover Weekly",
        ids: DW35.ids,
        artists: DW35.via || [],
        kind: "weekly",
      }),
    DL35.ids.length &&
      e.push({
        id: "mix:daylist",
        name: "daylist • " + DL35.name,
        ids: DL35.ids,
        artists: [],
        kind: "daylist",
      }),
    e
  );
};
function desc35(e) {
  return "daylist" === e.kind
    ? DL35.desc
    : "weekly" === e.kind
      ? "30 songs new to you" +
        (e.artists.length ? ", picked from what fans of " + list30(e.artists.slice(0, 2)) + " play" : "") +
        " · new every Monday"
      : "daily" === e.kind
        ? (e.genre ? e.genre + " · " : "") +
          list30(e.artists.slice(0, 3)) +
          (e.artists.length > 3 ? " and more" : "") +
          " · updated daily"
        : "artist" === e.kind
          ? e.artists[0] + " and artists fans of theirs love · updated daily"
          : "mood" === e.kind
            ? ("Chill Mix" === e.name
                ? "Laid-back songs you love, and more like them"
                : "Your most energetic songs, and more like them") + " · updated daily"
            : "rewind" === e.kind
              ? "Songs you couldn't stop playing a few months ago"
              : "top" === e.kind
                ? "The songs you've played the most this year"
                : mixDesc34(e);
}
function registerAll35() {
  (Object.keys(SMART)
    .filter((e) => /^mix:/.test(e))
    .forEach((e) => {
      (delete SMART[e], delete SMART_INFO[e]);
    }),
    META35().forEach((e) => {
      ((SMART[e.id] = { name: e.name, ids: () => e.ids.filter((t) => trackById(t) && !hidden35(e.id, t)) }),
        (SMART_INFO[e.id] = ["sparkle", desc35(e)]));
    }),
    "undefined" != typeof MIX11 &&
      META35()
        .slice(0, 8)
        .forEach((e, t) => {
          MIX11["mfy" + t] = [e.name, e.id];
        }));
}
registerMixes34 = registerAll35;
const _metaKeep35 = metaKeep;
((metaKeep = function () {
  const e = _metaKeep35.apply(this, arguments);
  return (DW35.ids.forEach((t) => e.add(t)), DL35.ids.forEach((t) => e.add(t)), e);
}),
  registerAll35());
const HUE35 = {
  daily: [190, 300, 30, 140, 260, 0],
  weekly: 160,
  daylist: 20,
  artist: 210,
  mood: 250,
  rewind: 40,
  top: 330,
};
function cover35(e) {
  if ("smart:new" === e) return mixArt34("smart:new");
  const t = META35().find((t) => t.id === e);
  if (!t) return "";
  const n = [];
  for (const e of tr35(t.ids)) {
    const t = e.art || e.thumb;
    if ((t && !n.includes(t) && /^https?:|^data:|^file:|^content:/.test(t) && n.push(t), n.length >= 4))
      break;
  }
  const i = MFY34.mixes.filter((e) => "daily" === e.kind).indexOf(t),
    a = "daily" === t.kind ? HUE35.daily[i % 6] : HUE35[t.kind] || 200,
    s =
      "daily" === t.kind
        ? ["Daily Mix", String(i + 1)]
        : "weekly" === t.kind
          ? ["Discover", "Weekly"]
          : "daylist" === t.kind
            ? ["daylist", ""]
            : "artist" === t.kind
              ? [t.artists[0], "Mix"]
              : "mood" === t.kind
                ? [t.name.replace(/ Mix$/, ""), "Mix"]
                : "rewind" === t.kind
                  ? ["Repeat", "Rewind"]
                  : "top" === t.kind
                    ? ["Top Songs", String(new Date().getFullYear())]
                    : [t.name, ""];
  return `<span class="mixart mfy35 k-${t.kind}" style="--h:${a}">${n.length >= 4 ? `<span class="col35">${n.map((e) => `<i style="background-image:url(&quot;${esc(e)}&quot;)"></i>`).join("")}</span>` : n[0] ? `<span class="col35 one"><i style="background-image:url(&quot;${esc(n[0])}&quot;)"></i></span>` : ""}<b>${esc(s[0])}</b><em class="${s[1].length > 3 ? "long" : ""}">${esc(s[1])}</em></span>`;
}
collCover = ((e) =>
  function (t) {
    return t && /^mix:/.test(t.id)
      ? `<div class="mfycov34">${cover35(t.id)}</div>`
      : e.apply(this, arguments);
  })(collCover);
const PL35 = { id: null, ctx: "", t: 0, dur: 0 },
  mixOfCtx35 = (e) => {
    const t = String(e || "")
      .replace(/^PLAYLIST · /, "")
      .toLowerCase();
    return META35().find((e) => e.name.toLowerCase() === t);
  };
function tiles35() {
  const e = META35(),
    engOf = (e) => MX35.eng[e.id] || 0,
    t = SMART["smart:new"] ? SMART["smart:new"].ids() : [],
    n = [];
  t.length &&
    n.push({
      id: "smart:new",
      name: "New Releases",
      sub: (() => {
        const e = ("undefined" != typeof NR32 ? NR32.items : [])
          .filter((e) => isFol32(e.artist))
          .map((e) => mArtist5(e.artist));
        return e.length ? [...new Set(e)].slice(0, 3).join(", ") : plural(t.length, "new song");
      })(),
    });
  const pick = (t) => e.filter((e) => t.includes(e.kind) && SMART[e.id] && SMART[e.id].ids().length);
  (pick(["weekly"]).forEach((e) => n.push({ id: e.id, name: e.name, sub: "New every Monday" })),
    pick(["daily"])
      .sort((e, t) => engOf(t) - engOf(e))
      .forEach((e) =>
        n.push({
          id: e.id,
          name: e.name,
          sub: (e.genre ? e.genre + " · " : "") + e.artists.slice(0, 2).join(", "),
        }),
      ),
    pick(["rewind"]).forEach((e) => n.push({ id: e.id, name: e.name, sub: "Old favourites" })));
  const i = pick(["artist", "mood", "top"])
    .sort((e, t) => engOf(t) - engOf(e))
    .map((e) => ({
      id: e.id,
      name: e.name,
      sub:
        "artist" === e.kind
          ? "With " + e.artists.slice(1, 3).join(", ")
          : "top" === e.kind
            ? "Your year so far"
            : e.artists.slice(0, 2).join(", "),
    }));
  return {
    main: n,
    more: i,
    day: e.find((e) => "daylist" === e.kind && SMART[e.id] && SMART[e.id].ids().length),
  };
}
setInterval(() => {
  const e = P.cur && P.cur.id;
  if (PL35.id && e !== PL35.id) {
    const e = mixOfCtx35(PL35.ctx);
    if (e) {
      const t = PL35.t >= 30 || (PL35.dur && PL35.t >= 0.6 * PL35.dur);
      if (((MX35.eng[e.id] = (MX35.eng[e.id] || 0) + (t ? 1 : -0.5)), !t && PL35.t < 30)) {
        const t = (MX35.skips[e.id] = MX35.skips[e.id] || {});
        t[PL35.id] = { n: ((t[PL35.id] || {}).n || 0) + 1, at: Date.now() };
      }
      saveMX35();
    }
  }
  e
    ? ((PL35.id = e), (PL35.ctx = P.ctx), (PL35.t = audio.currentTime || 0), (PL35.dur = audio.duration || 0))
    : (PL35.id = null);
}, 1e3);
const tileHTML35 = (e) =>
    `<div class="mix52 mfy34t mfy35t"><button class="mfytap35" data-hpl7="${esc(e.id)}"><span class="mfycov34">${"smart:new" === e.id ? mixArt34(e.id) : cover35(e.id)}</span><span class="t">${esc(e.name)}</span><span class="s">${esc(e.sub)}</span></button><button class="mfyplay35" data-mfyplay="${esc(e.id)}" aria-label="Play ${esc(e.name)}">${ICON.play}</button></div>`,
  _renderHome35 = renderHome;
((renderHome = function () {
  const e = _renderHome35.apply(this, arguments);
  try {
    const t = $("#homeOut .home7");
    if (!t) return e;
    const n = tiles35(),
      i = [...t.querySelectorAll(".label")].find((e) => /^Made for you/.test(e.textContent)),
      a = `${n.day ? `<button class="day35" data-hpl7="mix:daylist"><span class="dcov35">${cover35("mix:daylist")}</span><span class="dm35"><small>YOUR DAYLIST</small><b>${esc(DL35.name)}</b><span>${esc(plural(SMART["mix:daylist"].ids().length, "song"))} · changes through the day</span></span><span class="mfyplay35 big" data-mfyplay="mix:daylist" role="button" aria-label="Play daylist">${ICON.play}</span></button>` : ""}<div class="label">Made for you <button class="r linkbtn" data-mfyall="1">See all</button></div><div class="hscroll51">${n.main.map(tileHTML35).join("")}</div>${n.more.length ? `<div class="label">Your mixes</div><div class="hscroll51">${n.more.map(tileHTML35).join("")}</div>` : ""}`;
    if (i) i.parentElement.innerHTML = a;
    else if (n.main.length || n.day) {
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
}),
  document.addEventListener(
    "click",
    (e) => {
      const t = e.target.closest("[data-mfyplay]");
      if (t) {
        (e.stopPropagation(), e.preventDefault());
        const n = t.dataset.mfyplay,
          i = plById(n);
        return void (
          i &&
          i.ids.length &&
          ((prefs.shuffle = !1),
          savePrefs(),
          playIds(i.ids, 0, "PLAYLIST · " + i.name.toUpperCase()),
          notePlPlayed(n))
        );
      }
      if (e.target.closest("[data-mfyall]")) {
        show("library");
        try {
          $('#libSeg [data-l="playlists"]').click();
        } catch (e) {}
        ((openPl = null), (prefs.libF7 = "made"), renderPlaylists());
      }
    },
    !0,
  ));
const _renderPlPage35 = renderPlaylistPage;
((renderPlaylistPage = function (e) {
  const t = _renderPlPage35.apply(this, arguments);
  if (!/^mix:/.test(openPl)) return t;
  const n = e.querySelector(".plhead7 h1");
  n && n.textContent.length > 24 && n.classList.add("long35");
  const i = MX35.why[openPl] || {};
  e.querySelectorAll("#plList7 .row[data-id]").forEach((e) => {
    const t = e.dataset.id,
      n = e.querySelector(".s");
    n &&
      i[t] &&
      !e.querySelector(".why35") &&
      n.insertAdjacentHTML("beforeend", `<span class="why35"> · ${esc(i[t])}</span>`);
    const a = e.querySelector("[data-menu]");
    a &&
      !e.querySelector("[data-hide35]") &&
      a.insertAdjacentHTML(
        "beforebegin",
        `<button class="ib hide35" data-hide35="${esc(t)}" aria-label="Hide from this mix">${icon7("hide")}</button>`,
      );
  });
  const a = e.querySelector(".plbar7");
  if (
    (a &&
      !a.querySelector("[data-save35]") &&
      a.insertAdjacentHTML(
        "afterbegin",
        `<button class="ib" data-save35="1" aria-label="Save as playlist">${icon7("plAdd")}</button>`,
      ),
    "mix:daylist" === openPl && !e.querySelector(".nr32"))
  ) {
    const t = e.querySelector(".desc7");
    t &&
      t.insertAdjacentHTML(
        "afterend",
        `<div class="nr32"><span>Next change: ${esc({ morning: "this afternoon", afternoon: "this evening", evening: "late tonight", late: "tomorrow morning" }[partNow35()])}</span><button class="btn ghost small" data-day35="now">Refresh</button></div>`,
      );
  }
  if ("mix:weekly" === openPl && !e.querySelector(".nr32")) {
    const t = e.querySelector(".desc7");
    t &&
      t.insertAdjacentHTML(
        "afterend",
        '<div class="nr32"><span>Next Discover Weekly: Monday 6 AM</span></div>',
      );
  }
  return t;
}),
  document.addEventListener(
    "click",
    async (e) => {
      const t = e.target.closest("[data-hide35]");
      if (t) {
        e.stopPropagation();
        const n = t.dataset.hide35,
          i = openPl;
        return (
          ((MX35.hidden[i] = MX35.hidden[i] || {})[n] = Date.now()),
          saveMX35(),
          toast("Hidden from this mix — it won't come back here", 2200),
          void renderPlaylists()
        );
      }
      if (e.target.closest("[data-save35]")) {
        e.stopPropagation();
        const t = plById(openPl);
        if (!t) return;
        const n =
            t.name.replace(/^daylist • /, "daylist: ") +
            " (" +
            new Date().toLocaleDateString([], { month: "short", day: "numeric" }) +
            ")",
          i = newPlaylist(n);
        return void (
          i && ((i.ids = t.ids.slice()), savePl(), toast("Saved as “" + n + "” in Your Library", 2600))
        );
      }
      e.target.closest("[data-day35='now']") && (e.stopPropagation(), await daylist35(!0), renderPlaylists());
    },
    !0,
  ));
const _req35 = djRequest;
((djRequest = async function (e, t) {
  const n = clean30(e).replace(/ \?/g, "").replace(/'/g, "");
  if (
    /^(play|put on|start|shuffle)?\s*(my )?(daylist|discover weekly|daily mix \d|repeat rewind|chill mix|energy mix|top songs( \d{4})?|.+ mix)$/.test(
      n,
    ) &&
    !/^(play )?(a |some )?(mix of|mix)$/.test(n)
  ) {
    const t = n.replace(/^(play|put on|start|shuffle)\s*/, "").replace(/^my\s+/, ""),
      i = META35().find(
        (e) =>
          e.name.toLowerCase() === t ||
          ("daylist" === t && "daylist" === e.kind) ||
          (/^top songs/.test(t) && "top" === e.kind),
      );
    if (i && SMART[i.id] && SMART[i.id].ids().length)
      return (
        chatAdd30("me", e),
        (CHAT30.userAt = Date.now()),
        DJ.on && djStop(!0),
        playIds(SMART[i.id].ids(), 0, "PLAYLIST · " + i.name.toUpperCase()),
        reply30("Here's your " + i.name.replace(/^daylist • /, "daylist: ") + ".")
      );
  }
  return _req35.apply(this, arguments);
}),
  (window.djRequest = djRequest));
