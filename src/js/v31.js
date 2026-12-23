const ST31 = { meta: null, metaAt: 0 },
  yNow31 = () => new Date().getFullYear(),
  YEARS31 = () => (stats && stats.S && stats.S.years) || {},
  DAYS31 = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  DIAS31 = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"],
  PART31 = (t) => (t < 5 ? "late" : t < 12 ? "morning" : t < 17 ? "afternoon" : t < 22 ? "evening" : "late"),
  PARTW31 = {
    morning: ["morning", "mañana"],
    afternoon: ["afternoon", "tarde"],
    evening: ["evening", "noche"],
    late: ["late-night", "madrugada"],
  };
function meta31(t) {
  if (!ST31.meta || Date.now() - ST31.metaAt > 6e4) {
    const t = {};
    for (const e of H7.log) (e[4] || e[5]) && (t[e[0]] = { artist: e[4] || "", title: e[5] || "" });
    for (const e of Object.values(YEARS31()))
      for (const [s, a] of Object.entries(e.titles || {})) t[s] || (t[s] = { artist: "", title: a });
    ((ST31.meta = t), (ST31.metaAt = Date.now()));
  }
  const e = trackById(t);
  return e
    ? {
        artist: e.artist || (ST31.meta[t] || {}).artist || "",
        title: e.title || (ST31.meta[t] || {}).title || "",
        t: e,
      }
    : ST31.meta[t] || null;
}
function track31(t) {
  const e = trackById(t);
  if (e) return e;
  const s = meta31(t);
  return s && s.title && /^[A-Za-z0-9_-]{11}$/.test(t)
    ? { id: t, title: s.title, artist: s.artist, source: "youtube" }
    : null;
}
function yearTop31(t, e, s) {
  const a = YEARS31()[t];
  if (!a) return [];
  const o = "artists" === e ? a.artists : a.tracks;
  return Object.entries(o || {})
    .filter(([t]) => "artists" !== e || !junkArtist29(ak29(t)))
    .sort((t, e) => e[1] - t[1])
    .slice(0, s || 10);
}
function allTimeSongs31(t) {
  return Object.entries(H7.songs)
    .filter(([, t]) => t.n > 0)
    .sort((t, e) => e[1].n - t[1].n || e[1].sec - t[1].sec)
    .slice(0, t || 25);
}
function rankThisYear31(t) {
  const e = yearTop31(yNow31(), "tracks", 50).findIndex(([e]) => e === t);
  return e >= 0 ? e + 1 : 0;
}
function artistSecYear31(t, e) {
  const s = YEARS31()[e || yNow31()];
  if (!s) return 0;
  let a = 0;
  for (const [e, o] of Object.entries(s.artists || {})) same29(e, t) && (a += o);
  return a;
}
function habits31(t) {
  t = t || new Date();
  const e = PART31(t.getHours()),
    s = t.getDay(),
    a = {},
    o = {};
  let n = 0;
  for (const t of H7.log) {
    if (t[3]) continue;
    const r = new Date(t[1]),
      i =
        (PART31(r.getHours()) === e ? 1 : 0) +
        (r.getDay() === s ? 0.6 : 0) +
        ((0 === r.getDay() || 6 === r.getDay()) == (0 === s || 6 === s) ? 0.2 : 0);
    if (i < 1) continue;
    n++;
    const l = mArtist5(t[4] || "");
    (l && !junkArtist29(ak29(l)) && (a[l] = (a[l] || 0) + i), (o[t[0]] = (o[t[0]] || 0) + i));
  }
  return {
    part: e,
    dow: s,
    n,
    artists: Object.entries(a).sort((t, e) => e[1] - t[1]),
    songs: Object.entries(o).sort((t, e) => e[1] - t[1]),
  };
}
function personality31() {
  const t = H7.log.slice(-1500);
  if (t.length < 30) return null;
  const e = t.filter((t) => !t[3]),
    s = (t.length - e.length) / t.length,
    a = new Set(e.map((t) => t[0])).size / Math.max(1, e.length),
    o = Array(24).fill(0);
  e.forEach((t) => o[new Date(t[1]).getHours()]++);
  const n =
    o
      .slice(22)
      .concat(o.slice(0, 4))
      .reduce((t, e) => t + e, 0) / Math.max(1, e.length);
  return s > 0.45
    ? ["The Curator", "you skip fast and keep only the best"]
    : n > 0.35
      ? ["The Night Owl", "your music comes alive after dark"]
      : a > 0.75
        ? ["The Explorer", "you rarely play the same song twice"]
        : a < 0.3
          ? ["The Loyalist", "when you love a song, you really love it"]
          : ["The All-Rounder", "a healthy mix of favourites and new finds"];
}
const _profile31 = profile29;
profile29 = function () {
  const t = _profile31.apply(this, arguments),
    get = (e) => {
      const s = ak29(e);
      return junkArtist29(s)
        ? null
        : (t[s] = t[s] || { name: mArtist5(e), w: 0, plays: 0, skips: 0, last: 0 });
    },
    e = yNow31();
  for (const [t, s] of Object.entries(YEARS31())) {
    const a = Math.max(600, s.sec || 0),
      o = +t === e ? 1 : +t === e - 1 ? 0.6 : 0.35;
    for (const [t, e] of Object.entries(s.artists || {})) {
      const s = get(t);
      s && (s.w += o * Math.min(4, 12 * Math.sqrt(e / a)));
    }
  }
  const s = {};
  for (const [t, e] of Object.entries(H7.songs)) {
    const a = meta31(t);
    if (!a || !a.artist) continue;
    const o = ak29(a.artist),
      n = (s[o] = s[o] || { name: a.artist, n: 0, s: 0 });
    ((n.n += e.n || 0), (n.s += e.s || 0));
  }
  for (const [t, e] of Object.entries(s)) {
    const t = get(e.name);
    t &&
      ((t.w += Math.min(3, 0.4 * Math.log2(1 + e.n))),
      (t.allPlays = e.n),
      (t.allSkips = e.s),
      e.s >= 4 && e.s > 1.5 * e.n && (t.w -= Math.min(3, 0.15 * (e.s - e.n))));
  }
  const a = habits31();
  a.n >= 15 &&
    a.artists.slice(0, 8).forEach(([t, e], s) => {
      const a = get(t);
      a && ((a.w += (1.2 - 0.12 * s) * Math.min(1, e / 8)), (a.habit = !0));
    });
  for (const e of Object.keys(djTaste.block || {})) t[e] && (t[e].w = -99);
  return t;
};
const playable31 = (t) => t.map(track31).filter((t) => t && okTrack(t));
((EN.sets.yourYear = [
  "Here's {label} — the songs you've played the most this year.",
  "Your year in music so far — these are your most-played.",
  "Let's run through your top songs of the year.",
]),
  (EN.sets.lastYear = [
    "Throwback to last year — {label}.",
    "Remember these? Your favourites from last year.",
    "Taking it back to last year's heavy rotation.",
  ]),
  (EN.sets.allTime = [
    "The all-time greats — your most-played songs ever.",
    "These are the songs you've played more than anything else. Ever.",
    "Your all-time favourites, coming up.",
  ]),
  (EN.sets.habit = [
    "It's {req} — here's what you usually play right about now.",
    "I noticed what you like on {req}s. Here's your usual.",
    "Your {req} soundtrack, picked from your own habits.",
  ]),
  (ES.sets.yourYear = ["Estas son tus canciones más escuchadas del año.", "Tu año en música hasta ahora."]),
  (ES.sets.lastYear = [
    "Un viaje al año pasado: tus favoritas.",
    "¿Te acuerdas? Lo que más sonó el año pasado.",
  ]),
  (ES.sets.allTime = [
    "Tus favoritas de todos los tiempos.",
    "Las canciones que más has escuchado. Nunca fallan.",
  ]),
  (ES.sets.habit = [
    "Es {req} — esto es lo que sueles escuchar ahora.",
    "Tu música de siempre para el {req}.",
  ]),
  (SETS.yourYear = {
    title: () => (isEs() ? "Tus favoritas de " : "Your top songs of ") + yNow31(),
    lib: !0,
    build: () =>
      shuffled(playable31(yearTop31(yNow31(), "tracks", 30).map((t) => t[0])).slice(0, 18)).slice(0, 7),
  }),
  (SETS.lastYear = {
    title: () => (isEs() ? "Tus favoritas de " : "Your ") + (yNow31() - 1) + (isEs() ? "" : " favourites"),
    lib: !0,
    build: () =>
      shuffled(
        playable31(yearTop31(yNow31() - 1, "tracks", 40).map((t) => t[0]))
          .filter((t) => {
            const e = H7.songs[t.id];
            return !e || !e.l || Date.now() - e.l > 12096e5;
          })
          .slice(0, 20),
      ).slice(0, 7),
  }),
  (SETS.allTime = {
    title: () => (isEs() ? "Tus favoritas de siempre" : "Your all-time favourites"),
    lib: !0,
    build: () => shuffled(playable31(allTimeSongs31(30).map((t) => t[0])).slice(0, 18)).slice(0, 7),
  }),
  (SETS.habit = {
    title: () => {
      const t = new Date();
      return isEs()
        ? "Tu " + DIAS31[t.getDay()] + " por la " + PARTW31[PART31(t.getHours())][1]
        : "Your usual " + DAYS31[t.getDay()] + " " + PARTW31[PART31(t.getHours())][0];
    },
    lib: !0,
    build: (t) => {
      const e = habits31();
      if (e.n < 15) return [];
      const s = new Date();
      return (
        (t.req = isEs() ? DIAS31[s.getDay()] : DAYS31[s.getDay()] + " " + PARTW31[e.part][0]),
        shuffled(playable31(e.songs.slice(0, 25).map((t) => t[0])).slice(0, 16)).slice(0, 7)
      );
    },
  }));
