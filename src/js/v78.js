const SAFE78 = ["VISIONOS", "YTJS_TV"],
  BENCH78 = {};
function order78(e, r) {
  const t = Date.now(),
    ok = (e) => !(BENCH78[e] > t || (r && r.has(e))),
    a = e.filter((e) => SAFE78.includes(e)),
    o = e.filter((e) => !SAFE78.includes(e)),
    n = a.concat(o),
    s = n.filter(ok);
  return s.length ? s.concat(n.filter((e) => !ok(e))) : n;
}
((playerOrder = order78(
  playerOrder
    .filter((e) => ALL_PLAYERS.includes(e))
    .concat(ALL_PLAYERS.filter((e) => !playerOrder.includes(e))),
)),
  save("playerOrder3", playerOrder));
const _promote78 = promoteClient;
((promoteClient = function (e) {
  (_promote78.apply(this, arguments),
    (playerOrder = order78(playerOrder)),
    save("playerOrder3", playerOrder));
}),
  (window.promoteClient = promoteClient));
const FAIL78 = new Map(),
  _fastStream78 = fastStream;
((fastStream = async function (e, r, t) {
  if (!isSongId(e)) return _fastStream78.apply(this, arguments);
  const a = playerOrder;
  playerOrder = order78(a, FAIL78.get(e));
  try {
    return await _fastStream78.apply(this, arguments);
  } finally {
    const e = playerOrder;
    playerOrder = order78(e === a ? a : e);
  }
}),
  (window.fastStream = fastStream));
const _streamCandidates78 = streamCandidates;
function streamRefused78(e) {
  const r = e && e._s;
  if (!r || !r.src || !isSongId(e.id)) return;
  const t = FAIL78.get(e.id) || new Set();
  (t.add(r.src),
    FAIL78.set(e.id, t),
    (BENCH78[r.src] = Date.now() + 18e5),
    log("stream refused via", r.src, "· trying another way (benched 30 min)"));
  try {
    dropStream(e.id);
  } catch (e) {}
}
((streamCandidates = async function* (e, r, t) {
  (isSongId(e) && (playerOrder = order78(playerOrder)), yield* _streamCandidates78.call(this, e, r, t));
}),
  (window.streamCandidates = streamCandidates),
  audio.addEventListener(
    "error",
    () => {
      const e = P.cur;
      !e || e.file || e.live || e.direct || streamRefused78(e);
    },
    !0,
  ));
const _streamRecover78 = streamRecover;
((streamRecover = async function (e, r) {
  return (
    e && "error" === r && e._rec >= 2 && (FAIL78.get(e.id) || new Set()).size < 3 && (e._rec = 1),
    _streamRecover78.apply(this, arguments)
  );
}),
  (window.streamRecover = streamRecover),
  (window.order78 = order78),
  (window.BENCH78 = BENCH78),
  (window.FAIL78 = FAIL78));
let RELAY78 = null;
function relay78() {
  if (null !== RELAY78) return RELAY78;
  try {
    const e = hasNative && "function" == typeof Native.streamRelay ? String(Native.streamRelay() || "") : "",
      [r, t] = e.split("|");
    RELAY78 = !!(+r > 1 && t) && { port: +r, tok: t };
  } catch (e) {
    RELAY78 = !1;
  }
  return (RELAY78 && log("stream relay on port", RELAY78.port), RELAY78);
}
function relayUrl78(e, r) {
  const t = relay78();
  if (!t || !/^https:\/\/[^/]+\.googlevideo\.com\//.test(e || "")) return e;
  if (!r) {
    const t = (/[?&]c=([A-Z_0-9]+)/.exec(e) || [])[1];
    r = (CLIENTS[t] || {}).ua;
  }
  return (
    "http://127.0.0.1:" +
    t.port +
    "/yt?t=" +
    t.tok +
    "&ua=" +
    encodeURIComponent(r || WEB_UA) +
    "&u=" +
    encodeURIComponent(e)
  );
}
window.relayUrl78 = relayUrl78;
const _setSrc78 = ENG.setSrc;
((ENG.setSrc = function (e, r, t) {
  if (!1 !== prefs.relay78 && r && !r.file && !r.live && /googlevideo\.com\//.test(e || "")) {
    const a = r._s || {},
      o = relayUrl78(e, a.ua || (CLIENTS[a.src] || {}).ua);
    if (o !== e) return ((r._relay = !0), _setSrc78.call(this, o, r, t));
  }
  return _setSrc78.apply(this, arguments);
}),
  null == prefs.relay78 && (prefs.relay78 = !0));
const _preloadStream78 = ENG.preloadStream;
ENG.preloadStream = function (e) {
  return _preloadStream78.call(this, !1 !== prefs.relay78 ? relayUrl78(e) : e);
};
const _ITEMS78 = ITEMS;
ITEMS = function () {
  const e = _ITEMS78();
  return (
    e.push({
      cat: "net",
      id: "relay78",
      type: "toggle",
      title: "Stream through Tunebox",
      desc: 'Fixes YouTube streams that refuse to play ("Stream blocked"). Audio is fetched by Tunebox itself, the same way downloads are.',
      kw: "stream blocked relay youtube proxy",
    }),
    e
  );
};
