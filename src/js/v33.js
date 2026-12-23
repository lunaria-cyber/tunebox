const FB33 = Object.assign({ parts: {} }, load("djFb33", {})),
  MEM33 = Object.assign({ no: [], yes: [], days: {}, notes: [] }, load("djMem33", {})),
  SES33 = {
    energy: 0,
    lastSeg: 0,
    segDay: "",
    weather: null,
    wAt: 0,
    out: "",
    outAt: 0,
    said: {},
    pendingSeg: null,
  },
  KEY33 = load("key33", {}),
  saveFb33 = () => save("djFb33", { parts: FB33.parts }),
  saveMem33 = () => save("djMem33", MEM33),
  dp33 = () => ("function" == typeof dayPart ? dayPart() : "day"),
  fbPart33 = () => (FB33.parts[dp33()] = FB33.parts[dp33()] || { types: {}, e: 0 }),
  DAYN33 = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"],
  on33 = (e) => !1 !== prefs[e];
function en33(e) {
  if (!e) return null;
  const t = e.altOf || e.id,
    n = moods[t];
  if (n && n.e >= 0) return n.e;
  const s = (n && n.bpm) || (TRX19[t] && TRX19[t].bpm);
  return s ? Math.max(0, Math.min(1, (s - 70) / 90)) : null;
}
const bpm33 = (e) => {
  const t = e && (e.altOf || e.id);
  return (t && ((moods[t] && moods[t].bpm) || (TRX19[t] && TRX19[t].bpm))) || 0;
};
function introWin33(e) {
  const t = e && (e.altOf || e.id),
    n = t && TRX19[t];
  if (!n || !n.head || null == n.med) return null;
  const s = n.head,
    a = n.med - 4;
  for (let e = 1; e < s.length - 1; e++)
    if (null != s[e] && s[e] >= a && null != s[e + 1] && s[e + 1] >= a) return e >= 4 ? e - 0.4 : 0;
  return null;
}
const KS_MAJ33 = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88],
  KS_MIN33 = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17],
  KCH33 = { an: null, buf: null, id: null, chroma: null, n: 0 };
function corr33(e, t, n) {
  const y = (e) => t[(e - n + 12) % 12];
  let s = 0,
    a = 0;
  for (let n = 0; n < 12; n++) ((s += e[n]), (a += t[n]));
  ((s /= 12), (a /= 12));
  let o = 0,
    r = 0,
    i = 0;
  for (let t = 0; t < 12; t++) {
    const n = e[t] - s,
      l = y(t) - a;
    ((o += n * l), (r += n * n), (i += l * l));
  }
  return r && i ? o / Math.sqrt(r * i) : 0;
}
function keyOf33(e) {
  let t = null;
  for (let n = 0; n < 12; n++)
    for (const [s, a] of [
      ["maj", KS_MAJ33],
      ["min", KS_MIN33],
    ]) {
      const o = corr33(e, a, n);
      (!t || o > t.r) && (t = { k: n, m: s, r: o });
    }
  return t;
}
((window.keyOf33 = keyOf33),
  setInterval(() => {
    try {
      if (!ENG.enhanced || !ENG.ctx || !ENG.bus || audio.paused || !P.cur || P.cur.live) return;
      const e = P.cur.altOf || P.cur.id;
      if (KEY33[e]) return;
      (KCH33.an ||
        ((KCH33.an = ENG.ctx.createAnalyser()),
        (KCH33.an.fftSize = 8192),
        (KCH33.an.smoothingTimeConstant = 0),
        ENG.bus.connect(KCH33.an),
        (KCH33.buf = new Float32Array(KCH33.an.frequencyBinCount))),
        KCH33.id !== e && ((KCH33.id = e), (KCH33.chroma = new Float64Array(12)), (KCH33.n = 0)),
        KCH33.an.getFloatFrequencyData(KCH33.buf));
      const t = ENG.ctx.sampleRate / KCH33.an.fftSize;
      let n = 0;
      for (let e = Math.ceil(100 / t); e < KCH33.buf.length && e * t < 2200; e++) {
        const s = KCH33.buf[e];
        if (!isFinite(s)) continue;
        const a = Math.pow(10, s / 10),
          o = (((Math.round(12 * Math.log2((e * t) / 440)) + 9) % 12) + 12) % 12;
        ((KCH33.chroma[o] += a), (n += a));
      }
      if ((n > 1e-9 && KCH33.n++, 90 === KCH33.n)) {
        const t = keyOf33(KCH33.chroma);
        if (t && t.r > 0.45) {
          KEY33[e] = { k: t.k, m: t.m };
          const n = Object.keys(KEY33);
          (n.length > 1500 && n.slice(0, 300).forEach((e) => delete KEY33[e]), save("key33", KEY33));
        }
      }
    } catch (e) {}
  }, 500));
