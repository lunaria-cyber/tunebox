function fft20(e, t) {
  const a = e.length;
  for (let n = 1, o = 0; n < a; n++) {
    let r = a >> 1;
    for (; o & r; r >>= 1) o ^= r;
    if (((o ^= r), n < o)) {
      let a = e[n];
      ((e[n] = e[o]), (e[o] = a), (a = t[n]), (t[n] = t[o]), (t[o] = a));
    }
  }
  for (let n = 2; n <= a; n <<= 1) {
    const o = (-2 * Math.PI) / n,
      r = Math.cos(o),
      s = Math.sin(o);
    for (let o = 0; o < a; o += n) {
      let a = 1,
        i = 0;
      for (let c = 0; c < n / 2; c++) {
        const l = o + c,
          u = l + n / 2,
          h = e[u] * a - t[u] * i,
          d = e[u] * i + t[u] * a;
        ((e[u] = e[l] - h), (t[u] = t[l] - d), (e[l] += h), (t[l] += d));
        const f = a * r - i * s;
        ((i = a * s + i * r), (a = f));
      }
    }
  }
}
function peakDb20(e, t, a, n, o) {
  const r = Math.pow(10, a / 40),
    s = (2 * Math.PI * t) / o,
    i = Math.sin(s) / (2 * n),
    c = Math.cos(s),
    l = 1 + i * r,
    u = -2 * c,
    h = 1 - i * r,
    d = 1 + i / r,
    f = -2 * c,
    p = 1 - i / r,
    m = (2 * Math.PI * e) / o,
    g = Math.cos(m),
    b = Math.sin(m),
    v = Math.cos(2 * m),
    T = Math.sin(2 * m),
    M = l + u * g + h * v,
    w = -(u * b + h * T),
    C = d + f * g + p * v,
    H = -(f * b + p * T);
  return 10 * Math.log10((M * M + w * w) / (C * C + H * H));
}
(Object.assign(
  prefs,
  Object.assign({ hearOn: !1, hear: null, roomCalOn: !0, roomCal: null }, load("prefs", {})),
),
  "undefined" != typeof SOUND13 && SOUND13.push("roomCal", "roomCalOn"));
const BANDS20 = Array.from({ length: 29 }, (e, t) => 1e3 * Math.pow(2, (t - 14) / 3)),
  engReady20 = () => (ENG.init(), ENG.resume(), ENG.ctx && ENG.analyser ? ENG.ctx : null),
  out20 = () => ENG.analyser,
  HF20 = [250, 500, 1e3, 2e3, 4e3, 6e3, 8e3, 12e3],
  NORM20 = { 250: 9, 500: 2, 1e3: 0, 2e3: -3.7, 4e3: -7.8, 6e3: 0.6, 8e3: 10.2, 12e3: 10.6 },
  HT20 = { on: !1, trials: [], i: 0, level: -85, res: { L: {}, R: {} }, node: null, timer: null, step: null };
