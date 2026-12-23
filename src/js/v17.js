Object.assign(prefs, Object.assign({ jamName: "" }, load("prefs", {})));
const RT17 = {
  ws: null,
  ref: 0,
  topic: "",
  joined: !1,
  hb: null,
  retry: 0,
  handlers: {},
  closing: !1,
  presKey: "",
  joinPayload: null,
  pres: {},
};
function rtUrl17() {
  return (
    SB9.url.replace(/^http/, "ws").replace(/\/$/, "") +
    "/realtime/v1/websocket?apikey=" +
    encodeURIComponent(SB9.key) +
    "&vsn=1.0.0"
  );
}
function rtSend17(e, t, a) {
  if (!RT17.ws || 1 !== RT17.ws.readyState) return !1;
  try {
    return (
      RT17.ws.send(
        JSON.stringify({
          topic: a || RT17.topic,
          event: e,
          payload: t || {},
          ref: String(++RT17.ref),
          join_ref: RT17.joinRef || null,
        }),
      ),
      !0
    );
  } catch (e) {
    return !1;
  }
}
function rtConnect17(e, t, a) {
  (rtClose17(),
    (RT17.closing = !1),
    (RT17.topic = "realtime:" + e),
    (RT17.presKey = t),
    (RT17.meta = a),
    (RT17.pres = {}));
  const open = () => {
    let e;
    try {
      e = new WebSocket(rtUrl17());
    } catch (e) {
      return void jamStatus17("Can't reach the server");
    }
    ((RT17.ws = e),
      (RT17.joined = !1),
      (e.onopen = () => {
        ((RT17.retry = 0), (RT17.joinRef = String(++RT17.ref)));
        const a = { config: { broadcast: { self: !1, ack: !1 }, presence: { key: t }, private: !1 } };
        (acct9 && acct9.access && (a.access_token = acct9.access),
          e.send(
            JSON.stringify({
              topic: RT17.topic,
              event: "phx_join",
              payload: a,
              ref: RT17.joinRef,
              join_ref: RT17.joinRef,
            }),
          ),
          clearInterval(RT17.hb),
          (RT17.hb = setInterval(() => {
            try {
              e.send(
                JSON.stringify({
                  topic: "phoenix",
                  event: "heartbeat",
                  payload: {},
                  ref: String(++RT17.ref),
                }),
              );
            } catch (e) {}
          }, 25e3)));
      }),
      (e.onmessage = (e) => {
        let t;
        try {
          t = JSON.parse(e.data);
        } catch (e) {
          return;
        }
        rtIn17(t);
      }),
      (e.onclose = () => {
        if ((clearInterval(RT17.hb), (RT17.joined = !1), RT17.closing || !JAM17.code)) return;
        jamStatus17("Reconnecting…");
        const e = Math.min(15e3, 800 * Math.pow(2, RT17.retry++));
        setTimeout(() => {
          !RT17.closing && JAM17.code && open();
        }, e);
      }),
      (e.onerror = () => {}));
  };
  open();
}
function rtClose17() {
  if (((RT17.closing = !0), clearInterval(RT17.hb), RT17.ws))
    try {
      (rtSend17("phx_leave", {}), RT17.ws.close());
    } catch (e) {}
  ((RT17.ws = null), (RT17.joined = !1));
}
function rtIn17(e) {
  if (e && e.topic === RT17.topic)
    if ("phx_reply" !== e.event || e.ref !== RT17.joinRef) {
      if ("presence_state" === e.event) return ((RT17.pres = {}), void presMerge17(e.payload || {}, {}));
      if ("presence_diff" !== e.event) {
        if (
          ("broadcast" === e.event &&
            e.payload &&
            "broadcast" === e.payload.type &&
            jamIn17(String(e.payload.event || ""), e.payload.payload || {}),
          "phx_error" === e.event || "phx_close" === e.event)
        )
          try {
            RT17.ws.close();
          } catch (e) {}
      } else presMerge17((e.payload || {}).joins || {}, (e.payload || {}).leaves || {});
    } else
      e.payload && "ok" === e.payload.status
        ? ((RT17.joined = !0),
          rtSend17("presence", { type: "presence", event: "track", payload: RT17.meta }),
          jamStatus17(""),
          jamOnJoined17())
        : jamStatus17(
            "Couldn't join (" +
              ((e.payload &&
                e.payload.response &&
                (e.payload.response.reason || e.payload.response.message)) ||
                "server said no") +
              ")",
          );
}
function presMerge17(e, t) {
  (Object.keys(t).forEach((e) => delete RT17.pres[e]),
    Object.entries(e).forEach(([e, t]) => {
      const a = (t && t.metas && t.metas[0]) || {};
      RT17.pres[e] = {
        name: clip17(a.name, 30) || "Listener",
        host: !!a.host,
        at: +a.at || 0,
        dev: clip17(a.dev, 10),
      };
    }),
    jamMembersChanged17());
}
const clip17 = (e, t) =>
  String(e ?? "")
    .replace(/[\u0000-\u001f<>]/g, "")
    .slice(0, t);
