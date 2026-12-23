const NEIGHBORS47 = {
  AL: ["MS", "TN", "GA", "FL"],
  AK: [],
  AZ: ["CA", "NV", "UT", "NM", "CO"],
  AR: ["MO", "TN", "MS", "LA", "TX", "OK"],
  CA: ["OR", "NV", "AZ"],
  CO: ["WY", "NE", "KS", "OK", "NM", "AZ", "UT"],
  CT: ["NY", "MA", "RI"],
  DE: ["MD", "PA", "NJ"],
  DC: ["MD", "VA"],
  FL: ["AL", "GA"],
  GA: ["FL", "AL", "TN", "NC", "SC"],
  HI: [],
  ID: ["WA", "OR", "NV", "UT", "WY", "MT"],
  IL: ["WI", "IA", "MO", "KY", "IN"],
  IN: ["IL", "MI", "OH", "KY"],
  IA: ["MN", "WI", "IL", "MO", "NE", "SD"],
  KS: ["NE", "MO", "OK", "CO"],
  KY: ["IL", "IN", "OH", "WV", "VA", "TN", "MO"],
  LA: ["TX", "AR", "MS"],
  ME: ["NH"],
  MD: ["VA", "WV", "PA", "DE", "DC"],
  MA: ["RI", "CT", "NY", "NH", "VT"],
  MI: ["OH", "IN", "WI"],
  MN: ["WI", "IA", "SD", "ND"],
  MS: ["LA", "AR", "TN", "AL"],
  MO: ["IA", "IL", "KY", "TN", "AR", "OK", "KS", "NE"],
  MT: ["ND", "SD", "WY", "ID"],
  NE: ["SD", "IA", "MO", "KS", "CO", "WY"],
  NV: ["ID", "UT", "AZ", "CA", "OR"],
  NH: ["VT", "ME", "MA"],
  NJ: ["DE", "PA", "NY"],
  NM: ["AZ", "UT", "CO", "OK", "TX"],
  NY: ["NJ", "PA", "CT", "MA", "VT"],
  NC: ["VA", "TN", "GA", "SC"],
  ND: ["MN", "SD", "MT"],
  OH: ["PA", "WV", "KY", "IN", "MI"],
  OK: ["KS", "MO", "AR", "TX", "NM", "CO"],
  OR: ["CA", "NV", "ID", "WA"],
  PA: ["NY", "NJ", "DE", "MD", "WV", "OH"],
  RI: ["CT", "MA"],
  SC: ["GA", "NC"],
  SD: ["ND", "MN", "IA", "NE", "WY", "MT"],
  TN: ["KY", "VA", "NC", "GA", "AL", "MS", "AR", "MO"],
  TX: ["NM", "OK", "AR", "LA"],
  UT: ["ID", "WY", "CO", "NM", "AZ", "NV"],
  VT: ["NY", "NH", "MA"],
  VA: ["NC", "TN", "KY", "WV", "MD", "DC"],
  WA: ["ID", "OR"],
  WV: ["OH", "PA", "MD", "VA", "KY"],
  WI: ["MI", "MN", "IA", "IL"],
  WY: ["MT", "SD", "NE", "CO", "UT", "ID"],
};
window.NEIGHBORS47 = NEIGHBORS47;
const KW47 =
    /scanner|police|sheriff|\bfire\s*(dep|dept|rescue|dispatch|&|and|\/)|fire ?department|\bfd\b|\bpd\b|\bems\b|dispatch|public[ -]?safety|rescue|\b911\b|emergency|trooper|highway patrol|state patrol|\bcounty\b.*(fire|police|ems)|\bp25\b|trunk/i,
  NOTKW47 =
    /\b(hits|music|fm \d|rock|pop|country music|christian|gospel|jazz|hip ?hop|dance|edm|lofi|radio \d+\.\d)\b/i,
  isScan47 = (t) => {
    const e = (t.name || "") + " " + (t.tags || "");
    return KW47.test(e) && !(NOTKW47.test(t.name || "") && !/scanner|police|sheriff|dispatch/i.test(e));
  };
