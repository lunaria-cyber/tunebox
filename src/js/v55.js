const _mediaCmd55 = window.mediaCmd;
window.mediaCmd = (t) => {
  if (((t = String(t || "")), P.cur && P.cur.scanner && SC.sys)) {
    if ("prev" === t) return void replay47();
    if ("like" === t) {
      const t = toggle47("prio", SC.sys.short, P.cur.tg47);
      toast(t ? "★ Priority channel" : "Not a priority channel", 1500);
      try {
        (scanUI47(), renderLog47());
      } catch (t) {}
      return void setTimeout(pushMedia, 50);
    }
    if ("dislike" === t)
      return (toggle47("mute", SC.sys.short, P.cur.tg47), toast("Muted this channel", 1500), void next(!1));
  }
  if (!/^media:scan:[A-Za-z0-9_-]{1,40}$/.test(t)) return _mediaCmd55 ? _mediaCmd55(t) : void 0;
  scanFromCar55(t.slice(11));
};
const _pushMedia55 = pushMedia;
((pushMedia = function () {
  const t = _pushMedia55.apply(this, arguments);
  try {
    hasNative &&
      Native.mediaLike &&
      P.cur &&
      P.cur.scanner &&
      SC.sys &&
      Native.mediaLike(isPrio47(SC.sys.short, P.cur.tg47));
  } catch (t) {}
  return t;
}),
  (window.pushMedia = pushMedia));
const SREC55 = { list: load("scanRecent55", []) };
function noteSystem55(t) {
  if (t && t.short) {
    ((SREC55.list = [
      { short: t.short, name: t.name || t.short, city: t.city || "", state: t.state || "", at: Date.now() },
    ]
      .concat(SREC55.list.filter((e) => e.short !== t.short))
      .slice(0, 12)),
      save("scanRecent55", SREC55.list));
    try {
      autoWrite8();
    } catch (t) {}
  }
}
const _scanStart55 = scanStart;
((scanStart = async function () {
  return (noteSystem55(SC.sys), _scanStart55.apply(this, arguments));
}),
  (window.scanStart = scanStart));
const _autoTree55 = autoTree8;
async function scanFromCar55(t) {
  try {
    let e = (("undefined" != typeof omhzSystems && omhzSystems) || []).find((e) => e.short === t);
    if (!e) {
      try {
        await getSystems();
      } catch (t) {}
      e = (omhzSystems || []).find((e) => e.short === t) ||
        SREC55.list.find((e) => e.short === t) || { short: t, name: t };
    }
    (SC.on && SC.sys && SC.sys.short !== t && scanStop(!0),
      (SC.sys = e),
      (SC.cat = "all"),
      (P.closed = !1),
      (SC.tgs = await withTimeout(getTalkgroups(t), 12e3, "talkgroups").catch(() => ({}))),
      await scanStart());
  } catch (t) {
    (log("car scanner", t.message), toast("Couldn't start the scanner"));
  }
}
((autoTree8 = function () {
  const t = _autoTree55.apply(this, arguments),
    e = SREC55.list.slice();
  return (
    (scanWatch || []).forEach((t) => {
      e.some((e) => e.short === t.sys) ||
        e.push({ short: t.sys, name: t.sysName || t.sys, city: "", state: "" });
    }),
    e.length &&
      (t.root.push({ id: "scan", title: "Scanner", browsable: !0 }),
      (t.scan = e
        .slice(0, 15)
        .map((t) => ({
          id: "scan:" + t.short,
          title: "📡 " + t.name,
          sub: [t.city, t.state].filter(Boolean).join(", ") || "Police, fire & EMS",
        })))),
    t
  );
}),
  (window.autoTree8 = autoTree8),
  (window.scanFromCar55 = scanFromCar55));
const SCN55 = load("scanNames55", {});
function applyNames55(t, e) {
  for (const o of Object.keys(e || {})) {
    const s = e[o],
      n = SCN55[t + ":" + o];
    (null == s.orig55 && (s.orig55 = s.alpha || ""), (s.alpha = n || s.orig55));
  }
  return e;
}
const _getTalkgroups55 = getTalkgroups;
async function renameChannel55(t) {
  const e = SC.sys;
  if (!e) return;
  const o = (SC.tgs || {})[t] || {},
    s = SCN55[e.short + ":" + t] || "",
    n = await dialog(
      "RENAME CHANNEL",
      [{ label: o.orig55 || o.alpha || "Talkgroup " + t, value: s }],
      "Save",
      "Leave empty to use the original name" + (o.orig55 ? " (" + o.orig55 + ")" : "") + ".",
    );
  if (!n) return;
  const a = String(n[0] || "")
    .trim()
    .slice(0, 40);
  (a ? (SCN55[e.short + ":" + t] = a) : delete SCN55[e.short + ":" + t],
    save("scanNames55", SCN55),
    applyNames55(e.short, SC.tgs),
    P.queue.forEach((o) => {
      if (o.scanner && o.tg47 === +t) {
        const s = CAT[tgCat(SC.tgs[t] || {})] || CAT.other;
        o.title = (isPrio47(e.short, +t) ? "★ " : "") + s.icon + " " + (SC.tgs[t].alpha || "Talkgroup " + t);
      }
    }));
  try {
    (renderLog47(), renderFeed(), scanUI47(), pushMedia());
  } catch (t) {}
  toast(a ? "Renamed to “" + a + "”" : "Back to the original name", 1800);
}
((getTalkgroups = async function (t) {
  return applyNames55(t, await _getTalkgroups55.apply(this, arguments));
}),
  (window.getTalkgroups = getTalkgroups),
  (window.renameChannel55 = renameChannel55));
