let phoneMusic = null,
  openFolder = null;
async function loadPhoneMusic(t) {
  if (!hasNative) return [];
  if (!Native.audioPerm()) {
    if (!t) return null;
    Native.requestAudioPerm();
    for (let t = 0; t < 150 && !Native.audioPerm(); t++) await sleep(200);
    if (!Native.audioPerm()) return null;
  }
  let e = [];
  try {
    e = JSON.parse(Native.queryAudio() || "[]");
  } catch (t) {}
  const s = !!prefs.myFilesAll,
    a = new Map(library.filter((t) => t.file).map((t) => [t.file, t])),
    o = s ? new Set() : new Set(library.map((t) => t.file));
  return (
    (phoneMusic = e
      .filter((t) => t.path && !o.has(t.path) && !/\/(\.sounds|Android\/data)\//.test(t.path))
      .map((t) =>
        a.has(t.path)
          ? Object.assign({}, a.get(t.path), {
              phone: !0,
              inLib5c: !0,
              msId: t.id,
              path: t.path,
              folder: t.path.slice(0, t.path.lastIndexOf("/")),
            })
          : {
              id: "ms:" + t.id,
              msId: t.id,
              phone: !0,
              file: t.path,
              title: t.title || t.path.split("/").pop(),
              artist: t.artist && "<unknown>" !== t.artist ? t.artist : "",
              album: t.album || "",
              durSec: Math.round((+t.duration || 0) / 1e3),
              size: +t.size || 0,
              path: t.path,
              folder: t.path.slice(0, t.path.lastIndexOf("/")),
              thumb: "",
            },
      )),
    phoneMusic
  );
}
async function renderFolders(t) {
  const e = $("#libFolders");
  if (hasNative) {
    if (!phoneMusic) {
      e.innerHTML = loadingHTML;
      const s = await loadPhoneMusic(t);
      if ((s && !phoneMusic && (phoneMusic = s), !s))
        return (
          (e.innerHTML =
            '<div class="empty"><div class="orb"></div><div class="big">Music on this phone</div>Play songs that are already on your phone, folder by folder — no copying needed.<br><br><button class="btn" id="fAllow">Allow access to music</button></div>'),
          void ($("#fAllow").onclick = () => renderFolders(!0))
        );
    }
    if (openFolder) {
      const t = phoneMusic.filter((t) => t.folder === openFolder);
      e.innerHTML = `<button class="back" data-fo="back">${ICON.back}Folders</button><div class="phead"><div class="ficon big">📁</div><div class="meta"><div class="t" style="font-family:var(--head);font-size:15px">${esc(openFolder.split("/").pop())}</div><div class="stat" style="margin:4px 0 10px">${t.length} SONGS · ${esc(openFolder.replace(/^\/storage\/emulated\/0/, "Phone"))}</div>\n      <div class="row2"><button class="btn small" data-fo="play">${ICON.play}Play</button><button class="btn small mag" data-fo="shuf">Shuffle</button>${t.every((t) => t.inLib5c) ? "" : '<button class="btn ghost small" data-fo="add">Add to library</button>'}</div></div></div>\n      <div class="list">${t.map((t, e) => `<div class="row ${e < 16 ? "anim" : ""}" style="--i:${Math.min(e, 15)}" data-id="${esc(t.id)}" data-ms="${esc(t.id)}">${artHTML(t)}<div class="meta"><div class="t">${esc(t.title)}</div><div class="s"><span class="eq"><i></i><i></i><i></i></span><span>${esc(t.artist || t.album || "")}${t.durSec ? " · " + fmt(t.durSec) : ""}</span></div></div><button class="ib" data-msq="${esc(t.id)}">${ICON.queue}</button></div>`).join("")}</div>`;
    } else {
      const t = {};
      phoneMusic.forEach((e) => (t[e.folder] = t[e.folder] || []).push(e));
      const s = Object.keys(t).sort((e, s) => t[s].length - t[e].length);
      e.innerHTML =
        `<div class="row2" style="margin-bottom:8px"><span class="stat">${phoneMusic.length} SONGS IN ${s.length} FOLDERS</span><button class="btn ghost small" style="margin-left:auto" data-fo="refresh">Rescan</button></div>` +
        (s.length
          ? `<div class="list">${s.map((e, s) => `<div class="row anim" style="--i:${Math.min(s, 15)}" data-folder="${esc(e)}"><div class="ficon">📁</div><div class="meta"><div class="t">${esc(e.split("/").pop() || "/")}</div><div class="s"><span>${t[e].length} songs · ${esc(e.replace(/^\/storage\/emulated\/0/, "Phone"))}</span></div></div></div>`).join("")}</div>`
          : '<div class="empty">No other music found on this phone.</div>');
    }
    markPlaying();
  } else e.innerHTML = '<div class="empty">Folders show music stored on your phone.</div>';
}
function addPhoneToLibrary(t) {
  let e = 0;
  for (const s of t)
    library.some((t) => t.file === s.path) ||
      (library.unshift({
        id: "local_ms" + s.msId,
        title: s.title,
        artist: s.artist || "Local file",
        album: s.album,
        file: s.path,
        size: s.size,
        thumb: "",
        source: "local",
        external: !0,
        added: Date.now(),
        plays: 0,
        durSec: s.durSec,
        duration: fmt(s.durSec),
      }),
      e++);
  (saveLib(),
    renderLibrary(),
    (phoneMusic = prefs.myFilesAll ? null : phoneMusic.filter((e) => !t.includes(e))),
    toast(e ? "Added " + e + " songs (files stay where they are)" : "Already in your library"),
    renderFolders());
}
const _deleteSong = deleteSong;
((deleteSong = function (t) {
  const e = inLib(t);
  return e && e.external
    ? (removeFromPlayer(t),
      (library = library.filter((e) => e.id !== t)),
      saveLib(),
      playlists.forEach((e) => (e.ids = e.ids.filter((e) => e !== t))),
      savePl(),
      renderLibrary(),
      (phoneMusic = null),
      void toast("Removed from Tunebox · the file is still on your phone"))
    : _deleteSong(t);
}),
  (() => {
    const t = $("#libSeg");
    (t
      .querySelector('[data-l="stats"]')
      .insertAdjacentHTML("beforebegin", '<button data-l="folders">Folders</button>'),
      $("#libStats").insertAdjacentHTML("beforebegin", '<div id="libFolders" style="display:none"></div>'));
    const place = () => {
        const e = t.querySelector("button.on"),
          s = t.querySelector(".pill");
        e &&
          s &&
          ((s.style.width = e.offsetWidth + "px"), (s.style.transform = `translateX(${e.offsetLeft - 3}px)`));
      },
      e = t.querySelector('[data-l="folders"]');
    (e.addEventListener("click", () => {
      (t.querySelectorAll("button").forEach((t) => t.classList.toggle("on", t === e)),
        place(),
        (libMode = "folders"),
        (openPl = null),
        ["#libSongs", "#libPlaylists", "#libStats"].forEach((t) => ($(t).style.display = "none")),
        ($("#libFolders").style.display = ""),
        renderFolders(!1));
    }),
      t.querySelectorAll("button:not([data-l=folders])").forEach((t) =>
        t.addEventListener("click", () => {
          $("#libFolders").style.display = "none";
        }),
      ),
      t.addEventListener(
        "click",
        (t) => {
          const s = t.target.closest("button");
          s && "folders" !== s.dataset.l && e.classList.remove("on");
        },
        !0,
      ),
      ($("#libFolders").onclick = (t) => {
        const e = t.target.closest("[data-fo]");
        if (e) {
          const t = e.dataset.fo,
            s = openFolder ? phoneMusic.filter((t) => t.folder === openFolder) : [];
          return (
            "back" === t && ((openFolder = null), renderFolders()),
            "refresh" === t && ((phoneMusic = null), renderFolders(!0)),
            "play" === t && playList(s, 0, "FOLDER · " + openFolder.split("/").pop().toUpperCase()),
            "shuf" === t &&
              ((prefs.shuffle = !0),
              savePrefs(),
              playList(
                s,
                Math.floor(Math.random() * s.length),
                "FOLDER · " + openFolder.split("/").pop().toUpperCase(),
              )),
            void ("add" === t && addPhoneToLibrary(s))
          );
        }
        const s = t.target.closest("[data-folder]");
        if (s)
          return ((openFolder = s.dataset.folder), renderFolders(), void ($("#v-library").scrollTop = 0));
        const a = t.target.closest("[data-msq]");
        if (a) {
          const t = phoneMusic.find((t) => t.id === a.dataset.msq);
          return void (t && addQueue(t));
        }
        const o = t.target.closest("[data-ms]");
        if (o) {
          const t = phoneMusic.filter((t) => t.folder === openFolder);
          playList(
            t,
            t.findIndex((t) => t.id === o.dataset.ms),
            "FOLDER · " + openFolder.split("/").pop().toUpperCase(),
          );
        }
      }));
  })());
const sel = new Set();
let selMode = !1;
function setSelMode(t) {
  ((selMode = t),
    sel.clear(),
    document.body.classList.toggle("selmode", t),
    ($("#selBtn").textContent = t ? "Done" : "Select"),
    updSelBar(),
    $$("#library .row.sel").forEach((t) => t.classList.remove("sel")));
}
function updSelBar() {
  let t = $("#selBar");
  (document.body.classList.toggle("selecting", !!selMode),
    selMode
      ? (t ||
          (document.body.insertAdjacentHTML(
            "beforeend",
            '<div id="selBar" class="hud"><span id="selN"></span><button data-sb="all">All</button><button data-sb="edit">Edit</button><button data-sb="cover">Covers</button><button data-sb="pl">Playlist</button><button data-sb="del" class="danger">Delete</button></div>',
          ),
          (t = $("#selBar")),
          (t.onclick = (t) => {
            const e = t.target.closest("[data-sb]");
            e && selAction(e.dataset.sb);
          })),
        t.classList.add("show"),
        ($("#selN").textContent = sel.size + " selected"))
      : t && t.classList.remove("show"));
}
async function selAction(t) {
  const e = [...sel].map(inLib).filter(Boolean);
  if ("all" === t)
    return (
      libView().forEach((t) => sel.add(t.id)),
      $$("#library .row[data-lib]").forEach((t) => t.classList.add("sel")),
      void updSelBar()
    );
  if (e.length) {
    if ("edit" === t) {
      const same = (t) => (e.every((s) => (s[t] || "") === (e[0][t] || "")) && e[0][t]) || "",
        t = await dialog(
          "EDIT " + e.length + " SONGS",
          [
            { label: "Artist (leave blank to keep)", value: same("artist") },
            { label: "Album (leave blank to keep)", value: same("album") },
          ],
          "Apply",
          "Only filled-in fields are changed.",
        );
      if (!t) return;
      if (
        (e.forEach((e) => {
          (t[0] && (e.artist = t[0]), t[1] && (e.album = t[1]));
        }),
        saveLib(),
        renderLibrary(),
        toast("Updated " + e.length + " songs"),
        prefs.tags)
      )
        for (const t of e)
          if (/\.m4a$/i.test(t.file))
            try {
              await tagMp4(t);
            } catch (t) {
              log("retag", t.message);
            }
    }
    if ("cover" === t) {
      toast("Looking up covers for " + e.length + " songs…");
      let t = 0;
      for (const s of e) ((await autoCover(s)) && t++, await sleep(250));
      (renderLibrary(), toast("Updated " + t + " covers"));
    }
    if ("pl" !== t) {
      if ("del" === t) {
        if (
          !(await dialog(
            "DELETE " + e.length + " SONGS",
            null,
            "Delete",
            "Remove these songs from this phone?",
          ))
        )
          return;
        e.forEach((t) => deleteSong(t.id));
      }
      setSelMode(!1);
    } else pickPlaylistMany(e.map((t) => t.id));
  } else toast("Select some songs first");
}
function pickPlaylistMany(t) {
  openSheet(
    `<div class="h"><div class="meta"><div class="t">Add ${t.length} songs to…</div></div></div>` +
      opt("new", ICON.add, "New playlist") +
      playlists.map((t) => opt(t.id, ICON.plist, t.name, t.ids.length + " tracks")).join(""),
    async (e) => {
      let s = playlists.find((t) => t.id === e);
      if ("new" === e) {
        const t = await dialog("NEW PLAYLIST", [{ label: "Playlist name" }], "Create");
        if (!t || !t[0]) return;
        s = newPlaylist(t[0]);
      }
      s &&
        (t.forEach((t) => {
          s.ids.includes(t) || s.ids.push(t);
        }),
        savePl(),
        toast("Added to " + s.name),
        setSelMode(!1));
    },
  );
}
async function coverCandidates(t) {
  const e = [],
    s = (ctitle5(t.title, t.artist) + " " + mArtist5(t.artist)).trim();
  try {
    (
      (
        await getJSON(
          "https://itunes.apple.com/search?media=music&entity=song&limit=6&term=" + encodeURIComponent(s),
        )
      ).results || []
    ).forEach(
      (s) =>
        s.artworkUrl100 &&
        e.push({
          url: s.artworkUrl100.replace(/\/\d+x\d+bb\./, "/600x600bb."),
          label: (s.collectionName || s.trackName || "") + " · Apple",
          score:
            (norm(s.trackName).includes(norm(ctitle5(t.title, t.artist)).split(" ")[0]) ? 2 : 0) +
            (norm(s.artistName).includes(norm(mArtist5(t.artist))) ? 2 : 0),
        }),
    );
  } catch (t) {
    log("itunes art", t.message);
  }
  try {
    ((await searchYT(s, "music")).items || [])
      .slice(0, 3)
      .forEach(
        (s) =>
          (s.art || s.thumb) &&
          e.push({
            url: s.art || s.thumb,
            label: (s.album || s.title) + " · YouTube Music",
            score: s.id === t.id ? 3 : 1,
          }),
      );
  } catch (t) {}
  /^[A-Za-z0-9_-]{11}$/.test(t.id) &&
    e.push({ url: "https://i.ytimg.com/vi/" + t.id + "/hqdefault.jpg", label: "Video thumbnail", score: 0 });
  const a = new Set();
  return e.filter((t) => !a.has(t.url) && a.add(t.url)).sort((t, e) => e.score - t.score);
}
async function setCover(t, e) {
  if (!hasNative) return !1;
  const s = musicDir + "/" + t.id + ".jpg",
    a = await http("GET", e, { "User-Agent": WEB_UA }, "", s, !1);
  if (!(a.status >= 200 && a.status < 300 && +a.body > 500)) return !1;
  if (((t.thumb = "file://" + s + "?v=" + Date.now()), saveLib(), prefs.tags && /\.m4a$/i.test(t.file)))
    try {
      await tagMp4(t);
    } catch (t) {}
  return (P.cur && P.cur.id === t.id && ((updatePlayerUI.key = ""), updatePlayerUI(), pushMedia()), !0);
}
async function autoCover(t) {
  const e = await coverCandidates(t);
  return ((e[0] && e[0].score >= 2) || !(!e[0] || t.thumb)) && setCover(t, e[0].url);
}
async function coverSheet(t) {
  openSheet(
    sheetHead(t) +
      `<div id="covGrid" class="covgrid">${loadingHTML.replace("padding-top:80px", "padding-top:20px")}</div>`,
    () => !0,
  );
  const e = await coverCandidates(t),
    s = $("#covGrid");
  s &&
    ((s.innerHTML = e.length
      ? e
          .map(
            (t, e) =>
              `<button class="cov" data-cov="${e}"><img src="${esc(t.url)}" loading="lazy" alt=""><small>${esc(t.label)}</small></button>`,
          )
          .join("")
      : '<p class="stat">No covers found.</p>'),
    (s.onclick = async (s) => {
      const a = s.target.closest("[data-cov]");
      if (!a) return;
      a.classList.add("busy");
      const o = await setCover(t, e[+a.dataset.cov].url);
      (closeSheet(), toast(o ? "Cover updated" : "Couldn't download that cover"), renderLibrary());
    }));
}
async function shareBackup() {
  const t =
    "function" == typeof backupData
      ? backupData()
      : {
          app: "tunebox",
          v: 5,
          at: new Date().toISOString(),
          library,
          playlists,
          liked: [...liked],
          prefs,
          stats: stats.S,
          keyId,
          lyrOffsets,
          pods,
          favStations,
          moods,
          alarm,
          scanWatch,
        };
  if (!hasNative) return;
  let e = Native.publicDir("Download");
  (e && (Native.storageOk() || Native.sdk() >= 30)) || (e = musicDir);
  const s = (e || musicDir) + "/Tunebox-backup-" + new Date().toISOString().slice(0, 10) + ".json";
  writeText(s, JSON.stringify(t))
    ? (Native.shareFile(s, "application/json", "Tunebox backup " + new Date().toLocaleDateString()),
      toast("Pick Google Drive, Dropbox, email… to store it in the cloud", 3500))
    : toast("Backup failed");
}
(() => {
  ($("#libCount").insertAdjacentHTML(
    "beforebegin",
    '<button class="btn ghost small" id="selBtn">Select</button>',
  ),
    ($("#selBtn").onclick = () => setSelMode(!selMode)),
    $("#library").addEventListener(
      "click",
      (t) => {
        if (!selMode) return;
        const e = t.target.closest("[data-lib]");
        if (!e) return;
        (t.stopImmediatePropagation(), t.preventDefault());
        const s = e.dataset.lib;
        (sel.has(s) ? sel.delete(s) : sel.add(s), e.classList.toggle("sel", sel.has(s)), updSelBar());
      },
      !0,
    ));
  let t = null;
  ($("#library").addEventListener(
    "touchstart",
    (e) => {
      const s = e.target.closest("[data-lib]");
      s &&
        !selMode &&
        (t = setTimeout(() => {
          (setSelMode(!0),
            sel.add(s.dataset.lib),
            s.classList.add("sel"),
            updSelBar(),
            navigator.vibrate && navigator.vibrate(18));
        }, 550));
    },
    { passive: !0 },
  ),
    ["touchend", "touchmove", "touchcancel"].forEach((e) =>
      $("#library").addEventListener(e, () => clearTimeout(t), { passive: !0 }),
    ));
  const e = renderLibrary;
  renderLibrary = function () {
    (e(),
      selMode &&
        $$("#library .row[data-lib]").forEach((t) => t.classList.toggle("sel", sel.has(t.dataset.lib))));
  };
})();
const _restore = restore;
restore = async function () {
  await _restore();
  const t = window.__lastRestore;
  t &&
    (t.pods && ((pods = t.pods), savePods()),
    t.moods && ((moods = t.moods), saveMoods()),
    t.scanWatch && ((scanWatch = t.scanWatch), save("scanWatch", scanWatch), alertLoop()),
    t.favStations &&
      (t.favStations.forEach((t) => {
        isFav(t.stationuuid) || favStations.push(t);
      }),
      save("favStations", favStations)),
    (window.__lastRestore = null));
};
const TOUR = [
  [
    "🎧",
    "Welcome to Tunebox",
    "Search any song and stream it, or save it to play offline. Paste YouTube or Spotify links in Import.",
  ],
  [
    "🧭",
    "Discover",
    "For You, charts, moods, new releases — plus live radio near you, a police & fire scanner, a map and podcasts.",
  ],
  [
    "📚",
    "Your library",
    "Songs, playlists, mood mixes and music already on your phone (Folders). Long-press a song to select several.",
  ],
  [
    "▶️",
    "The player",
    "Swipe the cover to skip, double-tap it to like, swipe down to close. Lyrics, video, EQ, karaoke and more live under More.",
  ],
  [
    "⏰",
    "Beyond music",
    "Wake up to music, fall asleep to rain, record live radio, share a card, or start a listening party with friends.",
  ],
];
function tour(t) {
  if (!t && prefs.toured) return;
  let e = 0;
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div id="tour"><div class="tcard hud"><div class="tico"></div><h2></h2><p></p><div class="tdots">${TOUR.map(() => "<i></i>").join("")}</div><div class="tbtns"><button class="btn ghost small" data-t="skip">Skip</button><button class="btn small" data-t="next">Next</button></div></div></div>`,
  );
  const s = $("#tour"),
    draw = () => {
      const [t, a, o] = TOUR[e];
      ((s.querySelector(".tico").textContent = t),
        (s.querySelector("h2").textContent = a),
        (s.querySelector("p").textContent = o),
        s.querySelectorAll(".tdots i").forEach((t, s) => t.classList.toggle("on", s === e)),
        (s.querySelector('[data-t="next"]').textContent = e === TOUR.length - 1 ? "Let's go" : "Next"));
      const i = s.querySelector(".tcard");
      (i.classList.remove("in"), i.offsetWidth, i.classList.add("in"));
    };
  s.onclick = (t) => {
    const a = t.target.closest("[data-t]");
    if (a) {
      if ("skip" === a.dataset.t || e === TOUR.length - 1)
        return (
          s.classList.add("out"),
          setTimeout(() => s.remove(), 350),
          (prefs.toured = !0),
          void savePrefs()
        );
      (e++, draw());
    }
  };
  let a = null;
  (s.addEventListener("touchstart", (t) => (a = t.touches[0].clientX), { passive: !0 }),
    s.addEventListener(
      "touchend",
      (t) => {
        if (null == a) return;
        const s = t.changedTouches[0].clientX - a;
        ((a = null), s < -60 && e < TOUR.length - 1 ? (e++, draw()) : s > 60 && e > 0 && (e--, draw()));
      },
      { passive: !0 },
    ),
    draw(),
    requestAnimationFrame(() => s.classList.add("show")));
}
(() => {
  let t = 0;
  $(".stage").addEventListener("click", (e) => {
    if (!prefs.dblLike || e.target.closest("#lyrPanel,#vidWrap")) return;
    const s = Date.now();
    if (s - t < 320) {
      if (((t = 0), !P.cur || P.cur.direct)) return;
      if (P.cur.live) {
        const t = P.cur.station || STN.get(P.cur.uuid);
        t && !isFav(t.stationuuid) && toggleFav(t);
      } else if (!liked.has(P.cur.id) && inLib(P.cur.id)) toggleLike(P.cur.id);
      else if (liked.has(P.cur.id)) return;
      const e = document.createElement("div");
      ((e.className = "burst"),
        (e.textContent = "♥"),
        $(".stage").appendChild(e),
        setTimeout(() => e.remove(), 900),
        navigator.vibrate && navigator.vibrate(12));
    } else t = s;
  });
  let e = 0,
    s = 0,
    a = 0;
  addEventListener("devicemotion", (t) => {
    if (!prefs.shake || !P.cur || document.hidden) return;
    const o = t.accelerationIncludingGravity || t.acceleration;
    if (!o) return;
    const i = Math.sqrt((o.x || 0) ** 2 + (o.y || 0) ** 2 + (o.z || 0) ** 2),
      l = Date.now();
    (i > 26 && (l - a > 900 && (s = 0), s++, (a = l)),
      s >= 3 &&
        l - e > 1500 &&
        ((e = l),
        (s = 0),
        next(!1),
        toast("⏭ Shake · skipped"),
        navigator.vibrate && navigator.vibrate([10, 40, 10])));
  });
})();
const _loadCur = loadCur;
loadCur = async function (t, e) {
  rec.id && P.queue[P.idx] !== rec.t && recStop();
  const s = await _loadCur(t, e);
  return (
    icyWatch(P.cur),
    ENG.karaoke && P.cur && (P.cur.live || P.cur.direct) && setKaraoke(!1),
    viz.on && viz.label(),
    partyHostPush(!0),
    s
  );
};
const _onPlayerUI = onPlayerUI;
function heardSheet() {
  openSheet(
    '<div class="h"><div class="meta"><div class="t">Heard on the radio</div><div class="s">Songs station metadata reported while you listened · tap to search</div></div></div>' +
      (heard.length
        ? heard
            .slice(0, 60)
            .map((t, e) =>
              opt(
                "h:" + e,
                ICON.search,
                t.title,
                t.station +
                  " · " +
                  new Date(t.at).toLocaleString([], {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  }),
              ),
            )
            .join("")
        : '<p class="stat" style="padding:14px">Nothing yet — many stations send the current song; it appears here as you listen.</p>'),
    (t) => {
      const e = heard[+t.slice(2)];
      e && (closeFull(), ($("#q").value = e.title), show("search"), doSearch(e.title));
    },
  );
}
((onPlayerUI = function (t) {
  (_onPlayerUI(t),
    t &&
      t.live &&
      t.np &&
      (($("#fullSub").innerHTML = `<span class="np">♪ ${esc(t.np)}</span>`),
      ($("#miniSub").textContent = "♪ " + t.np)),
    t && t.podcast && setStatus("🎙 " + (P.ctx || "PODCAST")));
}),
  ($("#moreBtn").onclick = () => {
    const t = P.cur;
    if (!t) return;
    const e = $("#sleepLbl").textContent,
      s = !t.live && !t.direct;
    openSheet(
      sheetHead(t) +
        `<div class="qgrid">\n      <button data-o="viz"><b>🌌</b>Visualizer</button>\n      <button data-o="kara" class="${ENG.karaoke ? "on" : ""}" ${s ? "" : "disabled"}><b>🎤</b>Karaoke</button>\n      <button data-o="share"><b>🖼</b>Share card</button>\n      <button data-o="party" class="${party.code ? "on" : ""}"><b>🎉</b>Party</button>\n      <button data-o="facts" ${s ? "" : "disabled"}><b>ⓘ</b>Song facts</button>\n      <button data-o="alarm" class="${alarm.on ? "on" : ""}"><b>⏰</b>Alarm</button>\n      <button data-o="noise"><b>🌧</b>Sleep sounds</button>\n      ${t.live ? `<button data-o="rec" class="${rec.id ? "on" : ""}"><b>⏺</b>${rec.id ? "Stop rec" : "Record"}</button>` : '<button data-o="car"><b>🚗</b>Car mode</button>'}\n    </div>` +
        opt(
          "speed",
          sub("clock"),
          "Speed & pitch",
          spdLabel() + (prefs.keepPitch ? "" : " · pitch shifted"),
        ) +
        opt("sleep", sub("clock"), "Sleep timer", "Sleep" === e ? "Off" : e) +
        (s && !t.podcast ? opt("radio", ICON.stream, "Start radio", "Endless mix like this song") : "") +
        (t.file || /^[A-Za-z0-9_-]{11}$/.test(t.id) ? opt("pl", ICON.plist, "Add to playlist") : "") +
        (t.file ? opt("cover", ICON.edit, "Change cover art", "Look up album artwork") : "") +
        (t.file || !s || t.podcast
          ? ""
          : opt("save", sub("dl"), "Download", "Keep it on this phone for offline play")) +
        (t.live && t.np
          ? opt("find", ICON.search, "Find “" + t.np.slice(0, 40) + "”", "Search for the song on air")
          : "") +
        (t.live ? opt("heard", ICON.queue, "Heard on the radio", heard.length + " songs") : "") +
        (s && !t.podcast ? opt("artist", ICON.search, "Go to artist") : "") +
        (t.direct && SC.on ? opt("stopscan", ICON.close, "Stop scanning") : "") +
        opt("song", ICON.more, t.live ? "Station options" : "Song options"),
      (e) => {
        ("viz" === e && viz.open(),
          "kara" === e && setKaraoke(!ENG.karaoke),
          "share" === e && shareCard(t),
          "party" === e && setTimeout(partySheet, 280),
          "facts" === e && setTimeout(() => songFacts(t), 280),
          "alarm" === e && setTimeout(alarmSheet, 280),
          "noise" === e && setTimeout(noiseSheet, 280),
          "rec" === e && (rec.id ? recStop() : recStart(t)),
          "speed" === e && setTimeout(speedSheet, 280),
          "sleep" === e && setTimeout(sleepSheet, 280),
          "radio" === e && startRadio(t),
          "pl" === e && setTimeout(() => pickPlaylist(t.id), 280),
          "cover" === e && setTimeout(() => coverSheet(t), 280),
          "save" === e && (enqueue(t, {}), toast("Downloading · " + t.title)),
          "find" === e && (closeFull(), ($("#q").value = t.np), show("search"), doSearch(t.np)),
          "heard" === e && setTimeout(heardSheet, 280),
          "artist" === e && goToArtist(t),
          "car" === e && car.show(!0),
          "stopscan" === e && scanStop(),
          "song" === e && setTimeout(() => $("#fullMore").click(), 280));
      },
    );
  }),
  $("#libPlaylists").addEventListener(
    "click",
    (t) => {
      const e = t.target.closest("[data-p5]");
      if (e) {
        if ((t.stopImmediatePropagation(), "share" === e.dataset.p5)) {
          const t = plById(openPl);
          t && exportPlaylist(t);
        }
        if ("moods" === e.dataset.p5) {
          (analyzeLibrary(!0), setTimeout(renderPlaylists, 300));
          const t = setInterval(() => {
            ("playlists" !== libMode || openPl || renderPlaylists(), moodJob.running || clearInterval(t));
          }, 3e3);
        }
      }
    },
    !0,
  ));
const _renderSettings = renderSettings;
function layoutMode() {
  const t = innerWidth >= 760,
    e = innerWidth > innerHeight && innerHeight < 560;
  (document.body.classList.toggle("wide", t),
    document.body.classList.toggle("land", e),
    document.body.classList.toggle("widefull", t && innerWidth > innerHeight));
}
((renderSettings = function () {
  (_renderSettings(),
    $("#setUi").insertAdjacentHTML(
      "beforeend",
      `\n    <div class="set"><div class="meta"><div class="t">Double-tap cover to like</div><div class="s">In the full player</div></div>${togHTML("dblLike", prefs.dblLike)}</div>\n    <div class="set"><div class="meta"><div class="t">Shake to skip</div><div class="s">Give your phone a quick shake to go to the next song</div></div>${togHTML("shake", prefs.shake)}</div>\n    <div class="set"><div class="meta"><div class="t">App tour</div><div class="s">See the quick introduction again</div></div><button class="btn ghost small" data-tool="tour">Show</button></div>`,
    ),
    $("#setAudio").insertAdjacentHTML(
      "beforeend",
      `\n    <div class="set"><div class="meta"><div class="t">Smart shuffle</div><div class="s">Spreads out artists and favors songs you love</div></div>${togHTML("smartShuffle", prefs.smartShuffle)}</div>\n    <div class="set"><div class="meta"><div class="t">Smart shuffle recommendations</div><div class="s">Slips in a new similar song every few tracks (streams, needs internet)</div></div>${togHTML("smartRecs", prefs.smartRecs)}</div>`,
    ),
    $("#setLv").insertAdjacentHTML(
      "beforeend",
      `\n    <div class="set"><div class="meta"><div class="t">Translate lyrics</div><div class="s">${prefs.trOn ? "On · " + esc((LANGS.find((t) => t[0] === prefs.trLang) || [0, prefs.trLang])[1]) : "Off"} · uses Google Translate</div></div><button class="btn ghost small" data-tool="tr">Language</button></div>`,
    ),
    $("#setTools").insertAdjacentHTML(
      "afterbegin",
      '\n    <div class="set"><div class="meta"><div class="t">Cloud backup</div><div class="s">Send a backup to Drive, Dropbox, email…</div></div><button class="btn small" data-tool="cloud">Share</button></div>',
    ),
    $("#setTools").insertAdjacentHTML(
      "beforeend",
      `\n    <div class="set"><div class="meta"><div class="t">Alarm clock</div><div class="s">${alarm.on && nextAlarmTime(alarm) ? "Next: " + new Date(nextAlarmTime(alarm)).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" }) : "Off"}</div></div><button class="btn ghost small" data-tool="alarm">Set</button></div>\n    <div class="set"><div class="meta"><div class="t">Mood analysis</div><div class="s">${library.filter((t) => moods[t.id]).length}/${library.length} songs analyzed</div></div><button class="btn ghost small" data-tool="moods">Analyze</button></div>\n    <div class="set"><div class="meta"><div class="t">Scanner alerts</div><div class="s">${scanWatch.length ? "Watching " + scanWatch.length + " channels" : "Open a scanner system → Call alerts"}</div></div>${scanWatch.length ? '<button class="btn ghost small" data-tool="clearAlerts">Clear</button>' : ""}</div>`,
    ));
  const t = [...$$("#setTools .set")].find((t) => /Home-screen widget/.test(t.textContent));
  t &&
    (t.querySelector(".s").textContent =
      "Two sizes: compact 4×1 and large 4×2 with album art — long-press your home screen → Widgets → Tunebox");
}),
  $("#v-settings").addEventListener("click", (t) => {
    const e = t.target.closest("[data-tool]");
    if (!e) return;
    const s = e.dataset.tool;
    ("tour" === s && tour(!0),
      "tr" === s && trSheet(),
      "cloud" === s && shareBackup(),
      "alarm" === s && alarmSheet(),
      "moods" === s && analyzeLibrary(!0),
      "clearAlerts" === s &&
        ((scanWatch = []),
        save("scanWatch", scanWatch),
        alertLoop(),
        renderSettings(),
        toast("Alerts cleared")));
  }),
  addEventListener("resize", layoutMode),
  layoutMode(),
  (() => {
    const t = [...$$("#v-settings p.stat")].find((t) => /TUNEBOX v/.test(t.textContent));
    (t && (t.textContent = "TUNEBOX v5.0 · personal use only"),
      log("boot v5"),
      hasNative && Native.takeAlarm() && setTimeout(() => ringAlarm(!1), 1200),
      alarm.on && setTimeout(() => scheduleAlarm(!0), 3e3),
      alertLoop(),
      setTimeout(podCheck, 2e4),
      setTimeout(() => analyzeLibrary(!1), 6e4),
      setTimeout(() => tour(!1), 1400));
  })());
