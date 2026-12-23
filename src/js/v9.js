const SB9 = {
    url: String(prefs.sbUrl || "%%SB_URL%%").replace(/\/+$/, ""),
    key: String(prefs.sbKey || "%%SB_KEY%%"),
  },
  sbReady9 = () => /^https:\/\/[^%]+$/.test(SB9.url) && SB9.key && !/%%/.test(SB9.key);
let acct9 = load("acct9", null);
const devId9 =
    load("devId9", null) ||
    (() => {
      const e = "d" + Math.random().toString(36).slice(2, 10);
      return (save("devId9", e), e);
    })(),
  devName9 = () => (window.DESKTOP ? "PC" : window.IOS ? "iPhone" : "phone"),
  AUTH_REDIRECT9 = () => (window.DESKTOP ? "http://127.0.0.1:53682/auth" : "tunebox://auth");
function sha256b9(e) {
  const t = [
      1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993, 2453635748, 2870763221,
      3624381080, 310598401, 607225278, 1426881987, 1925078388, 2162078206, 2614888103, 3248222580,
      3835390401, 4022224774, 264347078, 604807628, 770255983, 1249150122, 1555081692, 1996064986, 2554220882,
      2821834349, 2952996808, 3210313671, 3336571891, 3584528711, 113926993, 338241895, 666307205, 773529912,
      1294757372, 1396182291, 1695183700, 1986661051, 2177026350, 2456956037, 2730485921, 2820302411,
      3259730800, 3345764771, 3516065817, 3600352804, 4094571909, 275423344, 430227734, 506948616, 659060556,
      883997877, 958139571, 1322822218, 1537002063, 1747873779, 1955562222, 2024104815, 2227730452,
      2361852424, 2428436474, 2756734187, 3204031479, 3329325298,
    ],
    s = [1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225],
    a = e.length,
    n = ((a + 9 + 63) >> 6) << 6,
    o = new Uint8Array(n);
  (o.set(e), (o[a] = 128));
  const i = new DataView(o.buffer);
  (i.setUint32(n - 4, 8 * a), i.setUint32(n - 8, Math.floor(a / 536870912)));
  const c = new Uint32Array(64),
    r = (e, t) => (e >>> t) | (e << (32 - t));
  for (let e = 0; e < n; e += 64) {
    for (let t = 0; t < 16; t++) c[t] = i.getUint32(e + 4 * t);
    for (let e = 16; e < 64; e++) {
      const t = r(c[e - 15], 7) ^ r(c[e - 15], 18) ^ (c[e - 15] >>> 3),
        s = r(c[e - 2], 17) ^ r(c[e - 2], 19) ^ (c[e - 2] >>> 10);
      c[e] = (c[e - 16] + t + c[e - 7] + s) | 0;
    }
    let [a, n, o, l, d, u, h, p] = s;
    for (let e = 0; e < 64; e++) {
      const s = (p + (r(d, 6) ^ r(d, 11) ^ r(d, 25)) + ((d & u) ^ (~d & h)) + t[e] + c[e]) | 0,
        i = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & n) ^ (a & o) ^ (n & o))) | 0;
      ((p = h), (h = u), (u = d), (d = (l + s) | 0), (l = o), (o = n), (n = a), (a = (s + i) | 0));
    }
    ((s[0] = (s[0] + a) | 0),
      (s[1] = (s[1] + n) | 0),
      (s[2] = (s[2] + o) | 0),
      (s[3] = (s[3] + l) | 0),
      (s[4] = (s[4] + d) | 0),
      (s[5] = (s[5] + u) | 0),
      (s[6] = (s[6] + h) | 0),
      (s[7] = (s[7] + p) | 0));
  }
  const l = new Uint8Array(32),
    d = new DataView(l.buffer);
  return (s.forEach((e, t) => d.setUint32(4 * t, e >>> 0)), l);
}
const b64url9 = (e) => {
  let t = "";
  return (
    e.forEach((e) => (t += String.fromCharCode(e))),
    btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
  );
};
async function pkce9() {
  const e = new Uint8Array(48);
  crypto.getRandomValues(e);
  const t = b64url9(e),
    s = new TextEncoder().encode(t);
  let a;
  try {
    a = new Uint8Array(await crypto.subtle.digest("SHA-256", s));
  } catch (e) {
    a = sha256b9(s);
  }
  return { verifier: t, challenge: b64url9(a) };
}
async function sb9(e, t, s, a) {
  if (((a = a || {}), !sbReady9())) throw new Error("Accounts aren't set up in this version yet");
  a.auth && acct9 && acct9.exp - Date.now() < 6e4 && (await refresh9());
  const n = {
    apikey: SB9.key,
    "Content-Type": "application/json",
    Accept: "application/json",
    Authorization: "Bearer " + (a.auth && acct9 ? acct9.access : SB9.key),
  };
  Object.assign(n, a.headers || {});
  let o = await http(e, SB9.url + t, n, null == s ? "" : JSON.stringify(s));
  if (401 === o.status && a.auth && acct9 && !a.retried)
    return (await refresh9(), sb9(e, t, s, Object.assign({}, a, { retried: !0 })));
  if (-1 === o.status) throw new Error("No connection");
  let i = null;
  try {
    i = o.body ? JSON.parse(o.body) : null;
  } catch (e) {}
  if (o.status >= 400) {
    const e = (i && (i.error_description || i.msg || i.message || i.error)) || "HTTP " + o.status,
      t = new Error(e);
    throw ((t.status = o.status), t);
  }
  return i;
}
function setSession9(e) {
  const t = e.user || {},
    s = t.user_metadata || {};
  ((acct9 = {
    access: e.access_token,
    refresh: e.refresh_token,
    exp: Date.now() + 1e3 * (e.expires_in || 3600),
    user: {
      id: t.id,
      email: t.email || s.email || "",
      name: s.full_name || s.name || s.global_name || s.user_name || (t.email || "").split("@")[0] || "You",
      avatar: s.avatar_url || s.picture || "",
      provider: (t.app_metadata || {}).provider || "",
    },
  }),
    save("acct9", acct9));
}
async function refresh9() {
  if (acct9 && acct9.refresh)
    try {
      setSession9(
        await sb9("POST", "/auth/v1/token?grant_type=refresh_token", { refresh_token: acct9.refresh }),
      );
    } catch (e) {
      throw (
        (400 !== e.status && 401 !== e.status) ||
          (log("account: session expired", e.message),
          signOut9(!0),
          toast("You were signed out — sign in again to keep syncing")),
        e
      );
    }
}
async function signIn9(e) {
  if (!sbReady9()) return void toast("Accounts aren't switched on in this version yet");
  const { verifier: t, challenge: s } = await pkce9();
  (save("acctPkce9", { v: t, p: e, t: Date.now() }),
    window.DESKTOP && Native.authListen && Native.authListen(53682));
  const a =
    SB9.url +
    "/auth/v1/authorize?provider=" +
    encodeURIComponent(e) +
    "&redirect_to=" +
    encodeURIComponent(AUTH_REDIRECT9()) +
    "&code_challenge=" +
    s +
    "&code_challenge_method=s256" +
    ("discord" === e ? "&scopes=" + encodeURIComponent("identify email") : "");
  (hasNative ? Native.openIntent("android.intent.action.VIEW", a) : window.open(a, "_blank"),
    toast("Finish signing in in your browser…", 4e3));
}
window.onAuthReturn = async (e) => {
  const t = new URLSearchParams(String(e || "").replace(/^[?#]/, ""));
  if (t.get("error"))
    return void toast(
      "Sign-in didn't finish: " + (t.get("error_description") || t.get("error")).replace(/\+/g, " "),
      5e3,
    );
  const s = t.get("code"),
    a = load("acctPkce9", null);
  if (!s || !a || Date.now() - a.t > 12e5) toast("Sign-in expired — please try again");
  else
    try {
      (setSession9(await sb9("POST", "/auth/v1/token?grant_type=pkce", { auth_code: s, code_verifier: a.v })),
        save("acctPkce9", null),
        toast("Signed in as " + acct9.user.name + " — syncing…", 3e3),
        renderAcct9(),
        await syncNow9(!0));
    } catch (e) {
      (log("sign-in", e.message), toast("Sign-in failed: " + e.message, 5e3));
    }
};
const _onShared9 = window.onShared;
async function signOut9(e) {
  const t = acct9;
  if (((acct9 = null), save("acct9", null), save("syncBase9", null), t && !e))
    try {
      await http(
        "POST",
        SB9.url + "/auth/v1/logout",
        { apikey: SB9.key, Authorization: "Bearer " + t.access },
        "",
      );
    } catch (e) {}
  (renderAcct9(), e || toast("Signed out — everything stays on this device"));
}
window.onShared = () => {
  const e = hasNative ? Native.takeShared() : null;
  if (e) {
    if (/^tunebox:\/\/auth/i.test(e)) return window.onAuthReturn(e.replace(/^tunebox:\/\/auth\/?/i, ""));
    {
      const t = e.match(/tunebox:\/\/jam\/([A-Za-z0-9]{6})/);
      if (t && "function" == typeof joinJam17) return (joinJam17(t[1]), void setTimeout(jamSheet17, 300));
    }
    if ((log("shared", e), !parseLink(e))) return (($("#q").value = e), show("search"), void doSearch(e));
    (($("#link").value = e), closeFull(), show("import"), analyze());
  }
};
const SYNC_PREFS9 = [
    "theme",
    "accent",
    "bgMode",
    "bgFx",
    "glow",
    "corners",
    "playerStyle",
    "quality",
    "crossfade",
    "gapless",
    "level",
    "autoLyrics",
    "trOn",
    "trLang",
    "djPersona",
    "djTalk",
    "djCaptions",
    "djName",
    "djDiscover",
    "autoplay",
    "smartShuffle",
    "speed",
    "keepPitch",
    "lockLyrics",
  ],
  plHash9 = (e) =>
    JSON.stringify([e.name, e.ids, e.cover || "", e.desc || "", e.src || "", !!e.dl, !!e.autoSync]);
function snapshot9() {
  const e = load("syncBase9", null) || {
      likes: {},
      pls: {},
      plDel: {},
      albums: {},
      artists: {},
      prefs: { mod: 0, vals: {} },
    },
    t = Date.now(),
    s = !load("syncBase9", null),
    setLog = (e, a, n) => {
      const o = Object.assign({}, e),
        i = new Set(a);
      return (
        a.forEach((a) => {
          const i = e[a];
          ((o[a] = i ? (i.v ? Object.assign({}, i) : { v: 1, t }) : { v: 1, t: s ? 0 : t }),
            n && (o[a].o = n[a]));
        }),
        Object.keys(e).forEach((s) => {
          e[s].v && !i.has(s) && (o[s] = { v: 0, t });
        }),
        o
      );
    },
    a = [...liked],
    n = setLog(e.likes, a),
    o = {},
    i = {};
  (savedAlbums.forEach((e) => (o[e.id] = e)), savedArtists.forEach((e) => (i[e.id || "n:" + e.name] = e)));
  const c = setLog(e.albums, Object.keys(o), o),
    l = setLog(e.artists, Object.keys(i), i),
    d = {},
    u = Object.assign({}, e.plDel);
  (playlists.forEach((s) => {
    const a = e.pls[s.id],
      n = plHash9(s);
    d[s.id] = Object.assign({}, s, { mod: a && a.h === n ? a.mod : a ? t : s.created || t, h: n });
  }),
    Object.keys(e.pls).forEach((e) => {
      d[e] || (u[e] = u[e] || t);
    }));
  const h = {};
  SYNC_PREFS9.forEach((e) => {
    void 0 !== prefs[e] && (h[e] = prefs[e]);
  });
  const p = { vals: h, mod: JSON.stringify(h) === JSON.stringify(e.prefs.vals) ? e.prefs.mod : t },
    y = {},
    f = new Set(a);
  return (
    playlists.forEach((e) => e.ids.forEach((e) => f.add(e))),
    f.forEach((e) => {
      const t = trackById(e);
      t &&
        isSongId(e) &&
        (y[e] = {
          title: t.title,
          artist: t.artist,
          album: t.album || "",
          thumb: /^https?:/.test(t.thumb || "") ? t.thumb : "",
          durSec: t.durSec || 0,
        });
    }),
    {
      v: 1,
      dev: devId9,
      devName: devName9(),
      at: t,
      likes: n,
      albums: c,
      artists: l,
      pls: d,
      plDel: u,
      meta: y,
      prefs: p,
      hist: (H7.log || []).slice(-3e3),
      songs: H7.songs || {},
      taste: { skipIds: djTaste.skipIds, skipA: djTaste.skipA, loveA: djTaste.loveA, block: djTaste.block },
    }
  );
}
function syncMerge9(e, t) {
  if (!t) return e;
  if (!e) return t;
  const pickT = (e, t) => {
      const s = Object.assign({}, e);
      return (
        Object.keys(t || {}).forEach((e) => {
          (!s[e] || (t[e].t || 0) > (s[e].t || 0)) && (s[e] = t[e]);
        }),
        s
      );
    },
    s = Object.assign({}, e.plDel);
  Object.keys(t.plDel || {}).forEach((e) => (s[e] = Math.max(s[e] || 0, t.plDel[e])));
  const a = {};
  ([e.pls || {}, t.pls || {}].forEach((e) =>
    Object.values(e).forEach((e) => {
      (!a[e.id] || (e.mod || 0) > (a[e.id].mod || 0)) && (a[e.id] = e);
    }),
  ),
    Object.keys(a).forEach((e) => {
      s[e] && s[e] >= (a[e].mod || 0) ? delete a[e] : s[e] && delete s[e];
    }));
  const hk = (e) => e[0] + "@" + e[1],
    n = new Map();
  [e.hist || [], t.hist || []].forEach((e) => e.forEach((e) => n.set(hk(e), e)));
  const o = [...n.values()].sort((e, t) => e[1] - t[1]).slice(-3e3),
    i = Object.assign({}, e.songs);
  Object.entries(t.songs || {}).forEach(([e, t]) => {
    const s = i[e];
    i[e] = s
      ? {
          n: Math.max(s.n || 0, t.n || 0),
          s: Math.max(s.s || 0, t.s || 0),
          sec: Math.max(s.sec || 0, t.sec || 0),
          f:
            Infinity === Math.min(s.f || Infinity, t.f || Infinity)
              ? 0
              : Math.min(s.f || Infinity, t.f || Infinity),
          l: Math.max(s.l || 0, t.l || 0),
        }
      : t;
  });
  const maxMap = (e, t) => {
      const s = Object.assign({}, e);
      return (Object.entries(t || {}).forEach(([e, t]) => (s[e] = Math.max(s[e] || 0, t || 0))), s);
    },
    c = e.taste || {},
    l = t.taste || {};
  return {
    v: 1,
    dev: e.dev,
    devName: e.devName,
    at: Math.max(e.at || 0, t.at || 0),
    likes: pickT(e.likes, t.likes),
    albums: pickT(e.albums, t.albums),
    artists: pickT(e.artists, t.artists),
    pls: a,
    plDel: s,
    meta: Object.assign({}, t.meta, e.meta),
    prefs: t.prefs && (t.prefs.mod || 0) > ((e.prefs || {}).mod || 0) ? t.prefs : e.prefs,
    hist: o,
    songs: i,
    taste: {
      skipIds: maxMap(c.skipIds, l.skipIds),
      skipA: maxMap(c.skipA, l.skipA),
      loveA: maxMap(c.loveA, l.loveA),
      block: Object.assign({}, c.block, l.block),
    },
  };
}
function applySync9(e) {
  (Object.entries(e.meta || {}).forEach(([e, t]) => {
    trackById(e) ||
      "function" != typeof remember ||
      remember(Object.assign({ id: e, source: "youtube" }, t, { duration: fmt(t.durSec || 0) }));
  }),
    "function" == typeof saveMeta && saveMeta());
  const t = Object.entries(e.likes)
    .filter(([, e]) => e.v)
    .sort((e, t) => (e[1].t || 0) - (t[1].t || 0))
    .map(([e]) => e);
  ((liked = new Set(t)), saveLiked());
  const s = new Map(playlists.map((e, t) => [e.id, t]));
  if (
    ((playlists = Object.values(e.pls)
      .map((e) => {
        const t = Object.assign({}, e);
        return (delete t.h, t);
      })
      .sort((e, t) => (s.has(e.id) ? s.get(e.id) : -1) - (s.has(t.id) ? s.get(t.id) : -1))),
    save("playlists", playlists),
    (savedAlbums = Object.values(e.albums)
      .filter((e) => e.v && e.o)
      .map((e) => e.o)),
    save("savedAlbums", savedAlbums),
    (savedArtists = Object.values(e.artists)
      .filter((e) => e.v && e.o)
      .map((e) => e.o)),
    save("savedArtists", savedArtists),
    e.prefs && e.prefs.vals)
  ) {
    let t = !1;
    if (
      (Object.entries(e.prefs.vals).forEach(([e, s]) => {
        SYNC_PREFS9.includes(e) &&
          JSON.stringify(prefs[e]) !== JSON.stringify(s) &&
          ((prefs[e] = s), (t = !0));
      }),
      t)
    ) {
      savePrefs();
      try {
        applyTheme();
      } catch (e) {}
    }
  }
  if (e.hist) {
    const t = new Set((H7.log || []).map((e) => e[0] + "@" + e[1])),
      s = e.hist.filter((e) => !t.has(e[0] + "@" + e[1]));
    (s.length &&
      ((H7.log = H7.log.concat(s).sort((e, t) => e[1] - t[1])),
      s.forEach((e) => {
        if (!e[3]) {
          const t = new Date(e[1]);
          (H7.hours[t.getHours()]++, H7.dow[t.getDay()]++);
        }
      })),
      (H7.songs = Object.assign({}, H7.songs, e.songs || {})),
      saveH7());
  }
  e.taste &&
    (Object.assign(djTaste, {
      skipIds: e.taste.skipIds || {},
      skipA: e.taste.skipA || {},
      loveA: e.taste.loveA || {},
      block: e.taste.block || {},
    }),
    saveTaste());
  const a = {
    likes: e.likes,
    albums: e.albums,
    artists: e.artists,
    plDel: e.plDel,
    prefs: e.prefs || { mod: 0, vals: {} },
    pls: {},
  };
  (Object.values(e.pls).forEach((e) => (a.pls[e.id] = { h: plHash9(e), mod: e.mod })), save("syncBase9", a));
  try {
    (renderPlaylists(), renderHome(), "function" == typeof renderLib7 && renderLib7());
  } catch (e) {}
}
const SYNC9 = { busy: !1, last: load("syncLast9", 0), fp: "", timer: null, err: "" };
async function syncNow9(e) {
  if (!acct9 || !sbReady9() || SYNC9.busy) return !1;
  ((SYNC9.busy = !0), renderAcct9());
  try {
    const t = snapshot9(),
      s = await sb9("GET", "/rest/v1/tunebox_sync?select=data,updated_at&user_id=eq." + acct9.user.id, null, {
        auth: !0,
      }),
      a = s && s[0] && s[0].data,
      n = syncMerge9(t, a && a.v ? a : null);
    return (
      (n.dev = devId9),
      (n.devName = devName9()),
      (n.at = Date.now()),
      applySync9(n),
      await sb9(
        "POST",
        "/rest/v1/tunebox_sync?on_conflict=user_id",
        { user_id: acct9.user.id, data: n, updated_at: new Date().toISOString() },
        { auth: !0, headers: { Prefer: "resolution=merge-duplicates,return=minimal" } },
      ),
      (SYNC9.last = Date.now()),
      save("syncLast9", SYNC9.last),
      (SYNC9.err = ""),
      (SYNC9.fp = fingerprint9()),
      (SYNC9.histN = (H7.log || []).length),
      log(
        "sync ok:",
        Object.keys(n.likes).length,
        "likes,",
        Object.keys(n.pls).length,
        "playlists,",
        n.hist.length,
        "plays",
      ),
      "button" === e && toast("Synced"),
      !0
    );
  } catch (t) {
    return (
      (SYNC9.err = t.message),
      log("sync failed:", t.message),
      "button" === e && toast("Sync failed: " + t.message),
      !1
    );
  } finally {
    ((SYNC9.busy = !1), renderAcct9());
  }
}
const fingerprint9 = () =>
  [
    liked.size,
    [...liked].slice(-3).join(),
    playlists.map(plHash9).join("|"),
    savedAlbums.length,
    savedArtists.length,
    JSON.stringify(SYNC_PREFS9.map((e) => prefs[e])),
  ].join("·");
((SYNC9.histN = (H7.log || []).length),
  setInterval(() => {
    if (!acct9 || SYNC9.busy) return;
    const e = fingerprint9();
    if (e !== SYNC9.fp)
      return (
        clearTimeout(SYNC9.timer),
        (SYNC9.fp = e),
        void (SYNC9.timer = setTimeout(() => syncNow9(), 15e3))
      );
    (((H7.log || []).length !== SYNC9.histN && Date.now() - SYNC9.last > 6e5) ||
      Date.now() - SYNC9.last > 18e5) &&
      ((SYNC9.histN = (H7.log || []).length), syncNow9());
  }, 5e3),
  document.addEventListener("visibilitychange", () => {
    !document.hidden && acct9 && Date.now() - SYNC9.last > 6e4 && syncNow9();
  }),
  setTimeout(() => {
    acct9 && (syncNow9(), pullNow9());
  }, 4e3));
const NOW9 = { last: 0, remote: null };
async function pushNow9() {
  if (!acct9 || !sbReady9() || !P.cur || P.cur.live || !isSongId(P.cur.altOf || P.cur.id)) return;
  const e = P.cur,
    t = {
      id: e.altOf || e.id,
      title: e.title,
      artist: e.artist || "",
      thumb: /^https?:/.test(e.thumb || "") ? e.thumb : ytThumb(e.altOf || e.id),
      pos: Math.round(audio.currentTime || 0),
      dur: Math.round(audio.duration || e.durSec || 0),
      playing: !audio.paused,
      at: Date.now(),
      dev: devId9,
      devName: devName9(),
    };
  NOW9.last = Date.now();
  try {
    await sb9(
      "POST",
      "/rest/v1/tunebox_now?on_conflict=user_id",
      { user_id: acct9.user.id, data: t, updated_at: new Date().toISOString() },
      { auth: !0, headers: { Prefer: "resolution=merge-duplicates,return=minimal" } },
    );
  } catch (e) {
    log("now playing sync", e.message);
  }
}
async function pullNow9() {
  if (acct9 && sbReady9())
    try {
      const e = await sb9("GET", "/rest/v1/tunebox_now?select=data&user_id=eq." + acct9.user.id, null, {
          auth: !0,
        }),
        t = e && e[0] && e[0].data;
      ((NOW9.remote = t && t.dev !== devId9 && Date.now() - t.at < 432e5 ? t : null), renderContinue9());
    } catch (e) {
      log("now playing pull", e.message);
    }
}
function renderContinue9() {
  const e = $("#cont9");
  e && e.remove();
  const t = NOW9.remote;
  if (!t) return;
  if (P.cur && (P.cur.altOf || P.cur.id) === t.id && !audio.paused) return;
  const s = $("#homeOut");
  if (!s) return;
  const a = (s.querySelector(".greet7") || {}).nextSibling ? s.querySelector(".greet7") : null,
    n = `<div class="cont9" id="cont9" data-cont9="1">${artHTML({ title: t.title, thumb: t.thumb })}<div class="meta"><span class="k9">Continue from your ${esc(t.devName || "other device")}</span><b>${esc(t.title)}</b><span>${esc(t.artist)}${t.pos ? " · " + fmt(t.pos) : ""}</span></div><button class="pp9" aria-label="Continue">${ICON.play}</button><button class="x9" data-cont9x="1" aria-label="Dismiss">✕</button></div>`;
  a ? a.insertAdjacentHTML("afterend", n) : s.insertAdjacentHTML("afterbegin", n);
}
(["play", "pause"].forEach((e) => audio.addEventListener(e, () => setTimeout(pushNow9, 1500))),
  setInterval(() => {
    acct9 && P.cur && !audio.paused && Date.now() - NOW9.last > 6e4 && pushNow9();
  }, 15e3),
  document.addEventListener("visibilitychange", () => {
    document.hidden || pullNow9();
  }),
  setInterval(() => {
    !acct9 || (!audio.paused && P.cur) || pullNow9();
  }, 12e4),
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-cont9x]")) return ((NOW9.remote = null), void renderContinue9());
    if (!e.target.closest("[data-cont9]") || !NOW9.remote) return;
    const t = NOW9.remote;
    ((NOW9.remote = null), renderContinue9());
    const s = trackById(t.id) || {
      id: t.id,
      title: t.title,
      artist: t.artist,
      thumb: t.thumb,
      durSec: t.dur,
      source: "youtube",
    };
    playList([s], 0, "CONTINUED");
    const seek = () => {
      audio.removeEventListener("loadedmetadata", seek);
      try {
        t.pos > 3 && (!t.dur || t.pos < t.dur - 5) && (audio.currentTime = t.pos);
      } catch (e) {}
    };
    (audio.addEventListener("loadedmetadata", seek),
      toast("Continuing from your " + (t.devName || "other device")));
  }));
