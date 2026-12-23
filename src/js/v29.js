const CROWD29 = { cache: load("crowd29", {}), fails: 0, offUntil: 0 },
  saveCrowd29 = () => {
    const e = CROWD29.cache,
      t = Object.keys(e);
    (t.length > 500 &&
      t
        .sort((t, n) => (e[t].at || 0) - (e[n].at || 0))
        .slice(0, t.length - 380)
        .forEach((t) => delete e[t]),
      budget44(e, 9e5),
      save("crowd29", e) || (CROWD29.cache = {}));
  };
async function dz29(e, t) {
  const n = CROWD29.cache[e];
  if (n && Date.now() - n.at < 864e5 * (t || 7)) return n.v;
  if (Date.now() < CROWD29.offUntil) {
    if (n) return n.v;
    throw new Error("crowd data paused");
  }
  let s;
  try {
    s = await withTimeout(getJSON("https://api.deezer.com" + e), 9e3, "deezer");
  } catch (e) {
    if ((++CROWD29.fails >= 4 && ((CROWD29.offUntil = Date.now() + 6e5), (CROWD29.fails = 0)), n)) return n.v;
    throw e;
  }
  if (s && s.error) {
    if ((4 === s.error.code && (await sleep(1200)), n)) return n.v;
    throw new Error("deezer: " + (s.error.message || s.error.type));
  }
  return ((CROWD29.fails = 0), (CROWD29.cache[e] = { at: Date.now(), v: s }), saveCrowd29(), s);
}
const ak29 = (e) => norm(mArtist5(e || "")),
  same29 = (e, t) => {
    const n = ak29(e).replace(/^the /, ""),
      s = ak29(t).replace(/^the /, "");
    return !!n && n === s;
  },
  junkArtist29 = (e) => !e || /unknown|local file|recording|various artists|^va$|^\W*$/.test(e);
