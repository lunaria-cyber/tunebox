const V59 = { lastId: "", raf: 0, fb: new Uint8Array(96) },
  isZ59 = () => "undead" === prefs.playerStyle,
  isE59 = () => "edge" === prefs.playerStyle,
  fullOpen59 = () => $("#full").classList.contains("open"),
  zoom59 = () => !prefs.calm,
  ZB59 = load("zbest59", { r: 0, p: 0 }),
  PU59 = { kind: "", until: 0, spawnT: 0, el: null },
  CRATE59 = { cost: 500, open: !1, pick: null, timer: 0 };
function best59() {
  let t = !1;
  (Z58.round > ZB59.r && ((ZB59.r = Z58.round), (t = !0)),
    Z58.pts > ZB59.p && ((ZB59.p = Z58.pts), (t = !0)),
    t && save("zbest59", ZB59));
  const e = $(".best59");
  e && (e.textContent = ZB59.r > 1 ? "BEST R" + ZB59.r + " · " + ZB59.p.toLocaleString() : "");
}
!(function buildZ59() {
  const t = $(".zp58");
  if (t && !t.querySelector(".hands59")) {
    const arm = (t, e, n, s) =>
      `<svg class="hand59" style="--x:${t}%;--s:${e};--d:${n}s;--r:${s}deg" viewBox="0 0 100 300"><g fill="#0a0303" stroke="#0a0303" stroke-linecap="round" stroke-linejoin="round">\n      <path d="M38 300 L42 150 Q44 128 40 112 L60 112 Q56 130 58 150 L64 300 Z"/><ellipse cx="50" cy="98" rx="17" ry="20"/>\n      <path d="M37 86 L28 40" stroke-width="8"/><path d="M45 80 L42 26" stroke-width="8"/><path d="M54 80 L58 28" stroke-width="8"/><path d="M62 86 L72 46" stroke-width="7"/><path d="M36 102 L18 82" stroke-width="8"/></g></svg>`;
    t.insertAdjacentHTML(
      "beforeend",
      `<div class="hands59">${arm(6, 0.9, 6.5, -8)}${arm(22, 0.7, 8, 6)}${arm(74, 0.8, 7.2, -5)}${arm(90, 1, 5.8, 9)}</div>\n      <div class="intro59"></div><div class="over59"><b></b><span></span><small>Tap to close</small></div><div class="bnr59"></div>`,
    );
  }
  ["intro59", "over59", "bnr59"].forEach((t) => {
    const e = document.querySelector(".zp58 ." + t);
    e && $("#full").appendChild(e);
  });
  const e = $(".hud58");
  e &&
    !e.querySelector(".best59") &&
    ($(".pts58").insertAdjacentHTML("beforeend", '<div class="best59"></div><div class="pu59"></div>'),
    e.insertAdjacentHTML(
      "beforeend",
      '<div class="box59"><div class="beam59"></div><div class="crt59"><i class="lid59"></i><i class="body59"></i></div>\n      <div class="roll59"><img alt=""><b></b><span></span></div>\n      <div class="take59"><button class="btn small" data-c59="now">Play now</button><button class="btn ghost small" data-c59="next">Play next</button><em></em></div></div>',
    ));
  const n = $("#extras");
  (n &&
    !$("#crateBtn") &&
    n.insertAdjacentHTML(
      "beforeend",
      '<button id="crateBtn" class="thm59 z"><svg viewBox="0 0 24 24"><path d="M3 8l9-5 9 5v9l-9 5-9-5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M3 8l9 5 9-5M12 13v9" fill="none" stroke="currentColor" stroke-width="1.8"/><text x="12" y="11" font-size="6" text-anchor="middle" fill="currentColor" font-weight="700">?</text></svg>Crate</button>',
    ),
    n &&
      !$("#scanBtn") &&
      n.insertAdjacentHTML(
        "beforeend",
        '<button id="scanBtn" class="thm59 e"><svg viewBox="0 0 24 24"><path d="M3 7V3h4M17 3h4v4M21 17v4h-4M7 21H3v-4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 12h12" stroke="currentColor" stroke-width="2"/></svg>Scan</button>',
      ));
})();
const _addPts59 = addPts58;
function banner59(t) {
  const e = $(".bnr59");
  e && zoom59() && ((e.textContent = t), e.classList.remove("on"), e.offsetWidth, e.classList.add("on"));
}
function spawnPU59() {
  const t = $(".hud58");
  if (!t || PU59.el) return;
  const e = Math.random() < 0.55 ? "x2" : "sale",
    n = document.createElement("button");
  ((n.className = "drop59"),
    (n.dataset.k = e),
    n.setAttribute("aria-label", "x2" === e ? "Double points" : "Fire sale"),
    (n.style.left = 14 + 62 * Math.random() + "%"),
    (n.style.top = 18 + 48 * Math.random() + "%"),
    (n.innerHTML = `<svg viewBox="0 0 40 40"><path d="M20 4c-8 0-13 5.5-13 12.5 0 4.2 2 7.4 4.6 9.2V31h4v-3h3v3h3v-3h3v3h4v-5.3c2.6-1.8 4.4-5 4.4-9.2C33 9.5 28 4 20 4z" fill="currentColor"/><circle cx="14.5" cy="17" r="3.6" fill="#050a06"/><circle cx="25.5" cy="17" r="3.6" fill="#050a06"/><path d="M18.5 22.5l1.5-3 1.5 3z" fill="#050a06"/></svg><small>${"x2" === e ? "x2" : "$"}</small>`),
    t.appendChild(n),
    (PU59.el = n),
    (PU59.spawnT = Date.now()),
    setTimeout(() => n.classList.add("blink"), 14e3),
    setTimeout(() => {
      PU59.el === n && (n.remove(), (PU59.el = null));
    }, 2e4));
}
function grabPU59(t) {
  const e = t.dataset.k;
  (t.remove(),
    (PU59.el = null),
    (PU59.kind = e),
    (PU59.until = Date.now() + 6e4),
    banner59("x2" === e ? "DOUBLE POINTS" : "FIRE SALE"),
    toast("x2" === e ? "Double points for 60 seconds" : "Crates cost 50 for 60 seconds", 2200));
}
((addPts58 = function (t, e) {
  "x2" === PU59.kind && Date.now() < PU59.until && (t *= 2);
  const n = _addPts59.call(this, t, e);
  return (best59(), n);
}),
  (window.addPts58 = addPts58),
  vInterval(() => {
    const t = $(".pu59");
    if (!t) return;
    const e = Math.ceil((PU59.until - Date.now()) / 1e3);
    PU59.kind && e > 0
      ? ((t.textContent = ("x2" === PU59.kind ? "×2 " : "SALE ") + fmt(e)),
        (t.className = "pu59 on " + PU59.kind))
      : (PU59.kind && e <= 0 && (PU59.kind = ""), (t.textContent = ""), (t.className = "pu59"));
  }, 500));
