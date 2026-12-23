let pods = load("pods", []),
  podPos = load("podPos", {}),
  podDone = load("podDone", {});
const savePods = () => save("pods", pods),
  podFeeds = new Map();
async function podSearch(t) {
  return (
    (
      await getJSON(
        "https://itunes.apple.com/search?media=podcast&entity=podcast&limit=30&term=" + encodeURIComponent(t),
      )
    ).results || []
  )
    .filter((t) => t.feedUrl)
    .map((t) => ({
      id: "pod:" + t.collectionId,
      title: t.collectionName,
      author: t.artistName,
      art: (t.artworkUrl600 || t.artworkUrl100 || "").replace(/^http:/, "https:"),
      feed: t.feedUrl,
      genre: t.primaryGenreName,
    }));
}
async function podTop(t) {
  const e = await getJSON(
      `https://itunes.apple.com/${(t || "us").toLowerCase()}/rss/toppodcasts/limit=30/json`,
    ),
    a = ((e.feed && e.feed.entry) || [])
      .map((t) => t.id && t.id.attributes && t.id.attributes["im:id"])
      .filter(Boolean);
  return a.length
    ? ((await getJSON("https://itunes.apple.com/lookup?id=" + a.join(","))).results || [])
        .filter((t) => t.feedUrl)
        .map((t) => ({
          id: "pod:" + t.collectionId,
          title: t.collectionName,
          author: t.artistName,
          art: (t.artworkUrl600 || t.artworkUrl100 || "").replace(/^http:/, "https:"),
          feed: t.feedUrl,
          genre: t.primaryGenreName,
        }))
    : [];
}
function parseFeed(t, e) {
  const a = new DOMParser().parseFromString(t, "text/xml").querySelector("channel");
  if (!a) throw new Error("Not a podcast feed");
  const T = (t, e) => {
      const a = t.getElementsByTagName(e)[0];
      return a ? (a.textContent || "").trim() : "";
    },
    o = (a.getElementsByTagName("itunes:image")[0] || {}).getAttribute
      ? a.getElementsByTagName("itunes:image")[0].getAttribute("href")
      : "",
    s = [...a.getElementsByTagName("item")]
      .map((t) => {
        const e = t.getElementsByTagName("enclosure")[0];
        if (!e) return null;
        const a = e.getAttribute("url");
        if (!a) return null;
        const o = t.getElementsByTagName("itunes:image")[0];
        return {
          guid: T(t, "guid") || a,
          title: T(t, "title"),
          date: Date.parse(T(t, "pubDate")) || 0,
          dur: parseDur(T(t, "itunes:duration")),
          url: a,
          mime: e.getAttribute("type") || "audio/mpeg",
          desc: T(t, "itunes:summary") || T(t, "description"),
          art: o && o.getAttribute("href"),
        };
      })
      .filter(Boolean)
      .sort((t, e) => e.date - t.date);
  return {
    title: T(a, "title") || e.title,
    author: T(a, "itunes:author") || e.author,
    art: o || e.art,
    desc: T(a, "description"),
    eps: s,
  };
}
async function podFeed(t, e) {
  const a = podFeeds.get(t.feed);
  if (a && !e && Date.now() - a.at < 18e5) return a.v;
  const o = await http("GET", t.feed, {
    "User-Agent": "Tunebox/5.0 (Android) podcast",
    Accept: "application/rss+xml, application/xml, text/xml, */*",
    "Accept-Encoding": "gzip",
  });
  if (200 !== o.status) throw new Error("Feed HTTP " + o.status);
  const s = parseFeed(o.body, t);
  return (podFeeds.set(t.feed, { at: Date.now(), v: s }), s);
}
const stripHtml = (t) => {
    const e = document.createElement("div");
    return ((e.innerHTML = String(t || "")), (e.textContent || "").replace(/\s+/g, " ").trim());
  },
  podRow = (t, e) =>
    `<div class="row anim" style="--i:${Math.min(e, 14)}" data-pod="${esc(t.id)}">${artHTML({ title: t.title, thumb: t.art })}<div class="meta"><div class="t">${esc(t.title)}</div><div class="s"><span>${esc([t.author, t.genre].filter(Boolean).join(" · "))}</span></div></div>${pods.some((e) => e.id === t.id) ? '<span class="stat">✓</span>' : ""}</div>`,
  podLists = {};
async function renderPodcasts() {
  (($("#discOut").innerHTML =
    radioSubHead() +
    `<div class="field" style="height:44px"><svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg><input id="podQ" placeholder="Search podcasts…" enterkeyhint="search"></div>\n    ${pods.length ? `<div class="label">Your shows <span class="r">${pods.length}</span></div><div class="list">${pods.map(podRow).join("")}</div>` : ""}\n    ${podRecent().length ? `<div class="label">Continue listening</div><div class="list">${podRecent().map(epRow).join("")}</div>` : ""}\n    <div id="podBody"><div class="label">Top shows</div>${loadingHTML.replace("padding-top:80px", "padding-top:10px")}</div>`),
    (podLists.mine = pods),
    ($("#podQ").onkeydown = async (t) => {
      if ("Enter" !== t.key) return;
      const e = t.target.value.trim();
      if (e) {
        $("#podBody").innerHTML = loadingHTML;
        try {
          ((podLists.res = await podSearch(e)),
            ($("#podBody").innerHTML =
              `<div class="label">Results</div><div class="list">${podLists.res.map(podRow).join("") || '<p class="stat">No shows found.</p>'}</div>`));
        } catch (t) {
          $("#podBody").innerHTML = `<p class="stat">Search failed: ${esc(t.message)}</p>`;
        }
      }
    }));
  try {
    podLists.top = await podTop((radioLoc && radioLoc.cc) || prefs.gl);
    const t = $("#podBody");
    t &&
      "pods" === radioSub &&
      (t.innerHTML = `<div class="label">Top shows</div><div class="list">${podLists.top.map(podRow).join("")}</div>`);
  } catch (t) {
    const e = $("#podBody");
    e && (e.innerHTML = `<p class="stat">Couldn't load top shows (${esc(t.message)})</p>`);
  }
}
let podRecentList = load("podRecent", []);
const podRecent = () => podRecentList.filter((t) => !podDone[t.guid]).slice(0, 5),
  epRow = (t, e) => {
    const a = podPos[t.guid] || 0,
      o = t.dur ? Math.min(100, (a / t.dur) * 100) : 0;
    return `<div class="row ep anim" style="--i:${Math.min(e, 14)}" data-ep="${esc(t.guid)}">${artHTML({ title: t.title, thumb: t.art })}<div class="meta"><div class="t">${esc(t.title)}</div><div class="s"><span>${esc([t.pod, t.date ? new Date(t.date).toLocaleDateString() : "", t.dur ? fmt(t.dur) : ""].filter(Boolean).join(" · "))}${podDone[t.guid] ? " · ✓ played" : a > 30 ? " · " + fmt(a) + " in" : ""}</span></div>${o ? `<div class="epbar"><i style="width:${o}%"></i></div>` : ""}</div><button class="ib" data-epdl="${esc(t.guid)}">${ICON.dl}</button></div>`;
  },
  EP = new Map();