async function dzArtist29(e) {
  const t = await dz29("/search/artist?limit=5&q=" + encodeURIComponent(mArtist5(e)), 30);
  return ((t && t.data) || []).find((t) => same29(t.name, e)) || null;
}
function profile29() {
  const e = Date.now(),
    t = {},
    get = (e) => {
      const n = ak29(e);
      return junkArtist29(n)
        ? null
        : (t[n] = t[n] || { name: mArtist5(e), w: 0, plays: 0, skips: 0, last: 0 });
    };
  for (const t of H7.log) {
    const n = t[4] && get(t[4]);
    if (!n) continue;
    const s = Math.pow(0.5, (e - t[1]) / 3888e6);
    t[3]
      ? ((n.w -= 0.35 * s), n.skips++)
      : ((n.w += s * Math.min(1.5, 0.5 + (t[2] || 0) / 240)), n.plays++, (n.last = Math.max(n.last, t[1])));
  }
  for (const e of liked) {
    const t = trackById(e),
      n = t && get(t.artist);
    n && (n.w += 1.2);
  }
  for (const [e, n] of Object.entries(djTaste.loveA || {})) t[e] && (t[e].w += 0.8 * n);
  for (const [e, n] of Object.entries(djTaste.skipA || {})) t[e] && (t[e].w -= 0.5 * n);
  for (const e of Object.keys(djTaste.block || {})) t[e] && (t[e].w = -99);
  return (
    H7.log.length ||
      allSongs().forEach((e) => {
        const t = get(e.artist);
        t && (t.w += 0.3 + 0.2 * (e.plays || 0));
      }),
    t
  );
}
const weightedPick29 = (e, t, n) => {
  const s = e.slice(),
    a = [];
  for (; a.length < t && s.length;) {
    const e = s.reduce((e, t) => e + Math.max(1e-4, n(t)), 0);
    let t = Math.random() * e,
      o = 0;
    for (; o < s.length - 1 && ((t -= Math.max(1e-4, n(s[o]))), !(t <= 0)); o++);
    a.push(s.splice(o, 1)[0]);
  }
  return a;
};
async function crowdArtists29(e) {
  e = e || {};
  const t = profile29(),
    n = (null == prefs.djDiscover ? 50 : +prefs.djDiscover) / 100,
    s = Object.entries(t)
      .filter(([, e]) => e.w > 0.25)
      .sort((e, t) => t[1].w - e[1].w)
      .slice(0, 14),
    a = e.seeds
      ? e.seeds.map((e) => [ak29(e), t[ak29(e)] || { name: mArtist5(e), w: 2 }])
      : weightedPick29(s, 5, (e) => e[1].w);
  if (!a.length) return [];
  const o = {};
  for (const [, e] of a) {
    let t, n;
    try {
      if (((t = await dzArtist29(e.name)), !t)) continue;
      n = await dz29("/artist/" + t.id + "/related?limit=25", 14);
    } catch (t) {
      log("crowd", e.name, t.message);
      continue;
    }
    ((n && n.data) || []).forEach((t, n) => {
      const s = ak29(t.name);
      if (junkArtist29(s)) return;
      const a = (o[s] = o[s] || { name: t.name, id: t.id, fans: t.nb_fan || 0, score: 0, via: [], n: 0 });
      ((a.score += Math.sqrt(Math.max(0.3, e.w)) / (1 + 0.12 * n)),
        a.n++,
        a.via.length < 2 && !a.via.includes(e.name) && a.via.push(e.name));
    });
  }
  return Object.entries(o)
    .map(([s, o]) => {
      const r = t[s];
      if ((djTaste.block || {})[s] || (r && r.w <= -5)) return null;
      if (e.seeds && a.some(([e]) => e === s)) return null;
      let i = o.score * (1 + 0.35 * (o.n - 1));
      const c = r && r.plays > 0;
      i *= c
        ? (1.25 - 0.9 * n) * (r.skips > 1.5 * r.plays ? 0.3 : 1) + 0.05 * Math.max(0, r.w)
        : 0.55 + 0.9 * n;
      const l = Math.min(1, Math.log10(1 + o.fans) / 7);
      return ((i *= 0.75 + 0.5 * (n < 0.6 ? l : 1 - 0.6 * l)), Object.assign(o, { score: i, known: !!c }));
    })
    .filter(Boolean)
    .sort((e, t) => t.score - e.score);
}
const junkTitle29 = (e) =>
  /\b(remix|live|sped ?up|slowed|reverb|karaoke|instrumental|acoustic version|8d|nightcore|edit)\b/i.test(
    e || "",
  );
