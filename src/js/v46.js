(null == prefs.myFilesAll && (prefs.myFilesAll = !0),
  null == prefs.skipShort46 && (prefs.skipShort46 = !0),
  null == prefs.skipVoice46 && (prefs.skipVoice46 = !0));
const MF46 = { ignore: new Set(load("mfIgnore46", [])), last: load("mfLast46", null), busy: !1 },
  VOICE46 =
    /(WhatsApp|Voice Notes|Voice Recorder|\/Recordings?\/|\/Record\/|\/Call\/|CallRecord|\/Sounds\/|Telegram Audio|\/Notifications?\/|\/Ringtones?\/|\/Alarms?\/|\/\.)/i,
  pid46 = (e) => {
    let t = 2166136261;
    for (let i = 0; i < e.length; i++) ((t ^= e.charCodeAt(i)), (t = Math.imul(t, 16777619) >>> 0));
    return t.toString(36);
  },
  tidy46 = (e) =>
    String(e || "")
      .replace(
        /\.(mp3|m4a|m4b|m4p|aac|adts|flac|ogg|oga|opus|spx|wav|wave|weba|webm|mka|aiff?|aifc|wma|alac|amr|awb|3ga|e?ac3|ec3|dts|mp[1-4a]|caf|ape|wv|tta|mpc|dsf|dff|midi?|kar|xmf|rmi|au|snd|ra|rm|voc|qcp|m4v|mov|mkv|avi|wmv|flv|3gpp?|3g2|m?ts|m2ts|mpe?g|mpe|vob|og[vm]|divx|xvid|asf|f4v|rmvb|dv)$/i,
        "",
      )
      .replace(/_/g, " ")
      .trim();
