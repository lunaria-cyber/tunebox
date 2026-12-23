const LIVE48 = {
    ws: null,
    state: "off",
    eio: 4,
    ping: null,
    poll: null,
    got: 0,
    lastMsg: 0,
    tries: 0,
    sys: null,
    delays: [],
  },
  SOCK48 = "wss://api.openmhz.com/socket.io/";
function liveStart48() {
  if ((liveStop48(!0), !SC.on || !SC.sys || "undefined" == typeof WebSocket)) return setPoll48();
  let e;
  ((LIVE48.sys = SC.sys.short), (LIVE48.state = "connecting"), ui48());
  try {
    e = new WebSocket(SOCK48 + "?EIO=" + LIVE48.eio + "&transport=websocket");
  } catch (e) {
    return fail48("connect " + e.message);
  }
  LIVE48.ws = e;
  const t = e;
  ((e.onmessage = (e) => {
    LIVE48.ws === t && onPacket48(String(e.data || ""));
  }),
    (e.onclose = (e) => {
      if (LIVE48.ws === t) {
        if (
          ((LIVE48.ws = null), clearInterval(LIVE48.ping), "connecting" === LIVE48.state && 4 === LIVE48.eio)
        )
          return ((LIVE48.eio = 3), liveStart48());
        fail48("closed " + ((e && e.code) || ""));
      }
    }),
    (e.onerror = () => {}),
    setPoll48());
}
function onPacket48(e) {
  const t = LIVE48.ws;
  if (t) {
    if ("0" === e[0]) {
      let n = {};
      try {
        n = JSON.parse(e.slice(1));
      } catch (e) {}
      return (
        4 === LIVE48.eio && t.send("40"),
        void (
          3 === LIVE48.eio &&
          (clearInterval(LIVE48.ping),
          (LIVE48.ping = setInterval(
            () => {
              try {
                t.send("2");
              } catch (e) {}
            },
            Math.max(5e3, (n.pingInterval || 25e3) - 1e3),
          )))
        )
      );
    }
    if ("2" !== e) {
      if ("3" !== e)
        if (e.startsWith("40")) subscribe48();
        else if (e.startsWith("41")) fail48("server disconnect");
        else if (e.startsWith("42")) {
          let t;
          try {
            t = JSON.parse(e.slice(2));
          } catch (e) {
            return;
          }
          if (!Array.isArray(t) || "new message" !== t[0]) return;
          let n = t[1];
          if ("string" == typeof n)
            try {
              n = JSON.parse(n);
            } catch (e) {
              return;
            }
          n && onLiveCall48(n);
        }
    } else
      try {
        t.send("3");
      } catch (e) {}
  }
}
function subscribe48() {
  const e = catNums(SC.cat),
    t = e.length
      ? {
          filterType: "talkgroup",
          filterCode: e.join(","),
          filterName: "OpenMHz",
          filterStarred: !1,
          shortName: SC.sys.short,
        }
      : {
          filterType: "all",
          filterCode: "",
          filterName: "OpenMHz",
          filterStarred: !1,
          shortName: SC.sys.short,
        };
  try {
    LIVE48.ws.send("42" + JSON.stringify(["start", t]));
  } catch (e) {
    return;
  }
  ((LIVE48.state = "live"),
    (LIVE48.tries = 0),
    log("scanner: instant mode on (" + SC.sys.short + ", EIO " + LIVE48.eio + ")"),
    ui48(),
    setPoll48());
}
function onLiveCall48(e) {
  if (!SC.on || !SC.sys) return;
  if (e.shortName && e.shortName !== SC.sys.short) return;
  const t = {
    id: e._id || e.id || e.filename,
    tg: e.talkgroupNum,
    time: new Date(e.time).getTime() || Date.now(),
    len: +e.len || 0,
    url: callUrl(e),
  };
  if (!t.id || !t.url) return;
  if (isMuted47(SC.sys.short, t.tg)) return;
  const n = catNums(SC.cat);
  if (n.length && !n.includes(t.tg)) return;
  (LIVE48.got++, (LIVE48.lastMsg = Date.now()));
  const s = Date.now() - (t.time + 1e3 * t.len);
  (s > 0 && s < 6e5 && (LIVE48.delays.push(s), LIVE48.delays.length > 20 && LIVE48.delays.shift()),
    ingest48([t]),
    setPoll48(),
    ui48());
}
function ingest48(e) {
  const t = e.filter((e) => !SC.seen.has(e.id));
  if (!t.length) return;
  (t.forEach((e) => SC.seen.add(e.id)),
    (SC.last = Math.max(SC.last, ...t.map((e) => e.time))),
    (SC.feed = t.slice().reverse().concat(SC.feed).slice(0, 150)));
  const n = t.map(callTrack),
    s = SC.sys.short;
  if (P.queue.length && P.cur && P.scanner === SC.token) {
    const e = n.filter((e) => isPrio47(s, e.tg47)),
      t = n.filter((t) => !e.includes(t));
    (P.queue.splice(P.idx + 1, 0, ...e),
      P.queue.push(...t),
      P.orig && P.orig.push(...n),
      P.scanWait
        ? ((P.scanWait = !1), next(!1))
        : e.length &&
          prefs.scanCutIn47 &&
          P.cur &&
          P.cur.scanner &&
          !isPrio47(s, P.cur.tg47) &&
          !audio.paused &&
          (toast("★ Priority: " + e[0].title.replace(/^\S+\s/, ""), 2500), next(!1)));
  } else (playList(n, 0, "SCANNER · " + SC.sys.name.toUpperCase()), (P.scanner = SC.token));
  try {
    (renderFeed(), activity47(), renderLog47());
  } catch (e) {}
}
function fail48(e) {
  (log("scanner: live connection " + e), clearInterval(LIVE48.ping));
  try {
    LIVE48.ws && LIVE48.ws.close();
  } catch (e) {}
  if (((LIVE48.ws = null), !SC.on)) return;
  ((LIVE48.state = "backup"), ui48(), setPoll48());
  const t = Math.min(12e4, 5e3 * Math.pow(2, LIVE48.tries++));
  (clearTimeout(LIVE48.retry),
    (LIVE48.retry = setTimeout(() => {
      SC.on && !LIVE48.ws && ((LIVE48.eio = 4), liveStart48());
    }, t)));
}
function liveStop48(e) {
  (clearInterval(LIVE48.ping), clearTimeout(LIVE48.retry));
  const t = LIVE48.ws;
  if (((LIVE48.ws = null), t)) {
    try {
      t.send("42" + JSON.stringify(["stop"]));
    } catch (e) {}
    try {
      t.close();
    } catch (e) {}
  }
  e || ((LIVE48.state = "off"), clearInterval(LIVE48.poll), (LIVE48.poll = null), ui48());
}
function setPoll48() {
  if ((clearInterval(SC.timer), (SC.timer = null), clearInterval(LIVE48.poll), !SC.on)) return;
  const e =
    "live" === LIVE48.state && LIVE48.got > 0
      ? 3e4
      : "off" === LIVE48.state
        ? 1e3 * Math.max(4, +prefs.scanPoll || 10)
        : Math.min(4e3, 1e3 * (+prefs.scanPoll || 10));
  LIVE48.poll = setInterval(() => {
    SC.on ? scanPoll() : clearInterval(LIVE48.poll);
  }, e);
}
window.ingest48 = ingest48;
const _scanStart48 = scanStart;
((scanStart = async function () {
  ((LIVE48.got = 0),
    (LIVE48.delays = []),
    (LIVE48.eio = 4),
    (LIVE48.tries = 0),
    await _scanStart48.apply(this, arguments),
    SC.on && (!1 !== prefs.scanInstant48 ? liveStart48() : ((LIVE48.state = "off"), setPoll48())));
}),
  (window.scanStart = scanStart));
