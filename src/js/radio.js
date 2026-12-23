const RB_HOSTS = ["de1", "nl1", "at1", "de2", "fi1"].map((t) => "https://" + t + ".api.radio-browser.info");
let rbHost = load("rbHost", null);
const RB_UA = {
  "User-Agent": "Tunebox/3.3 (Android)",
  Accept: "application/json",
  "Accept-Encoding": "gzip",
};
async function rb(t, a) {
  const e = Object.entries(a || {})
      .filter(([, t]) => null != t && "" !== t)
      .map(([t, a]) => t + "=" + encodeURIComponent(a))
      .join("&"),
    o = rbHost
      ? [rbHost].concat(RB_HOSTS.filter((t) => t !== rbHost))
      : RB_HOSTS.slice().sort(() => Math.random() - 0.5);
  let i;
  for (const a of o)
    try {
      const o = await withTimeout(getJSON(a + t + (e ? "?" + e : ""), RB_UA), 15e3, "radio directory");
      return (rbHost !== a && ((rbHost = a), save("rbHost", a)), o);
    } catch (t) {
      ((i = t), log("radio-browser", a.split("//")[1].split(".")[0], t.message));
    }
  throw i || new Error("Radio directory unreachable");
}
const rbClick = (t) => t && rb("/json/url/" + t).catch(() => {});
let radioLoc = load("radioLoc", null);
const km = (t, a, e, o) => {
    const r = (t) => (t * Math.PI) / 180,
      i = r(e - t),
      n = r(o - a),
      s = Math.sin(i / 2) ** 2 + Math.cos(r(t)) * Math.cos(r(e)) * Math.sin(n / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(s));
  },
  fmtKm = (t) => (t < 1 ? "<1 km" : t < 100 ? t.toFixed(t < 10 ? 1 : 0) + " km" : Math.round(t) + " km");