const _logHTML55 = logHTML47;
((logHTML47 = function () {
  return _logHTML55
    .apply(this, arguments)
    .replace(
      /<button class="ib tgb47" data-tgm47="(\d+)" aria-label="Mute">/g,
      (t, e) => `<button class="ib tgb47" data-tgr55="${e}" aria-label="Rename channel">✎</button>` + t,
    );
}),
  $("#pageBody").addEventListener(
    "click",
    (t) => {
      const e = t.target.closest("[data-tgr55]");
      e && (t.stopPropagation(), renameChannel55(+e.dataset.tgr55));
    },
    !0,
  ),
  document.addEventListener("click", (t) => {
    t.target.closest("#lcdCh47") && P.cur && P.cur.scanner && renameChannel55(P.cur.tg47);
  }));
const SG55 = load("songGain55", {});
function setSongGain55(t, e, o) {
  const s = t.altOf || t.id;
  if (
    ((e = Math.max(0.4, Math.min(2, e))),
    Math.abs(e - 1) < 0.04 ? delete SG55[s] : (SG55[s] = +e.toFixed(3)),
    save("songGain55", SG55),
    P.cur && (P.cur.altOf || P.cur.id) === s)
  )
    try {
      ENG.renorm(P.cur);
    } catch (t) {}
  o ||
    toast(
      Math.abs(e - 1) < 0.04
        ? "Normal volume for this song"
        : "This song now plays " + (e > 1 ? "+" : "") + (20 * Math.log10(e)).toFixed(1) + " dB",
      1800,
    );
}
function volSheet55(t) {
  const e = songGain53(t),
    o = 20 * Math.log10(e);
  openSheet(
    `<div class="h"><div class="meta"><div class="t">Volume for this song</div><div class="s">${esc(t.title)} · ${Math.abs(o) < 0.2 ? "normal" : (o > 0 ? "+" : "") + o.toFixed(1) + " dB"} · remembered every time it plays</div></div></div>\n    <div class="row2 vol55"><button class="btn ghost" data-o="q">− Quieter</button><button class="btn ghost" data-o="n">Normal</button><button class="btn ghost" data-o="l">+ Louder</button></div>`,
    (e) => {
      const o = Math.pow(10, 0.1);
      return (
        "q" === e && setSongGain55(t, songGain53(t) / o),
        "l" === e && setSongGain55(t, songGain53(t) * o),
        "n" === e && setSongGain55(t, 1),
        setTimeout(() => volSheet55(t), 30),
        !0
      );
    },
  );
}
((window.songGain53 = (t) => {
  const e = SG55[t && (t.altOf || t.id)];
  return e ? Math.max(0.4, Math.min(2, +e)) : 1;
}),
  (window.setSongGain55 = setSongGain55),
  (window.volSheet55 = volSheet55));
const _songSheet55 = songSheet;
((songSheet = function (t) {
  const e = _songSheet55.apply(this, arguments),
    o = (t && t.id && trackById(t.id)) || t;
  if (o && !o.live && !o.scanner && !$('#sheetBody [data-o="vol55"]')) {
    const t = [...$$("#sheetBody .opt")].pop(),
      e = songGain53(o),
      s = opt(
        "vol55",
        ICON.eq || ICON.speaker || ICON.play,
        "Volume for this song",
        Math.abs(e - 1) < 0.04
          ? "Make it quieter or louder — remembered"
          : (e > 1 ? "+" : "") + (20 * Math.log10(e)).toFixed(1) + " dB",
      );
    (t && t.insertAdjacentHTML("beforebegin", s), (VT55.t = o));
  }
  return e;
}),
  (window.songSheet = songSheet));