function hearUI20(e) {
  let t = $("#hear20");
  (t ||
    (document.body.insertAdjacentHTML("beforeend", '<div id="hear20" class="ov20"></div>'),
    (t = $("#hear20")),
    t.addEventListener("click", hearClick20)),
    (t.innerHTML = e));
}
function startHearing20() {
  engReady20()
    ? (audio.paused || audio.pause(),
      hearUI20(
        '<div class="ov20b"><h2>Hearing test</h2><p>About 2 minutes. You\'ll hear quiet beeps in one ear at a time — tap the big button the moment you hear one.</p>\n    <ul><li>Put on the headphones you\'ll use</li><li>Find a quiet spot</li><li>Set the volume where you\'d normally listen</li></ul>\n    <button class="btn" data-h20="go">Start</button><button class="btn ghost" data-h20="close">Not now</button></div>',
      ))
    : toast("Turn on Enhanced audio (Settings → Audio & EQ) for the hearing test");
}
function nextTrial20() {
  if ((stopTone20(), HT20.i >= HT20.trials.length)) return void finishHearing20();
  const [e, t] = HT20.trials[HT20.i];
  (hearUI20(
    `<div class="ov20b"><div class="h20p">${HT20.i + 1} / ${HT20.trials.length}</div><div class="h20ear">${"L" === e ? "Left ear" : "Right ear"}</div>\n    <button class="h20hit" data-h20="hit">I hear it</button><p class="dim">Tap as soon as you hear a beep, however faint</p><button class="btn ghost small" data-h20="close">Stop</button></div>`,
  ),
    (HT20.level = 6 * Math.random() - 90),
    (HT20.timer = setTimeout(() => playTone20(e, t), 700 + 900 * Math.random())));
}
function playTone20(e, t) {
  const a = ENG.ctx;
  if (!a) return;
  const n = a.createOscillator(),
    o = a.createGain(),
    r = a.createGain(),
    s = a.createChannelMerger(2);
  ((n.frequency.value = t),
    (o.gain.value = 0),
    (r.gain.value = Math.pow(10, HT20.level / 20)),
    n.connect(o),
    o.connect(r));
  let i = r;
  const c = "function" == typeof hpActive16 ? hpActive16() : null;
  (c &&
    c.filters.forEach((e) => {
      const t = a.createBiquadFilter();
      ((t.type = "L" === e.t ? "lowshelf" : "H" === e.t ? "highshelf" : "peaking"),
        (t.frequency.value = e.fc),
        (t.gain.value = (e.g * (+prefs.hpStrength || 0)) / 100),
        "P" === e.t && (t.Q.value = e.q),
        i.connect(t),
        (i = t));
    }),
    i.connect(s, 0, "L" === e ? 0 : 1),
    s.connect(out20()),
    n.start(),
    (HT20.node = { osc: n, env: o, lvl: r, mg: s }));
  let l = a.currentTime + 0.02;
  const sched = () => {
    for (let e = 0; e < 8; e++)
      (o.gain.setValueAtTime(0, l),
        o.gain.linearRampToValueAtTime(1, l + 0.02),
        o.gain.setValueAtTime(1, l + 0.26),
        o.gain.linearRampToValueAtTime(0, l + 0.28),
        (l += 0.48));
  };
  (sched(),
    (HT20.step = setInterval(() => {
      if (((HT20.level += 3), HT20.level > -10)) record20(-10);
      else {
        try {
          r.gain.setTargetAtTime(Math.pow(10, HT20.level / 20), a.currentTime, 0.02);
        } catch (e) {}
        l - a.currentTime < 2 && sched();
      }
    }, 480)));
}
function stopTone20() {
  (clearTimeout(HT20.timer), clearInterval(HT20.step));
  const e = HT20.node;
  if (e)
    try {
      (e.osc.stop(), e.mg.disconnect());
    } catch (e) {}
  HT20.node = null;
}
function record20(e) {
  const [t, a] = HT20.trials[HT20.i];
  ((HT20.res[t][a] = HT20.res[t][a] || []).push(e), HT20.i++, nextTrial20());
}
function hearClick20(e) {
  const t = e.target.closest("[data-h20]");
  if (!t) return;
  const a = t.dataset.h20;
  if ("close" === a) return (stopTone20(), (HT20.on = !1), void $("#hear20").remove());
  if ("go" === a) {
    ((HT20.on = !0), (HT20.i = 0), (HT20.res = { L: {}, R: {} }));
    const e = [];
    (["L", "R"].forEach((t) => HF20.forEach((a) => e.push([t, a]))), e.push(["L", 1e3], ["R", 1e3]));
    for (let t = e.length - 1; t > 0; t--) {
      const a = Math.floor(Math.random() * (t + 1));
      [e[t], e[a]] = [e[a], e[t]];
    }
    return ((HT20.trials = e), void nextTrial20());
  }
  if ("hit" !== a) {
    if ("save" === a)
      return (
        (prefs.hearOn = !0),
        savePrefs(),
        applyFx10(),
        $("#hear20").remove(),
        void toast("🎧 Personal hearing tune on", 2400)
      );
    "nosave" !== a || $("#hear20").remove();
  } else {
    if (!HT20.node) return;
    record20(HT20.level - 2.5);
  }
}
function hearCurve20(e) {
  const t = {};
  ["L", "R"].forEach((a) => {
    const n = {};
    HF20.forEach((t) => {
      const o = e[a][t] || [];
      n[t] = o.length ? o.reduce((e, t) => e + t, 0) / o.length : -40;
    });
    const o = HF20.map((e) => n[e] - n[1e3] - NORM20[e]),
      r = o.slice().sort((e, t) => e - t)[Math.floor(o.length / 2)];
    t[a] = {
      thr: HF20.map((e) => Math.round(10 * n[e]) / 10),
      g: o.map((e) => Math.round(10 * Math.max(-4, Math.min(8, 0.5 * (e - r)))) / 10),
    };
  });
  const avg = (e) => t[e].thr.reduce((e, t) => e + t, 0) / t[e].thr.length,
    a = avg("L") - avg("R");
  if (Math.abs(a) > 1.5) {
    const e = a > 0 ? "L" : "R",
      n = Math.min(4, Math.abs(a) / 2);
    ((t[e].g = t[e].g.map((e) => Math.round(10 * (e + n)) / 10)),
      (t.bal = ("L" === e ? "Left" : "Right") + " ear lifted " + n.toFixed(1) + " dB"));
  }
  return t;
}
function finishHearing20() {
  (stopTone20(), (HT20.on = !1));
  const e = hearCurve20(HT20.res);
  ((prefs.hear = { f: HF20, L: e.L, R: e.R, bal: e.bal || "", at: Date.now() }), savePrefs());
  const t = [];
  (["L", "R"].forEach((a) =>
    e[a].g.forEach((e, n) => {
      e >= 2 &&
        t.push(
          ("L" === a ? "left" : "right") +
            " " +
            (HF20[n] >= 1e3 ? HF20[n] / 1e3 + " kHz" : HF20[n] + " Hz") +
            " +" +
            e.toFixed(1),
        );
    }),
  ),
    hearUI20(
      `<div class="ov20b"><h2>Your hearing tune</h2>${curveSvg20(
        [
          { c: "#4fc3f7", y: e.L.g, label: "Left" },
          { c: "#ff6b9d", y: e.R.g, label: "Right" },
        ],
        HF20,
        -6,
        10,
      )}\n    <p>${t.length ? "Tunebox will lift: " + esc(t.slice(0, 5).join(", ")) + " dB" : "Your hearing looks even — only small touches."}${e.bal ? "<br>" + esc(e.bal) + "." : ""}</p>\n    <p class="dim">Used with headphones. Not a medical test — if you're worried about your hearing, see a hearing professional.</p>\n    <button class="btn" data-h20="save">Use it</button><button class="btn ghost" data-h20="nosave">Discard</button></div>`,
    ));
}
function curveSvg20(e, t, a, n) {
  const x = (e) => 20 + (270 * e) / (t.length - 1),
    y = (e) => 10 + (110 * (n - Math.max(a, Math.min(n, e)))) / (n - a);
  return (
    `<svg class="cv20" viewBox="0 0 300 140"><line x1="20" x2="290" y1="${y(0)}" y2="${y(0)}" stroke="rgba(255,255,255,.25)" stroke-dasharray="3 3"/>` +
    e
      .map(
        (e) =>
          `<polyline fill="none" stroke="${e.c}" stroke-width="2.2" points="${e.y.map((e, t) => x(t) + "," + y(e)).join(" ")}"/>`,
      )
      .join("") +
    t
      .map((e, a) =>
        a % Math.ceil(t.length / 8) === 0
          ? `<text x="${x(a)}" y="136" fill="rgba(255,255,255,.5)" font-size="9" text-anchor="middle">${e >= 1e3 ? Math.round(e / 100) / 10 + "k" : Math.round(e)}</text>`
          : "",
      )
      .join("") +
    e
      .map(
        (e, t) =>
          `<text x="288" y="${14 + 12 * t}" fill="${e.c}" font-size="10" text-anchor="end">${e.label}</text>`,
      )
      .join("") +
    "</svg>"
  );
}
const CAL20 = { busy: !1, stream: null, rec: null, chunks: [], recOn: !1 },
  REC20_CODE =
    'class TbxRec extends AudioWorkletProcessor { process(ins) { const i = ins[0]; if (i && i[0]) this.port.postMessage(i[0].slice(0)); return true; } } registerProcessor("tbx-rec", TbxRec);';