async function reverseGeo(t, a) {
  try {
    const e =
      (
        await getJSON(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=10&accept-language=en&lat=${t}&lon=${a}`,
          { "User-Agent": "Tunebox/3.3 (Android music player)" },
        )
      ).address || {};
    return {
      county: e.county || "",
      city: e.city || e.town || e.village || e.municipality || e.county || "",
      state: e.state || e.region || "",
      cc: (e.country_code || "").toUpperCase(),
      country: e.country || "",
    };
  } catch (t) {
    return (log("reverse geo", t.message), {});
  }
}
async function ipLocation() {
  const t = [
    async () => {
      const t = await getJSON(
        "https://ipwho.is/?fields=success,latitude,longitude,city,region,country_code,country",
      );
      if (!t.success) throw new Error("ipwho failed");
      return {
        lat: t.latitude,
        lon: t.longitude,
        city: t.city,
        state: t.region,
        cc: t.country_code,
        country: t.country,
      };
    },
    async () => {
      const t = await getJSON("https://ipapi.co/json/");
      if (t.error) throw new Error(t.reason || "ipapi");
      return {
        lat: t.latitude,
        lon: t.longitude,
        city: t.city,
        state: t.region,
        cc: t.country_code,
        country: t.country_name,
      };
    },
    async () => {
      const t = await getJSON("https://get.geojs.io/v1/ip/geo.json");
      return {
        lat: +t.latitude,
        lon: +t.longitude,
        city: t.city,
        state: t.region,
        cc: t.country_code,
        country: t.country,
      };
    },
  ];
  for (const a of t)
    try {
      const t = await a();
      if (null != t.lat) return Object.assign(t, { src: "network" });
    } catch (t) {
      log("ip location", t.message);
    }
  return null;
}
async function gpsLocation(t) {
  if (!hasNative || !Native.lastLocation) return null;
  if (!Native.locPerm()) {
    if (!t) return null;
    if (
      !(await dialog(
        "USE YOUR LOCATION?",
        null,
        "Allow",
        "Tunebox uses your approximate location only to find radio stations near you. It isn't stored online or shared.",
      ))
    )
      return null;
    Native.requestLoc();
    for (let t = 0; t < 120 && !Native.locPerm(); t++) await sleep(250);
    if (!Native.locPerm()) return null;
  }
  const parse = (t) => {
    if (!t) return null;
    const [a, e, o, i] = t.split(",").map(Number);
    return isFinite(a) && isFinite(e) ? { lat: a, lon: e, acc: o, t: i } : null;
  };
  let a = parse(Native.lastLocation());
  if (
    ((!a || Date.now() - a.t > 18e5) &&
      (Native.poll("loc"), Native.requestFix(), (a = parse(await pollResult("loc", 12e3)) || a)),
    !a)
  )
    return null;
  const e = await reverseGeo(a.lat, a.lon);
  return Object.assign({ lat: a.lat, lon: a.lon, src: "gps" }, e);
}
async function locate(t, a) {
  if (radioLoc && "manual" === radioLoc.src) return radioLoc;
  if (!t && radioLoc && Date.now() - (radioLoc.at || 0) < 216e5) return radioLoc;
  let e = await gpsLocation(a).catch((t) => (log("gps", t.message), null));
  return (
    e || (e = await ipLocation()),
    e && ((e.at = Date.now()), (radioLoc = e), save("radioLoc", e)),
    radioLoc
  );
}
async function setManualLocation() {
  const t = await dialog(
    "SET LOCATION",
    [
      {
        label: "City, state or country (e.g. Austin, Texas)",
        value: radioLoc ? [radioLoc.city, radioLoc.state].filter(Boolean).join(", ") : "",
      },
    ],
    "Search",
  );
  if (t && t[0])
    try {
      const a = await getJSON(
        "https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=1&accept-language=en&q=" +
          encodeURIComponent(t[0]),
        { "User-Agent": "Tunebox/3.3 (Android music player)" },
      );
      if (!a[0]) return void toast("Couldn't find that place");
      const e = a[0].address || {};
      ((radioLoc = {
        lat: +a[0].lat,
        lon: +a[0].lon,
        county: e.county || "",
        city: e.city || e.town || e.village || e.county || "",
        state: e.state || "",
        cc: (e.country_code || "").toUpperCase(),
        country: e.country || "",
        src: "manual",
        at: Date.now(),
      }),
        save("radioLoc", radioLoc),
        stationCache.clear(),
        renderLiveRadio(!0));
    } catch (t) {
      toast("Location search failed: " + t.message);
    }
}
let favStations = load("favStations", []);
const isFav = (t) => favStations.some((a) => a.stationuuid === t);
function toggleFav(t) {
  (isFav(t.stationuuid)
    ? ((favStations = favStations.filter((a) => a.stationuuid !== t.stationuuid)),
      toast("Removed from favorite stations"))
    : (favStations.unshift(t), toast("★ Saved station")),
    save("favStations", favStations),
    $$(`[data-fav="${CSS.escape(t.stationuuid)}"]`).forEach((a) =>
      a.classList.toggle("on", isFav(t.stationuuid)),
    ),
    P.cur && P.cur.uuid === t.stationuuid && onPlayerUI(P.cur));
}
const STN = new Map();
function cleanStations(t) {
  const a = new Set(),
    e = [];
  for (const o of t || []) {
    const t = o.url_resolved || o.url;
    if (!o.stationuuid || !t || 0 === o.lastcheckok) continue;
    const i = (o.name || "").trim().toLowerCase() + "|" + (o.countrycode || "");
    a.has(i) ||
      (a.add(i),
      radioLoc &&
        null != o.geo_lat &&
        null != o.geo_long &&
        (o._km = km(radioLoc.lat, radioLoc.lon, +o.geo_lat, +o.geo_long)),
      STN.set(o.stationuuid, o),
      e.push(o));
  }
  return e;
}
function stationTrack(t) {
  const a = [t.state, t.countrycode].filter(Boolean).join(", "),
    e = (t.tags || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 2)
      .join(" · ");
  return {
    id: "radio:" + t.stationuuid,
    uuid: t.stationuuid,
    live: !0,
    title: (t.name || "Radio").trim(),
    artist: [a, e].filter(Boolean).join(" · ") || "Live radio",
    stream: t.url_resolved || t.url,
    thumb: t.favicon && /^https?:/.test(t.favicon) ? t.favicon : "",
    station: t,
    durSec: 0,
  };
}
function stationRow(t, a, e) {
  const o = stationTrack(t),
    i = [
      null != t._km ? "📍 " + fmtKm(t._km) : t.state || t.country || "",
      t.codec ? t.codec + (t.bitrate ? " " + t.bitrate + "k" : "") : "",
      (t.tags || "").split(",").filter(Boolean).slice(0, 2).join(", "),
    ]
      .filter(Boolean)
      .join(" · ");
  return `<div class="row stn ${a < 16 ? "anim" : ""}" style="--i:${Math.min(a, 15)}" data-id="${esc(o.id)}" data-stn="${esc(t.stationuuid)}" data-list="${esc(e)}">\n    <div class="stnart">${o.thumb ? `<img class="art" loading="lazy" src="${esc(o.thumb)}" onerror="this.outerHTML='<div class=&quot;art ph&quot; style=&quot;--h:${hue(o.title)}&quot;>${esc(initials(o.title))}</div>'">` : `<div class="art ph" style="--h:${hue(o.title)}">${esc(initials(o.title))}</div>`}<span class="livedot"></span></div>\n    <div class="meta"><div class="t">${esc(o.title)}</div><div class="s"><span class="eq"><i></i><i></i><i></i></span><span>${esc(i)}</span></div></div>\n    <button class="ib star ${isFav(t.stationuuid) ? "on" : ""}" data-fav="${esc(t.stationuuid)}">★</button></div>`;
}
const stationCache = new Map();
async function cachedRb(t, a) {
  const e = stationCache.get(t);
  if (e && Date.now() - e.at < 18e5) return e.v;
  const o = await a();
  return (stationCache.set(t, { at: Date.now(), v: o }), o);
}
async function nearbyStations() {
  return radioLoc
    ? cachedRb("near:" + radioLoc.lat.toFixed(2) + radioLoc.lon.toFixed(2), async () => {
        let t = [];
        for (const a of [8e4, 25e4, 8e5])
          if (
            ((t = cleanStations(
              await rb("/json/stations/search", {
                has_geo_info: !0,
                geo_lat: radioLoc.lat.toFixed(4),
                geo_long: radioLoc.lon.toFixed(4),
                geo_distance: a,
                hidebroken: !0,
                order: "clickcount",
                reverse: !0,
                limit: 120,
              }),
            ).filter((t) => null == t._km || t._km <= a / 1e3 + 5)),
            t.length >= 12)
          )
            break;
        t.length < 5 &&
          radioLoc.cc &&
          (t = t.concat(
            cleanStations(
              await rb("/json/stations/search", {
                countrycode: radioLoc.cc,
                has_geo_info: !0,
                hidebroken: !0,
                order: "clickcount",
                reverse: !0,
                limit: 200,
              }),
            ),
          ));
        const a = new Set();
        return t
          .filter((t) => !a.has(t.stationuuid) && a.add(t.stationuuid))
          .sort((t, a) => (t._km ?? 1e9) - (a._km ?? 1e9))
          .slice(0, 40);
      })
    : [];
}
const stateStations = () =>
    radioLoc && radioLoc.state
      ? cachedRb("state:" + radioLoc.state, async () =>
          cleanStations(
            await rb("/json/stations/search", {
              state: radioLoc.state,
              countrycode: radioLoc.cc,
              hidebroken: !0,
              order: "clickcount",
              reverse: !0,
              limit: 40,
            }),
          ),
        )
      : Promise.resolve([]),
  countryStations = (t) =>
    cachedRb("cc:" + t, async () =>
      cleanStations(
        await rb("/json/stations/search", {
          countrycode: t,
          hidebroken: !0,
          order: "clickcount",
          reverse: !0,
          limit: 50,
        }),
      ),
    ),
  tagStations = (t, a) =>
    cachedRb("tag:" + t + ":" + a, async () =>
      cleanStations(
        await rb("/json/stations/search", {
          tag: t,
          countrycode: a || void 0,
          hidebroken: !0,
          order: "clickcount",
          reverse: !0,
          limit: 50,
        }),
      ),
    ),
  searchStations = (t) =>
    rb("/json/stations/search", {
      name: t,
      hidebroken: !0,
      order: "clickcount",
      reverse: !0,
      limit: 60,
    }).then(cleanStations),
  GENRES = [
    "pop",
    "rock",
    "hip hop",
    "news",
    "talk",
    "jazz",
    "classical",
    "country",
    "latin",
    "electronic",
    "dance",
    "oldies",
    "80s",
    "r&b",
    "reggae",
    "christian",
    "sports",
    "chillout",
    "lofi",
    "k-pop",
    "bollywood",
    "afrobeats",
  ];
let radioSub = load("radioSub", "live"),
  liveGenre = null,
  liveLists = {},
  liveBusy = !1;
function radioSubHead() {
  return `<div class="chips" style="margin:2px 0 10px"><button class="chip ${"live" === radioSub ? "on" : ""}" data-rsub="live">📡 Live stations</button><button class="chip ${"song" === radioSub ? "on" : ""}" data-rsub="song">∞ Song radio</button></div>`;
}
async function renderLiveRadio(t) {
  const a = $("#discOut");
  if (((a.dataset.fy = "0"), "song" === radioSub))
    return (renderRadioTab(), void a.insertAdjacentHTML("afterbegin", radioSubHead()));
  if (liveBusy && !t) return;
  ((liveBusy = !0),
    (a.innerHTML =
      radioSubHead() +
      '<div class="hud card"><div class="loader"><i></i><i></i><i></i><i></i><i></i></div><p style="text-align:center">Finding stations near you…</p></div>'));
  try {
    await locate(t, !0);
  } catch (t) {
    log("locate", t.message);
  }
  const e = radioLoc,
    o = e ? [e.city, e.state, e.cc].filter(Boolean).join(", ") : "Unknown location",
    i = e
      ? "gps" === e.src
        ? "PHONE LOCATION"
        : "manual" === e.src
          ? "CHOSEN LOCATION"
          : "APPROX. FROM YOUR NETWORK"
      : "";
  let n =
    radioSubHead() +
    `<div class="hud locbar"><div class="locpin">📍</div><div class="meta"><div class="t">${esc(o)}</div><div class="stat">${i}</div></div>\n    <button class="btn ghost small" data-rloc="gps">Near me</button><button class="btn ghost small" data-rloc="set">Change</button></div>\n    <div class="field" style="margin-top:10px;height:44px"><svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg><input id="stnQ" placeholder="Search any station worldwide…" enterkeyhint="search"></div>\n    <div class="chips scroll" id="genreChips" style="margin-top:12px">${GENRES.map((t) => `<button class="chip ${liveGenre === t ? "on" : ""}" data-genre="${esc(t)}">${esc(t)}</button>`).join("")}</div>`;
  (favStations.length &&
    ((liveLists.fav = favStations.map((t) => (STN.set(t.stationuuid, t), t))),
    (n += `<div class="label">★ Your stations</div><div class="list">${liveLists.fav.map((t, a) => stationRow(t, a, "fav")).join("")}</div>`)),
    (n += '<div id="liveBody"></div>'),
    (a.innerHTML = n),
    (liveBusy = !1),
    fillLive());
}
async function fillLive() {
  const t = $("#liveBody");
  if (!t) return;
  const a = radioLoc,
    e = [];
  (liveGenre
    ? e.push([
        "genre",
        `${liveGenre.toUpperCase()} · ${a && a.cc ? a.country || a.cc : "WORLDWIDE"}`,
        () => tagStations(liveGenre, a && a.cc),
      ])
    : (a && e.push(["near", "Near you", nearbyStations]),
      a && a.state && e.push(["state", "Popular in " + a.state, stateStations]),
      a && a.cc && e.push(["country", "Top in " + (a.country || a.cc), () => countryStations(a.cc)]),
      e.push([
        "world",
        "Most popular worldwide",
        () =>
          cachedRb("world", async () =>
            cleanStations(await rb("/json/stations/topclick/40", { hidebroken: !0 })),
          ),
      ])),
    (t.innerHTML = e
      .map(
        ([t, a]) =>
          `<div id="ls-${t}"><div class="label">${esc(a)}</div><div class="skel"><div class="hscroll"><i style="height:60px;width:100%"></i></div></div></div>`,
      )
      .join("")),
    await Promise.all(
      e.map(async ([t, a, e]) => {
        let o = [];
        try {
          o = await e();
        } catch (a) {
          log("radio section", t, a.message);
        }
        const i = document.getElementById("ls-" + t);
        if (!i) return;
        if (!o.length)
          return void (i.innerHTML =
            "near" === t
              ? `<div class="label">${esc(a)}</div><p class="stat" style="padding:6px 4px">No stations with map data nearby. Try "Change" to pick a city.</p>`
              : "");
        liveLists[t] = o;
        const n = "near" === t ? 15 : 10;
        ((i.innerHTML =
          `<div class="label">${esc(a)} <span class="r">${o.length} stations</span></div><div class="list">${o
            .slice(0, n)
            .map((a, e) => stationRow(a, e, t))
            .join("")}</div>` +
          (o.length > n
            ? `<button class="btn ghost small more" data-more="${t}">Show all ${o.length}</button>`
            : "")),
          markPlaying());
      }),
    ));
}
function playStationFrom(t, a) {
  const e = liveLists[t] || [STN.get(a)].filter(Boolean),
    o = Math.max(
      0,
      e.findIndex((t) => t.stationuuid === a),
    );
  playList(e.map(stationTrack), o, "LIVE RADIO");
}
($("#discOut").addEventListener("click", async (t) => {
  const a = t.target.closest("[data-rsub]");
  if (a) return ((radioSub = a.dataset.rsub), save("radioSub", radioSub), renderLiveRadio());
  if ("radio" !== discMode) return;
  const e = t.target.closest("[data-fav]");
  if (e) {
    const t = STN.get(e.dataset.fav);
    return void (t && toggleFav(t));
  }
  const o = t.target.closest("[data-rloc]");
  if (o)
    return "set" === o.dataset.rloc
      ? setManualLocation()
      : ((radioLoc = null), save("radioLoc", null), stationCache.clear(), renderLiveRadio(!0));
  const i = t.target.closest("[data-genre]");
  if (i)
    return (
      (liveGenre = liveGenre === i.dataset.genre ? null : i.dataset.genre),
      $$("#genreChips .chip").forEach((t) => t.classList.toggle("on", t.dataset.genre === liveGenre)),
      fillLive()
    );
  const n = t.target.closest("[data-more]");
  if (n) {
    const t = n.dataset.more,
      a = liveLists[t] || [];
    return (
      (n.previousElementSibling.innerHTML = a.map((a, e) => stationRow(a, e, t)).join("")),
      n.remove(),
      void markPlaying()
    );
  }
  const s = t.target.closest("[data-stn]");
  s && playStationFrom(s.dataset.list, s.dataset.stn);
}),
  $("#discOut").addEventListener("keydown", async (t) => {
    if ("stnQ" !== t.target.id || "Enter" !== t.key) return;
    const a = t.target.value.trim();
    if (!a) return;
    t.target.blur();
    const e = $("#liveBody");
    e.innerHTML = loadingHTML;
    try {
      const t = await searchStations(a);
      ((liveLists.search = t),
        (e.innerHTML = `<div class="label">Results for “${esc(a)}” <span class="r">${t.length}</span></div><div class="list">${t.map((t, a) => stationRow(t, a, "search")).join("") || '<p class="stat" style="padding:10px">No stations found.</p>'}</div><button class="btn ghost small more" data-back-near="1">Back to nearby</button>`),
        (e.querySelector("[data-back-near]").onclick = () => fillLive()),
        markPlaying());
    } catch (t) {
      e.innerHTML = `<p class="stat" style="padding:10px">Search failed: ${esc(t.message)}</p>`;
    }
  }));
const _renderDiscover = renderDiscover;
function stationMenu(t) {
  const a = t.station || STN.get(t.uuid) || {};
  openSheet(
    sheetHead(t) +
      opt("fav", ICON.add, isFav(t.uuid) ? "Remove from your stations" : "★ Save station") +
      (a.homepage
        ? opt("web", ICON.search, "Open station website", a.homepage.replace(/^https?:\/\//, "").slice(0, 40))
        : "") +
      opt(
        "info",
        ICON.plist,
        "Station info",
        [a.country, a.language, a.codec && a.codec + " " + (a.bitrate || "?") + " kbps"]
          .filter(Boolean)
          .join(" · "),
      ),
    (e) => {
      ("fav" === e &&
        toggleFav(
          a.stationuuid
            ? a
            : { stationuuid: t.uuid, name: t.title, url_resolved: t.stream, favicon: t.thumb },
        ),
        "web" === e && hasNative && Native.openIntent("android.intent.action.VIEW", a.homepage),
        "info" === e &&
          setTimeout(
            () =>
              dialog(
                t.title.toUpperCase(),
                null,
                "OK",
                [
                  a.country,
                  a.state,
                  a.language,
                  a.tags,
                  (a.codec || "") + " " + (a.bitrate ? a.bitrate + " kbps" : ""),
                  null != a._km ? fmtKm(a._km) + " away" : "",
                ]
                  .filter((t) => t && t.trim())
                  .join(" · "),
              ),
            280,
          ));
    },
  );
}
((renderDiscover = async function (t) {
  return (
    (discMode = "radio"),
    "radio" === discMode
      ? (($("#ccSel").style.display = "none"), stopPreview(!0), renderLiveRadio(t))
      : _renderDiscover(t)
  );
}),
  (window.renderDiscover = renderDiscover));