const _nextSetType31 = nextSetType;
function statLine31(t) {
  if (!t || !t.id) return "";
  const e = t.altOf || t.id,
    s = isEs(),
    a = H7.songs[e] || {},
    o = mArtist5(t.artist || ""),
    n = yNow31(),
    r = [],
    i = (a.n || 0) + 1;
  i >= 10 &&
    (i % 25 == 0 || 10 === i || 100 === i) &&
    r.push(
      s
        ? "¡Esta es la reproducción número " + i + " de esta canción!"
        : "Fun fact: that's play number " + i + " for this one.",
    );
  const l = rankThisYear31(e);
  l &&
    l <= 10 &&
    r.push(
      s
        ? "Es tu número " + l + " del " + n + "."
        : 1 === l
          ? "This is your most-played song of " + n + "."
          : "This is your #" + l + " most-played song of " + n + ".",
    );
  const u = yearTop31(n - 1, "tracks", 1)[0];
  if (
    (u &&
      u[0] === e &&
      r.push(
        s
          ? "Fue tu canción número uno del " + (n - 1) + "."
          : "This was your number one song of " + (n - 1) + ".",
      ),
    o)
  ) {
    const t = artistSecYear31(o, n);
    t >= 10800 &&
      r.push(
        s
          ? "Llevas " + Math.round(t / 3600) + " horas con " + o + " este año."
          : "You've spent " + Math.round(t / 3600) + " hours with " + o + " this year.",
      );
  }
  a.f &&
    Date.now() - a.f > 2592e7 &&
    r.push(
      s
        ? "La escuchaste por primera vez en " +
            new Date(a.f).toLocaleDateString("es", { month: "long", year: "numeric" }) +
            "."
        : "You first played this back in " +
            new Date(a.f).toLocaleDateString("en", { month: "long", year: "numeric" }) +
            ".",
    );
  const c = habits31();
  return (
    c.n >= 20 &&
      c.songs.slice(0, 3).some(([t]) => t === e) &&
      r.push(
        s
          ? "Siempre la pones a esta hora."
          : "You always seem to play this on " + DAYS31[c.dow] + " " + PARTW31[c.part][0] + "s.",
      ),
    r.length ? pick(r) : ""
  );
}
((nextSetType = function () {
  const t = _nextSetType31.apply(this, arguments),
    e = DJ.lastTypes.slice(-4),
    s = YEARS31(),
    a = (null == prefs.djDiscover ? 50 : +prefs.djDiscover) / 100,
    o = [];
  (s[yNow31()] && yearTop31(yNow31(), "tracks", 8).length >= 5 && o.push("yourYear"),
    s[yNow31() - 1] && yearTop31(yNow31() - 1, "tracks", 8).length >= 5 && o.push("lastYear"),
    allTimeSongs31(8).length >= 6 && o.push("allTime"),
    habits31().n >= 15 && o.push("habit"));
  const n = o.filter((t) => !e.includes(t));
  return n.length && Math.random() < 0.3 * (1 - 0.6 * a) ? n[Math.floor(Math.random() * n.length)] : t;
}),
  (window.statLine31 = statLine31));