async function crowdPicks29(e, t) {
  if (((t = t || {}), !online())) return [];
  const n = (await crowdArtists29(t)).slice(0, 16);
  if (!n.length) return [];
  const s = weightedPick29(n, Math.min(n.length, e + 2), (e) => Math.pow(e.score, 1.6)),
    recent = (e) => {
      const t = H7.songs[e];
      return t && t.l && Date.now() - t.l < 2592e5;
    },
    a = [],
    o = new Set(),
    one = async (e) => {
      let t;
      try {
        t = await dz29("/artist/" + e.id + "/top?limit=10", 7);
      } catch (e) {
        return;
      }
      const n = ((t && t.data) || []).filter(
        (t) => t.title && !junkTitle29(t.title) && same29((t.artist || {}).name || e.name, e.name),
      );
      if (!n.length) return;
      const s = n[Math.floor(Math.pow(Math.random(), 1.7) * Math.min(6, n.length))],
        r = await searchSongs((s.title_short || s.title) + " " + e.name, 4),
        i = norm(s.title_short || s.title).replace(/\s*\(.*$/, ""),
        c =
          r.find((t) => same29(t.artist, e.name) && norm(t.title).includes(i)) ||
          r.find((t) => norm(t.artist || "").includes(ak29(e.name).replace(/^the /, "")));
      !c ||
        o.has(c.id) ||
        recent(c.id) ||
        (o.add(c.id),
        (c.why29 = { via: e.via.slice(), artist: e.name, fans: e.fans, known: e.known }),
        a.push(c));
    };
  for (let t = 0; t < s.length && a.length < e; t += 3)
    await Promise.all(s.slice(t, t + 3).map((e) => one(e).catch((e) => log("crowd pick", e.message))));
  return a.slice(0, e);
}
((window.crowdPicks29 = crowdPicks29),
  (EN.sets.foryou = [
    "Fans of {req} can't stop playing these — I think they're right up your alley.",
    "Here's what people who love {req} are playing right now. Picked just for you.",
    "I looked at what millions of listeners with your taste play. Fans of {req}, this one's for you.",
  ]),
  (ES.sets.foryou = [
    "Los fans de {req} no paran de escuchar estas. Creo que te van a encantar.",
    "Esto es lo que escucha la gente a la que le gusta {req}. Elegido para ti.",
  ]),
  (SETS.foryou = {
    title: () => (isEs() ? "Elegido para ti" : "Picked for you"),
    net: !0,
    build: async (e) => {
      const t = await crowdPicks29(6),
        n = {};
      t.forEach((e) =>
        (e.why29.via || []).forEach((e) => {
          n[e] = (n[e] || 0) + 1;
        }),
      );
      const s = Object.entries(n)
        .sort((e, t) => t[1] - e[1])
        .slice(0, 2)
        .map((e) => e[0]);
      return ((e.req = s.join(isEs() ? " y " : " and ") || (isEs() ? "tus artistas" : "your artists")), t);
    },
  }));
const _discover29 = SETS.discover.build;
SETS.discover.build = async (e) => {
  try {
    const e = (await crowdPicks29(6)).filter((e) => !(trackById(e.id) || (e.why29 && e.why29.known)));
    if (e.length >= 4) return e;
  } catch (e) {
    log("crowd discover", e.message);
  }
  return _discover29(e);
};
const _nextSetType29 = nextSetType;
nextSetType = function () {
  const e = _nextSetType29.apply(this, arguments),
    t = (null == prefs.djDiscover ? 50 : +prefs.djDiscover) / 100;
  return online() &&
    Date.now() >= CROWD29.offUntil &&
    !DJ.lastTypes.slice(-2).includes("foryou") &&
    Object.keys(profile29()).length >= 2 &&
    Math.random() < 0.25 + 0.3 * t
    ? "foryou"
    : e;
};
const _songLine29 = songLine;
function whyLine29(e) {
  const t = e.why29,
    n = isEs(),
    s = t.via.join(n ? " y " : " and "),
    a =
      t.fans >= 1e6
        ? Math.round(t.fans / 1e5) / 10 + (n ? " millones de" : " million")
        : t.fans >= 1e4
          ? Math.round(t.fans / 1e3) + (n ? " mil" : " thousand")
          : "";
  return n
    ? "Lo elegí porque los fans de " +
        s +
        " escuchan mucho a " +
        t.artist +
        (a ? " — tiene " + a + " fans." : ".")
    : pick([
        "Picked because fans of " + s + " play a lot of " + t.artist + ".",
        "Why this one? People who love " +
          s +
          " have " +
          t.artist +
          " on heavy rotation" +
          (a ? " — " + a + " fans and counting." : "."),
        t.known
          ? "You already know " + t.artist + ", and fans of " + s + " keep coming back to this one."
          : "New to you: " + t.artist + ". Fans of " + s + " can't get enough.",
      ]);
}
((songLine = async function (e, t) {
  const n = await _songLine29.apply(this, arguments),
    s = e && e.why29;
  return !s || !s.via || !s.via.length || (!t && Math.random() > 0.55) ? n : n + " " + whyLine29(e);
}),
  (window.whyLine29 = whyLine29));
