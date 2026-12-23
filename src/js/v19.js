Object.assign(prefs, Object.assign({ smartMix: !0 }, load("prefs", {})));
const TAP19_CODE =
    'class TbxTap extends AudioWorkletProcessor {\n  constructor() { super(); this.h = 512; this.n = 0; this.acc = 0; this.lo = 0; this.lp = 0; this.k = 1 - Math.exp(-2 * Math.PI * 150 / sampleRate);\n    this.E = new Float32Array(32); this.L = new Float32Array(32); this.i = 0; this.f0 = -1; }\n  process(ins) {\n    const i = ins[0]; if (!i || !i[0]) return true;\n    const a = i[0], b = i[1] || a;\n    for (let s = 0; s < a.length; s++) {\n      const x = (a[s] + b[s]) * 0.5; this.lp += this.k * (x - this.lp);\n      this.acc += x * x; this.lo += this.lp * this.lp;\n      if (++this.n >= this.h) {\n        if (this.i === 0) this.f0 = currentFrame + s + 1 - this.h;\n        this.E[this.i] = this.acc / this.h; this.L[this.i] = this.lo / this.h; this.acc = 0; this.lo = 0; this.n = 0;\n        if (++this.i >= 32) { this.port.postMessage({ f: this.f0, e: this.E.slice(), l: this.L.slice() }); this.i = 0; }\n      }\n    }\n    return true;\n  }\n}\nregisterProcessor("tbx-tap", TbxTap);',
  TAP19 = { node: null, ctx: null, loading: !1 };
