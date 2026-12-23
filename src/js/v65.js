null == prefs.autoRestore65 && (prefs.autoRestore65 = !0);
const AR65 = load("autoRestore65", { ver: "", at: 0, from: "" }),
  empty65 = () =>
    !(library.length || playlists.length || liked.size || ("undefined" != typeof H7 && H7.log.length));
function backups65() {
  const t = bkDir45(),
    e = new Set(),
    a = [],
    add = (t, o, s) => {
      !e.has(t) && fileExists(t) && (e.add(t), a.push({ path: t, kind: o, at: s }));
    };
  BK45.index
    .filter((t) => "phone" !== t.kind && !/Tunebox-phone-/.test(t.path || ""))
    .forEach((t) => add(t.path, t.kind, t.at));
  const o = new Date();
  for (let e = 0; e < 120; e++) {
    const a = new Date(o.getTime() - 864e5 * e),
      s = day45(a),
      n = new Date(s + "T23:59:00").getTime();
    (add(t + "/Tunebox-daily-" + s + ".json", "daily", n),
      add(t + "/Tunebox-weekly-" + s + ".json", "weekly", n - 1));
  }
  return a.sort((t, e) => e.at - t.at);
}
function newest65() {
  for (const t of backups65()) {
    let e = null;
    try {
      e = JSON.parse(readText(t.path) || "null");
    } catch (t) {
      e = null;
    }
    if (e && "tunebox" === e.app && items45(e) > 0) return { b: t, d: e };
  }
  return null;
}
function autoRestore65(t) {
  if (!hasNative) return !1;
  const e = empty65(),
    a = !!AR65.ver && AR65.ver !== VERSION,
    o = !AR65.ver;
  if (!(t || (prefs.autoRestore65 && (e || a || o))))
    return ((AR65.ver = VERSION), save("autoRestore65", AR65), !1);
  const s = newest65();
  if (!s)
    return (
      t && toast("No backups found in Downloads\\Tunebox Backups"),
      (AR65.ver = VERSION),
      save("autoRestore65", AR65),
      !1
    );
  const { b: n, d: r } = s,
    i = {
      songs: library.length,
      pls: playlists.length,
      likes: liked.size,
      plays: "undefined" != typeof H7 ? H7.log.length : 0,
    };
  if (!e)
    try {
      backup45(!0);
    } catch (t) {}
  restoreData45(r);
  const l = {
    songs: library.length,
    pls: playlists.length,
    likes: liked.size,
    plays: "undefined" != typeof H7 ? H7.log.length : 0,
  };
  (backups65().forEach((t) => {
    BK45.index.some((e) => e.path === t.path) ||
      BK45.index.push({
        kind: t.kind,
        day: (t.path.match(/(\d{4}-\d\d-\d\d)/) || [])[1] || "",
        at: t.at,
        path: t.path,
        items: 0,
        songs: 0,
        pls: 0,
        plays: 0,
        size: 0,
      });
  }),
    save("backups45", BK45.index),
    (AR65.ver = VERSION),
    (AR65.at = Date.now()),
    (AR65.from = n.path),
    save("autoRestore65", AR65));
  const u = new Date(r.at || n.at).toLocaleDateString([], { month: "short", day: "numeric" }),
    p = ["songs", "pls", "likes", "plays"].map((t) => l[t] - i[t]),
    d = [
      [p[0], "song"],
      [p[1], "playlist"],
      [p[2], "like"],
      [p[3], "play"],
    ]
      .filter((t) => t[0] > 0)
      .map((t) => t[0] + " " + t[1] + (1 === t[0] ? "" : "s"))
      .join(", ");
  (log(
    "auto-restore from " +
      n.path.split("/").pop() +
      " (" +
      (e ? "empty app" : a ? "new version" : "first run") +
      "): " +
      (d || "nothing new"),
  ),
    toast(
      d ? "Loaded your backup from " + u + " · " + d : "Your backup from " + u + " is already up to date",
      4e3,
    ));
  try {
    (renderLibrary(), renderPlaylists(), renderHome());
  } catch (t) {}
  return !0;
}
((window.newest65 = newest65),
  (window.autoRestore65 = autoRestore65),
  window.DESKTOP && setTimeout(() => autoRestore65(!1), 2500));
const _ITEMS65 = ITEMS;
ITEMS = function () {
  const t = _ITEMS65();
  if (window.DESKTOP) {
    const e =
      Math.max(
        0,
        t.findIndex((t) => "backups45" === t.id),
      ) + 1;
    t.splice(
      e,
      0,
      {
        cat: "data",
        id: "autoRestore65",
        type: "toggle",
        title: "Load my last backup after updates",
        desc: () =>
          "After installing a new version, or if Tunebox starts empty, your newest backup is loaded automatically · nothing is removed" +
          (AR65.at
            ? " · last loaded " + new Date(AR65.at).toLocaleDateString([], { month: "short", day: "numeric" })
            : ""),
        kw: "restore backup update reinstall automatic",
      },
      {
        cat: "data",
        id: "autoRestoreNow65",
        type: "button",
        title: "Load my last backup now",
        btn: "Load",
        ghost: !0,
        desc: "Adds back anything missing from your newest backup",
        run: () => autoRestore65(!0),
        kw: "restore backup latest",
      },
    );
  }
  return t;
};