const _renderHome9 = renderHome;
renderHome = function () {
  (_renderHome9(), renderContinue9());
};
const _CATS9 = CATS,
  _ITEMS9 = ITEMS;
function acctHTML9() {
  if (!sbReady9())
    return '<div class="acct9"><b>Tunebox accounts are coming</b><p>Accounts let you sync likes, playlists, history and settings between your phone and PC. They aren\'t switched on in this version yet.</p></div>';
  if (!acct9)
    return `<div class="acct9"><b>Tunebox account <span class="opt9">optional</span></b><p>Sign in to keep your likes, playlists, history, the DJ's taste and settings in sync between your phone and PC, and continue a song on another device. Tunebox works fully without an account.</p>\n    <button class="btn full g9" data-acct9="google"><svg viewBox="0 0 24 24" width="18" height="18"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 01-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3a7.2 7.2 0 01-10.8-3.8h-4v3.1A12 12 0 0012 24z"/><path fill="#FBBC05" d="M5.2 14.3a7.2 7.2 0 010-4.6V6.6h-4a12 12 0 000 10.8l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 001.2 6.6l4 3.1A7.2 7.2 0 0112 4.8z"/></svg>Continue with Google</button>\n    <button class="btn full d9" data-acct9="discord"><svg viewBox="0 0 24 24" width="18" height="18"><path fill="#fff" d="${ICO.discord}"/></svg>Continue with Discord</button>\n    <p class="fine9">We only receive your name, email and picture. Your music data is stored in Tunebox's cloud database and only you can read it.</p></div>`;
  const e = acct9.user,
    t = SYNC9.last
      ? Date.now() - SYNC9.last < 6e4
        ? "just now"
        : Math.round((Date.now() - SYNC9.last) / 6e4) + " min ago"
      : "not yet";
  return `<div class="acct9 in"><div class="who9">${e.avatar ? `<img src="${esc(e.avatar)}" alt="">` : `<span class="av9" style="--h:${hue(e.name)}">${esc((e.name || "?").slice(0, 1))}</span>`}<div><b>${esc(e.name)}</b><span>${esc(e.email || "")}${e.provider ? " · " + esc(e.provider[0].toUpperCase() + e.provider.slice(1)) : ""}</span></div></div>\n    <p class="st9">${SYNC9.busy ? "Syncing…" : SYNC9.err ? "Last sync failed: " + esc(SYNC9.err) : "Synced " + t} · this is your ${esc(devName9())}</p>\n    <div class="row2"><button class="btn small" data-acct9="sync">Sync now</button><button class="btn ghost small" data-acct9="out">Sign out</button></div></div>`;
}
async function deleteAcct9() {
  if (
    acct9 &&
    (await dialog(
      "DELETE ACCOUNT",
      null,
      "Delete",
      "Delete your Tunebox account and everything synced to the cloud? Music and playlists on this device stay.",
    ))
  )
    try {
      (await sb9("POST", "/rest/v1/rpc/delete_my_account", {}, { auth: !0 }),
        await signOut9(!0),
        toast("Your account was deleted"));
    } catch (e) {
      toast("Couldn't delete: " + e.message);
    }
}
function renderAcct9() {
  document.querySelectorAll('[data-sid="acctBox"]').forEach((e) => (e.innerHTML = acctHTML9()));
}
((CATS = function () {
  const e = _CATS9();
  return (
    e.unshift({
      id: "acct",
      name: "Account & sync",
      sum: () =>
        acct9 ? "Signed in · " + (acct9.user.email || acct9.user.name) : "Optional · sync your phone and PC",
    }),
    e
  );
}),
  (ICO.discord =
    ICO.discord ||
    "M19.3 5.3A16.5 16.5 0 0015.2 4l-.5 1a15.3 15.3 0 00-5.4 0L8.8 4a16.4 16.4 0 00-4.1 1.3C2.1 9.2 1.4 13 1.7 16.8a16.6 16.6 0 005 2.5l1.1-1.7a10.7 10.7 0 01-1.7-.8l.4-.3a11.8 11.8 0 0011 0l.4.3-1.7.8 1.1 1.7a16.5 16.5 0 005-2.5c.4-4.4-.7-8.2-3-11.5zM8.7 14.5c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2zm6.6 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2z"),
  (ICO.acct = "M12 12a5 5 0 100-10 5 5 0 000 10zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5z"),
  (ITEMS = function () {
    const e = _ITEMS9();
    return (
      [
        { sec: "Your account" },
        {
          id: "acctBox",
          type: "custom",
          title: "Account",
          kw: "sign in login google discord sync cloud",
          html: acctHTML9,
        },
        { sec: "What syncs" },
        {
          id: "syncInfo",
          type: "custom",
          title: "What syncs",
          html: () =>
            '<div class="sync9list"><p>✓ Liked songs, playlists, saved albums & followed artists</p><p>✓ Listening history & stats (so your recap covers both devices)</p><p>✓ What the DJ learned · your settings (theme, EQ, playback)</p><p>✓ Continue a song where you left off on your other device</p><p class="fine9">Downloads stay on each device — only the list of songs syncs.</p></div>',
        },
        {
          id: "acctDelete",
          type: "button",
          title: "Delete my Tunebox account",
          desc: "Removes your account and everything synced to the cloud. Music on this device stays.",
          btn: "Delete",
          danger: !0,
          ghost: !0,
          run: deleteAcct9,
        },
      ].forEach((t) => e.push(Object.assign({ cat: "acct" }, t))),
      e.filter((e) => "acctDelete" !== e.id || acct9)
    );
  }),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-acct9]");
    if (!t) return;
    const s = t.dataset.acct9;
    (("google" !== s && "discord" !== s) || signIn9(s),
      "sync" === s && syncNow9("button"),
      "out" === s &&
        dialog(
          "SIGN OUT",
          null,
          "Sign out",
          "Sign out of Tunebox? Everything stays on this device; it just stops syncing.",
        ).then((e) => e && signOut9()));
  }));