function bcast17(e, t) {
  return rtSend17("broadcast", {
    type: "broadcast",
    event: e,
    payload: Object.assign({ from: RT17.presKey }, t),
  });
}
const JAM17 = {
    code: "",
    role: "",
    id: "",
    allow: !1,
    offset: 0,
    rtt: 1e9,
    hostKey: "",
    state: null,
    applying: !1,
    lastSent: 0,
    loadingId: "",
    rate: {},
    pings: {},
  },
  CODE_ABC17 = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
function newCode17() {
  const e = new Uint32Array(6);
  return (crypto.getRandomValues(e), [...e].map((e) => CODE_ABC17[e % 31]).join(""));
}
function myName17() {
  return clip17(
    prefs.jamName || (acct9 && acct9.user && acct9.user.name) || (window.DESKTOP ? "PC" : "Phone"),
    30,
  );
}
function jamReady17() {
  return "function" == typeof sbReady9 && sbReady9();
}
function startJam17() {
  jamReady17()
    ? ((JAM17.code = newCode17()),
      (JAM17.role = "host"),
      (JAM17.id = uid()),
      (JAM17.hostKey = JAM17.id),
      (JAM17.allow = !1),
      (JAM17.state = null),
      rtConnect17("tbx-jam-" + JAM17.code, JAM17.id, {
        name: myName17(),
        host: !0,
        at: Date.now(),
        dev: window.DESKTOP ? "pc" : "phone",
      }),
      jamUI17(),
      toast("Session started — share code " + JAM17.code, 3e3))
    : jamNotReady17();
}
function joinJam17(e) {
  ((e = String(e || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")),
    /^[A-HJ-NP-Z2-9]{6}$/.test(e)
      ? jamReady17()
        ? (JAM17.code && leaveJam17(!0),
          (JAM17.code = e),
          (JAM17.role = "guest"),
          (JAM17.id = uid()),
          (JAM17.hostKey = ""),
          (JAM17.state = null),
          (JAM17.offset = 0),
          (JAM17.rtt = 1e9),
          rtConnect17("tbx-jam-" + e, JAM17.id, {
            name: myName17(),
            host: !1,
            at: Date.now(),
            dev: window.DESKTOP ? "pc" : "phone",
          }),
          jamUI17(),
          jamStatus17("Joining…"))
        : jamNotReady17()
      : toast("That code doesn't look right — it's 6 letters/numbers"));
}
function leaveJam17(e) {
  JAM17.code &&
    ("host" === JAM17.role && bcast17("end", {}),
    rtClose17(),
    (JAM17.code = ""),
    (JAM17.role = ""),
    (JAM17.state = null),
    (RT17.pres = {}),
    document.body.classList.remove("jam17on"),
    jamUI17(),
    e || toast("Left the session"));
}
function jamOnJoined17() {
  if ("host" === JAM17.role) sendState17(!0);
  else {
    bcast17("hello", {});
    for (let e = 0; e < 6; e++) setTimeout(ping17, 150 + 350 * e);
  }
  jamUI17();
}
function jamNotReady17() {
  openSheet(
    '<div class="jam17s"><h3>Listen together</h3><p class="dim">Listen Together runs on Tunebox\'s server — the same one accounts use, which isn\'t set up yet. Once it is, start a session here and share the code.</p><button class="btn" data-o="ok">OK</button></div>',
    () => !1,
  );
}
function shareSong17(e) {
  if (!e) return null;
  if (e.live)
    return /^https:\/\//.test(e.stream || "")
      ? {
          live: !0,
          title: clip17(e.title, 120),
          artist: "Live radio",
          url: String(e.stream).slice(0, 400),
          uuid: clip17(e.uuid, 64),
          thumb: /^https:\/\//.test(e.thumb || "") ? e.thumb : "",
        }
      : null;
  const t = e.altOf || e.id;
  return {
    id: isSongId(t) ? t : "",
    title: clip17(e.title, 120),
    artist: clip17(e.artist, 120),
    thumb: /^https:\/\//.test(e.thumb || "") ? String(e.thumb).slice(0, 400) : "",
    durSec: +e.durSec || 0,
    local: !isSongId(t),
  };
}
function sendState17(e) {
  if ("host" !== JAM17.role || !RT17.joined) return;
  const t = Date.now();
  if (!e && t - JAM17.lastSent < 300) return;
  JAM17.lastSent = t;
  const a = P.queue
    .slice(P.idx + 1, P.idx + 11)
    .map(shareSong17)
    .filter(Boolean);
  bcast17("state", {
    v: 1,
    song: shareSong17(P.cur),
    pos: +(audio.currentTime || 0).toFixed(3),
    at: t,
    playing: !!P.cur && !audio.paused,
    rate: audio.playbackRate || 1,
    up: a,
    allow: JAM17.allow,
    host: myName17(),
  });
}
(["play", "pause", "seeked", "loadedmetadata", "ratechange"].forEach((e) =>
  audio.addEventListener(e, () => {
    "host" === JAM17.role && setTimeout(() => sendState17(!0), "loadedmetadata" === e ? 400 : 30);
  }),
),
  setInterval(() => {
    "host" === JAM17.role && sendState17(!1);
  }, 4e3));
const SONG_OK17 = (e) =>
  e &&
  "object" == typeof e &&
  (e.live ? /^https:\/\//.test(e.url || "") : "" === e.id || isSongId(e.id)) &&
  "string" == typeof e.title;
function rateOk17(e, t, a) {
  const s = Date.now(),
    o = (JAM17.rate[e] = (JAM17.rate[e] || []).filter((e) => s - e < a));
  return !(o.length >= t || (o.push(s), 0));
}
function jamIn17(e, t) {
  const a = clip17(t.from, 40);
  if (a && a !== RT17.presKey && rateOk17(a + ":" + e, "pong" === e || "ping" === e ? 20 : 12, 2e3)) {
    if ("react" === e) {
      const e = String(t.e || "");
      return void (REACT17.includes(e) && floatReact17(e, (RT17.pres[a] || {}).name || "Someone"));
    }
    if ("end" === e && "guest" === JAM17.role && a === JAM17.hostKey)
      return (leaveJam17(!0), void toast("The host ended the session", 3e3));
    if ("host" !== JAM17.role) {
      if ("pong" === e && t.to === RT17.presKey) {
        const e = Date.now(),
          a = e - (+t.t0 || e);
        return void (
          a >= 0 &&
          a < JAM17.rtt + 30 &&
          (a < JAM17.rtt && (JAM17.rtt = a), (JAM17.offset = (+t.th || e) - (+t.t0 + e) / 2))
        );
      }
      if ("state" === e) {
        if (!JAM17.hostKey) {
          const e = RT17.pres[a];
          e && e.host
            ? (JAM17.hostKey = a)
            : Object.values(RT17.pres).some((e) => e.host) || (JAM17.hostKey = a);
        }
        if (a !== JAM17.hostKey) return;
        if (t.song && !SONG_OK17(t.song)) return;
        ((JAM17.state = {
          song: t.song,
          pos: +t.pos || 0,
          at: +t.at || Date.now(),
          playing: !!t.playing,
          rate: Math.max(0.5, Math.min(2, +t.rate || 1)),
          up: Array.isArray(t.up) ? t.up.filter(SONG_OK17).slice(0, 10) : [],
          allow: !!t.allow,
          host: clip17(t.host, 30),
        }),
          follow17(),
          jamUI17(!0));
      }
    } else {
      if ("hello" === e) return void sendState17(!0);
      if ("ping" === e) return void bcast17("pong", { t0: +t.t0 || 0, th: Date.now(), to: a });
      if ("add" === e && SONG_OK17(t.song) && !t.song.live && t.song.id) {
        const e = (RT17.pres[a] || {}).name || "Someone",
          s = Object.assign({ source: "youtube" }, t.song, {
            title: clip17(t.song.title, 120),
            artist: clip17(t.song.artist, 120),
          });
        return (
          "function" == typeof remember && remember(s),
          P.queue.splice(P.idx + 1, 0, s),
          P.orig && P.orig.push(s),
          toast("🎵 " + e + " added “" + s.title + "”", 2600),
          void sendState17(!0)
        );
      }
      if ("cmd" === e && JAM17.allow) {
        const e = String(t.c || ""),
          s = (RT17.pres[a] || {}).name || "Someone";
        if ("toggle" === e) toggle();
        else if ("next" === e) next(!1);
        else if ("prev" === e) prev();
        else {
          if (!("seek" === e && isFinite(+t.t) && +t.t >= 0)) return;
          try {
            audio.currentTime = +t.t;
          } catch (e) {}
        }
        return void toast(
          s +
            ": " +
            {
              toggle: audio.paused ? "paused" : "played",
              next: "skipped",
              prev: "went back",
              seek: "jumped",
            }[e],
          1600,
        );
      }
    }
  }
}
function ping17() {
  "guest" === JAM17.role && RT17.joined && bcast17("ping", { t0: Date.now() });
}
setInterval(() => {
  "guest" === JAM17.role && RT17.joined && ping17();
}, 3e4);
const sameSong17 = (e, t) =>
  e &&
  t &&
  (e.live
    ? t.live && e.url === t.url
    : (e.id && (t.altOf || t.id) === e.id) || (!e.id && t.jamKey === e.title + "|" + e.artist));
function expected17() {
  const e = JAM17.state;
  return e ? e.pos + (e.playing ? ((Date.now() + JAM17.offset - e.at) / 1e3) * e.rate : 0) : 0;
}
async function follow17() {
  const e = JAM17.state;
  if (e && "guest" === JAM17.role)
    if (e.song) {
      if (!P.cur || !sameSong17(e.song, P.cur)) {
        const t = e.song.live ? e.song.url : e.song.id || e.song.title + "|" + e.song.artist;
        if (JAM17.loadingId === t) return;
        JAM17.loadingId = t;
        let a = null;
        if (e.song.live)
          a = {
            id: "radio:" + (e.song.uuid || uid()),
            title: e.song.title,
            artist: "Live radio",
            stream: e.song.url,
            live: !0,
            thumb: e.song.thumb,
            uuid: e.song.uuid,
          };
        else if (e.song.id) a = Object.assign({ source: "youtube" }, e.song);
        else {
          try {
            const t = (await withTimeout(searchYT(e.song.title + " " + e.song.artist, "songs"), 9e3, "match"))
              .items[0];
            t &&
              (a = Object.assign({ source: "youtube" }, t, { jamKey: e.song.title + "|" + e.song.artist }));
          } catch (e) {}
          if (!a)
            return (
              toast("The host is playing a file from their device that isn't on YouTube Music", 3e3),
              void (JAM17.loadingId = "")
            );
        }
        if (JAM17.state !== e && !sameSong17(JAM17.state.song, a)) return void (JAM17.loadingId = "");
        ((JAM17.applying = !0), (P.closed = !1), playList([a], 0, "LISTEN TOGETHER"));
        const done = () => {
          (audio.removeEventListener("loadedmetadata", done),
            (JAM17.applying = !1),
            (JAM17.loadingId = ""),
            sync17(!0));
        };
        return (
          audio.addEventListener("loadedmetadata", done),
          void setTimeout(() => {
            JAM17.loadingId === t && ((JAM17.loadingId = ""), (JAM17.applying = !1));
          }, 15e3)
        );
      }
      sync17(!0);
    } else audio.paused || audio.pause();
}
const SY17 = { lastSeek: 0, nudging: !1 };
function sync17(e) {
  const t = JAM17.state;
  if (!t || "guest" !== JAM17.role || JAM17.applying || !P.cur || !sameSong17(t.song, P.cur)) return;
  if (!t.playing) {
    if (
      (audio.paused || ((JAM17.applying = !0), audio.pause(), setTimeout(() => (JAM17.applying = !1), 50)),
      Math.abs((audio.currentTime || 0) - t.pos) > 0.5)
    )
      try {
        audio.currentTime = t.pos;
      } catch (e) {}
    return;
  }
  if (t.song.live) return void (audio.paused && audio.play().catch(() => {}));
  const a = expected17(),
    s = (audio.currentTime || 0) - a,
    o = audio.duration || 0;
  if (o && a > o - 0.5) return;
  if (audio.paused && !JAM17.localPause) {
    try {
      audio.currentTime = Math.max(0, a + 0.15);
    } catch (e) {}
    return (audio.play().catch(() => {}), void (SY17.lastSeek = Date.now()));
  }
  const n = ENG.el;
  if (Math.abs(s) > 0.9 || (e && Math.abs(s) > 0.35)) {
    if (Date.now() - SY17.lastSeek > 2500 || e) {
      try {
        audio.currentTime = Math.max(0, a + 0.12);
      } catch (e) {}
      SY17.lastSeek = Date.now();
    }
  } else if (Math.abs(s) > 0.06) {
    const e = Math.max(0.95, Math.min(1.05, t.rate * (1 - 0.25 * s)));
    n && ((n.playbackRate = e), (SY17.nudging = !0));
  } else SY17.nudging && n && ((n.playbackRate = t.rate), (SY17.nudging = !1));
}
setInterval(() => {
  "guest" !== JAM17.role || audio.paused || sync17(!1);
}, 1e3);
const _toggle17 = toggle,
  _next17 = next,
  _prev17 = prev;
((toggle = function () {
  return "guest" === JAM17.role
    ? JAM17.state && JAM17.state.allow
      ? void bcast17("cmd", { c: "toggle" })
      : void (audio.paused
          ? ((JAM17.localPause = !1), sync17(!0), audio.paused && audio.play().catch(() => {}))
          : ((JAM17.localPause = !0),
            audio.pause(),
            toast("Paused for you — the session keeps playing", 2200)))
    : _toggle17.apply(this, arguments);
}),
  (next = function (e) {
    if ("guest" === JAM17.role) {
      if (e) return;
      return JAM17.state && JAM17.state.allow
        ? void bcast17("cmd", { c: "next" })
        : void toast("The host picks the songs — suggest one from any song's menu", 2400);
    }
    return _next17.apply(this, arguments);
  }),
  (prev = function () {
    if ("guest" !== JAM17.role) return _prev17.apply(this, arguments);
    JAM17.state && JAM17.state.allow
      ? bcast17("cmd", { c: "prev" })
      : toast("The host controls playback", 1800);
  }),
  (window.toggle = toggle),
  (window.next = next),
  (window.prev = prev));
const REACT17 = ["🔥", "❤️", "😂", "👏", "🎉", "😮", "💃", "🙌"];
function react17(e) {
  JAM17.code &&
    REACT17.includes(e) &&
    rateOk17("me:react", 6, 3e3) &&
    (bcast17("react", { e }), floatReact17(e, "You"));
}
function floatReact17(e, t) {
  const a = document.createElement("div");
  ((a.className = "jam17f"),
    (a.innerHTML = `<span class="e">${e}</span><span class="w">${esc(t)}</span>`),
    (a.style.left = 55 + 35 * Math.random() + "%"),
    document.body.appendChild(a),
    setTimeout(() => a.remove(), 2600));
}
function jamStatus17(e) {
  JAM17.status = e;
  const t = $("#jam17st");
  (t && (t.textContent = e), jamPill17());
}
function jamMembersChanged17() {
  ("guest" === JAM17.role && JAM17.hostKey && !RT17.pres[JAM17.hostKey] && JAM17.state
    ? jamStatus17("The host's connection dropped — waiting…")
    : JAM17.status && /waiting/.test(JAM17.status) && jamStatus17(""),
    jamUI17(!0));
}
function jamPill17() {
  let e = $("#jam17p");
  if (!JAM17.code) return (e && e.remove(), void document.body.classList.remove("jam17on"));
  (document.body.classList.add("jam17on"),
    e ||
      (document.body.insertAdjacentHTML(
        "beforeend",
        '<button id="jam17p" aria-label="Listen together"></button>',
      ),
      (e = $("#jam17p")),
      (e.onclick = jamSheet17)));
  const t = Object.keys(RT17.pres).length || 1;
  e.innerHTML = `<span class="d ${RT17.joined ? "on" : ""}"></span>${"host" === JAM17.role ? "Hosting" : "Listening with " + esc((JAM17.state && JAM17.state.host) || "…")} · ${t} 🎧`;
}
function jamUI17(e) {
  (jamPill17(), $("#jam17") && ($("#jam17").innerHTML = jamBody17()));
}
function jamBody17() {
  if (!JAM17.code)
    return `<h3>Listen together</h3><p class="dim">Hear the same song at the same moment as your friends — on phones or PCs.</p>\n    <button class="btn" data-j17="start">Start a session</button>\n    <div class="jam17or">or join one</div>\n    <div class="row2"><input id="jam17code" maxlength="7" placeholder="Code" autocapitalize="characters" autocomplete="off"><button class="btn ghost" data-j17="join">Join</button></div>\n    <input id="jam17name" style="margin-top:12px" maxlength="30" placeholder="Your name (shown to others)" value="${esc(prefs.jamName || "")}">`;
  const e = Object.entries(RT17.pres).sort((e, t) => t[1].host - e[1].host || e[1].at - t[1].at),
    t = JAM17.state,
    a = "host" === JAM17.role ? P.cur : t && t.song;
  return `<h3>${"host" === JAM17.role ? "Your session" : "Listening together"}</h3>\n    <div class="jam17code"><span>${JAM17.code.slice(0, 3)} ${JAM17.code.slice(3)}</span><button class="btn small" data-j17="share">Invite</button></div>\n    <p class="dim" id="jam17st">${esc(JAM17.status || (RT17.joined ? "" : "Connecting…"))}</p>\n    ${a ? `<div class="jam17now">${artHTML({ title: a.title, thumb: a.thumb })}<div><b>${esc(a.title || "")}</b><small>${esc(a.artist || "")}</small></div></div>` : ""}\n    <div class="jam17re">${REACT17.map((e) => `<button data-j17r="${e}">${e}</button>`).join("")}</div>\n    <div class="jam17m">${e.map(([e, t]) => `<div><span class="av">${esc((t.name || "?")[0].toUpperCase())}</span>${esc(t.name)}${e === RT17.presKey ? " (you)" : ""}${t.host ? " <em>host</em>" : ""}</div>`).join("") || '<p class="dim">Just you so far — invite someone</p>'}</div>\n    ${"host" === JAM17.role ? `<label class="jam17t"><input type="checkbox" data-j17="allow" ${JAM17.allow ? "checked" : ""}> Let everyone play, pause and skip</label>` : `<p class="dim">${t && t.allow ? "Everyone can control playback." : "The host controls playback. Suggest songs from any song's ⋯ menu."}</p>`}\n    <button class="btn ghost" data-j17="leave">${"host" === JAM17.role ? "End session" : "Leave"}</button>`;
}
function jamSheet17() {
  openSheet(`<div id="jam17" class="jam17s">${jamBody17()}</div>`, () => !0);
}
function suggest17(e) {
  if ("guest" !== JAM17.role || !e) return !1;
  const t = shareSong17(e);
  return t && t.id
    ? (bcast17("add", { song: t }), toast("Suggested “" + t.title + "” to the session", 2e3), !0)
    : (toast("Only songs from YouTube Music can be suggested"), !0);
}
(document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-j17r]");
  if (t) return void react17(t.dataset.j17r);
  const a = e.target.closest("[data-j17]");
  if (!a) return;
  const s = a.dataset.j17,
    o = $("#jam17name");
  if (
    (o &&
      o.value.trim() !== (prefs.jamName || "") &&
      ((prefs.jamName = clip17(o.value.trim(), 30)), savePrefs()),
    "start" === s && startJam17(),
    "join" === s && joinJam17(($("#jam17code") || {}).value),
    "leave" === s && (leaveJam17(), closeSheet()),
    "allow" === s && ((JAM17.allow = !!a.checked), sendState17(!0)),
    "share" === s)
  ) {
    const e = `🎧 Listen with me on Tunebox — code ${JAM17.code}\ntunebox://jam/${JAM17.code}`;
    if (hasNative && Native.shareText) Native.shareText(e);
    else
      try {
        (navigator.clipboard.writeText(e), toast("Invite copied"));
      } catch (e) {
        toast("Code: " + JAM17.code);
      }
  }
  jamUI17();
}),
  (() => {
    const e = $("#extras"),
      t = $("#queueBtn");
    if (!e || $("#jamBtn")) return;
    const a = document.createElement("button");
    ((a.id = "jamBtn"),
      (a.innerHTML =
        '<svg viewBox="0 0 24 24"><path d="M16 11c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 3-1.34 3-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>Together'),
      (a.onclick = jamSheet17),
      t && t.nextSibling ? e.insertBefore(a, t.nextSibling) : e.appendChild(a));
  })(),
  ["playNext", "addQueue"].forEach((e) => {
    const t = window[e];
    "function" == typeof t &&
      (window[e] = function (e) {
        if (!suggest17(e)) return t.apply(this, arguments);
      });
  }));
