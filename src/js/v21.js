function upmix21(e, t, n) {
  const G = (t) => {
      const n = e.createGain();
      return ((n.gain.value = t), n);
    },
    BQ = (t, n, o) => {
      const c = e.createBiquadFilter();
      return ((c.type = t), (c.frequency.value = n), o && (c.Q.value = o), c);
    },
    o = "concert" === n,
    c = o ? 0.72 : 0.52,
    s = o ? 0.72 : 0.46,
    r = G(1);
  ((r.channelCount = 2), (r.channelCountMode = "explicit"), (r.channelInterpretation = "speakers"));
  const a = e.createChannelSplitter(2),
    i = e.createChannelMerger(t);
  r.connect(a);
  const u = G(1),
    d = G(1);
  (a.connect(u, 0), a.connect(d, 1));
  const p = G(1),
    l = G(1);
  (u.connect(G(0.5)).connect(p),
    d.connect(G(0.5)).connect(p),
    u.connect(G(0.5)).connect(l),
    d.connect(G(-0.5)).connect(l));
  const h = BQ("highpass", 90, 0.7);
  p.connect(h);
  const f = BQ("lowpass", 7e3, 0.7);
  h.connect(f);
  const w = G(c);
  f.connect(w);
  const v = G(1),
    S = G(1);
  (u.connect(v), d.connect(S), w.connect(G(-0.38)).connect(v), w.connect(G(-0.38)).connect(S));
  const y = BQ("lowpass", 90, 0.7),
    N = BQ("lowpass", 90, 0.7);
  (p.connect(y), y.connect(N));
  const m = G(0.6);
  N.connect(m);
  const surround = (t, n, o) => {
    const c = G(1);
    (l.connect(G(0.75 * t)).connect(c), (t > 0 ? u : d).connect(G(0.18)).connect(c));
    const s = e.createDelay(0.05);
    s.delayTime.value = n;
    const r = BQ("lowpass", 6500, 0.7),
      a = G(o);
    return (c.connect(s), s.connect(r), r.connect(a), a);
  };
  return (
    v.connect(i, 0, 0),
    S.connect(i, 0, 1),
    w.connect(i, 0, 2),
    m.connect(i, 0, 3),
    8 === t
      ? (surround(1, 0.024, 0.8 * s).connect(i, 0, 4),
        surround(-1, 0.029, 0.8 * s).connect(i, 0, 5),
        surround(1, 0.011, 0.7 * s).connect(i, 0, 6),
        surround(-1, 0.014, 0.7 * s).connect(i, 0, 7))
      : (surround(1, 0.013, s).connect(i, 0, 4), surround(-1, 0.017, s).connect(i, 0, 5)),
    { input: r, output: i }
  );
}
Object.assign(prefs, Object.assign({ surround: "off", outDevName: "" }, load("prefs", {})));
const SUR21 = { on: !1, N: 0, up: null, tap: null, via: "", ready: null },
  MC21_CODE =
    'class TbxOutMc extends AudioWorkletProcessor { constructor(o) { super(); this.N = o.processorOptions.N; this.b = new Int16Array(1024 * this.N); this.n = 0; }\n  process(ins) { const c = ins[0] || [], N = this.N; for (let k = 0; k < 128; k++) { for (let ch = 0; ch < N; ch++) { let v = c[ch] ? c[ch][k] : 0; v = v > 1 ? 1 : v < -1 ? -1 : v; this.b[this.n++] = v * 32767; }\n    if (this.n >= this.b.length) { this.port.postMessage(this.b.buffer, [this.b.buffer]); this.b = new Int16Array(1024 * N); this.n = 0; } } return true; } }\nregisterProcessor("tbx-out-mc", TbxOutMc);';