function calUI20(e) {
  let t = $("#cal20");
  (t ||
    (document.body.insertAdjacentHTML("beforeend", '<div id="cal20" class="ov20"></div>'),
    (t = $("#cal20")),
    t.addEventListener("click", calClick20)),
    (t.innerHTML = e));
}
function calKind20() {
  return ("undefined" != typeof OUT13 && "car" === OUT13.type) ||
    ("undefined" != typeof DRIVE11 && DRIVE11.on)
    ? "car"
    : "room";
}
function startCal20() {
  if (!engReady20()) return void toast("Turn on Enhanced audio (Settings → Audio & EQ) to calibrate");
  if ("undefined" != typeof OUT13 && /^(wired|usb)$/.test(OUT13.type))
    return void toast("Calibration is for speakers — for headphones use Headphone correction");
  const e = "car" === calKind20();
  calUI20(
    `<div class="ov20b"><h2>${e ? "Calibrate your car" : "Calibrate these speakers"}</h2>\n    <p>Tunebox plays a few short sweeps through ${e ? "the car" : "the speakers"} and listens with your ${window.DESKTOP ? "computer's" : "phone's"} microphone. About 30 seconds.</p>\n    <ul>${e ? "<li>Park somewhere quiet, engine off if you can, windows closed</li><li>Set the car's own bass/treble to the middle</li><li>Hold the phone where your head is in the driver's seat, screen up</li>" : "<li>Sit where you usually listen</li><li>Hold the device about where your head is</li>"}<li>Volume where you'd normally listen</li><li>Stay quiet during the sweeps</li></ul>\n    <button class="btn" data-c20="go">Start</button><button class="btn ghost" data-c20="close">Not now</button></div>`,
  );
}
async function micStream20() {
  if (hasNative && !window.DESKTOP && Native.micPerm && !Native.micPerm()) {
    Native.requestMic();
    for (let e = 0; e < 120 && !Native.micPerm(); e++) await new Promise((e) => setTimeout(e, 500));
    if (!Native.micPerm()) throw new Error("Microphone permission wasn't given");
  }
  return navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: !1, noiseSuppression: !1, autoGainControl: !1, channelCount: 1 },
  });
}
async function recorder20(e, t) {
  if (!CAL20.recReady || CAL20.recReady !== e) {
    const t = URL.createObjectURL(new Blob([REC20_CODE], { type: "application/javascript" }));
    (await e.audioWorklet.addModule(t), URL.revokeObjectURL(t), (CAL20.recReady = e));
  }
  const a = e.createMediaStreamSource(t),
    n = new AudioWorkletNode(e, "tbx-rec", { numberOfInputs: 1, numberOfOutputs: 0, channelCount: 1 });
  return (
    (n.port.onmessage = (e) => {
      CAL20.recOn && CAL20.chunks.push(e.data);
    }),
    a.connect(n),
    { src: a, node: n }
  );
}
async function capture20(e) {
  ((CAL20.chunks = []),
    (CAL20.recOn = !0),
    await new Promise((t) => setTimeout(t, 1e3 * e)),
    (CAL20.recOn = !1));
  const t = CAL20.chunks.reduce((e, t) => e + t.length, 0),
    a = new Float32Array(t);
  let n = 0;
  return (
    CAL20.chunks.forEach((e) => {
      (a.set(e, n), (n += e.length));
    }),
    a
  );
}
function sweep20(e, t, a, n) {
  const o = Math.round(t * e),
    r = new Float32Array(o),
    s = Math.log(n / a),
    i = Math.round(0.05 * e);
  for (let n = 0; n < o; n++) {
    const c = n / e;
    let l = 0.25 * Math.sin(((2 * Math.PI * a * t) / s) * (Math.exp((c * s) / t) - 1));
    (n < i && (l *= n / i), n > o - i && (l *= (o - n) / i), (r[n] = l));
  }
  return r;
}
function bandPower20(e, t, a) {
  const n = new Float64Array(a),
    o = new Float64Array(a);
  return (
    n.set(e.subarray(0, Math.min(e.length, a))),
    fft20(n, o),
    BANDS20.map((e) => {
      const r = e / Math.pow(2, 1 / 6),
        s = e * Math.pow(2, 1 / 6),
        i = Math.max(1, Math.floor((r * a) / t)),
        c = Math.min(a / 2, Math.ceil((s * a) / t));
      let l = 0;
      for (let e = i; e < c; e++) l += n[e] * n[e] + o[e] * o[e];
      return l;
    })
  );
}
async function runCal20() {
  if (CAL20.busy) return;
  CAL20.busy = !0;
  const e = engReady20(),
    t = !audio.paused;
  t && audio.pause();
  const step = (e) => {
    const t = $("#c20s");
    t && (t.textContent = e);
  };
  calUI20(
    '<div class="ov20b"><h2>Measuring…</h2><div class="c20dot"></div><p id="c20s">Getting the microphone…</p><button class="btn ghost small" data-c20="close">Cancel</button></div>',
  );
  let a = null,
    n = null;
  try {
    ((a = await micStream20()), (CAL20.stream = a), (n = await recorder20(e, a)));
    const t = e.sampleRate,
      o = 5,
      r = sweep20(t, o, 40, 16e3);
    step("Listening to the room's own noise…");
    const s = await capture20(2),
      i = 1 << Math.ceil(Math.log2(Math.round((o + 2) * t))),
      c = bandPower20(r, t, i),
      l = bandPower20(s, t, i).map((e) => e * ((o + 2) / 2)),
      u = BANDS20.map(() => 0);
    let h = 0;
    for (let a = 1; a <= 3; a++) {
      if (!CAL20.busy) throw new Error("cancelled");
      step("Sweep " + a + " of 3 — stay still and quiet");
      const n = e.createBuffer(1, r.length, t);
      n.copyToChannel(r, 0);
      const s = e.createBufferSource();
      s.buffer = n;
      const d = e.createChannelMerger(2);
      (s.connect(d, 0, 0), s.connect(d, 0, 1), d.connect(out20()));
      const f = capture20(o + 2);
      setTimeout(() => s.start(), 300);
      const p = await f;
      try {
        d.disconnect();
      } catch (e) {}
      const m = bandPower20(p, t, i);
      let g = 0;
      for (let e = 0; e < p.length; e++) g = Math.max(g, Math.abs(p[e]));
      g < 0.003
        ? (step("Too quiet — turn the volume up a bit"), await new Promise((e) => setTimeout(e, 1500)))
        : (m.forEach((e, t) => (u[t] += Math.max(e - l[t], 0.05 * e) / (c[t] || 1e-12))),
          h++,
          await new Promise((e) => setTimeout(e, 600)));
    }
    if (!h) throw new Error("couldn't hear the sweeps — turn the volume up and try again");
    step("Working out the correction…");
    const d = u.map((e) => 10 * Math.log10(e / h + 1e-15)),
      f = BANDS20.map((e, t) => [e, d[t]]).filter(([e]) => e >= 300 && e <= 3e3),
      p = f.reduce((e, t) => e + t[1], 0) / f.length,
      m = fitCal20(
        d.map((e) => e - p),
        calKind20(),
        t,
      );
    ((CAL20.result = m),
      calUI20(
        `<div class="ov20b"><h2>${"car" === calKind20() ? "Your car's sound" : "Your speakers' sound"}</h2>\n      ${curveSvg20(
          [
            { c: "rgba(255,255,255,.45)", y: m.meas, label: "Measured" },
            { c: "#4fc3f7", y: m.after, label: "Corrected" },
            { c: "#ffb74d", y: m.target, label: "Target" },
          ],
          BANDS20.map(Math.round),
          -15,
          12,
        )}\n      <p>${m.filters.length ? "Tunebox found " + m.filters.length + " problem area" + (m.filters.length > 1 ? "s" : "") + " — " + esc(m.summary) : "Already very even — only tiny changes needed."}</p>\n      <p class="dim">Saved for ${esc("undefined" != typeof OUT13 && OUT13.key ? nice13(OUT13.key) : "this device")}. Phone microphones are less accurate in the deep bass, so bass is corrected carefully.</p>\n      <button class="btn" data-c20="save">Use it</button><button class="btn ghost" data-c20="close">Discard</button></div>`,
      ));
  } catch (e) {
    calUI20(
      `<div class="ov20b"><h2>Calibration stopped</h2><p>${esc("cancelled" === e.message ? "Cancelled." : "Something went wrong: " + e.message)}</p><button class="btn" data-c20="close">OK</button></div>`,
    );
  } finally {
    ((CAL20.busy = !1), (CAL20.recOn = !1));
    try {
      n && n.src.disconnect();
    } catch (e) {}
    try {
      a && a.getTracks().forEach((e) => e.stop());
    } catch (e) {}
    t && !$("#cal20 [data-c20=save]") && audio.play().catch(() => {});
  }
}
function target20(e, t) {
  const a = ("car" === t ? 4.5 : 2.5) / (1 + Math.pow(e / ("car" === t ? 110 : 100), 2)),
    n = e > 1e3 ? -("car" === t ? 1.5 : 1) * Math.log2(e / 1e3) : 0;
  return a + Math.max(-5, n);
}
function fitCal20(e, t, a) {
  const n = BANDS20.map((e) => Math.round(10 * target20(e, t)) / 10),
    o = e.map((e, t) => n[t] - e),
    r = [],
    usable = (e) => BANDS20[e] >= 50 && BANDS20[e] <= 12500;
  for (let e = 0; e < 8; e++) {
    let e = -1,
      t = 0;
    if (
      (o.forEach((a, n) => {
        if (!usable(n)) return;
        const o = BANDS20[n] < 80 ? 0.5 : 1;
        Math.abs(a) * o > t && ((t = Math.abs(a) * o), (e = n));
      }),
      e < 0 || t < 1.5)
    )
      break;
    const n = BANDS20[e],
      s = n < 80 ? 0 : n < 150 ? 3 : 4,
      i = Math.max(-9, Math.min(s, 0.85 * o[e]));
    if (Math.abs(i) < 0.8) {
      o[e] = 0;
      continue;
    }
    const c = 1.6;
    (r.push({ f: Math.round(n), g: Math.round(10 * i) / 10, q: c }),
      BANDS20.forEach((e, t) => {
        o[t] -= peakDb20(e, n, i, c, a);
      }));
  }
  const s = e.map((e, t) => e + r.reduce((e, n) => e + peakDb20(BANDS20[t], n.f, n.g, n.q, a), 0)),
    i = Math.max(0, ...s.map((t, a) => t - e[a])),
    c = r
      .slice()
      .sort((e, t) => Math.abs(t.g) - Math.abs(e.g))
      .slice(0, 3)
      .map(
        (e) =>
          (e.g < 0 ? "too much " : "not enough ") +
          (e.f < 250 ? "bass" : e.f < 2e3 ? "midrange" : "treble") +
          " around " +
          (e.f >= 1e3 ? (e.f / 1e3).toFixed(1) + " kHz" : e.f + " Hz"),
      )
      .join(", ");
  return {
    filters: r,
    pre: -Math.round(0.5 * i * 10) / 10,
    meas: e.map((e) => Math.round(10 * e) / 10),
    after: s.map((e) => Math.round(10 * e) / 10),
    target: n,
    kind: t,
    summary: c,
    at: Date.now(),
  };
}
function calClick20(e) {
  const t = e.target.closest("[data-c20]");
  if (!t) return;
  const a = t.dataset.c20;
  if ("close" === a) return ((CAL20.busy = !1), void $("#cal20").remove());
  if ("go" !== a) {
    if ("save" === a && CAL20.result) {
      const e = CAL20.result;
      ((prefs.roomCal = { filters: e.filters, pre: e.pre, kind: e.kind, at: e.at }),
        (prefs.roomCalOn = !0),
        savePrefs(),
        "undefined" != typeof profiles13 &&
          OUT13.key &&
          profiles13[OUT13.key] &&
          ((profiles13[OUT13.key].s = snap13()), saveProfiles13()),
        applyFx10(),
        $("#cal20").remove(),
        toast(
          "✓ Calibration saved for " +
            ("undefined" != typeof OUT13 && OUT13.key ? nice13(OUT13.key) : "this device"),
          2600,
        ));
    }
  } else runCal20();
}
const _fxWrap20 = window.fxWrap;
window.fxWrap = function (e, t) {
  const a = "function" == typeof _fxWrap20 ? _fxWrap20(e, t) : t(e);
  try {
    const t = e.createGain();
    ((t.channelCount = 2), (t.channelCountMode = "explicit"));
    let n = t,
      o = !1;
    const r = prefs.hear,
      s = ("function" == typeof onPhones18 && onPhones18()) || window.DESKTOP;
    if (prefs.hearOn && r && r.L && r.R && s) {
      const t = e.createChannelSplitter(2),
        a = e.createChannelMerger(2);
      (["L", "R"].forEach((n, o) => {
        let s = e.createGain();
        (t.connect(s, o),
          r.f.forEach((t, a) => {
            const o = r[n].g[a];
            if (!o) return;
            const i = e.createBiquadFilter();
            (t >= 12e3
              ? ((i.type = "highshelf"), (i.frequency.value = 1e4))
              : ((i.type = "peaking"), (i.frequency.value = t), (i.Q.value = 1.4)),
              (i.gain.value = o),
              s.connect(i),
              (s = i));
          }),
          s.connect(a, 0, o));
      }),
        n.connect(t),
        (n = a),
        (o = !0));
    }
    const i = prefs.roomCal;
    if (
      prefs.roomCalOn &&
      i &&
      i.filters &&
      i.filters.length &&
      ("undefined" == typeof OUT13 || !/^(wired|usb)$/.test(OUT13.type))
    ) {
      const t = e.createGain();
      ((t.gain.value = Math.pow(10, (i.pre || 0) / 20)),
        n.connect(t),
        (n = t),
        i.filters.forEach((t) => {
          const a = e.createBiquadFilter();
          ((a.type = "peaking"),
            (a.frequency.value = t.f),
            (a.gain.value = t.g),
            (a.Q.value = t.q),
            n.connect(a),
            (n = a));
        }),
        (o = !0));
    }
    return o ? (n.connect(a.input), { input: t, output: a.output }) : a;
  } catch (e) {
    return (log("fx20", e.message), a);
  }
};
const _ITEMS20 = ITEMS;
ITEMS = function () {
  const e = _ITEMS20(),
    ap = () => applyFx10();
  let t = e.findIndex((e) => "hpCorr" === e.id);
  (t > 0 && t--,
    t < 0 &&
      (e.forEach((e, a) => {
        "audio" === e.cat && (t = a);
      }),
      t++),
    e.splice(
      t,
      0,
      ...[
        { sec: "Tuned to you" },
        {
          id: "hearTest",
          type: "button",
          title: "Personal hearing tune",
          desc: () =>
            prefs.hear
              ? "Tested " +
                new Date(prefs.hear.at).toLocaleDateString() +
                (prefs.hear.bal ? " · " + prefs.hear.bal : "")
              : "A 2-minute test with your headphones — Tunebox then lifts what your ears hear less",
          get btn() {
            return prefs.hear ? "Retake" : "Start";
          },
          run: startHearing20,
          kw: "hearing test ears personalised audiogram",
        },
        {
          id: "hearOn",
          type: "toggle",
          title: "Use my hearing tune",
          desc: "On headphones",
          apply: ap,
          show: () => !!prefs.hear,
        },
        {
          id: "calBtn",
          type: "button",
          title: "Calibrate these speakers",
          desc: () =>
            prefs.roomCal
              ? "Calibrated " +
                new Date(prefs.roomCal.at).toLocaleDateString() +
                " for " +
                ("undefined" != typeof OUT13 && OUT13.key ? nice13(OUT13.key) : "this device")
              : "Measures your speakers in your room with the microphone and corrects them",
          get btn() {
            return prefs.roomCal ? "Redo" : "Start";
          },
          run: startCal20,
          kw: "room correction microphone measure",
        },
        {
          id: "roomCalOn",
          type: "toggle",
          title: "Use the calibration",
          apply: ap,
          show: () => !!prefs.roomCal,
        },
      ].map((e) => Object.assign({ cat: "audio" }, e)),
    ));
  const a = e.findIndex((e) => "seatFocus" === e.id);
  return (
    a >= 0 &&
      !window.DESKTOP &&
      e.splice(a + 1, 0, {
        cat: "car",
        id: "carCal",
        type: "button",
        title: "Calibrate your car's sound",
        desc: "Parked: the phone's microphone measures what reaches the driver's seat, and Tunebox corrects it",
        btn: "Start",
        run: startCal20,
        kw: "car eq tune microphone",
      }),
    e
  );
};