async function scanStreams47(t, e) {
  const s = !(t = t || {}).cc || "US" === t.cc,
    a = US_STATES[e] || t.state || "",
    n = { hidebroken: !0, order: "clickcount", reverse: !0 },
    c = [];
  (a &&
    c.push(
      rb("/json/stations/search", Object.assign({ state: a, countrycode: t.cc || "US", limit: 500 }, n)),
    ),
    null != t.lat &&
      c.push(
        rb(
          "/json/stations/search",
          Object.assign(
            { geo_lat: t.lat, geo_long: t.lon, geo_distance: 3e5, has_geo_info: !0, limit: 500 },
            n,
          ),
        ),
      ));
  for (const e of [
    "scanner",
    "police",
    "police scanner",
    "fire",
    "fire department",
    "public safety",
    "ems",
    "sheriff",
    "dispatch",
    "emergency",
    "rescue",
    "911",
  ])
    c.push(
      rb(
        "/json/stations/search",
        Object.assign({ tag: e, tagExact: !1, countrycode: t.cc || (s ? "US" : void 0), limit: 120 }, n),
      ),
    );
  for (const e of ["scanner", "police", "sheriff", "fire dept", "dispatch"])
    c.push(
      rb(
        "/json/stations/search",
        Object.assign({ name: e, countrycode: t.cc || (s ? "US" : void 0), limit: 120 }, n),
      ),
    );
  const i = await Promise.all(c.map((t) => t.catch(() => []))),
    o = cleanStations([].concat(...i)).filter(isScan47),
    l = a.toLowerCase();
  for (const t of o)
    t._near47 = (null != t._km && t._km <= 250) || (!!l && (t.state || "").toLowerCase() === l);
  const r = o
      .filter((t) => t._near47)
      .sort((t, e) => (t._km ?? 400) - (e._km ?? 400) || (e.clickcount || 0) - (t.clickcount || 0)),
    d = o.filter((t) => !t._near47).sort((t, e) => (e.clickcount || 0) - (t.clickcount || 0));
  return r.concat(d);
}
function coverageCard47(t) {
  const e = [(t = t || {}).county || t.city, t.state].filter(Boolean).join(", ");
  return `<div class="hud card cov47"><div class="t">Can't find ${e ? esc(e) : "your area"}?</div>\n    <p class="stat">Many police departments encrypt their radio, so nobody can stream it. Most other feeds come from volunteers on Broadcastify, which Tunebox can't play inside the app — but you can open your area's page there.</p>\n    <div class="row2" style="margin-top:8px"><button class="btn small" data-cov47="bcfy">Find ${e ? esc(t.county || t.city) : "your area"} on Broadcastify</button><button class="btn ghost small" data-cov47="loc">Change location</button></div></div>`;
}
((window.scanStreams47 = scanStreams47), (window.coverageCard47 = coverageCard47));
const openUrl47 = (t) => {
  hasNative && Native.openIntent
    ? Native.openIntent("android.intent.action.VIEW", t)
    : window.open(t, "_blank");
};
$("#discOut").addEventListener(
  "click",
  (t) => {
    const e = t.target.closest("[data-cov47]");
    if (!e) return;
    t.stopPropagation();
    const s = radioLoc || {};
    if ("loc" === e.dataset.cov47) return void setManualLocation().then(() => renderScanner(!0));
    const a = [s.county || s.city, s.state].filter(Boolean).join(" ");
    openUrl47(
      "https://duckduckgo.com/?q=" +
        encodeURIComponent("!ducky site:broadcastify.com " + (a || "police scanner") + " live audio feeds"),
    );
  },
  !0,
);
const SCX = { prio: load("scanPrio47", {}), mute: load("scanMute47", {}), names: {} };
(null == prefs.scanSpeed47 && (prefs.scanSpeed47 = 1),
  null == prefs.scanCutIn47 && (prefs.scanCutIn47 = !0),
  null == prefs.scanSpike47 && (prefs.scanSpike47 = !0));
const tgKey47 = (t, e) => t + ":" + e,
  isPrio47 = (t, e) => !!SCX.prio[tgKey47(t, e)],
  isMuted47 = (t, e) => !!SCX.mute[tgKey47(t, e)];
