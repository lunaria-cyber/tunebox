Object.assign(prefs, Object.assign({ devSound: !0, speakerBass: 40, speakerProtect: !0 }, load("prefs", {})));
const LIM13 = { ready: null, loading: !1 },
  LIM13_CODE =
    'class TbxLimiter extends AudioWorkletProcessor {\n  constructor() { super(); this.la = Math.max(16, Math.round(sampleRate * 0.005)); this.b = [new Float32Array(this.la), new Float32Array(this.la)];\n    this.p = 0; this.g = 1; this.h = 0; this.hc = 0; this.ceil = 0.891; this.att = 1 - Math.exp(-1 / (sampleRate * 0.0012)); this.rel = 1 - Math.exp(-1 / (sampleRate * 0.09)); this.hdec = Math.exp(-1 / (sampleRate * 0.05)); }\n  process(ins, outs) {\n    const i = ins[0], o = outs[0]; if (!o || !o.length) return true;\n    const n = o[0].length, L = i && i[0] ? i[0] : null, R = i && i[1] ? i[1] : L;\n    for (let s = 0; s < n; s++) {\n      const l = L ? L[s] : 0, r = R ? R[s] : 0, e = Math.max(Math.abs(l), Math.abs(r));\n      if (e >= this.h) { this.h = e; this.hc = this.la; } else if (this.hc > 0) this.hc--; else this.h *= this.hdec;\n      const tg = this.h > this.ceil ? this.ceil / this.h : 1;\n      this.g += (tg - this.g) * (tg < this.g ? this.att : this.rel);\n      const dl = this.b[0][this.p], dr = this.b[1][this.p]; this.b[0][this.p] = l; this.b[1][this.p] = r; this.p = (this.p + 1) % this.la;\n      let yl = dl * this.g, yr = dr * this.g;\n      if (yl > 0.98) yl = 0.98; else if (yl < -0.98) yl = -0.98; if (yr > 0.98) yr = 0.98; else if (yr < -0.98) yr = -0.98;\n      o[0][s] = yl; if (o[1]) o[1][s] = yr;\n    }\n    return true;\n  }\n}\nregisterProcessor("tbx-limiter", TbxLimiter);';
async function loadLimiter13() {
  const e = ENG.ctx;
  if (e && LIM13.ready !== e && !LIM13.loading && e.audioWorklet) {
    LIM13.loading = !0;
    try {
      const t = URL.createObjectURL(new Blob([LIM13_CODE], { type: "application/javascript" }));
      (await e.audioWorklet.addModule(t),
        URL.revokeObjectURL(t),
        (LIM13.ready = e),
        applyFx10(),
        log("look-ahead limiter on"));
    } catch (e) {
      log("look-ahead limiter unavailable:", e.message);
    }
    LIM13.loading = !1;
  }
}
setInterval(loadLimiter13, 1500);
const OUT13 = { key: "", type: "", name: "" },
  nice13 = (e) => {
    const [t, ...s] = String(e).split(":"),
      a = s.join(":");
    return "speaker" === t
      ? "Phone speaker"
      : "car" === t
        ? "Car"
        : "wired" === t
          ? a && !/^(headset|headphones?|wired)/i.test(a)
            ? a
            : "Wired headphones"
          : "usb" === t
            ? a || "USB audio"
            : "bt" === t
              ? a || "Bluetooth"
              : e;
  },
  ico13 = (e) =>
    "speaker" === e ? "📱" : "car" === e ? "🚗" : "bt" === e ? "🎧" : "usb" === e ? "🔌" : "🎧";
