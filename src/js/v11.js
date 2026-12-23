Object.assign(
  prefs,
  Object.assign(
    {
      driveAuto: !0,
      driveScreen: !0,
      driveMaxVol: 85,
      driveFadeIn: !0,
      drivePauseOnExit: !0,
      driveClean: !1,
      driveNoVideo: !0,
      driveNoTyping: !0,
      autoArt: !0,
      autoMixes: !0,
      autoRadio: !0,
    },
    load("prefs", {}),
  ),
);
const CMD11 = { times: [] },
  CMD_OK11 = [
    /^(play|pause|toggle|next|prev|stop|close|like|dislike|shuffle|repeat)$/,
    /^seek:\d{1,10}$/,
    /^qitem:\d{1,5}$/,
    /^media:song:(recent|liked|dl|pl\.[A-Za-z0-9_]{1,40}|mix\.[a-z0-9]{1,20}):[A-Za-z0-9_-]{5,64}$/,
    /^media:station:[A-Za-z0-9-]{8,64}$/,
    /^media:(hint|recent|liked|pls|dl|mixes|radio)$/,
    /^search:[^\u0000-\u001f]{0,200}$/,
  ];
function cmdAllowed11(e) {
  if ("string" != typeof e || e.length > 220) return !1;
  if (!CMD_OK11.some((t) => t.test(e))) return !1;
  const t = Date.now();
  return (
    (CMD11.times = CMD11.times.filter((e) => t - e < 1e3)),
    !(CMD11.times.length >= 8 || (CMD11.times.push(t), 0))
  );
}
const _mediaCmd11 = window.mediaCmd;
window.mediaCmd = (e) => {
  if (cmdAllowed11(e)) {
    if ("shuffle" === e) return ($("#shuffleBtn").click(), void modes11());
    if ("repeat" === e) return ($("#repeatBtn").click(), void modes11());
    if (e.startsWith("qitem:")) {
      const t = +e.slice(6);
      return void (t >= 0 && t < P.queue.length && ((P.idx = t), (P.closed = !1), loadCur(!0)));
    }
    if (e.startsWith("media:station:")) {
      const t = e.slice(14),
        i = favStations.findIndex((e) => e.stationuuid === t);
      return void (i >= 0 && ((P.closed = !1), playList(favStations.map(stationTrack), i, "LIVE RADIO")));
    }
    if (e.startsWith("media:song:mix.")) {
      const t = e.slice(11).split(":"),
        i = t[0].slice(4),
        o = t[1],
        a = mixIds11(i),
        s = Math.max(0, a.indexOf(o));
      return void (a.length && ((P.closed = !1), playIds(a, s, (MIX11[i] || ["MIX"])[0].toUpperCase())));
    }
    return (
      e.startsWith("search:") && (e = "search:" + e.slice(7).replace(/[<>]/g, "").trim()),
      _mediaCmd11(e)
    );
  }
  log("media command rejected:", String(e).slice(0, 60));
};
const MIX11 = {
  repeat: ["On repeat", "smart:repeat"],
  most: ["Most played", "smart:most"],
  forgot: ["Forgotten favorites", "smart:forgotten"],
  recentadd: ["Recently added", "smart:recent"],
  never: ["Downloaded, never played", "smart:never"],
};
function mixIds11(e) {
  const t = MIX11[e];
  try {
    return t && SMART[t[1]]
      ? SMART[t[1]]
          .ids()
          .filter((e) => trackById(e))
          .slice(0, 100)
      : [];
  } catch (e) {
    return [];
  }
}
const artName11 = (e) => (/^[A-Za-z0-9_-]{5,64}$/.test(e) ? e + ".jpg" : ""),
  ART11 = { have: new Set(), busy: !1, queue: [] },
  _autoTree11 = autoTree8;
