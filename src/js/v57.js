(null == prefs.videos57 && (prefs.videos57 = !0),
  null == prefs.camera57 && (prefs.camera57 = !1),
  null == prefs.autoVid57 && (prefs.autoVid57 = !0));
const DIRECT57 = /\.(mp3|m4a|m4b|aac|flac|ogg|oga|opus|wav|wave|webm|weba|mp4|m4v|mov|mkv|mka|3gp|3gpp)$/i,
  VDIRECT57 = /\.(mp4|m4v|mov|webm|mkv|3gp|3gpp|ogv)$/i,
  CAMERA57 =
    /\/(DCIM|Camera|Screenshots?|Screen ?[Rr]ecord(ings?|s)?|ScreenRecorder|Movies\/Instagram|Pictures)\//i,
  ext57 = (e) => ((String(e || "").match(/\.([A-Za-z0-9]{1,5})$/) || [])[1] || "").toLowerCase(),
  CONV57 = { jobs: new Map(), dir: () => musicDir + "/.tunebox-data/converted", seq: 0 },
  PROBE57 = { done: new Set(load("probed57", [])), q: [], busy: !1, dirty: 0 };
function dropVideos57(e) {
  const t = new Set(
    library.filter((t) => t.video57 && t.auto46 && (!e || CAMERA57.test(t.file || ""))).map((e) => e.id),
  );
  if (!t.size) return 0;
  for (let e = library.length - 1; e >= 0; e--) t.has(library[e].id) && library.splice(e, 1);
  (playlists.forEach((e) => (e.ids = e.ids.filter((e) => !t.has(e)))), saveLib(), savePl());
  try {
    renderLibrary();
  } catch (e) {}
  return t.size;
}
window.skipFile57 = (e, t) => !("v" !== e.kind || (prefs.videos57 && (prefs.camera57 || !CAMERA57.test(t))));
const needsConv57 = (e) => !(!e || !e.file || e.live || e.scanner || (DIRECT57.test(e.file) && !e.cfail57)),
  convReady57 = (e) => !(!e.conv57 || !fileExists(e.conv57));
