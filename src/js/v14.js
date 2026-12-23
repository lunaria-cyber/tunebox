function voiceIntent14(e) {
  let t = String(e || "")
      .toLowerCase()
      .replace(/[“”"'’.,!?]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^(hey google |ok google )?(please )?(play|put on|start|listen to)\s+/, "")
      .replace(/\s+(on|in|from|using) tunebox$/, "")
      .replace(/\s+please$/, "")
      .trim(),
    i = !1;
  const s = t.match(/^(shuffle|shuffled)\s+(.*)$/) || t.match(/^(.*)\s+(on shuffle|shuffled)$/);
  if (
    (s && ((i = !0), (t = ("shuffle" === s[1] || "shuffled" === s[1] ? s[2] : s[1]).trim())),
    /^(shuffle)$/.test(t))
  )
    return { kind: "any", shuffle: !0 };
  if (
    ((t = t.replace(/^(my|the)\s+/, "")),
    !t || /^(some )?(music|songs|something|anything|tunes|my music|some tunes)$/.test(t))
  )
    return { kind: "any", shuffle: i };
  if (
    /^(liked|likes|favorites|favourites|loved|hearted)( songs| music| tracks)?$|^songs i (like|liked|love)$/.test(
      t,
    )
  )
    return { kind: "liked", shuffle: i };
  if (/^(downloads|downloaded( songs| music)?|offline( songs| music)?|saved( songs| music)?)$/.test(t))
    return { kind: "dl", shuffle: i };
  if (/^(recent|recently played|last played|what i was (listening to|playing))( songs)?$/.test(t))
    return { kind: "recent", shuffle: i };
  const n = t.replace(/^playlist\s+/, "").replace(/\s+playlist$/, ""),
    r =
      playlists.find((e) => e.ids && e.ids.length && norm(e.name) === norm(n)) ||
      (t !== n ? playlists.find((e) => e.ids && e.ids.length && norm(e.name).includes(norm(n))) : null);
  if (r) return { kind: "pl", pl: r, shuffle: i };
  const a = Object.keys(MIX11).find((e) => norm(MIX11[e][0]) === norm(t.replace(/\s+mix$/, "")));
  if (a) return { kind: "mix", mix: a, shuffle: i };
  const o = t.replace(/\s+(radio|station|fm)$/, "").replace(/^radio\s+/, ""),
    l = favStations.find(
      (e) => norm(e.name || "") === norm(t) || (o !== t && norm(e.name || "").includes(norm(o))),
    );
  if (l) return { kind: "station", st: l };
  const d = t.replace(/^(songs|music) by\s+/, "").replace(/\s+(songs|music)$/, ""),
    c = allSongs().filter((e) => norm(mainArtist(e) || e.artist || "") === norm(d));
  return c.length >= 2
    ? { kind: "artist", artist: d, ids: c.map((e) => e.id), shuffle: !0 }
    : { kind: "search", q: String(e || "").trim(), shuffle: i };
}
function playVoice14(e) {
  P.closed = !1;
  const go = (t, i) =>
    !!(t = t.filter((e) => trackById(e))).length &&
    (e.shuffle !== prefs.shuffle && ((prefs.shuffle = !!e.shuffle), savePrefs()),
    playIds(t, e.shuffle ? Math.floor(Math.random() * t.length) : 0, i),
    setTimeout(modes11, 300),
    !0);
  switch (e.kind) {
    case "liked":
      return go([...liked].reverse(), "LIKED SONGS") || (toast("No liked songs yet"), !0);
    case "dl":
      return (
        go(
          library
            .filter((e) => e.file)
            .sort((e, t) => (t.added || 0) - (e.added || 0))
            .map((e) => e.id),
          "DOWNLOADED",
        ) || (toast("Nothing downloaded yet"), !0)
      );
    case "recent":
      return go(recentPlayedIds(50), "RECENTLY PLAYED");
    case "pl":
      return go(e.pl.ids, "PLAYLIST · " + e.pl.name.toUpperCase());
    case "mix":
      return go(mixIds11(e.mix), MIX11[e.mix][0].toUpperCase());
    case "artist":
      return go(e.ids, e.artist.toUpperCase());
    case "station": {
      const t = favStations.indexOf(e.st);
      return (playList(favStations.map(stationTrack), t, "LIVE RADIO"), !0);
    }
    case "any": {
      const e = mixIds11("repeat"),
        t = e.length >= 5 ? e : [...liked].reverse();
      return !!go(t.length ? t : recentPlayedIds(40), "FOR THE DRIVE");
    }
  }
  return !1;
}
(setTimeout(() => {
  if (!hasNative || window.DESKTOP || !Native.autoPending) return;
  let e = "";
  try {
    e = String(Native.autoPending() || "");
  } catch (e) {}
  e && (log("car request on start:", e.slice(0, 60)), setTimeout(() => window.mediaCmd(e), 400));
}, 2500),
  CMD_OK11.push(/^media:artist:[A-Za-z0-9_-]{5,64}$/));
const _mediaCmd14 = window.mediaCmd;
function stations14() {
  let e = [];
  try {
    e = topArtists(8);
  } catch (e) {}
  const t = [];
  for (const i of e) {
    const e = library
      .filter((e) => mainArtist(e) === i && isSongId(e.id))
      .sort(
        (e, t) => (t.plays || 0) - (e.plays || 0) + (liked.has(t.id) ? 3 : 0) - (liked.has(e.id) ? 3 : 0),
      )[0];
    if (!e || !/^[A-Za-z0-9_-]{5,64}$/.test(e.id)) continue;
    const s = { id: "artist:" + e.id, title: i + " radio", sub: "Based on your listening" };
    (prefs.autoArt && ART11.have.has(e.id) && (s.art = artName11(e.id)), t.push(s));
  }
  return t;
}
window.mediaCmd = (e) => {
  if ("string" == typeof e && e.startsWith("search:") && e.length <= 220) {
    if (!cmdAllowed11(e)) return;
    const t = voiceIntent14(e.slice(7));
    if ((log("voice:", e.slice(7), "→", t.kind), "search" !== t.kind && playVoice14(t))) return;
    return "any" === t.kind ? _mediaCmd14("search:") : _mediaCmd14("search:" + (t.q || "").slice(0, 200));
  }
  if ("string" == typeof e && e.startsWith("media:artist:")) {
    if (!cmdAllowed11(e)) return;
    const t = trackById(e.slice(13));
    if (!t) return;
    return (
      (P.closed = !1),
      toast("Starting " + (mainArtist(t) || t.artist) + " radio", 1800),
      void startRadio(t)
    );
  }
  return _mediaCmd14(e);
};
const _autoTree14 = autoTree8;
function inCar14() {
  return (
    ("undefined" != typeof DRIVE11 && DRIVE11.on) ||
    (hasNative &&
      Native.carMode &&
      (() => {
        try {
          return Native.carMode();
        } catch (e) {
          return !1;
        }
      })())
  );
}
function carMsg14(e) {
  try {
    hasNative && Native.mediaError && Native.mediaError(e);
  } catch (e) {}
}
autoTree8 = function () {
  const e = _autoTree14(),
    t = stations14();
  return (
    t.length &&
      (e.root.splice(Math.min(2, e.root.length), 0, {
        id: "stations",
        title: "Stations for you",
        browsable: !0,
      }),
      (e.stations = t),
      fetchArt11(t.map((e) => e.id.slice(7)))),
    e
  );
};
const _streamFailed14 = streamFailed;
streamFailed = async function (e, t) {
  if (!inCar14()) return _streamFailed14.apply(this, arguments);
  let i = "error";
  try {
    i = classifyStream(t)[0];
  } catch (e) {}
  if ((log("stream failed in the car", e && e.title, i), P.cur === e)) {
    if ("offline" === i || !1 === navigator.onLine) {
      const e = P.queue.findIndex((e, t) => t > P.idx && e.file);
      if (e > 0)
        return (
          carMsg14("No internet — playing your downloads"),
          toast("No internet — skipping to downloaded songs", 2500),
          (P.idx = e),
          void loadCur(!0)
        );
      const t = library.filter((e) => e.file).map((e) => e.id);
      return t.length
        ? (carMsg14("No internet — playing your downloads"),
          void playIds(t, Math.floor(Math.random() * t.length), "DOWNLOADED"))
        : void carMsg14("No internet connection");
    }
    (carMsg14("Couldn't play “" + (e.title || "this song").slice(0, 40) + "” — skipping"),
      P.idx + 1 < P.queue.length &&
        setTimeout(() => {
          P.cur === e && next(!1);
        }, 2500));
  }
};