function readOutput13() {
  if (!hasNative || window.DESKTOP || !Native.audioOutput) return null;
  let e = "";
  try {
    e = String(Native.audioOutput() || "");
  } catch (e) {
    return null;
  }
  const t = e.indexOf("|"),
    s = (t < 0 ? e : e.slice(0, t)) || "speaker",
    a = (t < 0 ? "" : e.slice(t + 1))
      .replace(/[^\w .()'&+\-]/g, "")
      .trim()
      .slice(0, 40);
  return { type: s, name: a, key: s + (("bt" !== s && "usb" !== s) || !a ? "" : ":" + a) };
}
const SOUND13 = [
  "eqOn",
  "eq",
  "bass",
  "eqPreset",
  "fxWidth",
  "fxCrossfeed",
  "fxClarity",
  "fxRoom",
  "fxRoomAmt",
  "fxNight",
  "fxLoudness",
  "speakerBass",
  "balance",
  "mono",
];
let profiles13 = load("soundProfiles", {});
const snap13 = () => {
  const e = {};
  return (
    SOUND13.forEach((t) => {
      void 0 !== prefs[t] && (e[t] = Array.isArray(prefs[t]) ? prefs[t].slice() : prefs[t]);
    }),
    e
  );
};
function applySound13(e) {
  (SOUND13.forEach((t) => {
    void 0 !== e[t] && (prefs[t] = Array.isArray(e[t]) ? e[t].slice() : e[t]);
  }),
    savePrefs(),
    ENG.applyEq(),
    ENG.applySpatial(),
    applyFx10(),
    $("#eqPresets") && eqSheet(),
    "undefined" != typeof S51 &&
      "audio" === S51.cat &&
      $("#v-settings") &&
      $("#v-settings").offsetParent &&
      renderSettings());
}
function saveProfiles13() {
  (Object.keys(profiles13)
    .sort((e, t) => (profiles13[t].last || 0) - (profiles13[e].last || 0))
    .slice(20)
    .forEach((e) => delete profiles13[e]),
    save("soundProfiles", profiles13));
}
function outputChanged13(e, t) {
  const s = OUT13.key;
  (s && profiles13[s] && ((profiles13[s].s = snap13()), (profiles13[s].last = Date.now())),
    Object.assign(OUT13, e));
  const a = profiles13[e.key];
  (prefs.devSound && a && a.s && !t
    ? (applySound13(a.s), toast(ico13(e.type) + " " + nice13(e.key) + " — using its sound settings", 2600))
    : prefs.devSound && a && a.s && t && applySound13(a.s),
    a || (profiles13[e.key] = { s: snap13(), first: Date.now() }),
    (profiles13[e.key].last = Date.now()),
    saveProfiles13(),
    applyFx10(),
    log("audio output:", e.key));
}
let snapLast13 = "";
function devHTML13() {
  const e = Object.keys(profiles13).sort((e, t) => (profiles13[t].last || 0) - (profiles13[e].last || 0));
  return !hasNative || window.DESKTOP
    ? '<div class="fxinfo10"><span>Device profiles work in the phone app.</span></div>'
    : `<div class="dev13">${
        e
          .map((e) => {
            const t = profiles13[e].s || {},
              s = e === OUT13.key;
            return `<div class="dev13r ${s ? "cur" : ""}"><span class="dev13i">${ico13(e.split(":")[0])}</span><div class="dev13m"><b>${esc(nice13(e))}${s ? " <em>playing now</em>" : ""}</b><small>${t.eqOn ? "EQ " + esc(t.eqPreset || "Custom") : "EQ off"}${t.fxNight ? " · night" : ""}${t.fxRoom && "off" !== t.fxRoom ? " · ambience" : ""}${t.mono ? " · mono" : ""}</small></div>${s ? "" : `<button class="btn ghost small" data-devforget13="${esc(e)}">Forget</button>`}</div>`;
          })
          .join("") || '<p class="dim">Play something — the device appears here</p>'
      }</div>`;
}
(setInterval(() => {
  const e = readOutput13();
  if (!e) return;
  if (e.key !== OUT13.key) return void outputChanged13(e, !OUT13.key);
  const t = JSON.stringify(snap13());
  t !== snapLast13 &&
    profiles13[e.key] &&
    ((snapLast13 = t), (profiles13[e.key].s = snap13()), saveProfiles13());
}, 2500),
  audio.addEventListener("play", () => {
    const e = readOutput13();
    e && e.key !== OUT13.key && outputChanged13(e, !OUT13.key);
  }),
  (window.fxWrap = function (e, t) {
    const s = t(e);
    if ("speaker" !== OUT13.type || (!prefs.speakerProtect && !(+prefs.speakerBass > 0))) return s;
    try {
      const BQ = (t, s, a) => {
          const i = e.createBiquadFilter();
          return ((i.type = t), (i.frequency.value = s), a && (i.Q.value = a), i);
        },
        t = e.createGain(),
        a = e.createGain();
      let i = t;
      if (prefs.speakerProtect) {
        const e = BQ("highpass", 110, 0.6),
          s = BQ("highpass", 110, 0.6);
        (t.connect(e), e.connect(s), (i = s));
      }
      i.connect(a);
      const o = Math.max(0, Math.min(100, +prefs.speakerBass || 0)) / 100;
      if (o > 0) {
        const s = BQ("lowpass", 140, 0.7),
          i = BQ("lowpass", 140, 0.7),
          n = e.createWaveShaper(),
          r = BQ("highpass", 170, 0.7),
          l = BQ("lowpass", 700, 0.7),
          p = e.createGain(),
          c = 1024,
          d = new Float32Array(c);
        for (let e = 0; e < c; e++) {
          const t = (2 * e) / (c - 1) - 1;
          d[e] = 0.7 * Math.tanh(3 * t) + 0.6 * Math.abs(t);
        }
        ((n.curve = d),
          (n.oversample = "2x"),
          (p.gain.value = 1.4 * o),
          t.connect(s),
          s.connect(i),
          i.connect(n),
          n.connect(r),
          r.connect(l),
          l.connect(p),
          p.connect(a));
      }
      return (a.connect(s.input), { input: t, output: s.output });
    } catch (e) {
      return (log("speaker stage", e.message), s);
    }
  }),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-devforget13]");
    t &&
      (delete profiles13[t.dataset.devforget13],
      saveProfiles13(),
      $$('[data-sid="devList"]').forEach((e) => (e.innerHTML = devHTML13())),
      toast("Forgotten"));
  }));
