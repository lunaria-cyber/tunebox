function preview56(e) {
  const t = new Set(library.map((e) => e.id)),
    i = new Set(library.map((e) => e.file).filter(Boolean)),
    n = e.library || [],
    s = n.filter((e) => !(t.has(e.id) || (e.file && i.has(e.file)))),
    a = s.filter((e) => fileExists(e.file)),
    o = s.filter((e) => !fileExists(e.file) && isSongId(e.id)),
    r = e.playlists || [],
    c = r.filter((e) => !playlists.some((t) => t.id === e.id)),
    l = r.filter((e) => {
      const t = playlists.find((t) => t.id === e.id);
      return t && (e.ids || []).some((e) => !t.ids.includes(e));
    }),
    d = (e.liked || []).filter((e) => !liked.has(e)),
    u = new Set(H7.log.map((e) => e[0] + e[1])),
    p = ((e.hist7 && e.hist7.log) || []).filter((e) => !u.has(e[0] + e[1]));
  return {
    at: e.at || 0,
    songs: n.length,
    onPhone: a.length,
    missing: o,
    newPls: c,
    grow: l,
    newLikes: d.length,
    newPlays: p.length,
    pls: r.length,
    likes: (e.liked || []).length,
    plays: ((e.hist7 && e.hist7.log) || []).length,
  };
}
function previewSheet56(e, t) {
  return new Promise((i) => {
    const n = preview56(e),
      s = !(n.onPhone || n.missing.length || n.newPls.length || n.grow.length || n.newLikes || n.newPlays);
    openSheet(
      `<div class="h"><div class="meta"><div class="t">Restore ${esc(t || "backup")}</div><div class="s">From ${n.at ? new Date(n.at).toLocaleString([], { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }) : "an unknown date"} · ${n.songs} songs · ${n.pls} playlists · ${n.likes} likes · ${n.plays} plays</div></div></div>\n      <div class="label" style="margin:6px 14px">${s ? "Nothing new — you already have everything in it" : "This adds"}</div>\n      ${
        s
          ? ""
          : `<div class="pvg56">${[
              [n.onPhone, "songs on this device"],
              [n.missing.length, "songs to download again"],
              [n.newPls.length, "new playlists"],
              [n.grow.length, "playlists get songs back"],
              [n.newLikes, "likes"],
              [n.newPlays, "plays in your history"],
            ]
              .filter((e) => e[0] > 0)
              .map((e) => `<div class="pv56"><b>${e[0]}</b><span>${e[1]}</span></div>`)
              .join("")}</div>`
      }\n      <p class="stat" style="padding:4px 16px 2px">Nothing you have now is removed or changed.</p>\n      <div class="row2" style="padding:10px 14px 14px"><button class="btn ghost small" data-o="no">Cancel</button><button class="btn small" data-o="yes" style="margin-left:auto" ${s ? "disabled" : ""}>Restore</button></div>`,
      (e) => (i("yes" === e ? n : null), !1),
    );
    const done = () => {
      $("#sheet").classList.contains("show") ? setTimeout(done, 400) : i(null);
    };
    setTimeout(done, 400);
  });
}
async function restoreWithPreview56(e, t) {
  if (!e || "tunebox" !== e.app) return (toast("That isn't a Tunebox backup"), !1);
  const i = await previewSheet56(e, t);
  if (!i) return !1;
  try {
    backup45(!0);
  } catch (e) {}
  return (
    restoreData45(e),
    toast(
      "Restored · " + i.onPhone + " songs, " + i.newPls.length + " playlists, " + i.newLikes + " likes",
      3e3,
    ),
    i.missing.length &&
      (await dialog(
        "RE-DOWNLOAD SONGS",
        null,
        "Download",
        i.missing.length + " songs from the backup aren't on this device. Download them again?",
      )) &&
      i.missing.forEach((e) =>
        enqueue(
          {
            id: e.id,
            title: e.title,
            artist: e.artist,
            album: e.album,
            durSec: e.durSec,
            thumb: ytThumb(e.id),
          },
          {},
        ),
      ),
    !0
  );
}
((window.preview56 = preview56),
  (window.previewSheet56 = previewSheet56),
  (window.restoreWithPreview56 = restoreWithPreview56),
  (restoreFile45 = function (e) {
    let t = null;
    try {
      t = JSON.parse(readText(e) || "null");
    } catch (e) {
      t = null;
    }
    return restoreWithPreview56(t, (e.split("/").pop() || "").replace(/\.json$/, ""));
  }),
  (window.restoreFile45 = restoreFile45),
  (restore = async function () {
    if (!hasNative) return;
    Native.pickAny("*/*");
    const e = await pollResult("pick", 6e5);
    if (!e) return;
    let t = null;
    try {
      t = JSON.parse(e)[0];
    } catch (e) {}
    if (!t || !t.path) return;
    let i = null;
    try {
      i = JSON.parse(readText(t.path) || "null");
    } catch (e) {}
    try {
      window.DESKTOP || Native.deleteFile(t.path);
    } catch (e) {}
    restoreWithPreview56(i, t.name || "file");
  }),
  (window.restore = restore));
