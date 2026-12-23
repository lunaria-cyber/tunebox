const OMHZ = "https://api.openmhz.com",
  US_STATES = {
    AL: "Alabama",
    AK: "Alaska",
    AZ: "Arizona",
    AR: "Arkansas",
    CA: "California",
    CO: "Colorado",
    CT: "Connecticut",
    DE: "Delaware",
    DC: "District of Columbia",
    FL: "Florida",
    GA: "Georgia",
    HI: "Hawaii",
    ID: "Idaho",
    IL: "Illinois",
    IN: "Indiana",
    IA: "Iowa",
    KS: "Kansas",
    KY: "Kentucky",
    LA: "Louisiana",
    ME: "Maine",
    MD: "Maryland",
    MA: "Massachusetts",
    MI: "Michigan",
    MN: "Minnesota",
    MS: "Mississippi",
    MO: "Missouri",
    MT: "Montana",
    NE: "Nebraska",
    NV: "Nevada",
    NH: "New Hampshire",
    NJ: "New Jersey",
    NM: "New Mexico",
    NY: "New York",
    NC: "North Carolina",
    ND: "North Dakota",
    OH: "Ohio",
    OK: "Oklahoma",
    OR: "Oregon",
    PA: "Pennsylvania",
    RI: "Rhode Island",
    SC: "South Carolina",
    SD: "South Dakota",
    TN: "Tennessee",
    TX: "Texas",
    UT: "Utah",
    VT: "Vermont",
    VA: "Virginia",
    WA: "Washington",
    WV: "West Virginia",
    WI: "Wisconsin",
    WY: "Wyoming",
  },
  stateCode = (e) => {
    if (!e) return "";
    const t = String(e).trim();
    return US_STATES[t.toUpperCase()]
      ? t.toUpperCase()
      : Object.keys(US_STATES).find((e) => US_STATES[e].toLowerCase() === t.toLowerCase()) || "";
  },
  CAT = {
    police: { label: "Police", color: "#4d8dff", icon: "🚓" },
    fire: { label: "Fire", color: "#ff5a3c", icon: "🚒" },
    ems: { label: "EMS", color: "#ffd23f", icon: "🚑" },
    other: { label: "Other", color: "#8b97ab", icon: "📻" },
  };
function tgCat(e) {
  const t = [e && e.tag, e && e.description, e && e.alpha, e && e.group]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return /law|police|sheriff|\bpd\b|patrol|trooper|swat|marshal|corrections|detective/.test(t)
    ? "police"
    : /fire|\bfd\b|rescue|hazmat|\bengine\b|ladder/.test(t)
      ? "fire"
      : /ems|medic|ambulance|hospital|\bmed\b|medical/.test(t)
        ? "ems"
        : "other";
}
const agoTxt = (e) => {
  const t = Math.max(0, Math.round((Date.now() - e) / 1e3));
  return t < 60
    ? t + "s ago"
    : t < 3600
      ? Math.round(t / 60) + "m ago"
      : t < 86400
        ? Math.round(t / 3600) + "h ago"
        : Math.round(t / 86400) + "d ago";
};
async function webJSON(e, t) {
  const s = "undefined" != typeof AbortController ? new AbortController() : null,
    a = setTimeout(() => s && s.abort(), t || 15e3);
  try {
    const t = await fetch(e, {
        signal: s && s.signal,
        credentials: "omit",
        headers: { Accept: "application/json" },
      }),
      a = await t.text();
    let n;
    try {
      n = JSON.parse(a);
    } catch (e) {
      throw new Error(
        /cloudflare|challenge|<html/i.test(a)
          ? "blocked by a security check"
          : "unreadable reply (HTTP " + t.status + ")",
      );
    }
    if (!t.ok) throw new Error((n && n.message) || "HTTP " + t.status);
    return n;
  } catch (t) {
    log("openmhz web fetch", e.replace(OMHZ, ""), t.message);
    try {
      return await getJSON(e);
    } catch (e) {
      throw new Error("The user aborted a request." === t.message ? "timed out" : t.message);
    }
  } finally {
    clearTimeout(a);
  }
}
let omhzSystems = null,
  omhzAt = 0;
