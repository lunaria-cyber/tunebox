const PSTYLES37 = [
    ["minimal", "Clean"],
    ["cover", "Cover with rings"],
    ["disc", "Spinning disc"],
    ["vinyl", "Vinyl turntable"],
    ["cassette", "Cassette tape"],
    ["immersive", "Immersive"],
    ["poster", "Poster"],
    ["viz", "Visualizer ring"],
    ["terminal", "Terminal"],
    ["glass", "Glass card"],
    ["synth", "Synthwave"],
  ],
  NEW37 = ["vinyl", "cassette", "immersive", "poster", "viz", "terminal", "glass", "synth"];
!(function build37() {
  const t = document.getElementById("orbit");
  t &&
    !t.querySelector(".pd37") &&
    t.insertAdjacentHTML(
      "beforeend",
      '<div class="pd37" aria-hidden="true">\n    <div class="plat37"></div>\n    <div class="arm37"><svg viewBox="0 0 80 260"><circle cx="58" cy="22" r="17" fill="#2a2f3a" stroke="#5b6475" stroke-width="2"/><circle cx="58" cy="22" r="7" fill="#aab3c2"/><path d="M58 22 L60 168 L40 214" fill="none" stroke="#c9d1dd" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="26" y="206" width="26" height="40" rx="4" transform="rotate(28 39 226)" fill="#3a404d" stroke="#8b94a5" stroke-width="2"/></svg></div>\n    <div class="cas37"><i class="scr37 a"></i><i class="scr37 b"></i><i class="scr37 c"></i><i class="scr37 d"></i>\n      <div class="lbl37"><b class="ct37"></b><span class="ca37"></span><em>A</em></div>\n      <div class="win37"><i class="reel37 l"><s></s></i><i class="tape37"></i><i class="reel37 r"><s></s></i></div><i class="foot37"></i></div>\n    <div class="term37"><canvas class="px37" width="28" height="28"></canvas><pre class="tt37"></pre></div>\n    <canvas class="vz37"></canvas>\n    <div class="post37"><span class="pk37">NOW PLAYING</span><b class="pt37"></b><span class="pa37"></span></div>\n    <div class="syn37"><i class="grid37"></i></div>\n  </div>',
    );
})();
const L37 = { id: "", raf: 0, vb: new Uint8Array(128), h: new Float32Array(64), cur: 0 },
  on37 = () => NEW37.includes(prefs.playerStyle),
  open37 = () => $("#full").classList.contains("open");