const _scanStop48 = scanStop;
function ui48() {
  const e = LIVE48.delays.length
      ? Math.round(LIVE48.delays.slice().sort((e, t) => e - t)[Math.floor(LIVE48.delays.length / 2)] / 1e3)
      : null,
    t = SC.on
      ? "live" === LIVE48.state
        ? "⚡ INSTANT" + (null != e ? " · ~" + e + "s behind" : "")
        : "connecting" === LIVE48.state
          ? "CONNECTING…"
          : "CHECKING EVERY " + ("off" === LIVE48.state ? Math.max(4, +prefs.scanPoll || 10) : 4) + "s"
      : "",
    n = document.getElementById("live48");
  n && ((n.textContent = t), (n.className = "live48 " + LIVE48.state), (n.style.display = t ? "" : "none"));
  const s = document.getElementById("lcdLive48");
  s &&
    ((s.textContent = "live" === LIVE48.state ? "⚡ INSTANT" : SC.on ? "CHECKING" : ""),
    s.classList.toggle("on", "live" === LIVE48.state));
}
((scanStop = function () {
  return (liveStop48(), _scanStop48.apply(this, arguments));
}),
  (window.scanStop = scanStop),
  setInterval(() => {
    !LIVE48.ws ||
      (SC.on && P.scanner === SC.token) ||
      (liveStop48(), SC.on && P.scanner !== SC.token && scanStop(!0));
  }, 3e3),
  document.addEventListener("visibilitychange", () => {
    document.hidden || !SC.on || LIVE48.ws || !1 === prefs.scanInstant48 || liveStart48();
  }),
  (window.ui48 = ui48));
const _renderScanPage48 = renderScanPage;
((renderScanPage = function () {
  _renderScanPage48.apply(this, arguments);
  const e = document.querySelector("#pageBody [data-scan]");
  (e &&
    !document.getElementById("live48") &&
    e.insertAdjacentHTML("afterend", '<div id="live48" class="live48"></div>'),
    ui48());
}),
  (window.renderScanPage = renderScanPage),
  (() => {
    const e = document.querySelector("#lcd47 .sc47top");
    e && e.insertAdjacentHTML("beforeend", '<span id="lcdLive48" class="lv48"></span>');
  })(),
  null == prefs.scanInstant48 && (prefs.scanInstant48 = !0));
const _ITEMS48 = ITEMS;
ITEMS = function () {
  const e = _ITEMS48();
  return (
    e.push({
      cat: "radio",
      id: "scanInstant48",
      type: "toggle",
      title: "Instant scanner",
      desc: "Keeps a live connection so calls play about a second after they end (instead of up to 30 s later)",
      apply: () => {
        SC.on &&
          (prefs.scanInstant48
            ? liveStart48()
            : (liveStop48(!0), (LIVE48.state = "off"), setPoll48(), ui48()));
      },
      kw: "scanner live realtime instant delay",
    }),
    e
  );
};