function fetchArt11(e) {
  hasNative &&
    !window.DESKTOP &&
    (e.forEach((e) => {
      !artName11(e) || ART11.have.has(e) || ART11.queue.includes(e) || ART11.queue.push(e);
    }),
    (ART11.queue = ART11.queue.slice(0, 400)),
    ART11.busy ||
      ((ART11.busy = !0),
      (async () => {
        let e = 0;
        for (Native.mkdirs(musicDir + "/art"); ART11.queue.length && e < 150;) {
          const t = ART11.queue.shift(),
            i = musicDir + "/art/" + artName11(t);
          if (fileExists(i)) {
            ART11.have.add(t);
            continue;
          }
          const o = trackById(t);
          let a =
            o && /^https:\/\//.test(o.thumb || "")
              ? o.thumb
              : isSongId(t)
                ? "https://i.ytimg.com/vi/" + t + "/mqdefault.jpg"
                : "";
          if (a) {
            a = a.replace(/=w\d+-h\d+[^&]*$/, "=w226-h226-l90-rj");
            try {
              const e = await withTimeout(http("GET", a, { "User-Agent": WEB_UA }, "", i), 15e3, "art");
              e && 200 === e.status && fileExists(i) ? ART11.have.add(t) : hasNative && Native.deleteFile(i);
            } catch (e) {}
            e++;
          }
        }
        ((ART11.busy = !1), e && autoWrite8());
      })()));
}
((autoTree8 = function () {
  const e = _autoTree11(),
    withArt = (e) => {
      const t = e.id.split(":").pop();
      return (prefs.autoArt && ART11.have.has(t) && (e.art = artName11(t)), e);
    };
  if (
    (["recent", "liked", "dl", "all"].forEach((t) => (e[t] || []).forEach(withArt)),
    Object.keys(e)
      .filter((e) => e.startsWith("pl:"))
      .forEach((t) => e[t].forEach(withArt)),
    prefs.autoMixes)
  ) {
    const t = Object.keys(MIX11).filter((e) => mixIds11(e).length);
    t.length &&
      (e.root.splice(2, 0, { id: "mixes", title: "Your mixes", browsable: !0 }),
      (e.mixes = t.map((e) => ({
        id: "mix:" + e,
        title: MIX11[e][0],
        sub: mixIds11(e).length + " songs",
        browsable: !0,
      }))),
      t.forEach((t) => {
        e["mix:" + t] = mixIds11(t).map((e) => {
          const i = trackById(e);
          return withArt({ id: "song:mix." + t + ":" + e, title: i.title || "", sub: i.artist || "" });
        });
      }));
  }
  if (
    (prefs.autoRadio &&
      favStations.length &&
      (e.root.push({ id: "radio", title: "Radio stations", browsable: !0 }),
      (e.radio = favStations
        .slice(0, 50)
        .filter((e) => /^[A-Za-z0-9-]{8,64}$/.test(e.stationuuid || ""))
        .map((e) => ({
          id: "station:" + e.stationuuid,
          title: e.name || "Station",
          sub: [e.country, e.tags && String(e.tags).split(",")[0]].filter(Boolean).join(" · "),
        })))),
    prefs.autoArt)
  ) {
    const t = new Set();
    (["recent", "liked", "dl"].forEach((i) => (e[i] || []).forEach((e) => t.add(e.id.split(":").pop()))),
      Object.keys(e)
        .filter((e) => /^(pl|mix):/.test(e))
        .forEach((i) => e[i].forEach((e) => t.add(e.id.split(":").pop()))),
      fetchArt11([...t]));
  }
  return e;
}),
  setTimeout(() => {
    if (hasNative && !window.DESKTOP)
      try {
        allSongs().forEach((e) => {
          artName11(e.id) && fileExists(musicDir + "/art/" + artName11(e.id)) && ART11.have.add(e.id);
        });
      } catch (e) {}
  }, 2500));
let q11T = null,
  q11Last = "";
function pushQueue11() {
  (clearTimeout(q11T),
    (q11T = setTimeout(() => {
      if (!hasNative || !Native.mediaQueue) return;
      const e = Math.max(0, P.idx),
        t = P.queue
          .slice(e, e + 40)
          .map((t, i) => ({
            t: (t.title || "").slice(0, 120),
            s: (t.live ? "Live radio" : t.artist || "").slice(0, 120),
            i: e + i,
            m: "q:" + (e + i),
          })),
        i = JSON.stringify(t);
      if (i !== q11Last) {
        q11Last = i;
        try {
          Native.mediaQueue(i);
        } catch (e) {}
      }
    }, 700)));
}
function modes11() {
  pushQueue11();
  try {
    (hasNative && Native.mediaModes && Native.mediaModes(!!prefs.shuffle, 0 | prefs.repeat),
      P.cur && pushMedia());
  } catch (e) {}
}
setInterval(() => {
  hasNative && !window.DESKTOP && P.cur && pushQueue11();
}, 3e3);
const _loadCur11 = loadCur;
((loadCur = async function (e, t) {
  const i = P.queue[P.idx];
  if (DRIVE11.on && prefs.driveClean && i && i.explicit && P.idx + 1 < P.queue.length && DRIVE11.skips < 10)
    return (DRIVE11.skips++, toast("Skipped an explicit song (driving)", 1800), P.idx++, loadCur(e, t));
  DRIVE11.skips = 0;
  const o = await _loadCur11(e, t);
  return (pushQueue11(), modes11(), o);
}),
  ["#shuffleBtn", "#repeatBtn"].forEach((e) => {
    const t = $(e);
    t && t.addEventListener("click", () => setTimeout(modes11, 50));
  }),
  setTimeout(modes11, 3e3));