function convert57(e) {
  if (!hasNative || !Native.convertMedia) return Promise.resolve(!1);
  if (CONV57.jobs.has(e.id)) return CONV57.jobs.get(e.id).p;
  const t = "cv" + ++CONV57.seq + "_" + Date.now(),
    i =
      CONV57.dir() +
      "/" +
      String(e.id)
        .replace(/[^\w.-]/g, "_")
        .slice(0, 80) +
      ".m4a",
    r = { jid: t, pct: 0, t: e };
  return (
    (r.p = (async () => {
      try {
        Native.mkdirs(CONV57.dir());
      } catch (e) {}
      (log("converting", ext57(e.file).toUpperCase(), e.title), Native.convertMedia(t, e.file, i));
      let o = null;
      for (let i = 0; (o = Native.poll(t)), null == o; i++) {
        const a = +Native.progress(t);
        if (
          (a >= 0 &&
            a !== r.pct &&
            ((r.pct = a), P.cur === e && setStatus("PREPARING THIS FILE · " + a + "%")),
          await waitNative(t, NPUSH ? (P.cur === e ? 500 : 2e3) : i < 20 ? 150 : 400),
          i > 9e3)
        ) {
          try {
            Native.cancel(t);
          } catch (e) {}
          o = "err\ntook too long";
          break;
        }
      }
      const a = o.indexOf("\n"),
        n = o.slice(0, a),
        s = o.slice(a + 1),
        c = inLib(e.id) || e;
      return "ok" === n && fileExists(s)
        ? ((c.conv57 = s),
          (e.conv57 = s),
          (c.convErr57 = ""),
          saveLib(),
          log("converted", e.title, "→", s.split("/").pop(), fmtBytes(Native.fileSize(s) || 0)),
          !0)
        : ((c.convErr57 = s || "unknown"),
          (e.convErr57 = c.convErr57),
          saveLib(),
          log("convert failed", e.title, s),
          !1);
    })().finally(() => CONV57.jobs.delete(e.id))),
    CONV57.jobs.set(e.id, r),
    r.p
  );
}
((window.needsConv57 = needsConv57), (window.convert57 = convert57));
const _setSrc57 = ENG.setSrc;
ENG.setSrc = function (e, t) {
  return (
    t && t.file && e === "file://" + t.file && convReady57(t) && needsConv57(t) && (e = "file://" + t.conv57),
    _setSrc57.apply(this, [e].concat([].slice.call(arguments, 1)))
  );
};
const _preload57 = ENG.preload;
ENG.preload = function (e) {
  const t = library.find((t) => t.file && "file://" + t.file === e);
  if (t && needsConv57(t)) {
    if (!convReady57(t)) return void convert57(t);
    e = "file://" + t.conv57;
  }
  return _preload57.apply(this, [e]);
};
const _loadCur57 = loadCur;
((loadCur = async function (e, t) {
  const i = P.queue[P.idx],
    r = i && (i.file ? i : inLib(i.id));
  if (r && r.file && needsConv57(r) && !convReady57(r)) {
    if (r.convErr57 && !r.cfail57 && r.convTried57 && Date.now() - r.convTried57 < 36e5)
      return (
        toast("Can't play “" + (r.title || "this file") + "” — " + r.convErr57, 3500),
        (P.cur = r),
        void setTimeout(() => {
          P.cur === r && next(!1);
        }, 1200)
      );
    (i !== r && (P.queue[P.idx] = r), (P.cur = r), (P.closed = !1));
    try {
      audio.pause();
    } catch (e) {}
    try {
      (updatePlayerUI(), markPlaying(), pushMedia());
    } catch (e) {}
    (setStatus("PREPARING THIS FILE…"),
      CONV57.jobs.has(r.id) ||
        toast("Preparing " + ext57(r.file).toUpperCase() + " file to play — only the first time", 2500),
      (r.convTried57 = Date.now()));
    const o = await convert57(r);
    if (P.cur !== r) return;
    return o
      ? _loadCur57.call(this, e, t)
      : (toast(
          "Can't play “" + (r.title || "this file") + "” — " + (r.convErr57 || "this format isn't supported"),
          3500,
        ),
        void setTimeout(() => {
          P.cur === r && next(!1);
        }, 900));
  }
  return _loadCur57.apply(this, arguments);
}),
  (window.loadCur = loadCur),
  (window.convFallback57 = (e) => {
    if (!(e && e.file && hasNative && Native.convertMedia)) return !1;
    if (e.conv57 && audio.currentSrc && audio.currentSrc.indexOf(e.conv57.split("/").pop()) >= 0) {
      try {
        Native.deleteFile(e.conv57);
      } catch (e) {}
      return ((e.conv57 = ""), !1);
    }
    if (e.cfail57) return !1;
    (((inLib(e.id) || e).cfail57 = !0), (e.cfail57 = !0), saveLib());
    const t = audio.currentTime || 0;
    return (
      log("direct play failed → converting", e.title),
      loadCur(!0).then(() => {
        P.cur === e &&
          t > 1 &&
          setTimeout(() => {
            try {
              audio.currentTime = t;
            } catch (e) {}
          }, 400);
      }),
      !0
    );
  }));
