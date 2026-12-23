(null == prefs.psy60 && (prefs.psy60 = !0), null == prefs.psyLevel60 && (prefs.psyLevel60 = "full"));
const NL60 = {
    v: +load("neural60", 0) || 0,
    ep: !1,
    t0: 0,
    dur: 16e3,
    cool: 0,
    raf: 0,
    songAt: 0,
    lastId: "",
    fb: new Uint8Array(64),
    bass: 0,
    frag: 0,
    cor: 0,
    title: "",
  },
  psyOn60 = () => prefs.psy60 && !prefs.calm && ("edge" === prefs.playerStyle || "edge" === prefs.theme),
  VOICES60 = [
    "WHO AM I",
    "SIGNAL CORRUPTED",
    "TOO LOUD",
    "MORE",
    "CAN'T STOP",
    "THEY'RE IN THE WIRES",
    "WHERE IS MY FACE",
    "NO NO NO",
    "LOUDER",
    "IT HURTS",
    "WAKE UP",
    "SYSTEM NOT RESPONDING",
    "WHAT DID I DO",
    "STATIC STATIC STATIC",
    "I'M FINE",
    "DON'T LOOK AT ME",
    "IT'S IN MY HEAD",
    "ERROR ERROR",
  ],
  ZALGO60 = "̷̸̵̴̶̢̡̧̨̛̖̗̘̙̜̝̞̟̠̣̤̥̦̩̪̫̬̭̮̯̰̱̲̳̹̺̻̼͇͈͉͍͎̀́̂̃̄̅̆̇̈̉̊̋̌̍̎̏̐̑̒̓̔̽̾̿͛͆͊͋͌";
function ui60() {
  const e = Math.round(NL60.v),
    t = $(".load60");
  if (t) {
    t.querySelector("b").textContent = e + "%";
    const s = t.querySelectorAll(".lb60 i"),
      o = Math.round((e / 100) * s.length);
    (s.forEach((e, t) => e.classList.toggle("on", t < o)),
      (t.className = "load60" + (e >= 85 ? " crit" : e >= 60 ? " hi" : "") + (NL60.ep ? " ep" : "")));
  }
  const s = $("#nbar60");
  s &&
    (s.classList.toggle("on", psyOn60() && e >= 70 && !NL60.ep),
    (s.querySelector("s").style.width = e + "%"),
    (s.querySelector("span").textContent = "NEURAL LOAD " + e + "%"));
}
function bassNow60() {
  let e = !1;
  try {
    e = !audio.paused && ENG.freq(NL60.fb);
  } catch (e) {}
  return e ? ((NL60.fb[1] || 0) + (NL60.fb[2] || 0) + (NL60.fb[3] || 0) + (NL60.fb[4] || 0)) / 1020 : null;
}
(!(function build60() {
  document.getElementById("psy60") ||
    document.body.insertAdjacentHTML(
      "beforeend",
      '<div id="psy60" aria-hidden="true">\n    <i class="hb60"></i><i class="scn60"></i><i class="tint60"></i><div class="frg60"></div>\n    <div class="msg60"><b>NEURAL LINK UNSTABLE</b><small>LOAD 100% · SYNAPTIC OVERLOAD</small></div>\n    <button class="stab60" aria-label="Stabilize"><svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="8" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8" stroke="currentColor" stroke-width="2"/></svg>STABILIZE</button></div>',
    );
  const e = $(".hud38");
  (e &&
    !e.querySelector(".load60") &&
    e.insertAdjacentHTML(
      "beforeend",
      `<div class="load60"><small>NEURAL</small><div class="lb60">${"<i></i>".repeat(14)}</div><b>0%</b><em>WARNING</em></div>\n      <div class="slc60">${"<i></i>".repeat(7)}</div>`,
    ),
    document.getElementById("nbar60") ||
      document.body.insertAdjacentHTML(
        "beforeend",
        '<div id="nbar60" aria-hidden="true"><s></s><span></span></div>',
      ));
})(),
  setInterval(() => {
    if (!prefs.psy60) return;
    const e = P.cur;
    if (e) {
      const t = e.altOf || e.id;
      t !== NL60.lastId && ((NL60.lastId = t), (NL60.songAt = Date.now()));
    }
    if (!psyOn60()) return;
    if (NL60.ep) return;
    let t;
    if (!e || audio.paused) t = -0.55;
    else {
      const s = energyOf59(e),
        o = bassNow60();
      ((t = 1.15 * ((s ?? 0.5) - 0.42)),
        null != o && (t += 0.6 * (o - 0.45)),
        (ENG.vol || 0) > 0.85 && (t += 0.12),
        (e.live || e.scanner || e.episode) && (t = Math.min(t, 0.05)));
    }
    ((NL60.v = Math.max(0, Math.min(100, NL60.v + t))),
      NL60.v >= 100 && Date.now() > NL60.cool && episode60(),
      ui60());
  }, 1e3),
  setInterval(() => save("neural60", Math.round(10 * NL60.v) / 10), 15e3));