const VT55 = { t: null };
$("#sheet").addEventListener(
  "click",
  (t) => {
    t.target.closest('[data-o="vol55"]') &&
      (t.stopPropagation(), VT55.t && setTimeout(() => volSheet55(VT55.t), 10));
  },
  !0,
);
const VL55 = { songId: null, startVol: null, changedTo: null, prevSong: null };
window.addEventListener("uservol55", (t) => {
  const e = +t.detail;
  if (!P.cur || P.cur.live || P.cur.scanner) return;
  const o = P.cur.altOf || P.cur.id;
  if (
    VL55.prevSong &&
    Date.now() - VL55.prevSong.at < 3e4 &&
    VL55.prevSong.changedTo &&
    Math.abs(e - VL55.prevSong.startVol) < 0.06
  ) {
    const t = VL55.prevSong.changedTo / VL55.prevSong.startVol;
    if (t > 0 && Math.abs(t - 1) > 0.12) {
      const e = SG55[VL55.prevSong.id] || 1;
      (setSongGain55({ id: VL55.prevSong.id }, Math.sqrt(e * e * t), !0),
        log("learned volume for", VL55.prevSong.id, t.toFixed(2)));
    }
    return void (VL55.prevSong = null);
  }
  VL55.songId === o && null != VL55.startVol && (VL55.changedTo = e);
});
const _loadCur55 = loadCur;
((loadCur = async function () {
  VL55.songId &&
    null != VL55.changedTo &&
    (VL55.prevSong = { id: VL55.songId, startVol: VL55.startVol, changedTo: VL55.changedTo, at: Date.now() });
  const t = await _loadCur55.apply(this, arguments);
  return (
    (VL55.songId = P.cur ? P.cur.altOf || P.cur.id : null),
    (VL55.startVol = ENG.vol),
    (VL55.changedTo = null),
    xfFor55(),
    t
  );
}),
  (window.loadCur = loadCur),
  null == prefs.xfAuto55 && (prefs.xfAuto55 = !0),
  null == prefs.xfBase55 && (prefs.xfBase55 = +prefs.crossfade || 0));
const CALM55 =
    /\b(lo-?fi|chill|ambient|sleep|piano|acoustic|calm|relax|meditation|study|ballad|unplugged|lullaby|jazz|classical|bossa|soft)\b/i,
  HYPE55 =
    /\b(rap|trap|drill|phonk|hardstyle|dubstep|drum ?(&|and|n) ?bass|dnb|techno|edm|hype|workout|gym|metal|punk|club|rave|bass ?boost(ed)?|remix)\b/i;
function energy55(t) {
  if (!t) return null;
  const e = "undefined" != typeof moods && moods[t.altOf || t.id];
  if (e && e.e >= 0) return { e: e.e, bpm: e.bpm || 0 };
  const o = [t.title, t.artist, t.album, t.genre].filter(Boolean).join(" ");
  return CALM55.test(o) ? { e: 0.25, bpm: 0 } : HYPE55.test(o) ? { e: 0.8, bpm: 0 } : null;
}
function xfLen55(t, e, o) {
  if (!(o > 0 && t && e)) return o;
  if ([t, e].some((t) => t.live || t.scanner || t.episode || t.podcast || (t.direct && t.station))) return 0;
  if (t.album && e.album && t.album === e.album && !/single|greatest|best of|hits/i.test(t.album)) return 0;
  const s = energy55(t),
    n = energy55(e);
  if (!s && !n) return o;
  const a = [s, n].filter(Boolean),
    r = a.reduce((t, e) => t + e.e, 0) / a.length,
    i = a.some((t) => t.bpm >= 128);
  return r < 0.38 ? Math.min(12, Math.round(1.6 * o)) : r > 0.68 || i ? Math.max(2, Math.round(0.5 * o)) : o;
}
function xfFor55() {
  if (!prefs.xfAuto55) return;
  const t = +prefs.xfBase55 || 0,
    e = xfLen55(P.cur, P.queue[P.idx + 1], t);
  +prefs.crossfade !== e && (prefs.crossfade = e);
}
((window.xfLen55 = xfLen55),
  (window.xfFor55 = xfFor55),
  document.addEventListener(
    "input",
    (t) => {
      "xfR" === t.target.id && ((prefs.xfBase55 = +t.target.value), savePrefs());
    },
    !0,
  ),
  setInterval(() => {
    prefs.xfAuto55 && P.cur && !audio.paused && xfFor55();
  }, 5e3));
const _ITEMS55 = ITEMS;
ITEMS = function () {
  const t = _ITEMS55();
  return (
    t.push(
      {
        cat: "audio",
        id: "xfAuto55",
        type: "toggle",
        title: "Automatic crossfade",
        desc: () =>
          "Longer for calm songs, shorter for energetic ones, none inside albums or for podcasts · your crossfade (" +
          (+prefs.xfBase55 || 0) +
          " s) is the normal length",
        apply: () => {
          prefs.xfAuto55 ? xfFor55() : ((prefs.crossfade = +prefs.xfBase55 || 0), savePrefs());
        },
        kw: "crossfade genre automatic transition blend",
      },
      {
        cat: "audio",
        id: "songGain55",
        type: "button",
        title: "Songs with their own volume",
        btn: "Reset",
        ghost: !0,
        desc: () => {
          const t = Object.keys(SG55).length;
          return t
            ? t +
                " song" +
                (1 === t ? "" : "s") +
                " play a little louder or quieter · set it from any song's menu"
            : "None yet · song menu → Volume for this song";
        },
        run: () => {
          (Object.keys(SG55).forEach((t) => delete SG55[t]), save("songGain55", SG55));
          try {
            ENG.renorm(P.cur);
          } catch (t) {}
          toast("All songs back to normal volume");
        },
        kw: "per song volume louder quieter",
      },
    ),
    t
  );
};