const crateCost59 = () => ("sale" === PU59.kind && Date.now() < PU59.until ? 50 : CRATE59.cost);
function cratePool59() {
  const t = P.cur && (P.cur.altOf || P.cur.id);
  return library.filter((e) => e.id !== t && !e.live && !e.scanner && (e.file || isSongId(e.id)));
}
async function crate59() {
  if (CRATE59.open) return;
  fullOpen59() || openFull();
  const t = cratePool59();
  if (t.length < 3) return void toast("The crate needs at least 3 songs in your library");
  const e = crateCost59();
  if (Z58.pts < e)
    return void toast(
      "The crate costs " +
        e +
        " points — you have " +
        Z58.pts +
        ". You get 10 for every 10 seconds you listen.",
      3200,
    );
  Z58.pts -= e;
  const n = $(".pts58 b");
  (n && (n.textContent = Z58.pts.toLocaleString()), pop58("−" + e), (CRATE59.open = !0));
  const s = $(".box59"),
    o = s.querySelector(".roll59 img"),
    a = s.querySelector(".roll59 b"),
    l = s.querySelector(".roll59 span"),
    i = s.querySelector(".take59");
  ((s.className = "box59 on"),
    i.classList.remove("on"),
    await sleep(650),
    (o.onerror = () => {
      o.style.visibility = "hidden";
    }));
  const show = (t) => {
    const e = t.thumb || (isSongId(t.id) ? ytThumb(t.id) : "");
    ((o.style.visibility = e ? "" : "hidden"),
      e && (o.src = e),
      (a.textContent = ctitle5(t.title || "", t.artist)),
      (l.textContent = mArtist5(t.artist || "")));
  };
  let r = null,
    c = 55;
  const d = Date.now() + (prefs.calm ? 600 : 3600);
  for (; Date.now() < d || c < 320;)
    if (
      ((r = t[Math.floor(Math.random() * t.length)]),
      show(r),
      await sleep(c),
      (c = Math.min(420, 1.11 * c)),
      !CRATE59.open)
    )
      return;
  (s.classList.add("got"), (CRATE59.pick = r), i.classList.add("on"));
  let u = 10;
  const p = i.querySelector("em");
  ((p.textContent = u + "s"),
    (CRATE59.timer = setInterval(() => {
      (u--, (p.textContent = u + "s"), u <= 3 && s.classList.add("fade"), u <= 0 && closeCrate59("gone"));
    }, 1e3)));
}
function closeCrate59(t) {
  (clearInterval(CRATE59.timer), (CRATE59.open = !1), (CRATE59.pick = null));
  const e = $(".box59");
  e &&
    ("gone" === t && toast("The crate took it back", 1500),
    e.classList.add("bye"),
    setTimeout(() => {
      e.className = "box59";
    }, 500));
}
async function type59(t, e) {
  ((t.innerHTML = ""), t.classList.add("on"));
  for (const n of e) {
    const e = document.createElement("div");
    t.appendChild(e);
    for (let t = 1; t <= n.length; t++) ((e.textContent = n.slice(0, t) + "▌"), await sleep(34));
    ((e.textContent = n), await sleep(180));
  }
  (await sleep(2600), t.classList.remove("on"));
}
document.addEventListener("click", (t) => {
  if (t.target.closest("#crateBtn")) return void crate59();
  const e = t.target.closest("[data-c59]");
  if (e && CRATE59.pick) {
    const t = CRATE59.pick;
    return (
      closeCrate59(),
      "now" === e.dataset.c59 ? (playNext(t), next(!1)) : playNext(t),
      void addPts58(10, !0)
    );
  }
  const n = t.target.closest(".drop59");
  n ? grabPU59(n) : t.target.closest(".over59") && $(".over59").classList.remove("on");
});
let intro59 = !1;
function city59() {
  const R = (t, e) => t + Math.random() * (e - t),
    layer = (t, e, n, s) => {
      let o = "",
        a = -2;
      for (; a < 102;) {
        const t = R(4, 11),
          s = R(e, n),
          l = R(0.08, 0.45).toFixed(2),
          i = Math.random() < 0.22;
        ((o += `<i class="bd59" style="left:${a.toFixed(1)}%;width:${t.toFixed(1)}%;height:${s.toFixed(1)}%;--lit:${l};--wp:${R(0, 20).toFixed(0)}px">${i ? `<s class="sg59 c${1 + Math.floor(3 * Math.random())}" style="top:${R(8, 40).toFixed(0)}%;--fd:${R(2, 7).toFixed(1)}s"></s>` : ""}</i>`),
          (a += t + R(0, 1.2)));
      }
      return `<div class="ly59 ${s}">${o}</div>`;
    };
  return `<div class="city59" aria-hidden="true">${layer(0, 30, 62, "l1")}${layer(0, 18, 44, "l2")}${layer(0, 8, 26, "l3")}\n    <i class="car59 a"></i><i class="car59 b"></i><i class="car59 c"></i><i class="rain59 a"></i><i class="rain59 b"></i></div>`;
}
(vInterval(() => {
  if (!isZ59() || !fullOpen59() || intro59 || !P.cur) return;
  if (((intro59 = !0), !zoom59())) return;
  const t = new Date();
  var e;
  type59($(".intro59"), [
    t.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }).toUpperCase(),
    t.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" }),
    "ROUND " +
      Math.max(1, Z58.round) +
      " · " +
      ((e = Math.max(0, P.queue.length - P.idx - 1)),
      0 === e ? "LAST SONG" : e + (1 === e ? " SONG LEFT" : " SONGS LEFT")),
  ]);
}, 700),
  audio.addEventListener("ended", () => {
    if (!isZ59()) return;
    const t = P.cur;
    setTimeout(() => {
      if (!audio.paused || P.cur !== t || P.idx < P.queue.length - 1) return;
      const e = $(".over59");
      e &&
        ((e.querySelector("b").textContent =
          "YOU SURVIVED " + Z58.round + " ROUND" + (1 === Z58.round ? "" : "S")),
        (e.querySelector("span").textContent =
          Z58.pts.toLocaleString() + " points" + (Z58.round >= ZB59.r && Z58.round > 1 ? " · new best" : "")),
        e.classList.add("on"));
    }, 1800);
  }),
  (function buildE59() {
    const t = document.getElementById("bg");
    t &&
      !t.querySelector(".city59") &&
      t.insertAdjacentHTML("beforeend", city59().replace('class="city59"', 'class="city59 app59"'));
    const e = document.getElementById("full");
    e &&
      !e.querySelector(".city59.pl59") &&
      e.insertAdjacentHTML("afterbegin", city59().replace('class="city59"', 'class="city59 pl59"'));
    const n = $(".hud38");
    if (n && !n.querySelector(".ret59")) {
      (n.insertAdjacentHTML(
        "afterbegin",
        `<svg class="ret59" viewBox="0 0 200 200"><circle class="ra59" cx="100" cy="100" r="96" /><circle class="rb59" cx="100" cy="100" r="88" />\n      <g class="rt59">${Array.from({ length: 36 }, (t, e) => `<line x1="100" y1="${e % 9 ? 2 : 0}" x2="100" y2="${e % 9 ? 6 : 10}" transform="rotate(${10 * e} 100 100)"/>`).join("")}</g></svg>`,
      ),
        n.insertAdjacentHTML(
          "beforeend",
          '<canvas class="osc59"></canvas><i class="swp59"></i><div class="lost59"><canvas width="64" height="64"></canvas><b>SIGNAL LOST</b></div>',
        ));
      const t = $(".side38");
      t &&
        t.insertAdjacentHTML(
          "beforeend",
          '<div><small>NRG</small><i class="nb59"><s></s></i></div><div><small>THREAT</small><b class="thr59">—</b></div>',
        );
    }
  })());
