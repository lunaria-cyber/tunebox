Object.assign(MOODS, {
  "mood:workout": { name: "🏋️ Workout", test: (t) => t.bpm >= 115 && t.bpm <= 165 && t.e >= 0.55 },
  "mood:party": { name: "🎉 Party", test: (t) => t.e >= 0.62 && t.b >= 0.42 },
  "mood:rainy": { name: "🌧 Rainy day", test: (t) => t.e < 0.38 && t.b < 0.42 },
  "mood:groove": { name: "🕺 Groove", test: (t) => t.bpm >= 95 && t.bpm <= 118 && t.e >= 0.4 && t.e < 0.68 },
});
for (const t of ["mood:workout", "mood:party", "mood:rainy", "mood:groove"]) {
  const e = MOODS[t];
  SMART[t] = {
    name: e.name,
    mood: !0,
    ids: () =>
      allSongs()
        .filter((t) => moods[t.id] && moods[t.id].e >= 0 && e.test(moods[t.id]))
        .map((t) => t.id),
  };
}
const DAY = 864e5;
(Object.assign(SMART, {
  "smart:repeat": {
    name: "On repeat",
    ids: () =>
      allSongs()
        .filter((t) => (t.plays || 0) >= 3 && t.lastPlayed && Date.now() - t.lastPlayed < 14 * DAY)
        .sort((t, e) => e.plays - t.plays)
        .slice(0, 40)
        .map((t) => t.id),
  },
  "smart:forgotten": {
    name: "Forgotten favorites",
    ids: () =>
      allSongs()
        .filter((t) => (t.plays || 0) >= 3 && t.lastPlayed && Date.now() - t.lastPlayed > 45 * DAY)
        .sort((t, e) => e.plays - t.plays)
        .slice(0, 40)
        .map((t) => t.id),
  },
  "smart:short": {
    name: "Short & sweet",
    ids: () =>
      allSongs()
        .filter((t) => t.durSec > 0 && t.durSec <= 180 && !t.podGuid && "recording" !== t.source)
        .map((t) => t.id),
  },
  "smart:long": {
    name: "Long listens",
    ids: () =>
      allSongs()
        .filter((t) => t.durSec >= 360 && !t.podGuid && "recording" !== t.source)
        .map((t) => t.id),
  },
  "smart:recordings": {
    name: "Radio recordings",
    ids: () => library.filter((t) => "recording" === t.source).map((t) => t.id),
  },
  "smart:episodes": {
    name: "Saved episodes",
    ids: () => library.filter((t) => "podcast" === t.source).map((t) => t.id),
  },
}),
  Object.assign(EQ_PRESETS, {
    "R&B": [5, 6, 3, 1, -1, 0, 1, 2, 3, 3],
    Latin: [4, 3, 0, 0, -1, -1, 0, 3, 4, 4],
    "Lo-fi": [3, 2, 1, 0, 0, -1, -2, -3, -4, -5],
    "Deep Bass": [9, 8, 5, 1, -1, -1, 0, 0, 0, 0],
    Podcast: [-4, -3, -1, 1, 3, 4, 4, 2, 0, -2],
    Party: [6, 5, 2, 0, 0, 1, 2, 3, 4, 4],
    Car: [5, 4, 2, 0, -1, 0, 1, 2, 3, 3],
    "Small Speaker": [-3, -1, 2, 4, 3, 2, 1, 2, 3, 2],
    Metal: [5, 4, 1, -2, -1, 1, 3, 4, 5, 4],
    Piano: [2, 1, 0, 2, 3, 2, 3, 4, 3, 2],
    Dance: [7, 5, 2, 0, 0, -1, 0, 2, 4, 5],
    Soft: [0, 0, 1, 2, 1, 0, -1, -2, -2, -3],
  }),
  GENRES.push(
    ...[
      "indie",
      "alternative",
      "metal",
      "punk",
      "blues",
      "soul",
      "funk",
      "gospel",
      "ambient",
      "house",
      "techno",
      "trance",
      "drum and bass",
      "trap",
      "k-pop",
      "j-pop",
      "anime",
      "afrobeat",
      "amapiano",
      "reggaeton",
      "salsa",
      "bachata",
      "cumbia",
      "bossa nova",
      "flamenco",
      "celtic",
      "folk",
      "bluegrass",
      "soundtrack",
      "piano",
      "meditation",
      "kids",
      "comedy",
      "70s",
      "90s",
      "2000s",
    ].filter((t) => !GENRES.includes(t)),
  ));
const CARD_STYLES = [
    ["neon", "Neon", "Glowing cyber card (classic)"],
    ["minimal", "Minimal", "Big cover, clean type"],
    ["vinyl", "Vinyl", "Your song as a record"],
    ["poster", "Poster", "Bold gig-poster look"],
    ["lyric", "Lyric card", "The line that's playing right now"],
  ],
  _shareNeon = shareCard;