function epTrack(t, e) {
  return (
    library.find((e) => e.podGuid === t.guid) || {
      id: "ep:" + t.guid,
      direct: !0,
      podcast: !0,
      guid: t.guid,
      title: t.title,
      artist: e.title,
      stream: t.url,
      durSec: t.dur,
      thumb: t.art || e.art,
      pod: e.id,
    }
  );
}
function openPodcast(t) {
  pagePush(async () => {
    let e;
    pageOpen(t.title, loadingHTML);
    try {
      e = await podFeed(t);
    } catch (e) {
      return void pageOpen(
        t.title,
        `<p class="stat" style="padding:20px">Couldn't read this feed: ${esc(e.message)}</p>`,
      );
    }
    const a = pods.some((e) => e.id === t.id);
    (e.eps.forEach((a) => {
      ((a.pod = e.title),
        (a.art = a.art || e.art),
        EP.set(a.guid, { e: a, pod: Object.assign({}, t, { title: e.title, art: e.art }) }));
    }),
      pageOpen(
        e.title,
        `<div class="podhero">${artHTML({ title: e.title, thumb: e.art }, "big")}<div><h2>${esc(e.title)}</h2><div class="stat">${esc(e.author || "")}</div>\n        <div style="display:flex;gap:8px;margin-top:10px"><button class="btn small ${a ? "ghost" : ""}" data-podsub="${esc(t.id)}">${a ? "✓ Following" : "+ Follow"}</button>${e.eps[0] ? `<button class="btn small mag" data-ep="${esc(e.eps[0].guid)}">▶ Latest</button>` : ""}</div></div></div>\n      <p class="poddesc">${esc(stripHtml(e.desc).slice(0, 400))}</p>\n      <div class="label">Episodes <span class="r">${e.eps.length}</span></div><div class="list">${e.eps.slice(0, 120).map(epRow).join("")}</div>`,
      ),
      (pageCtx = { pod: t }));
  });
}
function playEpisode(t) {
  const e =
    EP.get(t) ||
    (() => {
      const e = podRecentList.find((e) => e.guid === t);
      return e && { e, pod: { id: e.podId, title: e.pod, art: e.art } };
    })();
  if (!e) return;
  const a = epTrack(e.e, e.pod);
  ((podRecentList = [
    {
      guid: t,
      podId: e.pod.id,
      title: e.e.title,
      url: e.e.url,
      art: e.e.art || e.pod.art,
      dur: e.e.dur,
      pod: e.pod.title,
      date: e.e.date,
    },
  ]
    .concat(podRecentList.filter((e) => e.guid !== t))
    .slice(0, 30)),
    save("podRecent", podRecentList),
    playList([a], 0, "PODCAST · " + (e.pod.title || "").toUpperCase()));
  const o = podPos[t];
  (o > 20 &&
    !podDone[t] &&
    setTimeout(() => {
      P.cur &&
        (P.cur.guid || P.cur.podGuid) === t &&
        ((audio.currentTime = Math.max(0, o - 3)), toast("Resuming at " + fmt(o)));
    }, 900),
    openFull());
}
function downloadEpisode(t) {
  const e = EP.get(t);
  if (!e) return;
  if (library.find((e) => e.podGuid === t)) return void toast("Already saved");
  const a = /mp4|m4a|aac/i.test(e.e.mime + e.e.url) ? "m4a" : /ogg|opus/i.test(e.e.mime) ? "ogg" : "mp3",
    o = "local_ep_" + hue(t) + "_" + uid(),
    s = musicDir + "/" + o + "." + a;
  (toast("Downloading episode…"),
    http("GET", e.e.url, { "User-Agent": "Tunebox/5.0 (Android) podcast" }, "", s, !1).then((a) => {
      if (a.status < 200 || a.status >= 400 || !(Native.fileSize(s) > 1e3))
        return (Native.deleteFile(s), void toast("Episode download failed"));
      const i = {
        id: o,
        title: e.e.title,
        artist: e.pod.title,
        album: "Podcast",
        file: s,
        size: Native.fileSize(s),
        thumb: e.e.art || e.pod.art,
        durSec: e.e.dur,
        duration: fmt(e.e.dur),
        added: Date.now(),
        plays: 0,
        source: "podcast",
        podGuid: t,
      };
      (library.unshift(i), saveLib(), renderLibrary(), toast("Saved · " + i.title));
    }));
}
async function podCheck() {
  const t = load("podChecked", 0);
  if (Date.now() - t < 72e6 || !pods.length) return;
  save("podChecked", Date.now());
  let e = 0;
  for (const t of pods.slice(0, 20)) {
    try {
      const a = await podFeed(t, !0);
      a.eps[0] && a.eps[0].date > (t.seen || 0) && (t.seen && e++, (t.seen = a.eps[0].date));
    } catch (t) {}
    await sleep(300);
  }
  (savePods(),
    e &&
      hasNative &&
      Native.notify(
        7,
        "🎙 New podcast episodes",
        e + (1 === e ? " show has" : " shows have") + " new episodes",
      ));
}
function radioSubHead() {
  const c = (t, e) => `<button class="chip ${radioSub === t ? "on" : ""}" data-rsub="${t}">${e}</button>`;
  return `<div class="chips scroll" style="margin:2px -18px 10px;padding:0 18px">${c("live", icon7("live") + "Stations")}${c("pods", icon7("mic") + "Podcasts")}${c("scanner", icon7("siren") + "Scanner")}${c("map", icon7("map") + "Map")}${c("song", icon7("loop") + "Song radio")}</div>`;
}
(setInterval(() => {
  const t = P.cur;
  if (!t || audio.paused) return;
  const e = t.guid || t.podGuid;
  if (!e) return;
  podPos[e] = Math.floor(audio.currentTime || 0);
  const a = audio.duration || t.durSec;
  (a && podPos[e] > a - 45 && (podDone[e] = 1), save("podPos", podPos), save("podDone", podDone));
}, 1e4),
  $("#discOut").addEventListener("click", (t) => {
    if ("radio" !== discMode || "pods" !== radioSub) return;
    const e = t.target.closest("[data-pod]");
    if (e) {
      const t = [...(podLists.res || []), ...(podLists.top || []), ...pods].find(
        (t) => t.id === e.dataset.pod,
      );
      return void (t && openPodcast(t));
    }
    const a = t.target.closest("[data-epdl]");
    if (a) {
      const t = podRecentList.find((t) => t.guid === a.dataset.epdl);
      return (
        t && !EP.has(t.guid) && EP.set(t.guid, { e: t, pod: { id: t.podId, title: t.pod, art: t.art } }),
        void downloadEpisode(a.dataset.epdl)
      );
    }
    const o = t.target.closest("[data-ep]");
    o && playEpisode(o.dataset.ep);
  }),
  $("#pageBody").addEventListener("click", (t) => {
    const e = t.target.closest("[data-podsub]");
    if (e && pageCtx && pageCtx.pod) {
      const t = pageCtx.pod,
        a = pods.findIndex((e) => e.id === t.id);
      return (
        a >= 0 ? pods.splice(a, 1) : pods.unshift(Object.assign({ added: Date.now() }, t)),
        savePods(),
        (e.textContent = a >= 0 ? "+ Follow" : "✓ Following"),
        e.classList.toggle("ghost", a < 0),
        void toast(a >= 0 ? "Unfollowed" : "Following · " + t.title)
      );
    }
    const a = t.target.closest("[data-epdl]");
    if (a) return void downloadEpisode(a.dataset.epdl);
    const o = t.target.closest("[data-ep]");
    o && playEpisode(o.dataset.ep);
  }));
