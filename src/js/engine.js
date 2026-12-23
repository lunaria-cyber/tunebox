const EQ_FREQS = [31, 62, 125, 250, 500, 1e3, 2e3, 4e3, 8e3, 16e3],
  EQ_PRESETS = {
    Flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    "Bass Boost": [7, 6, 4, 2, 0, 0, 0, 0, 0, 0],
    Rock: [5, 3, 2, 0, -1, -1, 1, 3, 4, 5],
    Pop: [-1, 1, 3, 4, 3, 0, -1, -1, 1, 2],
    Vocal: [-2, -2, -1, 1, 3, 4, 3, 2, 0, -1],
    Electronic: [5, 4, 1, 0, -2, 1, 0, 2, 4, 5],
    "Hip-Hop": [5, 4, 2, 3, -1, -1, 1, 0, 2, 3],
    Jazz: [3, 2, 1, 2, -1, -1, 0, 1, 2, 3],
    Classical: [4, 3, 2, 1, -1, -1, 0, 2, 3, 4],
    Acoustic: [4, 3, 2, 1, 1, 1, 2, 2, 3, 2],
    "Treble Boost": [0, 0, 0, 0, 0, 1, 3, 4, 5, 6],
    Loudness: [5, 3, 0, 0, -1, 0, -1, 0, 3, 4],
    "Late Night": [3, 2, 1, 0, -1, -1, 0, 1, 2, 1],
  },
  ENG = (() => {
    let e,
      t,
      n,
      a,
      r,
      o = null,
      l = [],
      c = null,
      i = !1,
      s = null,
      u = !1,
      d = null,
      p = null,
      h = null,
      m = 1,
      g = null,
      y = null,
      v = null,
      E = !1,
      T = null;
    const w = new Uint8Array(256),
      mk = () => {
        const e = new Audio();
        return ((e.preload = "auto"), { el: e, gain: null, norm: 1, fadeT: null });
      };
    let k = [mk(), mk()];
    const M = [mk(), mk()];
    let b = M[0];
    function all() {
      return k.concat(M);
    }
    function initGraph() {
      if (!o && "enhanced" === prefs.engine)
        try {
          const s = window.AudioContext || window.webkitAudioContext;
          if (!s) throw new Error("no AudioContext");
          ((o = new s({ latencyHint: "playback" })),
            (e = o.createGain()),
            (t = o.createBiquadFilter()),
            (t.type = "lowshelf"),
            (t.frequency.value = 95),
            (l = EQ_FREQS.map((e, t) => {
              const n = o.createBiquadFilter();
              return (
                (n.type = 0 === t ? "lowshelf" : 9 === t ? "highshelf" : "peaking"),
                (n.frequency.value = e),
                (n.Q.value = 1.05),
                n
              );
            })),
            (n = o.createDynamicsCompressor()),
            (n.threshold.value = -16),
            (n.knee.value = 14),
            (n.ratio.value = 3.2),
            (n.attack.value = 0.006),
            (n.release.value = 0.3),
            (a = o.createGain()),
            (r = o.createAnalyser()),
            (r.fftSize = 256),
            (r.smoothingTimeConstant = 0.72),
            e.connect(t),
            (y = o.createAnalyser()),
            (y.fftSize = 4096),
            e.connect(y),
            (v = new Float32Array(y.fftSize)));
          let u = t;
          for (const e of l) u = u.connect(e);
          (wireLeveler(),
            (c = o.createStereoPanner ? o.createStereoPanner() : null),
            (d = o.createGain()),
            (p = o.createGain()),
            a.connect(d),
            d.connect(p),
            c ? (p.connect(c), c.connect(r)) : p.connect(r),
            r.connect(o.destination),
            applySpatial());
          const lsh = () => {
            const e = o.createBiquadFilter();
            return ((e.type = "lowshelf"), (e.frequency.value = 180), (e.gain.value = 0), e);
          };
          for (const t of k) {
            const n = o.createMediaElementSource(t.el);
            ((t.gain = o.createGain()),
              (t.lsh = lsh()),
              n.connect(t.gain),
              t.gain.connect(t.lsh),
              t.lsh.connect(e));
          }
          if (window.DESKTOP || (window.Native && !1 !== prefs.streamFx)) {
            for (const t of M) {
              t.el.crossOrigin = "anonymous";
              const n = o.createMediaElementSource(t.el);
              ((t.gain = o.createGain()),
                (t.lsh = lsh()),
                n.connect(t.gain),
                t.gain.connect(t.lsh),
                t.lsh.connect(e));
            }
            E = !0;
          }
          ((i = !0),
            h && setPost(h),
            applyEq(),
            applyMaster(),
            window.DESKTOP && hostOut(),
            log("audio engine: enhanced (Web Audio)"));
        } catch (e) {
          (log("audio engine init failed:", e.message), (i = !1), (o = null));
        }
    }
    T = k[0];
    let A = { on: !1, node: null };
    async function hostOut() {
      const e = window.chrome && window.chrome.webview;
      if (e && !A.node && !1 !== prefs.hostAudio && o.audioWorklet)
        try {
          const t =
            'class T extends AudioWorkletProcessor{constructor(){super();this.b=new Int16Array(4096);this.n=0}\n        process(ins){const c=ins[0]||[],L=c[0],R=c[1]||L;\n          for(let k=0;k<128;k++){let l=L?L[k]:0,r=R?R[k]:0;l=l>1?1:l<-1?-1:l;r=r>1?1:r<-1?-1:r;this.b[this.n++]=l*32767;this.b[this.n++]=r*32767;\n            if(this.n>=4096){this.port.postMessage(this.b.buffer,[this.b.buffer]);this.b=new Int16Array(4096);this.n=0}}\n          return true}}\n        registerProcessor("tbx-out",T)';
          await o.audioWorklet.addModule(
            URL.createObjectURL(new Blob([t], { type: "application/javascript" })),
          );
          const n = new AudioWorkletNode(o, "tbx-out", {
            numberOfInputs: 1,
            numberOfOutputs: 1,
            outputChannelCount: [2],
            channelCount: 2,
            channelCountMode: "explicit",
          });
          A.node = n;
          const a = Math.round(o.sampleRate);
          let l = 0;
          ((n.port.onmessage = (t) => {
            const n = new Int16Array(t.data);
            let r = !1;
            for (let e = 0; e < n.length; e += 7)
              if (n[e] > 2 || n[e] < -2) {
                r = !0;
                break;
              }
            if (((l = r ? 0 : l + 1), l > 24)) return;
            const o = new Uint8Array(t.data);
            let c = "";
            for (let e = 0; e < o.length; e += 8192)
              c += String.fromCharCode.apply(null, o.subarray(e, e + 8192));
            e.postMessage("A" + a + "," + btoa(c));
          }),
            e.addEventListener("message", (e) => {
              if ("audio:ok" !== e.data || A.on)
                "audio:fail" === e.data &&
                  (A.on && r.connect(o.destination),
                  (A.on = !1),
                  log("audio: native output failed, using normal output"));
              else {
                A.on = !0;
                try {
                  r.disconnect(o.destination);
                } catch (e) {}
                log("audio: playing through tunebox.exe (Discord/OBS can capture it)");
              }
            }),
            r.connect(n),
            n.connect(o.destination));
        } catch (e) {
          log("audio: native output unavailable:", e.message);
        }
    }
    function setPost(e) {
      if (((h = e), !o || !d)) return !1;
      try {
        d.disconnect();
      } catch (e) {}
      let t = null;
      try {
        t = e && e(o);
      } catch (e) {
        log("effects chain:", e.message);
      }
      if (t && t.input && t.output) {
        d.connect(t.input);
        try {
          t.output.disconnect();
        } catch (e) {}
        t.output.connect(p);
      } else d.connect(p);
      return !0;
    }
    function wireLeveler() {
      const e = l[l.length - 1];
      try {
        e.disconnect();
      } catch (e) {}
      try {
        n.disconnect();
      } catch (e) {}
      prefs.level ? (e.connect(n), n.connect(a)) : e.connect(a);
    }
    function applyEq() {
      if (!i) return;
      const e = prefs.eqOn ? prefs.eq : EQ_PRESETS.Flat;
      (l.forEach((t, n) =>
        t.gain.setTargetAtTime((+e[n] || 0) + ((g && +g[n]) || 0), o.currentTime, g ? 0.6 : 0.05),
      ),
        t.gain.setTargetAtTime((prefs.eqOn && +prefs.bass) || 0, o.currentTime, 0.05));
    }
    function applySpatial() {
      if (!i && !a) return !1;
      try {
        return (
          (a.channelCount = prefs.mono ? 1 : 2),
          (a.channelCountMode = prefs.mono ? "explicit" : "max"),
          c && c.pan.setTargetAtTime(Math.max(-1, Math.min(1, +prefs.balance || 0)), o.currentTime, 0.05),
          !0
        );
      } catch (e) {
        return !1;
      }
    }
    const G = 0.004,
      elVol = (e) => Math.max(0, Math.min(1, m * Math.min(1, e.norm) * (null == e.fadeMul ? 1 : e.fadeMul)));
    function applyMaster() {
      if (i) {
        if ((a.gain.setTargetAtTime(m, o.currentTime, 0.03), !E))
          for (const e of M) e.fadeT || (e !== b && e.el.paused) || (e.el.volume = elVol(e));
      } else for (const e of all()) e.el.volume = elVol(e);
    }
    function applyRate(e) {
      const t = Math.max(0.5, Math.min(2, +prefs.speed || 1));
      ((e.defaultPlaybackRate = t), (e.playbackRate = t));
      const n = !!prefs.keepPitch;
      try {
        ((e.preservesPitch = n), (e.mozPreservesPitch = n), (e.webkitPreservesPitch = n));
      } catch (e) {}
    }
    function normFor(e) {
      const t = e && "function" == typeof window.songGain53 ? window.songGain53(e) : 1,
        n = i ? 2.2 : 1;
      if (!prefs.level || !e) return Math.max(0.2, Math.min(n, t));
      const a = null == e.loudAlbum || isNaN(+e.loudAlbum) ? e.loud : +e.loudAlbum;
      return null == a || isNaN(+a)
        ? Math.max(0.2, Math.min(n, t))
        : Math.max(0.2, Math.min(n, Math.pow(10, -+a / 20) * t));
    }
    function setGain(e, t, n, a) {
      if ((clearInterval(e.fadeT), (e.fadeT = null), i && e.gain)) {
        const r = e.gain.gain,
          l = o.currentTime;
        return (
          r.cancelScheduledValues(l),
          r.setValueAtTime(r.value, l),
          n > 0 ? r.linearRampToValueAtTime(t, l + n) : r.setValueAtTime(t, l),
          void (a && setTimeout(a, 1e3 * (n || 0) + 60))
        );
      }
      const r = Math.max(0, Math.min(1, t));
      if (!(n > 0))
        return (
          (e.fadeMul = r / Math.max(0.001, Math.min(1, e.norm))),
          (e.el.volume = Math.max(G, Math.min(1, r * m))),
          void (a && a())
        );
      const l = e.el.volume,
        c = Date.now();
      e.fadeT = setInterval(() => {
        const t = Math.min(1, (Date.now() - c) / (1e3 * n));
        ((e.el.volume = Math.max(r > 0 ? G : 0, Math.min(1, l + (r * m - l) * t))),
          t >= 1 &&
            (clearInterval(e.fadeT),
            (e.fadeT = null),
            (e.fadeMul = r / Math.max(0.001, Math.min(1, e.norm))),
            a && a()));
      }, 50);
    }
    function eqFade(e, t, n, a, r, l) {
      (clearInterval(e.fadeT), (e.fadeT = null));
      const c = e.gain.gain,
        i = o.currentTime,
        s = new Float32Array(48);
      for (let e = 0; e < 48; e++) {
        const a = e / 47,
          o = r ? Math.sin((a * Math.PI) / 2) : Math.cos((a * Math.PI) / 2);
        s[e] = r ? n * o : t * o;
      }
      (c.cancelScheduledValues(i), c.setValueAtTime(s[0], i));
      try {
        c.setValueCurveAtTime(s, i + 0.005, Math.max(0.05, a));
      } catch (e) {
        c.linearRampToValueAtTime(r ? n : 0, i + a);
      }
      l && setTimeout(l, 1e3 * a + 80);
    }
    function stopDeck(e) {
      try {
        e.el.pause();
      } catch (e) {}
      clearInterval(e.fadeT);
    }
    const preOk = (d) =>
      !d.el.error && ("function" != typeof window.preloadFresh80 || window.preloadFresh80(d.el.src, d.preAt));
    function resume() {
      o && "suspended" === o.state && o.resume().catch(() => {});
    }
    let S = null,
      D = null;
    function hook(e) {
      [
        "timeupdate",
        "play",
        "pause",
        "loadedmetadata",
        "seeked",
        "ended",
        "error",
        "playing",
        "waiting",
        "stalled",
        "seeking",
      ].forEach((t) =>
        e.addEventListener(t, (n) => {
          D && T && e === T.el && D(t, n);
        }),
      );
    }
    return (
      all().forEach((e) => hook(e.el)),
      {
        get el() {
          return T.el;
        },
        get enhanced() {
          return i;
        },
        get vol() {
          return m;
        },
        setVol(e) {
          ((m = Math.max(0, Math.min(1, e))), applyMaster());
        },
        onEvent(e) {
          D = e;
        },
        setSrc: function setSrc(e, t, n) {
          ((n = n || {}), initGraph(), (S = t || null));
          const a = /^(file|content):/.test(e);
          if (n.fade > 0 && (!t || !t.live) && T && !T.el.paused && T.el.getAttribute("src")) {
            const r = T,
              l = a ? k : M,
              c = l[0] !== r ? l[0] : l[1];
            (all().forEach((e) => {
              e !== r && e !== c && stopDeck(e);
            }),
              stopDeck(c));
            const s = normFor(t);
            if (
              (c.el.src !== e && (c.el.src = e),
              (c.preloaded = !1),
              (c.norm = s),
              applyRate(c.el),
              n.start > 0)
            )
              try {
                c.el.currentTime = n.start;
              } catch (e) {}
            (n.rate > 0.5 && n.rate < 2 && (c.el.playbackRate = n.rate),
              i && c.gain ? ((c.el.volume = 1), setGain(c, 0, 0)) : ((c.fadeMul = 0), (c.el.volume = G)),
              (T = c),
              a || (b = c));
            const u = i && r.gain && c.gain;
            if (
              ("eq" === n.curve && u
                ? (eqFade(r, r.gain.gain.value || r.norm, 0, n.fade, !1, () => {
                    T !== r && stopDeck(r);
                  }),
                  eqFade(c, 0, s, n.fade, !0))
                : (setGain(r, 0, n.fade, () => {
                    T !== r && stopDeck(r);
                  }),
                  setGain(c, s, n.fade)),
              n.bassSwap && u && r.lsh && c.lsh && n.fade >= 3)
            ) {
              const e = o.currentTime,
                t = e + 0.5 * n.fade;
              ([r.lsh.gain, c.lsh.gain].forEach((t) => t.cancelScheduledValues(e)),
                c.lsh.gain.setValueAtTime(-15, e),
                c.lsh.gain.setValueAtTime(-15, t),
                c.lsh.gain.linearRampToValueAtTime(0, t + 0.35),
                r.lsh.gain.setValueAtTime(0, t),
                r.lsh.gain.linearRampToValueAtTime(-15, t + 0.35),
                setTimeout(
                  () => {
                    try {
                      (r.lsh.gain.cancelScheduledValues(o.currentTime),
                        r.lsh.gain.setValueAtTime(0, o.currentTime));
                    } catch (e) {}
                  },
                  1e3 * n.fade + 400,
                ));
            }
            return;
          }
          if (!a) {
            k.forEach(stopDeck);
            const a = t && t.live ? 1 : normFor(t),
              r = b,
              o = b === M[0] ? M[1] : M[0],
              vIn = (e) => {
                E ? ((e.el.volume = 1), setGain(e, e.norm, 0)) : ((e.fadeMul = 1), (e.el.volume = elVol(e)));
              };
            return !(n.fade > 0) || (t && t.live) || T !== r || r.el.paused || !r.el.getAttribute("src")
              ? (k.forEach(stopDeck),
                o.preloaded && o.el.src === e && preOk(o)
                  ? (stopDeck(r), (b = o))
                  : (stopDeck(o), (o.preloaded = !1), (r.el.src = e)),
                (b.preloaded = !1),
                (T = b),
                (b.norm = a),
                applyRate(b.el),
                vIn(b),
                void (t && t.live && ((b.el.defaultPlaybackRate = 1), (b.el.playbackRate = 1))))
              : (k.forEach(stopDeck),
                o.el.src !== e && (o.el.src = e),
                (o.preloaded = !1),
                (o.norm = a),
                applyRate(o.el),
                E ? ((o.el.volume = 1), setGain(o, 0, 0)) : ((o.fadeMul = 0), (o.el.volume = G)),
                (T = b = o),
                setGain(r, 0, n.fade, () => {
                  b !== r && stopDeck(r);
                }),
                void setGain(o, a, n.fade));
          }
          M.forEach(stopDeck);
          const r = k.includes(T) ? T : k[0],
            l = r === k[0] ? k[1] : k[0],
            c = normFor(t);
          if (n.fade > 0 && T === r && !r.el.paused && r.el.getAttribute("src"))
            return (
              (l.norm = c),
              l.el.src !== e && (l.el.src = e),
              applyRate(l.el),
              setGain(l, 0, 0),
              (T = l),
              setGain(r, 0, n.fade, () => {
                T !== r && stopDeck(r);
              }),
              void setGain(l, c, n.fade)
            );
          (l.el.src === e && l.preloaded && preOk(l)
            ? (stopDeck(r), (T = l), (l.preloaded = !1))
            : (stopDeck(l), (T = r), (r.el.src = e)),
            (T.norm = c),
            applyRate(T.el),
            setGain(T, c, 0));
        },
        preload: function preload(e) {
          if (!/^(file|content):/.test(e) || !k.includes(T)) return;
          const t = T === k[0] ? k[1] : k[0];
          t.el.src !== e && ((t.el.src = e), t.el.load(), (t.preloaded = !0), (t.preAt = Date.now()));
        },
        preloadStream: function preloadStream(e) {
          if (!e || /^(file|content):/.test(e)) return;
          const t = b === M[0] ? M[1] : M[0];
          if (t !== T && t.el.src !== e)
            try {
              ((t.el.preload = "auto"), (t.el.src = e), t.el.load(), (t.preloaded = !0), (t.preAt = Date.now()));
            } catch (e) {}
        },
        play: function play() {
          return (resume(), T.el.play());
        },
        pause: function pause() {
          (all().forEach((e) => {
            e === T || e.el.paused || stopDeck(e);
          }),
            T.el.pause());
        },
        setPost,
        unrouteStreams: function unrouteStreams() {
          if (!E || window.DESKTOP) return !1;
          const e = b,
            t = e.el.currentTime,
            n = e.el.src,
            a = !e.el.paused;
          return (
            M.forEach(stopDeck),
            (M[0] = mk()),
            (M[1] = mk()),
            M.forEach((e) => hook(e.el)),
            (E = !1),
            (prefs.streamFx = !1),
            savePrefs(),
            (b = M[0]),
            k.includes(T) || (T = b),
            n &&
              ((b.el.src = n),
              applyRate(b.el),
              (b.el.volume = elVol(b)),
              b.el.addEventListener("loadedmetadata", function f() {
                b.el.removeEventListener("loadedmetadata", f);
                try {
                  b.el.currentTime = t;
                } catch (e) {}
                a && b.el.play().catch(() => {});
              })),
            log("streams can't go through the effects chain on this phone — playing them directly"),
            !0
          );
        },
        get streamRouted() {
          return E;
        },
        get isStream() {
          return M.includes(T);
        },
        clear: function clear() {
          all().forEach((e) => {
            (stopDeck(e), e.el.removeAttribute("src"), e.el.load());
          });
        },
        freq: function freq(e) {
          return !(!i || !r || (r.getByteFrequencyData(e), 0));
        },
        isSilent: function isSilent() {
          if (!i || !r) return !1;
          r.getByteTimeDomainData(w.subarray(0, r.fftSize));
          for (let e = 0; e < r.fftSize; e++) if (128 !== w[e]) return !1;
          return !0;
        },
        fallbackToBasic: function fallbackToBasic() {
          if (!i) return;
          const e = T.el.currentTime,
            t = T.el.src,
            n = !T.el.paused;
          (log("enhanced audio produced silence → switching to basic engine"), all().forEach(stopDeck));
          try {
            o.close();
          } catch (e) {}
          ((o = null),
            (i = !1),
            (prefs.engine = "basic"),
            savePrefs(),
            (k = [mk(), mk()]),
            k.forEach((e) => hook(e.el)),
            (T = k[0]),
            (T.el.src = t),
            applyRate(T.el),
            (T.el.volume = m),
            T.el.addEventListener("loadedmetadata", function f() {
              T.el.removeEventListener("loadedmetadata", f);
              try {
                T.el.currentTime = e;
              } catch (e) {}
              n && T.el.play();
            }),
            toast("Enhanced audio isn't supported here — switched to compatibility mode", 4e3));
        },
        applyEq,
        setKaraoke: function setKaraoke(n) {
          if (((u = !!n), !i)) return !1;
          if (!s) {
            const e = o.createChannelSplitter(2),
              t = o.createChannelMerger(2),
              n = o.createGain();
            n.gain.value = -1;
            const a = o.createGain();
            (e.connect(a, 0), e.connect(n, 1), n.connect(a));
            const r = o.createBiquadFilter();
            ((r.type = "highpass"),
              (r.frequency.value = 160),
              a.connect(r),
              r.connect(t, 0, 0),
              r.connect(t, 0, 1));
            const l = o.createBiquadFilter();
            ((l.type = "lowpass"), (l.frequency.value = 150));
            const c = o.createBiquadFilter();
            ((c.type = "lowpass"), (c.frequency.value = 150));
            const i = o.createGain();
            (t.connect(i), l.connect(c), c.connect(i), (s = { split: e, low: l, out: i }));
          }
          try {
            e.disconnect();
          } catch (e) {}
          if (u) (e.connect(s.split), e.connect(s.low), s.out.connect(t));
          else {
            try {
              s.out.disconnect();
            } catch (e) {}
            e.connect(t);
          }
          return !0;
        },
        get karaoke() {
          return u;
        },
        get holding() {
          return S;
        },
        get anyPlaying() {
          return all().some((e) => !e.el.paused);
        },
        get bus() {
          return e;
        },
        get hostNode() {
          return A.node;
        },
        get ctx() {
          return o;
        },
        get analyser() {
          return r;
        },
        timeData: (e) => !(!i || !r || (r.getByteTimeDomainData(e), 0)),
        applyLeveler() {
          i && wireLeveler();
        },
        routeEl: function routeEl(e) {
          if (i && o && !e._routed)
            try {
              ((e.crossOrigin = "anonymous"),
                o.createMediaElementSource(e).connect(c || r),
                (e._routed = !0));
            } catch (e) {
              log("route preview:", e.message);
            }
        },
        get hostAudio() {
          return A.on;
        },
        applySpatial: () => !!i && applySpatial(),
        applyRateAll() {
          all().forEach((e) => applyRate(e.el));
        },
        renorm(e) {
          k.includes(T)
            ? ((T.norm = normFor(e)), setGain(T, T.norm, 0.3))
            : !M.includes(T) ||
              (e && e.live) ||
              ((b.norm = normFor(e)), E ? setGain(b, b.norm, 0.3) : (b.el.volume = elVol(b)));
        },
        init: initGraph,
        resume,
        setEqBias(e) {
          ((g = e && e.some((e) => e) ? e.slice(0, 10) : null), applyEq());
        },
        get eqBias() {
          return g;
        },
        levelMs() {
          if (!i || !y) return null;
          y.getFloatTimeDomainData(v);
          let e = 0;
          for (let t = 0; t < v.length; t++) e += v[t] * v[t];
          return e / v.length;
        },
      }
    );
  })(),
  audio = {
    _ls: {},
    addEventListener(e, t, n) {
      const a =
        n && n.once
          ? function once(n) {
              return (audio.removeEventListener(e, once), t.call(this, n));
            }
          : t;
      (this._ls[e] = this._ls[e] || []).push(a);
    },
    removeEventListener(e, t) {
      const n = this._ls[e];
      if (!n) return;
      const a = n.indexOf(t);
      a >= 0 && n.splice(a, 1);
    },
    get paused() {
      return ENG.el.paused;
    },
    get currentTime() {
      return ENG.el.currentTime || 0;
    },
    set currentTime(e) {
      try {
        ENG.el.currentTime = e;
      } catch (e) {}
    },
    get duration() {
      return ENG.el.duration;
    },
    get readyState() {
      return (ENG.el && ENG.el.readyState) || 0;
    },
    get error() {
      return ENG.el.error;
    },
    get volume() {
      return ENG.vol;
    },
    set volume(e) {
      ENG.setVol(e);
    },
    play: () => ENG.play(),
    pause() {
      ENG.pause();
    },
    getAttribute: (e) => ENG.el.getAttribute(e),
    removeAttribute() {
      ENG.clear();
    },
    load() {},
  };
ENG.onEvent((e, t) =>
  (audio._ls[e] || []).slice().forEach((n) => {
    try {
      n(t);
    } catch (t) {
      log("listener", e, t.message);
    }
  }),
);