function toggle47(t, e, s) {
  const a = "prio" === t ? SCX.prio : SCX.mute,
    n = tgKey47(e, s);
  return (
    a[n] ? delete a[n] : (a[n] = Date.now()),
    "prio" === t && a[n] && delete SCX.mute[n],
    "mute" === t && a[n] && delete SCX.prio[n],
    save("scanPrio47", SCX.prio),
    save("scanMute47", SCX.mute),
    !!a[n]
  );
}
window.toggle47 = toggle47;
const _getCalls47 = getCalls;
((getCalls = async function (t) {
  return (await _getCalls47.apply(this, arguments)).filter((e) => !isMuted47(t, e.tg));
}),
  (window.getCalls = getCalls));
const _scanPoll47 = scanPoll;
((scanPoll = async function () {
  if (!SC.on || !SC.sys) return _scanPoll47.apply(this, arguments);
  const t = P.queue.length,
    e = SC.sys.short,
    s = await _scanPoll47.apply(this, arguments);
  if (P.scanner === SC.token && P.queue.length > t) {
    const s = P.queue.splice(t),
      a = s.filter((t) => t.scanner && isPrio47(e, t.tg47)),
      n = s.filter((t) => !a.includes(t));
    (P.queue.splice(P.idx + 1, 0, ...a),
      P.queue.push(...n),
      a.length &&
        prefs.scanCutIn47 &&
        P.cur &&
        P.cur.scanner &&
        !isPrio47(e, P.cur.tg47) &&
        !audio.paused &&
        (toast("★ Priority: " + a[0].title.replace(/^\S+\s/, ""), 2500), next(!1)));
  }
  return (activity47(), renderLog47(), s);
}),
  (window.scanPoll = scanPoll));
const _callTrack47 = callTrack;
function applySpeed47() {
  const t = P.cur;
  if (t && t.scanner)
    try {
      const t = Math.max(1, Math.min(2, +prefs.scanSpeed47 || 1));
      ((ENG.el.defaultPlaybackRate = t), (ENG.el.playbackRate = t), (ENG.el.preservesPitch = !0));
    } catch (t) {}
}
((callTrack = function (t) {
  const e = _callTrack47.apply(this, arguments);
  return ((e.tg47 = t.tg), SC.sys && isPrio47(SC.sys.short, t.tg) && (e.title = "★ " + e.title), e);
}),
  (window.callTrack = callTrack));
const _loadCur47 = loadCur;
function replay47() {
  const t = P.queue
    .slice(0, P.idx + (P.cur && audio.currentTime > 3 ? 1 : 0))
    .reverse()
    .find((t) => t.scanner);
  if (!t)
    return void (P.cur && P.cur.scanner
      ? ((audio.currentTime = 0), audio.paused && audio.play(), toast("↺ Replaying this call", 1500))
      : toast("No call to replay yet"));
  const e = Object.assign({}, t, { id: t.id + ":r" + Date.now() });
  (P.queue.splice(P.idx + 1, 0, e), next(!1));
}
((loadCur = async function () {
  const t = await _loadCur47.apply(this, arguments);
  return (applySpeed47(), setTimeout(applySpeed47, 300), scanUI47(), t);
}),
  (window.loadCur = loadCur),
  document.addEventListener(
    "playing",
    (t) => {
      P.cur && P.cur.scanner && applySpeed47();
    },
    !0,
  ),
  (window.replay47 = replay47));