const _next60 = next;
function episode60(e) {
  if (!NL60.ep && !prefs.calm) {
    ((NL60.ep = !0),
      (NL60.t0 = performance.now()),
      (NL60.dur = "mild" === prefs.psyLevel60 ? 1e4 : 16e3),
      (NL60.title = ""),
      (NL60.tid = P.cur ? P.cur.altOf || P.cur.id : ""),
      document.body.classList.add("psy60"),
      document.body.classList.toggle("psymild60", "mild" === prefs.psyLevel60),
      log("neural overload", e ? "(test)" : ""));
    try {
      hasNative && Native.vibrate && Native.vibrate("80,120,80,400,60");
    } catch (e) {}
    (ui60(), NL60.raf || (NL60.raf = requestAnimationFrame(frame60)));
  }
}
function endEp60(e) {
  NL60.ep &&
    ((NL60.ep = !1),
    (NL60.v = e ? 30 : 45),
    (NL60.cool = Date.now() + 24e4),
    document.body.classList.remove("psy60", "psymild60"),
    document.body.style.removeProperty("--psy"),
    ["#full .stage", "main", "#full .ctrl", "#full .fbot"].forEach((e) => {
      const t = $(e);
      t && (t.style.transform = "");
    }),
    restoreTitle60(),
    ($(".frg60").innerHTML = ""),
    $$(".slc60 i").forEach((e) => (e.style.cssText = "")),
    ui60(),
    toast(e ? "Stabilized · neural load 30%" : "Link restored · neural load 45%", 2200));
}
function restoreTitle60() {
  const e = $("#fullTitle");
  (e && NL60.title && (e.textContent = NL60.title), (NL60.title = ""));
}
function corrupt60(e, t) {
  let s = "";
  for (const o of e)
    if (
      (" " !== o && Math.random() < 0.35 * t
        ? (s += GLYPH59[Math.floor(Math.random() * GLYPH59.length)])
        : (s += o),
      Math.random() < 0.5 * t)
    )
      for (let e = 0; e < 1 + Math.floor(3 * Math.random() * t); e++)
        s += ZALGO60[Math.floor(72 * Math.random())];
  return s;
}
function frame60() {
  const e = performance.now();
  if (((NL60.raf = 0), !NL60.ep)) return;
  NL60.raf = requestAnimationFrame(frame60);
  const t = e - NL60.t0,
    s = NL60.dur,
    o = "mild" === prefs.psyLevel60;
  if (t > s) return void endEp60(!1);
  let n = Math.min(1, t / 2500, (s - t) / 3e3);
  n = Math.max(0, n) * (o ? 0.55 : 1);
  let a = bassNow60();
  (null == a && (a = 0.4 + 0.4 * Math.max(0, Math.sin((e / 1e3) * 7.5))),
    (NL60.bass += (a - NL60.bass) * (a > NL60.bass ? 0.6 : 0.15)));
  const r = document.body;
  (r.style.setProperty("--psy", n.toFixed(3)), r.style.setProperty("--pb", (NL60.bass * n).toFixed(3)));
  const i = (3 + 10 * NL60.bass) * n,
    jit = () => ((Math.random() - 0.5) * i).toFixed(1);
  if (Math.random() < 0.55) {
    const e = `translate(${jit()}px,${(0.4 * jit()).toFixed(1)}px) skewX(${(3 * (Math.random() - 0.5) * n).toFixed(2)}deg)`,
      t = $("#full").classList.contains("open") ? $("#full .stage") : $("main");
    t && (t.style.transform = e);
  }
  const l = $("#orbit .disc img"),
    d = $$(".slc60 i");
  if (l && d.length && Math.random() < 0.35 * n + 0.05) {
    const e = l.currentSrc || l.src;
    d.forEach((t) => {
      if (Math.random() < 0.5) return void (t.style.opacity = "0");
      const s = 92 * Math.random(),
        o = 2 + 14 * Math.random() * n;
      t.style.cssText = `top:${s}%;height:${o}%;background-image:url("${e}");background-size:100% ${(1e4 / o).toFixed(1)}%;background-position:0 ${((s / (100 - o)) * 100).toFixed(1)}%;transform:translateX(${(60 * (Math.random() - 0.5) * n).toFixed(0)}px);opacity:1;filter:hue-rotate(${Math.random() < 0.5 ? -40 : 140}deg) saturate(2)`;
    });
  }
  const c = $("#fullTitle");
  if (c && e - NL60.cor > 140) {
    NL60.cor = e;
    const t = P.cur ? P.cur.altOf || P.cur.id : "";
    (t !== NL60.tid && ((NL60.tid = t), (NL60.title = "")),
      !NL60.title &&
        c.textContent &&
        ((NL60.title = DEC59.final || c.textContent), dec59++, (DEC59.final = "")),
      NL60.title && (c.textContent = Math.random() < 0.65 * n ? corrupt60(NL60.title, n) : NL60.title));
  }
  if (e - NL60.frag > (o ? 1400 : 650) && n > 0.25) {
    NL60.frag = e;
    const t = document.createElement("span");
    ((t.className = "fr60"),
      (t.textContent = VOICES60[Math.floor(Math.random() * VOICES60.length)]),
      (t.style.left = 4 + 70 * Math.random() + "%"),
      (t.style.top = 8 + 80 * Math.random() + "%"),
      (t.style.fontSize = (12 + 22 * Math.random() * n).toFixed(0) + "px"),
      t.style.setProperty("--r", (10 * (Math.random() - 0.5)).toFixed(1) + "deg"),
      $(".frg60").appendChild(t),
      setTimeout(() => t.remove(), 1600));
  }
}
((next = function (e) {
  return (
    !e &&
      psyOn60() &&
      !NL60.ep &&
      P.cur &&
      Date.now() - NL60.songAt < 2e4 &&
      ((NL60.v = Math.min(100, NL60.v + 4)),
      ui60(),
      NL60.v >= 100 && Date.now() > NL60.cool && setTimeout(episode60, 300)),
    _next60.apply(this, arguments)
  );
}),
  (window.next = next),
  (window.episode60 = episode60),
  (window.endEp60 = endEp60),
  document.addEventListener(
    "click",
    (e) => {
      e.target.closest(".stab60") && (e.stopPropagation(), endEp60(!0));
    },
    !0,
  ),
  document.addEventListener("visibilitychange", () => {
    document.hidden && NL60.ep && endEp60(!1);
  }));
