Object.assign(
  prefs,
  Object.assign(
    {
      trLang: (navigator.language || "en").slice(0, 2),
      trOn: !1,
      smartShuffle: !0,
      shake: !1,
      dblLike: !0,
      vizMode: 0,
      noiseVol: 0.8,
    },
    load("prefs", {}),
  ),
);
const sub = (t) => (ICON[t] ? ICON[t].replace('class="i" ', "") : ""),
  LANGS = [
    ["en", "English"],
    ["es", "Spanish"],
    ["fr", "French"],
    ["de", "German"],
    ["it", "Italian"],
    ["pt", "Portuguese"],
    ["ru", "Russian"],
    ["ja", "Japanese"],
    ["ko", "Korean"],
    ["zh-CN", "Chinese"],
    ["hi", "Hindi"],
    ["ar", "Arabic"],
    ["tr", "Turkish"],
    ["id", "Indonesian"],
    ["tl", "Filipino"],
    ["vi", "Vietnamese"],
    ["nl", "Dutch"],
    ["pl", "Polish"],
    ["sv", "Swedish"],
    ["uk", "Ukrainian"],
  ],
  trCache = new Map();
async function gtx(t, e) {
  const a =
      "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=" +
      encodeURIComponent(e) +
      "&dt=t&q=" +
      encodeURIComponent(t),
    n = await getJSON(a);
  return { text: (n[0] || []).map((t) => t[0] || "").join(""), from: n[2] || "" };
}
async function translateLines(t, e) {
  const a = [],
    n = [];
  let s = [];
  for (const e of t)
    (s.join("\n").length + e.length > 1500 && s.length && (n.push(s), (s = [])), s.push(e || " "));
  s.length && n.push(s);
  let o = "";
  for (const t of n) {
    const n = await gtx(t.join("\n"), e);
    o = o || n.from;
    const s = n.text.split("\n");
    for (let e = 0; e < t.length; e++) a.push((s[e] || "").trim());
  }
  return { lines: a, from: o };
}
const trState = { on: !1, lines: null, from: "", key: "" };
async function lyrTranslate(t) {
  const e = lyr.t;
  if (!e || !lyr.data) return void toast("No lyrics to translate");
  const a = lyr.lines.length ? lyr.lines.map((t) => t.text) : (lyr.data.plain || "").split(/\n/),
    n = e.id + "|" + prefs.trLang;
  if (((trState.on = !0), (trState.key = n), !t && trCache.has(n)))
    return (Object.assign(trState, trCache.get(n)), lyr.render(), void lyr.sync(audio.currentTime || 0, !0));
  $("#lyrSrc").textContent = "TRANSLATING…";
  try {
    const t = await translateLines(a, prefs.trLang);
    if (trState.key !== n) return;
    (t.from &&
      t.from.slice(0, 2) === prefs.trLang.slice(0, 2) &&
      toast(
        "These lyrics are already in " + (LANGS.find((t) => t[0] === prefs.trLang) || [0, prefs.trLang])[1],
      ),
      trCache.set(n, { lines: t.lines, from: t.from }),
      Object.assign(trState, { lines: t.lines, from: t.from }));
  } catch (t) {
    (toast("Translation failed: " + t.message), (trState.on = !1));
  }
  (lyr.render(), lyr.sync(audio.currentTime || 0, !0));
}
function trSheet() {
  openSheet(
    '<div class="h"><div class="meta"><div class="t">Translate lyrics</div><div class="s">Shows a translation under each line</div></div></div>' +
      (trState.on ? opt("off", ICON.close, "Turn translation off") : "") +
      LANGS.map(([t, e]) =>
        opt(
          "l:" + t,
          prefs.trLang === t ? "<b class='i' style='color:var(--cyan)'>✓</b>" : "<b class='i'>·</b>",
          e,
        ),
      ).join(""),
    (t) => {
      if ("off" === t)
        return (
          (trState.on = !1),
          (prefs.trOn = !1),
          savePrefs(),
          lyr.render(),
          void lyr.sync(audio.currentTime || 0, !0)
        );
      ((prefs.trLang = t.slice(2)), (prefs.trOn = !0), savePrefs(), lyrTranslate());
    },
  );
}
const _lyrRender = lyr.render.bind(lyr),
  _lyrReset = lyr.reset.bind(lyr),
  _lyrSet = lyr.set.bind(lyr);
((lyr.reset = function (t) {
  ((trState.lines = null), (trState.key = ""), _lyrReset(t));
}),
  (lyr.set = function (t, e) {
    ((trState.lines = null),
      (trState.key = ""),
      _lyrSet(t, e),
      e && prefs.trOn && ((trState.on = !0), lyrTranslate()));
  }),
  (lyr.render = function () {
    _lyrRender();
    const t = $("#lyrBody");
    t &&
      (t.classList.toggle("kara", !!ENG.karaoke),
      trState.on &&
        trState.lines &&
        !this.busy &&
        ((this.lines.length ? t.querySelectorAll("p[data-li]") : t.querySelectorAll("p")).forEach((t, e) => {
          const a = trState.lines[e];
          a &&
            a !== (t.textContent || "").trim() &&
            t.insertAdjacentHTML("beforeend", `<small class="tr">${esc(a)}</small>`);
        }),
        ($("#lyrSrc").textContent += " · " + (prefs.trLang || "").toUpperCase())));
  }),
  (() => {
    const t = $("#lyrFind");
    t &&
      (t.insertAdjacentHTML(
        "beforebegin",
        '<button class="chip" id="lyrTr">文A</button><button class="chip" id="lyrFacts">ⓘ</button>',
      ),
      ($("#lyrTr").onclick = () =>
        trState.on && trState.lines
          ? trSheet()
          : ((prefs.trOn = !0),
            savePrefs(),
            (trState.on = !0),
            lyrTranslate(),
            setTimeout(() => {
              trState.lines || trSheet();
            }, 50))),
      ($("#lyrTr").oncontextmenu = (t) => {
        (t.preventDefault(), trSheet());
      }),
      ($("#lyrFacts").onclick = () => P.cur && songFacts(P.cur)));
  })());