const DRIVE11 = { on: !1, auto: !1, manual: !1, passenger: 0, volBefore: null, skips: 0, fadeT: null };
function driving11() {
  return DRIVE11.on;
}
function setDriving11(e, t) {
  if (e !== DRIVE11.on)
    if (
      ((DRIVE11.on = e),
      (DRIVE11.faded = !1),
      e && (DRIVE11.onAt = Date.now()),
      document.body.classList.toggle("driving11", e),
      log("driving mode", e ? "on" : "off", "(" + t + ")"),
      e)
    ) {
      prefs.driveNoVideo && "undefined" != typeof video && video.on && showVideo(!1);
      const e = $("#vizFull");
      (e && e.classList.contains("show") && e.classList.remove("show"),
        capVolume11(!0),
        prefs.driveScreen && Date.now() > DRIVE11.passenger && showDriveScreen11(),
        toast("Driving mode — big controls, no video, voice search", 2600));
    } else {
      hideDriveScreen11();
      const e = !!DRIVE11.fadeT;
      (e && (clearInterval(DRIVE11.fadeT), (DRIVE11.fadeT = null)),
        null != DRIVE11.volBefore &&
          (e || Math.abs(ENG.vol - DRIVE11.capAt) < 0.02) &&
          ENG.vol < DRIVE11.volBefore &&
          ENG.setVol(DRIVE11.volBefore),
        (DRIVE11.volBefore = null),
        "car disconnected" === t &&
          prefs.drivePauseOnExit &&
          !audio.paused &&
          Date.now() - (DRIVE11.onAt || 0) > 6e4 &&
          (audio.pause(), toast("Paused — your car disconnected", 2600)));
    }
}
function capVolume11(e) {
  const t = Math.max(0.2, Math.min(1, (+prefs.driveMaxVol || 85) / 100));
  ENG.vol > t && (e && (DRIVE11.volBefore = ENG.vol), ENG.setVol(t), (DRIVE11.capAt = ENG.vol));
}
setInterval(() => {
  if (!hasNative || window.DESKTOP || !Native.carMode) return;
  let e = !1;
  try {
    e = !!Native.carMode();
  } catch (e) {}
  e !== DRIVE11.auto &&
    ((DRIVE11.auto = e),
    prefs.driveAuto && setDriving11(e || DRIVE11.manual, e ? "car connected" : "car disconnected"));
}, 4e3);
const _setVol11 = ENG.setVol;
((ENG.setVol = (e) => (
  DRIVE11.fadeT && (clearInterval(DRIVE11.fadeT), (DRIVE11.fadeT = null)),
  DRIVE11.on && (e = Math.min(e, Math.max(0.2, Math.min(1, (+prefs.driveMaxVol || 85) / 100)))),
  _setVol11(e)
)),
  audio.addEventListener("pause", () => {
    DRIVE11.pausedAt = Date.now();
  }),
  audio.addEventListener("play", () => {
    if (!DRIVE11.on || !prefs.driveFadeIn || DRIVE11.fadeT) return;
    if (DRIVE11.faded && Date.now() - (DRIVE11.pausedAt || 0) < 6e4) return;
    DRIVE11.faded = !0;
    const e = ENG.vol;
    if (e <= 0.05) return;
    let t = 0;
    (_setVol11(0.15 * e),
      (DRIVE11.fadeT = setInterval(() => {
        (t++,
          _setVol11(e * Math.min(1, 0.15 + (0.85 * t) / 15)),
          t >= 15 && (clearInterval(DRIVE11.fadeT), (DRIVE11.fadeT = null)));
      }, 200)));
  }),
  document.addEventListener(
    "focusin",
    (e) => {
      if (!DRIVE11.on || !prefs.driveNoTyping) return;
      const t = e.target;
      t &&
        /^(INPUT|TEXTAREA)$/.test(t.tagName) &&
        !t.closest("#drive11,#v-settings,#dlg") &&
        (t.blur(),
        toast("While driving, use voice — tap the mic, or say “Hey Google, play … on Tunebox”", 3200));
    },
    !0,
  ));