const NOTE33 = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
function camelot33(e) {
  const t = e && KEY33[e.altOf || e.id];
  return t
    ? {
        n: ((((7 * ("min" === t.m ? (t.k + 3) % 12 : t.k)) % 12) + 7) % 12) + 1,
        l: "min" === t.m ? "A" : "B",
        name: NOTE33[t.k] + ("min" === t.m ? "m" : ""),
      }
    : null;
}
function keysFit33(e, t) {
  const n = camelot33(e),
    s = camelot33(t);
  return n && s
    ? n.n === s.n || (1 === Math.min((n.n - s.n + 12) % 12, (s.n - n.n + 12) % 12) && n.l === s.l)
    : null;
}
function target33() {
  const e = DJ.startedAt33 ? (Date.now() - DJ.startedAt33) / 6e4 : 99,
    t = e < 8 ? -0.12 : e < 20 ? -0.04 : 0,
    n = MEM33.days[new Date().getDay()],
    s = (n && ACT33[n]) || 0,
    a = SES33.weather,
    o = a
      ? "rain" === a.kind || "snow" === a.kind || "storm" === a.kind
        ? -0.08
        : "clear" === a.kind && a.day
          ? 0.05
          : 0
      : 0,
    r = "undefined" != typeof DRIVE11 && DRIVE11.on ? 0.06 : 0;
  return Math.max(
    0.1,
    Math.min(0.95, 0.52 + t + SES33.energy + (fbPart33().e || 0) + s + (on33("djContext33") ? o : 0) + r),
  );
}
function flow33(e, t) {
  if (e.length < 3) return e;
  const n = e.map(en33),
    s = n.filter((e) => null != e);
  let a = e.slice();
  if (s.length >= Math.ceil(e.length / 2)) {
    const t = s.slice().sort((e, t) => e - t)[Math.floor(s.length / 2)],
      o = e.map((e, s) => ({ t: e, e: null == n[s] ? t : n[s] })).sort((e, t) => e.e - t.e),
      r = o.length,
      i = o[r - 1],
      l = o[r - 2];
    a = o
      .slice(0, r - 2)
      .map((e) => e.t)
      .concat([i.t, l.t]);
  }
  const cost = (e, t) => {
    if (!e || !t) return 0;
    const n = keysFit33(e, t),
      s = bpm33(e),
      a = bpm33(t);
    return (!1 === n ? 1 : 0) + (s && a ? Math.min(1, Math.abs(s - a) / 25) : 0.3);
  };
  for (let e = 0; e < 2; e++)
    for (let e = 0; e < a.length - 1; e++) {
      const n = a[e - 1] || t,
        s = a[e],
        o = a[e + 1],
        r = a[e + 2],
        i = en33(s),
        l = en33(o);
      (null != i && null != l && Math.abs(i - l) > 0.12) ||
        (cost(n, o) + cost(o, s) + cost(s, r) + 0.05 < cost(n, s) + cost(s, o) + cost(o, r) &&
          ((a[e] = o), (a[e + 1] = s)));
    }
  return a;
}
((window.keysFit33 = keysFit33), (window.camelot33 = camelot33), (window.flow33 = flow33));
const ACT33 = {
    gym: 0.25,
    workout: 0.25,
    run: 0.28,
    running: 0.28,
    party: 0.22,
    cleaning: 0.12,
    study: -0.2,
    focus: -0.18,
    work: -0.08,
    chill: -0.18,
    relax: -0.2,
    sleep: -0.3,
    date: -0.1,
    "date night": -0.1,
    yoga: -0.22,
    cardio: 0.25,
    leg: 0.25,
  },
  GENRE33 = {
    pop: 132,
    "hip hop": 116,
    rap: 116,
    "hip-hop": 116,
    rock: 152,
    dance: 113,
    edm: 113,
    electronic: 106,
    electro: 106,
    "r&b": 165,
    rnb: 165,
    alternative: 85,
    indie: 85,
    jazz: 129,
    classical: 98,
    metal: 464,
    reggae: 144,
    country: 84,
    latin: 197,
    reggaeton: 197,
    blues: 153,
    soul: 169,
    funk: 169,
    folk: 466,
    kids: 95,
    "k-pop": 16,
    kpop: 16,
    asian: 16,
    african: 2,
    afrobeats: 2,
    brazilian: 75,
  },
  GB33 = { set: new Set(), at: 0 };
async function loadGenreBlocks33() {
  const e = new Set();
  for (const t of MEM33.no) {
    const n = GENRE33[t];
    if (n)
      try {
        const t = await dz29("/genre/" + n + "/artists", 14);
        ((t && t.data) || []).forEach((t) => e.add(ak29(t.name)));
      } catch (e) {
        log("genre block", t, e.message);
      }
  }
  ((GB33.set = e), (GB33.at = Date.now()));
}
setTimeout(() => {
  MEM33.no.length && loadGenreBlocks33();
}, 12e3);
const blocked33 = (e) =>
    e && GB33.set.has(ak29(e.artist || "")) && !(djTaste.loveA || {})[ak29(e.artist || "")],
  _buildSet33 = buildSet;
async function weather33(e) {
  if (!on33("djContext33")) return null;
  if (!e && SES33.weather && Date.now() - SES33.wAt < 27e5) return SES33.weather;
  if (!online()) return SES33.weather;
  try {
    let e = "undefined" != typeof radioLoc && radioLoc && null != radioLoc.lat ? radioLoc : SES33.loc;
    if ((e || ((e = await withTimeout(ipLocation(), 9e3, "location")), (SES33.loc = e)), !e || null == e.lat))
      return null;
    const t = "US" === (e.cc || "").toUpperCase() || /-US$/.test(navigator.language || ""),
      n = await withTimeout(
        getJSON(
          "https://api.open-meteo.com/v1/forecast?latitude=" +
            (+e.lat).toFixed(3) +
            "&longitude=" +
            (+e.lon).toFixed(3) +
            "&current=temperature_2m,weather_code,is_day&temperature_unit=" +
            (t ? "fahrenheit" : "celsius"),
        ),
        9e3,
        "weather",
      ),
      s = n && n.current;
    if (!s) return null;
    const a = +s.weather_code,
      o =
        a >= 95
          ? "storm"
          : (a >= 71 && a <= 77) || 85 === a || 86 === a
            ? "snow"
            : (a >= 51 && a <= 67) || (a >= 80 && a <= 82)
              ? "rain"
              : 45 === a || 48 === a
                ? "fog"
                : a <= 1
                  ? "clear"
                  : "cloudy",
      r = Math.round(s.temperature_2m),
      i = t ? r >= 82 : r >= 28,
      l = t ? r <= 35 : r <= 2;
    return (
      (SES33.weather = {
        kind: o,
        temp: r,
        unit: t ? "°F" : "°C",
        hot: i,
        cold: l,
        day: !!s.is_day,
        city: e.city || "",
      }),
      (SES33.wAt = Date.now()),
      SES33.weather
    );
  } catch (e) {
    return (log("weather", e.message), SES33.weather);
  }
}
function weatherWords33(e, t) {
  if (!e) return "";
  const n = t
    ? {
        rain: "lluvioso",
        snow: "con nieve",
        storm: "con tormenta",
        fog: "con niebla",
        clear: e.day ? "soleado" : "despejado",
        cloudy: "nublado",
      }[e.kind]
    : {
        rain: "rainy",
        snow: "snowy",
        storm: "stormy",
        fog: "foggy",
        clear: e.day ? "sunny" : "clear",
        cloudy: "cloudy",
      }[e.kind];
  return t
    ? "un día " + n + ", " + e.temp + " grados" + (e.city ? " en " + e.city : "")
    : e.temp + " degrees and " + n + (e.city ? " in " + e.city : "");
}
((buildSet = async function (e, t) {
  const n = await _buildSet33.apply(this, arguments);
  if (!n || !n.tracks) return n;
  if ("request" !== e && "similar" !== e) {
    let t = n.tracks.filter((e) => !blocked33(e));
    const s = target33(),
      a = t.filter((e) => {
        const t = en33(e);
        return null == t || Math.abs(t - s) <= 0.33;
      });
    a.length >= Math.min(4, t.length) &&
      !/^(yourYear|lastYear|allTime|habit|loves33|blend33)$/.test(e) &&
      (t = a);
    const o = P.queue[P.queue.length - 1];
    if (((n.tracks = flow33(t.length ? t : n.tracks, o)), !n.tracks.length)) return null;
  }
  return n;
}),
  (window.buildSet = buildSet),
  (window.weather33 = weather33),
  (EN.sets.weather33 = [
    "It's {req} — so here's something to match the weather.",
    "Weather check: {req}. I've got just the songs for it.",
    "With {req} out there, this set fits right in.",
  ]),
  (ES.sets.weather33 = [
    "Hoy está {req}: aquí va música para el clima.",
    "{req} — tengo las canciones perfectas.",
  ]));