function ascii37(t, e) {
  const s = Math.round(Math.max(0, Math.min(1, t)) * e);
  return "[" + "█".repeat(s) + "░".repeat(e - s) + "]";
}
function text37() {
  const t = P.cur;
  if (!t) return;
  const e = ctitle5(t.title || "", t.artist),
    s = mArtist5(t.artist || "");
  if (L37.id !== t.id) {
    ((L37.id = t.id),
      $$(".ct37,.pt37").forEach((t) => (t.textContent = e)),
      $$(".ca37,.pa37").forEach((t) => (t.textContent = s)));
    const a = $(".pt37");
    (a && (a.classList.toggle("long", e.length > 22), (a.style.fontSize = "")), fitPoster37(), pixel37(t));
  }
  if ("terminal" === prefs.playerStyle) {
    const t = audio.duration,
      a = audio.currentTime || 0,
      i = t && isFinite(t) ? a / t : 0,
      n = P.queue[P.idx + 1],
      r = [
        "TUNEBOX OS · AUDIO.CORE v" + VERSION,
        "",
        "> now_playing",
        "  title  : " + e,
        "  artist : " + (s || "unknown"),
        "  status : " + (audio.paused ? "PAUSED" : "PLAYING") + (ENG.enhanced ? " · enhanced" : ""),
        "",
        "  " + ascii37(i, 18) + " " + fmt(a) + (t && isFinite(t) ? " / " + fmt(t) : ""),
        "",
        "> up_next",
        "  " +
          (n
            ? ctitle5(n.title || "", n.artist) + (n.artist ? " — " + mArtist5(n.artist) : "")
            : "(end of queue)"),
        "",
        "$ " + (Math.floor(Date.now() / 530) % 2 ? "█" : " "),
      ],
      l = $(".tt37"),
      o = r.join("\n");
    l && l.textContent !== o && (l.textContent = o);
  }
}
function fitPoster37() {
  const t = $(".pt37");
  t &&
    "poster" === prefs.playerStyle &&
    ((t.style.fontSize = ""),
    requestAnimationFrame(() => {
      const e = t.parentElement;
      if (!e || !e.clientWidth) return;
      const s = (t.textContent || "").toUpperCase().split(/\s+/).filter(Boolean),
        a = document.createElement("span");
      ((a.style.cssText =
        "position:absolute;visibility:hidden;white-space:nowrap;font:inherit;letter-spacing:inherit;text-transform:uppercase"),
        t.appendChild(a));
      let i = parseFloat(getComputedStyle(t).fontSize) || 40;
      for (
        let t = 0;
        t < 14 &&
        ((a.style.fontSize = i + "px"),
        !(
          Math.max(...s.map((t) => ((a.textContent = t), a.offsetWidth)), 0) <= 0.98 * e.clientWidth ||
          i <= 16
        ));
        t++
      )
        i = Math.floor(0.9 * i);
      (a.remove(), (t.style.fontSize = i + "px"));
    }));
}
function pixel37(t) {
  const e = $(".px37"),
    s = t && (t.thumb || t.art);
  if (!e) return;
  const a = e.getContext("2d");
  if (((a.fillStyle = "#000"), a.fillRect(0, 0, 28, 28), !s)) return;
  const i = new Image();
  ((i.onload = () => {
    try {
      ((a.imageSmoothingEnabled = !0), a.drawImage(i, 0, 0, 28, 28));
    } catch (t) {}
  }),
    (i.src = s));
}
function viz37(t) {
  if (((L37.raf = 0), "viz" !== prefs.playerStyle || !open37())) return;
  L37.raf = requestAnimationFrame(viz37);
  const e = $(".vz37");
  if (!e) return;
  const s = e.clientWidth,
    a = e.clientHeight;
  if (!s) return;
  const i = Math.min(2, devicePixelRatio || 1);
  e.width !== Math.round(s * i) && ((e.width = Math.round(s * i)), (e.height = Math.round(a * i)));
  const n = e.getContext("2d");
  (n.setTransform(i, 0, 0, i, 0, 0), n.clearRect(0, 0, s, a));
  const r = !audio.paused,
    l = r && ENG.freq(L37.vb),
    o = audio.currentTime || 0;
  for (let e = 0; e < 64; e++) {
    let s;
    if (l) {
      const t = Math.floor(96 * Math.pow(e / 64, 1.5)) + 1;
      s = (L37.vb[t] || 0) / 255;
    } else
      s = r
        ? (e < 10 ? 0.85 : 0.55) *
          (0.5 + 0.5 * Math.abs(Math.sin(4.1 * o + 0.37 * e))) *
          (0.55 + 0.45 * Math.sin(t / 260 + 1.7 * e))
        : 0.05;
    L37.h[e] += 0.25 * (Math.max(0, s) - L37.h[e]);
  }
  const c = s / 2,
    p = a / 2,
    d = 0.34 * Math.min(s, a),
    y = 0.15 * Math.min(s, a),
    h = getComputedStyle(document.body),
    u = "rgb(" + h.getPropertyValue("--c1").trim() + ")",
    f = "rgb(" + h.getPropertyValue("--c2").trim() + ")";
  ((n.lineCap = "round"), (n.lineWidth = Math.max(2, ((2 * Math.PI * d) / 64) * 0.45)));
  for (let t = 0; t < 128; t++) {
    const e = t < 64 ? t : 127 - t,
      s = (t / 128) * Math.PI * 2 - Math.PI / 2,
      a = 3 + L37.h[e] * y;
    ((n.strokeStyle = t % 2 ? u : f),
      (n.globalAlpha = 0.55 + 0.45 * L37.h[e]),
      n.beginPath(),
      n.moveTo(c + Math.cos(s) * d, p + Math.sin(s) * d),
      n.lineTo(c + Math.cos(s) * (d + a), p + Math.sin(s) * (d + a)),
      n.stroke());
  }
  n.globalAlpha = 1;
  const m = (L37.h[1] + L37.h[2] + L37.h[3]) / 3;
  $("#disc").style.transform = "scale(" + (1 + 0.05 * m).toFixed(3) + ")";
}
(addEventListener("resize", () => {
  L37.id = "";
}),
  vInterval(() => {
    on37() &&
      open37() &&
      (text37(), "viz" !== prefs.playerStyle || L37.raf || (L37.raf = requestAnimationFrame(viz37)));
  }, 250));