let moods = load("moods", {});
const saveMoods = () => save("moods", moods);
function analyzePCM(t, e) {
  const a = Math.round(0.0232 * e),
    n = Math.floor(t.length / a);
  if (n < 50) return null;
  const s = new Float32Array(n);
  let o = 0,
    i = 0;
  for (let e = 0; e < n; e++) {
    let n = 0;
    const r = e * a;
    for (let e = 0; e < a; e++) {
      const a = t[r + e];
      ((n += a * a), e && a >= 0 != t[r + e - 1] >= 0 && i++);
    }
    ((s[e] = Math.sqrt(n / a)), (o += s[e]));
  }
  const r = o / n,
    l = i / t.length,
    c = new Float32Array(n);
  for (let t = 1; t < n; t++) {
    const e = Math.log(1e-4 + s[t]) - Math.log(1e-4 + s[t - 1]);
    c[t] = e > 0 ? e : 0;
  }
  const d = e / a;
  let h = 0,
    m = 0;
  const u = Math.floor((60 * d) / 180),
    f = Math.ceil((60 * d) / 60);
  for (let t = u; t <= f; t++) {
    let e = 0;
    for (let a = t; a < n; a++) e += c[a] * c[a - t];
    e /= n - t;
    const a = Math.exp(-0.5 * Math.pow(Math.log2((60 * d) / t / 120) / 0.9, 2));
    e * a > h && ((h = e * a), (m = t));
  }
  let p = 0;
  for (let t = 0; t < n; t++) p += c[t];
  const g = m ? Math.round((60 * d) / m) : 0;
  return {
    e: +(0.65 * Math.min(1, r / 0.22) + 0.35 * Math.min(1, p / n / 0.18)).toFixed(3),
    b: +Math.min(1, l / 0.16).toFixed(3),
    bpm: g,
    v: 1,
  };
}
let moodCtx = null;
async function analyzeTrack(t) {
  if (!hasNative || !t.file || moods[t.id]) return moods[t.id];
  const e = Native.fileSize(t.file);
  if (!(e > 0) || e > 25e6) return null;
  const a = Native.readB64(t.file, 0, e);
  if (!a) return null;
  let n;
  (window.AudioContext || window.webkitAudioContext,
    (moodCtx =
      moodCtx || new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 22050, 22050)));
  try {
    n = await new Promise((t, e) => {
      const n = moodCtx.decodeAudioData(b64ToBytes(a).buffer, t, e);
      n && n.then && n.then(t, e);
    });
  } catch (e) {
    return ((moods[t.id] = { e: -1 }), saveMoods(), null);
  }
  const s = n.sampleRate,
    o = n.getChannelData(0),
    i = Math.floor(o.length / 2),
    r = Math.floor(22 * s),
    l = analyzePCM(o.subarray(Math.max(0, i - r), Math.min(o.length, i + r)), s);
  return ((moods[t.id] = l || { e: -1 }), saveMoods(), l);
}
const MOODS = {
  "mood:chill": { name: "😌 Chill", test: (t) => t.e < 0.42 && t.bpm < 112 },
  "mood:energy": { name: "⚡ Energy", test: (t) => t.e >= 0.6 && t.bpm >= 110 },
  "mood:focus": { name: "🎯 Focus", test: (t) => t.e >= 0.3 && t.e < 0.62 && t.b < 0.5 },
  "mood:bright": { name: "☀️ Bright & upbeat", test: (t) => t.b >= 0.5 && t.e >= 0.45 },
  "mood:night": { name: "🌙 Late night", test: (t) => t.e < 0.5 && t.b < 0.42 },
};
for (const [t, e] of Object.entries(MOODS))
  SMART[t] = {
    name: e.name,
    mood: !0,
    ids: () =>
      allSongs()
        .filter((t) => moods[t.id] && moods[t.id].e >= 0 && e.test(moods[t.id]))
        .map((t) => t.id),
  };