const _showVideo11 = "function" == typeof showVideo ? showVideo : null;
function showDriveScreen11() {
  ($("#drive11") ||
    (document.body.insertAdjacentHTML(
      "beforeend",
      `<div id="drive11"><div class="d11bg"></div><div class="d11top"><span class="d11k">Driving mode</span><button class="d11pass" data-d11="pass">I'm a passenger</button></div>\n    <div class="d11art"></div><div class="d11t"></div><div class="d11a"></div>\n    <div class="d11row"><button class="d11b" data-d11="prev" aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg></button><button class="d11b d11pp" data-d11="toggle" aria-label="Play or pause"></button><button class="d11b" data-d11="next" aria-label="Next"><svg viewBox="0 0 24 24"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg></button></div>\n    <div class="d11row d11row2"><button class="d11b d11s" data-d11="dislike" aria-label="Not for me"><svg viewBox="0 0 24 24"><path d="${THUMBDOWN10}"/></svg></button><button class="d11b d11s d11mic" data-d11="voice" aria-label="Voice search"><svg viewBox="0 0 24 24"><path d="M12 14a3 3 0 003-3V5a3 3 0 00-6 0v6a3 3 0 003 3zm5.3-3a5.3 5.3 0 01-10.6 0H5a7 7 0 006 6.92V21h2v-3.08A7 7 0 0019 11h-1.7z"/></svg></button><button class="d11b d11s d11like" data-d11="like" aria-label="Like"></button></div>\n    <p class="d11hint">Say “Hey Google, play … on Tunebox”</p></div>`,
    ),
    $("#drive11").addEventListener("click", (e) => {
      const t = e.target.closest("[data-d11]");
      if (!t) return;
      const i = t.dataset.d11;
      (haptic10("force"),
        "prev" === i && prev(),
        "next" === i && next(!1),
        "toggle" === i && toggle(),
        "dislike" === i && dislike10(),
        "like" === i && P.cur && !P.cur.live && toggleLike(P.cur.id),
        "voice" === i && voice11(),
        "pass" === i &&
          ((DRIVE11.passenger = Date.now() + 36e5),
          hideDriveScreen11(),
          toast("OK — the full app is back for the next hour. Please only use it as a passenger.", 3500)),
        setTimeout(renderDrive11, 120));
    })),
    renderDrive11());
}
function hideDriveScreen11() {
  const e = $("#drive11");
  e && e.remove();
}
function renderDrive11() {
  const e = $("#drive11");
  if (!e) return;
  const t = P.cur,
    i = !(!t || t.live || !liked.has(t.id));
  ((e.querySelector(".d11art").innerHTML = t ? artHTML(t) : ""),
    (e.querySelector(".d11bg").style.backgroundImage =
      t && /^https?:/.test(t.thumb || "") ? `url("${t.thumb.replace(/"/g, "")}")` : ""),
    (e.querySelector(".d11t").textContent = t
      ? "function" != typeof ctitle5 || t.live || t.scanner
        ? t.title || ""
        : ctitle5(t.title, t.artist) || t.title || ""
      : "Nothing playing"),
    (e.querySelector(".d11a").textContent = t
      ? t.live
        ? "Live radio"
        : t.artist || ""
      : "Say “Hey Google, play … on Tunebox”"),
    (e.querySelector(".d11pp").innerHTML = audio.paused ? ICON.play || "▶" : ICON.pause || "⏸"),
    (e.querySelector(".d11like").innerHTML = likeIcon10(i)),
    e.querySelector(".d11like").classList.toggle("on", i));
}
(_showVideo11 &&
  (showVideo = function (e) {
    if (!DRIVE11.on || !prefs.driveNoVideo || !1 === e) return _showVideo11.apply(this, arguments);
    toast("Video is off while driving");
  }),
  ["play", "pause", "loadedmetadata"].forEach((e) =>
    audio.addEventListener(e, () => setTimeout(renderDrive11, 50)),
  ));