const _deleteSong57 = deleteSong;
function convSize57() {
  return library.reduce(
    (e, t) => e + ((t.conv57 && fileExists(t.conv57) && +Native.fileSize(t.conv57)) || 0),
    0,
  );
}
function clearConv57() {
  let e = 0;
  return (
    library.forEach((t) => {
      if (t.conv57 && P.cur !== t) {
        try {
          Native.deleteFile(t.conv57);
        } catch (e) {}
        ((t.conv57 = ""), e++);
      }
      ((t.convErr57 = ""), (t.cfail57 = !1));
    }),
    saveLib(),
    e
  );
}
function probeQueue57() {
  if (!hasNative || !Native.probeMedia) return;
  const e = library.filter(
    (e) => e.file && e.external && !PROBE57.done.has(e.file) && !PROBE57.q.includes(e),
  );
  (e.sort((e, t) => (t === P.cur) - (e === P.cur) || (t.video57 ? 1 : 0) - (e.video57 ? 1 : 0)),
    PROBE57.q.push(...e),
    pumpProbe57());
}
async function pumpProbe57() {
  if (!PROBE57.busy) {
    PROBE57.busy = !0;
    try {
      for (; PROBE57.q.length;) {
        const e = PROBE57.q.shift();
        e &&
          e.file &&
          !PROBE57.done.has(e.file) &&
          inLib(e.id) &&
          (await probe57(e), await sleep(document.hidden ? 1200 : 250));
      }
    } finally {
      if (((PROBE57.busy = !1), PROBE57.dirty)) {
        ((PROBE57.dirty = 0), saveLib(), save("probed57", [...PROBE57.done]));
        try {
          renderLibrary();
        } catch (e) {}
      }
    }
  }
}
async function probe57(e) {
  const t = "pr" + ++CONV57.seq + "_" + Date.now(),
    i =
      musicDir +
      "/.tunebox-data/art/" +
      String(e.id)
        .replace(/[^\w.-]/g, "_")
        .slice(0, 80) +
      ".jpg";
  try {
    Native.mkdirs(musicDir + "/.tunebox-data/art");
  } catch (e) {}
  Native.probeMedia(t, e.file, e.thumb ? "" : i);
  let r = null;
  for (let e = 0; e < 200 && null == r; e++)
    (await waitNative(t, NPUSH ? 1e3 : e < 10 ? 60 : 200), (r = Native.poll(t)));
  if ((PROBE57.done.add(e.file), !r || "ok\n" !== r.slice(0, 3))) return !1;
  let o = {};
  try {
    o = JSON.parse(r.slice(3)) || {};
  } catch (e) {
    return !1;
  }
  if ((applyProbe57(e, o, i), PROBE57.dirty++, PROBE57.dirty >= 25)) {
    ((PROBE57.dirty = 0), saveLib(), save("probed57", [...PROBE57.done]));
    try {
      renderLibrary();
    } catch (e) {}
  }
  return !0;
}
function applyProbe57(e, t, i) {
  const clean = (e) =>
      String(e || "")
        .replace(/\u0000/g, "")
        .trim(),
    r = tidy46(String(e.file).split(/[\\/]/).pop()),
    o = clean(t.title),
    a = clean(t.artist) || clean(t.albumartist),
    n = clean(t.album);
  (!o ||
    /^(track ?\d+|untitled|audio ?track)$/i.test(o) ||
    (e.title && e.title !== r && e.title !== r.replace(/^.+? - /, "")) ||
    (e.title = o),
    !a || (e.artist && "Local file" !== e.artist && "<unknown>" !== e.artist) || (e.artist = a),
    n && !e.album && (e.album = n),
    !e.genre && clean(t.genre) && (e.genre = clean(t.genre)));
  const s = +t.duration || 0;
  if (
    (s > 0 && !e.durSec && ((e.durSec = Math.round(s / 1e3)), (e.duration = fmt(e.durSec))),
    +t.w && +t.h && ((e.vw57 = +t.w), (e.vh57 = +t.h)),
    "yes" === t.hasVideo && !e.video57 && /^audio\//.test(t.mime || ""),
    e.thumb ||
      ("cover" !== t.art && "frame" !== t.art) ||
      !fileExists(i) ||
      (e.thumb = "file://" + i + "?v=" + Date.now()),
    P.queue.forEach((t) => {
      t !== e &&
        t.id === e.id &&
        Object.assign(t, {
          title: e.title,
          artist: e.artist,
          album: e.album,
          thumb: e.thumb,
          durSec: e.durSec,
        });
    }),
    P.cur && P.cur.id === e.id)
  )
    try {
      (updatePlayerUI(), pushMedia());
    } catch (e) {}
}
((deleteSong = function (e) {
  const t = inLib(e),
    i = t && t.conv57,
    r = _deleteSong57.apply(this, arguments);
  if (i && !inLib(e))
    try {
      Native.deleteFile(i);
    } catch (e) {}
  return r;
}),
  (window.deleteSong = deleteSong),
  (window.probeQueue57 = probeQueue57));
const _scan57 = scanFiles46;
((scanFiles46 = async function () {
  const e = await _scan57.apply(this, arguments);
  return (setTimeout(probeQueue57, 1500), e);
}),
  (window.scanFiles46 = scanFiles46),
  setTimeout(probeQueue57, 12e3));
const VID57 = { auto: !1 },
  _vload57 = video.load;