async function tap19() {
  const t = ENG.ctx;
  if (t && ENG.bus && TAP19.ctx !== t && !TAP19.loading && t.audioWorklet) {
    TAP19.loading = !0;
    try {
      const e = URL.createObjectURL(new Blob([TAP19_CODE], { type: "application/javascript" }));
      (await t.audioWorklet.addModule(e), URL.revokeObjectURL(e));
      const n = new AudioWorkletNode(t, "tbx-tap", {
        numberOfInputs: 1,
        numberOfOutputs: 0,
        channelCount: 2,
        channelCountMode: "explicit",
      });
      (ENG.bus.connect(n),
        (n.port.onmessage = (t) => onTap19(t.data)),
        (TAP19.node = n),
        (TAP19.ctx = t),
        log("song analyser on"));
    } catch (t) {
      log("song analyser unavailable:", t.message);
    }
    TAP19.loading = !1;
  }
}
setInterval(tap19, 2e3);
const LIVE19 = { id: null, t: [], e: [], l: [], an: null, lastAn: 0 };
function onTap19(t) {
  const e = P.cur,
    n = ENG.ctx;
  if (!e || !n || audio.paused || e.live || P.xfading) return;
  if (MIX19.busyUntil > Date.now() && (audio.currentTime || 0) > 3) return;
  const a = e.altOf || e.id;
  LIVE19.id !== a &&
    ((LIVE19.id = a),
    (LIVE19.t = []),
    (LIVE19.e = []),
    (LIVE19.l = []),
    (LIVE19.an = null),
    (LIVE19.lastAn = 0));
  const l = n.sampleRate,
    s = (ENG.el && ENG.el.playbackRate) || 1,
    i = n.currentTime,
    r = audio.currentTime || 0;
  for (let e = 0; e < t.e.length; e++) {
    const n = r - (i - (t.f + 512 * e) / l) * s;
    n < 0 ||
      (LIVE19.t.length && n <= LIVE19.t[LIVE19.t.length - 1]) ||
      (LIVE19.t.push(n), LIVE19.e.push(t.e[e]), LIVE19.l.push(t.l[e]));
  }
  r > 35 && r - LIVE19.lastAn > 25 && ((LIVE19.lastAn = r), (LIVE19.an = analyse19(LIVE19)));
}
function analyse19(t) {
  let e = t,
    n = 0;
  for (let t = e.t.length - 1; t > 0; t--)
    if (e.t[t] - e.t[t - 1] > 0.25) {
      n = t;
      break;
    }
  if (e.t.length - n < 800 || e.t[e.t.length - 1] - e.t[n] < 18) {
    if (!(n > 0 && e.t[n - 1] - e.t[0] >= 18)) return null;
    e = { t: e.t.slice(0, n), e: e.e.slice(0, n), l: e.l.slice(0, n) };
  } else n > 0 && (e = { t: e.t.slice(n), e: e.e.slice(n), l: e.l.slice(n), all: t });
  const a = e.t.length,
    l = (e.t[a - 1] - e.t[0]) / (a - 1);
  if (!(l > 0.004 && l < 0.05)) return null;
  const s = new Float32Array(a);
  for (let t = 1; t < a; t++) {
    const n = Math.log10(e.l[t] + 1e-9) - Math.log10(e.l[t - 1] + 1e-9),
      a = Math.log10(e.e[t] + 1e-9) - Math.log10(e.e[t - 1] + 1e-9);
    s[t] = Math.max(0, n) + 0.5 * Math.max(0, a);
  }
  const i = Math.max(1, a - Math.round(40 / l)),
    r = s.subarray(i);
  let o = 0;
  for (const t of r) o += t;
  o /= r.length;
  const c = Float32Array.from(r, (t) => t - o),
    u = Math.floor(0.3 / l),
    d = Math.ceil(1 / l),
    h = new Float32Array(d + 2);
  for (let t = u - 1; t <= d + 1; t++) {
    let e = 0;
    for (let n = 0; n + t < c.length; n++) e += c[n] * c[n + t];
    h[t] = e / (c.length - t);
  }
  let f = -1,
    p = 0,
    M = 0,
    m = 0;
  for (let t = u; t <= d; t++) {
    const e = 60 / (t * l),
      n = Math.exp(-0.5 * Math.pow(Math.log2(e / 120) / 0.9, 2)),
      a = h[t] * n;
    ((M += Math.max(0, h[t])), m++, a > f && ((f = a), (p = t)));
  }
  if (!p || f <= 0) return null;
  const x = h[p - 1],
    g = h[p],
    b = h[p + 1],
    I = x - 2 * g + b,
    E = p + (I ? (0.5 * (x - b)) / I : 0),
    T = h[p] / (M / m + 1e-9),
    y = E * l,
    X = E;
  let L = 0,
    P = -1;
  for (let t = 0; t < X; t++) {
    let e = 0;
    for (let n = i + t; n < a; n += X) e += s[Math.round(n)] || 0;
    e > P && ((P = e), (L = t));
  }
  let O = e.t[Math.min(a - 1, Math.round(i + L))],
    R = y;
  {
    const t = [],
      n = [],
      l = [],
      r = Math.max(2, Math.round(0.15 * X));
    for (let o = 0, c = i + L; c < a - r; o++, c += X) {
      const i = Math.round(c);
      let u = i,
        d = 0;
      for (let t = i - r; t <= i + r; t++) t > 0 && t < a && s[t] > d && ((d = s[t]), (u = t));
      d > 0 && (t.push(o), n.push(e.t[u]), l.push(d));
    }
    if (t.length >= 12) {
      let e = 0,
        a = 0,
        s = 0;
      for (let i = 0; i < t.length; i++) ((e += l[i]), (a += l[i] * t[i]), (s += l[i] * n[i]));
      const i = a / e,
        r = s / e;
      let o = 0,
        c = 0;
      for (let e = 0; e < t.length; e++)
        ((o += l[e] * (t[e] - i) ** 2), (c += l[e] * (t[e] - i) * (n[e] - r)));
      const u = c / o;
      u > 0.97 * y && u < 1.03 * y && ((R = u), (O = r - u * (i - Math.round(i))));
    }
  }
  const V = 60 / R,
    A = e.all || e,
    v = {};
  for (let t = 0; t < A.t.length; t++) {
    const e = Math.floor(A.t[t]);
    ((v[e] = v[e] || [0, 0]), (v[e][0] += A.e[t]), v[e][1]++);
  }
  const k = [];
  Object.keys(v).forEach((t) => (k[+t] = Math.round(10 * Math.log10(v[t][0] / v[t][1] + 1e-12))));
  const w = k
      .filter((t) => null != t)
      .slice()
      .sort((t, e) => t - e),
    N = w[Math.floor(w.length / 2)];
  return {
    bpm: Math.round(1e3 * V) / 1e3,
    conf: Math.round(100 * T) / 100,
    beat: Math.round(1e3 * O) / 1e3,
    period: R,
    prof: k,
    med: N,
  };
}
let TRX19 = load("trx19", {});
function saveTrx19() {
  const t = Object.keys(TRX19);
  (t.length > 900 &&
    t
      .sort((t, e) => (TRX19[t].at || 0) - (TRX19[e].at || 0))
      .slice(0, t.length - 800)
      .forEach((t) => delete TRX19[t]),
    save("trx19", TRX19));
}
function remember19(t, e) {
  const n = LIVE19.id === t ? analyse19(LIVE19) : null;
  if (!n || !e) return;
  const a = [],
    l = [],
    s = Math.floor(e);
  for (let t = 0; t < Math.min(30, s); t++) a.push(n.prof[t] ?? null);
  for (let t = Math.max(0, s - 45); t < s; t++) l.push(n.prof[t] ?? null);
  ((TRX19[t] = {
    bpm: n.bpm,
    conf: n.conf,
    beat: n.beat,
    dur: Math.round(10 * e) / 10,
    med: n.med,
    head: a,
    tail: l,
    at: Date.now(),
  }),
    saveTrx19(),
    log("learned", t, n.bpm, "BPM", "conf", n.conf));
}
const MIX19 = {
    plan: null,
    planFor: null,
    calling: !1,
    pending: null,
    timer: null,
    busyUntil: 0,
    last: null,
  },
  confOk19 = (t) => t && t.bpm > 55 && t.bpm < 210 && t.conf >= 1.6;