const _onPlayerUI11 = onPlayerUI;
async function voice11() {
  if (!hasNative || !Native.listen) return void toast("Voice search isn't available here");
  Native.listen("en-US", "What do you want to hear?");
  const e = await pollResult("voice", 6e4);
  "!unavailable" !== e
    ? e && (toast("🎙 “" + e + "”", 2e3), window.mediaCmd("search:" + e))
    : toast("Voice input isn't available on this phone");
}
onPlayerUI = function () {
  const e = _onPlayerUI11.apply(this, arguments);
  return (renderDrive11(), e);
};
const _CATS11 = CATS,
  _ITEMS11 = ITEMS;
((ICO.car =
  "M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"),
  (CATS = function () {
    const e = _CATS11(),
      t = e.findIndex((e) => "gest" === e.id);
    return (
      window.DESKTOP ||
        e.splice(t < 0 ? e.length : t, 0, {
          id: "car",
          name: "Android Auto & driving",
          sum: () =>
            (DRIVE11.on ? "Driving now" : "Not driving") + " · volume cap " + prefs.driveMaxVol + "%",
        }),
      e
    );
  }),
  (ITEMS = function () {
    const e = _ITEMS11();
    return (
      window.DESKTOP ||
        [
          { sec: "Driving safety" },
          {
            id: "driveNow",
            type: "button",
            get title() {
              return DRIVE11.on ? "Driving mode is on" : "Driving mode";
            },
            desc: () =>
              DRIVE11.auto
                ? "Your car is connected"
                : "Turns on by itself with Android Auto — or switch it on here",
            get btn() {
              return DRIVE11.on ? "Turn off" : "Turn on";
            },
            run: () => {
              ((DRIVE11.manual = !DRIVE11.on),
                (DRIVE11.passenger = 0),
                setDriving11(DRIVE11.manual || DRIVE11.auto, "by hand"));
            },
          },
          {
            id: "driveAuto",
            type: "toggle",
            title: "Turn on automatically in the car",
            desc: "When Android Auto connects or the phone goes into car mode",
          },
          {
            id: "driveScreen",
            type: "toggle",
            title: "Big-button driving screen",
            desc: "Play, skip, like and voice search with large targets on the phone",
          },
          {
            id: "driveMaxVol",
            type: "slider",
            title: "Volume limit while driving",
            desc: "Protects your hearing and keeps you aware of the road",
            min: 40,
            max: 100,
            step: 5,
            fmt: (e) => e + "%",
          },
          {
            id: "driveFadeIn",
            type: "toggle",
            title: "Gentle start",
            desc: "Music fades in instead of starting at full volume",
          },
          {
            id: "drivePauseOnExit",
            type: "toggle",
            title: "Pause when the car disconnects",
            desc: "So music doesn't suddenly play from your phone speaker",
          },
          { id: "driveNoVideo", type: "toggle", title: "No video while driving" },
          {
            id: "driveNoTyping",
            type: "toggle",
            title: "Voice instead of typing while driving",
            desc: "Search asks for voice instead of opening the keyboard",
          },
          {
            id: "driveClean",
            type: "toggle",
            title: "Skip explicit songs while driving",
            desc: "Good with kids in the car (songs YouTube Music marks explicit)",
            kw: "family clean",
          },
          { sec: "Android Auto" },
          {
            id: "autoArt",
            type: "toggle",
            title: "Cover art in the car",
            desc: "Saves small covers on this phone for the car screen",
          },
          {
            id: "autoMixes",
            type: "toggle",
            title: "Show “Your mixes”",
            desc: "On repeat, Most played, Forgotten favorites…",
          },
          {
            id: "autoRadio",
            type: "toggle",
            title: "Show your radio stations",
            desc: "Stations you favorited",
          },
          {
            id: "autoInfo",
            type: "custom",
            title: "Android Auto",
            html: () =>
              '<div class="fxinfo10"><b>Private by design</b><span>Only Android Auto, Google Assistant, your car\'s media system and the phone\'s own media controls can see your library or control Tunebox. Other apps on the phone get nothing.</span><b style="margin-top:10px">Installed outside the Play Store?</b><span>In Android Auto: Settings → tap “Version” 10 times → ⋮ → Developer settings → turn on “Unknown sources”.</span></div>',
          },
        ].forEach((t) => e.push(Object.assign({ cat: "car" }, t))),
      e
    );
  }));