async function saveShareCanvas(t, e) {
  const a = t.toDataURL("image/png").split(",")[1];
  if (!hasNative) {
    const t = document.createElement("a");
    return ((t.href = "data:image/png;base64," + a), (t.download = "tunebox.png"), void t.click());
  }
  let l = Native.publicDir("Pictures");
  ((l = l ? l + "/Tunebox" : musicDir), Native.mkdirs(l));
  const i = l + "/tunebox-" + Date.now() + ".png";
  if (!Native.writeB64(i, a, !1)) return void toast("Couldn't save the card");
  const o = e.id && /^[A-Za-z0-9_-]{11}$/.test(e.id) ? "https://music.youtube.com/watch?v=" + e.id : "";
  (Native.shareFile(i, "image/png", `🎧 ${e.title}${e.artist ? " — " + e.artist : ""}${o ? "\n" + o : ""}`),
    toast("Card saved to Pictures/Tunebox"));
}
function dailyMixes() {
  const t = djTopArtists(9),
    e = [];
  for (let a = 0; a < 3; a++) {
    const l = t.filter((t, e) => e % 3 === a);
    l.length && e.push(l);
  }
  return e;
}
async function playDailyMix(t) {
  const e = dailyMixes()[t];
  if (!e) return;
  const a = e.map((t) => norm(t));
  let l = shuffled(library.filter((t) => a.some((e) => norm(t.artist || "").includes(e)))).slice(0, 14);
  toast("Mixing Daily Mix " + (t + 1) + "…");
  const i = l.find((t) => ytId(t.id));
  if (i && !1 !== navigator.onLine)
    try {
      const t = await withTimeout(getRadio(i.id), 1e4, "radio"),
        e = songsOnly(t.items)
          .filter((t) => !inLib(t.id))
          .slice(0, 8),
        a = [];
      (l.forEach((t, l) => {
        (a.push(t), l % 2 == 1 && e.length && a.push(e.shift()));
      }),
        (l = a.concat(e)));
    } catch (t) {
      log("daily mix", t.message);
    }
  l.length
    ? (playList(l, 0, "DAILY MIX " + (t + 1)), openFull())
    : toast("Not enough songs for this mix yet");
}
shareCard = async function (t, e) {
  if (!(t = t || P.cur)) return;
  if (!e) {
    const go = () =>
      openSheet(
        sheetHead(t) +
          `<div class="cardgrid52">${CARD_STYLES.map(([t, e, a]) => `<button class="cs52 cs-${t}" data-o="${t}"><span class="csprev"><i></i><b></b><em></em></span><b>${esc(e)}</b><small>${esc(a)}</small></button>`).join("")}</div>`,
        (e) => {
          setTimeout(() => shareCard(t, e), 60);
        },
      );
    return void ($("#sheet").classList.contains("show") ? setTimeout(go, 300) : go());
  }
  if ("neon" === e) return _shareNeon(t);
  const a = 1080,
    l = "lyric" === e ? 1080 : 1350,
    i = document.createElement("canvas");
  ((i.width = a), (i.height = l));
  const o = i.getContext("2d"),
    r = getComputedStyle(document.body),
    s = "rgb(" + (r.getPropertyValue("--c1").trim() || "0,240,255") + ")",
    n = "rgb(" + (r.getPropertyValue("--c2").trim() || "255,43,214") + ")",
    c = await loadImg(t.thumb || t.art),
    rr = (t, e, a, l, i) => {
      (o.beginPath(),
        o.moveTo(t + i, e),
        o.arcTo(t + a, e, t + a, e + l, i),
        o.arcTo(t + a, e + l, t, e + l, i),
        o.arcTo(t, e + l, t, e, i),
        o.arcTo(t, e, t + a, e, i),
        o.closePath());
    },
    cover = (e, a, l) => {
      if (c) {
        const t = Math.max(l / c.width, l / c.height);
        o.drawImage(c, e + (l - c.width * t) / 2, a + (l - c.height * t) / 2, c.width * t, c.height * t);
      } else {
        const i = o.createLinearGradient(e, a, e + l, a + l);
        (i.addColorStop(0, s),
          i.addColorStop(1, n),
          (o.fillStyle = i),
          o.fillRect(e, a, l, l),
          (o.fillStyle = "rgba(255,255,255,.9)"),
          (o.font = `900 ${0.3 * l}px Orbitron, sans-serif`),
          (o.textAlign = "center"),
          o.fillText(initials(t.title), e + l / 2, a + 0.6 * l));
      }
    },
    fit = (t, e, a, l) => {
      let i = a;
      for (o.font = `${l} ${i}px Rajdhani, sans-serif`; o.measureText(t).width > e && i > 28;)
        ((i -= 2), (o.font = `${l} ${i}px Rajdhani, sans-serif`));
      if (o.measureText(t).width > e) {
        for (; t.length > 3 && o.measureText(t + "…").width > e;) t = t.slice(0, -1);
        t += "…";
      }
      return t;
    },
    d = ctitle5(t.title, t.artist),
    f = t.live && t.np ? t.np : mArtist5(t.artist || "");
  if (((o.textAlign = "center"), "minimal" === e)) {
    ((o.fillStyle = "#06070c"),
      o.fillRect(0, 0, a, l),
      c &&
        (o.save(),
        (o.filter = "blur(70px) saturate(1.5)"),
        (o.globalAlpha = 0.7),
        o.drawImage(c, -250, -250, 1580, l + 500),
        o.restore()),
      (o.fillStyle = "rgba(0,0,0,.25)"),
      o.fillRect(0, 0, a, l));
    const e = 820,
      i = (a - e) / 2,
      r = 120;
    (o.save(),
      (o.shadowColor = "rgba(0,0,0,.55)"),
      (o.shadowBlur = 60),
      (o.shadowOffsetY = 24),
      rr(i, r, e, e, 28),
      (o.fillStyle = "#111"),
      o.fill(),
      o.restore(),
      o.save(),
      rr(i, r, e, e, 28),
      o.clip(),
      cover(i, r, e),
      o.restore(),
      (o.textAlign = "left"),
      (o.fillStyle = "#fff"),
      o.fillText(fit(d, e, 72, "700"), i, r + e + 110),
      (o.fillStyle = "rgba(255,255,255,.72)"),
      o.fillText(fit(f, e, 46, "600"), i, r + e + 168),
      (o.fillStyle = "rgba(255,255,255,.18)"),
      rr(i, l - 120, e, 10, 5),
      o.fill(),
      (o.fillStyle = "#fff"),
      rr(i, l - 120, e * Math.min(1, (audio.currentTime || 30) / (audio.duration || t.durSec || 180)), 10, 5),
      o.fill(),
      (o.font = "600 26px Rajdhani, sans-serif"),
      (o.fillStyle = "rgba(255,255,255,.6)"),
      (o.textAlign = "right"),
      o.fillText("TUNEBOX", i + e, l - 60));
  } else if ("vinyl" === e) {
    ((o.fillStyle = "#0b0b10"), o.fillRect(0, 0, a, l));
    const t = o.createRadialGradient(540, 560, 50, 540, 560, 700);
    (t.addColorStop(0, "rgba(255,255,255,.06)"),
      t.addColorStop(1, "transparent"),
      (o.fillStyle = t),
      o.fillRect(0, 0, a, l));
    const e = 540,
      i = 560,
      r = 430;
    ((o.fillStyle = "#050505"), o.beginPath(), o.arc(e, i, r, 0, 2 * Math.PI), o.fill());
    for (let t = r - 10; t > 150; t -= 7)
      ((o.strokeStyle = `rgba(255,255,255,${0.025 + (t % 21 == 0 ? 0.03 : 0)})`),
        (o.lineWidth = 1.5),
        o.beginPath(),
        o.arc(e, i, t, 0, 2 * Math.PI),
        o.stroke());
    const n = o.createLinearGradient(e - r, i - r, e + r, i + r);
    (n.addColorStop(0.3, "rgba(255,255,255,0)"),
      n.addColorStop(0.5, "rgba(255,255,255,.09)"),
      n.addColorStop(0.7, "rgba(255,255,255,0)"),
      (o.fillStyle = n),
      o.beginPath(),
      o.arc(e, i, r, 0, 2 * Math.PI),
      o.fill(),
      o.save(),
      o.beginPath(),
      o.arc(e, i, 150, 0, 2 * Math.PI),
      o.clip(),
      cover(e - 150, i - 150, 300),
      o.restore(),
      (o.fillStyle = "#0b0b10"),
      o.beginPath(),
      o.arc(e, i, 14, 0, 2 * Math.PI),
      o.fill(),
      (o.strokeStyle = "#c9c9d2"),
      (o.lineWidth = 12),
      (o.lineCap = "round"),
      o.beginPath(),
      o.moveTo(960, 140),
      o.lineTo(890, 520),
      o.lineTo(e + 250, i + 150),
      o.stroke(),
      (o.fillStyle = "#9a9aa5"),
      o.beginPath(),
      o.arc(960, 140, 34, 0, 2 * Math.PI),
      o.fill(),
      (o.fillStyle = "#fff"),
      o.fillText(fit(d, 920, 70, "700"), 540, 1110),
      (o.fillStyle = s),
      o.fillText(fit(f, 880, 44, "600"), 540, 1170),
      (o.font = "600 26px Orbitron, sans-serif"),
      (o.fillStyle = "rgba(255,255,255,.45)"),
      o.fillText("SPINNING ON TUNEBOX", 540, l - 70));
  } else if ("poster" === e) {
    const t = o.createLinearGradient(0, 0, 0, l);
    (t.addColorStop(0, n),
      t.addColorStop(1, s),
      (o.fillStyle = t),
      o.fillRect(0, 0, a, l),
      o.save(),
      o.beginPath(),
      o.rect(70, 70, 940, 940),
      o.clip(),
      cover(70, 70, 940),
      o.restore(),
      (o.fillStyle = "rgba(0,0,0,.18)"));
    for (let t = 0; t < 40; t++) o.fillRect(70, 70 + 24 * t, 940, 2);
    ((o.fillStyle = "#0a0a0f"),
      o.fillRect(0, 1050, a, l - a + 30),
      (o.textAlign = "left"),
      (o.fillStyle = "#fff"),
      (o.font = "900 34px Orbitron, sans-serif"),
      o.fillText("NOW PLAYING", 70, 1130),
      (o.fillStyle = s),
      o.fillText(fit(d.toUpperCase(), 940, 92, "700"), 70, 1230),
      (o.fillStyle = "rgba(255,255,255,.8)"),
      o.fillText(fit(f.toUpperCase(), 940, 48, "700"), 70, 1295),
      (o.font = "600 24px Mono, monospace"),
      (o.fillStyle = "rgba(255,255,255,.4)"),
      o.fillText(
        new Date().toLocaleDateString([], { year: "numeric", month: "short", day: "numeric" }).toUpperCase() +
          "  ·  TUNEBOX",
        70,
        l - 50,
      ));
  } else if ("lyric" === e) {
    let e = "";
    if (
      (lyr.t === t && lyr.lines.length
        ? (e = (lyr.lines[Math.max(0, lyr.idx)] || lyr.lines[0]).text)
        : lyr.t === t &&
          lyr.data &&
          lyr.data.plain &&
          (e = lyr.data.plain.split(/\n/).find((t) => t.trim().length > 8) || ""),
      !e)
    )
      return void toast("Open the lyrics first, then share a lyric card");
    const i = o.createLinearGradient(0, 0, a, l);
    (i.addColorStop(0, n),
      i.addColorStop(1, s),
      (o.fillStyle = i),
      o.fillRect(0, 0, a, l),
      (o.fillStyle = "rgba(0,0,0,.28)"),
      o.fillRect(0, 0, a, l),
      o.save(),
      rr(80, 80, 120, 120, 14),
      o.clip(),
      cover(80, 80, 120),
      o.restore(),
      (o.textAlign = "left"),
      (o.fillStyle = "#fff"),
      o.fillText(fit(d, 740, 44, "700"), 230, 132),
      (o.fillStyle = "rgba(255,255,255,.75)"),
      o.fillText(fit(f, 740, 34, "600"), 230, 180),
      (o.font = "700 70px Rajdhani, sans-serif"),
      (o.fillStyle = "#fff"));
    const r = e.split(" "),
      c = [];
    let p = "";
    for (const t of r)
      o.measureText(p + " " + t).width > 900 && p ? (c.push(p), (p = t)) : (p = p ? p + " " + t : t);
    p && c.push(p);
    const m = 320 + Math.max(0, 40 * (5 - c.length));
    (c.slice(0, 7).forEach((t, e) => o.fillText(t, 90, m + 88 * e)),
      (o.font = "600 26px Orbitron, sans-serif"),
      (o.fillStyle = "rgba(255,255,255,.6)"),
      o.fillText("TUNEBOX", 90, l - 70));
  }
  await saveShareCanvas(i, t);
};
const MIX_HUES = [190, 300, 30];
($("#homeOut").addEventListener("click", (t) => {
  const e = t.target.closest("[data-mix]");
  if (e) return void playDailyMix(+e.dataset.mix);
  const a = t.target.closest("[data-artist]");
  if (a) {
    const t = a.dataset.artist;
    DJ.on ? djRequest("Play " + t) : djStart({ request: "Play " + t });
  }
}),
  (() => {
    const t = [
      "lofi beats to study",
      "Taylor Swift",
      "90s hip hop",
      "sad songs",
      "workout mix",
      "Bad Bunny",
      "jazz for a rainy day",
      "Daft Punk",
      "movie soundtracks",
      "afrobeats",
      "classic rock",
      "K-pop",
      "acoustic covers",
      "Billie Eilish",
      "summer hits",
      "piano for sleep",
    ];
    let e = Math.floor(Math.random() * t.length);
    setInterval(() => {
      const a = $("#q");
      a &&
        !a.value &&
        document.activeElement !== a &&
        "search" === curView &&
        ((e = (e + 1) % t.length), (a.placeholder = "Try “" + t[e] + "”"));
    }, 4500);
  })());