const _renderLiveRadio5 = renderLiveRadio;
renderLiveRadio = async function (t) {
  return (
    "map" !== radioSub && map5.on && map5.destroy(),
    "pods" === radioSub ? renderPodcasts() : "map" === radioSub ? map5.render() : _renderLiveRadio5(t)
  );
};
let geoCache = load("geoCache", {});
async function geocode(t) {
  if (void 0 !== geoCache[t]) return geoCache[t];
  await sleep(1100);
  try {
    const e = await getJSON(
      "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" + encodeURIComponent(t),
      { "User-Agent": "Tunebox/5.0 (Android personal player)" },
    );
    geoCache[t] = e[0] ? [+e[0].lat, +e[0].lon] : null;
  } catch (t) {
    return null;
  }
  return (save("geoCache", geoCache), geoCache[t]);
}
const map5 = (() => {
    let t = null,
      e = {},
      a = !1,
      o = null;
    const pin = (t, e) =>
        L.divIcon({
          className: "mpin " + t,
          html: `<span>${e}</span>`,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        }),
      s = new Set();
    function stationPin(t) {
      null == t.geo_lat ||
        null == t.geo_long ||
        s.has(t.stationuuid) ||
        (s.add(t.stationuuid),
        L.marker([+t.geo_lat, +t.geo_long], { icon: pin("stn", "📻") })
          .addTo(e.stn)
          .bindPopup(
            `<b>${esc(t.name)}</b><br><small>${esc([t.state, t.countrycode].filter(Boolean).join(", "))}${t.tags ? " · " + esc(t.tags.split(",").slice(0, 2).join(", ")) : ""}</small><br><button class="btn small" data-mplay="${esc(t.stationuuid)}">▶ Listen</button>`,
          ));
    }
    async function addStations() {
      s.clear();
      try {
        (await nearbyStations()).forEach(stationPin);
      } catch (t) {
        log("map stations", t.message);
      }
      favStations.forEach((t) => (STN.set(t.stationuuid, t), stationPin(t)));
    }
    async function addStationsInView() {
      if (!t || !a) return;
      const e = t.getBounds();
      if (!(t.getZoom() < 6))
        try {
          const t = e.getCenter(),
            a = Math.min(5e5, t.distanceTo(e.getNorthEast()));
          cleanStations(
            await rb("/json/stations/search", {
              geo_lat: t.lat.toFixed(3),
              geo_long: t.lng.toFixed(3),
              geo_distance: Math.round(a),
              has_geo_info: !0,
              hidebroken: !0,
              order: "clickcount",
              reverse: !0,
              limit: 80,
            }),
          ).forEach(stationPin);
        } catch (t) {
          log("map view", t.message);
        }
    }
    async function addScanners() {
      let t = [];
      try {
        t = await getSystems();
      } catch (t) {
        return;
      }
      const o = radioLoc && "US" === radioLoc.cc ? stateCode(radioLoc.state) : "",
        s = t
          .filter((t) => t.city || t.county)
          .filter((t) => !o || (t.state || "").toUpperCase() === o)
          .slice(0, 40);
      for (const t of s) {
        if (!a) return;
        const o = [t.city || t.county + " County", US_STATES[(t.state || "").toUpperCase()] || t.state, "USA"]
            .filter(Boolean)
            .join(", "),
          s = await geocode(o);
        if (!s || !a) continue;
        const i = t.last && Date.now() - t.last < 9e5;
        L.marker([s[0] + 0.02 * (Math.random() - 0.5), s[1] + 0.02 * (Math.random() - 0.5)], {
          icon: pin("scan" + (i ? " live" : ""), "🚨"),
        })
          .addTo(e.scan)
          .bindPopup(
            `<b>${esc(t.name)}</b><br><small>${esc([t.city, t.state].filter(Boolean).join(", "))}${i ? " · LIVE" : ""}</small><br><button class="btn small mag" data-msys="${esc(t.short)}">Open scanner</button>`,
          );
      }
    }
    return (
      document.addEventListener("click", (a) => {
        const o = a.target.closest("[data-mplay]");
        if (o) {
          const t = STN.get(o.dataset.mplay);
          return void (t && playList([stationTrack(t)], 0, "LIVE RADIO · MAP"));
        }
        const s = a.target.closest("[data-msys]");
        if (s) return void openScanSystem(s.dataset.msys);
        const i = a.target.closest("[data-ml]");
        if (i && t) {
          const a = i.dataset.ml;
          if ("me" === a) return void (radioLoc && t.setView([radioLoc.lat, radioLoc.lon], 9));
          i.classList.toggle("on") ? e[a].addTo(t) : t.removeLayer(e[a]);
        }
      }),
      {
        render: async function render() {
          $("#discOut").innerHTML =
            radioSubHead() +
            '<div class="chips" id="mapChips"><button class="chip on" data-ml="stn">📻 Stations</button><button class="chip on" data-ml="scan">🚨 Scanners</button><button class="chip" data-ml="me">📍 Center on me</button></div><div id="map5"><div class="loader" style="padding-top:120px"><i></i><i></i><i></i><i></i><i></i></div></div><p class="stat" style="margin-top:6px;font-size:11px">Tap a pin to listen · map data © OpenStreetMap contributors</p>';
          try {
            await (window.L
              ? Promise.resolve()
              : o ||
                ((o = new Promise((t, e) => {
                  const a = document.createElement("link");
                  ((a.rel = "stylesheet"), (a.href = "leaflet/leaflet.css"), document.head.appendChild(a));
                  const o = document.createElement("script");
                  ((o.src = "leaflet/leaflet.js"),
                    (o.onload = t),
                    (o.onerror = () => e(new Error("map library missing"))),
                    document.head.appendChild(o));
                })),
                o));
          } catch (t) {
            return void ($("#map5").innerHTML = `<p class="stat" style="padding:20px">${esc(t.message)}</p>`);
          }
          try {
            await locate(!1, !1);
          } catch (t) {}
          const s = radioLoc ? [radioLoc.lat, radioLoc.lon] : [39.5, -98.35];
          if ((($("#map5").innerHTML = ""), t))
            try {
              t.remove();
            } catch (t) {}
          ((t = L.map("map5", { zoomControl: !1, attributionControl: !0 }).setView(s, radioLoc ? 8 : 4)),
            L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
              maxZoom: 18,
              attribution: "© OpenStreetMap",
            }).addTo(t),
            L.control.zoom({ position: "bottomright" }).addTo(t),
            (a = !0),
            radioLoc && L.marker(s, { icon: pin("me", "●") }).addTo(t),
            (e.stn = L.layerGroup().addTo(t)),
            (e.scan = L.layerGroup().addTo(t)),
            setTimeout(() => t && t.invalidateSize(), 120),
            addStations(),
            addScanners(),
            t.on("moveend", () => {
              (clearTimeout(render.t), (render.t = setTimeout(addStationsInView, 700)));
            }));
        },
        get on() {
          return a;
        },
        destroy() {
          if (((a = !1), t)) {
            try {
              t.remove();
            } catch (t) {}
            t = null;
          }
        },
      }
    );
  })(),
  icy = { t: null, timer: null, title: "", seq: 0 };
