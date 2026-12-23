const $ = (e) => document.querySelector(e),
  $$ = (e) => Array.from(document.querySelectorAll(e)),
  esc = (e) =>
    String(e ?? "").replace(
      /[&<>"']/g,
      (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e],
    ),
  sleep = (e) => new Promise((t) => setTimeout(t, e)),
  hasNative = void 0 !== window.Native,
  fmt = (e) => {
    e = Math.max(0, Math.floor(e || 0));
    const t = Math.floor(e / 3600),
      r = Math.floor((e % 3600) / 60),
      s = String(e % 60).padStart(2, "0");
    return t ? t + ":" + String(r).padStart(2, "0") + ":" + s : r + ":" + s;
  },
  parseDur = (e) => {
    if (!e) return 0;
    if ("number" == typeof e) return e;
    const t = String(e).trim().split(":").map(Number);
    return t.some(isNaN) ? 0 : t.reduce((e, t) => 60 * e + t, 0);
  },
  fmtBytes = (e) =>
    e > 1e9
      ? (e / 1e9).toFixed(2) + " GB"
      : e > 1e6
        ? (e / 1e6).toFixed(1) + " MB"
        : Math.round(e / 1e3) + " KB",
  hue = (e) => {
    let t = 0;
    for (const r of String(e)) t = (31 * t + r.charCodeAt(0)) % 360;
    return t;
  },
  initials = (e) =>
    (
      String(e || "?")
        .replace(/[^\p{L}\p{N} ]/gu, "")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((e) => e[0])
        .join("") || "♪"
    ).toUpperCase(),
  uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
  CACHE_KEYS = [
    [
      "crowd29",
      "songinfo41",
      "flvoices42",
      "log",
      "invCache",
      "geoCache",
      "djChat30",
      "streamHealth",
      "artistIds",
      "fltts42",
    ],
    ["mx35", "daylist35", "dweekly35", "mfy34", "newrel32", "fresh22", "endless25", "djMem33", "trx19"],
  ],
  STORE = { full: !1, freed: 0, memory: !1, notes: [] };
function freeCaches(e, t) {
  let r = 0;
  for (const s of CACHE_KEYS[t] || [])
    try {
      const t = e.getItem(s);
      null != t && ((r += t.length), e.removeItem(s));
    } catch (e) {}
  return (
    (STORE.freed += r),
    r && STORE.notes.push("storage full: freed " + Math.round(r / 1024) + " KB of caches (stage " + t + ")"),
    r
  );
}
const LS0 = (() => {
    let e = null;
    try {
      ((e = window.localStorage), e.getItem("prefs"));
    } catch (t) {
      e = null;
    }
    if (!e) return null;
    const canWrite = () => {
      try {
        return (e.setItem("__t", "1"), e.removeItem("__t"), !0);
      } catch (e) {
        return !1;
      }
    };
    return (
      canWrite() || (freeCaches(e, 0), canWrite() || (freeCaches(e, 1), canWrite() || (STORE.full = !0))),
      e
    );
  })(),
  FS0 = (() => {
    try {
      if (!(window.Native && Native.musicDir && Native.readText && Native.writeText)) return null;
      const e = String(Native.musicDir() || "").replace(/[\\/]+$/, "");
      if (!e) return null;
      const t = e + "/.tunebox-data";
      (Native.mkdirs(t + "/data"), Native.mkdirs(t + "/cache"));
      const r = t + "/data/.probe";
      return Native.writeText(r, "ok", !1) && "ok" === Native.readText(r) ? (Native.deleteFile(r), t) : null;
    } catch (e) {
      return null;
    }
  })(),
  isCacheKey = (e) => CACHE_KEYS[0].includes(e) || CACHE_KEYS[1].includes(e),
  fsPath0 = (e) =>
    FS0 + (isCacheKey(e) ? "/cache/" : "/data/") + String(e).replace(/[^\w.-]/g, "_") + ".json",
  FSTORE = { mem: new Map(), dirty: new Set(), t: null, writes: 0, fails: 0, migrated: 0 };
function fsWrite0(e) {
  const t = FSTORE.mem.get(e),
    r = fsPath0(e);
  try {
    if (null == t) return (Native.deleteFile(r), !0);
    const e = r + ".tmp";
    if (!Native.writeText(e, t, !1) || Native.fileSize(e) < 0) throw new Error("write failed");
    if (!Native.renameFile(e, r) && (Native.deleteFile(r), !Native.renameFile(e, r))) {
      if (!Native.writeText(r, t, !1)) throw new Error("rename failed");
      Native.deleteFile(e);
    }
    return (FSTORE.writes++, !0);
  } catch (t) {
    FSTORE.fails++;
    try {
      Native.deleteFile(r);
    } catch (e) {}
    return (STORE.notes.push("file save failed: " + e + " (" + t.message + ")"), !1);
  }
}
function fsFlush0() {
  // drain v81's coalesced saves into the store first, so nothing queued is left out of this disk write
  try {
    "undefined" != typeof SAVE81 && SAVE81.q.size && flushSaves81();
  } catch (e) {}
  (clearTimeout(FSTORE.t), (FSTORE.t = null));
  const e = [...FSTORE.dirty];
  (FSTORE.dirty.clear(), e.forEach(fsWrite0));
}
const store = (() => {
  if (!FS0) {
    if (LS0) return LS0;
    STORE.memory = !0;
    const e = {};
    return {
      getItem: (t) => (t in e ? e[t] : null),
      setItem: (t, r) => {
        e[t] = String(r);
      },
      removeItem: (t) => {
        delete e[t];
      },
      key: (t) => Object.keys(e)[t],
      get length() {
        return Object.keys(e).length;
      },
    };
  }
  STORE.files = FS0;
  const lsGet = (e) => {
      try {
        return LS0 ? LS0.getItem(e) : null;
      } catch (e) {
        return null;
      }
    },
    sched = () => {
      FSTORE.t || (FSTORE.t = setTimeout(fsFlush0, 400));
    };
  return {
    files: !0,
    getItem: (e) => {
      if (FSTORE.mem.has(e)) return FSTORE.mem.get(e);
      let t = null;
      try {
        t = Native.readText(fsPath0(e));
      } catch (e) {
        t = null;
      }
      return (null != t && "" !== t) || ((t = lsGet(e)), null == t)
        ? (null != t && FSTORE.mem.set(e, t), t)
        : (FSTORE.mem.set(e, t), FSTORE.dirty.add(e), FSTORE.migrated++, sched(), t);
    },
    setItem(e, t) {
      if (((t = String(t)), FSTORE.mem.set(e, t), FSTORE.dirty.add(e), sched(), LS0))
        if (isCacheKey(e))
          try {
            LS0.removeItem(e);
          } catch (e) {}
        else
          try {
            LS0.setItem(e, t);
          } catch (t) {
            try {
              LS0.removeItem(e);
            } catch (e) {}
          }
    },
    removeItem(e) {
      if ((FSTORE.mem.set(e, null), FSTORE.dirty.add(e), sched(), LS0))
        try {
          LS0.removeItem(e);
        } catch (e) {}
    },
    key(e) {
      return this._keys()[e];
    },
    get length() {
      return this._keys().length;
    },
    _keys() {
      const e = new Set([...FSTORE.mem.keys()].filter((e) => null != FSTORE.mem.get(e)));
      if (LS0) for (let t = 0; t < LS0.length; t++) e.add(LS0.key(t));
      return [...e];
    },
    flush: fsFlush0,
  };
})();
FS0 &&
  (addEventListener("pagehide", fsFlush0),
  document.addEventListener("visibilitychange", () => {
    document.hidden && fsFlush0();
  }),
  addEventListener("beforeunload", fsFlush0));
// v81: big user-data keys are coalesced — repeated save() calls within a short window cost one
// JSON.stringify + write. Pending writes are flushed before any load() of a pending key, and
// synchronously on pagehide / hidden / beforeunload / freeze; while hidden, saves are immediate.
const SAVE81 = {
  lazy: new Set(["library", "playlists", "songMeta", "liked", "session", "prefs", "libMissing", "recentIds"]),
  q: new Map(),
  t: 0,
  sync: !1,
  ms: 300,
  writes: 0,
  merged: 0,
};
function flushSaves81() {
  (clearTimeout(SAVE81.t), (SAVE81.t = 0));
  if (!SAVE81.q.size) return;
  const e = [...SAVE81.q];
  SAVE81.q.clear();
  for (const [t, r] of e) saveNow81(t, r);
}
const hide81 = () => {
    ((SAVE81.sync = !0), flushSaves81());
  },
  show81 = () => {
    SAVE81.sync = !1;
  };
(addEventListener("pagehide", hide81),
  addEventListener("beforeunload", hide81),
  addEventListener("pageshow", show81),
  document.addEventListener("freeze", hide81),
  document.addEventListener("visibilitychange", () => (document.hidden ? hide81() : show81())));
const load = (e, t) => {
  SAVE81.q.has(e) && flushSaves81();
  let r = null;
  try {
    r = store.getItem(e);
    return null == r ? t : JSON.parse(r);
  } catch (s) {
    if (store.files && null != r) {
      try {
        Native.writeText(fsPath0(e) + ".bad-" + Date.now(), r, !1);
      } catch (s) {}
      STORE.notes.push("unreadable saved data: " + e + " (kept a copy)");
      try {
        const s = LS0 && !isCacheKey(e) ? LS0.getItem(e) : null;
        if (null != s && s !== r) {
          const n = JSON.parse(s);
          return (FSTORE.mem.set(e, s), FSTORE.dirty.add(e), n);
        }
      } catch (s) {}
    }
    return t;
  }
};
function budget44(e, t) {
  let r = JSON.stringify(e).length;
  if (r <= t) return e;
  const s = Object.keys(e).sort((t, r) => ((e[t] && e[t].at) || 0) - ((e[r] && e[r].at) || 0));
  for (const n of s) {
    if (r <= t) break;
    ((r -= JSON.stringify(e[n]).length + n.length + 4), delete e[n]);
  }
  return e;
}
function saveNow81(e, t) {
  SAVE81.writes++;
  const r = JSON.stringify(t);
    try {
      return (store.setItem(e, r), (STORE.full = !1), !0);
    } catch (e) {}
    if (store.files) return !0;
    for (const t of [0, 1])
      if (!CACHE_KEYS[t].includes(e)) {
        freeCaches(store, t);
        try {
          return (store.setItem(e, r), !0);
        } catch (e) {}
      }
    if (!CACHE_KEYS[0].includes(e) && !CACHE_KEYS[1].includes(e)) {
      STORE.full = !0;
      try {
        log("storage full: couldn't save " + e);
      } catch (e) {}
    }
    return !1;
}
const save = (e, t) => {
    if (SAVE81.lazy.has(e) && !SAVE81.sync && !document.hidden) {
      return (
        SAVE81.q.has(e) && SAVE81.merged++,
        SAVE81.q.set(e, t),
        SAVE81.t || (SAVE81.t = setTimeout(flushSaves81, SAVE81.ms)),
        !0
      );
    }
    return (SAVE81.q.delete(e), saveNow81(e, t));
  },
  ICON = {
    play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>',
    dl: '<svg class="i" viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>',
    check:
      '<svg class="i" viewBox="0 0 24 24"><path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>',
    retry:
      '<svg class="i" viewBox="0 0 24 24"><path d="M17.65 6.35A7.96 7.96 0 0012 4a8 8 0 108 8h-2a6 6 0 11-1.76-4.24L13 11h7V4l-2.35 2.35z"/></svg>',
    clock:
      '<svg class="i" viewBox="0 0 24 24"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 18a8 8 0 110-16 8 8 0 010 16zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>',
    more: '<svg viewBox="0 0 24 24"><path d="M12 8a2 2 0 100-4 2 2 0 000 4zm0 2a2 2 0 100 4 2 2 0 000-4zm0 6a2 2 0 100 4 2 2 0 000-4z"/></svg>',
    repeat:
      '<svg viewBox="0 0 24 24"><path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/></svg>',
    repeat1:
      '<svg viewBox="0 0 24 24"><path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z"/></svg>',
    trash:
      '<svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8a2 2 0 002-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M4 10h12v2H4zm0-4h12v2H4zm0 8h8v2H4zm10 0v6l5-3z"/></svg>',
    queue:
      '<svg viewBox="0 0 24 24"><path d="M15 6H3v2h12V6zm0 4H3v2h12v-2zM3 16h8v-2H3v2zM17 6v8.18A3 3 0 1019 17V8h3V6h-5z"/></svg>',
    plist:
      '<svg viewBox="0 0 24 24"><path d="M14 10H2v2h12v-2zm0-4H2v2h12V6zm4 8v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zM2 16h8v-2H2v2z"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>',
    stream:
      '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 00-9 9v7a2 2 0 002 2h3v-8H5v-1a7 7 0 0114 0v1h-3v8h3a2 2 0 002-2v-7a9 9 0 00-9-9z"/></svg>',
    hist: '<svg viewBox="0 0 24 24"><path d="M13 3a9 9 0 00-9 9H1l3.89 3.89.07.14L9 12H6a7 7 0 112.05 4.95l-1.42 1.42A9 9 0 1013 3zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/></svg>',
    search:
      '<svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>',
    close:
      '<svg viewBox="0 0 24 24"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>',
    back: '<svg viewBox="0 0 24 24" style="width:18px;height:18px"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>',
    add: '<svg viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>',
    remove: '<svg viewBox="0 0 24 24"><path d="M19 13H5v-2h14v2z"/></svg>',
  },
  logLines = load("log", []);
function log(...e) {
  const t =
    new Date().toLocaleTimeString() +
    " " +
    e.map((e) => ("string" == typeof e ? e : JSON.stringify(e))).join(" ");
  (logLines.push(t),
    logLines.length > 400 && logLines.splice(0, logLines.length - 400),
    clearTimeout(log.t),
    (log.t = setTimeout(() => save("log", logLines.slice(-200)), 1500)));
}
let toastT,
  toastHold = 0,
  toastNext = null,
  toastNextT = null;
function toast(e, t) {
  const r = Date.now();
  if (r < toastHold)
    return (
      (toastNext = [e, t]),
      clearTimeout(toastNextT),
      void (toastNextT = setTimeout(
        () => {
          const e = toastNext;
          ((toastNext = null), e && toast(e[0], e[1]));
        },
        toastHold - r + 30,
      ))
    );
  const s = $("#toast");
  ((s.textContent = e),
    s.classList.add("show"),
    (toastHold = (t || 2600) >= 4e3 ? r + 2500 : 0),
    clearTimeout(toastT),
    (toastT = setTimeout(() => s.classList.remove("show"), t || 2600)));
}
const prefs = Object.assign(
    {
      fx: "full",
      fmt: "m4a",
      quality: "high",
      parallel: 2,
      fallback: !0,
      gl: "US",
      shuffle: !1,
      repeat: 0,
      srcMode: "music",
      theme: "cyber",
      tint: !0,
      invidious: "",
      piped: "https://pipedapi.kavin.rocks, https://api.piped.private.coffee, https://pipedapi.adminforge.de",
      engine: "enhanced",
      eqOn: !1,
      eqPreset: "Flat",
      eq: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      bass: 0,
      crossfade: 0,
      gapless: !0,
      speed: 1,
      keepPitch: !0,
      level: !0,
      viz: !0,
      autoLyrics: !0,
      dlLyrics: !0,
      videoQ: 480,
      wifiOnly: !1,
      saveTo: "app",
      tags: !0,
      radioSave: !1,
      autoSync: !0,
      swipe: !0,
    },
    load("prefs", {}),
  ),
  savePrefs = () => save("prefs", prefs),
  VT = [];
let vtTimer = 0;
function vtRun() {
  const e = performance.now();
  for (const t of VT)
    if (e >= t.next) {
      t.next = e + t.ms;
      try {
        t.fn();
      } catch (e) {
        log("timer", e.message);
      }
    }
}
function vInterval(e, t) {
  (VT.push({ fn: e, ms: t, next: performance.now() + t }),
    vtTimer || document.hidden || (vtTimer = setInterval(vtRun, 100)));
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) (clearInterval(vtTimer), (vtTimer = 0));
  else if (!vtTimer && VT.length) {
    const e = performance.now();
    (VT.forEach((t) => (t.next = Math.min(t.next, e + 50))), (vtTimer = setInterval(vtRun, 100)));
  }
});
let reqSeq = 0;
const NWAIT = new Map();
let NPUSH = !1;
function http(e, t, r, s, n, i, o) {
  if (!hasNative) return Promise.resolve({ status: -1, body: "Native bridge missing" });
  const a = "r" + ++reqSeq + "_" + Date.now(),
    l = Object.entries(r || {})
      .map(([e, t]) => e + ": " + t)
      .join("\n");
  return (
    Native.start(a, e, t, l, s || "", n || "", !!i),
    new Promise((e) => {
      let t = 15,
        r = 0,
        s = !1;
      const tick = () => {
        if (s) return;
        clearTimeout(r);
        const i = Native.poll(a);
        if (null == i) {
          if (o) {
            const e = Native.progress(a);
            e && o(+e);
          }
          return (
            (t = NPUSH ? (o ? 250 : 1e3) : Math.min(n ? 200 : 120, t + 10)),
            NWAIT.set(a, tick),
            void (r = setTimeout(tick, t))
          );
        }
        ((s = !0), NWAIT.delete(a));
        const l = i.indexOf("\n"),
          c = +i.slice(0, l);
        let u = i.slice(l + 1),
          v = { ctype: "", enc: "", url: "" };
        if (-1 !== c) {
          const e = u.indexOf("\n"),
            t = (e < 0 ? u : u.slice(0, e)).split("|");
          ((v = {
            ctype: "null" === t[0] ? "" : t[0],
            enc: "null" === t[1] ? "" : t[1],
            url: t.slice(2).join("|"),
          }),
            (u = e < 0 ? "" : u.slice(e + 1)));
        }
        e({ status: c, body: u, ctype: v.ctype, enc: v.enc, finalUrl: v.url });
      };
      tick();
    })
  );
}
function describe(e) {
  const t = (e.body || "").replace(/\s+/g, " ").slice(0, 160);
  return `status ${e.status}, type "${e.ctype || "?"}", enc "${e.enc || "-"}", ${e.body.length} chars, url ${e.finalUrl || "?"} :: ${t || "(empty body)"}`;
}
function parseJSONReply(e, t) {
  const r = (e.body || "")
    .replace(/^\uFEFF/, "")
    .replace(/^\)\]\}'\s*/, "")
    .trim();
  try {
    return JSON.parse(r);
  } catch (s) {
    log(t, "bad reply:", describe(e));
    let n = "unreadable reply";
    throw (
      r
        ? /consent\.(youtube|google)\.com/.test(e.finalUrl) || /consent/i.test(r.slice(0, 2e3))
          ? (n = "blocked by a consent page")
          : /google\.com\/sorry|unusual traffic|captcha/i.test(e.finalUrl + r.slice(0, 3e3))
            ? (n = "YouTube rate-limit / captcha on this network")
            : /^</.test(r) &&
              (n =
                "got a web page instead of data — a network filter, VPN or captive portal may be interfering")
        : (n = "empty reply"),
      new Error("HTTP " + e.status + " (" + n + ")")
    );
  }
}
async function getJSON(e, t) {
  const r = await http(
    "GET",
    e,
    Object.assign({ "User-Agent": WEB_UA, Accept: "application/json", "Accept-Encoding": "gzip" }, t || {}),
  );
  if (-1 === r.status) throw new Error("network: " + r.body.slice(0, 80));
  if (r.status >= 400) throw new Error("HTTP " + r.status);
  return parseJSONReply(r, e.replace(/^https?:\/\//, "").slice(0, 40));
}
function b64ToBytes(e) {
  const t = atob(e || ""),
    r = new Uint8Array(t.length);
  for (let e = 0; e < t.length; e++) r[e] = t.charCodeAt(e);
  return r;
}
function bytesToB64(e) {
  let t = "";
  for (let r = 0; r < e.length; r += 32768) t += String.fromCharCode.apply(null, e.subarray(r, r + 32768));
  return btoa(t);
}
window.nativeDone = (e) => {
  NPUSH = !0;
  const t = NWAIT.get(e);
  t && (NWAIT.delete(e), t());
};
const utf8 = (e) => new TextEncoder().encode(e),
  fileExists = (e) => hasNative && !!e && Native.fileSize(e) > 0,
  readText = (e) => (hasNative ? Native.readText(e) : null),
  writeText = (e, t) => !!hasNative && Native.writeText(e, t, !1);
async function pollResult(e, t) {
  const r = Date.now() + (t || 6e4);
  for (; Date.now() < r;) {
    (await new Promise((t) => {
      const r = setTimeout(t, NPUSH ? 1e3 : 200);
      NWAIT.set(e, () => {
        (clearTimeout(r), t());
      });
    }),
      NWAIT.delete(e));
    const t = Native.poll(e);
    if (null != t) return t;
  }
  return null;
}
function waitNative(e, t) {
  return new Promise((r) => {
    const s = setTimeout(r, t);
    NWAIT.set(e, () => {
      (clearTimeout(s), r());
    });
  }).then(() => NWAIT.delete(e));
}
async function nativeFetch(e, t) {
  t = t || {};
  const r = "object" == typeof e && e && "string" == typeof e.url,
    s = "string" == typeof e ? e : r ? e.url : String(e),
    n = (t.method || (r && e.method) || "GET").toUpperCase(),
    i = {},
    add = (e) => {
      if (e)
        if ("function" == typeof e.forEach)
          e.forEach((e, t) => {
            i[t.toLowerCase()] = e;
          });
        else for (const t in e) i[t.toLowerCase()] = e[t];
    };
  (r && add(e.headers), add(t.headers));
  let o = t.body;
  if (null == o && r && "GET" !== n && "HEAD" !== n)
    try {
      o = await e.clone().text();
    } catch (e) {
      o = "";
    }
  o &&
    "string" != typeof o &&
    (o = o instanceof ArrayBuffer || ArrayBuffer.isView(o) ? new TextDecoder().decode(o) : String(o));
  const a = (s.match(/^https?:\/\/([^/]+)/) || [])[1] || "";
  (i["user-agent"] || (i["user-agent"] = WEB_UA),
    /youtube\.com$/.test(a) &&
      (i.origin ||
        (i.origin = "https://" + ("music.youtube.com" === a ? "music.youtube.com" : "www.youtube.com")),
      i.referer || (i.referer = i.origin + "/"),
      i.cookie || (i.cookie = "SOCS=CAI")),
    i["accept-encoding"] || (i["accept-encoding"] = "gzip"));
  const l = await http(n, s, i, o || "");
  if (-1 === l.status) throw new TypeError("Network request failed: " + l.body.slice(0, 100));
  const c = new Headers();
  l.ctype && c.set("content-type", l.ctype);
  const u = new Response(204 === l.status || 304 === l.status ? null : l.body, {
    status: l.status < 200 ? 200 : l.status,
    headers: c,
  });
  try {
    Object.defineProperty(u, "url", { value: l.finalUrl || s });
  } catch (e) {}
  return u;
}
function withTimeout(e, t, r) {
  let s;
  return Promise.race([
    e,
    new Promise((e, n) => {
      s = setTimeout(() => n(new Error((r || "request") + " timed out")), t);
    }),
  ]).finally(() => clearTimeout(s));
}