const GLYPH59 = "アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789#$%&*<>/\\|=+";
let dec59 = 0;
const DEC59 = { final: "" };
function decode59(t) {
  if (!t || !zoom59()) return;
  const e = DEC59.final && t.textContent.length === DEC59.final.length && dec59 ? DEC59.final : t.textContent;
  if (!e) return;
  DEC59.final = e;
  const n = ++dec59,
    s = performance.now(),
    o = Math.min(1100, 380 + 22 * e.length),
    step = () => {
      if (n !== dec59) return;
      const a = Math.min(1, (performance.now() - s) / o),
        l = Math.floor(e.length * a);
      let i = e.slice(0, l);
      for (let t = l; t < e.length; t++) i += " " === e[t] ? " " : GLYPH59[Math.floor(47 * Math.random())];
      ((t.textContent = i), a < 1 ? requestAnimationFrame(step) : ((t.textContent = e), (DEC59.final = "")));
    };
  requestAnimationFrame(step);
}
function threat59(t) {
  return null == t ? "—" : t < 0.3 ? "LOW" : t < 0.55 ? "MODERATE" : t < 0.78 ? "HIGH" : "EXTREME";
}
function energyOf59(t) {
  try {
    const e = moods[t.altOf || t.id];
    if (e && e.e >= 0) return e.e;
  } catch (t) {}
  try {
    const e = energy55(t);
    if (e) return e.e;
  } catch (t) {}
  return null;
}
function hudE59() {
  const t = P.cur;
  if (!t) return;
  const e = energyOf59(t),
    n = $(".nb59 s"),
    s = $(".thr59");
  (n && (n.style.width = null == e ? "0%" : Math.round(100 * e) + "%"),
    s && ((s.textContent = threat59(e)), (s.className = "thr59 " + threat59(e).toLowerCase())));
}
function sweep59() {
  const t = $(".swp59");
  if (!t || !zoom59()) return;
  (t.classList.remove("on"), t.offsetWidth, t.classList.add("on"));
  const e = $(".st38");
  e &&
    ((e.textContent = "SCANNING"),
    setTimeout(() => {
      "SCANNING" === en69(e) && (e.textContent = audio.paused ? "STANDBY" : "ONLINE");
    }, 1100));
  const n = $("#full .stage");
  n &&
    (n.classList.remove("gs59"),
    n.offsetWidth,
    n.classList.add("gs59"),
    setTimeout(() => n.classList.remove("gs59"), 480));
}
let noiseT59 = 0;
function draw59(t) {
  if (((V59.raf = 0), !fullOpen59() || (!isE59() && !isZ59()) || prefs.calm)) return;
  if (((V59.raf = requestAnimationFrame(draw59)), !isE59())) return;
  const e = $(".osc59");
  if (e && e.clientWidth) {
    const n = e.clientWidth,
      s = e.clientHeight,
      o = Math.min(2, devicePixelRatio || 1);
    e.width !== Math.round(n * o) && ((e.width = Math.round(n * o)), (e.height = Math.round(s * o)));
    const a = e.getContext("2d");
    (a.setTransform(o, 0, 0, o, 0, 0), a.clearRect(0, 0, n, s));
    let l = !1;
    if (!audio.paused)
      try {
        l = ENG.freq(V59.fb);
      } catch (t) {}
    const i = getComputedStyle(document.body).getPropertyValue("--c1").trim() || "252,238,10";
    ((a.lineWidth = 2),
      (a.strokeStyle = "rgba(" + i + ",.9)"),
      (a.shadowColor = "rgba(" + i + ",.8)"),
      (a.shadowBlur = 8),
      a.beginPath());
    const r = 64,
      c = t / 1e3;
    for (let t = 0; t <= r; t++) {
      const e = t / r;
      let o;
      o = audio.paused
        ? 0
        : l
          ? ((V59.fb[1 + Math.floor(40 * e)] || 0) / 255) * Math.sin(38 * e + 9 * c)
          : 0.45 * Math.sin(22 * e + 7 * c) * Math.sin(3.1 * e + 1.7 * c);
      const i = s / 2 + o * s * 0.42;
      t ? a.lineTo(e * n, i) : a.moveTo(0, i);
    }
    a.stroke();
  }
  if (audio.paused && t - noiseT59 > 70) {
    noiseT59 = t;
    const e = $(".lost59 canvas");
    if (e) {
      const t = e.getContext("2d"),
        n = t && t.createImageData && t.createImageData(64, 64);
      if (n && n.data)
        for (let t = 0; t < n.data.length; t += 4) {
          const e = 255 * Math.random();
          ((n.data[t] = n.data[t + 1] = n.data[t + 2] = e), (n.data[t + 3] = 255));
        }
      n && n.data && t.putImageData(n, 0, 0);
    }
  }
}
function scanSheet59(t) {
  if (!(t = t || P.cur)) return;
  const e = t.altOf || t.id,
    n = ("undefined" != typeof moods && moods[e]) || {},
    s = energyOf59(t),
    o = ("undefined" != typeof H7 && H7.songs[e]) || {},
    a = "function" == typeof bpm33 ? Math.round(bpm33(t)) : n.bpm || 0,
    l = "function" == typeof camelot33 ? camelot33(t) : null,
    bar = (t, e, n) =>
      `<div class="dz59"><small>${t}</small><i><s style="width:${null == e ? 0 : Math.round(100 * e)}%"></s></i><b>${n}</b></div>`;
  let i = 0;
  for (const t of String(e)) i = (31 * i + t.charCodeAt(0)) >>> 0;
  const r = o.n ? Math.round(((o.s || 0) / o.n) * 100) : null;
  openSheet(
    `<div class="dos59"><div class="dh59"><span>// SUBJECT SCAN</span><span>ID ${(i % 16777215).toString(16).toUpperCase().padStart(6, "0")}</span></div>\n    <div class="dt59">${artHTML(t)}<div><b>${esc(ctitle5(t.title || "", t.artist))}</b><span>${esc(mArtist5(t.artist || "") || "Unknown")}</span><em class="thr59 ${threat59(s).toLowerCase()}">THREAT · ${threat59(s)}</em></div></div>\n    ${bar("ENERGY", s, null == s ? "NO DATA" : Math.round(100 * s) + "%")}\n    ${bar("BRIGHTNESS", n.b >= 0 ? n.b : null, n.b >= 0 ? Math.round(100 * n.b) + "%" : "NO DATA")}\n    ${bar("TEMPO", a ? Math.min(1, a / 200) : null, a ? a + " BPM" : "NO DATA")}\n    <div class="dg59"><div><small>KEY</small><b>${l ? l.n + l.l : "—"}</b></div><div><small>PLAYS</small><b>${o.n || 0}</b></div><div><small>SKIP RATE</small><b>${null == r ? "—" : r + "%"}</b></div>\n      <div><small>FIRST CONTACT</small><b>${o.f ? new Date(o.f).toLocaleDateString([], { month: "short", day: "numeric", year: "2-digit" }) : "—"}</b></div><div><small>SOURCE</small><b>${t.file ? "LOCAL" : t.live ? "LIVE" : "STREAM"}</b></div><div><small>STATUS</small><b>${liked.has(e) ? "LIKED" : "NEUTRAL"}</b></div></div>\n    ${null == s ? '<p class="stat" style="padding:8px 2px 0">No energy data yet — Settings → Mood mixes → Analyse reads it from your songs.</p>' : ""}</div>`,
    () => !1,
  );
}
(vInterval(() => {
  !fullOpen59() ||
    (!isE59() && !isZ59()) ||
    V59.raf ||
    prefs.calm ||
    (V59.raf = requestAnimationFrame(draw59));
}, 400),
  (window.scanSheet59 = scanSheet59),
  document.addEventListener("click", (t) => {
    t.target.closest("#scanBtn") && scanSheet59();
  }),
  vInterval(() => {
    const t = P.cur;
    if (!t) return;
    const e = t.altOf || t.id;
    if (e !== V59.lastId) {
      const t = !V59.lastId;
      ((V59.lastId = e),
        isE59() &&
          fullOpen59() &&
          setTimeout(() => {
            (decode59($("#fullTitle")), sweep59());
          }, 60),
        isZ59() && !t && Z58.round > 1 && Z58.round % 3 == 0 && !PU59.el && setTimeout(spawnPU59, 2500));
    }
    (isE59() && hudE59(), isZ59() && best59());
  }, 400));
const _onFullOpen59 = onFullOpen;
((onFullOpen = function () {
  const t = _onFullOpen59.apply(this, arguments);
  return (
    isE59() &&
      setTimeout(() => {
        (decode59($("#fullTitle")), sweep59());
      }, 280),
    t
  );
}),
  (window.onFullOpen = onFullOpen));
const _aps59 = applyPlayerStyle;
((applyPlayerStyle = function () {
  const t = _aps59.apply(this, arguments);
  return (
    document.body.classList.toggle("thm59z", isZ59()),
    document.body.classList.toggle("thm59e", isE59()),
    best59(),
    t
  );
}),
  (window.applyPlayerStyle = applyPlayerStyle),
  applyPlayerStyle());