const _ITEMS13 = ITEMS;
ITEMS = function () {
  const e = _ITEMS13();
  if (window.DESKTOP) return e;
  const t = (() => {
      let t = -1;
      return (
        e.forEach((e, s) => {
          "audio" === e.cat && (t = s);
        }),
        t + 1
      );
    })(),
    ap = () => applyFx10();
  return (
    e.splice(
      t,
      0,
      ...[
        { sec: "Your devices" },
        {
          id: "devSound",
          type: "toggle",
          title: "Remember sound per device",
          desc: () =>
            "EQ and effects switch by themselves for your speaker, headphones and car" +
            (OUT13.key ? " · now: " + nice13(OUT13.key) : ""),
          kw: "bluetooth headphones airpods profile output",
        },
        { id: "devList", type: "custom", title: "Devices", html: devHTML13 },
        { sec: "Phone speaker" },
        {
          id: "speakerProtect",
          type: "toggle",
          title: "Speaker protection",
          desc: "Filters out deep bass the phone speaker can't play, so it doesn't rattle or distort",
          apply: ap,
        },
        {
          id: "speakerBass",
          type: "slider",
          title: "Speaker bass enhancer",
          desc: "Makes bass audible on the phone speaker by adding its harmonics",
          min: 0,
          max: 100,
          step: 10,
          fmt: (e) => (e ? e + "%" : "Off"),
          apply: ap,
          kw: "small speaker",
        },
      ].map((e) => Object.assign({ cat: "audio" }, e)),
    ),
    e
  );
};