video.load = async function (e, t) {
  if ((e = e || P.cur) && e.video57 && e.file) {
    ((this.t = e),
      (this.f = null),
      (this.s = null),
      (this.prog = { t: -1, at: Date.now() }),
      (this.lastSeek = 0),
      (this.loading = !1),
      vEl.pause(),
      ($("#vidSave").style.display = "none"));
    const t = e.thumb && /^file:/.test(e.thumb) ? e.thumb : "";
    return (
      t ? vEl.setAttribute("poster", t) : vEl.removeAttribute("poster"),
      void (VDIRECT57.test(e.file) && !e.vfail57
        ? ((vEl.src = "file://" + e.file),
          this.info("VIDEO · ON THIS DEVICE" + (e.vh57 ? " · " + e.vh57 + "p" : "")),
          this.kick())
        : (vEl.removeAttribute("src"),
          vEl.load(),
          this.info(
            (ext57(e.file).toUpperCase() || "THIS") + " VIDEO CAN'T BE SHOWN HERE · PLAYING ITS SOUND",
          )))
    );
  }
  return (($("#vidSave").style.display = ""), vEl.removeAttribute("poster"), _vload57.apply(this, arguments));
};
const _vretry57 = video.retry;
video.retry = function (e) {
  if (!this.t || !this.t.video57) return _vretry57.apply(this, arguments);
  this.t.vfail57 || ((this.t.vfail57 = !0), log("video picture failed", this.t.title, e), this.load(this.t));
};
const _onTrack57 = video.onTrack;
((video.onTrack = function (e) {
  if (prefs.autoVid57 && e) {
    if (e.video57 && !this.on) {
      VID57.auto = !0;
      try {
        showVideo(!0);
      } catch (e) {}
      return;
    }
    if (!e.video57 && this.on && VID57.auto) {
      VID57.auto = !1;
      try {
        showVideo(!1);
      } catch (e) {}
    }
  }
  return _onTrack57.apply(this, arguments);
}),
  document.addEventListener(
    "click",
    (e) => {
      e.target.closest("#vidBtn") && (VID57.auto = !1);
    },
    !0,
  ),
  !window.DESKTOP &&
    hasNative &&
    prefs.videos57 &&
    !load("vidAsk57", !1) &&
    setTimeout(() => {
      if (prefs.myFilesAll) {
        save("vidAsk57", !0);
        try {
          +Native.sdk() >= 33 &&
            Native.audioPerm() &&
            (Native.requestAudioPerm(), setTimeout(() => scanFiles46(!1), 8e3));
        } catch (e) {}
      }
    }, 9e3));
const _ITEMS57 = ITEMS;
ITEMS = function () {
  const e = _ITEMS57(),
    t =
      Math.max(
        0,
        e.findIndex((e) => "myFilesAll" === e.id),
      ) + 1;
  return (
    e.splice(
      t,
      0,
      {
        cat: "lib",
        id: "videos57",
        type: "toggle",
        title: "Include videos",
        desc: "MP4, MKV, MOV, AVI, WMV, WebM, 3GP and more show up in My files · tap Video in the player to watch",
        apply: () => {
          if (prefs.videos57) {
            if (!window.DESKTOP)
              try {
                Native.requestAudioPerm();
              } catch (e) {}
            setTimeout(() => scanFiles46(!0), 1500);
          } else {
            const e = dropVideos57(!1);
            e && toast(e + " videos removed from My files · the files are untouched");
          }
        },
        kw: "video mp4 mkv avi movie clip",
      },
      {
        cat: "lib",
        id: "camera57",
        type: "toggle",
        title: "Include camera & screen recordings",
        desc: "Videos from your camera, screenshots and screen recorder folders",
        apply: () => {
          if (prefs.camera57) scanFiles46(!0);
          else {
            const e = dropVideos57(!0);
            e && toast(e + " camera videos removed from My files");
          }
        },
        kw: "camera dcim screen recording video",
      },
      {
        cat: "lib",
        id: "autoVid57",
        type: "toggle",
        title: "Show the picture for videos",
        desc: "Turns Video on by itself when a video file plays",
        kw: "video picture auto",
      },
      {
        cat: "lib",
        id: "conv57",
        type: "button",
        title: "Converted files",
        btn: "Clear",
        ghost: !0,
        desc: () => {
          const e = library.filter((e) => e.conv57).length;
          return e
            ? e +
                " file" +
                (1 === e ? "" : "s") +
                " in formats the player can't open (WMA, AIFF, AMR, AC3…) were converted once · " +
                fmtBytes(convSize57())
            : "WMA, AIFF, AMR, AC3, ALAC, MIDI and other formats are converted once, the first time they play";
        },
        run: () => {
          const e = clearConv57();
          toast(
            e
              ? "Cleared " + e + " converted files · they'll be converted again if you play them"
              : "Nothing to clear",
          );
        },
        kw: "convert format wma aiff amr ac3 alac midi cache",
      },
    ),
    e
  );
};