const moodJob = { running: !1, done: 0, total: 0 };
async function analyzeLibrary(t) {
  if (moodJob.running) return;
  const e = library.filter((t) => t.file && !moods[t.id]);
  if (e.length) {
    ((moodJob.running = !0),
      (moodJob.done = 0),
      (moodJob.total = e.length),
      t && toast("Analyzing " + e.length + " songs for mood mixes…", 3e3));
    for (const a of e) {
      if (!t && !audio.paused && Math.random() < 0) break;
      try {
        await analyzeTrack(a);
      } catch (t) {
        log("mood", a.title, t.message);
      }
      (moodJob.done++, await sleep(t ? 30 : 400));
    }
    ((moodJob.running = !1),
      t &&
        toast(
          "Mood mixes ready · " +
            Object.keys(MOODS)
              .map((t) => SMART[t].ids().length)
              .reduce((t, e) => t + e, 0) +
            " placements",
        ),
      "playlists" === libMode && renderPlaylists());
  } else t && toast("Every song is already analyzed");
}
const _finishJob = finishJob;
function smartOrder(t, e) {
  const w = (t) =>
      1 +
      (liked.has(t.id) ? 1.6 : 0) +
      Math.min(1.2, (t.plays || 0) / 8) -
      (t.lastPlayed && Date.now() - t.lastPlayed < 108e5 ? 0.7 : 0),
    a = t
      .filter((t) => t !== e)
      .map((t) => ({ t, k: Math.pow(Math.random(), 1 / Math.max(0.2, w(t))) }))
      .sort((t, e) => e.k - t.k)
      .map((t) => t.t),
    n = e ? [e] : [],
    art = (t) => norm((t.artist || "").split(/,|&| x | feat/i)[0]);
  for (; a.length;) {
    const t = n.length ? art(n[n.length - 1]) : null,
      e = {};
    let s = null;
    for (const t of a) {
      const a = art(t);
      ((e[a] = (e[a] || 0) + 1), (!s || e[a] > e[s]) && (s = a));
    }
    let o =
      s !== t && 2 * e[s] > a.length ? a.findIndex((t) => art(t) === s) : a.findIndex((e) => art(e) !== t);
    (o < 0 && (o = 0), n.push(a.splice(o, 1)[0]));
  }
  return n;
}
finishJob = function (t, e) {
  (_finishJob(t, e), setTimeout(() => analyzeTrack(e).catch(() => {}), 4e3));
};
const _applyShuffle = applyShuffle;
async function smartSprinkle() {
  if (!prefs.smartShuffle || !prefs.smartRecs || !navigator.onLine) return;
  const t = P.queue.find((t) => t && !/^local_/.test(t.id) && !t.live && !t.direct);
  if (t)
    try {
      const e = await withTimeout(ytMix("RDAMVM" + t.id, t.id), 12e3, "mix"),
        a = new Set(P.queue.map((t) => t.id)),
        n = ((e && e.tracks) || [])
          .filter((t) => t.id && !a.has(t.id))
          .slice(0, 6)
          .map((t) => Object.assign({}, t, { rec: !0 }));
      let s = P.idx + 3;
      for (const t of n) {
        if (s > P.queue.length) break;
        (P.queue.splice(s, 0, t), (s += 4));
      }
      n.length && log("smart shuffle added", n.length, "recommendations");
    } catch (t) {
      log("smart recs", t.message);
    }
}
applyShuffle = function (t) {
  if (!t || !prefs.smartShuffle) return _applyShuffle(t);
  const e = P.queue[P.idx];
  ((P.orig = P.queue.slice()),
    (P.queue = smartOrder(P.queue, e)),
    (P.idx = 0),
    P.ctx && !/SMART/.test(P.ctx) && (P.ctx = P.ctx + " · SMART SHUFFLE"),
    smartSprinkle());
};
const factCache = new Map();
async function wikiSummary(t) {
  const e = await getJSON(
      "https://en.wikipedia.org/w/api.php?action=query&list=search&srlimit=3&format=json&srsearch=" +
        encodeURIComponent(t),
    ),
    a = (e.query && e.query.search) || [];
  for (const t of a)
    try {
      const e = await getJSON(
        "https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(t.title.replace(/ /g, "_")),
      );
      if (e && e.extract && "disambiguation" !== e.type)
        return {
          title: e.title,
          text: e.extract,
          url: e.content_urls && e.content_urls.mobile && e.content_urls.mobile.page,
          img: e.thumbnail && e.thumbnail.source,
        };
    } catch (t) {}
  return null;
}
async function mbRecording(t) {
  const e =
      `recording:"${ctitle5(t.title, t.artist).replace(/"/g, "")}"` +
      (t.artist ? ` AND artist:"${mArtist5(t.artist).replace(/"/g, "")}"` : ""),
    a = ((
      await getJSON(
        "https://musicbrainz.org/ws/2/recording?fmt=json&limit=3&query=" + encodeURIComponent(e),
        { "User-Agent": "Tunebox/5.0 ( personal music player )" },
      )
    ).recordings || [])[0];
  if (!a) return null;
  const n = (a.releases || [])
    .slice()
    .sort((t, e) => String(t.date || "9999").localeCompare(String(e.date || "9999")))[0];
  return {
    title: a.title,
    artist: (a["artist-credit"] || []).map((t) => t.name + (t.joinphrase || "")).join(""),
    first: a["first-release-date"] || (n && n.date) || "",
    album: n && n.title,
    tags: (a.tags || [])
      .sort((t, e) => e.count - t.count)
      .slice(0, 5)
      .map((t) => t.name),
    len: a.length ? Math.round(a.length / 1e3) : 0,
  };
}
const VER5 =
    /^(.*\b(remix|mix|edit|version|remaster(ed)?|live|acoustic|instrumental|extended|sped ?up|slowed|reverb|demo|mono|stereo|radio|single|bonus|explicit|clean|unplugged|session|cover|karaoke|a cappella|acapella|deluxe|edition|reprise|interlude|intro|outro|rework|vip|bootleg|mashup|nightcore|8d|bass ?boosted)\b.*|from .+|\d{4}( .*)?)$/i,
  ctitle5 = (t, e) => {
    let a = String(t || "")
      .replace(
        /\s*[\(\[][^\)\]]*(official|video|audio|lyrics?|visuali[sz]er|remaster|hd|4k|mv)[^\)\]]*[\)\]]/gi,
        "",
      )
      .replace(/\s*\|.*$/, "")
      .trim();
    const n = a.match(/^(.+?)\s+[-–—]\s+(.+)$/);
    if (!n) return a;
    const s = n[1].trim(),
      o = n[2].trim(),
      i = String(e || "")
        .replace(/\s*-\s*Topic$/i, "")
        .toLowerCase()
        .trim();
    return i &&
      (s.toLowerCase() === i || s.toLowerCase().startsWith(i + " ") || s.toLowerCase().startsWith(i + ","))
      ? o
      : VER5.test(o) || (/[\(\[]/.test(s) && !/[\(\[]/.test(o))
        ? s
        : o;
  },
  mArtist5 = (t) =>
    String(t || "")
      .replace(/\s*-\s*Topic$/i, "")
      .split(/,|&| x | feat\.?| ft\.?/i)[0]
      .trim();
async function songFacts(t) {
  if (t.live || t.direct) return void toast("Facts are for songs");
  const e = t.id;
  openSheet(
    sheetHead(t) +
      `<div id="factBody" style="padding:6px 14px 14px">${loadingHTML.replace("padding-top:80px", "padding-top:20px")}</div>`,
    () => !0,
  );
  let a = factCache.get(e);
  if (!a) {
    const n = ctitle5(t.title, t.artist),
      s = mArtist5(t.artist),
      [o, i, r] = await Promise.all([
        wikiSummary(`${n} ${s} song`).catch(() => null),
        wikiSummary(`${s} musician`).catch(() => null),
        mbRecording(t).catch(() => null),
      ]);
    ((a = { song: o && norm(o.title).includes(norm(n).split(" ")[0]) ? o : null, art: i, mb: r }),
      factCache.set(e, a));
  }
  const n = $("#factBody");
  if (!n) return;
  const s = a.mb,
    o = [];
  s &&
    (s.first && o.push(["Released", s.first]),
    s.album && o.push(["First album", s.album]),
    s.tags.length && o.push(["Genres", s.tags.join(", ")]));
  const i = moods[t.id];
  (i &&
    i.e >= 0 &&
    o.push([
      "Feel",
      `${i.bpm ? "~" + i.bpm + " BPM · " : ""}energy ${Math.round(100 * i.e)}% · brightness ${Math.round(100 * i.b)}%`,
    ]),
    t.plays && o.push(["You've played it", t.plays + (1 === t.plays ? " time" : " times")]));
  const card = (t, e) =>
    e
      ? `<div class="fact hud">${e.img ? `<img src="${esc(e.img)}" alt="">` : ""}<div><div class="label" style="margin:0 0 4px">${t}</div><b>${esc(e.title)}</b><p>${esc(e.text.slice(0, 520))}${e.text.length > 520 ? "…" : ""}</p>${e.url ? `<button class="chip" data-o="url:${esc(e.url)}">Read on Wikipedia</button>` : ""}</div></div>`
      : "";
  ((n.innerHTML =
    (o.length
      ? `<div class="facts">${o.map((t) => `<div><span class="stat">${esc(t[0])}</span><b>${esc(t[1])}</b></div>`).join("")}</div>`
      : "") +
    card("About the song", a.song) +
    card("About the artist", a.art) +
    (o.length || a.song || a.art ? "" : '<p class="stat">Nothing found for this one.</p>') +
    '<p class="stat" style="margin-top:10px;font-size:11px">Sources: Wikipedia (CC BY-SA), MusicBrainz</p>'),
    ($("#sheet").onclick = (t) => {
      const e = t.target.closest("[data-o^='url:']");
      e && hasNative && Native.openIntent("android.intent.action.VIEW", e.dataset.o.slice(4));
    }));
}
const VIZ_MODES = ["Radial", "Bars", "Wave", "Particles", "Tunnel", "Spiral", "Mirror", "Starburst"],
  viz = (() => {
    let t,
      e,
      a,
      n,
      s,
      o,
      i = 0,
      r = !1,
      l = Math.min(2, devicePixelRatio || 1),
      c = (prefs.vizMode || 0) % 8,
      d = [],
      h = [],
      m = 0,
      u = 0,
      f = 0;
    const p = new Uint8Array(256),
      g = new Uint8Array(1024),
      v = new Uint8Array(256);
    function showUi() {
      (t.classList.add("ui"), clearTimeout(o), (o = setTimeout(() => t.classList.remove("ui"), 3500)));
    }
    function label() {
      ((t.querySelector("[data-vz=mode]").textContent = "◐ " + VIZ_MODES[c]),
        P.cur &&
          ((t.querySelector(".vt").textContent = P.cur.title),
          (t.querySelector(".vs").textContent = P.cur.artist || "")));
    }
    function resize() {
      ((n = innerWidth),
        (s = innerHeight),
        (e.width = n * l),
        (e.height = s * l),
        a.setTransform(l, 0, 0, l, 0, 0));
    }
    function data() {
      if (!ENG.freq(p)) {
        const t = audio.currentTime || 0,
          e = audio.paused ? 0 : 0.5 + 0.5 * Math.abs(Math.sin(4.2 * t));
        for (let t = 0; t < 256; t++) {
          const a = audio.paused
            ? 8
            : 255 * e * (t < 30 ? 0.9 : t < 90 ? 0.6 : 0.3) * (0.5 + 0.5 * Math.random());
          ((v[t] += 0.2 * (a - v[t])), (p[t] = v[t]));
        }
      }
      if (!ENG.timeData || !ENG.timeData(g))
        for (let t = 0; t < g.length; t++)
          g[t] = 128 + 0.4 * (p[(t >> 2) & 255] - 60) * Math.sin(t / 9 + performance.now() / 120);
      let t = 0;
      for (let e = 1; e < 12; e++) t += p[e];
      return t / 2805;
    }
    function frame() {
      if (!r) return;
      i = requestAnimationFrame(frame);
      const t = data();
      ((f = (f + 0.25 + 1.5 * t) % 360),
        (a.fillStyle =
          3 === c || 7 === c ? "rgba(3,5,12,.22)" : 5 === c ? "rgba(3,5,12,.18)" : "rgba(3,5,12,.35)"),
        a.fillRect(0, 0, n, s));
      const e = n / 2,
        o = s / 2,
        l = Math.min(n, s) * (0.18 + 0.08 * t);
      if (0 === c) {
        const i = 120;
        for (let t = 0; t < i; t++) {
          const r = p[Math.floor(180 * Math.pow(t / i, 1.5)) + 1] / 255,
            c = (t / i) * Math.PI * 2 - Math.PI / 2,
            d = 10 + r * Math.min(n, s) * 0.3;
          ((a.strokeStyle = `hsla(${(f + 3 * t) % 360},95%,${55 + 20 * r}%,${0.55 + 0.45 * r})`),
            (a.lineWidth = Math.max(2, (2 * Math.PI * l) / i - 2)),
            a.beginPath(),
            a.moveTo(e + Math.cos(c) * l, o + Math.sin(c) * l),
            a.lineTo(e + Math.cos(c) * (l + d), o + Math.sin(c) * (l + d)),
            a.stroke());
        }
        (a.beginPath(),
          a.arc(e, o, l - 6, 0, 2 * Math.PI),
          (a.strokeStyle = `hsla(${f},90%,70%,.7)`),
          (a.lineWidth = 2 + 6 * t),
          a.stroke());
      } else if (1 === c) {
        const t = 64,
          e = n / t;
        for (let n = 0; n < t; n++) {
          const o = (p[Math.floor(200 * Math.pow(n / t, 1.6)) + 1] / 255) * s * 0.8,
            i = a.createLinearGradient(0, s, 0, s - o);
          (i.addColorStop(0, `hsl(${(f + 2 * n) % 360},90%,45%)`),
            i.addColorStop(1, `hsl(${(f + 80 + 2 * n) % 360},95%,65%)`),
            (a.fillStyle = i),
            a.fillRect(n * e + 2, s - o, e - 4, o),
            (a.globalAlpha = 0.25),
            a.fillRect(n * e + 2, 0, e - 4, 0.25 * o),
            (a.globalAlpha = 1));
        }
      } else if (2 === c)
        for (let e = 0; e < 3; e++) {
          (a.beginPath(),
            (a.lineWidth = 3 - e),
            (a.strokeStyle = `hsla(${(f + 60 * e) % 360},95%,62%,${0.9 - 0.25 * e})`));
          for (let i = 0; i < g.length; i += 4) {
            const r = (i / g.length) * n,
              l = o + ((g[i] - 128) / 128) * s * (0.32 + 0.06 * e) * (1 + t);
            i ? a.lineTo(r, l) : a.moveTo(r, l);
          }
          a.stroke();
        }
      else if (4 === c) {
        m = (m + 0.6 + 3 * t) % 40;
        for (let t = 0; t < 18; t++) {
          const i = (40 * t + m) * (Math.min(n, s) / 700) * (1 + 0.08 * t),
            r = p[(9 * t + 2) % 200] / 255;
          (a.beginPath(),
            (a.lineWidth = 1 + 5 * r),
            (a.strokeStyle = `hsla(${(f + 18 * t) % 360},95%,${45 + 25 * r}%,${0.15 + 0.75 * r})`));
          const l = 6,
            c = f / 60 + 0.12 * t;
          for (let t = 0; t <= l; t++) {
            const n = c + (t / l) * Math.PI * 2,
              s = e + Math.cos(n) * i,
              r = o + Math.sin(n) * i;
            t ? a.lineTo(s, r) : a.moveTo(s, r);
          }
          a.stroke();
        }
      } else if (5 === c) {
        const i = 180;
        u += 0.004 + 0.03 * t;
        for (let t = 0; t < i; t++) {
          const r = p[Math.floor((t / i) * 200) + 1] / 255,
            l = 0.21 * t + u,
            c = 12 + (t * (Math.min(n, s) / 2 - 20)) / i;
          ((a.fillStyle = `hsla(${(f + 2 * t) % 360},95%,${50 + 25 * r}%,${0.3 + 0.7 * r})`),
            a.beginPath(),
            a.arc(e + Math.cos(l) * c, o + Math.sin(l) * c, 1.5 + 7 * r, 0, 2 * Math.PI),
            a.fill());
        }
      } else if (6 === c) {
        const t = 48,
          e = n / t;
        for (let n = 0; n < t; n++) {
          const i = Math.abs(n - t / 2) / (t / 2),
            r = (p[Math.floor(180 * Math.pow(i, 1.4)) + 1] / 255) * s * 0.42;
          ((a.fillStyle = `hsla(${(f + 160 * i) % 360},95%,60%,.9)`),
            a.fillRect(n * e + 2, o - r, e - 4, 2 * r),
            (a.fillStyle = `hsla(${(f + 160 * i) % 360},95%,75%,.25)`),
            a.fillRect(n * e + 2, o - r - 6, e - 4, 3),
            a.fillRect(n * e + 2, o + r + 3, e - 4, 3));
        }
      } else if (7 === c) {
        if (t > 0.45 && Math.random() < 0.6)
          for (let e = 0; e < 6; e++)
            h.push({
              a: Math.random() * Math.PI * 2,
              d: 0,
              s: 6 + 18 * t,
              h: (f + 120 * Math.random()) % 360,
              w: 1 + 3 * Math.random(),
            });
        for (const t of h)
          ((t.d += t.s),
            (a.strokeStyle = `hsla(${t.h},95%,65%,${Math.max(0, 1 - t.d / Math.max(n, s))})`),
            (a.lineWidth = t.w),
            a.beginPath(),
            a.moveTo(e + Math.cos(t.a) * t.d * 0.6, o + Math.sin(t.a) * t.d * 0.6),
            a.lineTo(e + Math.cos(t.a) * t.d, o + Math.sin(t.a) * t.d),
            a.stroke());
        h = h.filter((t) => t.d < Math.max(n, s)).slice(-300);
        const i = a.createRadialGradient(e, o, 0, e, o, l * (1 + t));
        (i.addColorStop(0, `hsla(${f},100%,80%,.9)`),
          i.addColorStop(1, "transparent"),
          (a.fillStyle = i),
          a.beginPath(),
          a.arc(e, o, l * (1 + t), 0, 2 * Math.PI),
          a.fill());
      } else {
        if (d.length < 260)
          for (let a = 0; a < 3 + 12 * t; a++) {
            const a = Math.random() * Math.PI * 2,
              n = 1 + 3 * Math.random() + 8 * t;
            d.push({
              x: e,
              y: o,
              vx: Math.cos(a) * n,
              vy: Math.sin(a) * n,
              l: 1,
              h: (f + 80 * Math.random()) % 360,
              r: 1 + 3 * Math.random(),
            });
          }
        for (const e of d)
          ((e.x += e.vx * (1 + 2 * t)),
            (e.y += e.vy * (1 + 2 * t)),
            (e.l -= 0.008),
            (a.fillStyle = `hsla(${e.h},95%,65%,${e.l})`),
            a.beginPath(),
            a.arc(e.x, e.y, e.r * (1 + t), 0, 2 * Math.PI),
            a.fill());
        ((d = d.filter((t) => t.l > 0 && t.x > -20 && t.x < n + 20 && t.y > -20 && t.y < s + 20)),
          a.beginPath(),
          a.arc(e, o, 0.6 * l, 0, 2 * Math.PI),
          (a.fillStyle = `hsla(${f},90%,60%,${0.25 + 0.5 * t})`),
          a.fill());
      }
    }
    function close() {
      ((r = !1),
        cancelAnimationFrame(i),
        t && t.classList.remove("show"),
        hasNative && !car.on && Native.keepScreen(!1));
    }
    return {
      open: function open() {
        (t ||
          (document.body.insertAdjacentHTML(
            "beforeend",
            '<div id="vizFull"><canvas></canvas><div class="vizui"><div class="vt"></div><div class="vs"></div><div class="vbtns"><button class="chip" data-vz="mode"></button><button class="chip" data-vz="prev" aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg></button><button class="chip" data-vz="play" aria-label="Play or pause"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button><button class="chip" data-vz="next" aria-label="Next"><svg viewBox="0 0 24 24"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg></button><button class="chip" data-vz="close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg></button></div></div></div>',
          ),
          (t = $("#vizFull")),
          (e = t.querySelector("canvas")),
          (a = e.getContext("2d")),
          (t.onclick = (t) => {
            const e = t.target.closest("[data-vz]");
            if (e) {
              const t = e.dataset.vz;
              ("mode" === t && ((c = (c + 1) % VIZ_MODES.length), (prefs.vizMode = c), savePrefs()),
                "prev" === t && prev(),
                "next" === t && next(!1),
                "play" === t && toggle(),
                "close" === t && close(),
                label());
            }
            showUi();
          }),
          addEventListener("resize", () => r && resize())),
          (r = !0),
          t.classList.add("show"),
          resize(),
          label(),
          showUi(),
          hasNative && Native.keepScreen(!0),
          (i = requestAnimationFrame(frame)),
          ENG.enhanced ||
            toast("Turn on Enhanced audio in System for a visualizer that follows the real sound", 3500));
      },
      close,
      label,
      get on() {
        return r;
      },
    };
  })();
function setKaraoke(t) {
  !t || ENG.enhanced
    ? P.cur && (P.cur.live || P.cur.direct) && t
      ? toast("Karaoke works on songs, not radio")
      : (ENG.setKaraoke(t),
        document.body.classList.toggle("karaoke", !!t),
        t
          ? (openFull(), showLyrics(!0), toast("🎤 Karaoke on · vocals reduced", 2500))
          : toast("Karaoke off"),
        lyr.render(),
        lyr.sync(audio.currentTime || 0, !0))
    : toast("Karaoke needs Enhanced audio (System → Audio)", 3500);
}
let alarm = load("alarm", {
  on: !1,
  hh: 7,
  mm: 0,
  fade: 2,
  src: "liked",
  days: [1, 2, 3, 4, 5],
  repeat: !0,
  label: "",
});
const saveAlarm = () => save("alarm", alarm);
function nextAlarmTime(t) {
  const e = new Date();
  for (let a = 0; a < 8; a++) {
    const n = new Date(e.getFullYear(), e.getMonth(), e.getDate() + a, t.hh, t.mm, 0, 0);
    if (!(n <= e) && (!(t.repeat && t.days && t.days.length) || t.days.includes(n.getDay())))
      return n.getTime();
  }
  return 0;
}
function scheduleAlarm(t) {
  if (!hasNative) return;
  if ((Native.cancelAlarm(), !alarm.on)) return;
  const e = nextAlarmTime(alarm);
  if (!e) return;
  const a = Native.setAlarm(e);
  ("noperm" === a
    ? (toast("Allow Tunebox to set alarms (System → Notifications & alarm)", 3500),
      t || Native.openIntent("android.settings.REQUEST_SCHEDULE_EXACT_ALARM", "package:com.tunebox.app"))
    : "ok" !== a && toast("Alarm error: " + a),
    (alarm.next = e),
    saveAlarm());
}
const alarmSources = () => [
  ["dj", "🎧 Your AI DJ (talks you awake)"],
  ["liked", "♥ Liked songs"],
  ["library", "Whole library, shuffled"],
  ["mood:bright", "☀️ Bright & upbeat mix"],
  ...playlists.map((t) => ["pl:" + t.id, t.name]),
  ...favStations.slice(0, 8).map((t) => ["stn:" + t.stationuuid, "📻 " + t.name]),
];
function alarmSheet() {
  const t = alarm.on && nextAlarmTime(alarm);
  openSheet(
    `<div class="alarmhd"><input type="time" id="alTime" value="${String(alarm.hh).padStart(2, "0")}:${String(alarm.mm).padStart(2, "0")}"><div class="stat" id="alNext">${t ? "Rings " + new Date(t).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" }) : "Off"}</div></div>\n    <div class="days">${["S", "M", "T", "W", "T", "F", "S"].map((t, e) => `<button class="chip ${alarm.days.includes(e) ? "on" : ""}" data-o="day:${e}">${t}</button>`).join("")}<button class="chip ${alarm.repeat ? "" : "on"}" data-o="once">Once</button></div>\n    <div class="set"><div class="meta"><div class="t">Wake up to</div></div><select id="alSrc">${alarmSources()
      .map(([t, e]) => `<option value="${esc(t)}" ${alarm.src === t ? "selected" : ""}>${esc(e)}</option>`)
      .join(
        "",
      )}</select></div>\n    <div class="set"><div class="meta"><div class="t">Gentle fade-in</div></div><select id="alFade">${[0, 1, 2, 5, 10].map((t) => `<option value="${t}" ${+alarm.fade === t ? "selected" : ""}>${t ? t + " min" : "Off"}</option>`).join("")}</select></div>\n    <div style="padding:10px 14px;display:flex;gap:8px"><button class="btn full" data-o="save">${alarm.on ? "Update alarm" : "Set alarm"}</button>${alarm.on ? '<button class="btn ghost" data-o="off">Turn off</button>' : ""}</div>\n    <div style="padding:0 14px 12px"><button class="btn ghost small" data-o="test">Test now</button></div>`,
    (t) => {
      if (t.startsWith("day:")) {
        const e = +t.slice(4);
        return (
          (alarm.days = alarm.days.includes(e) ? alarm.days.filter((t) => t !== e) : alarm.days.concat(e)),
          (alarm.repeat = !0),
          $$(".days .chip").forEach((t, e) =>
            t.classList.toggle("on", e < 7 ? alarm.days.includes(e) : !alarm.repeat),
          ),
          !0
        );
      }
      if ("once" === t)
        return (
          (alarm.repeat = !alarm.repeat),
          $$(".days .chip").forEach((t, e) =>
            t.classList.toggle("on", e < 7 ? alarm.days.includes(e) && alarm.repeat : !alarm.repeat),
          ),
          !0
        );
      const [e, a] = ($("#alTime").value || "7:00").split(":").map(Number);
      if (
        ((alarm.hh = e),
        (alarm.mm = a),
        (alarm.src = $("#alSrc").value),
        (alarm.fade = +$("#alFade").value),
        "save" === t)
      ) {
        ((alarm.on = !0), saveAlarm(), scheduleAlarm());
        const t = nextAlarmTime(alarm);
        toast(t ? "⏰ Alarm set · " + fmtUntil(t - Date.now()) + " from now" : "Pick at least one day", 3500);
      }
      ("off" === t && ((alarm.on = !1), saveAlarm(), scheduleAlarm(), toast("Alarm off")),
        "test" === t && (saveAlarm(), setTimeout(() => ringAlarm(!0), 300)));
    },
  );
}
const fmtUntil = (t) => {
  const e = Math.round(t / 6e4),
    a = Math.floor(e / 60);
  return a ? a + "h " + (e % 60) + "m" : e + " min";
};
let alarmFade = null;
function ringAlarm(t) {
  let e = [];
  const a = alarm.src || "liked";
  if (a.startsWith("stn:")) {
    const t = favStations.find((t) => t.stationuuid === a.slice(4));
    t && (e = [stationTrack(t)]);
  } else if (a.startsWith("pl:")) {
    const t = playlists.find((t) => t.id === a.slice(3));
    e = t ? t.ids.map(inLib).filter(Boolean) : [];
  } else SMART[a] && (e = SMART[a].ids().map(inLib).filter(Boolean));
  if ((e.length || (e = library.slice()), !e.length))
    return void toast("⏰ Alarm! (add songs to wake up to music)");
  e = a.startsWith("stn:") ? e : smartOrder(e, null);
  const n = 6e4 * (+alarm.fade || 0);
  if ((clearInterval(alarmFade), ENG.setVol(n ? 0.02 : 1), playList(e, 0, "⏰ ALARM"), n)) {
    const t = Date.now();
    alarmFade = setInterval(() => {
      const e = Math.min(1, (Date.now() - t) / n);
      (ENG.setVol(0.02 + 0.98 * e * e), e >= 1 && clearInterval(alarmFade));
    }, 500);
  }
  (openFull(), showAlarmScreen(), !t && alarm.repeat ? scheduleAlarm() : t || ((alarm.on = !1), saveAlarm()));
}
function showAlarmScreen() {
  let t = $("#alarmScr");
  t ||
    (document.body.insertAdjacentHTML(
      "beforeend",
      '<div id="alarmScr"><div class="aclock"></div><div class="stat">GOOD MORNING</div><div class="anow"></div><button class="btn big" data-a="stop">Stop</button><button class="btn ghost" data-a="snooze">Snooze 9 min</button></div>',
    ),
    (t = $("#alarmScr")));
  const tick = () => {
    ((t.querySelector(".aclock").textContent = new Date().toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    })),
      (t.querySelector(".anow").textContent = P.cur
        ? P.cur.title + (P.cur.artist ? " · " + P.cur.artist : "")
        : ""));
  };
  (tick(),
    clearInterval(t._t),
    (t._t = setInterval(tick, 5e3)),
    t.classList.add("show"),
    (t.onclick = (e) => {
      const a = e.target.closest("[data-a]");
      a &&
        (clearInterval(alarmFade),
        clearInterval(t._t),
        t.classList.remove("show"),
        ENG.setVol(1),
        "snooze" === a.dataset.a &&
          (audio.pause(), hasNative && Native.setAlarm(Date.now() + 54e4), toast("Snoozing 9 minutes")));
    }));
}
window.onAlarm = () => ringAlarm(!1);
const NOISES = {
  rain: "🌧 Rain",
  thunder: "⛈ Thunderstorm",
  fire: "🔥 Campfire",
  wind: "🍃 Wind",
  waterfall: "🏞 Waterfall",
  space: "🪐 Deep space",
  ocean: "🌊 Ocean waves",
  stream: "💧 Stream",
  fan: "🌀 Fan",
  white: "⬜ White noise",
  pink: "🌸 Pink noise",
  brown: "🟫 Brown noise",
  night: "🦗 Night crickets",
};
function genNoise(t, e, a) {
  const n = e * a,
    s = new Float32Array(n);
  let o = 0,
    i = 0,
    r = 0,
    l = 0,
    c = 0,
    d = 0,
    h = 0,
    m = 0,
    u = 0,
    f = 0,
    p = 12345;
  const rnd = () => ((p = (1664525 * p + 1013904223) >>> 0), (p / 4294967296) * 2 - 1),
    pink = (t) => {
      ((o = 0.99886 * o + 0.0555179 * t),
        (i = 0.99332 * i + 0.0750759 * t),
        (r = 0.969 * r + 0.153852 * t),
        (l = 0.8665 * l + 0.3104856 * t),
        (c = 0.55 * c + 0.5329522 * t),
        (d = -0.7616 * d - 0.016898 * t));
      const e = o + i + r + l + c + d + h + 0.5362 * t;
      return ((h = 0.115926 * t), 0.11 * e);
    },
    brown = (t) => ((m = (m + 0.02 * t) / 1.02), 3.5 * m),
    g = [];
  for (let e = 0; e < n; e++) {
    const n = rnd(),
      o = e / a;
    let i = 0;
    if ("white" === t) i = 0.35 * n;
    else if ("pink" === t) i = pink(n);
    else if ("brown" === t) i = brown(n);
    else if ("fan" === t)
      ((u += 0.06 * (brown(n) - u)),
        (i = 1.4 * u + 0.015 * Math.sin(2 * Math.PI * 58 * o) + 0.15 * pink(rnd())));
    else if ("ocean" === t) {
      const t = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin((2 * Math.PI * o) / 9 - Math.PI / 2), 2.2);
      ((u += (0.02 + 0.18 * t) * (pink(n) - u)), (i = 2.4 * u * t + 0.25 * brown(rnd())));
    } else if ("stream" === t)
      ((u += 0.35 * (pink(n) - u)),
        (f += 0.08 * (u - f)),
        (i = 2.2 * (u - f) * (0.8 + 0.2 * Math.sin(2 * Math.PI * o * 0.7))));
    else if ("rain" === t)
      ((u += 0.5 * (pink(n) - u)),
        (i = 0.55 * u + 0.25 * brown(rnd())),
        rnd() > 0.9985 && g.push({ a: 0.25 + 0.35 * Math.random(), f: 2500 + 4e3 * Math.random(), p: 0 }));
    else if ("thunder" === t) {
      ((u += 0.5 * (pink(n) - u)),
        (i = 0.6 * u + 0.3 * brown(rnd())),
        rnd() > 0.9988 && g.push({ a: 0.2 + 0.3 * Math.random(), f: 2500 + 3500 * Math.random(), p: 0 }));
      const t = o % 14,
        e = t > 6 && t < 11 ? Math.exp(0.9 * -(t - 6)) * (0.6 + 0.4 * Math.sin(3.1 * o)) : 0;
      ((f += 0.01 * (6 * brown(rnd()) - f)), (i += f * e * 1.4));
    } else if ("fire" === t) {
      if (
        ((u += 0.03 * (brown(n) - u)),
        (i = 1.2 * u),
        rnd() > 0.9975 && g.push({ a: 0.35 + 0.5 * Math.random(), f: 600 + 2500 * Math.random(), p: 0 }),
        rnd() > 0.99985)
      )
        for (let t = 0; t < 4; t++)
          g.push({ a: 0.5, f: 300 + 900 * Math.random(), p: -Math.floor(400 * Math.random()) });
    } else if ("wind" === t) {
      const t =
        0.35 +
        0.65 *
          Math.pow(0.5 + 0.5 * Math.sin((2 * Math.PI * o) / 7.3) * Math.sin((2 * Math.PI * o) / 2.9 + 1), 2);
      ((u += (0.01 + 0.05 * t) * (pink(n) - u)), (f += 0.002 * (u - f)), (i = 3.2 * (u - 0.5 * f) * t));
    } else
      "waterfall" === t
        ? ((u += 0.7 * (0.6 * n + pink(rnd()) - u)), (i = 0.9 * u + 0.5 * brown(rnd())))
        : "space" === t
          ? ((u += 0.004 * (brown(n) - u)),
            (i =
              2 * u +
              0.05 * Math.sin(2 * Math.PI * 55 * o) * (0.6 + 0.4 * Math.sin((2 * Math.PI * o) / 9)) +
              0.025 * Math.sin(2 * Math.PI * 82.5 * o) * (0.5 + 0.5 * Math.sin((2 * Math.PI * o) / 13))))
          : "night" === t &&
            ((i = 0.35 * brown(n)),
            (i +=
              Math.floor(2.3 * o) % 3 == 0 && (2.3 * o) % 1 < 0.35
                ? Math.sin(2 * Math.PI * 4400 * o) * Math.max(0, Math.sin(2 * Math.PI * 30 * o)) * 0.07
                : 0));
    for (let t = g.length - 1; t >= 0; t--) {
      const e = g[t];
      (e.p++,
        e.p < 0 ||
          ((i += Math.sin((2 * Math.PI * e.f * e.p) / a) * e.a * Math.exp(-e.p / (0.004 * a)) * 0.5),
          e.p > 0.03 * a && g.splice(t, 1)));
    }
    s[e] = i;
  }
  const v = a;
  for (let t = 0; t < v; t++) {
    const e = t / v;
    s[t] = s[t] * e + s[n - v + t] * (1 - e);
  }
  const y = s.subarray(0, n - v);
  let b = 0;
  for (let t = 0; t < y.length; t++) b = Math.max(b, Math.abs(y[t]));
  const M = b ? 0.7 / b : 1;
  for (let t = 0; t < y.length; t++) y[t] *= M;
  return y;
}
function wavBytes(t, e) {
  const a = t.length,
    n = new Uint8Array(44 + 2 * a),
    s = new DataView(n.buffer),
    w = (t, e) => {
      for (let a = 0; a < 4; a++) n[t + a] = e.charCodeAt(a);
    };
  (w(0, "RIFF"),
    s.setUint32(4, 36 + 2 * a, !0),
    w(8, "WAVE"),
    w(12, "fmt "),
    s.setUint32(16, 16, !0),
    s.setUint16(20, 1, !0),
    s.setUint16(22, 1, !0),
    s.setUint32(24, e, !0),
    s.setUint32(28, 2 * e, !0),
    s.setUint16(32, 2, !0),
    s.setUint16(34, 16, !0),
    w(36, "data"),
    s.setUint32(40, 2 * a, !0));
  for (let e = 0; e < a; e++) s.setInt16(44 + 2 * e, 32767 * Math.max(-1, Math.min(1, t[e])), !0);
  return n;
}
async function playNoise(t) {
  const e = musicDir + "/.sounds/" + t + ".wav";
  (!hasNative ||
    Native.fileSize(e) > 1e3 ||
    (toast("Generating " + NOISES[t] + "…"),
    await sleep(30),
    Native.mkdirs(musicDir + "/.sounds"),
    Native.writeB64(e, bytesToB64(wavBytes(genNoise(t, 46, 22050), 22050)), !1)),
    playList(
      [
        {
          id: "noise:" + t,
          direct: !0,
          loop: !0,
          title: NOISES[t],
          artist: "Sleep sounds · loops until you stop",
          stream: hasNative ? "file://" + e : "",
          durSec: 0,
          thumb: "",
        },
      ],
      0,
      "SLEEP SOUNDS",
    ));
}
const _next = next;
function noiseSheet() {
  openSheet(
    '<div class="h"><div class="meta"><div class="t">Sleep sounds</div><div class="s">Generated on your phone · plays in the background · works with the sleep timer</div></div></div>' +
      Object.entries(NOISES)
        .map(([t, e]) => opt(t, "<b class='i'>" + e.split(" ")[0] + "</b>", e.split(" ").slice(1).join(" ")))
        .join("") +
      opt(
        "timer",
        sub("clock"),
        "Sleep timer",
        "Sleep" === en69($("#sleepLbl")) ? "Off" : $("#sleepLbl").textContent,
      ),
    (t) => {
      "timer" !== t
        ? playNoise(t).then(() => {
            P.sleepAt || setSleep(60);
          })
        : setTimeout(sleepSheet, 280);
    },
  );
}
next = function (t, e) {
  return t && P.cur && P.cur.loop ? ((audio.currentTime = 0), void audio.play()) : _next(t, e);
};
