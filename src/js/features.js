let liked = new Set([].concat(load("liked", []) || []).filter((t) => "string" == typeof t));
const saveLiked = () => save("liked", [...liked]);
function toggleLike(t) {
  t &&
    (liked.has(t)
      ? (liked.delete(t), toast("Removed from Liked"))
      : (liked.add(t), toast("♥ Added to Liked")),
    saveLiked(),
    onPlayerUI(P.cur),
    "playlists" === libMode && renderPlaylists());
}
const safeName = (t) =>
  String(t || "")
    .replace(/[\\/:*?"<>|\u0000-\u001f\u007f]+/g, " ")
    .replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\.+/, "")
    .replace(/^(con|prn|aux|nul|com\d|lpt\d)(?=\.|$)/i, "_$1")
    .split(/(?:)/u)
    .slice(0, 90)
    .join("")
    .replace(/[\s.]+$/, "") || "Track";
function publicMusicDir() {
  const t = hasNative ? Native.publicDir("Music") : "";
  return t ? t + "/Tunebox" : "";
}
function audioBase(t) {
  if ("public" === prefs.saveTo && hasNative && Native.storageOk()) {
    const e = publicMusicDir();
    if (e && Native.mkdirs(e))
      return (
        e +
        "/" +
        safeName((t.artist ? t.artist.split(",")[0] + " - " : "") + (t.title || t.id)) +
        " [" +
        t.id +
        "]"
      );
  }
  return musicDir + "/" + t.id;
}
async function ensureStorage() {
  if (!hasNative || Native.storageOk()) return !0;
  Native.requestStorage();
  for (let t = 0; t < 100; t++) if ((await sleep(300), Native.storageOk())) return !0;
  return (toast("Storage permission is needed to save to the Music folder"), !1);
}
async function postProcess(t) {
  let e = null;
  if (prefs.dlLyrics)
    try {
      ((e = await fetchLyrics(t)),
        e
          ? writeText(lyrPath(t.id), JSON.stringify(e))
          : writeText(lyrPath(t.id), JSON.stringify({ none: !0, at: Date.now() })));
    } catch (t) {
      log("lyrics on download", t.message);
    }
  if (prefs.tags && /\.m4a$/i.test(t.file))
    try {
      await tagMp4(t, e && (e.lrc || e.plain));
    } catch (e) {
      log("tagging failed", t.title, e.message);
    }
  hasNative && 0 !== t.file.indexOf(musicDir) && Native.scan(t.file);
}
const u32 = (t, e) => ((t[e] << 24) >>> 0) + (t[e + 1] << 16) + (t[e + 2] << 8) + t[e + 3],
  typ = (t, e) => String.fromCharCode(t[e], t[e + 1], t[e + 2], t[e + 3]);
function be32(t) {
  return new Uint8Array([(t >>> 24) & 255, (t >>> 16) & 255, (t >>> 8) & 255, 255 & t]);
}
function cat(t) {
  const e = t.reduce((t, e) => t + e.length, 0),
    s = new Uint8Array(e);
  let a = 0;
  for (const e of t) (s.set(e, a), (a += e.length));
  return s;
}
function tbytes(t) {
  return 4 === t.length && 169 === t.charCodeAt(0)
    ? new Uint8Array([169, t.charCodeAt(1), t.charCodeAt(2), t.charCodeAt(3)])
    : new Uint8Array([...t].map((t) => t.charCodeAt(0)));
}
function box(t, ...e) {
  const s = cat(e);
  return cat([be32(s.length + 8), tbytes(t), s]);
}
function dataAtom(t, e, s) {
  return box(t, box("data", be32(e), be32(0), s));
}
function children(t, e, s) {
  const a = [];
  let i = e;
  for (; i + 8 <= s;) {
    let e = u32(t, i);
    const l = typ(t, i + 4);
    if (e < 8 || i + e > s) break;
    (a.push({ type: l, off: i, size: e }), (i += e));
  }
  return a;
}
function shiftChunkOffsets(t, e, s, a, i) {
  for (const l of children(t, e, s))
    if (["trak", "mdia", "minf", "stbl"].includes(l.type))
      shiftChunkOffsets(t, l.off + 8, l.off + l.size, a, i);
    else if ("stco" === l.type) {
      const e = u32(t, l.off + 12);
      for (let s = 0; s < e; s++) {
        const e = l.off + 16 + 4 * s,
          n = u32(t, e);
        n >= i && t.set(be32(n + a), e);
      }
    } else if ("co64" === l.type) {
      const e = u32(t, l.off + 12);
      for (let s = 0; s < e; s++) {
        const e = l.off + 16 + 8 * s,
          n = 4294967296 * u32(t, e) + u32(t, e + 4);
        if (n >= i) {
          const s = n + a;
          (t.set(be32(Math.floor(s / 4294967296)), e), t.set(be32(s >>> 0), e + 4));
        }
      }
    }
}
async function tagMp4(t, e) {
  if (!hasNative) return;
  const s = t.file,
    a = Native.fileSize(s),
    i = b64ToBytes(Native.readB64(s, 0, Math.min(a, 262144)));
  let l = null,
    n = 0;
  for (; n + 8 <= i.length;) {
    let t = u32(i, n);
    const e = typ(i, n + 4);
    if (
      (1 === t ? (t = u32(i, n + 12) + 4294967296 * u32(i, n + 8)) : 0 === t && (t = a - n), "moov" === e)
    ) {
      l = { off: n, size: t };
      break;
    }
    if (t < 8) break;
    n += t;
  }
  if (!l || l.size > 16777216) throw new Error("no moov box near file start");
  const o =
    l.off + l.size <= i.length
      ? i.slice(l.off, l.off + l.size)
      : b64ToBytes(Native.readB64(s, l.off, l.size));
  if (o.length !== l.size) throw new Error("short moov read");
  const r = children(o, 8, o.length),
    d = r.some((t) => "mvex" === t.type);
  let c = null,
    p = 13;
  const u = musicDir + "/" + t.id + ".jpg",
    v = Native.fileSize(u);
  v > 500 && v < 2e6 && ((c = b64ToBytes(Native.readB64(u, 0, v))), 137 === c[0] && 80 === c[1] && (p = 14));
  const f = [dataAtom("©nam", 1, utf8(t.title || ""))];
  (t.artist &&
    f.push(dataAtom("©ART", 1, utf8(t.artist)), dataAtom("aART", 1, utf8(t.artist.split(",")[0].trim()))),
    t.album && f.push(dataAtom("©alb", 1, utf8(t.album))),
    e && f.push(dataAtom("©lyr", 1, utf8(e))),
    f.push(dataAtom("©too", 1, utf8("Tunebox"))),
    c && f.push(dataAtom("covr", p, c)));
  const h = box(
      "hdlr",
      be32(0),
      be32(0),
      tbytes("mdir"),
      tbytes("appl"),
      be32(0),
      be32(0),
      new Uint8Array([0]),
    ),
    g = box("udta", box("meta", be32(0), h, box("ilst", ...f)));
  let y = box("moov", ...r.filter((t) => "udta" !== t.type).map((t) => o.slice(t.off, t.off + t.size)), g);
  const m = y.length - l.size;
  !d && m && shiftChunkOffsets(y, 8, y.length, m, l.off + l.size);
  const b = s + ".tag";
  if ((Native.deleteFile(b), !Native.writeB64(b, bytesToB64(i.slice(0, l.off)), !1)))
    throw new Error("write failed");
  if (!Native.writeB64(b, bytesToB64(y), !0)) throw new Error("write failed");
  if (l.off + l.size < a && Native.copyRange(s, l.off + l.size, b, !0) < 0) throw new Error("copy failed");
  if (Native.fileSize(b) !== a + m) throw (Native.deleteFile(b), new Error("size mismatch"));
  if ((Native.deleteFile(s), !Native.renameFile(b, s))) throw new Error("rename failed");
  log("tagged", t.title, (c ? "+cover " : "") + (e ? "+lyrics" : ""));
}
const lyrPath = (t) => musicDir + "/" + t + ".lyr.json",
  lyrOffsets = load("lyrOffsets", {}),
  lyrMem = new Map(),
  lyr = {
    t: null,
    data: null,
    lines: [],
    idx: -1,
    open: !1,
    busy: !1,
    reset(t) {
      ((this.t = t),
        (this.data = null),
        (this.lines = []),
        (this.idx = -1),
        ($("#lyrLine").textContent = ""),
        this.open && this.render());
    },
    get offset() {
      return (this.t && lyrOffsets[this.t.id]) || 0;
    },
    async load(t, e, s) {
      if (!(t = t || P.cur)) return;
      if (t.live || t.direct) {
        ((this.t = t), (this.data = null), (this.lines = []));
        const e = $("#lyrBody");
        return void (e && (e.innerHTML = '<p class="none">Lyrics aren\'t available for radio.</p>'));
      }
      if (!e && this.t === t && this.data) return;
      ((this.t = t), (this.data = null), (this.lines = []), (this.idx = -1));
      const a = /^local_/.test(t.id);
      if (!e) {
        let e = lyrMem.get(t.id);
        if (!e && t.file) {
          const s = readText(lyrPath(t.id));
          if (s)
            try {
              e = JSON.parse(s);
            } catch (t) {}
        }
        if (e && !(e.none && Date.now() - (e.at || 0) > 6048e5)) return this.set(t, e.none ? null : e);
      }
      ((this.busy = !0), this.render());
      let i = null;
      try {
        i = await fetchLyrics(s ? Object.assign({}, t, s, { source: "spotify" }) : t);
      } catch (t) {
        log("lyrics", t.message);
      }
      if (((this.busy = !1), this.t !== t)) return;
      const l = i || { none: !0, at: Date.now() };
      (lyrMem.set(t.id, l), (t.file || a) && writeText(lyrPath(t.id), JSON.stringify(l)), this.set(t, i));
    },
    set(t, e) {
      this.t === t &&
        ((this.busy = !1),
        (this.data = e),
        (this.lines = e && e.lrc ? parseLRC(e.lrc) : []),
        (this.idx = -1),
        this.render(),
        this.sync(audio.currentTime || 0, !0));
    },
    render() {
      const t = $("#lyrBody");
      t &&
        (($("#lyrSrc").textContent = this.busy
          ? "SEARCHING LYRICS…"
          : this.data
            ? ("LYRICS · " + (this.data.src || "")).toUpperCase() + (this.lines.length ? " · SYNCED" : "")
            : "LYRICS"),
        t.classList.toggle("plain", !(!this.data || this.lines.length)),
        this.busy
          ? (t.innerHTML = '<div class="loader"><i></i><i></i><i></i><i></i><i></i></div>')
          : this.lines.length
            ? (t.innerHTML = this.lines.map((t, e) => `<p data-li="${e}">${esc(t.text) || "♪"}</p>`).join(""))
            : this.data && this.data.plain
              ? (t.innerHTML = this.data.plain
                  .split(/\n/)
                  .map((t) => `<p>${esc(t) || "&nbsp;"}</p>`)
                  .join(""))
              : this.data && this.data.instrumental
                ? (t.innerHTML = '<p class="none">♪ Instrumental ♪</p>')
                : (t.innerHTML =
                    '<p class="none">No lyrics found for this track.<br><br><button class="btn ghost small" onclick="lyrSearch()">Search manually</button></p>'));
    },
    sync(t, e) {
      if (!this.lines.length) return;
      const s = t + this.offset + 0.15;
      let a = this.idx;
      if (
        e ||
        a < 0 ||
        a >= this.lines.length ||
        this.lines[a].t > s ||
        (this.lines[a + 1] && this.lines[a + 1].t <= s)
      ) {
        a = -1;
        for (let t = 0; t < this.lines.length && this.lines[t].t <= s; t++) a = t;
      }
      if (a === this.idx && !e) return;
      this.idx = a;
      const i = a >= 0 ? this.lines[a].text : "";
      if ((($("#lyrLine").textContent = this.open ? "" : i), this.open)) {
        const t = $("#lyrBody");
        t.querySelectorAll("p.on").forEach((t) => t.classList.remove("on"));
        const e = t.querySelector(`[data-li="${a}"]`);
        if (e) {
          e.classList.add("on");
          for (let e = Math.max(0, a - 3); e < a; e++) {
            const s = t.querySelector(`[data-li="${e}"]`);
            s && s.classList.add("past");
          }
          t.scrollTop = e.offsetTop - 0.38 * t.clientHeight;
        }
      }
    },
  };
function showLyrics(t) {
  ((lyr.open = t ?? !lyr.open),
    lyr.open && showVideo(!1),
    $("#lyrPanel").classList.toggle("show", lyr.open),
    $(".stage").classList.toggle("lyr", lyr.open),
    $("#lyrBtn").classList.toggle("on", lyr.open),
    ($("#lyrLine").style.opacity = lyr.open ? 0 : 1),
    lyr.open && (lyr.render(), lyr.load(P.cur), lyr.sync(audio.currentTime || 0, !0)));
}
async function lyrSearch() {
  const t = P.cur;
  if (!t) return;
  const e = splitArtistTitle(t),
    s = await dialog(
      "SEARCH LYRICS",
      [
        { label: "Song title", value: e.title },
        { label: "Artist", value: e.artist },
      ],
      "Search",
    );
  s && lyr.load(t, !0, { title: s[0], artist: s[1], durSec: 0, album: "" });
}
((window.lyrSearch = lyrSearch),
  ($("#lyrBtn").onclick = () => showLyrics()),
  ($("#lyrFind").onclick = lyrSearch));
const nudge = (t) => {
  P.cur &&
    ((lyrOffsets[P.cur.id] = Math.round(10 * ((lyrOffsets[P.cur.id] || 0) + t)) / 10),
    save("lyrOffsets", lyrOffsets),
    toast("Lyrics offset " + (lyrOffsets[P.cur.id] > 0 ? "+" : "") + lyrOffsets[P.cur.id] + "s"),
    lyr.sync(audio.currentTime, !0));
};
async function fetchToFile(t, e, s, a, i, l) {
  const n = i + ".part",
    o = {
      "User-Agent": a || WEB_UA,
      Accept: "*/*",
      "Accept-Encoding": "identity",
      Origin: "https://www.youtube.com",
      Referer: "https://www.youtube.com/",
    };
  if (e) {
    const a = 9961472;
    for (let i = 0; i < e;) {
      const r = Math.min(e, i + a) - 1;
      let d = t,
        c = o;
      "param" === s
        ? (d += (d.includes("?") ? "&" : "?") + "range=" + i + "-" + r)
        : (c = Object.assign({ Range: "bytes=" + i + "-" + r }, o));
      const p = await http(
          "GET",
          d,
          c,
          "",
          n,
          i > 0,
          (t) => l && l(Math.min(99, Math.round((100 * (i + t)) / e))),
        ),
        u = +p.body || 0;
      if (200 === p.status && "header" === s) {
        if (u >= 0.98 * e) break;
        throw new Error("partial");
      }
      if ((200 !== p.status && 206 !== p.status) || u <= 0) throw new Error("HTTP " + p.status);
      i += u;
    }
  } else {
    const e = await http("GET", t, o, "", n, !1, (t) => l && l(Math.min(95, Math.round(t / 2e5))));
    if (200 !== e.status && 206 !== e.status) throw new Error("HTTP " + e.status);
  }
  return (Native.renameFile(n, i), i);
}
(($("#lyrMinus").onclick = () => nudge(-0.5)),
  ($("#lyrPlus").onclick = () => nudge(0.5)),
  $("#lyrBody").addEventListener("click", (t) => {
    const e = t.target.closest("[data-li]");
    e &&
      lyr.lines[+e.dataset.li] &&
      (audio.currentTime = Math.max(0, lyr.lines[+e.dataset.li].t - lyr.offset));
  }));
const vEl = $("#vid"),
  video = {
    on: !1,
    t: null,
    f: null,
    s: null,
    loading: !1,
    info(t) {
      $("#vidInfo").textContent = t;
    },
    onTrack(t) {
      this.on ? this.load(t) : (this.t = null);
    },
    async load(t, e) {
      if (!(t = t || P.cur)) return;
      if (
        ((e = e || new Set()),
        (this.t = t),
        (this.f = null),
        (this.s = null),
        (this.prog = { t: -1, at: Date.now() }),
        (this.lastSeek = 0),
        vEl.pause(),
        vEl.removeAttribute("src"),
        vEl.load(),
        /^local_/.test(t.id) || t.live || t.direct)
      )
        return void this.info(t.live ? "NO VIDEO FOR LIVE RADIO" : "NO VIDEO FOR LOCAL FILES");
      const s = inLib(t.id);
      if (s && s.video && fileExists(s.video) && !e.has("file"))
        return ((vEl.src = "file://" + s.video), this.info("VIDEO · OFFLINE"), void this.kick());
      ((this.loading = !0), this.info(e.size ? "TRYING ANOTHER VIDEO STREAM…" : "LOADING VIDEO…"));
      const a = [];
      try {
        for await (const s of streamCandidates(t.id, a, { video: !0 })) {
          if (this.t !== t) return;
          const a = (s.all || []).filter((t) => !e.has((s.src || "") + ":" + t.itag)),
            i = pickVideo(a, +prefs.videoQ || 480);
          if (!i) continue;
          const l = await resolveFmt(s, i).catch(() => null);
          if (l) {
            ((this.f = i),
              (this.s = s),
              (this.skip = e),
              (vEl.src = "function" == typeof relayUrl78 && !1 !== prefs.relay78 ? relayUrl78(l, s.ua) : l),
              this.info(`VIDEO · ${i.height || "?"}p · STREAM`));
            break;
          }
          e.add((s.src || "") + ":" + i.itag);
        }
      } catch (t) {
        log("video", t.message);
      }
      ((this.loading = !1),
        this.t !== t || vEl.getAttribute("src") || this.info("NO VIDEO STREAM AVAILABLE"),
        this.kick());
    },
    retry(t) {
      if (!this.on || !this.t || this.loading) return;
      const e = this.skip || new Set();
      (this.f && this.s ? e.add((this.s.src || "") + ":" + this.f.itag) : e.add("file"),
        e.size > 6
          ? this.info("VIDEO KEEPS STALLING · TRY SAVE VIDEO")
          : (log("video", t, "— trying another stream"), this.load(this.t, e)));
    },
    kick() {
      if (vEl.getAttribute("src")) {
        try {
          vEl.currentTime = audio.currentTime || 0;
        } catch (t) {}
        ((this.lastSeek = Date.now()), audio.paused || vEl.play().catch(() => {}));
      }
    },
    sync() {
      if (!this.on || !vEl.getAttribute("src")) return;
      const t = +prefs.speed || 1,
        e = Date.now();
      if (audio.paused) return void (vEl.paused || vEl.pause());
      if (
        (vEl.paused && !document.hidden && vEl.play().catch(() => {}),
        !this.prog || Math.abs(vEl.currentTime - this.prog.t) > 0.05)
      )
        this.prog = { t: vEl.currentTime, at: e };
      else if (e - this.prog.at > 8e3 && !document.hidden) return ((this.prog.at = e), this.retry("stalled"));
      if (vEl.seeking || vEl.readyState < 3) return void (vEl.playbackRate = t);
      const s = vEl.currentTime - (audio.currentTime || 0);
      if (Math.abs(s) > 2.5) {
        if (e - this.lastSeek > 5e3) {
          try {
            vEl.currentTime = (audio.currentTime || 0) + (s < 0 ? 0.6 : 0);
          } catch (t) {}
          this.lastSeek = e;
        }
      } else Math.abs(s) > 0.12 ? (vEl.playbackRate = t * (s < 0 ? 1.08 : 0.93)) : (vEl.playbackRate = t);
    },
    async save() {
      const t = this.t || P.cur;
      if (!t) return;
      const e = inLib(t.id);
      if (!e) return void toast("Save the song first, then its video");
      if (!this.f || !this.s) return void toast("No video stream to save");
      const s = /webm/.test(this.f.mime) ? "webm" : "mp4",
        a = musicDir + "/" + t.id + ".video." + s;
      toast("Saving video…");
      try {
        const s = await resolveFmt(this.s, this.f);
        if (
          (await fetchToFile(s, this.f.len, this.s.ranged, this.s.ua, a, (t) =>
            this.info(`SAVING VIDEO ${t}%`),
          ),
          (e.video = a),
          saveLib(),
          toast("Video saved for offline"),
          this.info("VIDEO · OFFLINE"),
          this.t === t)
        ) {
          const t = audio.currentTime;
          ((vEl.src = "file://" + a), (vEl.currentTime = t), this.kick());
        }
      } catch (t) {
        (log("video save", t.message),
          toast("Video download failed: " + t.message),
          this.info("VIDEO · SAVE FAILED"));
      }
    },
  };
function showVideo(t) {
  ((video.on = t ?? !video.on),
    video.on && lyr.open && showLyrics(!1),
    $("#vidWrap").classList.toggle("show", video.on),
    $(".stage").classList.toggle("vid", video.on),
    $("#vidBtn").classList.toggle("on", video.on),
    video.on
      ? video.t !== P.cur
        ? video.load(P.cur)
        : video.kick()
      : (vEl.pause(), $("#vidWrap").classList.remove("big")));
}
(vEl.addEventListener("error", () => {
  vEl.getAttribute("src") &&
    (log("video element error", vEl.error && vEl.error.code),
    video.retry("error " + (vEl.error && vEl.error.code)));
}),
  vEl.addEventListener("waiting", () => {
    video.on && video.f && video.info("VIDEO · BUFFERING…");
  }),
  vEl.addEventListener("playing", () => {
    video.on && video.f && video.info(`VIDEO · ${video.f.height || "?"}p · STREAM`);
  }),
  ($("#vidBtn").onclick = () => showVideo()),
  ($("#vidSave").onclick = () => video.save()),
  ($("#vidBig").onclick = () => {
    ($("#vidWrap").classList.toggle("big"),
      ($("#vidBig").textContent = $("#vidWrap").classList.contains("big")
        ? "Exit full screen"
        : "Full screen"));
  }),
  vEl.addEventListener("click", () => $("#vidWrap").classList.contains("big") && $("#vidBig").click()),
  ["play", "pause", "seeked"].forEach((t) => audio.addEventListener(t, () => video.sync())),
  document.addEventListener("visibilitychange", () => {
    document.hidden ? vEl.pause() : video.sync();
  }));
const stats = (() => {
    const t = Object.assign({ total: 0, days: {}, years: {}, since: Date.now() }, load("stats", {}));
    let e = 0,
      s = 0;
    const dayKey = (t) => t.toISOString().slice(0, 10);
    return {
      S: t,
      tick(a, i) {
        const l = performance.now();
        if (
          ("undefined" != typeof ses7 &&
            ses7 &&
            a &&
            (a === ses7.t || (a.altOf || a.id) === ses7.id) &&
            (ses7.last && l - ses7.last < 3e3 && (ses7.sec += (l - ses7.last) / 1e3),
            (ses7.last = l),
            (ses7.pos = i || ses7.pos)),
          e && l - e < 3e3)
        ) {
          const i = (l - e) / 1e3,
            n = new Date(),
            o = n.getFullYear();
          ((t.total += i), (t.days[dayKey(n)] = (t.days[dayKey(n)] || 0) + i));
          const r = (t.years[o] = t.years[o] || { sec: 0, artists: {}, tracks: {} });
          r.sec += i;
          const d = (a.artist || "Unknown").split(",")[0].trim();
          if (
            ((r.artists[d] = (r.artists[d] || 0) + i),
            (r.tracks[a.id] = (r.tracks[a.id] || 0) + i),
            r.titles || (r.titles = {}),
            (r.titles[a.id] = a.title),
            (s += i),
            s > 30)
          ) {
            s = 0;
            const e = Object.keys(t.days).sort();
            for (; e.length > 400;) delete t.days[e.shift()];
            save("stats", t);
          }
        }
        e = l;
      },
      flush() {
        save("stats", t);
      },
    };
  })(),
  hrs = (t) => (t >= 3600 ? (t / 3600).toFixed(1) + " h" : Math.round(t / 60) + " min");
function renderStats() {
  const t = stats.S,
    e = new Date().getFullYear(),
    s = t.years[e] || { sec: 0, artists: {}, tracks: {}, titles: {} },
    a = [];
  for (let e = 13; e >= 0; e--) {
    const s = new Date(Date.now() - 864e5 * e),
      i = s.toISOString().slice(0, 10);
    a.push({ k: i, d: s, v: t.days[i] || 0 });
  }
  const i = Math.max(60, ...a.map((t) => t.v)),
    l = Object.entries(s.artists)
      .sort((t, e) => e[1] - t[1])
      .slice(0, 5),
    n = Object.entries(s.tracks)
      .sort((t, e) => e[1] - t[1])
      .slice(0, 5),
    o = a.slice(-7).reduce((t, e) => t + e.v, 0),
    r = library.filter((t) => new Date(t.added || 0).getFullYear() === e).length,
    d = library.reduce((t, e) => t + (e.plays || 0), 0);
  $("#libStats").innerHTML =
    `\n    <div class="bigstat">\n      <div class="hud"><b>${hrs(t.total)}</b><span class="stat">TOTAL LISTENING</span></div>\n      <div class="hud"><b>${hrs(o)}</b><span class="stat">LAST 7 DAYS</span></div>\n      <div class="hud"><b>${library.length}</b><span class="stat">SONGS SAVED</span></div>\n      <div class="hud"><b>${d}</b><span class="stat">TOTAL PLAYS</span></div>\n    </div>\n    <div class="label">Last 14 days</div>\n    <div class="hud" style="padding:4px 10px 22px"><div class="bars">${a.map((t, e) => `<div style="height:${Math.max(2, (t.v / i) * 100)}%;animation-delay:${30 * e}ms"><span>${t.d.getDate()}</span></div>`).join("")}</div></div>\n    <div class="label">Top artists · ${e}</div>\n    <div class="hud" style="padding:4px 12px">${l.map(([t, e], s) => `<div class="rank"><span class="cnum">${s + 1}</span><div class="meta"><div class="t">${esc(t)}</div></div><span class="stat">${hrs(e)}</span></div>`).join("") || '<p class="stat" style="padding:10px">Play some music to see stats.</p>'}</div>\n    <div class="label">Top songs · ${e}</div>\n    <div class="hud" style="padding:4px 12px">${
      n
        .map(([t, e], a) => {
          const i = inLib(t);
          return `<div class="rank" data-lib="${esc(t)}"><span class="cnum">${a + 1}</span>${i ? artHTML(i) : ""}<div class="meta"><div class="t">${esc(i ? i.title : (s.titles && s.titles[t]) || t)}</div><div class="s">${esc(i ? i.artist : "")}</div></div><span class="stat">${hrs(e)}</span></div>`;
        })
        .join("") || '<p class="stat" style="padding:10px">—</p>'
    }</div>\n    <div class="hud wrapped">\n      <h3>${e} · YEAR IN REVIEW</h3>\n      <div class="big">${Math.round(s.sec / 60).toLocaleString()} min</div>\n      <p class="stat">${l[0] ? "TOP ARTIST · " + esc(l[0][0]).toUpperCase() : "KEEP LISTENING"}</p>\n      <p class="stat">${n[0] ? "TOP SONG · " + esc((inLib(n[0][0]) || {}).title || (s.titles || {})[n[0][0]] || "").toUpperCase() : ""}</p>\n      <p class="stat">${r} SONGS ADDED THIS YEAR</p>\n    </div>`;
}
async function startRadio(t) {
  if (t && t.id && !/^local_/.test(t.id)) {
    toast("Tuning radio · " + t.title);
    try {
      const e = await getRadio(t.id),
        s = e.items.filter((e) => e.id !== t.id);
      if (!s.length) throw new Error("no tracks");
      const a = inLib(t.id) || Object.assign({}, t);
      (playList([a].concat(s.map((t) => inLib(t.id) || t)), 0, "RADIO · " + (t.title || "").toUpperCase()),
        (P.radio = { seed: t, cont: e.cont, seen: new Set([t.id].concat(s.map((t) => t.id))), busy: !1 }),
        openFull());
    } catch (t) {
      (log("radio", t.message), toast("Couldn't start radio: " + t.message));
    }
  } else toast("Radio needs a YouTube song");
}
async function radioMore() {
  const t = P.radio;
  if (t && !t.busy) {
    t.busy = !0;
    try {
      let e = t.cont ? await getRadio(t.seed.id, t.cont).catch(() => null) : null;
      if (!e || !e.items.length) {
        const t = P.queue[P.queue.length - 1];
        e = await getRadio(t.id);
      }
      t.cont = e.cont;
      const s = e.items.filter((e) => !t.seen.has(e.id));
      (s.forEach((e) => {
        (t.seen.add(e.id), P.queue.push(inLib(e.id) || e), P.orig && P.orig.push(e));
      }),
        log("radio +", s.length));
    } catch (t) {
      log("radio more", t.message);
    }
    t.busy = !1;
  }
}
($("#libStats").addEventListener("click", (t) => {
  const e = t.target.closest("[data-lib]");
  e && inLib(e.dataset.lib) && playIds([e.dataset.lib], 0);
}),
  ($("#radioBtn").onclick = () => {
    P.cur && (P.cur.live ? toast("Already live radio · use ⏭ to switch stations") : startRadio(P.cur));
  }));
const REG = new Map(),
  reg = (t) => (t && t.id && REG.set(t.id, t), t);
function itemRow(t, e, s) {
  return (
    reg(t),
    `<div class="row ${e < 16 ? "anim" : ""}" style="--i:${Math.min(e, 15)}" data-id="${esc(t.id)}" data-r="${esc(t.id)}">${s ? `<span class="cnum">${s}</span>` : ""}${artHTML({ title: t.title, thumb: t.thumb || t.art })}\n    <div class="meta"><div class="t">${esc(t.title)}</div><div class="s"><span class="eq"><i></i><i></i><i></i></span>${esc(t.artist || "")}${t.duration ? " · " + esc(t.duration) : t.durSec ? " · " + fmt(t.durSec) : ""}</div></div>\n    <span data-k="${esc(t.id)}">${dlButton(t.id, t.id)}</span></div>`
  );
}
function tileHTML(t, e) {
  return (
    reg(t),
    `<div class="tile ${"artist" === t.kind ? "round" : ""}" style="--i:${e}" data-tile="${esc(t.id)}">${artHTML({ title: t.title, thumb: t.thumb })}\n    <div class="t">${esc(t.title)}</div><div class="s">${esc(t.subtitle || t.artist || "")}</div></div>`
  );
}
function shelfHTML(t, e) {
  e = e || {};
  const s = t.items.filter((t) => "song" === t.kind),
    a = t.items.filter((t) => "song" !== t.kind);
  let i = `<div class="shelf"><div class="label">${esc(t.title || "")}${s.length > 8 ? ` <span class="r">${s.length} tracks</span>` : ""}</div>`;
  if (s.length) {
    const a = e.all ? s.length : 10;
    ((i += `<div class="list">${s
      .slice(0, a)
      .map((t, s) => itemRow(t, s, e.numbered ? s + 1 : 0))
      .join("")}</div>`),
      s.length > a &&
        (i += `<button class="btn ghost small more" data-expand="${esc(t.title)}">Show all ${s.length}</button>`),
      !1 !== e.dlAll &&
        s.length > 1 &&
        (i += `<button class="btn ghost small more" data-dlall="${esc(t.title)}">${ICON.dl.replace('class="i" ', "")}Download all</button>`));
  }
  return (a.length && (i += `<div class="hscroll">${a.map(tileHTML).join("")}</div>`), i + "</div>");
}
function onItemsClick(t, e) {
  const s = t.target.closest("[data-dl]"),
    a = t.target.closest("[data-play]"),
    i = t.target.closest("[data-retry]");
  if (i) return retryJob(i.dataset.retry);
  if (a) return playIds([a.dataset.play], 0);
  const l = t.target.closest("[data-tile]");
  if (l) {
    const t = REG.get(l.dataset.tile);
    return void (t && openItem(t));
  }
  const n = t.target.closest("[data-expand]");
  if (n && e) {
    const t = e().find((t) => t.title === n.dataset.expand);
    return void (t && (n.closest(".shelf").outerHTML = shelfHTML(t, { all: !0, numbered: !0 })));
  }
  const o = t.target.closest("[data-dlall]");
  if (o && e) {
    const t = e().find((t) => t.title === o.dataset.dlall);
    if (t) {
      const e = t.items.filter((t) => "song" === t.kind);
      (e.forEach((t) => enqueue(t, {})), toast("Queued " + e.length + " tracks"));
    }
    return;
  }
  const r = t.target.closest("[data-r]"),
    d = r && REG.get(r.dataset.r);
  return d ? (s ? enqueue(d, {}) : inLib(d.id) ? playIds([d.id], 0) : void resultMenu(d)) : void 0;
}
function openItem(t) {
  "artist" === t.kind
    ? openArtist(t.id, t.title)
    : "album" === t.kind
      ? openAlbum(t.id)
      : "playlist" === t.kind
        ? openMusicPlaylist(t.id, t.title)
        : "song" === t.kind && resultMenu(t);
}
const pageStack = [];
let pageShelves = [];
function pageOpen(t, e, s) {
  ((pageShelves = s || []),
    ($("#pageTitle").textContent = (t || "").toUpperCase()),
    ($("#pageBody").innerHTML = e),
    ($("#pageBody").scrollTop = 0),
    $("#page").classList.add("show"),
    markPlaying());
}
const loadingHTML = '<div class="loader" style="padding-top:80px"><i></i><i></i><i></i><i></i><i></i></div>';
function pagePush(t) {
  (pageStack.push(t), t());
}
function pageBack() {
  (pageStack.pop(),
    pageStack.length ? pageStack[pageStack.length - 1]() : $("#page").classList.remove("show"));
}
(($("#pageBack").onclick = pageBack),
  $("#pageBody").addEventListener("click", (t) => {
    const e = t.target.closest("[data-pa2]");
    if (e) return pageAction(e.dataset.pa2);
    onItemsClick(t, () => pageShelves);
  }));
let pageCtx = null;
function pageAction(t) {
  const e = pageCtx;
  if (!e) return;
  const s = e.tracks || [];
  if (
    ("radio" === t && startRadio(e.seed || s[0]),
    "play" === t &&
      s.length &&
      (s.filter((t) => inLib(t.id)).length === s.length
        ? playIds(
            s.map((t) => t.id),
            0,
            e.ctx,
          )
        : playList(
            s.map((t) => inLib(t.id) || Object.assign({}, t)),
            0,
            e.ctx,
          ),
      openFull()),
    "shuffle" === t &&
      s.length &&
      ((prefs.shuffle = !0),
      savePrefs(),
      playList(
        s.map((t) => inLib(t.id) || Object.assign({}, t)),
        Math.floor(Math.random() * s.length),
        e.ctx,
      ),
      openFull()),
    "dlall" === t)
  ) {
    let t = null;
    if (e.mkPlaylist) {
      const s = playlists.find((t) => t.name === e.title) || newPlaylist(e.title);
      ((t = s.id), e.src && ((s.src = e.src), (s.autoSync = !1 !== e.sync)), savePl());
    }
    (s.forEach((e) => enqueue(e, { playlist: t })),
      toast(`Queued ${s.length} tracks` + (t ? " · playlist saved" : "")));
  }
}
async function openArtist(t, e) {
  pagePush(async () => {
    pageOpen(e || "Artist", loadingHTML);
    try {
      if ((!t && e && (t = await findArtistId(e)), !t)) throw new Error("Artist not found");
      const s = await getArtistPage(t),
        a = (s.shelves.find((t) => t.items.some((t) => "song" === t.kind)) || { items: [] }).items.filter(
          (t) => "song" === t.kind,
        );
      (a.forEach((t) => {
        t.artist || (t.artist = s.header.title);
      }),
        (pageCtx = {
          tracks: a,
          seed: a[0],
          ctx: "ARTIST · " + (s.header.title || "").toUpperCase(),
          title: s.header.title + " · Top songs",
          mkPlaylist: !0,
        }));
      const i = s.shelves.find((t) => t.items.some((t) => "song" === t.kind));
      ((s.header.title = s.header.title || e || "Artist"),
        pageOpen(
          s.header.title,
          `<div class="hero">${s.header.thumb ? `<img class="bgimg" src="${esc(s.header.thumb)}">` : ""}\n        <h2>${esc(s.header.title)}</h2><div class="stat">${esc(s.header.info || "")}</div>\n        <div class="row2"><button class="btn small" data-pa2="play">${ICON.play}Play</button><button class="btn small mag" data-pa2="radio">${ICON.stream}Radio</button>${a.length ? `<button class="btn ghost small" data-pa2="dlall">${ICON.dl.replace('class="i" ', "")}Save top songs</button>` : ""}</div></div>\n        ${s.shelves.map((t) => shelfHTML(t, { numbered: t === i, dlAll: !1 })).join("")}\n        ${i && i.more ? `<button class="btn ghost full" data-tile="${esc(reg({ kind: "playlist", id: i.more, title: s.header.title + " · All songs" }).id)}">All songs</button>` : ""}`,
          s.shelves,
        ));
    } catch (t) {
      (log("artist", t.message),
        pageOpen(
          e || "Artist",
          `<div class="empty"><div class="big">Couldn't load artist</div>${esc(t.message)}</div>`,
        ));
    }
  });
}
async function openAlbum(t) {
  pagePush(async () => {
    pageOpen("Album", loadingHTML);
    try {
      const e = await getAlbumPage(t);
      pageCtx = {
        tracks: e.tracks,
        seed: e.tracks[0],
        ctx: "ALBUM · " + (e.header.title || "").toUpperCase(),
        title: e.header.title,
        mkPlaylist: !0,
        src: "https://music.youtube.com/browse/" + t,
        sync: !1,
      };
      const s = e.tracks.reduce((t, e) => t + (e.durSec || 0), 0),
        a = { title: "Tracks", items: e.tracks.map((t) => Object.assign({ kind: "song" }, t)) };
      pageOpen(
        e.header.title,
        `<div class="albhead">${artHTML({ title: e.header.title, thumb: e.header.thumb })}<div class="meta">\n          <h2>${esc(e.header.title)}</h2><div class="s">${esc(e.header.subtitle || "")}</div><div class="stat" style="margin-top:4px">${e.tracks.length} song${1 === e.tracks.length ? "" : "s"} · ${fmt(s)} ${esc(e.header.info && e.header.info !== e.header.subtitle ? "· " + e.header.info : "")}</div></div></div>\n        <div class="row2" style="margin-bottom:6px"><button class="btn small" data-pa2="play">${ICON.play}Play</button><button class="btn small mag" data-pa2="shuffle">Shuffle</button><button class="btn ghost small" data-pa2="dlall">${ICON.dl.replace('class="i" ', "")}Download album</button></div>\n        ${shelfHTML(a, { all: !0, numbered: !0, dlAll: !1 })}${e.shelves.map((t) => shelfHTML(t)).join("")}`,
        [a].concat(e.shelves),
      );
    } catch (t) {
      (log("album", t.message),
        pageOpen(
          "Album",
          `<div class="empty"><div class="big">Couldn't load album</div>${esc(t.message)}</div>`,
        ));
    }
  });
}
async function openMusicPlaylist(t, e) {
  pagePush(async () => {
    pageOpen(e || "Playlist", loadingHTML);
    try {
      const s = await getMusicPlaylist(t),
        a = t.replace(/^VL/, "");
      pageCtx = {
        tracks: s.tracks,
        seed: s.tracks[0],
        ctx: "PLAYLIST · " + (s.header.title || e || "").toUpperCase(),
        title: s.header.title || e,
        mkPlaylist: !0,
        src: "https://www.youtube.com/playlist?list=" + a,
      };
      const i = { title: "Tracks", items: s.tracks.map((t) => Object.assign({ kind: "song" }, t)) };
      pageOpen(
        s.header.title || e,
        `<div class="albhead">${artHTML({ title: s.header.title || e, thumb: s.header.thumb || (s.tracks[0] && s.tracks[0].thumb) })}<div class="meta">\n          <h2>${esc(s.header.title || e || "")}</h2><div class="s">${esc(s.header.subtitle || "")}</div><div class="stat" style="margin-top:4px">${s.tracks.length} TRACKS</div></div></div>\n        <div class="row2" style="margin-bottom:6px"><button class="btn small" data-pa2="play">${ICON.play}Play</button><button class="btn small mag" data-pa2="shuffle">Shuffle</button><button class="btn ghost small" data-pa2="dlall">${ICON.dl.replace('class="i" ', "")}Save playlist</button></div>\n        ${shelfHTML(i, { all: s.tracks.length <= 60, numbered: !0, dlAll: !1 })}`,
        [i],
      );
    } catch (t) {
      (log("playlist page", t.message),
        pageOpen(
          e || "Playlist",
          `<div class="empty"><div class="big">Couldn't load playlist</div>${esc(t.message)}</div>`,
        ));
    }
  });
}
async function goToArtist(t) {
  if (!t) return;
  (closeSheet(), closeFull());
  const e = splitArtistTitle(t).artist || t.artist;
  openArtist(t.artistId || null, e);
}
$("#artistBtn").onclick = () => P.cur && goToArtist(P.cur);
const COUNTRIES = [
  ["ZZ", "Global"],
  ["US", "United States"],
  ["GB", "United Kingdom"],
  ["CA", "Canada"],
  ["AU", "Australia"],
  ["IN", "India"],
  ["DE", "Germany"],
  ["FR", "France"],
  ["ES", "Spain"],
  ["IT", "Italy"],
  ["NL", "Netherlands"],
  ["SE", "Sweden"],
  ["BR", "Brazil"],
  ["MX", "Mexico"],
  ["AR", "Argentina"],
  ["CO", "Colombia"],
  ["JP", "Japan"],
  ["KR", "South Korea"],
  ["PH", "Philippines"],
  ["ID", "Indonesia"],
  ["NG", "Nigeria"],
  ["ZA", "South Africa"],
  ["EG", "Egypt"],
  ["TR", "Turkey"],
  ["PL", "Poland"],
  ["RU", "Russia"],
  ["UA", "Ukraine"],
  ["SA", "Saudi Arabia"],
  ["AE", "UAE"],
  ["IL", "Israel"],
  ["NZ", "New Zealand"],
  ["IE", "Ireland"],
  ["PT", "Portugal"],
  ["CL", "Chile"],
  ["PE", "Peru"],
  ["KE", "Kenya"],
];
(($("#ccSel").innerHTML = COUNTRIES.map(
  ([t, e]) => `<option value="${t}">CHARTS · ${e.toUpperCase()}</option>`,
).join("")),
  ($("#ccSel").value = prefs.chartCc || "ZZ"));
let discMode = "charts",
  discShelves = [],
  discLoaded = {};
async function renderDiscover(t) {
  const e = $("#discOut");
  if ((($("#ccSel").style.display = "charts" === discMode ? "" : "none"), "radio" === discMode))
    return renderRadioTab();
  const s = "charts" === discMode ? "charts:" + (prefs.chartCc || "ZZ") : "explore";
  if (!t && discLoaded[discMode] && discLoaded[discMode].key === s)
    return (
      (discShelves = discLoaded[discMode].shelves),
      (e.innerHTML = discShelves.map((t, e) => shelfHTML(t, { numbered: "charts" === discMode })).join("")),
      void markPlaying()
    );
  e.innerHTML = loadingHTML;
  try {
    const t = "charts" === discMode ? await getCharts(prefs.chartCc || "ZZ") : await getExplore();
    if (!t.length) throw new Error("YouTube Music returned no charts for this region");
    ((discLoaded[discMode] = { key: s, shelves: t }),
      (discShelves = t),
      "discover" === curView &&
        discMode === ("explore" === s ? "explore" : "charts") &&
        ((e.innerHTML = t.map((t) => shelfHTML(t, { numbered: "charts" === discMode })).join("")),
        markPlaying()));
  } catch (t) {
    (log("discover", t.message),
      (e.innerHTML = `<div class="empty"><div class="orb"></div><div class="big">Signal lost</div>${esc(t.message)}<br><br><button class="btn ghost small" onclick="renderDiscover(true)">Retry</button></div>`));
  }
}
function renderRadioTab() {
  const t = library
      .filter((t) => t.lastPlayed && !/^local_/.test(t.id))
      .sort((t, e) => e.lastPlayed - t.lastPlayed)
      .slice(0, 8),
    e = [...liked]
      .map(inLib)
      .filter((t) => t && !/^local_/.test(t.id))
      .slice(0, 8),
    s = library
      .filter((t) => (t.plays || 0) > 0 && !/^local_/.test(t.id))
      .sort((t, e) => e.plays - t.plays)
      .slice(0, 8),
    sec = (t, e) =>
      e.length
        ? `<div class="label">${t}</div><div class="list">${e.map((t, e) => `<div class="row anim" style="--i:${e}" data-radio="${esc(t.id)}">${artHTML(t)}<div class="meta"><div class="t">${esc(t.title)}</div><div class="s">${esc(t.artist || "")}</div></div><button class="ib">${ICON.stream}</button></div>`).join("")}</div>`
        : "";
  $("#discOut").innerHTML =
    `<div class="hud card"><p>Pick any song and Tunebox builds an endless mix of similar music from YouTube Music. You can also start a radio from the player or any song's menu.</p>\n    <div class="field"><svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg><input id="radioQ" placeholder="Start radio from a song or artist…"><button class="btn small" id="radioGo">Tune</button></div></div>\n    ${sec("Recently played", t)}${sec("Liked", e)}${sec("Most played", s)}\n    ${t.length || e.length || s.length ? "" : '<div class="empty">Play or like a few songs and your radio seeds appear here.</div>'}`;
  const go = async () => {
    const t = $("#radioQ").value.trim();
    if (t)
      try {
        const e = await searchYT(t, "music");
        e.items[0] ? startRadio(e.items[0]) : toast("Nothing found");
      } catch (t) {
        toast(t.message);
      }
  };
  (($("#radioGo").onclick = go),
    ($("#radioQ").onkeydown = (t) => {
      "Enter" === t.key && go();
    }));
}
function songMenu(t) {
  if ("function" == typeof songSheet) return songSheet(trackById(t));
  const e = inLib(t);
  if (!e) return;
  const s = !/^local_/.test(e.id);
  openSheet(
    sheetHead(e) +
      opt("play", ICON.play, "Play") +
      opt("next", ICON.next, "Play next") +
      opt("queue", ICON.queue, "Add to queue") +
      opt("like", ICON.add, liked.has(t) ? "Remove from Liked" : "Like ♥") +
      opt("pl", ICON.plist, "Add to playlist") +
      (s
        ? opt("radio", ICON.stream, "Start radio", "Endless mix of similar songs") +
          opt("artist", ICON.search, "Go to artist")
        : "") +
      opt("lyrics", ICON.edit, "Show lyrics") +
      opt("ring", ICON.clock.replace('class="i" ', ""), "Make ringtone", "Trim & set as phone ringtone") +
      opt("edit", ICON.edit, "Edit title / artist") +
      opt("del", ICON.trash, "Delete from device", fmtBytes(e.size || 0), "danger"),
    (s) => {
      ("play" === s && playIds([t], 0),
        "next" === s && playNext(e),
        "queue" === s && addQueue(e),
        "like" === s && toggleLike(t),
        "radio" === s && startRadio(e),
        "artist" === s && goToArtist(e),
        "lyrics" === s &&
          ((P.cur && P.cur.id === t) || playIds([t], 0),
          setTimeout(() => {
            (openFull(), showLyrics(!0));
          }, 300)),
        "ring" === s && setTimeout(() => ringtoneSheet(e), 300),
        "pl" === s && setTimeout(() => pickPlaylist(t), 280),
        "edit" === s &&
          setTimeout(async () => {
            const t = await dialog(
              "EDIT TRACK",
              [
                { label: "Title", value: e.title },
                { label: "Artist", value: e.artist },
                { label: "Album", value: e.album || "" },
              ],
              "Save",
            );
            t &&
              ((e.title = t[0] || e.title),
              (e.artist = t[1]),
              (e.album = t[2]),
              saveLib(),
              renderLibrary(),
              (updatePlayerUI.key = ""),
              updatePlayerUI(),
              pushMedia(),
              prefs.tags && /\.m4a$/.test(e.file) && tagMp4(e).catch((t) => log("retag", t.message)));
          }, 280),
        "del" === s &&
          setTimeout(async () => {
            (await dialog("DELETE TRACK", null, "Delete", `Delete "${e.title}" from this phone?`)) &&
              deleteSong(t);
          }, 280));
    },
  );
}
function resultMenu(t) {
  (reg(t),
    openSheet(
      sheetHead(t) +
        opt("dlplay", ICON.dl.replace('class="i" ', ""), "Download & play", "Saves to your library") +
        opt("stream", ICON.stream, "Stream now", "Play without saving") +
        opt("dl", ICON.dl.replace('class="i" ', ""), "Download only") +
        (P.cur ? opt("next", ICON.next, "Stream next") : "") +
        opt("radio", ICON.stream, "Start radio") +
        opt("artist", ICON.search, "Go to artist") +
        (t.albumId ? opt("album", ICON.plist, "Go to album") : ""),
      (e) => {
        ("dlplay" === e && (enqueue(t, { play: !0, front: !0 }), toast("Downloading · will play when ready")),
          "dl" === e && enqueue(t, {}),
          "stream" === e && playList([Object.assign({}, t)], 0, "STREAM"),
          "next" === e && playNext(Object.assign({}, t)),
          "radio" === e && startRadio(t),
          "artist" === e && goToArtist(t),
          "album" === e && (closeFull(), openAlbum(t.albumId)));
      },
    ));
}
(segInit("#discSeg", (t) => {
  ((discMode = t.dataset.d), renderDiscover());
}),
  ($("#ccSel").onchange = () => {
    ((prefs.chartCc = $("#ccSel").value), savePrefs(), (discLoaded.charts = null), renderDiscover());
  }),
  (window.renderDiscover = renderDiscover),
  $("#discOut").addEventListener("click", (t) => {
    const e = t.target.closest("[data-radio]");
    if (e) {
      const t = inLib(e.dataset.radio);
      return void (t && startRadio(t));
    }
    onItemsClick(t, () => discShelves);
  }));
const SMART = {
    "smart:liked": { name: "♥ Liked", ids: () => [...liked].filter(trackById).reverse() },
    "smart:recent": {
      name: "Recently added",
      ids: () =>
        allSongs()
          .filter((t) => t.added)
          .sort((t, e) => (e.added || 0) - (t.added || 0))
          .slice(0, 50)
          .map((t) => t.id),
    },
    "smart:played": {
      name: "Recently played",
      ids: () =>
        "function" == typeof recentPlayedIds
          ? recentPlayedIds(50)
          : allSongs()
              .filter((t) => t.lastPlayed)
              .sort((t, e) => e.lastPlayed - t.lastPlayed)
              .slice(0, 50)
              .map((t) => t.id),
    },
    "smart:most": {
      name: "Most played",
      ids: () =>
        allSongs()
          .filter((t) => t.plays > 0)
          .sort((t, e) => e.plays - t.plays)
          .slice(0, 50)
          .map((t) => t.id),
    },
    "smart:never": {
      name: "Downloaded, never played",
      ids: () => library.filter((t) => !t.plays && t.file).map((t) => t.id),
    },
  },
  plById = (t) =>
    SMART[t]
      ? { id: t, name: SMART[t].name, ids: SMART[t].ids(), smart: !0 }
      : playlists.find((e) => e.id === t);
function renderPlaylists() {}
async function resolveLink(t) {
  let e = parseLink(t);
  if (!e) throw new Error("bad link");
  if (("spotify-short" === e.kind && (e = await resolveSpotifyShort(e.url)), "spotify" === e.kind))
    return spotifyFetch(e.type, e.id);
  if ("ytlist" === e.kind) return getYtPlaylistAny(e.id);
  if ("ytmix" === e.kind) return ytMix(e.id, e.v);
  const s = t.match(/music\.youtube\.com\/browse\/(MPRE[\w-]+)/);
  if (s) return { tracks: (await getAlbumPage(s[1])).tracks };
  throw new Error("not a playlist link");
}
async function syncPlaylist(t, e) {
  if (!t.src) return 0;
  try {
    const s = await resolveLink(t.src);
    let a = 0;
    for (const e of s.tracks) {
      const s = e.id || "sp:" + (e.spotify || norm(e.artist + " " + e.title));
      (e.id && t.ids.includes(e.id)) ||
        (keyId[s] && t.ids.includes(keyId[s])) ||
        jobFor(s) ||
        (enqueue(
          {
            id: e.id || null,
            title: e.title,
            artist: e.artist,
            durSec: e.durSec,
            thumb: e.thumb,
            art: e.art,
            spotify: e.spotify,
            album: e.album,
          },
          { playlist: t.id },
        ),
        a++);
    }
    return (
      (t.synced = Date.now()),
      savePl(),
      log("sync", t.name, "+" + a),
      (e || a) && toast(a ? `${t.name}: ${a} new song${a > 1 ? "s" : ""} queued` : `${t.name} is up to date`),
      a
    );
  } catch (s) {
    return (log("sync failed", t.name, s.message), e && toast("Sync failed: " + s.message), 0);
  }
}
async function autoSyncAll() {
  if (prefs.autoSync)
    for (const t of playlists)
      t.src && !1 !== t.autoSync && Date.now() - (t.synced || 0) > 216e5 && (await syncPlaylist(t, !1));
}
function swipeable(t, e, s) {
  let a = null,
    i = 0,
    l = 0,
    n = 0,
    o = null;
  (t.addEventListener(
    "touchstart",
    (t) => {
      prefs.swipe &&
        ((a = t.target.closest(".row")),
        a && !t.target.closest("button")
          ? ((i = t.touches[0].clientX), (l = t.touches[0].clientY), (n = 0), (o = null))
          : (a = null));
    },
    { passive: !0 },
  ),
    t.addEventListener(
      "touchmove",
      (t) => {
        if (!a) return;
        const e = t.touches[0].clientX - i,
          s = t.touches[0].clientY - l;
        (null === o &&
          (Math.abs(e) > 12 || Math.abs(s) > 12) &&
          (o = Math.abs(e) > 1.3 * Math.abs(s) ? "x" : "y"),
          "x" === o &&
            ((n = e),
            a.classList.add("sw"),
            (a.style.transform = `translateX(${n}px)`),
            a.classList.toggle("swr", n > 80),
            a.classList.toggle("swl", n < -80),
            t.cancelable && t.preventDefault()));
      },
      { passive: !1 },
    ),
    t.addEventListener("touchend", () => {
      if (!a) return;
      const t = a;
      ((a = null),
        t.classList.remove("sw", "swr", "swl"),
        t.classList.add("snap"),
        (t.style.transform = ""),
        setTimeout(() => t.classList.remove("snap"), 280),
        "x" === o && (n > 90 ? e(t) : n < -90 && s(t)));
    }));
}
function eqSheet() {
  const t = ENG.enhanced || "enhanced" === prefs.engine,
    e = EQ_FREQS.map(
      (t, e) =>
        `<div class="band"><b id="eqv${e}">${(+prefs.eq[e] || 0) > 0 ? "+" : ""}${+prefs.eq[e] || 0}</b><input type="range" min="-12" max="12" step="1" value="${+prefs.eq[e] || 0}" data-band="${e}"><span>${t >= 1e3 ? t / 1e3 + "k" : t}</span></div>`,
    ).join("");
  openSheet(
    `<div class="eqwrap">\n    <div class="row2"><div class="label" style="flex:1;margin:4px 0">Equalizer</div>${togHTML("eqOn", prefs.eqOn).replace("data-tog", "data-eqt")}</div>\n    ${t ? "" : '<p class="stat" style="color:var(--warn)">Compatibility mode is on, so the EQ and leveling are off. Turn on "Enhanced audio" in System to use them.</p>'}\n    <div class="chips wrap" id="eqPresets">${Object.keys(
      EQ_PRESETS,
    )
      .map(
        (t) =>
          `<button class="chip ${prefs.eqPreset === t ? "on" : ""}" data-preset="${esc(t)}">${esc(t)}</button>`,
      )
      .join(
        "",
      )}</div>\n    <div class="eqbands">${e}</div>\n    <div class="slrow"><label>Bass boost</label><input type="range" min="0" max="12" step="1" value="${+prefs.bass || 0}" id="bassR"><output id="bassO">+${+prefs.bass || 0} dB</output></div>\n    <div class="slrow"><label>Crossfade</label><input type="range" min="0" max="12" step="1" value="${+prefs.crossfade || 0}" id="xfR"><output id="xfO">${+prefs.crossfade ? prefs.crossfade + " s" : "off"}</output></div>\n    <div class="set" style="padding:8px 0"><div class="meta"><div class="t">Gapless playback</div><div class="s">Preload the next song for no pause between tracks</div></div>${togHTML("gapless", prefs.gapless).replace("data-tog", "data-eqt")}</div>\n    <div class="set" style="padding:8px 0"><div class="meta"><div class="t">Volume leveling</div><div class="s">Evens out loud and quiet songs</div></div>${togHTML("level", prefs.level).replace("data-tog", "data-eqt")}</div>\n    <div class="set" style="padding:8px 0"><div class="meta"><div class="t">Real visualizer</div><div class="s">Spectrum bars react to the actual audio</div></div>${togHTML("viz", prefs.viz).replace("data-tog", "data-eqt")}</div>\n    <p class="stat">EQ applies to saved songs. Streams play without effects.</p></div>`,
    () => !0,
  );
  const s = $("#sheet");
  ((s.oninput = (t) => {
    const e = t.target.closest("[data-band]");
    if (e) {
      const t = +e.dataset.band;
      ((prefs.eq[t] = +e.value),
        (prefs.eqPreset = "Custom"),
        (prefs.eqOn = !0),
        ($("#eqv" + t).textContent = (e.value > 0 ? "+" : "") + e.value),
        $$("#eqPresets .chip").forEach((t) => t.classList.remove("on")));
      const a = s.querySelector('[data-eqt="eqOn"]');
      (a && a.classList.add("on"), savePrefs(), ENG.applyEq());
    }
    ("bassR" === t.target.id &&
      ((prefs.bass = +t.target.value),
      (prefs.eqOn = !0),
      ($("#bassO").textContent = "+" + prefs.bass + " dB"),
      savePrefs(),
      ENG.applyEq()),
      "xfR" === t.target.id &&
        ((prefs.crossfade = +t.target.value),
        ($("#xfO").textContent = prefs.crossfade ? prefs.crossfade + " s" : "off"),
        savePrefs()));
  }),
    (s.onclick = (t) => {
      const e = t.target.closest("[data-preset]");
      if (e) {
        const t = e.dataset.preset;
        return (
          (prefs.eqPreset = t),
          (prefs.eq = EQ_PRESETS[t].slice()),
          (prefs.eqOn = "Flat" !== t || prefs.eqOn),
          savePrefs(),
          ENG.applyEq(),
          void eqSheet()
        );
      }
      const s = t.target.closest("[data-eqt]");
      if (s) {
        const t = s.dataset.eqt;
        ((prefs[t] = !prefs[t]),
          savePrefs(),
          s.classList.toggle("on", prefs[t]),
          "eqOn" === t && ENG.applyEq(),
          "level" === t && (ENG.applyLeveler(), ENG.renorm(P.cur)));
      }
    }));
}
function speedSheet() {
  openSheet(
    `<div class="eqwrap"><div class="label" style="margin:4px 0">Speed &amp; pitch</div>\n    <div class="chips wrap">${[
      ["0.75×", 0.75, !0],
      ["Normal", 1, !0],
      ["1.25×", 1.25, !0],
      ["1.5×", 1.5, !0],
      ["1.75×", 1.75, !0],
      ["2×", 2, !0],
      ["Slowed", 0.85, !1],
      ["Slowed + reverb feel", 0.8, !1],
      ["Sped up", 1.15, !1],
      ["Nightcore", 1.25, !1],
      ["Daycore", 0.9, !1],
      ["Vaporwave", 0.75, !1],
      ["Chipmunk", 1.5, !1],
    ]
      .map(
        ([t, e, s]) =>
          `<button class="chip ${Math.abs(prefs.speed - e) < 0.001 && !!prefs.keepPitch === s ? "on" : ""}" data-sp="${e}" data-kp="${s ? 1 : 0}">${t}</button>`,
      )
      .join(
        "",
      )}</div>\n    <div class="slrow"><label>Speed</label><input type="range" min="0.5" max="2" step="0.05" value="${prefs.speed}" id="spR"><output id="spO">${(+prefs.speed).toFixed(2)}×</output></div>\n    <div class="set" style="padding:8px 0"><div class="meta"><div class="t">Keep original pitch</div><div class="s">Off = pitch follows speed (nightcore / slowed effect)</div></div>${togHTML("keepPitch", prefs.keepPitch).replace("data-tog", "data-spt")}</div></div>`,
    () => !0,
  );
  const apply = () => {
    (savePrefs(), ENG.applyRateAll(), ($("#speedLbl").textContent = spdLabel()));
  };
  (($("#sheet").oninput = (t) => {
    "spR" === t.target.id &&
      ((prefs.speed = +t.target.value), ($("#spO").textContent = prefs.speed.toFixed(2) + "×"), apply());
  }),
    ($("#sheet").onclick = (t) => {
      const e = t.target.closest("[data-sp]");
      if (e)
        return (
          (prefs.speed = +e.dataset.sp),
          (prefs.keepPitch = "1" === e.dataset.kp),
          apply(),
          void speedSheet()
        );
      const s = t.target.closest("[data-spt]");
      s && ((prefs.keepPitch = !prefs.keepPitch), s.classList.toggle("on", prefs.keepPitch), apply());
    }));
}
function spdLabel() {
  const t = +(+prefs.speed || 1).toFixed(2);
  return (t % 1 == 0 ? t.toFixed(1) : String(t)) + "×";
}
(($("#libPlaylists").onclick = async (t) => {
  const e = t.target.closest("[data-open]");
  if (e) return ((openPl = e.dataset.open), renderPlaylists(), void ($("#v-library").scrollTop = 0));
  const s = openPl && plById(openPl),
    a = t.target.closest("[data-rmpl]");
  if (a && s)
    return (
      "smart:liked" === s.id
        ? toggleLike(a.dataset.rmpl)
        : s.smart || ((s.ids = s.ids.filter((t) => t !== a.dataset.rmpl)), savePl()),
      void renderPlaylists()
    );
  const i = t.target.closest("[data-menu]");
  if (i) return songMenu(i.dataset.menu);
  const l = t.target.closest("[data-pa]");
  if (l) {
    const t = l.dataset.pa,
      e = s ? "PLAYLIST · " + s.name.toUpperCase() : "";
    if (("back" === t && ((openPl = null), renderPlaylists()), "new" === t)) {
      const t = await dialog("NEW PLAYLIST", [{ label: "Playlist name" }], "Create");
      t && t[0] && (newPlaylist(t[0]), renderPlaylists());
    }
    return (
      s && "play" === t && ((prefs.shuffle = !1), savePrefs(), playIds(s.ids, 0, e)),
      s &&
        "shuf" === t &&
        ((prefs.shuffle = !0), savePrefs(), playIds(s.ids, Math.floor(Math.random() * s.ids.length), e)),
      void (
        s &&
        "menu" === t &&
        !s.smart &&
        openSheet(
          opt("rename", ICON.edit, "Rename playlist") +
            (s.src
              ? opt(
                  "sync",
                  ICON.retry.replace('class="i" ', ""),
                  "Sync now",
                  "Fetch new songs from the source",
                ) +
                opt(
                  "autosync",
                  ICON.clock.replace('class="i" ', ""),
                  !1 !== s.autoSync ? "Turn auto-sync off" : "Turn auto-sync on",
                )
              : "") +
            opt("dl", ICON.dl.replace('class="i" ', ""), "Download missing songs") +
            opt("del", ICON.trash, "Delete playlist", "Songs stay in your library", "danger"),
          (t) => {
            if (
              ("rename" === t &&
                setTimeout(async () => {
                  const t = await dialog("RENAME", [{ label: "Name", value: s.name }], "Save");
                  t && t[0] && ((s.name = t[0]), savePl(), renderPlaylists());
                }, 280),
              "sync" === t && syncPlaylist(s, !0),
              "autosync" === t &&
                ((s.autoSync = !1 === s.autoSync),
                savePl(),
                renderPlaylists(),
                toast("Auto-sync " + (s.autoSync ? "on" : "off"))),
              "dl" === t)
            ) {
              const t = s.ids.filter((t) => !inLib(t) && isDlId(t));
              (t.forEach((t) =>
                enqueue(Object.assign({ id: t, title: t }, songMeta[t] || {}), { playlist: s.id }),
              ),
                toast(t.length ? "Queued " + t.length : "Nothing missing"));
            }
            "del" === t &&
              setTimeout(async () => {
                (await dialog(
                  "DELETE PLAYLIST",
                  null,
                  "Delete",
                  `Delete "${s.name}"? Songs stay in your library.`,
                )) &&
                  ((playlists = playlists.filter((t) => t !== s)),
                  savePl(),
                  (openPl = null),
                  renderPlaylists());
              }, 280);
          },
        )
      )
    );
  }
  const n = t.target.closest("[data-lib]");
  if (n && s) {
    const t = s.ids.filter(trackById);
    ((prefs.shuffle = !1),
      savePrefs(),
      playIds(t, t.indexOf(n.dataset.lib), "PLAYLIST · " + s.name.toUpperCase()));
  }
}),
  swipeable(
    $("#library"),
    (t) => {
      const e = inLib(t.dataset.lib);
      e && addQueue(e);
    },
    (t) => {
      const e = inLib(t.dataset.lib);
      e && dialog("DELETE TRACK", null, "Delete", `Delete "${e.title}"?`).then((t) => t && deleteSong(e.id));
    },
  ),
  swipeable(
    $("#results"),
    (t) => {
      const e = results.find((e) => e.id === t.dataset.r);
      e && (enqueue(e, {}), toast("Downloading · " + e.title));
    },
    (t) => {
      const e = results.find((e) => e.id === t.dataset.r);
      e && playNext(Object.assign({}, e));
    },
  ),
  ($("#eqBtn").onclick = eqSheet),
  ($("#speedBtn").onclick = speedSheet));
const car = {
  on: !1,
  show(t) {
    ((this.on = t),
      $("#car").classList.toggle("show", t),
      hasNative && Native.keepScreen(t),
      t && this.update());
  },
  update() {
    if (!this.on) return;
    const t = P.cur;
    (($("#carTitle").textContent = t
      ? "function" != typeof ctitle5 || t.live || t.scanner
        ? t.title
        : ctitle5(t.title, t.artist) || t.title
      : "Nothing playing"),
      ($("#carArtist").textContent = (t && t.artist) || ""),
      ($("#carArt").innerHTML = t ? artHTML(t) : ""),
      ($("#carPlay").innerHTML = audio.paused ? ICON.play : ICON.pause),
      ($("#carLike").style.color = t && liked.has(t.id) ? "var(--mag)" : ""));
  },
};
(($("#carBtn").onclick = () => car.show(!0)),
  ($("#carExit").onclick = () => car.show(!1)),
  ($("#carPlay").onclick = toggle),
  ($("#carPrev").onclick = prev),
  ($("#carNext").onclick = () => next(!1)),
  ($("#carBack10").onclick = () => {
    audio.currentTime = Math.max(0, audio.currentTime - 10);
  }),
  ($("#carFwd10").onclick = () => {
    audio.currentTime = Math.min((audio.duration || 0) - 1, audio.currentTime + 10);
  }),
  ($("#carLike").onclick = () => P.cur && toggleLike(P.cur.id)),
  audio.addEventListener("timeupdate", () => {
    if (car.on) {
      const t = audio.duration || 0;
      $("#carProg").style.width = t ? (audio.currentTime / t) * 100 + "%" : 0;
    }
  }),
  (() => {
    let t = null;
    const e = $("#car");
    (e.addEventListener(
      "touchstart",
      (e) => {
        t = e.touches[0].clientX;
      },
      { passive: !0 },
    ),
      e.addEventListener(
        "touchend",
        (e) => {
          if (null == t) return;
          const s = e.changedTouches[0].clientX - t;
          ((t = null), Math.abs(s) > 100 && (s < 0 ? next(!1) : prev()));
        },
        { passive: !0 },
      ));
  })());
const THEMES = [
  ["cyber", "Cyberpunk", "0,240,255", "255,43,214"],
  ["synth", "Synthwave", "255,159,67", "255,56,163"],
  ["matrix", "Matrix", "57,255,136", "0,190,90"],
  ["ice", "Ice", "140,220,255", "90,140,255"],
  ["crimson", "Crimson", "255,59,92", "255,140,60"],
  ["gold", "Gold", "255,200,80", "255,140,40"],
  ["vapor", "Vapor", "120,255,230", "255,120,220"],
];
function applyTheme() {
  prefs.theme && "cyber" !== prefs.theme
    ? (document.body.dataset.theme = prefs.theme)
    : delete document.body.dataset.theme;
  const t = getComputedStyle(document.body).getPropertyValue("--bgc").trim();
  ((document.documentElement.style.background = t),
    stars.restart && stars.restart(),
    $("#full").classList.contains("open") && (spec.stop(), spec.start()),
    tint(P.cur));
}
let tintKey = "";
function tint(t) {
  const reset = () => document.body.style.removeProperty("--tint"),
    e = t && (t.thumb || t.art);
  if (!prefs.tint || !e) return ((tintKey = ""), reset());
  if (tintKey === e) return;
  tintKey = e;
  const s = new Image();
  ((s.onload = () => {
    try {
      const t = document.createElement("canvas");
      t.width = t.height = 24;
      const e = t.getContext("2d");
      e.drawImage(s, 0, 0, 24, 24);
      const a = e.getImageData(0, 0, 24, 24).data;
      let i = 0,
        l = 0,
        n = 0,
        o = 0;
      for (let t = 0; t < a.length; t += 4) {
        const e = a[t],
          s = a[t + 1],
          r = a[t + 2],
          d = Math.max(e, s, r),
          c = Math.min(e, s, r),
          p = d ? (d - c) / d : 0,
          u = p * p * (d / 255) + 0.02;
        ((i += e * u), (l += s * u), (n += r * u), (o += u));
      }
      ((i /= o), (l /= o), (n /= o));
      const r = 230 / (Math.max(i, l, n) || 1);
      document.body.style.setProperty(
        "--tint",
        `${Math.round(Math.min(255, i * r))},${Math.round(Math.min(255, l * r))},${Math.round(Math.min(255, n * r))}`,
      );
    } catch (t) {
      reset();
    }
  }),
    (s.onerror = reset),
    (s.src = e));
}
function ringtoneSheet(t) {
  const e = Math.max(5, t.durSec || 30);
  let s = Math.min(Math.max(0, Math.round(0.3 * e)), Math.max(0, e - 30)),
    a = Math.min(e, s + 30);
  (openSheet(
    `<div class="eqwrap"><div class="label" style="margin:4px 0">Ringtone maker</div>${sheetHead(t)}\n    <div class="slrow"><label>Start</label><input type="range" min="0" max="${e}" step="1" value="${s}" id="rgA"><output id="rgAo">${fmt(s)}</output></div>\n    <div class="slrow"><label>End</label><input type="range" min="0" max="${e}" step="1" value="${a}" id="rgB"><output id="rgBo">${fmt(a)}</output></div>\n    <p class="stat" id="rgLen" style="text-align:center">LENGTH ${a - s}s</p>\n    <div class="row2" style="justify-content:center;flex-wrap:wrap"><button class="btn ghost small" data-rg="preview">${ICON.play}Preview</button><button class="btn small" data-rg="set">Set as ringtone</button><button class="btn ghost small" data-rg="save">Save only</button></div>\n    <p class="stat" style="margin-top:10px">Saved to your phone's Ringtones folder. Nothing is re-encoded, so quality stays the same.</p></div>`,
    () => !0,
  ),
    ($("#sheet").oninput = (t) => {
      ("rgA" === t.target.id && ((s = +t.target.value), a <= s && (a = Math.min(e, s + 1))),
        "rgB" === t.target.id && ((a = +t.target.value), a <= s && (s = Math.max(0, a - 1))),
        ($("#rgA").value = s),
        ($("#rgB").value = a),
        ($("#rgAo").textContent = fmt(s)),
        ($("#rgBo").textContent = fmt(a)),
        ($("#rgLen").textContent = "LENGTH " + Math.max(0, a - s) + "s"));
    }),
    ($("#sheet").onclick = async (e) => {
      const i = e.target.closest("[data-rg]");
      if (!i) return;
      const l = i.dataset.rg;
      if ("preview" === l)
        return (
          (P.cur && P.cur.id === t.id) || (await playIds([t.id], 0)),
          void setTimeout(() => {
            ((audio.currentTime = s), audio.play());
            const stop = () => {
              audio.currentTime >= a ? audio.pause() : audio.paused || setTimeout(stop, 250);
            };
            setTimeout(stop, 300);
          }, 400)
        );
      if (!hasNative) return;
      if ("set" === l && !Native.canWriteSettings())
        return void (
          (await dialog(
            "ALLOW RINGTONE ACCESS",
            null,
            "Open settings",
            'Android needs you to allow Tunebox to "Modify system settings" so it can set ringtones. Turn it on, come back, and tap Set as ringtone again.',
          )) && Native.openIntent("android.settings.action.MANAGE_WRITE_SETTINGS", "package:com.tunebox.app")
        );
      if (!(await ensureStorage())) return;
      const n = Native.publicDir("Ringtones") || musicDir;
      Native.mkdirs(n);
      const o = /\.webm$/i.test(t.file) ? "webm" : "m4a",
        r = n + "/" + safeName("Tunebox - " + t.title) + "." + o;
      (Native.deleteFile(r), toast("Cutting ringtone…"), await sleep(50));
      const d = Native.trim(t.file, r, 1e3 * s, 1e3 * a);
      if ("ok" !== d) return (log("trim", d), void toast("Couldn't cut this file: " + d.slice(0, 80)));
      if ("save" === l) return (Native.scan(r), toast("Saved to Ringtones · " + t.title), void closeSheet());
      Native.setRingtone(r);
      const c = await pollResult("ringtone", 2e4);
      (closeSheet(),
        toast(
          "ok" === c
            ? "Ringtone set · " + t.title
            : "noperm" === c
              ? 'Permission missing — allow "Modify system settings"'
              : "Saved, but couldn't set automatically (" + (c || "timeout") + ")",
          3500,
        ));
    }));
}
async function backup() {
  const t =
    "function" == typeof backupData
      ? backupData()
      : {
          app: "tunebox",
          v: 3,
          at: new Date().toISOString(),
          library,
          playlists,
          liked: [...liked],
          prefs,
          stats: stats.S,
          keyId,
          lyrOffsets,
        };
  let e = musicDir;
  if (hasNative && (Native.storageOk() || (await ensureStorage()))) {
    const t = Native.publicDir("Download");
    t && (e = t);
  }
  const s = e + "/Tunebox-backup-" + new Date().toISOString().slice(0, 10) + ".json";
  writeText(s, JSON.stringify(t))
    ? (e !== musicDir && Native.scan(s),
      toast("Backup saved · " + s.split("/").slice(-2).join("/"), 4e3),
      log("backup", s))
    : toast("Backup failed");
}
async function restore() {
  if (!hasNative) return;
  Native.pickAny("*/*");
  const t = await pollResult("pick", 6e5);
  let e = [];
  try {
    e = JSON.parse(t || "[]");
  } catch (t) {}
  if (!e.length) return;
  const s = e[0],
    a = readText(s.path);
  let i;
  Native.deleteFile(s.path);
  try {
    i = JSON.parse(a);
  } catch (t) {
    return void toast("That isn't a Tunebox backup");
  }
  if (!i || "tunebox" !== i.app) return void toast("That isn't a Tunebox backup");
  window.__lastRestore = i;
  let l = 0;
  const n = [];
  for (const t of i.library || [])
    inLib(t.id) ||
      (fileExists(t.file) ? (library.push(t), l++) : /^[A-Za-z0-9_-]{11}$/.test(t.id) && n.push(t));
  for (const t of i.playlists || []) {
    const e = playlists.find((e) => e.id === t.id);
    e ? t.ids.forEach((t) => e.ids.includes(t) || e.ids.push(t)) : playlists.push(t);
  }
  ((i.liked || []).forEach((t) => liked.add(t)),
    saveLiked(),
    Object.assign(keyId, i.keyId || {}),
    save("keyId", keyId),
    Object.assign(lyrOffsets, i.lyrOffsets || {}),
    save("lyrOffsets", lyrOffsets),
    saveLib(),
    savePl(),
    renderLibrary(),
    renderPlaylists(),
    toast(`Restored ${l} songs · ${(i.playlists || []).length} playlists`, 3500),
    n.length &&
      (await dialog(
        "RE-DOWNLOAD SONGS",
        null,
        "Download",
        `${n.length} songs from the backup aren't on this phone. Download them again?`,
      )) &&
      n.forEach((t) =>
        enqueue(
          {
            id: t.id,
            title: t.title,
            artist: t.artist,
            album: t.album,
            durSec: t.durSec,
            thumb: ytThumb(t.id),
          },
          {},
        ),
      ));
}
function dupSheet() {
  const t = {};
  for (const e of library) {
    const s =
      norm(splitArtistTitle(e).title) + "|" + norm((e.artist || "").split(",")[0]).replace(/ topic$/, "");
    (t[s] = t[s] || []).push(e);
  }
  const e = Object.values(t).filter((t) => t.length > 1);
  e.length
    ? openSheet(
        `<div class="label" style="margin:4px 14px 10px">Duplicates <span class="r">${e.length} groups</span></div>` +
          e
            .map(
              (t) =>
                t
                  .map(
                    (t, e) =>
                      `<div class="row" style="margin:0 8px 4px">${artHTML(t)}<div class="meta"><div class="t">${esc(t.title)}</div><div class="s">${esc(t.artist || "")} · ${fmtBytes(t.size || 0)} · ${t.plays || 0} plays${0 === e ? " · KEEP" : ""}</div></div>${e ? `<button class="ib" data-o="del:${esc(t.id)}">${ICON.trash}</button>` : ""}</div>`,
                  )
                  .join("") + '<div style="height:8px"></div>',
            )
            .join("") +
          '<div style="padding:8px 14px"><button class="btn mag full" data-o="all">Delete all extra copies</button></div>',
        (t) => {
          if ("all" === t) {
            let t = 0;
            return (
              e.forEach((e) =>
                e.slice(1).forEach((e) => {
                  (deleteSong(e.id), t++);
                }),
              ),
              toast("Deleted " + t + " duplicates"),
              !1
            );
          }
          if (t.startsWith("del:")) return (deleteSong(t.slice(4)), dupSheet(), !0);
        },
      )
    : toast("No duplicates found");
}
async function moveToPublic() {
  if (!hasNative || !(await ensureStorage())) return;
  const t = publicMusicDir();
  if (!t || !Native.mkdirs(t)) return void toast("Can't access the Music folder");
  const e = library.filter((t) => t.file && 0 === t.file.indexOf(musicDir));
  if (!e.length) return void toast("All songs are already in the Music folder");
  if (
    !(await dialog(
      "MOVE SONGS",
      null,
      "Move",
      `Move ${e.length} songs to Music/Tunebox? Other music apps will see them, and they'll survive uninstalling Tunebox.`,
    ))
  )
    return;
  let s = 0;
  for (const a of e) {
    const i = a.file.split(".").pop(),
      l =
        t +
        "/" +
        safeName((a.artist ? a.artist.split(",")[0] + " - " : "") + a.title) +
        " [" +
        a.id +
        "]." +
        i;
    let n = Native.renameFile(a.file, l);
    (n ||
      Native.copyRange(a.file, 0, l, !1) !== Native.fileSize(a.file) ||
      (Native.deleteFile(a.file), (n = !0)),
      n && ((a.file = l), Native.scan(l), s++, s % 10 == 0 && saveLib()),
      s % 5 == 0 && toast(`Moving… ${s}/${e.length}`),
      await sleep(10));
  }
  (saveLib(),
    (prefs.saveTo = "public"),
    savePrefs(),
    renderSettings(),
    toast(`Moved ${s} songs to Music/Tunebox`));
}
function renderSettings() {
  (($("#setUi").innerHTML =
    `\n    <div class="themes">${THEMES.map(([t, e, s, a]) => `<button class="theme ${prefs.theme === t ? "on" : ""}" data-theme-k="${t}" style="background:linear-gradient(135deg,rgb(${s}),rgb(${a}))">${e}</button>`).join("")}</div>\n    <div class="set"><div class="meta"><div class="t">Visual effects</div><div class="s">Animated grid, particles, glitch & rotating rings</div></div>${togHTML("fx", "full" === prefs.fx)}</div>\n    <div class="set"><div class="meta"><div class="t">Album color tint</div><div class="s">Tint the player with the cover's colors</div></div>${togHTML("tint", prefs.tint)}</div>\n    <div class="set"><div class="meta"><div class="t">Swipe gestures</div><div class="s">Library: → queue, ← delete · Search: → download, ← play next</div></div>${togHTML("swipe", prefs.swipe)}</div>\n    <div class="set"><div class="meta"><div class="t">Search region</div><div class="s">Affects search results</div></div>\n      <select data-sel="gl">${["US", "GB", "CA", "AU", "IN", "DE", "FR", "BR", "MX", "JP", "KR", "PH", "ID", "NG", "ZA", "ES", "IT", "NL"].map((t) => `<option ${prefs.gl === t ? "selected" : ""}>${t}</option>`).join("")}</select></div>`),
    ($("#setAudio").innerHTML =
      `\n    <div class="set"><div class="meta"><div class="t">Enhanced audio</div><div class="s">Needed for EQ, leveling, crossfade and the real visualizer. Turn off if songs play silently.</div></div>${togHTML("engineT", "enhanced" === prefs.engine)}</div>\n    <div class="set"><div class="meta"><div class="t">Equalizer & effects</div><div class="s">${prefs.eqOn ? "EQ on · " + esc(prefs.eqPreset) : "EQ off"} · crossfade ${prefs.crossfade ? prefs.crossfade + "s" : "off"}</div></div><button class="btn small" id="openEq">Open</button></div>\n    <div class="set"><div class="meta"><div class="t">Speed & pitch</div><div class="s">${(+prefs.speed).toFixed(2)}× · pitch ${prefs.keepPitch ? "kept" : "shifted"}</div></div><button class="btn ghost small" id="openSpeed">Open</button></div>`),
    ($("#setLv").innerHTML =
      `\n    <div class="set"><div class="meta"><div class="t">Automatic lyrics</div><div class="s">Find synced lyrics (LRCLIB, then YouTube Music)</div></div>${togHTML("autoLyrics", prefs.autoLyrics)}</div>\n    <div class="set"><div class="meta"><div class="t">Save lyrics with downloads</div><div class="s">Stored offline and written into the song file</div></div>${togHTML("dlLyrics", prefs.dlLyrics)}</div>\n    <div class="set"><div class="meta"><div class="t">Video quality</div><div class="s">For video mode streaming and saving</div></div>\n      <select data-sel="videoQ">${[240, 360, 480, 720, 1080].map((t) => `<option value="${t}" ${+prefs.videoQ === t ? "selected" : ""}>${t}p</option>`).join("")}</select></div>`),
    ($("#setDl").innerHTML =
      `\n    <div class="set"><div class="meta"><div class="t">Audio quality</div><div class="s">High ≈ 128–160 kbps · Low ≈ 50–70 kbps (smaller files)</div></div>\n      <select data-sel="quality"><option value="high" ${"high" === prefs.quality ? "selected" : ""}>High</option><option value="medium" ${"medium" === prefs.quality ? "selected" : ""}>Medium</option><option value="low" ${"low" === prefs.quality ? "selected" : ""}>Low</option></select></div>\n    <div class="set"><div class="meta"><div class="t">Audio format</div><div class="s">M4A (AAC) plays everywhere and gets tags · Opus is smaller</div></div>\n      <select data-sel="fmt" onchange="save('fmtChosen23',true)"><option value="best" ${"best" === prefs.fmt ? "selected" : ""}>Best quality · Opus</option><option value="m4a" ${"opus" !== prefs.fmt && "best" !== prefs.fmt ? "selected" : ""}>M4A · AAC</option><option value="opus" ${"opus" === prefs.fmt ? "selected" : ""}>WEBM · Opus</option></select></div>\n    <div class="set"><div class="meta"><div class="t">Save to</div><div class="s">${"public" === prefs.saveTo ? "Music/Tunebox (visible to other apps)" : "App folder (removed if Tunebox is uninstalled)"}</div></div>\n      <select data-sel="saveTo"><option value="app" ${"public" !== prefs.saveTo ? "selected" : ""}>App folder</option><option value="public" ${"public" === prefs.saveTo ? "selected" : ""}>Music folder</option></select></div>\n    <div class="set"><div class="meta"><div class="t">Write tags & cover art</div><div class="s">Title, artist, album, artwork and lyrics inside M4A files</div></div>${togHTML("tags", prefs.tags)}</div>\n    <div class="set"><div class="meta"><div class="t">Wi-Fi only</div><div class="s">Hold downloads while on mobile data</div></div>${togHTML("wifiOnly", prefs.wifiOnly)}</div>\n    <div class="set"><div class="meta"><div class="t">Auto-sync playlists</div><div class="s">Imported YouTube/Spotify playlists fetch new songs every 6h</div></div>${togHTML("autoSync", prefs.autoSync)}</div>\n    <div class="set"><div class="meta"><div class="t">Save radio songs</div><div class="s">Download tracks as radio plays them</div></div>${togHTML("radioSave", prefs.radioSave)}</div>\n    <div class="set"><div class="meta"><div class="t">Parallel downloads</div><div class="s">More is faster, but may get rate-limited</div></div>\n      <select data-sel="parallel">${[1, 2, 3, 4].map((t) => `<option ${+prefs.parallel === t ? "selected" : ""}>${t}</option>`).join("")}</select></div>\n    <div class="set"><div class="meta"><div class="t">Backup sources</div><div class="s">Use Invidious / Piped servers if YouTube blocks a download</div></div>${togHTML("fallback", prefs.fallback)}</div>\n    <div class="set" style="display:block"><div class="t" style="font-size:15px">Custom Invidious servers</div><div class="field" style="height:42px;margin-top:6px"><input data-txt="invidious" placeholder="https://your.instance (optional)" value="${esc(prefs.invidious)}"></div></div>\n    <div class="set" style="display:block"><div class="t" style="font-size:15px">Piped API servers</div><div class="field" style="height:42px;margin-top:6px"><input data-txt="piped" value="${esc(prefs.piped)}"></div></div>\n    <div class="set"><div class="meta"><div class="t">Network test</div><div class="s">Checks YouTube, YT Music, Spotify, lyrics & backup servers</div></div><button class="btn small" id="netTest">Run</button></div>\n    <div class="set"><div class="meta"><div class="t">Reset YouTube session</div><div class="s">Try this if searches or downloads keep failing</div></div><button class="btn ghost small" id="resetYt">Reset</button></div>`),
    ($("#setTools").innerHTML =
      `\n    <div class="set"><div class="meta"><div class="t">Backup</div><div class="s">Library, playlists, likes & stats → Download folder</div></div><button class="btn small" data-tool="backup">Backup</button></div>\n    <div class="set"><div class="meta"><div class="t">Restore</div><div class="s">From a Tunebox backup file</div></div><button class="btn ghost small" data-tool="restore">Restore</button></div>\n    <div class="set"><div class="meta"><div class="t">Find duplicates</div><div class="s">Same song saved more than once</div></div><button class="btn ghost small" data-tool="dups">Scan</button></div>\n    <div class="set"><div class="meta"><div class="t">Move songs to Music folder</div><div class="s">Make existing downloads visible to other apps</div></div><button class="btn ghost small" data-tool="move">Move</button></div>\n    <div class="set"><div class="meta"><div class="t">Retag library</div><div class="s">Write tags, cover & lyrics into existing M4A files</div></div><button class="btn ghost small" data-tool="retag">Run</button></div>\n    <div class="set"><div class="meta"><div class="t">Home-screen widget</div><div class="s">Long-press your home screen → Widgets → Tunebox</div></div></div>\n    <div class="set"><div class="meta"><div class="t">Sync playlists now</div><div class="s">${playlists.filter((t) => t.src).length} linked playlists</div></div><button class="btn ghost small" data-tool="sync">Sync</button></div>`),
    updateStorage(),
    ($("#log").textContent = logLines.slice(-150).join("\n") || "No activity yet."));
}
function onPlayerUI(t) {
  ($("#full").classList.toggle("live", !(!t || !t.live)),
    $("#full").classList.toggle("scan", !(!t || !t.direct)),
    t && t.live && (($("#tDur").textContent = "LIVE"), ($("#tCur").textContent = "● ON AIR")),
    $("#likeBtn").classList.toggle("on", !(!t || !(t.live ? isFav(t.uuid) : liked.has(t.id)))),
    ($("#speedLbl").textContent = spdLabel()),
    $("#speedBtn").classList.toggle("on", Math.abs(prefs.speed - 1) > 0.001),
    $("#eqBtn").classList.toggle("on", !!prefs.eqOn),
    $("#radioBtn").classList.toggle("on", !!P.radio),
    car.update(),
    tint(t));
}
function onFullOpen() {
  (prefs.autoLyrics && P.cur && lyr.load(P.cur), video.on && video.sync());
}
($("#v-settings").addEventListener("click", async (t) => {
  const e = t.target.closest("[data-theme-k]");
  if (e)
    return (
      (prefs.theme = e.dataset.themeK),
      savePrefs(),
      applyTheme(),
      void $$(".theme").forEach((t) => t.classList.toggle("on", t === e))
    );
  const s = t.target.closest("[data-tog]");
  if (s) {
    const t = s.dataset.tog;
    if ("engineT" === t)
      return (
        (prefs.engine = "enhanced" === prefs.engine ? "basic" : "enhanced"),
        (prefs.engineT = void 0),
        delete prefs.engineT,
        savePrefs(),
        void (
          (await dialog(
            "RESTART AUDIO",
            null,
            "Restart now",
            "The audio engine changes after Tunebox reloads. Reload now? (Playback will stop.)",
          )) && location.reload()
        )
      );
    ("tint" === t && tint(P.cur), "wifiOnly" === t && pump());
  }
  ("openEq" === t.target.id && eqSheet(),
    "openSpeed" === t.target.id && speedSheet(),
    "resetYt" === t.target.id &&
      (resetYtjs(), (playerOrder = ALL_PLAYERS.slice()), save("playerOrder3", playerOrder)));
  const a = t.target.closest("[data-tool]");
  if (a) {
    const t = a.dataset.tool;
    if (
      ("backup" === t && backup(),
      "restore" === t && restore(),
      "dups" === t && dupSheet(),
      "move" === t && moveToPublic(),
      "sync" === t)
    )
      for (const t of playlists) t.src && (await syncPlaylist(t, !0));
    if ("retag" === t) {
      const t = library.filter((t) => /\.m4a$/i.test(t.file));
      toast("Retagging " + t.length + " songs…");
      let e = 0;
      for (const s of t) {
        let t = null;
        const a = readText(lyrPath(s.id));
        if (a)
          try {
            const e = JSON.parse(a);
            t = e.lrc || e.plain;
          } catch (t) {}
        try {
          (await tagMp4(s, t), e++);
        } catch (t) {
          log("retag", s.title, t.message);
        }
        await sleep(5);
      }
      toast("Tagged " + e + " songs");
    }
  }
}),
  $("#v-settings").addEventListener("change", (t) => {
    const e = t.target.closest("[data-sel]");
    e &&
      ("saveTo" === e.dataset.sel && "public" === e.value && ensureStorage(),
      "videoQ" === e.dataset.sel && ((prefs.videoQ = +e.value), savePrefs()),
      "saveTo" === e.dataset.sel && renderSettings());
  }),
  ($("#likeBtn").onclick = () => {
    if (P.cur)
      if (P.cur.direct) toast("Scanner calls can't be liked");
      else if (P.cur.live) {
        const t = P.cur.station || STN.get(P.cur.uuid);
        t && toggleFav(t);
      } else toggleLike(P.cur.id);
  }));
const _back = window.handleBack;
window.handleBack = () =>
  $("#vidWrap").classList.contains("big")
    ? $("#vidBig").click()
    : car.on
      ? car.show(!1)
      : $("#dlg").classList.contains("show") ||
          $("#sheet").classList.contains("show") ||
          $("#full").classList.contains("open")
        ? _back()
        : $("#page").classList.contains("show")
          ? pageBack()
          : _back();
const _show = show;
async function netTest() {
  (toast("Running network test…", 4e3), log("=== NETWORK TEST ==="));
  const ok = (t, e) => log("[OK] " + t + " · " + e),
    bad = (t, e) => log("[FAIL] " + t + " · " + e),
    t = [
      [
        "google",
        async () => {
          const t = await http("GET", "https://www.google.com/generate_204", { "User-Agent": WEB_UA });
          if (204 !== t.status && 200 !== t.status) throw new Error(describe(t));
          return "status " + t.status;
        },
      ],
      [
        "yt search",
        async () =>
          "OK " +
          parseWebSearch(await yt("search", { query: "test", params: "EgIQAfABAQ==" }, "WEB")).items.length +
          " results",
      ],
      [
        "ytmusic search",
        async () =>
          "OK " +
          parseMusicSearch(
            await yt("search", { query: "test", params: "EgWKAQIIAWoKEAoQAxAEEAkQBQ==" }, "MUSIC"),
          ).items.length +
          " results",
      ],
      ["charts", async () => "OK " + (await getCharts("ZZ")).length + " shelves"],
    ];
  for (const e of ALL_PLAYERS)
    t.push([
      "stream " + e,
      async () => {
        const t = e.startsWith("YTJS_")
          ? await viaYtjs("jNQXAC9IVRw", e.slice(5))
          : await viaInnertube("jNQXAC9IVRw", e);
        if (t.noAudio) throw new Error("no audio url");
        return "OK " + t.mime;
      },
    ]);
  (t.push([
    "lyrics (lrclib)",
    async () => {
      const t = await lrclib({ title: "Blinding Lights", artist: "The Weeknd", durSec: 200 });
      if (!t) throw new Error("no result");
      return "OK " + (t.syncedLyrics ? "synced" : "plain");
    },
  ]),
    t.push([
      "spotify",
      async () => {
        const t = await http("GET", "https://open.spotify.com/embed/track/4cOdK2wGLETKBW3PvgPWqT", {
          "User-Agent": WEB_UA,
          "Accept-Encoding": "gzip",
        });
        if (200 !== t.status) throw new Error(describe(t));
        return "OK " + (t.body.includes("__NEXT_DATA__") ? "data found" : "no data block");
      },
    ]));
  let e = 0;
  for (const [s, a] of t)
    try {
      (ok(s, await a()), e++);
    } catch (t) {
      bad(s, t.message);
    }
  (log("=== " + e + "/" + t.length + " passed ==="),
    ($("#log").textContent = logLines.slice(-150).join("\n")),
    ($("#log").scrollTop = $("#log").scrollHeight),
    toast(e + "/" + t.length + " checks passed — details in the log below", 4e3));
}
($$("nav button").forEach((t) =>
  t.addEventListener("click", () => {
    ("discover" !== t.dataset.v || discLoaded[discMode] || renderDiscover(),
      "library" === t.dataset.v && "stats" === libMode && renderStats(),
      setTimeout(() => dispatchEvent(new Event("resize")), 30));
  }),
),
  (async function boot() {
    "loading" === document.readyState &&
      (await new Promise((t) => document.addEventListener("DOMContentLoaded", t, { once: !0 })));
    const t = prefs.fastBoot || prefs.calm || "full" !== prefs.fx,
      step = async (e, s) => {
        const a = $("#bootBar"),
          i = $("#bootLn"),
          l = $("#bootPct"),
          n = $("#bootArc");
        (i && (i.textContent = s),
          a && (a.style.width = e + "%"),
          l && (l.textContent = e + "%"),
          n && (n.style.strokeDashoffset = 339.3 * (1 - e / 100)),
          await sleep(t ? 20 : 60));
      };
    (await step(12, "Applying your theme"),
      applyTheme(),
      applyFx(),
      await step(34, "Loading library · " + library.length + (1 === library.length ? " song" : " songs")),
      renderHistory(),
      renderLibrary(),
      renderTransfers(),
      updateBadges(),
      updatePlayerUI(),
      ($("#results").innerHTML =
        '<div class="empty"><div class="orb"></div><div class="big">Awaiting input</div>Search for any song, or paste a YouTube / Spotify link.<br>Tap a result to stream it or save it for offline play.</div>'),
      await step(58, "Starting audio engine"),
      await step(80, "Connecting to YouTube"),
      await step(100, "Ready"),
      await sleep(t ? 0 : 180),
      $("#boot").classList.add("gone"),
      document.body.classList.remove("booting"),
      setTimeout(() => {
        const t = $("#boot");
        t && t.remove();
      }, 900),
      log(
        "boot v3 · music dir",
        musicDir,
        hasNative ? "sdk " + Native.sdk() : "no native",
        "· engine " + prefs.engine,
      ),
      jobs.some((t) => "queued" === t.state) &&
        (toast("Resuming " + jobs.filter((t) => "queued" === t.state).length + " downloads"), pump()),
      window.onShared(),
      setTimeout(
        () =>
          (window.requestIdleCallback || ((t) => setTimeout(t, 1)))(
            () => loadYtjsScript().catch((t) => log(t.message)),
            { timeout: 4e3 },
          ),
        4e3,
      ),
      setTimeout(autoSyncAll, 15e3),
      setInterval(autoSyncAll, 36e5),
      addEventListener("pagehide", () => stats.flush()));
  })(),
  ($("#moreBtn").onclick = () => {
    const t = P.cur;
    if (!t) return;
    const e = $("#sleepLbl").textContent;
    openSheet(
      sheetHead(t) +
        opt(
          "speed",
          ICON.clock.replace('class="i" ', ""),
          "Speed & pitch",
          spdLabel() + (prefs.keepPitch ? "" : " · pitch shifted"),
        ) +
        opt("sleep", ICON.clock.replace('class="i" ', ""), "Sleep timer", "Sleep" === e ? "Off" : e) +
        (t.live || t.direct ? "" : opt("radio", ICON.stream, "Start radio", "Endless mix like this song")) +
        (t.file ? opt("pl", ICON.plist, "Add to playlist") : "") +
        (t.file || t.live || t.direct
          ? ""
          : opt("save", ICON.dl.replace('class="i" ', ""), "Save to library", "Download this song")) +
        (t.live || t.direct ? "" : opt("artist", ICON.search, "Go to artist")) +
        (t.direct && SC.on ? opt("stopscan", ICON.close, "Stop scanning") : "") +
        opt("car", ICON.queue, "Car mode", "Big buttons, screen stays on") +
        opt("song", ICON.more, t.live ? "Station options" : "Song options"),
      (e) => {
        ("speed" === e && setTimeout(speedSheet, 280),
          "sleep" === e && setTimeout(sleepSheet, 280),
          "radio" === e && startRadio(t),
          "pl" === e && setTimeout(() => pickPlaylist(t.id), 280),
          "save" === e && (enqueue(t, {}), toast("Downloading · " + t.title)),
          "artist" === e && goToArtist(t),
          "car" === e && car.show(!0),
          "stopscan" === e && scanStop(),
          "song" === e && setTimeout(() => $("#fullMore").click(), 280));
      },
    );
  }));