function speakers21() {
  try {
    const e = ENG.ctx;
    return e ? e.destination.maxChannelCount : 0;
  } catch (e) {
    return 0;
  }
}
async function applySurround21() {
  const e = ENG.ctx;
  if (!window.DESKTOP || !e || !ENG.analyser) return;
  stopSurround21();
  const t = speakers21(),
    n = t >= 8 ? 8 : t >= 6 ? 6 : 0;
  if ("off" === prefs.surround || !n) return;
  const o = upmix21(e, n, prefs.surround);
  ((SUR21.up = o), (SUR21.N = n));
  const c = ENG.hostNode,
    s = window.chrome && window.chrome.webview;
  if (ENG.hostAudio && c && s)
    try {
      if (SUR21.ready !== e) {
        const t = URL.createObjectURL(new Blob([MC21_CODE], { type: "application/javascript" }));
        (await e.audioWorklet.addModule(t), URL.revokeObjectURL(t), (SUR21.ready = e));
      }
      const t = new AudioWorkletNode(e, "tbx-out-mc", {
          numberOfInputs: 1,
          numberOfOutputs: 1,
          outputChannelCount: [1],
          channelCount: n,
          channelCountMode: "explicit",
          channelInterpretation: "discrete",
          processorOptions: { N: n },
        }),
        r = Math.round(e.sampleRate);
      let a = 0;
      t.port.onmessage = (e) => {
        if (!SUR21.on) return;
        const t = new Int16Array(e.data);
        let o = !1;
        for (let e = 0; e < t.length; e += 11)
          if (t[e] > 2 || t[e] < -2) {
            o = !0;
            break;
          }
        if (((a = o ? 0 : a + 1), a > 24)) return;
        const c = new Uint8Array(e.data);
        let i = "";
        for (let e = 0; e < c.length; e += 8192)
          i += String.fromCharCode.apply(null, c.subarray(e, e + 8192));
        s.postMessage("B" + r + "," + n + "," + btoa(i));
      };
      try {
        ENG.analyser.disconnect(c);
      } catch (e) {}
      (ENG.analyser.connect(o.input),
        o.output.connect(t),
        t.connect(e.destination),
        (SUR21.tap = t),
        (SUR21.via = "host"),
        (SUR21.on = !0));
    } catch (e) {
      return (log("surround tap", e.message), void stopSurround21());
    }
  else
    try {
      ((e.destination.channelCount = n), (e.destination.channelInterpretation = "discrete"));
      try {
        ENG.analyser.disconnect(e.destination);
      } catch (e) {}
      (ENG.analyser.connect(o.input),
        o.output.connect(e.destination),
        (SUR21.via = "direct"),
        (SUR21.on = !0));
    } catch (e) {
      return (log("surround", e.message), void stopSurround21());
    }
  log("surround on:", 8 === n ? "7.1" : "5.1", prefs.surround, "via", SUR21.via);
}
function stopSurround21() {
  const e = ENG.ctx;
  if (SUR21.up && e) {
    try {
      ENG.analyser.disconnect(SUR21.up.input);
    } catch (e) {}
    try {
      SUR21.up.output.disconnect();
    } catch (e) {}
    try {
      SUR21.tap && SUR21.tap.disconnect();
    } catch (e) {}
    if ("host" === SUR21.via && ENG.hostNode)
      try {
        ENG.analyser.connect(ENG.hostNode);
      } catch (e) {}
    if ("direct" === SUR21.via)
      try {
        ((e.destination.channelCount = 2),
          (e.destination.channelInterpretation = "speakers"),
          ENG.hostAudio || ENG.analyser.connect(e.destination));
      } catch (e) {}
    ((SUR21.up = null), (SUR21.tap = null), (SUR21.on = !1), (SUR21.via = ""));
  } else SUR21.on = !1;
}
function devices21() {
  if (!window.DESKTOP || !Native.audioDevices) return [];
  try {
    return JSON.parse(Native.audioDevices() || "[]");
  } catch (e) {
    return [];
  }
}
function applyDevice21() {
  if (!window.DESKTOP || !Native.setAudioDevice) return;
  const e = devices21().find((e) => e.n === prefs.outDevName);
  Native.setAudioDevice(e ? e.i : -1);
}
(window.DESKTOP &&
  window.chrome &&
  window.chrome.webview &&
  window.chrome.webview.addEventListener("message", (e) => {
    ("audio:nosurround" === e.data &&
      (stopSurround21(), toast("These speakers don't take surround from Tunebox — playing stereo", 3500)),
      "audio:surround" === e.data && log("surround output open"));
  }),
  setTimeout(() => {
    if (window.DESKTOP && "off" !== prefs.surround) {
      let e = 0;
      const t = setInterval(() => {
        ENG.ctx && (ENG.hostAudio || ++e > 10) && (clearInterval(t), applySurround21());
      }, 1e3);
    }
  }, 2500),
  setTimeout(() => {
    window.DESKTOP && prefs.outDevName && applyDevice21();
  }, 1500));
const _pushMedia21 = pushMedia;
((pushMedia = function () {
  const e = _pushMedia21.apply(this, arguments);
  if (window.DESKTOP && Native.smtc && P.cur && !P.closed) {
    const e = P.cur,
      t = /^https:\/\//.test(e.thumb || "")
        ? String(e.thumb).replace(/=w\d+-h\d+[^&]*$/, "=w400-h400-l90-rj")
        : "";
    try {
      Native.smtc(e.title || "", e.live ? "Live radio" : e.artist || "", t, !audio.paused);
    } catch (e) {}
  }
  return e;
}),
  (window.pushMedia = pushMedia),
  window.DESKTOP &&
    ["play", "pause", "loadedmetadata"].forEach((e) =>
      audio.addEventListener(e, () => setTimeout(() => pushMedia(), 50)),
    ));
const _ITEMS21 = ITEMS;
ITEMS = function () {
  const e = _ITEMS21();
  if (!window.DESKTOP) return e;
  let t = -1;
  (e.forEach((e, n) => {
    "audio" === e.cat && (t = n);
  }),
    t++);
  const n = devices21(),
    o = speakers21();
  return (
    e.splice(
      t,
      0,
      ...[
        { sec: "This PC" },
        {
          id: "outDevName",
          type: "select",
          title: "Play through",
          desc: () =>
            ENG.hostAudio
              ? "Speakers, headphones or DAC — other apps keep their own output"
              : "Turn on “Discord / OBS can hear Tunebox” to choose",
          options: [["", "Windows default"]].concat(
            n.map((e) => [e.n, e.n + (e.c > 2 ? " · " + e.c + " ch" : "")]),
          ),
          apply: applyDevice21,
          kw: "output device speakers headphones dac",
        },
        {
          id: "surround",
          type: "select",
          title: "Surround sound",
          desc: () =>
            o >= 6
              ? "Spreads stereo music over your " +
                (o >= 8 ? "7.1" : "5.1") +
                " speakers: vocals in the centre, ambience behind you, bass in the sub"
              : "For 5.1 or 7.1 speaker setups (Windows reports " + (o || 2) + " channels here)",
          options: [
            ["off", "Off (stereo)"],
            ["wide", "Wide — subtle"],
            ["concert", "Concert — fuller"],
          ],
          apply: applySurround21,
          kw: "5.1 7.1 upmix speakers home theater",
        },
      ].map((e) => Object.assign({ cat: "audio" }, e)),
    ),
    e
  );
};