async function getSystems(e) {
  if (!e && omhzSystems && Date.now() - omhzAt < 36e5) return omhzSystems;
  const t = await webJSON(OMHZ + "/systems"),
    s = (Array.isArray(t) ? t : t.systems || [])
      .map((e) => ({
        short: e.shortName,
        name: e.name || e.shortName,
        city: e.city || "",
        state: e.state || "",
        county: e.county || "",
        country: e.country || "",
        desc: e.description || "",
        type: e.systemType || "",
        last: e.lastActive ? new Date(e.lastActive).getTime() : 0,
        avg: +e.callAvg || 0,
        active: !1 !== e.active,
      }))
      .filter((e) => e.short);
  return ((omhzSystems = s), (omhzAt = Date.now()), s);
}
const tgCache = new Map();
async function getTalkgroups(e) {
  if (tgCache.has(e)) return tgCache.get(e);
  let t = {};
  try {
    const s = await webJSON(OMHZ + "/" + e + "/talkgroups"),
      a = s.talkgroups || s,
      n = Array.isArray(a) ? a : Object.entries(a || {}).map(([e, t]) => Object.assign({ num: +e }, t));
    for (const e of n) e && null != e.num && (t[e.num] = e);
  } catch (t) {
    log("talkgroups", e, t.message);
  }
  return (tgCache.set(e, t), t);
}
function callUrl(e) {
  const t = e.url || e.filename || "";
  return /^https?:/.test(t) ? t : t ? "https://media.openmhz.com/" + t.replace(/^\//, "") : "";
}
async function getCalls(e, t, s) {
  const a = t && t.length ? "filter-type=talkgroup&filter-code=" + encodeURIComponent(t.join(",")) : "",
    n = OMHZ + "/" + e + "/calls" + (s ? "/newer?time=" + s + (a ? "&" + a : "") : a ? "?" + a : ""),
    i = await webJSON(n);
  return (i.calls || (Array.isArray(i) ? i : []))
    .map((e) => ({
      id: e._id || e.id || e.filename,
      tg: e.talkgroupNum,
      time: new Date(e.time).getTime() || 0,
      len: +e.len || 0,
      url: callUrl(e),
    }))
    .filter((e) => e.url && e.id)
    .sort((e, t) => e.time - t.time);
}
const SC = {
  on: !1,
  sys: null,
  tgs: {},
  cat: "all",
  seen: new Set(),
  last: 0,
  timer: null,
  feed: [],
  token: null,
};
function callTrack(e) {
  const t = SC.tgs[e.tg] || {},
    s = tgCat(t);
  return {
    id: "scan:" + e.id,
    direct: !0,
    scanner: !0,
    cat: s,
    stream: e.url,
    durSec: Math.round(e.len),
    title: (CAT[s].icon + " " + (t.alpha || t.description || "Talkgroup " + e.tg)).trim(),
    artist:
      SC.sys.name +
      " · " +
      new Date(e.time).toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" }),
    time: e.time,
    thumb: "",
  };
}
function catNums(e) {
  if ("all" === e) return [];
  const t = Object.values(SC.tgs)
    .filter((t) => tgCat(t) === e)
    .map((e) => e.num);
  return t.length ? t : [-1];
}
async function scanStart() {
  if (!SC.sys) return;
  (scanStop(!0), (SC.on = !0), (SC.token = {}));
  const e = SC.token;
  toast("Scanning " + SC.sys.name + "…");
  let t = [];
  try {
    t = await getCalls(SC.sys.short, catNums(SC.cat));
  } catch (e) {
    return (toast("Scanner unavailable: " + e.message, 3500), (SC.on = !1), void renderScanPage());
  }
  if (SC.token !== e) return;
  (t.forEach((e) => SC.seen.add(e.id)),
    (SC.feed = t.slice().reverse()),
    (SC.last = t.length ? t[t.length - 1].time : Date.now()));
  const s = t.slice(-3).map(callTrack);
  (s.length
    ? (playList(s, 0, "SCANNER · " + SC.sys.name.toUpperCase()), (P.scanner = e))
    : ((P.scanner = e), toast("Waiting for the next call…")),
    renderScanPage(),
    (SC.timer = setInterval(scanPoll, 1e4)));
}
function scanStop(e) {
  (clearInterval(SC.timer), (SC.timer = null));
  const t = SC.on;
  ((SC.on = !1),
    P.scanner && ((P.scanner = null), (P.scanWait = !1)),
    t && !e && (toast("Scanner stopped"), renderScanPage()));
}
async function scanPoll() {
  if (!SC.on) return;
  if (!P.scanner || P.scanner !== SC.token) return scanStop(!0);
  let e = [];
  try {
    e = await getCalls(SC.sys.short, catNums(SC.cat), SC.last);
  } catch (e) {
    return void log("scanner poll", e.message);
  }
  const t = e.filter((e) => !SC.seen.has(e.id));
  if (!t.length) return;
  (t.forEach((e) => SC.seen.add(e.id)),
    (SC.last = Math.max(SC.last, ...t.map((e) => e.time))),
    (SC.feed = t.slice().reverse().concat(SC.feed).slice(0, 150)));
  const s = t.map(callTrack);
  (P.queue.length && P.cur
    ? (P.queue.push(...s), P.orig && P.orig.push(...s), P.scanWait && ((P.scanWait = !1), next(!1)))
    : (playList(s, 0, "SCANNER · " + SC.sys.name.toUpperCase()), (P.scanner = SC.token)),
    renderFeed());
}
function radioSubHead() {
  return `<div class="chips scroll" style="margin:2px -18px 10px;padding:0 18px">\n    <button class="chip ${"live" === radioSub ? "on" : ""}" data-rsub="live">📡 Live stations</button>\n    <button class="chip ${"scanner" === radioSub ? "on" : ""}" data-rsub="scanner">🚨 Scanner</button>\n    <button class="chip ${"song" === radioSub ? "on" : ""}" data-rsub="song">∞ Song radio</button></div>`;
}
const _renderLiveRadio = renderLiveRadio;
renderLiveRadio = async function (e) {
  return "scanner" === radioSub ? renderScanner(e) : _renderLiveRadio(e);
};
let sysFilter = "";
async function renderScanner(e) {
  const t = $("#discOut");
  ((t.dataset.fy = "0"),
    (t.innerHTML =
      radioSubHead() +
      '<div class="hud card"><div class="loader"><i></i><i></i><i></i><i></i><i></i></div><p style="text-align:center">Finding scanners near you…</p></div>'));
  try {
    await locate(!1, !0);
  } catch (e) {}
  let s = [],
    a = "";
  try {
    s = await getSystems(e);
  } catch (e) {
    a = e.message;
  }
  if ("scanner" !== radioSub || "radio" !== discMode) return;
  const n = radioLoc || {},
    i = stateCode(n.state),
    r = (n.city || "").toLowerCase(),
    fresh = (e) => e.last && Date.now() - e.last < 9e5,
    score = (e) =>
      (e.city && r && e.city.toLowerCase().includes(r) ? 1e3 : 0) +
      (fresh(e) ? 100 : 0) +
      Math.min(99, e.avg),
    o = s
      .filter(
        (e) =>
          i && (e.state.toUpperCase() === i || e.state.toLowerCase() === (US_STATES[i] || "").toLowerCase()),
      )
      .sort((e, t) => score(t) - score(e)),
    c = s
      .filter(fresh)
      .sort((e, t) => t.avg - e.avg)
      .slice(0, 12),
    l = [n.city, n.state].filter(Boolean).join(", ") || "your area";
  let d =
    radioSubHead() +
    `<div class="hud card scanhead"><div class="t">🚨 Police, fire &amp; EMS scanner</div>\n    <p class="stat" style="margin:6px 0 0">Live radio calls from volunteer-run receivers (OpenMHz), plus continuous scanner streams. Near <b>${esc(l)}</b>.</p></div>\n    <div class="field" style="margin-top:12px;height:44px"><svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg><input id="sysQ" placeholder="Search systems by city, county or state…" value="${esc(sysFilter)}"></div>\n    <div id="sysResults"></div>`;
  (a &&
    (d += `<div class="hud card" style="margin-top:12px"><p>Couldn't reach the scanner directory: ${esc(a)}. Live scanner streams below still work.</p><button class="btn ghost small" onclick="renderScanner(true)">Retry</button></div>`),
    o.length
      ? (d += `<div class="label">Near you <span class="r">${o.length} systems</span></div><div class="list">${o.slice(0, 20).map(sysRow).join("")}</div>`)
      : s.length &&
        (d += `<div class="label">Near you</div><p class="stat" style="padding:4px">No OpenMHz systems in ${esc(n.state || "your state")} yet. Try searching, or the streams below.</p>`));
  const p = ("undefined" != typeof NEIGHBORS47 && NEIGHBORS47[i]) || [],
    u = s
      .filter((e) =>
        p.some(
          (t) => e.state.toUpperCase() === t || e.state.toLowerCase() === (US_STATES[t] || "").toLowerCase(),
        ),
      )
      .sort((e, t) => score(t) - score(e));
  (u.length &&
    (d += `<div class="label">Nearby states <span class="r">${u.length} systems</span></div><div class="list">${u.slice(0, 15).map(sysRow).join("")}</div>`),
    c.length &&
      (d += `<div class="label">Most active now</div><div class="list">${c.map(sysRow).join("")}</div>`),
    (d +=
      '<div id="scanStreams"><div class="label">Scanner streams</div><div class="skel"><div class="hscroll"><i style="height:60px;width:100%"></i></div></div></div>\n    <p class="stat" style="margin-top:18px;line-height:1.5">Audio is provided by volunteers through OpenMHz and listeners on Radio Browser. Some agencies encrypt their radio, so not every department is available. A few states restrict scanner use while driving.</p>'),
    (t.innerHTML = d),
    sysFilter && filterSystems());
  try {
    const e = await scanStreams47(n, i);
    liveLists.scanstreams = e;
    const t = $("#scanStreams");
    if (!t) return;
    const s = e.filter((e) => e._near47),
      a = e.filter((e) => !e._near47);
    ((t.innerHTML =
      (s.length
        ? `<div class="label">Scanner streams near you <span class="r">${s.length} · continuous</span></div><div class="list">${s
            .slice(0, 40)
            .map((e, t) => stationRow(e, t, "scanstreams"))
            .join("")}</div>`
        : '<div class="label">Scanner streams near you</div><p class="stat" style="padding:4px">No public scanner streams within about 150 miles yet.</p>') +
      (a.length
        ? `<div class="label">Popular scanner streams <span class="r">${a.length}</span></div><div class="list">${a
            .slice(0, 20)
            .map((e, t) => stationRow(e, t + s.length, "scanstreams"))
            .join("")}</div>`
        : "")),
      t.insertAdjacentHTML("beforeend", coverageCard47(n)));
  } catch (e) {
    const t = $("#scanStreams");
    t && (t.innerHTML = coverageCard47(n));
  }
}
function sysRow(e, t) {
  const s = e.last && Date.now() - e.last < 9e5;
  return `<div class="row sysrow anim" style="--i:${Math.min(t, 12)}" data-sys="${esc(e.short)}"><div class="sysicon ${s ? "on" : ""}">📡</div>\n    <div class="meta"><div class="t">${esc(e.name)}</div><div class="s"><span>${esc([e.city, e.county && !e.city ? e.county : "", e.state].filter(Boolean).join(", "))}${e.type ? " · " + esc(e.type) : ""}</span></div></div>\n    <div class="sysact">${s ? '<span class="livepill">LIVE</span>' : e.last ? `<span class="stat">${agoTxt(e.last)}</span>` : ""}${e.avg ? `<span class="stat">${Math.round(e.avg)}/hr</span>` : ""}</div></div>`;
}
function filterSystems() {
  const e = $("#sysResults");
  if (!e) return;
  const t = norm(sysFilter);
  if (!t || !omhzSystems) return void (e.innerHTML = "");
  const s = omhzSystems
    .filter((e) =>
      norm(
        [e.name, e.city, e.county, e.state, US_STATES[(e.state || "").toUpperCase()] || "", e.desc].join(" "),
      ).includes(t),
    )
    .slice(0, 30);
  e.innerHTML = `<div class="label">Results <span class="r">${s.length}</span></div><div class="list">${s.map(sysRow).join("") || '<p class="stat" style="padding:8px">No systems match.</p>'}</div>`;
}
function openScanSystem(e) {
  const t = (omhzSystems || []).find((t) => t.short === e) || { short: e, name: e };
  pagePush(async () => {
    if (
      (SC.sys && SC.sys.short !== e && scanStop(!0),
      (SC.sys = t),
      (SC.cat = SC.cat || "all"),
      (pageCtx = null),
      pageOpen(t.name, loadingHTML),
      (SC.tgs = await getTalkgroups(e)),
      !SC.on)
    )
      try {
        const t = await getCalls(e, catNums(SC.cat));
        SC.feed = t.slice().reverse();
      } catch (e) {
        ((SC.feed = []), (SC.feedErr = e.message));
      }
    renderScanPage();
  });
}
function renderScanPage() {
  const e = SC.sys;
  if (!e || !$("#page").classList.contains("show")) return;
  const t = { police: 0, fire: 0, ems: 0, other: 0 };
  Object.values(SC.tgs).forEach((e) => t[tgCat(e)]++);
  const s = Object.keys(SC.tgs).length > 0;
  (pageOpen(
    e.name,
    `<div class="scanhero">\n      <div class="scanradar ${SC.on ? "on" : ""}"><i></i><i></i><span>📡</span></div>\n      <h2>${esc(e.name)}</h2><div class="stat">${esc([e.city, e.county, e.state].filter(Boolean).join(", "))}${e.type ? " · " + esc(e.type) : ""}</div>\n      <button class="btn ${SC.on ? "mag" : ""} full" style="margin-top:14px" data-scan="${SC.on ? "stop" : "start"}">${SC.on ? "■ Stop scanning" : "▶ Start scanning"}</button>\n      <p class="stat" style="margin-top:8px">${SC.on ? "New calls play automatically as they come in." : "Plays the latest calls, then follows new ones live."}</p></div>\n    ${
      s
        ? `<div class="chips scroll" id="catChips">${["all", "police", "fire", "ems", "other"]
            .filter((e) => "all" === e || t[e])
            .map(
              (e) =>
                `<button class="chip ${SC.cat === e ? "on" : ""}" data-cat="${e}">${"all" === e ? "All channels" : CAT[e].icon + " " + CAT[e].label}${"all" !== e ? " · " + t[e] : ""}</button>`,
            )
            .join("")}</div>`
        : ""
    }\n    <div class="label">Recent calls <span class="r">${SC.on ? '<span class="livepill">LIVE</span>' : ""}</span></div>\n    <div id="callFeed" class="list"></div>`,
  ),
    renderFeed());
}
function renderFeed() {
  const e = $("#callFeed");
  e &&
    (SC.feed.length
      ? ((e.innerHTML = SC.feed
          .slice(0, 80)
          .map((e, t) => {
            const s = SC.tgs[e.tg] || {},
              a = tgCat(s);
            return `<div class="row callrow ${t < 12 ? "anim" : ""}" style="--i:${Math.min(t, 11)}" data-id="scan:${esc(e.id)}" data-call="${esc(e.id)}">\n      <div class="catdot" style="--cc:${CAT[a].color}">${CAT[a].icon}</div>\n      <div class="meta"><div class="t">${esc(s.alpha || s.description || "Talkgroup " + e.tg)}</div><div class="s"><span class="eq"><i></i><i></i><i></i></span><span>${esc(s.description && s.alpha ? s.description : CAT[a].label)} · ${agoTxt(e.time)} · ${Math.round(e.len)}s</span></div></div>\n      <button class="ib">${ICON.play}</button></div>`;
          })
          .join("")),
        markPlaying())
      : (e.innerHTML = `<p class="stat" style="padding:10px">${SC.feedErr ? "Couldn't load calls: " + esc(SC.feedErr) : "No recent calls on these channels."}</p>`));
}
((window.renderScanner = renderScanner),
  $("#discOut").addEventListener("input", (e) => {
    "sysQ" === e.target.id &&
      ((sysFilter = e.target.value),
      clearTimeout(filterSystems.t),
      (filterSystems.t = setTimeout(filterSystems, 150)));
  }),
  $("#discOut").addEventListener("click", (e) => {
    if ("radio" !== discMode || "scanner" !== radioSub) return;
    const t = e.target.closest("[data-sys]");
    t && openScanSystem(t.dataset.sys);
  }),
  $("#pageBody").addEventListener("click", (e) => {
    const t = e.target.closest("[data-scan]");
    if (t) return void ("start" === t.dataset.scan ? scanStart() : scanStop());
    const s = e.target.closest("[data-cat]");
    if (s && SC.sys)
      return (
        (SC.cat = s.dataset.cat),
        void (SC.on
          ? scanStart()
          : getCalls(SC.sys.short, catNums(SC.cat))
              .then((e) => {
                ((SC.feed = e.slice().reverse()), renderScanPage());
              })
              .catch((e) => toast(e.message)))
      );
    const a = e.target.closest("[data-call]");
    if (a && SC.sys) {
      const e = SC.feed.findIndex((e) => e.id === a.dataset.call);
      if (e < 0) return;
      const t = SC.feed
        .slice(0, e + 1)
        .reverse()
        .map(callTrack);
      (scanStop(!0), playList(t, 0, "SCANNER · " + SC.sys.name.toUpperCase()));
    }
  }),
  setInterval(() => {
    SC.sys && $("#page").classList.contains("show") && $("#callFeed") && renderFeed();
  }, 3e4));