const ACT47 = { lastSpike: 0, sel: null };
function bins47(t, e = 60, s = 12) {
  const a = Date.now(),
    n = (6e4 * e) / s,
    c = new Array(s).fill(0);
  for (const e of t) {
    const t = Math.floor((a - e.time) / n);
    t >= 0 && t < s && c[s - 1 - t]++;
  }
  return c;
}
function activity47() {
  const t = bins47(SC.feed || []),
    e = t[t.length - 1],
    s = t.slice(0, -1).reduce((t, e) => t + e, 0) / (t.length - 1);
  if (
    prefs.scanSpike47 &&
    SC.on &&
    e >= 6 &&
    e >= 3 * Math.max(1, s) &&
    Date.now() - ACT47.lastSpike > 12e5
  ) {
    ACT47.lastSpike = Date.now();
    const t = (SC.sys ? SC.sys.name : "Scanner") + " is busy right now — " + e + " calls in 5 minutes";
    (toast("⚠ " + t, 4e3),
      log("scanner spike: " + t),
      document.hidden && hasNative && Native.notify && Native.notify(4711, "Scanner busy", t));
  }
  return t;
}
function meterHTML47() {
  const t = bins47(SC.feed || []),
    e = Math.max(1, ...t),
    s = t.reduce((t, e) => t + e, 0),
    a = t[t.length - 1] >= 6 ? "busy" : s >= 12 ? "active" : s ? "quiet" : "silent";
  return `<div class="act47"><div class="h47"><b>Activity</b><span class="lv47 ${a}">${{ busy: "Busy", active: "Active", quiet: "Quiet", silent: "No calls" }[a]}</span><span class="stat">${s} calls · last hour</span></div>\n    <div class="bars47">${t.map((t, s) => `<i style="--h:${Math.round((t / e) * 100)}%" title="${t} calls"></i>`).join("")}</div><div class="ax47"><span>60 min ago</span><span>now</span></div></div>`;
}
function logHTML47() {
  const t = Date.now(),
    e = {};
  for (const s of SC.feed || []) {
    if (t - s.time > 36e5) continue;
    const a = (e[s.tg] = e[s.tg] || { tg: s.tg, n: 0, sec: 0, last: 0 });
    (a.n++, (a.sec += s.len || 0), (a.last = Math.max(a.last, s.time)));
  }
  const s = Object.values(e).sort((t, e) => e.n - t.n);
  if (!s.length)
    return '<div class="log47"><div class="label">Call log <span class="r">last hour</span></div><p class="stat" style="padding:6px">No calls in the last hour.</p></div>';
  const a = SC.sys ? SC.sys.short : "";
  return `<div class="log47"><div class="label">Call log <span class="r">last hour · tap to filter</span></div><div class="list">${s
    .slice(0, 25)
    .map((t) => {
      const e = SC.tgs[t.tg] || {},
        s = tgCat(e),
        n = e.alpha || e.description || "Talkgroup " + t.tg;
      return `<div class="row lg47 ${ACT47.sel === t.tg ? "sel" : ""}" data-lg47="${t.tg}"><div class="catdot" style="--cc:${CAT[s].color}">${CAT[s].icon}</div>\n      <div class="meta"><div class="t">${isPrio47(a, t.tg) ? "★ " : ""}${esc(n)}</div><div class="s"><span>${t.n} call${1 === t.n ? "" : "s"} · ${Math.round(t.sec)}s talk · ${agoTxt(t.last)}</span></div></div>\n      <button class="ib tgb47 ${isPrio47(a, t.tg) ? "on" : ""}" data-tgp47="${t.tg}" aria-label="Priority">★</button><button class="ib tgb47" data-tgm47="${t.tg}" aria-label="Mute">🔇</button></div>`;
    })
    .join("")}</div></div>`;
}
function toolsHTML47() {
  const t = +prefs.scanSpeed47 || 1,
    e = SC.sys ? SC.sys.short : "",
    s = Object.keys(SCX.mute).filter((t) => t.startsWith(e + ":"));
  return `<div class="tools47"><div class="segmini sp47">${[1, 1.5, 2].map((e) => `<button class="${t === e ? "on" : ""}" data-sp47="${e}">${e}×</button>`).join("")}</div>\n    <button class="btn ghost small" data-rp47="1">↺ Replay last call</button>\n    <label class="cut47"><input type="checkbox" ${prefs.scanCutIn47 ? "checked" : ""} data-cut47="1"> ★ calls cut in</label></div>\n    ${
    s.length
      ? `<div class="stat mutes47">Muted: ${s
          .map((t) => {
            const e = +t.split(":")[1],
              s = SC.tgs[e] || {};
            return `<button class="chip small" data-tgm47="${e}">🔇 ${esc(s.alpha || "TG " + e)} ✕</button>`;
          })
          .join(" ")}</div>`
      : ""
  }`;
}
function renderLog47() {
  const t = $("#scan47");
  t && (t.innerHTML = toolsHTML47() + meterHTML47() + logHTML47());
}
((window.activity47 = activity47), (window.renderLog47 = renderLog47));
const _renderScanPage47 = renderScanPage;
((renderScanPage = function () {
  const t = SC.sys ? SC.sys.short : null;
  (ACT47.sys !== t && ((ACT47.sel = null), (ACT47.sys = t)), _renderScanPage47.apply(this, arguments));
  const e = $("#callFeed");
  e &&
    !$("#scan47") &&
    (e.previousElementSibling.insertAdjacentHTML("beforebegin", '<div id="scan47"></div>'), renderLog47());
}),
  (window.renderScanPage = renderScanPage));