async function scanFiles46(e) {
  if (!hasNative || MF46.busy) return null;
  MF46.busy = !0;
  try {
    if (!window.DESKTOP && !Native.audioPerm()) {
      if (!e) return null;
      Native.requestAudioPerm();
      for (let e = 0; e < 150 && !Native.audioPerm(); e++) await sleep(200);
      if (!Native.audioPerm())
        return (toast("Tunebox needs permission to see the music on your phone"), null);
    }
    let t = [];
    try {
      t = JSON.parse(Native.queryAudio() || "[]");
    } catch (e) {
      t = [];
    }
    const i = new Set(),
      s = new Map(library.filter((e) => e.file).map((e) => [e.file, e]));
    let a = 0,
      o = 0;
    for (const e of t) {
      const t = e.path || e._data;
      if (!t) continue;
      if ((i.add(t), s.has(t) || MF46.ignore.has(t))) continue;
      if (/\/(Android\/data|\.tunebox-data|\.tts|\.backgrounds|\.thumbnails)\//.test(t)) continue;
      if ("function" == typeof hiddenDir54 && hiddenDir54(t)) {
        o++;
        continue;
      }
      const n = Math.round((+e.duration || 0) / 1e3);
      if (prefs.skipShort46 && n > 0 && n < 30) {
        o++;
        continue;
      }
      if (prefs.skipVoice46 && VOICE46.test(t)) {
        o++;
        continue;
      }
      if ("function" == typeof skipFile57 && skipFile57(e, t)) {
        o++;
        continue;
      }
      const l = tidy46(t.split(/[\\/]/).pop()),
        r = {
          id: null == e.id || window.DESKTOP ? "local_p" + pid46(t) : "local_ms" + e.id,
          title: tidy46(e.title) || l,
          artist: e.artist && "<unknown>" !== e.artist ? e.artist : "",
          album: e.album && !/^(Music|Download|Downloads|0)$/i.test(e.album) ? e.album : "",
          file: t,
          size: +e.size || 0,
          thumb: "",
          source: "local",
          external: !0,
          auto46: !0,
          added: Date.now(),
          plays: 0,
          durSec: n,
        };
      if (!r.artist) {
        const e = l.match(/^(.+?) - (.+)$/);
        e && ((r.artist = e[1].trim()), r.title === l && (r.title = e[2].trim()));
      }
      ("v" === e.kind && ((r.video57 = !0), +e.w && ((r.vw57 = +e.w), (r.vh57 = +e.h || 0))),
        r.artist || (r.artist = "Local file"),
        inLib(r.id) || (library.push(r), s.set(t, r), a++));
    }
    let n = 0;
    if (t.length) {
      const e = [];
      for (const t of library) !t.auto46 || i.has(t.file) || fileExists(t.file) ? e.push(t) : n++;
      if (n) {
        const t = new Set(library.filter((t) => !e.includes(t)).map((e) => e.id));
        ((library.length = 0),
          e.forEach((e) => library.push(e)),
          playlists.forEach((e) => (e.ids = e.ids.filter((e) => !t.has(e)))),
          savePl());
      }
    }
    if (a || n) {
      saveLib();
      try {
        renderLibrary();
      } catch (e) {}
    }
    ((MF46.last = {
      at: Date.now(),
      found: t.length,
      added: a,
      gone: n,
      skipped: o,
      total: library.filter((e) => e.auto46).length,
    }),
      save("mfLast46", MF46.last),
      log("my files scan: " + t.length + " audio files · +" + a + " · -" + n + " · skipped " + o));
    try {
      "undefined" != typeof phoneMusic &&
        (a || n) &&
        ((phoneMusic = null), "undefined" != typeof libMode && "folders" === libMode && renderFolders(!1));
    } catch (e) {}
    return MF46.last;
  } finally {
    MF46.busy = !1;
  }
}
window.scanFiles46 = scanFiles46;
const autoScan46 = () => {
  prefs.myFilesAll && scanFiles46(!1);
};
function dropScanned46() {
  const e = new Set(library.filter((e) => e.auto46).map((e) => e.id));
  if (!e.size) return 0;
  for (let t = library.length - 1; t >= 0; t--) e.has(library[t].id) && library.splice(t, 1);
  (playlists.forEach((t) => (t.ids = t.ids.filter((t) => !e.has(t)))), saveLib(), savePl());
  try {
    renderLibrary();
  } catch (e) {}
  return e.size;
}
(setTimeout(autoScan46, 4e3),
  setInterval(autoScan46, 144e5),
  document.addEventListener("visibilitychange", () => {
    !document.hidden && MF46.last && Date.now() - MF46.last.at > 18e5 && autoScan46();
  }));
const _deleteSong46 = deleteSong;
deleteSong = function (e) {
  const t = inLib(e);
  return (
    t && t.external && t.file && (MF46.ignore.add(t.file), save("mfIgnore46", [...MF46.ignore])),
    _deleteSong46.apply(this, arguments)
  );
};
const ago46 = (e) => {
    const t = Math.round((Date.now() - e) / 6e4);
    return t < 1
      ? "just now"
      : t < 60
        ? t + " min ago"
        : t < 1440
          ? Math.round(t / 60) + " h ago"
          : new Date(e).toLocaleDateString();
  },
  _ITEMS46 = ITEMS;
ITEMS = function () {
  const e = _ITEMS46(),
    t = window.DESKTOP ? "your Music and Downloads folders" : "this phone";
  return (
    e.push(
      {
        cat: "lib",
        id: "scan46",
        type: "button",
        title: "Scan for audio files",
        btn: "Scan",
        desc: () => {
          const e = MF46.last;
          return (
            "Finds the music on " +
            t +
            " and adds it to My files" +
            (e ? " · " + e.total + " found · " + ago46(e.at) : "")
          );
        },
        run: async () => {
          toast("Scanning…");
          const e = await scanFiles46(!0);
          e &&
            toast(
              e.added
                ? "Added " +
                    e.added +
                    " song" +
                    (1 === e.added ? "" : "s") +
                    " to My files" +
                    (e.gone ? " · removed " + e.gone + " deleted" : "")
                : "My files is up to date · " + e.total + " songs from " + t,
            );
          try {
            renderSettings();
          } catch (e) {}
        },
        kw: "scan audio files music local device phone folder my files import mp3",
      },
      {
        cat: "lib",
        id: "myFilesAll",
        type: "toggle",
        title: "Music on " + t + " in My files",
        desc: "Shows every song on " + t + " in My files and keeps it up to date · files stay where they are",
        apply: () => {
          if (prefs.myFilesAll) scanFiles46(!0);
          else {
            const e = dropScanned46();
            toast(
              "Removed " +
                e +
                " songs from My files · the files are still on " +
                (window.DESKTOP ? "your PC" : "your phone"),
            );
          }
        },
        kw: "local files phone music include",
      },
      {
        cat: "lib",
        id: "skipShort46",
        type: "toggle",
        title: "Skip short clips",
        desc: "Leaves out audio under 30 seconds",
        apply: () => {
          prefs.skipShort46 || scanFiles46(!1);
        },
        kw: "short clips scan",
      },
      {
        cat: "lib",
        id: "skipVoice46",
        type: "toggle",
        title: "Skip voice notes & recordings",
        desc: "Leaves out WhatsApp voice notes, call and voice recordings",
        apply: () => {
          prefs.skipVoice46 || scanFiles46(!1);
        },
        kw: "voice notes recordings whatsapp scan",
      },
    ),
    e
  );
};