const PCB56 = load("pcBackup56", { host: "", code: "", lastOk: 0, lastErr: "" }),
  savePCB56 = () => save("pcBackup56", PCB56),
  pcUrl56 = (e) =>
    "http://" +
    PCB56.host.replace(/^https?:\/\//, "").replace(/\/+$/, "") +
    (/:\d+$/.test(PCB56.host) ? "" : ":47800") +
    e +
    "?code=" +
    encodeURIComponent(PCB56.code);
async function pcSend56(e) {
  if (window.DESKTOP || !hasNative || !PCB56.host || !PCB56.code) return !1;
  if (!e) {
    if (Date.now() - (PCB56.lastOk || 0) < 72e6) return !1;
    try {
      if (Native.isMetered && Native.isMetered()) return !1;
    } catch (e) {}
  }
  try {
    const t = JSON.stringify(backupData()),
      i = await withTimeout(
        http("POST", pcUrl56("/backup"), { "Content-Type": "application/json" }, t),
        6e4,
        "PC backup",
      );
    if (200 === i.status)
      return (
        (PCB56.lastOk = Date.now()),
        (PCB56.lastErr = ""),
        savePCB56(),
        log("PC backup sent · " + Math.round(t.length / 1024) + " KB"),
        e && toast("Backed up to your PC", 2e3),
        !0
      );
    PCB56.lastErr =
      403 === i.status
        ? "The code doesn't match"
        : -1 === i.status
          ? "PC not reachable"
          : "Error " + i.status;
  } catch (e) {
    PCB56.lastErr = "PC not reachable";
  }
  return (
    savePCB56(),
    log("PC backup: " + PCB56.lastErr),
    e &&
      toast("Couldn't reach your PC — " + PCB56.lastErr + ". Is Tunebox open on it, on the same Wi-Fi?", 4e3),
    !1
  );
}
async function pcPair56() {
  const e = await dialog(
    "BACK UP TO YOUR PC",
    [
      { label: "PC address (shown on the PC, e.g. 192.168.1.20)", value: PCB56.host },
      { label: "Code (6 digits)", value: PCB56.code },
    ],
    "Connect",
    "On your PC: Tunebox → Settings → Backup & data → Receive phone backups. Both need the same Wi-Fi.",
  );
  if (!e) return;
  if (
    ((PCB56.host = String(e[0] || "").trim()),
    (PCB56.code = String(e[1] || "").replace(/\D/g, "")),
    !/^[\w.-]+(:\d+)?$/.test(PCB56.host.replace(/^https?:\/\//, "")) || 6 !== PCB56.code.length)
  )
    return void toast("Check the address and the 6-digit code");
  (savePCB56(), toast("Connecting…", 1500));
  const t = await withTimeout(http("GET", pcUrl56("/hello"), {}, ""), 8e3, "PC").catch(() => ({
    status: -1,
  }));
  200 === t.status
    ? (toast("Connected · sending a first backup…", 2e3), pcSend56(!0))
    : toast(
        403 === t.status
          ? "Wrong code — check the number on your PC"
          : "Can't reach your PC — same Wi-Fi? Is Tunebox open there?",
        4e3,
      );
  try {
    renderSettings();
  } catch (e) {}
}
((window.pcSend56 = pcSend56),
  (window.pcPair56 = pcPair56),
  setTimeout(() => pcSend56(!1), 9e4),
  setInterval(() => pcSend56(!1), 108e5));
const PCR56 = load("pcRecv56", { on: !1, code: "" });
function pcCode56() {
  return (
    /^\d{6}$/.test(PCR56.code) ||
      ((PCR56.code = String(Math.floor(1e5 + 9e5 * Math.random()))), save("pcRecv56", PCR56)),
    PCR56.code
  );
}
const recvDir56 = () => (Native.publicDir("Download") || musicDir) + "/Tunebox Backups";
function pcRecv56(e) {
  return (
    !(!window.DESKTOP || !Native.backupServer) &&
    ((PCR56.on = !!e), save("pcRecv56", PCR56), Native.backupServer(!!e, pcCode56(), recvDir56()))
  );
}
function pcIps56() {
  try {
    return JSON.parse(Native.localIps() || "[]");
  } catch (e) {
    return [];
  }
}
function miniWin56(e) {
  if (!window.DESKTOP || !Native.miniWindow) return;
  const t = Native.miniWindow(!!e);
  document.body.classList.toggle("miniwin56", !!t);
}
((window.pcRecv56 = pcRecv56),
  (window.onPcBackup = (e, t, i) => {
    if ("ok" !== e)
      return (toast("Phone backups: " + (t || "couldn't start"), 4e3), void log("pc backup server", t));
    (toast("📱 Phone backup received · " + Math.round((+i || 0) / 1024) + " KB", 3e3),
      log("phone backup received → " + t));
    try {
      (BK45.index.push({
        kind: "phone",
        day: new Date().toISOString().slice(0, 10),
        at: Date.now(),
        path: t,
        items: 0,
        songs: 0,
        pls: 0,
        plays: 0,
        size: +i || 0,
      }),
        (BK45.index = BK45.index.filter((e, t, i) => i.findIndex((t) => t.path === e.path) === t)),
        save("backups45", BK45.index));
    } catch (e) {}
  }),
  window.DESKTOP && PCR56.on && setTimeout(() => pcRecv56(!0), 3e3),
  (window.miniWin56 = miniWin56));
const KEYS56 = [
  ["Space", "Play / pause"],
  ["Ctrl + →", "Next song"],
  ["Ctrl + ←", "Previous song"],
  ["Ctrl + L", "Like the song"],
  ["Ctrl + F", "Search"],
  ["Ctrl + M", "Mini player on / off"],
  ["Esc", "Back / close"],
  ["?", "These shortcuts"],
];
function keysSheet56() {
  openSheet(
    `<div class="h"><div class="meta"><div class="t">Keyboard shortcuts</div></div></div><div class="keys56">${KEYS56.map(([e, t]) => `<div><kbd>${e.split(" + ").map(esc).join("</kbd> + <kbd>")}</kbd><span>${esc(t)}</span></div>`).join("")}</div>`,
    () => !1,
  );
}
if (((window.keysSheet56 = keysSheet56), window.DESKTOP)) {
  function mini56() {
    if (!document.body.classList.contains("miniwin56")) return;
    const e = P.cur,
      t = $("#mini56");
    ((t.querySelector("b").textContent = e ? ctitle5(e.title || "", e.artist) || e.title : "Nothing playing"),
      (t.querySelector("span").textContent = e ? mArtist5(e.artist || "") : ""),
      (t.querySelector(".m56art").innerHTML = e ? artHTML(e) : ""),
      (t.querySelector('[data-m56="play"]').textContent = audio.paused ? "▶" : "⏸"),
      (t.querySelector('[data-m56="like"]').textContent = e && liked.has(e.id) ? "♥" : "♡"));
    const i = audio.duration;
    t.querySelector(".m56bar i").style.width =
      i && isFinite(i) ? ((audio.currentTime / i) * 100).toFixed(1) + "%" : "0%";
  }
  (addEventListener(
    "keydown",
    (e) => {
      const t = document.activeElement;
      (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) ||
        ("?" === e.key || (e.shiftKey && "/" === e.key)
          ? (e.preventDefault(), keysSheet56())
          : !e.ctrlKey ||
            ("m" !== e.key && "M" !== e.key) ||
            (e.preventDefault(), miniWin56(!document.body.classList.contains("miniwin56"))));
    },
    !0,
  ),
    document.body.insertAdjacentHTML(
      "beforeend",
      '<div id="mini56"><div class="m56art"></div><div class="m56meta"><b></b><span></span></div>\n    <div class="m56ctl"><button data-m56="prev" aria-label="Previous">⏮</button><button data-m56="play" aria-label="Play or pause">⏯</button><button data-m56="next" aria-label="Next">⏭</button><button data-m56="like" aria-label="Like">♡</button><button data-m56="full" aria-label="Back to the full app">⤢</button></div><div class="m56bar"><i></i></div></div>',
    ),
    $("#mini56").addEventListener("click", (e) => {
      const t = e.target.closest("[data-m56]");
      if (!t) return;
      const i = t.dataset.m56;
      ("prev" === i && prev(),
        "next" === i && next(!1),
        "play" === i && toggle(),
        "full" === i && miniWin56(!1),
        "like" === i && P.cur && !P.cur.live && toggleLike(P.cur.id),
        setTimeout(mini56, 80));
    }),
    vInterval(mini56, 500),
    (window.mini56 = mini56));
  const addBtn56 = () => {
    const e = document.querySelector(".pl7r");
    e &&
      !e.querySelector("#pbMini56") &&
      e.insertAdjacentHTML(
        "afterbegin",
        '<button class="ib" id="pbMini56" title="Mini player (Ctrl+M)" aria-label="Mini player"><svg viewBox="0 0 24 24"><path d="M19 11h-8v6h8v-6zm4 8V4.98C23 3.88 22.1 3 21 3H3c-1.1 0-2 .88-2 1.98V19c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2zm-2 .02H3V4.97h18v14.05z"/></svg></button>',
      );
  };
  (setTimeout(addBtn56, 1500),
    setInterval(addBtn56, 5e3),
    document.addEventListener("click", (e) => {
      e.target.closest("#pbMini56") && miniWin56(!0);
    }));
}
const _ITEMS56 = ITEMS;
ITEMS = function () {
  const e = _ITEMS56(),
    t =
      Math.max(
        0,
        e.findIndex((e) => "backups45" === e.id),
      ) + 1,
    i = [];
  return (
    window.DESKTOP
      ? (i.push({
          cat: "data",
          id: "pcRecv56",
          type: "toggle",
          title: "Receive phone backups",
          get: () => !!PCR56.on,
          set: (e) => pcRecv56(e),
          desc: () => {
            if (!PCR56.on) return "Your phone can send its daily backup to this PC over Wi-Fi";
            const e = pcIps56();
            return (
              "On your phone, enter: " +
              (e[0] || "this PC's address") +
              " · code " +
              pcCode56() +
              (e.length > 1 ? " (or " + e.slice(1).join(", ") + ")" : "") +
              " · saved to Downloads/Tunebox Backups"
            );
          },
          kw: "wifi backup phone receive pc network",
        }),
        i.push({
          cat: "play",
          id: "miniWin56",
          type: "button",
          title: "Mini player",
          btn: "Open",
          ghost: !0,
          desc: "A small always-on-top player window · Ctrl+M",
          run: () => miniWin56(!0),
          kw: "mini player window always on top compact",
        }),
        i.push({
          cat: "about",
          id: "keys56",
          type: "button",
          title: "Keyboard shortcuts",
          btn: "Show",
          ghost: !0,
          desc: "Or press ? anywhere",
          run: keysSheet56,
          kw: "keyboard shortcuts hotkeys keys",
        }))
      : (i.push({
          cat: "data",
          id: "pcSend56",
          type: "button",
          title: "Back up to your PC",
          btn: PCB56.host ? "Send now" : "Set up",
          ghost: !0,
          desc: () =>
            PCB56.host
              ? (PCB56.lastOk
                  ? "Last sent " +
                    new Date(PCB56.lastOk).toLocaleString([], {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })
                  : "Not sent yet") +
                (PCB56.lastErr ? " · " + PCB56.lastErr : "") +
                " · " +
                PCB56.host
              : "Send the daily backup to the Tunebox app on your PC over Wi-Fi",
          run: () => (PCB56.host ? pcSend56(!0) : pcPair56()),
          kw: "wifi backup pc computer windows send",
        }),
        PCB56.host &&
          i.push({
            cat: "data",
            id: "pcPair56",
            type: "button",
            title: "Change PC",
            btn: "Change",
            ghost: !0,
            desc: "Pair with a different PC or code",
            run: pcPair56,
            kw: "pc backup pair",
          })),
    e.splice(t, 0, ...i),
    e
  );
};