const _renderFeed47 = renderFeed;
function markRows47() {
  const t = SC.sys ? SC.sys.short : "";
  $$("#callFeed .callrow").forEach((e) => {
    const s = (SC.feed || []).find((t) => "scan:" + t.id === e.dataset.id);
    s && isPrio47(t, s.tg) && e.classList.add("prio47");
  });
}
function scanUI47() {
  const t = P.cur,
    e = !(!t || !t.scanner);
  if ((document.body.classList.toggle("scan47", e), !e)) return;
  const s = (SC.tgs || {})[t.tg47] || {},
    a = t.cat || tgCat(s),
    n = SC.sys ? SC.sys.short : "",
    set = (t, e) => {
      const s = document.getElementById(t);
      s && (s.textContent = e);
    };
  (set("lcdSys47", (SC.sys ? SC.sys.name : "Scanner").toUpperCase()),
    set("lcdCat47", (CAT[a] || CAT.other).icon + " " + (CAT[a] || CAT.other).label.toUpperCase()),
    set("lcdCh47", s.alpha || s.description || t.title.replace(/^(★\s)?\S+\s/, "")),
    set(
      "lcdSub47",
      (s.description && s.alpha ? s.description + " · " : "") +
        (t.time
          ? new Date(t.time).toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" })
          : ""),
    ),
    set("lcdCnt47", (SC.feed || []).filter((t) => Date.now() - t.time < 36e5).length + " CALLS/HR"),
    set("lcdSp47", (+prefs.scanSpeed47 || 1) + "×"));
  const c = document.getElementById("lcdPr47");
  if (c) {
    const e = isPrio47(n, t.tg47);
    ((c.textContent = (e ? "★" : "☆") + " Priority"), c.classList.toggle("on", e));
  }
  const i = $("#lcd47");
  i && i.style.setProperty("--cc47", (CAT[a] || CAT.other).color);
}
((renderFeed = function () {
  if (null == ACT47.sel) return (_renderFeed47.apply(this, arguments), markRows47());
  const t = SC.feed;
  SC.feed = t.filter((t) => t.tg === ACT47.sel);
  try {
    _renderFeed47.apply(this, arguments);
  } finally {
    SC.feed = t;
  }
  markRows47();
}),
  (window.renderFeed = renderFeed),
  $("#pageBody").addEventListener(
    "click",
    (t) => {
      const e = SC.sys ? SC.sys.short : null;
      if (!e) return;
      const s = t.target.closest("[data-sp47]"),
        a = t.target.closest("[data-rp47]"),
        n = t.target.closest("[data-tgp47]"),
        c = t.target.closest("[data-tgm47]"),
        i = t.target.closest("[data-lg47]");
      if (s) ((prefs.scanSpeed47 = +s.dataset.sp47), savePrefs(), applySpeed47(), renderLog47());
      else if (a) replay47();
      else if (n) {
        const t = toggle47("prio", e, +n.dataset.tgp47);
        (toast(t ? "★ Priority channel — its calls jump the line" : "No longer a priority channel"),
          renderLog47(),
          renderFeed());
      } else if (c) {
        const t = toggle47("mute", e, +c.dataset.tgm47);
        if (((SC.feed = SC.feed.filter((e) => !t || e.tg !== +c.dataset.tgm47)), t)) {
          const t = +c.dataset.tgm47;
          for (let e = P.queue.length - 1; e > P.idx; e--)
            P.queue[e].scanner && P.queue[e].tg47 === t && P.queue.splice(e, 1);
        }
        (toast(t ? "Muted — you won't hear this channel" : "Unmuted"),
          ACT47.sel === +c.dataset.tgm47 && (ACT47.sel = null),
          renderLog47(),
          renderFeed());
      } else {
        if (!i) return;
        {
          const t = +i.dataset.lg47;
          ((ACT47.sel = ACT47.sel === t ? null : t), renderLog47(), renderFeed());
        }
      }
      t.stopPropagation();
    },
    !0,
  ),
  $("#pageBody").addEventListener(
    "change",
    (t) => {
      t.target.dataset && t.target.dataset.cut47 && ((prefs.scanCutIn47 = t.target.checked), savePrefs());
    },
    !0,
  ),
  (() => {
    const t = $("#full .stage") || $(".stage");
    t &&
      (t.insertAdjacentHTML(
        "beforeend",
        '<div id="lcd47" aria-live="polite"><div class="sc47top"><span class="led47"></span><span id="lcdSys47">SCANNER</span><span id="lcdCnt47" class="cnt47"></span></div>\n    <div class="lcdscr47"><div id="lcdCat47" class="cat47"></div><div id="lcdCh47" class="ch47">—</div><div id="lcdSub47" class="sub47"></div>\n    <div class="sig47"><i></i><i></i><i></i><i></i><i></i></div></div>\n    <div class="lcdbtns47"><button data-lcd47="rp">↺ Replay</button><button data-lcd47="sp" id="lcdSp47">1×</button><button data-lcd47="pr" id="lcdPr47">☆ Priority</button><button data-lcd47="mu">🔇 Mute</button></div></div>',
      ),
      $("#lcd47").addEventListener("click", (t) => {
        const e = t.target.closest("[data-lcd47]");
        if (!e) return;
        t.stopPropagation();
        const s = P.cur,
          a = SC.sys && SC.sys.short;
        if ("rp" === e.dataset.lcd47) replay47();
        else if ("sp" === e.dataset.lcd47) {
          const t = [1, 1.5, 2],
            e = t.indexOf(+prefs.scanSpeed47 || 1);
          ((prefs.scanSpeed47 = t[(e + 1) % 3]), savePrefs(), applySpeed47());
        } else
          s &&
            s.scanner &&
            a &&
            ("pr" === e.dataset.lcd47
              ? toggle47("prio", a, s.tg47)
              : (toggle47("mute", a, s.tg47), next(!1), toast("Muted this channel")));
        (scanUI47(), renderLog47());
      }));
  })(),
  (window.scanUI47 = scanUI47),
  vInterval(() => {
    if (P.cur && P.cur.scanner) {
      const t = $("#lcd47");
      t && t.classList.toggle("rx47", !audio.paused);
    }
  }, 400));
const _ITEMS47 = ITEMS;
ITEMS = function () {
  const t = _ITEMS47();
  return (
    t.push(
      {
        cat: "radio",
        id: "scanCutIn47",
        type: "toggle",
        title: "Priority calls cut in",
        desc: "A ★ channel's call interrupts whatever call is playing",
        kw: "scanner priority",
      },
      {
        cat: "radio",
        id: "scanSpike47",
        type: "toggle",
        title: "Busy-scanner alert",
        desc: "Tells you when a system suddenly gets a lot of calls",
        kw: "scanner spike busy alert",
      },
      {
        cat: "radio",
        id: "scanSpeed47",
        type: "select",
        title: "Scanner playback speed",
        desc: "Catch up on calls faster",
        options: [
          ["1", "1×"],
          ["1.5", "1.5×"],
          ["2", "2×"],
        ],
        apply: () => {
          ((prefs.scanSpeed47 = +prefs.scanSpeed47), applySpeed47());
        },
        kw: "scanner speed fast",
      },
    ),
    t
  );
};