const WQ33 = {
  rain: ["rainy day songs", "cozy rainy day indie"],
  snow: ["cozy winter songs", "warm acoustic songs"],
  storm: ["moody dark songs", "atmospheric rock"],
  fog: ["atmospheric chill songs", "dreamy indie"],
  clear: ["feel good sunny day songs", "summer hits"],
  cloudy: ["mellow indie songs", "laid back songs"],
};
((SETS.weather33 = {
  title: () => {
    const e = SES33.weather,
      t = isEs();
    return e
      ? t
        ? {
            rain: "Día de lluvia",
            snow: "Día de nieve",
            storm: "Tormenta",
            fog: "Niebla",
            clear: "Día soleado",
            cloudy: "Día nublado",
          }[e.kind]
        : {
            rain: "Rainy day",
            snow: "Snow day",
            storm: "Stormy weather",
            fog: "Foggy day",
            clear: e.day ? (e.hot ? "Hot one out there" : "Sunshine set") : "Clear night",
            cloudy: "Grey-sky set",
          }[e.kind]
      : t
        ? "Para el clima"
        : "For the weather";
  },
  net: !0,
  build: async (e) => {
    const t = await weather33();
    if (!t) return [];
    e.req = weatherWords33(t, isEs());
    const n = {
        rain: [0, 0.5],
        snow: [0, 0.5],
        storm: [0.2, 0.7],
        fog: [0, 0.45],
        clear: [0.5, 1],
        cloudy: [0.2, 0.6],
      }[t.kind],
      s = shuffled(
        allSongs().filter((e) => okTrack(e) && moods[e.id] && moods[e.id].e >= n[0] && moods[e.id].e <= n[1]),
      ).slice(0, 3),
      a = await searchSongs(pick(WQ33[t.kind]), 6);
    return shuffled(s.concat(a.filter((e) => !s.some((t) => t.id === e.id)))).slice(0, 7);
  },
}),
  (EN.sets.drive33 = [
    "Eyes on the road — I'll handle the music. Here's a driving set.",
    "Road trip mode. Windows down, volume up.",
  ]),
  (ES.sets.drive33 = ["Ojos en la carretera, yo me encargo de la música.", "Modo viaje por carretera."]),
  (SETS.drive33 = {
    title: () => (isEs() ? "Para manejar" : "Driving set"),
    build: async () => {
      const e = shuffled(
          allSongs().filter(
            (e) =>
              okTrack(e) && (liked.has(e.id) || (e.plays || 0) >= 3) && (null == en33(e) || en33(e) >= 0.45),
          ),
        ).slice(0, 4),
        t = online()
          ? await searchSongs(pick(["road trip songs", "driving songs classic", "highway anthems"]), 5)
          : [];
      return shuffled(e.concat(t)).slice(0, 7);
    },
  }),
  (EN.sets.day33 = ["It's {req} — let's make it count.", "Happy {req}. I know what this calls for."]),
  (ES.sets.day33 = ["Hoy toca {req}. ¡Vamos!"]));
const ACTQ33 = {
  gym: "gym workout songs",
  workout: "workout songs",
  run: "running songs 170 bpm",
  running: "running songs",
  party: "party hits",
  cleaning: "upbeat cleaning songs",
  study: "study music focus",
  focus: "deep focus music",
  work: "music for work",
  chill: "chill songs",
  relax: "relaxing songs",
  sleep: "sleep music calm",
  date: "romantic songs",
  "date night": "date night r&b",
  yoga: "yoga music calm",
  cardio: "cardio workout songs",
  leg: "gym hype songs",
};
((SETS.day33 = {
  title: () => {
    const e = MEM33.days[new Date().getDay()] || "";
    return isEs() ? "Día de " + e : e.replace(/^\w/, (e) => e.toUpperCase()) + " day";
  },
  net: !0,
  build: async (e) => {
    const t = MEM33.days[new Date().getDay()];
    if (!t) return [];
    e.req = isEs() ? t : t + " day";
    const n =
        (ACT33[t] || 0) >= 0.1 ? (e) => (en33(e) || 0) >= 0.55 : (e) => null != en33(e) && en33(e) <= 0.45,
      s = shuffled(allSongs().filter((e) => okTrack(e) && n(e))).slice(0, 3);
    return shuffled(s.concat(await searchSongs(ACTQ33[t] || t + " songs", 5))).slice(0, 7);
  },
}),
  (EN.sets.loves33 = [
    "You told me you love {req} — so here's some.",
    "A little {req}, because you asked me to remember.",
  ]),
  (ES.sets.loves33 = ["Me dijiste que te encanta {req}, así que aquí va."]),
  (SETS.loves33 = {
    title: (e) => (isEs() ? "Lo que te encanta: " : "You love: ") + (e.req || ""),
    net: !0,
    build: async (e) => {
      const t = pick(MEM33.yes);
      return t ? ((e.req = t), searchSongs(t + (/(songs|music|hits)$/.test(t) ? "" : " songs"), 7)) : [];
    },
  }),
  (EN.sets.blend33 = [
    "This one's a blend for {req} — a little of everyone's taste.",
    "Blend time: {req}. Something for everybody.",
  ]),
  (ES.sets.blend33 = ["Una mezcla para {req}: un poco del gusto de todos."]));