const _ITEMS60 = ITEMS;
((ITEMS = function () {
  const e = _ITEMS60(),
    t =
      Math.max(
        0,
        e.findIndex((e) => "bgFx" === e.id),
      ) + 1;
  return (
    e.splice(
      t,
      0,
      {
        cat: "look",
        id: "psy60",
        type: "toggle",
        title: "Neural overload (Neon Edge)",
        desc: () =>
          "Hype music fills a NEURAL LOAD meter; at 100% the app breaks down for a few seconds · now " +
          Math.round(NL60.v) +
          "% · has flickering and shaking",
        apply: () => {
          (!prefs.psy60 && NL60.ep && endEp60(!0), ui60());
        },
        kw: "cyberpsychosis psychosis glitch overload neural edge",
      },
      {
        cat: "look",
        id: "psyLevel60",
        type: "select",
        title: "Overload strength",
        options: [
          ["full", "Full"],
          ["mild", "Mild — less shaking, shorter"],
        ],
        kw: "psychosis glitch strength",
      },
      {
        cat: "look",
        id: "psyTest60",
        type: "button",
        title: "Try an overload now",
        btn: "Trigger",
        ghost: !0,
        desc: "See what happens at 100% — tap STABILIZE to stop it",
        run: () => {
          prefs.calm
            ? toast("Turn off Calm mode first")
            : (closeSheet && closeSheet(), setTimeout(() => episode60(!0), 300));
        },
        kw: "psychosis test",
      },
    ),
    e
  );
}),
  ui60());