function nextUp19() {
  return P.queue[P.idx + 1] || (1 === prefs.repeat && P.queue.length > 1 ? P.queue[0] : null);
}
function readyNext19(t) {
  if (!t || t.live || t.direct) return !1;
  const e = t.file ? t : inLib(t.id);
  return !!((e && e.file) || (isSongId(t.id) && cachedStream(t.id)));
}
function smartOn19() {
  const t = P.cur;
  return !(
    !(prefs.smartMix && +prefs.crossfade > 0 && ENG.enhanced && t) ||
    t.live ||
    t.direct ||
    t.podcast ||
    2 === prefs.repeat ||
    P.sleepEnd ||
    P.scanner ||
    ("undefined" != typeof DJ && DJ.on) ||
    ("undefined" != typeof JAM17 && "guest" === JAM17.role)
  );
}
function planMix19() {
  const t = P.cur,
    e = audio.duration,
    n = audio.currentTime || 0,
    a = +prefs.crossfade || 0;
  if (!e || !isFinite(e) || e < 2 * a + 8) return null;
  const l = t.altOf || t.id,
    s = nextUp19();
  if (!s) return null;
  const i = TRX19[l] && Math.abs(TRX19[l].dur - e) < 2.5 ? TRX19[l] : null,
    r = LIVE19.id === l ? LIVE19.an : null,
    o = i || r;
  let c = e - a,
    u = a,
    d = "standard";
  if (i && i.tail && i.tail.length > 10) {
    const t = Math.max(0, Math.floor(e) - i.tail.length),
      n = i.med,
      l = i.tail;
    let s = -1;
    if (
      (l.forEach((t, e) => {
        null != t && (s = e);
      }),
      s >= l.length - 2)
    ) {
      let s = -1,
        i = -1;
      l.forEach((e, a) => {
        null != e && (e >= n - 3 && (s = t + a), e > n - 35 && (i = t + a));
      });
      const r = i > 0 && i < e - 1.5 ? i + 0.8 : e;
      s > 0 && r - (s + 1) >= 4
        ? ((u = Math.max(4, Math.min(12, r - (s + 1)))), (c = r - u), (d = "fade-out"))
        : ((u = Math.max(2.5, Math.min(4, 0.6 * a))), (c = r - u), (d = r < e ? "dead air" : "hard ending"));
    } else if (s > 3) {
      let a = -1;
      for (let t = s; t >= Math.max(0, s - 8) && null != l[t] && l[t] <= n - 2; t--) a = t;
      a >= s - 4 &&
        a >= 0 &&
        e - (t + a) >= 4 &&
        e - (t + a) <= 15 &&
        ((c = t + a), (u = Math.max(4, Math.min(12, e - c - 0.5))), (d = "fade-out"));
    }
  } else if (r && n > e - 30 && LIVE19.t.length) {
    let t = 0,
      a = 0;
    for (let e = LIVE19.t.length - 1; e >= 0 && LIVE19.t[e] > n - 1.5; e--) ((t += LIVE19.e[e]), a++);
    const l = a ? 10 * Math.log10(t / a + 1e-12) : 0;
    a > 20 &&
      null != r.med &&
      l < r.med - 7 &&
      ((c = n), (u = Math.max(3, Math.min(10, e - n - 0.5))), (d = "fade-out (live)"));
  }
  let h = !1;
  if (confOk19(o) && "fade-out (live)" !== d) {
    const t = 60 / o.bpm,
      e = Math.floor((c - o.beat) / t),
      n = o.beat + e * t,
      a = Math.floor((c - o.beat) / (4 * t)),
      l = o.beat + 4 * a * t;
    ((c = c - l < 2 * t ? l : n), (h = !0));
  }
  c = Math.max(n + 0.15, c);
  const f = s.altOf || s.id,
    p = TRX19[f];
  let M = 0,
    m = 0,
    x = !1;
  if (p && p.head && p.head.length && null != p.head[0]) {
    const t = p.head.findIndex((t) => null != t && t > p.med - 30);
    t >= 1 && t <= 5 && (M = Math.max(0, t - 0.3));
  }
  if (confOk19(o) && confOk19(p) && h) {
    let t = o.bpm / p.bpm;
    if ((t > 1.5 ? (t /= 2) : t < 0.67 && (t *= 2), Math.abs(t - 1) <= 0.06)) {
      m = Math.round(1e4 * t) / 1e4;
      const e = 60 / p.bpm;
      ((M = Math.max(0, p.beat + Math.ceil((M - p.beat) / e) * e)),
        M > 6 && (M = Math.max(0, M - Math.ceil((M - 5) / e) * e)),
        (x = !0));
    }
  }
  return {
    S: c,
    D: u,
    why: d,
    onBeat: h,
    start: Math.round(1e3 * M) / 1e3,
    rate: m,
    beatMatch: x,
    bassSwap: u >= 4,
    forId: f,
    nxId: s.id,
  };
}
function fire19() {
  const t = MIX19.plan;
  if (!t || P.xfading || !readyNext19(nextUp19())) return;
  const e = (audio.duration || 0) - (audio.currentTime || 0);
  if (e < 0.4) return;
  const n = Math.min(t.D, Math.max(0.8, e - 0.2));
  ((MIX19.pending = {
    forId: t.forId,
    nxId: t.nxId,
    start: t.start,
    rate: t.rate,
    bassSwap: t.bassSwap && n >= 3,
    curve: "eq",
  }),
    (MIX19.last = Object.assign({}, t, { D: n, at: audio.currentTime })),
    (MIX19.plan = null),
    (MIX19.busyUntil = Date.now() + 1e3 * n + 1500),
    log(
      "smart transition:",
      t.why,
      t.onBeat ? "on the beat" : "",
      t.beatMatch ? "tempo " + t.rate : "",
      "fade",
      n.toFixed(1) + "s",
    ),
    (P.xfading = !0),
    (MIX19.calling = !0));
  try {
    next(!1, n);
  } finally {
    MIX19.calling = !1;
  }
}
(setInterval(() => {
  if (!smartOn19() || audio.paused) return void (MIX19.plan = null);
  const t = audio.duration,
    e = audio.currentTime || 0;
  if (t && isFinite(t) && !(t - e > 45) && !P.xfading)
    if (readyNext19(nextUp19())) {
      if (((MIX19.plan = planMix19()), (MIX19.planFor = P.cur), clearTimeout(MIX19.timer), MIX19.plan)) {
        const t = (MIX19.plan.S - e) / ((ENG.el && ENG.el.playbackRate) || 1);
        t < 1.6 &&
          (MIX19.timer = setTimeout(
            () => {
              MIX19.planFor === P.cur && fire19();
            },
            Math.max(0, 1e3 * t),
          ));
      }
    } else MIX19.plan = null;
}, 1e3),
  audio.addEventListener("timeupdate", () => {
    const t = MIX19.plan;
    t && MIX19.planFor === P.cur && (audio.currentTime || 0) >= t.S && smartOn19() && fire19();
  }));