function icyParse(t) {
  const e = /StreamTitle='((?:[^']|'(?!;))*)';?/.exec(t || "");
  return e ? e[1].trim() : "";
}
async function icyPoll() {
  const t = P.cur;
  if (!t || !t.live || !hasNative || audio.paused) return;
  const e = "icy" + ++icy.seq;
  Native.icyStart(e, t.stream);
  const a = await pollResult(e, 15e3);
  if (P.cur !== t) return;
  const o = icyParse(a);
  o &&
    o !== icy.title &&
    !/^(\s*-\s*)?$/.test(o) &&
    ((icy.title = o),
    (t.np = o),
    heard.unshift({ title: o, station: t.title, at: Date.now() }),
    (heard = heard.slice(0, 100)),
    save("heard", heard),
    ($("#fullSub").innerHTML = `<span class="np">♪ ${esc(o)}</span>`),
    ($("#miniSub").textContent = "♪ " + o),
    Native.media(o, t.title, "", !audio.paused, 0, 0));
}
let heard = load("heard", []);
function icyWatch(t) {
  (clearInterval(icy.timer),
    (icy.title = ""),
    t && t.live && (setTimeout(icyPoll, 2500), (icy.timer = setInterval(icyPoll, 2e4))));
}
const rec = { id: null, t: null, path: "", at: 0 };
function recStart(t) {
  if (!hasNative || !t || !t.live) return;
  if (rec.id) return recStop();
  const e = t.station || STN.get(t.uuid) || {},
    a = /aac/i.test(e.codec || "") ? "aac" : /ogg|opus/i.test(e.codec || "") ? "ogg" : "mp3";
  ((rec.id = "rec" + Date.now()),
    (rec.t = t),
    (rec.at = Date.now()),
    (rec.path = musicDir + "/local_rec_" + rec.at + "." + a),
    Native.start(rec.id, "GET", t.stream, "User-Agent: Tunebox/5.0 (Android)", "", rec.path, !1),
    document.body.classList.add("recording"),
    toast("● Recording " + t.title),
    (rec.tick = setInterval(() => {
      const t = $("#recPill");
      t && (t.textContent = "● REC " + fmt((Date.now() - rec.at) / 1e3));
    }, 1e3)),
    $("#recPill") ||
      $("#full .top .mid").insertAdjacentHTML(
        "beforeend",
        '<span id="recPill" class="recpill">● REC</span>',
      ));
}
async function recStop() {
  if (!rec.id) return;
  const t = rec.id,
    e = rec.t,
    a = rec.path,
    o = Math.round((Date.now() - rec.at) / 1e3);
  (Native.cancel(t), clearInterval(rec.tick), (rec.id = null), document.body.classList.remove("recording"));
  const s = $("#recPill");
  (s && s.remove(), await pollResult(t, 8e3));
  const i = Native.fileSize(a);
  if (!(i > 4e3)) return (Native.deleteFile(a), void toast("Recording was empty"));
  const n = new Date(rec.at),
    r = {
      id: "local_rec_" + rec.at,
      title:
        e.title +
        " · " +
        n.toLocaleDateString([], { month: "short", day: "numeric" }) +
        " " +
        n.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
      artist: "Radio recording",
      album: "Recordings",
      file: a,
      size: i,
      thumb: e.thumb,
      durSec: o,
      duration: fmt(o),
      added: Date.now(),
      plays: 0,
      source: "recording",
    };
  (library.unshift(r),
    saveLib(),
    renderLibrary(),
    toast("Saved recording · " + fmt(o) + " · in your Library", 3500));
}
let scanWatch = load("scanWatch", []);
const watching = (t, e) => scanWatch.some((a) => a.sys === t && a.tg === e);
function alertSheet() {
  const t = SC.sys;
  if (!t) return;
  const e = Object.values(SC.tgs).sort((t, e) => (t.alpha || "").localeCompare(e.alpha || ""));
  e.length
    ? (openSheet(
        `<div class="h"><div class="meta"><div class="t">Call alerts · ${esc(t.name)}</div><div class="s">Get a notification when a watched channel has a call (while Tunebox is open or playing)</div></div></div>\n    <div class="field" style="margin:0 14px 8px;height:40px"><input id="tgQ" placeholder="Filter channels"></div><div id="tgList">` +
          e
            .slice(0, 300)
            .map((e) => {
              const a = tgCat(e);
              return `<button class="opt ${watching(t.short, e.num) ? "on" : ""}" data-o="tg:${e.num}" data-name="${esc(norm((e.alpha || "") + " " + (e.description || "")))}"><b class="i">${CAT[a].icon}</b><span>${esc(e.alpha || "TG " + e.num)}<small>${esc(e.description || CAT[a].label)}</small></span><b class="bell">${watching(t.short, e.num) ? "🔔" : "🔕"}</b></button>`;
            })
            .join("") +
          "</div>",
        (e, a) => {
          const o = +e.slice(3),
            s = SC.tgs[o] || {},
            i = scanWatch.findIndex((e) => e.sys === t.short && e.tg === o);
          return (
            i >= 0
              ? scanWatch.splice(i, 1)
              : scanWatch.push({
                  sys: t.short,
                  sysName: t.name,
                  tg: o,
                  name: s.alpha || s.description || "TG " + o,
                  since: Date.now(),
                }),
            save("scanWatch", scanWatch),
            a.classList.toggle("on", i < 0),
            (a.querySelector(".bell").textContent = i < 0 ? "🔔" : "🔕"),
            i < 0 &&
              hasNative &&
              Native.sdk() >= 33 &&
              Native.requestPerm &&
              Native.requestPerm("android.permission.POST_NOTIFICATIONS"),
            alertLoop(),
            !0
          );
        },
      ),
      ($("#tgQ").oninput = (t) => {
        const e = norm(t.target.value);
        $$("#tgList .opt").forEach((t) => (t.style.display = !e || t.dataset.name.includes(e) ? "" : "none"));
      }))
    : toast("This system has no channel list");
}
let alertT = null,
  alertBusy = !1;