const _applyPlayerStyle37 = applyPlayerStyle;
((applyPlayerStyle = function () {
  const t = _applyPlayerStyle37.apply(this, arguments),
    e = prefs.playerStyle;
  if ((document.body.classList.toggle("p37", NEW37.includes(e)), "viz" !== e)) {
    const t = $("#disc");
    t && (t.style.transform = "");
  }
  ((L37.id = ""), open37() && text37());
  try {
    fitStage7();
  } catch (t) {}
  return t;
}),
  (window.applyPlayerStyle = applyPlayerStyle));
const _ITEMS37 = ITEMS;
function pickerHTML37() {
  return `<div class="pp37">${PSTYLES37.map(([t, e]) => `<button class="ppc37 ${prefs.playerStyle === t ? "on" : ""}" data-pst37="${t}"><span class="ppv37 v-${t}"><i></i><b></b><u></u></span><span class="ppn37">${esc(e.replace(/ \(.*\)$/, ""))}</span></button>`).join("")}</div>`;
}
((ITEMS = function () {
  const t = _ITEMS37(),
    e = t.find((t) => "playerStyle" === t.id);
  e &&
    ((e.options = PSTYLES37),
    (e.desc = "Vinyl, cassette, poster, terminal and more — try them while a song plays"));
  const s = t.findIndex((t) => "playerStyle" === t.id);
  return (
    s >= 0 &&
      t.splice(s + 1, 0, {
        cat: "look",
        id: "pstyles37",
        type: "custom",
        title: "Player themes",
        html: pickerHTML37,
        kw: "player theme vinyl cassette poster terminal visualizer synthwave glass",
      }),
    t
  );
}),
  document.addEventListener("click", (t) => {
    const e = t.target.closest("[data-pst37]");
    if (!e) return;
    ((prefs.playerStyle = e.dataset.pst37),
      savePrefs(),
      applyTheme(),
      $$("[data-pst37]").forEach((t) => t.classList.toggle("on", t === e)));
    const s = $('select[data-s51="playerStyle"]');
    (s && (s.value = prefs.playerStyle), P.cur && !open37() && toast("Open the player to see it", 1400));
  }));
const _req37 = djRequest;
((djRequest = async function (t) {
  const e = clean30(t).replace(/ \?/g, ""),
    s =
      /^(?:change|switch|set|make)?\s*(?:the )?(?:player|now playing)(?: theme| style| look)?\s*(?:to|into)?\s*(.+)$/.exec(
        e,
      );
  if (s) {
    const e = s[1].replace(/\b(theme|style|look|mode)\b/g, "").trim(),
      a = PSTYLES37.find(([t, s]) => t === e || s.toLowerCase().startsWith(e));
    if (a)
      return (
        chatAdd30("me", t),
        (prefs.playerStyle = a[0]),
        savePrefs(),
        applyTheme(),
        reply30("Done — the player is now " + a[1].replace(/ \(.*\)$/, "") + ".")
      );
  }
  return _req37.apply(this, arguments);
}),
  (window.djRequest = djRequest),
  applyPlayerStyle());