const _songLine31 = songLine;
function yearOfQ31(t) {
  const e = t.match(/\b(19|20)\d\d\b/);
  return e
    ? +e[0]
    : /\blast year\b|\bel a[nñ]o pasado\b/.test(t)
      ? yNow31() - 1
      : /\ball[ -]time\b|\bever\b|\bde siempre\b|\bde todos los tiempos\b/.test(t)
        ? "all"
        : /\bthis year\b|\beste a[nñ]o\b|\bmy year\b/.test(t)
          ? yNow31()
          : null;
}
songLine = async function (t, e) {
  const s = await _songLine31.apply(this, arguments);
  if (t && t.why29) return s;
  const a = statLine31(t);
  return a && (e || Math.random() < 0.5) && !s.includes(a) ? s + " " + a : s;
};
const _und31 = understand30;
understand30 = async function (t) {
  const e = clean30(t).replace(/ \?/g, "").replace(/'/g, ""),
    s = yearOfQ31(e);
  return /\b(how was my year|my year in music|my (year|annual) (recap|wrapped|review)|recap|wrapped|my (listening )?stats|my music stats|tell me (about )?my (stats|year|listening)|resumen del a[nñ]o|mis estad[ií]sticas)\b/.test(
    e,
  )
    ? { k: "recap31", y: s || yNow31() }
    : /\b(listening )?(personality|type of listener|kind of listener|what kind of listener|qu[eé] tipo de oyente)\b/.test(
          e,
        )
      ? { k: "persona31" }
      : /\bwhat do i (usually|normally|always) (listen to|play)\b|\bmy usual\b|\bque suelo escuchar\b/.test(e)
        ? {
            k: "habit31",
            d: DAYS31.findIndex((t) => e.includes(t.toLowerCase())),
            h: /\bmorning|mañana\b/.test(e)
              ? 9
              : /\bafternoon|tarde\b/.test(e)
                ? 14
                : /\bevening|noche\b/.test(e)
                  ? 19
                  : /\bnight|late\b/.test(e)
                    ? 23
                    : null,
          }
        : s &&
            /\b(top|favou?rite|most (played|listened)|number one|#1|biggest)\b/.test(e) &&
            /\b(songs?|tracks?)\b/.test(e)
          ? { k: "topSY31", y: s }
          : s &&
              /\b(top|favou?rite|most (played|listened)|number one|#1)\b/.test(e) &&
              /\b(artists?|bands?|singers?)\b/.test(e)
            ? { k: "topAY31", y: s }
            : s && /\bhow (much|long|many hours)\b/.test(e)
              ? { k: "timeY31", y: s }
              : _und31(t);
};
const _answer31 = answer30;
async function playStatSet31(t, e) {
  const s = await buildSet(t, {});
  if (!s)
    return reply30(isEs() ? "No encontré canciones para eso." : "I couldn't find playable songs for that.");
  (DJ.on || ((DJ.on = !0), djUI()),
    P.cur ? (P.queue.splice(P.idx + 1), enqueueSet(s, !1, ""), next(!1, 0, !0)) : enqueueSet(s, !0, ""));
  const a = DJ.meta.get(s.tracks[0]);
  (a && (a.quiet = !0), reply30(s.intro));
}
((answer30 = async function (t, e) {
  const s = isEs(),
    a = yNow31(),
    yName = (t) => ("all" === t ? (s ? "de siempre" : "of all time") : (s ? "del " : "of ") + t);
  switch (t.k) {
    case "recap31": {
      const e = t.y,
        o = YEARS31()[e];
      if (!o || (o.sec || 0) < 600)
        return reply30(
          s
            ? "Todavía no tengo estadísticas del " + e + "."
            : "I don't have much from " + e + " yet — keep listening and ask me again.",
        );
      const n = yearTop31(e, "artists", 3).map((t) => t[0]),
        r = yearTop31(e, "tracks", 1)[0],
        i = r && meta31(r[0]),
        l = e === a ? personality31() : null,
        u = Object.keys(o.artists || {}).length,
        c = s
          ? "Tu " +
            e +
            ": " +
            hrs30(o.sec) +
            " de música, " +
            u +
            " artistas. Tu favorito: " +
            (n[0] || "—") +
            (n[1] ? ", luego " + list30(n.slice(1)) : "") +
            "." +
            (i ? " Tu canción número uno: «" + ctitle5(i.title, i.artist) + "»." : "") +
            (l ? " Tu perfil: " + l[0] + "." : "")
          : "Your " +
            e +
            ": " +
            hrs30(o.sec) +
            " of music across " +
            u +
            " artists. Your top artist is " +
            (n[0] || "—") +
            (n[1] ? ", then " + list30(n.slice(1)) : "") +
            "." +
            (i
              ? " Your number one song: “" +
                ctitle5(i.title, i.artist) +
                "”" +
                (i.artist ? " by " + mArtist5(i.artist) : "") +
                "."
              : "") +
            (l ? " Listening personality: " + l[0] + " — " + l[1] + "." : "");
      return reply30(c, {
        label: s ? "Pon mis favoritas del " + e : "Play my top songs of " + e,
        run: () => playStatSet31(e === a ? "yourYear" : "lastYear", e),
      });
    }
    case "persona31": {
      const t = personality31();
      return reply30(
        t
          ? s
            ? "Eres " + t[0] + "."
            : "You're " + t[0] + " — " + t[1] + "."
          : s
            ? "Necesito un poco más de historial para saberlo."
            : "I need a bit more listening history to tell.",
      );
    }
    case "habit31": {
      const e = new Date(),
        a = new Date(e);
      (t.d >= 0 && a.setDate(e.getDate() + ((t.d - e.getDay() + 7) % 7)), null != t.h && a.setHours(t.h));
      const o = habits31(a);
      if (o.n < 10)
        return reply30(s ? "Todavía no veo un patrón." : "I haven't spotted a pattern for then yet.");
      const n = DAYS31[o.dow] + " " + PARTW31[o.part][0] + "s",
        r = o.artists.slice(0, 3).map((t) => t[0]);
      return reply30(
        s
          ? "Los " + DIAS31[o.dow] + " por la " + PARTW31[o.part][1] + " sueles escuchar " + list30(r) + "."
          : "On " + n + " you usually go for " + list30(r) + ".",
        { label: s ? "Pon mi música de siempre" : "Play my usual", run: () => playStatSet31("habit") },
      );
    }
    case "topSY31": {
      const e = ("all" === t.y ? allTimeSongs31(3).map((t) => [t[0], t[1].n]) : yearTop31(t.y, "tracks", 3))
        .map(([t]) => meta31(t))
        .filter((t) => t && t.title)
        .map((t) => "“" + ctitle5(t.title, t.artist) + "”");
      return e.length
        ? reply30(
            (s ? "Tus canciones más escuchadas " : "Your top songs ") + yName(t.y) + ": " + list30(e) + ".",
            {
              label: s ? "Ponlas" : "Play them",
              run: () => playStatSet31("all" === t.y ? "allTime" : t.y === a ? "yourYear" : "lastYear", t.y),
            },
          )
        : reply30(s ? "No tengo datos " + yName(t.y) + "." : "I don't have stats " + yName(t.y) + ".");
    }
    case "topAY31": {
      let e;
      if ("all" === t.y) {
        const t = {};
        for (const e of Object.values(YEARS31()))
          for (const [s, a] of Object.entries(e.artists || {}))
            junkArtist29(ak29(s)) || (t[s] = (t[s] || 0) + a);
        e = Object.entries(t)
          .sort((t, e) => e[1] - t[1])
          .slice(0, 3);
      } else e = yearTop31(t.y, "artists", 3);
      return e.length
        ? reply30(
            (s ? "Tus artistas " : "Your top artists ") +
              yName(t.y) +
              ": " +
              list30(e.map((t) => t[0])) +
              (s
                ? ". " + e[0][0] + ": " + hrs30(e[0][1]) + "."
                : ". " + hrs30(e[0][1]) + " of " + e[0][0] + "."),
            {
              label: s ? "Artistas como " + e[0][0] : "Artists like " + e[0][0],
              run: () => answer30({ k: "similarA", x: e[0][0] }),
            },
          )
        : reply30(s ? "No tengo datos " + yName(t.y) + "." : "I don't have stats " + yName(t.y) + ".");
    }
    case "timeY31": {
      const e =
        "all" === t.y
          ? Object.values(YEARS31()).reduce((t, e) => t + (e.sec || 0), 0)
          : (YEARS31()[t.y] || {}).sec || 0;
      return reply30(
        e
          ? s
            ? "Has escuchado " + hrs30(e) + " de música " + yName(t.y) + "."
            : "You've listened to " +
              hrs30(e) +
              " of music " +
              ("all" === t.y ? "in total" : "in " + t.y) +
              "."
          : s
            ? "No tengo datos " + yName(t.y) + "."
            : "I don't have anything from " + t.y + ".",
      );
    }
  }
  return _answer31.apply(this, arguments);
}),
  ["recap31", "persona31", "habit31", "topSY31", "topAY31", "timeY31"].forEach((t) => {
    "undefined" != typeof LOCAL30 && LOCAL30.push(t);
  }),
  (window.aiStats31 = () => {
    const t = yNow31(),
      e = [];
    for (const s of [t, t - 1]) {
      const t = YEARS31()[s];
      t &&
        t.sec > 600 &&
        e.push(
          s +
            ": " +
            Math.round(t.sec / 3600) +
            "h, top artists " +
            yearTop31(s, "artists", 5)
              .map((t) => t[0])
              .join(", ") +
            "; top songs " +
            yearTop31(s, "tracks", 3)
              .map(([t]) => (meta31(t) || {}).title)
              .filter(Boolean)
              .map(ctitle5)
              .join(", "),
        );
    }
    const s = personality31(),
      a = habits31();
    return (
      e.join(". ") +
      (s ? ". Personality: " + s[0] : "") +
      (a.n >= 15
        ? ". Usually plays " +
          a.artists
            .slice(0, 3)
            .map((t) => t[0])
            .join(", ") +
          " on " +
          DAYS31[a.dow] +
          " " +
          PARTW31[a.part][0] +
          "s"
        : "")
    );
  }));
const _chips31 = promptChips;
promptChips = function () {
  const t = _chips31.apply(this, arguments);
  return (
    Object.keys(YEARS31()).length &&
      !isEs() &&
      t.splice(Math.min(4, t.length), 0, "How was my year?", "Play my usual"),
    [...new Set(t)].slice(0, 18)
  );
};
const _req31 = djRequest;
((djRequest = async function (t, e) {
  const s = clean30(t).replace(/ \?/g, "").replace(/'/g, ""),
    a = yearOfQ31(s);
  if (/^(play|put on|pon)\b/.test(s) || /^my usual$/.test(s)) {
    let e = null;
    if (
      (/\b(my usual|what i usually|mi m[uú]sica de siempre)\b/.test(s)
        ? (e = "habit")
        : /\b(top|favou?rite|most played|best)\b/.test(s) && /\b(songs?|tracks?|favou?rites)\b/.test(s) && a
          ? (e = "all" === a ? "allTime" : a === yNow31() ? "yourYear" : "lastYear")
          : /\ball[ -]time favou?rites\b/.test(s) && (e = "allTime"),
      e)
    )
      return (chatAdd30("me", t), (CHAT30.userAt = Date.now()), playStatSet31(e, a));
  }
  return _req31.apply(this, arguments);
}),
  (window.djRequest = djRequest));