function alertLoop() {
  (clearInterval(alertT), scanWatch.length && (alertT = setInterval(alertCheck, 45e3)));
}
async function alertCheck() {
  if (!alertBusy && scanWatch.length) {
    alertBusy = !0;
    try {
      const t = {};
      scanWatch.forEach((e) => (t[e.sys] = t[e.sys] || []).push(e));
      for (const [e, a] of Object.entries(t)) {
        const t = Math.max(Date.now() - 6e5, Math.min(...a.map((t) => t.since)));
        let o = [];
        try {
          o = await getCalls(
            e,
            a.map((t) => t.tg),
            t,
          );
        } catch (t) {
          continue;
        }
        for (const t of o) {
          const o = a.find((e) => e.tg === t.tg);
          !o ||
            t.time <= o.since ||
            ((o.since = t.time),
            (SC.on && SC.sys && SC.sys.short === e) ||
              (hasNative
                ? Native.notify(
                    hue(e + t.tg) % 500,
                    "🚨 " + o.name,
                    o.sysName +
                      " · " +
                      new Date(t.time).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) +
                      " · " +
                      Math.round(t.len) +
                      "s call",
                  )
                : toast("🚨 " + o.name)));
        }
      }
      save("scanWatch", scanWatch);
    } finally {
      alertBusy = !1;
    }
  }
}
const _renderScanPage = renderScanPage;
function loadImg(t) {
  return new Promise((e) => {
    if (!t) return e(null);
    const a = new Image();
    ((a.crossOrigin = "anonymous"), (a.onload = () => e(a)), (a.onerror = () => e(null)), (a.src = t));
  });
}
async function shareCard(t) {
  if (!(t = t || P.cur)) return;
  const e = 1080,
    a = 1350,
    o = document.createElement("canvas");
  ((o.width = e), (o.height = a));
  const s = o.getContext("2d"),
    i = getComputedStyle(document.body),
    n = i.getPropertyValue("--cyan").trim() || "#00f0ff",
    r = i.getPropertyValue("--mag").trim() || "#ff2bd6",
    d = i.getPropertyValue("--vio").trim() || "#7a5cff",
    l = s.createLinearGradient(0, 0, e, a);
  (l.addColorStop(0, "#05060f"),
    l.addColorStop(0.55, "#0c0b24"),
    l.addColorStop(1, "#1a0620"),
    (s.fillStyle = l),
    s.fillRect(0, 0, e, a));
  const p = await loadImg(t.thumb || t.art);
  (p &&
    (s.save(),
    (s.filter = "blur(60px) saturate(1.6)"),
    (s.globalAlpha = 0.55),
    s.drawImage(p, -200, -200, 1480, 1750),
    s.restore(),
    (s.fillStyle = "rgba(4,5,14,.45)"),
    s.fillRect(0, 0, e, a)),
    (s.strokeStyle = n),
    (s.globalAlpha = 0.07),
    (s.lineWidth = 1));
  for (let t = 0; t < e; t += 54) (s.beginPath(), s.moveTo(t, 0), s.lineTo(t, a), s.stroke());
  for (let t = 0; t < a; t += 54) (s.beginPath(), s.moveTo(0, t), s.lineTo(e, t), s.stroke());
  s.globalAlpha = 1;
  const u = 720,
    m = 180,
    h = 170;
  (s.save(), (s.shadowColor = n), (s.shadowBlur = 80));
  const rr = (t, e, a, o, i) => {
    (s.beginPath(),
      s.moveTo(t + i, e),
      s.arcTo(t + a, e, t + a, e + o, i),
      s.arcTo(t + a, e + o, t, e + o, i),
      s.arcTo(t, e + o, t, e, i),
      s.arcTo(t, e, t + a, e, i),
      s.closePath());
  };
  if (
    (rr(m, h, u, u, 36),
    (s.fillStyle = "#111"),
    s.fill(),
    s.restore(),
    s.save(),
    rr(m, h, u, u, 36),
    s.clip(),
    p)
  ) {
    const t = Math.max(u / p.width, u / p.height),
      e = p.width * t,
      a = p.height * t;
    s.drawImage(p, m + (u - e) / 2, h + (u - a) / 2, e, a);
  } else {
    const e = s.createLinearGradient(m, h, 900, 890);
    (e.addColorStop(0, d),
      e.addColorStop(1, r),
      (s.fillStyle = e),
      s.fillRect(m, h, u, u),
      (s.fillStyle = "rgba(255,255,255,.85)"),
      (s.font = "bold 220px Orbitron, sans-serif"),
      (s.textAlign = "center"),
      s.fillText(initials(t.title), 540, 610));
  }
  (s.restore(),
    (s.lineWidth = 4),
    (s.strokeStyle = n),
    rr(166, 156, 748, 748, 46),
    (s.globalAlpha = 0.5),
    s.stroke(),
    (s.globalAlpha = 1));
  const fit = (t, e, a, o) => {
    let i = a;
    for (s.font = `${o} ${i}px Rajdhani, sans-serif`; s.measureText(t).width > e && i > 30;)
      ((i -= 2), (s.font = `${o} ${i}px Rajdhani, sans-serif`));
    if (s.measureText(t).width > e) {
      for (; t.length > 3 && s.measureText(t + "…").width > e;) t = t.slice(0, -1);
      t += "…";
    }
    return t;
  };
  ((s.textAlign = "center"),
    (s.fillStyle = "#eaf6ff"),
    s.fillText(fit(t.title, 940, 74, "700"), 540, 1010),
    (s.fillStyle = n),
    s.fillText(fit(t.live && t.np ? t.np : t.artist || "", 920, 46, "600"), 540, 1070));
  const y = new Uint8Array(128),
    g = ENG.freq(y);
  for (let e = 0; e < 48; e++) {
    const a = 8 + 70 * (g ? y[2 * e + 2] / 255 : 0.25 + 0.6 * Math.abs(Math.sin(0.7 * e + hue(t.title)))),
      o = s.createLinearGradient(0, 1200, 0, 1200 - a);
    (o.addColorStop(0, n),
      o.addColorStop(1, r),
      (s.fillStyle = o),
      s.fillRect(150 + 16.5 * e, 1200 - a, 10, a));
  }
  ((s.font = "600 30px Orbitron, sans-serif"),
    (s.fillStyle = "rgba(230,246,255,.75)"),
    s.fillText(t.live ? "● LIVE ON TUNEBOX" : "NOW PLAYING ON TUNEBOX", 540, 1280));
  const f = o.toDataURL("image/png").split(",")[1];
  if (!hasNative) {
    const t = document.createElement("a");
    return ((t.href = "data:image/png;base64," + f), (t.download = "tunebox.png"), void t.click());
  }
  let v = Native.publicDir("Pictures");
  ((v = v ? v + "/Tunebox" : musicDir), Native.mkdirs(v));
  const b = v + "/tunebox-" + Date.now() + ".png";
  if (!Native.writeB64(b, f, !1)) return void toast("Couldn't save the card");
  const w =
    t.id && !/^(local_|radio:|scan:|ep:|noise:|ms:)/.test(t.id)
      ? "https://music.youtube.com/watch?v=" + t.id
      : "";
  (Native.shareFile(b, "image/png", `🎧 ${t.title}${t.artist ? " — " + t.artist : ""}${w ? "\n" + w : ""}`),
    toast("Card saved to Pictures/Tunebox"));
}
async function deflate(t) {
  if (!window.CompressionStream) return "R" + btoa(unescape(encodeURIComponent(t)));
  const e = new Blob([t]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  return "Z" + bytesToB64(new Uint8Array(await new Response(e).arrayBuffer()));
}
async function inflate(t) {
  const e = t[0],
    a = t.slice(1);
  if ("R" === e) return decodeURIComponent(escape(atob(a)));
  const o = new Blob([b64ToBytes(a)]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return await new Response(o).text();
}
((renderScanPage = function () {
  _renderScanPage();
  const t = $("#pageBody [data-scan]");
  if (!t || !SC.sys) return;
  const e = scanWatch.filter((t) => t.sys === SC.sys.short).length;
  t.insertAdjacentHTML(
    "afterend",
    `<button class="btn ghost full" style="margin-top:8px" data-alerts="1">🔔 Call alerts${e ? " · watching " + e : ""}</button>`,
  );
}),
  $("#pageBody").addEventListener("click", (t) => {
    t.target.closest("[data-alerts]") && alertSheet();
  }));
const b64url = (t) => t.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
  unurl = (t) => {
    for (t = t.replace(/-/g, "+").replace(/_/g, "/"); t.length % 4;) t += "=";
    return t;
  };
async function exportPlaylist(t) {
  const e = (t.ids || []).map(inLib).filter(Boolean),
    a = e.filter((t) => !/^local_/.test(t.id)).map((t) => [t.id, t.title, t.artist || ""]),
    o = e.length - a.length,
    s = await deflate(JSON.stringify({ n: t.name, t: a })),
    i = "TBX1." + s[0] + b64url(s.slice(1)),
    n = `🎧 Tunebox playlist "${t.name}" · ${a.length} songs\nPaste this into Tunebox → Import:\n${i}`;
  (hasNative ? Native.shareText(n) : console.log(n),
    o && toast(o + " phone-only files can't be shared — the rest are in the code", 3500));
}
async function importCode(t) {
  const e = /TBX1\.([A-Za-z0-9_\-]+)/.exec(t);
  if (!e) return !1;
  let a;
  try {
    a = JSON.parse(await inflate(e[1][0] + unurl(e[1].slice(1))));
  } catch (t) {
    return (toast("That playlist code is damaged"), !0);
  }
  const o = (a.t || []).map(([t, e, a]) => ({
    id: t,
    title: e,
    artist: a,
    thumb: "https://i.ytimg.com/vi/" + t + "/hqdefault.jpg",
    source: "youtube",
  }));
  return (
    (imp = {
      kind: "playlist",
      source: "tunebox",
      title: a.n || "Shared playlist",
      subtitle: "Shared Tunebox playlist",
      art: o[0] && o[0].thumb,
      tracks: o,
    }),
    renderImport(),
    !0
  );
}
(() => {
  const t = $("#analyzeBtn");
  t &&
    (t.addEventListener(
      "click",
      async (t) => {
        const e = $("#link").value;
        /TBX1\./.test(e) && (t.stopImmediatePropagation(), t.preventDefault(), await importCode(e));
      },
      !0,
    ),
    (window.onShared = () => {
      const t = hasNative ? Native.takeShared() : null;
      if (t)
        return (
          log("shared", t),
          /TBX1\./.test(t)
            ? (closeFull(), show("import"), ($("#link").value = t), void importCode(t))
            : parseLink(t)
              ? (($("#link").value = t), closeFull(), show("import"), void analyze())
              : (($("#q").value = t), show("search"), void doSearch(t))
        );
    }));
})();
const party = { code: "", host: !1, since: "", timer: null, last: null, members: new Set(), lastSent: 0 },
  NTFY = "https://ntfy.sh/",
  partyTopic = (t) => "tunebox-party-" + t.toLowerCase();
async function partySend(t) {
  party.code &&
    ((t.from = partyMe),
    (t.at = Date.now()),
    await http(
      "POST",
      NTFY + partyTopic(party.code),
      { "Content-Type": "text/plain", Cache: "no" },
      JSON.stringify(t),
    ));
}
const partyMe = load("partyMe", uid());
function partyState() {
  const t = P.cur;
  return t
    ? {
        type: "state",
        id: t.id && !/^(local_|scan:|noise:|ms:)/.test(t.id) ? t.id : null,
        live: t.live ? t.stream : null,
        ep: t.podcast ? t.stream : null,
        title: t.title,
        artist: t.artist || "",
        thumb: /^https?:/.test(t.thumb || "") ? t.thumb : "",
        pos: audio.currentTime || 0,
        playing: !audio.paused,
      }
    : { type: "state", none: !0 };
}
function partyHostPush(t) {
  party.host &&
    party.code &&
    ((!t && Date.now() - party.lastSent < 1500) ||
      ((party.lastSent = Date.now()), partySend(partyState()).catch((t) => log("party send", t.message))));
}
async function partyPoll() {
  if (!party.code) return;
  const t = NTFY + partyTopic(party.code) + "/json?poll=1&since=" + (party.since || "30s");
  let e;
  try {
    e = await http("GET", t, { Accept: "application/x-ndjson" });
  } catch (t) {
    return;
  }
  if (!e || 200 !== e.status) return;
  const a = e.body.split("\n").filter(Boolean);
  for (const t of a) {
    let e, a;
    try {
      e = JSON.parse(t);
    } catch (t) {
      continue;
    }
    if ("message" === e.event) {
      party.since = e.id;
      try {
        a = JSON.parse(e.message);
      } catch (t) {
        continue;
      }
      a.from !== partyMe &&
        ("hello" === a.type && (party.members.add(a.from), party.host && partyHostPush(!0), partyUI()),
        "bye" === a.type && (party.members.delete(a.from), partyUI()),
        "react" === a.type && partyReact(a.emoji),
        "state" !== a.type || party.host || partyApply(a));
    }
  }
}
function partyApply(t) {
  if (((party.last = t), t.none)) return;
  const e = Math.max(0, (Date.now() - t.at) / 1e3),
    a = t.pos + (t.playing ? e : 0),
    o = P.cur;
  if (!o || !((t.id && o.id === t.id) || (t.live && o.stream === t.live) || (t.ep && o.stream === t.ep))) {
    let e = null;
    return (
      t.id
        ? (e = inLib(t.id) || {
            id: t.id,
            title: t.title,
            artist: t.artist,
            thumb: t.thumb || "https://i.ytimg.com/vi/" + t.id + "/hqdefault.jpg",
            source: "youtube",
          })
        : t.live
          ? (e = {
              id: "radio:party",
              live: !0,
              title: t.title,
              artist: t.artist,
              stream: t.live,
              thumb: t.thumb,
              durSec: 0,
            })
          : t.ep &&
            (e = {
              id: "ep:party" + hue(t.ep),
              direct: !0,
              podcast: !0,
              title: t.title,
              artist: t.artist,
              stream: t.ep,
              thumb: t.thumb,
            }),
      e
        ? (playList([e], 0, "🎉 PARTY · " + party.code), void (party.pendingSeek = t))
        : void toast("The host is playing a phone-only file")
    );
  }
  (!t.live && Math.abs((audio.currentTime || 0) - a) > 2.5 && (audio.currentTime = a),
    t.playing && audio.paused ? audio.play() : t.playing || audio.paused || audio.pause());
}
function partyStart(t, e) {
  (partyLeave(!0),
    (party.code = t.toUpperCase()),
    (party.host = e),
    (party.since = e ? "" : "60s"),
    party.members.clear(),
    (party.timer = setInterval(partyPoll, 2500)),
    e && (party.beat = setInterval(() => partyHostPush(!0), 15e3)),
    partySend({ type: "hello" }).catch(() => {}),
    partyPoll(),
    partyUI(),
    toast(
      e ? "🎉 Party " + party.code + " started — share the code" : "🎉 Joined party " + party.code,
      3500,
    ));
}
function partyLeave(t) {
  party.code &&
    (partySend({ type: "bye" }).catch(() => {}),
    clearInterval(party.timer),
    clearInterval(party.beat),
    (party.code = ""),
    (party.host = !1),
    partyUI(),
    t || toast("Left the party"));
}
(save("partyMe", partyMe),
  audio.addEventListener("playing", () => {
    if (party.pendingSeek && !party.host) {
      const t = party.pendingSeek;
      ((party.pendingSeek = null),
        t.live || (audio.currentTime = t.pos + (t.playing ? (Date.now() - t.at) / 1e3 : 0)),
        t.playing || audio.pause());
    }
    partyHostPush(!0);
  }),
  audio.addEventListener("pause", () => partyHostPush(!0)),
  audio.addEventListener("seeked", () => partyHostPush(!0)));
const partyEmojis = ["🔥", "❤️", "😂", "🎶", "👏", "😮"];
function partyReact(t) {
  const e = document.createElement("div");
  ((e.className = "react"),
    (e.textContent = t),
    (e.style.left = 15 + 70 * Math.random() + "%"),
    document.body.appendChild(e),
    setTimeout(() => e.remove(), 2600));
}
function partyUI() {
  let t = $("#partyBar");
  if (!party.code) return (t && t.remove(), void document.body.classList.remove("inparty"));
  (t || (document.body.insertAdjacentHTML("beforeend", '<div id="partyBar"></div>'), (t = $("#partyBar"))),
    document.body.classList.add("inparty"),
    (t.innerHTML = `<span>🎉 ${party.host ? "HOSTING" : "PARTY"} · <b>${esc(party.code)}</b> · ${party.members.size + 1} here</span>${partyEmojis
      .slice(0, 4)
      .map((t) => `<button data-react="${t}">${t}</button>`)
      .join("")}<button data-party="menu">⋯</button>`),
    (t.onclick = (t) => {
      const e = t.target.closest("[data-react]");
      if (e)
        return (
          partyReact(e.dataset.react),
          void partySend({ type: "react", emoji: e.dataset.react }).catch(() => {})
        );
      t.target.closest("[data-party]") && partySheet();
    }));
}
function partySheet() {
  party.code
    ? openSheet(
        `<div class="h"><div class="meta"><div class="t">Listening party · ${esc(party.code)}</div><div class="s">${party.host ? "Everyone hears what you play, in sync" : "Following the host"} · ${party.members.size + 1} listening</div></div></div>` +
          opt("share", ICON.add, "Invite friends", "Share the party code") +
          opt("leave", ICON.close, party.host ? "End party" : "Leave party", "", "danger"),
        (t) => {
          ("share" === t &&
            hasNative &&
            Native.shareText(
              `🎉 Join my Tunebox listening party!\nOpen Tunebox → More → Listening party → Join, and enter code: ${party.code}`,
            ),
            "leave" === t && partyLeave());
        },
      )
    : openSheet(
        '<div class="h"><div class="meta"><div class="t">Listening party</div><div class="s">Listen together in sync. Songs are streamed on each phone; only the song ID and position are relayed (via ntfy.sh). Anyone with the code can join.</div></div></div>' +
          opt("host", ICON.stream, "Start a party", "You pick the music") +
          opt("join", ICON.add, "Join with a code"),
        async (t) => {
          ("host" === t &&
            partyStart(
              Array.from(
                { length: 6 },
                () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(32 * Math.random())],
              ).join(""),
              !0,
            ),
            "join" === t &&
              setTimeout(async () => {
                const t = await dialog("JOIN PARTY", [{ label: "Party code" }], "Join");
                t && t[0].trim().length >= 4 && partyStart(t[0].trim().replace(/\s+/g, ""), !1);
              }, 280));
        },
      );
}