const JAMT33 = { guests: {}, sent: 0 };
function topArtists33(e) {
  try {
    return Object.values(profile29())
      .filter((e) => e.w > 0.3)
      .sort((e, t) => t.w - e.w)
      .slice(0, e)
      .map((e) => e.name);
  } catch (t) {
    return djTopArtists(e);
  }
}
SETS.blend33 = {
  title: () => (isEs() ? "Mezcla para todos" : "Blend for everyone"),
  net: !0,
  build: async (e) => {
    const t = Object.values(JAMT33.guests).filter((e) => Date.now() - e.at < 36e5 && e.artists.length);
    if (!t.length) return [];
    const n = topArtists33(6),
      s = [n].concat(t.map((e) => e.artists)),
      a = [];
    for (let e = 0; e < 3; e++)
      s.forEach((t) => {
        t[e] && !a.some((n) => same29(n, t[e])) && a.push(t[e]);
      });
    const o = n.filter((e) => t.some((t) => t.artists.some((t) => same29(e, t))));
    e.req = list30(
      [isEs() ? "ti" : "you"].concat(t.map((e) => e.name || (isEs() ? "tu amigo" : "your friend"))),
    );
    let r = [];
    for (const e of (o.length ? o : []).concat(a).slice(0, 5)) {
      const t = (await searchSongs(e, 3)).filter((t) => same29(t.artist, e))[0];
      t && !r.some((e) => e.id === t.id) && r.push(t);
    }
    try {
      r = r.concat(await crowdPicks29(4, { seeds: a.slice(0, 4) }));
    } catch (e) {}
    return shuffled(r).slice(0, 8);
  },
};
const _nextSetType33 = nextSetType;
nextSetType = function () {
  let e = _nextSetType33.apply(this, arguments);
  const t = fbPart33().types || {};
  e && (t[e] || 0) <= -2 && Math.random() < 0.85 && (e = _nextSetType33.apply(this, arguments));
  const n = DJ.lastTypes.slice(-3),
    s = Math.random();
  return "undefined" != typeof JAM17 &&
    "host" === JAM17.role &&
    Object.values(JAMT33.guests).some((e) => Date.now() - e.at < 36e5) &&
    !n.includes("blend33") &&
    s < 0.6
    ? "blend33"
    : MEM33.days[new Date().getDay()] && !DJ.lastTypes.includes("day33") && s < 0.5
      ? "day33"
      : "undefined" != typeof DRIVE11 && DRIVE11.on && !n.includes("drive33") && s < 0.3
        ? "drive33"
        : on33("djContext33") && SES33.weather && !DJ.lastTypes.slice(-6).includes("weather33") && s < 0.14
          ? "weather33"
          : MEM33.yes.length && !n.includes("loves33") && s > 0.86
            ? "loves33"
            : e;
};
const SEGD33 = load("djSeg33", { otd: {}, told: {} });
async function onThisDay33() {
  const e = new Date(),
    t = e.getMonth() + 1 + "-" + e.getDate();
  if (SEGD33.otd.k !== t)
    try {
      const n = String(e.getMonth() + 1).padStart(2, "0"),
        s = String(e.getDate()).padStart(2, "0"),
        a = await withTimeout(
          getJSON("https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/events/" + n + "/" + s),
          9e3,
          "on this day",
        ),
        o = ((a && a.events) || [])
          .filter((e) =>
            /\b(album|band|singer|song|rapper|musician|concert|single|recorded|Grammy|Beatles|Billboard|music|rock and roll|guitarist|orchestra|record label)\b/i.test(
              e.text || "",
            ),
          )
          .map((e) => ({
            y: e.year,
            t: String(e.text)
              .replace(/\s*\([^)]*\)/g, "")
              .trim(),
          }))
          .filter((e) => e.t.length < 220);
      ((SEGD33.otd = { k: t, list: o.slice(0, 12) }), save("djSeg33", SEGD33));
    } catch (s) {
      (log("on this day", s.message), (SEGD33.otd = { k: t, list: [] }));
    }
  const n = (SEGD33.otd.list || []).filter((e) => !SEGD33.told["otd" + t + e.y]);
  if (!n.length) return null;
  const s = pick(n);
  return (
    (SEGD33.told["otd" + t + s.y] = Date.now()),
    save("djSeg33", SEGD33),
    "On this day in " + s.y + ": " + s.t.replace(/\.$/, "") + "."
  );
}
function newRelSeg33() {
  if ("undefined" == typeof NR32) return null;
  const e = NR32.items.find((e) => e.yours && Date.now() - e.added < 1296e5 && !SEGD33.told["nr" + e.id]);
  return e
    ? ((SEGD33.told["nr" + e.id] = Date.now()),
      save("djSeg33", SEGD33),
      isEs()
        ? "Atención: " +
          mArtist5(e.artist) +
          " acaba de sacar «" +
          ctitle5(e.title, e.artist) +
          "». Ya está en tus Novedades."
        : pick([
            "Heads up — " +
              mArtist5(e.artist) +
              " just dropped “" +
              ctitle5(e.title, e.artist) +
              "”. It's waiting in your New Releases.",
            "New music alert: “" +
              ctitle5(e.title, e.artist) +
              "” from " +
              mArtist5(e.artist) +
              " is out now. I put it in your New Releases.",
          ]))
    : null;
}
async function artistStory33(e) {
  const t = e && mArtist5(e.artist || "");
  if (!t || (SEGD33.told["as" + ak29(t)] && Date.now() - SEGD33.told["as" + ak29(t)] < 2592e6)) return null;
  const n = await wiki30(t, !0).catch(() => null);
  if (!n || !n.extract) return null;
  const s = (
      String(n.extract)
        .replace(/\s*\([^)]*\)/g, "")
        .match(/[^.!?]+[.!?]+/g) || []
    )
      .map((e) => e.trim())
      .filter((e) => e.length > 30 && e.length < 220),
    a = s[1] || s[0];
  return a
    ? ((SEGD33.told["as" + ak29(t)] = Date.now()),
      save("djSeg33", SEGD33),
      (isEs()
        ? "Un dato sobre " + t + ": "
        : pick(["Quick story about " + t + ": ", "Here's something about " + t + ": ", "Did you know? "])) +
        a)
    : null;
}
async function weatherSeg33() {
  const e = await weather33();
  return !e || Date.now() - (SES33.said.w || 0) < 72e5
    ? null
    : ((SES33.said.w = Date.now()),
      isEs()
        ? "Ahora mismo: " + weatherWords33(e, !0) + "."
        : pick([
            "Right now it's " + weatherWords33(e) + ".",
            "Weather check: " +
              weatherWords33(e) +
              "." +
              ("rain" === e.kind
                ? " Good day to stay in with some music."
                : e.cold
                  ? " Bundle up."
                  : e.hot
                    ? " Stay cool out there."
                    : ""),
          ]));
}
function daySeg33() {
  const e = MEM33.days[new Date().getDay()],
    t = new Date().toDateString();
  return e && SES33.said.day !== t
    ? ((SES33.said.day = t),
      isEs()
        ? "Hoy es " + DAYN33[new Date().getDay()] + ": día de " + e + ". ¡Vamos!"
        : "It's " +
          DAYN33[new Date().getDay()].replace(/^\w/, (e) => e.toUpperCase()) +
          " — " +
          e +
          " day. Let's get it.")
    : null;
}
async function pickSeg33(e) {
  if (!on33("djSegments33") || "short" === prefs.djTalk) return null;
  if (!(Date.now() - SES33.lastSeg > 9e5)) return null;
  const t = [daySeg33, newRelSeg33],
    n = shuffled([
      () => onThisDay33(),
      () => artistStory33(e),
      () => weatherSeg33(),
      () => ("function" == typeof statLine31 ? statLine31(e) : null),
    ]);
  for (const e of t.concat(n)) {
    const t = await Promise.resolve(e()).catch(() => null);
    if (t) return ((SES33.lastSeg = Date.now()), t);
  }
  return null;
}
const _onDjTrack33 = onDjTrack;
onDjTrack = async function (e) {
  const t = DJ.meta.get(e);
  if (t && t.first && !t.quiet && Math.random() < 0.55) {
    const t = await pickSeg33(e).catch(() => null);
    t && (SES33.pendingSeg = t);
  }
  return _onDjTrack33.apply(this, arguments);
};
const sentences33 = (e) =>
  (String(e).match(/[^.!?]+[.!?]+["”]?|[^.!?]+$/g) || [e]).map((e) => e.trim()).filter(Boolean);
function fit33(e, t) {
  const n = (prefs.djRate || 1) * (persona().rate || 1) * 15,
    s = Math.max(2.5, t + 1.2) * n;
  if (e.length <= s) return e;
  const a = sentences33(e);
  let o = "";
  for (const e of a) {
    if ((o + " " + e).trim().length > s && o) break;
    o = (o + " " + e).trim();
  }
  return o || a[0];
}
window.fit33 = fit33;
const _djSay33 = djSay;
async function fb33(e) {
  const t = fbPart33(),
    n = DJ.set,
    s = isEs();
  if ("vibe" === e)
    return (
      n && (t.types[n.type] = (t.types[n.type] || 0) - 1),
      saveFb33(),
      chatAdd30("dj", s ? "Entendido, cambio la onda." : "Got it — switching the vibe."),
      djSwitch()
    );
  if ("more" === e) {
    if ((n && ((t.types[n.type] = (t.types[n.type] || 0) + 1), saveFb33()), P.cur && P.cur.artist)) {
      const e = artistKey(P.cur);
      ((djTaste.loveA[e] = (djTaste.loveA[e] || 0) + 1), saveTaste());
    }
    return runReq30("more like this");
  }
  const a = "slow" === e;
  if (
    ((SES33.energy = Math.max(-0.35, Math.min(0.35, SES33.energy + (a ? 0.18 : -0.18)))),
    (t.e = Math.max(-0.25, Math.min(0.25, (t.e || 0) + (a ? 0.06 : -0.06)))),
    saveFb33(),
    !DJ.on)
  )
    return (
      reply30(
        a
          ? s
            ? "¡Con energía! Arranco el DJ."
            : "On it — starting the DJ with more energy."
          : s
            ? "Algo más tranquilo. Arranco el DJ."
            : "Something calmer — starting the DJ.",
      ),
      djStart()
    );
  const avgE = (e) => {
      const t = e.map(en33).filter((e) => null != e);
      return t.length && t.length >= e.length / 2 ? t.reduce((e, t) => e + t, 0) / t.length : null;
    },
    o = avgE(P.queue.slice(P.idx, P.idx + 4).filter(Boolean)) ?? 0.5;
  let r = null,
    i = -1e9;
  for (let e = 0; e < 5; e++) {
    const e = await makeSet();
    if (!e) continue;
    const t = avgE(e.tracks),
      n = null == t ? -1 : a ? t - o : o - t;
    if ((n > i && ((i = n), (r = e)), n > 0.1)) break;
  }
  if (r) {
    target33();
    const e = r.tracks.filter((e) => {
      const t = en33(e);
      return null == t || (a ? t >= o - 0.05 : t <= o + 0.05);
    });
    e.length >= 3 && (r.tracks = flow33(e));
  }
  if (r && DJ.on) {
    (P.queue.splice(P.idx + 1), enqueueSet(r, !1, ""));
    const e = DJ.meta.get(r.tracks[0]);
    (e && (e.quiet = !0),
      reply30(
        a
          ? s
            ? "¡Subimos la energía!"
            : pick(["Picking it up!", "Turning up the energy.", "Say less — more energy coming."])
          : s
            ? "Bajamos un poco."
            : pick([
                "Bringing it down a notch.",
                "Slowing it down for you.",
                "Easing off — something calmer.",
              ]),
      ),
      next(!1, 0, !0));
  }
}
((djSay = function (e, t) {
  ((t = t || {}),
    e &&
      SES33.pendingSeg &&
      ((e = SES33.pendingSeg + " " + e), (SES33.pendingSeg = null), (t = Object.assign({}, t, { seg: !0 }))));
  let n = null;
  if (
    (e &&
      on33("djTalkOver33") &&
      DJ.on &&
      P.cur &&
      DJ.meta.has(P.cur) &&
      (audio.currentTime || 0) < 4 &&
      !t.full &&
      ((n = introWin33(P.cur)),
      null != n && n >= 4 && !t.seg && (e = fit33(e, n - (audio.currentTime || 0)))),
    e && "undefined" != typeof DRIVE11 && DRIVE11.on && !t.full && (e = sentences33(e).slice(0, 2).join(" ")),
    e && "undefined" != typeof JAM17 && "host" === JAM17.role && !t.noJam)
  )
    try {
      bcast17("djsay", { text: String(e).slice(0, 400), dj: persona().name });
    } catch (e) {}
  const s = _djSay33.call(this, e, t);
  return (
    null != n &&
      n >= 4 &&
      setTimeout(() => {
        if (DJ.speaking && DJ.ducked) {
          const e = Math.min(DJ.baseVol || 1, 0.5);
          "undefined" != typeof fadeBusy && fadeBusy ? ENG.setVol(e) : rampVol(ENG.vol, e, 260);
        }
      }, 420),
    s
  );
}),
  (window.fb33 = fb33));
const FBRX33 = [
  [
    /^(not (this|feeling this|feelin this) vibe|not this vibe|wrong vibe|change the vibe|nah,? not this|not feeling (this|it)|no me gusta esta onda|cambia la onda)$/,
    "vibe",
  ],
  [/^(more like this|more of this|i like this vibe|keep this vibe|m[aá]s como esta)$/, "more"],
  [
    /^(too slow|pick it up|more energy|speed (it|things) up|faster|turn it up|wake me up|m[aá]s energ[ií]a|m[aá]s r[aá]pido)$/,
    "slow",
  ],
  [
    /^(too fast|too much|calm (it )?down|slow it down|less energy|chill (it )?out|tone it down|m[aá]s tranquil[oa]|m[aá]s lento)$/,
    "fast",
  ],
];
function canonGenre33(e) {
  return (
    (e = String(e || "")
      .toLowerCase()
      .replace(/\bmusic\b|\bsongs?\b/g, "")
      .trim()),
    GENRE33[e] ? e : null
  );
}
function parseMem33(e) {
  let t;
  if (
    (t =
      /^(?:(?:please )?remember(?: that)?|note(?: that)?|keep in mind(?: that)?|fyi|just so you know)?\s*i (?:really |honestly |just )?(hate|dont like|do not like|cant stand|dislike|am not into|m not into|dont want|never want)\s+(?:to hear\s+)?(?:any\s+)?(.+?)(?: music| songs)?$/.exec(
        e,
      ))
  )
    return { k: "no", x: t[2] };
  if (
    (t =
      /^(?:(?:please )?remember(?: that)?|note(?: that)?)?\s*i (?:really |absolutely )?(love|adore|am into|m into|really like|like)\s+(.+?)$/.exec(
        e,
      )) &&
    !/\b(this|it|that)\b/.test(t[2])
  )
    return { k: "yes", x: t[2] };
  const n = DAYN33.findIndex((t) => new RegExp("\\b" + t + "s?\\b").test(e));
  return n >= 0 &&
    ((t = /\b(?:is|are)\s+(?:my\s+)?([a-z ]+?)\s+days?$/.exec(e)) ||
      (t =
        /\bi\s+(?:usually |always )?(?:go to the |hit the |do |go )?(gym|work out|workout|run|go running|study|party|clean|do yoga|relax|chill)\b/.exec(
          e,
        )))
    ? {
        k: "day",
        d: n,
        a: t[1]
          .trim()
          .replace(/^work out$/, "workout")
          .replace(/^go running$/, "run")
          .replace(/^clean$/, "cleaning")
          .replace(/^do yoga$/, "yoga")
          .replace(/^the /, ""),
      }
    : (t = /^(?:my name is|call me|im called|me llamo|ll[aá]mame)\s+([a-z][a-z' -]{0,20})$/.exec(e))
      ? { k: "name", x: t[1] }
      : /\bwhat do you (remember|know) about me\b|\bwhat have you (learned|learnt)\b|\bqu[eé] sabes de m[ií]\b/.test(
            e,
          )
        ? { k: "list" }
        : (t = /^forget (?:about )?(everything|all of (?:it|that)|that|(.+))$/.exec(e))
          ? { k: "forget", x: t[1] }
          : null;
}
async function mem33(e) {
  const t = isEs();
  if ("no" === e.k) {
    const n = canonGenre33(e.x);
    if (n)
      return (
        MEM33.no.includes(n) || MEM33.no.push(n),
        (MEM33.yes = MEM33.yes.filter((e) => canonGenre33(e) !== n)),
        saveMem33(),
        loadGenreBlocks33(),
        reply30(
          t
            ? "Anotado: nada de " + n + ". Lo dejo fuera de tus mezclas."
            : "Got it — no " + n + ". I'll keep it out of your mixes.",
        )
      );
    const s = target30(e.x);
    return (
      (djTaste.block[ak29(s)] = 1),
      saveTaste(),
      MEM33.notes.push("doesn't like " + s),
      saveMem33(),
      reply30(t ? "Entendido, no más " + s + "." : "Noted — no more " + s + ".")
    );
  }
  if ("yes" === e.k) {
    const n = canonGenre33(e.x),
      s = n || e.x.replace(/\?$/, "");
    (n && ((MEM33.no = MEM33.no.filter((e) => e !== n)), loadGenreBlocks33()),
      MEM33.yes.includes(s) || MEM33.yes.push(s),
      (MEM33.yes = MEM33.yes.slice(-12)),
      saveMem33());
    const a = !n && djTopArtists(60).find((e) => same29(e, s));
    return (
      a && ((djTaste.loveA[ak29(a)] = (djTaste.loveA[ak29(a)] || 0) + 2), saveTaste()),
      reply30(
        t
          ? "¡Me lo apunto! Más " + s + " en tus mezclas."
          : "Love that — I'll work more " + s + " into your mixes.",
        { label: t ? "Pon " + s : "Play some " + s + " now", run: () => runReq30(s) },
      )
    );
  }
  if ("day" === e.k) {
    ((MEM33.days[e.d] = e.a), saveMem33());
    const n = DAYN33[e.d].replace(/^\w/, (e) => e.toUpperCase());
    return reply30(
      t
        ? "Hecho: los " + DIAS31[e.d] + " son de " + e.a + ". Te pondré música para eso."
        : "Done — " +
            n +
            "s are " +
            e.a +
            " days. I'll set the music up for it" +
            ((ACT33[e.a] || 0) > 0.1
              ? " — high energy."
              : (ACT33[e.a] || 0) < -0.1
                ? " — nice and calm."
                : "."),
    );
  }
  if ("name" === e.k) {
    const n = e.x.replace(/\b\w/g, (e) => e.toUpperCase()).trim();
    return (
      (prefs.djName = n),
      savePrefs(),
      reply30(t ? "¡Encantado, " + n + "!" : "Nice to meet you, " + n + "!")
    );
  }
  if ("list" === e.k) {
    const e = [];
    (prefs.djName && e.push(t ? "te llamas " + prefs.djName : "your name is " + prefs.djName),
      MEM33.yes.length && e.push((t ? "te encanta " : "you love ") + list30(MEM33.yes.slice(-4))),
      MEM33.no.length && e.push((t ? "no quieres " : "you don't want ") + list30(MEM33.no)));
    const n = Object.keys(djTaste.block || {}).length;
    (n &&
      e.push(
        (t ? "bloqueaste " : "you've blocked ") + n + (t ? " artistas" : 1 === n ? " artist" : " artists"),
      ),
      Object.entries(MEM33.days).forEach(([n, s]) =>
        e.push(
          t
            ? "los " + DIAS31[n] + " son de " + s
            : DAYN33[n].replace(/^\w/, (e) => e.toUpperCase()) + "s are " + s + " days",
        ),
      ));
    const s = topArtists33(3);
    return (
      s.length && e.push((t ? "tus artistas principales son " : "your top artists are ") + list30(s)),
      reply30(
        e.length
          ? (t ? "Sé que " : "I know ") + list30(e) + "."
          : t
            ? "Todavía no me has contado nada. Dime cosas como «odio el country» o «los lunes son de gym»."
            : "You haven't told me much yet. Try “I hate country” or “Mondays are gym days.”",
      )
    );
  }
  if ("forget" === e.k) {
    const n = String(e.x || "");
    if (/^(everything|all of)/.test(n))
      return (
        (MEM33.no = []),
        (MEM33.yes = []),
        (MEM33.days = {}),
        (MEM33.notes = []),
        (GB33.set = new Set()),
        saveMem33(),
        reply30(t ? "Listo, lo olvidé todo." : "Done — I've forgotten everything you told me.")
      );
    let s = !1;
    const a = canonGenre33(n);
    if (a || "that" !== n) {
      ((MEM33.no = MEM33.no.filter((e) => e !== a && e !== n)),
        (MEM33.yes = MEM33.yes.filter((e) => e !== n && e !== a)));
      const e = DAYN33.findIndex((e) => n.includes(e));
      (e >= 0 && delete MEM33.days[e], (s = !0));
    }
    return (
      "that" === n && (MEM33.yes.pop(), (s = !0)),
      e.x && djTaste.block[ak29(n)] && (delete djTaste.block[ak29(n)], saveTaste()),
      saveMem33(),
      loadGenreBlocks33(),
      reply30(
        s ? (t ? "Olvidado." : "Forgotten.") : t ? "No tenía eso guardado." : "I didn't have that saved.",
      )
    );
  }
}
const _und33 = understand30;
understand30 = async function (e) {
  const t = clean30(e).replace(/ \?/g, "").replace(/'/g, "");
  for (const [e, n] of FBRX33) if (e.test(t)) return { k: "fb33", f: n };
  const n = parseMem33(t);
  return n
    ? Object.assign({ k: "mem33" }, { m: n })
    : /\b(whats the weather|how is the weather|hows the weather|weather (today|outside|like)|is it (raining|cold|hot|sunny))\b/.test(
          t,
        )
      ? { k: "wx33" }
      : /\b(what key|which key|en qu[eé] tono)\b/.test(t)
        ? { k: "key33" }
        : _und33(e);
};
const _ans33 = answer30;
async function playSet33(e) {
  const t = await buildSet(e, {});
  if (!t)
    return reply30(isEs() ? "No encontré canciones para eso." : "I couldn't find songs for that right now.");
  (DJ.on || ((DJ.on = !0), djUI()),
    P.cur ? (P.queue.splice(P.idx + 1), enqueueSet(t, !1, ""), next(!1, 0, !0)) : enqueueSet(t, !0, ""));
  const n = DJ.meta.get(t.tracks[0]);
  (n && (n.quiet = !0), reply30(t.intro));
}
((answer30 = async function (e, t) {
  if ("fb33" === e.k) return fb33(e.f);
  if ("mem33" === e.k) return mem33(e.m);
  if ("wx33" === e.k) {
    const e = await weather33(!0);
    return reply30(
      e
        ? isEs()
          ? "Ahora: " + weatherWords33(e, !0) + "."
          : "Right now it's " + weatherWords33(e) + "."
        : isEs()
          ? "No pude ver el clima."
          : "I couldn't get the weather right now.",
      e
        ? {
            label: isEs() ? "Música para el clima" : "Play music for the weather",
            run: () => playSet33("weather33"),
          }
        : null,
    );
  }
  if ("key33" === e.k) {
    const e = P.cur && camelot33(P.cur);
    return reply30(
      e
        ? isEs()
          ? "Está en " + e.name + " (" + e.n + e.l + " en la rueda Camelot)."
          : "It's in " + e.name + " — " + e.n + e.l + " on the Camelot wheel."
        : isEs()
          ? "Aún no sé el tono — lo detecto mientras suena."
          : "I don't know its key yet — I work it out while the song plays (downloaded songs).",
    );
  }
  return _ans33.apply(this, arguments);
}),
  ["fb33", "mem33", "wx33", "key33"].forEach((e) => LOCAL30.push(e)));
const _aiStats33 = window.aiStats31;
window.aiStats31 = () =>
  (_aiStats33 ? _aiStats33() : "") +
  (MEM33.yes.length ? ". Loves: " + MEM33.yes.join(", ") : "") +
  (MEM33.no.length ? ". Never play: " + MEM33.no.join(", ") : "") +
  (Object.keys(MEM33.days).length
    ? ". Routine: " +
      Object.entries(MEM33.days)
        .map(([e, t]) => DAYN33[e] + "=" + t)
        .join(", ")
    : "") +
  (SES33.weather ? ". Weather: " + weatherWords33(SES33.weather) : "");
const CONV33 = { on: !1, turns: 0, waiting: !1 };
async function listen33() {
  if (!hasNative || !Native.listen) return;
  (djHush(),
    Native.listen(
      persona().lang,
      CONV33.turns
        ? isEs()
          ? "Te escucho…"
          : "I'm listening…"
        : isEs()
          ? "¿Qué quieres escuchar?"
          : "What do you want to hear?",
    ));
  const e = await pollResult("voice", 6e4);
  if ("!unavailable" === e)
    return (
      (CONV33.on = !1),
      toast("Voice input isn't available on this phone — type your request instead"),
      void djAsk()
    );
  e
    ? (CONV33.turns++,
      /^(thanks|thank you|thx|bye|goodbye|that'?s all|that'?s it|stop listening|never ?mind|nothing|no thanks|gracias|eso es todo|nada)\b/i.test(
        e.trim(),
      ) && (CONV33.on = !1),
      (CONV33.waiting = CONV33.on),
      toast("🎙 “" + e + "”", 2e3),
      await djRequest(e))
    : (CONV33.on = !1);
}
const _djListen33 = djListen;
((djListen = async function () {
  return hasNative && Native.listen && on33("djConvo33")
    ? ((CONV33.on = !0), (CONV33.turns = 0), listen33())
    : _djListen33.apply(this, arguments);
}),
  (window.djListen = djListen));
const _reply33 = reply30;
((reply30 = async function (e, t) {
  const n = _reply33.apply(this, arguments);
  if (CONV33.on && CONV33.waiting) {
    ((CONV33.waiting = !1), await sleep(350));
    for (let e = 0; e < 45e3 && DJ.speaking; e += 150) await sleep(150);
    CONV33.on && CONV33.turns < 8 && listen33();
  }
  return n;
}),
  setInterval(() => {
    try {
      if (!hasNative || !Native.audioOutput) return;
      const e = String(Native.audioOutput() || ""),
        t = /^bt|wired|usb|headset|head/i.test(e) ? "hp" : "spk";
      (SES33.out &&
        SES33.out !== t &&
        "hp" === t &&
        DJ.on &&
        on33("djContext33") &&
        "short" !== prefs.djTalk &&
        Date.now() - (SES33.said.hp || 0) > 18e5 &&
        !DJ.speaking &&
        ((SES33.said.hp = Date.now()),
        djSay(
          isEs()
            ? "Audífonos puestos. Ahora sí, a disfrutar."
            : pick([
                "Headphones in — now we're talking.",
                "Ah, headphones. Let's do this properly.",
                "Headphones on. You're gonna hear every detail now.",
              ]),
          { duck: !0, full: !0 },
        )),
        (SES33.out = t));
    } catch (e) {}
  }, 5e3));
const _djStart33 = djStart;
((djStart = async function () {
  return (
    (DJ.startedAt33 = Date.now()),
    (SES33.energy = 0),
    weather33().catch(() => {}),
    _djStart33.apply(this, arguments)
  );
}),
  (window.djStart = djStart),
  setInterval(() => {
    if (!("undefined" == typeof JAM17 || "guest" !== JAM17.role || Date.now() - JAMT33.sent < 3e5)) {
      JAMT33.sent = Date.now();
      try {
        bcast17("taste", {
          artists: topArtists33(8).map((e) => String(e).slice(0, 60)),
          name: String(prefs.djName || "").slice(0, 30),
        });
      } catch (e) {}
    }
  }, 5e3));
const _jamIn33 = jamIn17;
jamIn17 = function (e, t) {
  if ("taste" === e || "djsay" === e) {
    const n = clip17(t && t.from, 40);
    if (!n || n === RT17.presKey || !rateOk17(n + ":" + e, 6, 5e3)) return;
    if ("taste" === e && "host" === JAM17.role)
      return void (JAMT33.guests[n] = {
        artists: (Array.isArray(t.artists) ? t.artists : [])
          .slice(0, 8)
          .map((e) => clip17(String(e), 60))
          .filter(Boolean),
        name: clip17(String(t.name || (RT17.pres[n] || {}).name || ""), 30),
        at: Date.now(),
      });
    if ("djsay" === e && "guest" === JAM17.role && n === JAM17.hostKey) {
      const e = clip17(String(t.text || ""), 400);
      if (!e) return;
      ((DJ.caption = e), djUI());
      const n = $("#djCap");
      return (
        n &&
          (n.classList.add("show"),
          (n.querySelector(".who").textContent = clip17(String(t.dj || "DJ"), 20)),
          (n.querySelector(".txt").textContent = e)),
        setTimeout(() => {
          DJ.caption === e && ((DJ.caption = ""), djUI(), n && !DJ.on && n.classList.remove("show"));
        }, 9e3),
        void (on33("jamDjVoice33") && _djSay30(e, { duck: !0, noChat: !0, noJam: !0 }))
      );
    }
    return;
  }
  return _jamIn33.apply(this, arguments);
};
const _djAsk33 = djAsk;
djAsk = function () {
  if ((_djAsk33.apply(this, arguments), !DJ.on)) return;
  const e = $("#dj30log");
  if (!e || $(".fb33")) return;
  const t = isEs();
  e.insertAdjacentHTML(
    "beforebegin",
    `<div class="fb33"><button class="chip" data-o="fb33:vibe">👎 ${t ? "Esta onda no" : "Not this vibe"}</button><button class="chip" data-o="fb33:more">👍 ${t ? "Más así" : "More like this"}</button><button class="chip" data-o="fb33:slow">⚡ ${t ? "Más energía" : "Too slow"}</button><button class="chip" data-o="fb33:fast">🌙 ${t ? "Más calma" : "Too fast"}</button></div>`,
  );
  const n = $("#sheet"),
    s = n.onclick;
  n.onclick = (e) => {
    const t = e.target.closest("[data-o^='fb33:']");
    return t
      ? (chatAdd30("me", t.textContent.replace(/^\S+\s/, "")),
        (CHAT30.userAt = Date.now()),
        void fb33(t.dataset.o.slice(5)))
      : s && s(e);
  };
};
const _chips33 = promptChips;
promptChips = function () {
  const e = _chips33.apply(this, arguments);
  return (
    MEM33.yes.length ||
      MEM33.no.length ||
      Object.keys(MEM33.days).length ||
      isEs() ||
      e.push("What do you remember about me?"),
    e
  );
};
const _ITEMS33 = ITEMS;
((ITEMS = function () {
  const e = _ITEMS33(),
    t = e.findIndex((e) => "djDiscover" === e.id);
  return (
    e.splice(
      t >= 0 ? t + 1 : e.length,
      0,
      {
        cat: "dj",
        id: "djTalkOver33",
        type: "toggle",
        title: "Talk over song intros",
        desc: "Like radio: the DJ fits what it says into the instrumental opening, then lets the song take over",
      },
      {
        cat: "dj",
        id: "djContext33",
        type: "toggle",
        title: "Weather & context",
        desc: "Rainy-day sets, driving sets, a word when your headphones go in (uses your approximate location for the weather)",
      },
      {
        cat: "dj",
        id: "djSegments33",
        type: "toggle",
        title: "Radio segments",
        desc: "New release alerts, on this day in music, artist stories and weather between sets",
      },
      {
        cat: "dj",
        id: "djConvo33",
        type: "toggle",
        title: "Conversation mode",
        desc: "When you ask by voice, the DJ keeps listening after it answers — say “thanks” to finish",
      },
      {
        cat: "dj",
        id: "jamDjVoice33",
        type: "toggle",
        title: "Hear the DJ in Listen Together",
        desc: "When you're a guest, hear the host's DJ on your phone too (its words always show on screen)",
      },
      {
        cat: "dj",
        id: "djMem33",
        type: "button",
        title: "What the DJ remembers",
        desc: () =>
          [
            MEM33.yes.length && "loves " + MEM33.yes.slice(-3).join(", "),
            MEM33.no.length && "no " + MEM33.no.join(", "),
            Object.keys(MEM33.days).length && Object.keys(MEM33.days).length + " routine days",
          ]
            .filter(Boolean)
            .join(" · ") || "Tell it things like “I hate country” or “Mondays are gym days”",
        btn: "Forget all",
        ghost: !0,
        run: () => {
          ((MEM33.no = []),
            (MEM33.yes = []),
            (MEM33.days = {}),
            (MEM33.notes = []),
            (GB33.set = new Set()),
            saveMem33(),
            (FB33.parts = {}),
            saveFb33(),
            toast("The DJ forgot what you told it"));
        },
      },
    ),
    e
  );
}),
  ["djTalkOver33", "djContext33", "djSegments33", "djConvo33", "jamDjVoice33"].forEach((e) => {
    null == prefs[e] && (prefs[e] = !0);
  }));