const _next19 = next;
((next = function (t, e, ...n) {
  if (!(
    e > 0 &&
    !MIX19.calling &&
    MIX19.plan &&
    MIX19.planFor === P.cur &&
    smartOn19() &&
    readyNext19(nextUp19()) &&
    (audio.duration || 0) - (audio.currentTime || 0) > 0.5
  )) {
    try {
      const t = P.cur,
        e = audio.duration;
      t && e && isFinite(e) && (audio.currentTime || 0) > 0.8 * e && remember19(t.altOf || t.id, e);
    } catch (t) {}
    return _next19.call(this, t, e, ...n);
  }
  P.xfading = !1;
}),
  (window.next = next));
const _setSrc19 = ENG.setSrc;
function glide19(t) {
  setTimeout(
    () => {
      const t = ENG.el;
      if (!t) return;
      const e = ("function" == typeof spdLabel && +prefs.speed) || 1,
        n = setInterval(() => {
          if (ENG.el !== t) return void clearInterval(n);
          const a = t.playbackRate;
          if (Math.abs(a - e) < 0.002)
            return ((t.playbackRate = e), clearInterval(n), void (ENG.applyRateAll && ENG.applyRateAll()));
          t.playbackRate = a + 0.12 * (e - a);
        }, 250);
    },
    1e3 * (t + 2),
  );
}
((ENG.setSrc = function (t, e, n) {
  const a = MIX19.pending;
  return (
    a && n && n.fade > 0 && e && ((e.altOf || e.id) === a.forId || e.id === a.nxId)
      ? ((n = Object.assign({}, n, {
          start: a.start,
          rate: a.rate ? a.rate * (+prefs.speed || 1) : 0,
          bassSwap: a.bassSwap,
          curve: "eq",
        })),
        (MIX19.pending = null),
        a.rate && Math.abs(a.rate - 1) > 0.001 && glide19(n.fade))
      : n && n.fade > 0 && prefs.smartMix && (n = Object.assign({}, n, { curve: "eq" })),
    _setSrc19.call(this, t, e, n)
  );
}),
  audio.addEventListener("ended", () => {
    try {
      const t = P.cur;
      t && audio.duration && remember19(t.altOf || t.id, audio.duration);
    } catch (t) {}
  }));
const _ITEMS19 = ITEMS;
ITEMS = function () {
  const t = _ITEMS19(),
    e = t.findIndex((t) => "albumAudio" === t.id),
    n = {
      cat: "audio",
      id: "smartMix",
      type: "toggle",
      title: "DJ-style transitions",
      desc: () =>
        "Blends on the beat, matches tempo, swaps the bass, skips dead air — learns each song as it plays" +
        (Object.keys(TRX19).length ? " · " + Object.keys(TRX19).length + " songs learned" : "") +
        (+prefs.crossfade > 0 ? "" : " · turn crossfade on to use it"),
      kw: "crossfade mix beatmatch automix",
    };
  return (e >= 0 ? t.splice(e, 0, n) : t.push(n), t);
};
