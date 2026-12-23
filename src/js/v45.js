const BK45 = { index: load("backups45", []) },
  bkDir45 = () => {
    let t = hasNative ? Native.publicDir("Download") : null;
    if (t && (Native.storageOk() || Native.sdk() >= 30)) {
      t += "/Tunebox Backups";
      try {
        Native.mkdirs(t);
      } catch (t) {}
      return t;
    }
    const e = (STORE.files || musicDir) + "/backups";
    try {
      Native.mkdirs(e);
    } catch (t) {}
    return e;
  },
  items45 = (t) =>
    t
      ? (t.library || []).length +
        (t.playlists || []).length +
        (t.liked || []).length +
        ((t.hist7 && t.hist7.log) || []).length +
        Object.keys(t.songMeta || {}).length
      : 0,
  day45 = (t = new Date()) =>
    t.getFullYear() +
    "-" +
    String(t.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(t.getDate()).padStart(2, "0");
function backup45(t) {
  if (!hasNative) return null;
  if (!t && "off" === prefs.autoBackup) return null;
  const e = day45(),
    s = BK45.index;
  if (!t && s.some((t) => "daily" === t.kind && t.day === e)) return null;
  const a = backupData(),
    i = items45(a);
  if (0 === i) return (log("rolling backup skipped: nothing to back up yet"), null);
  const n = s.filter((t) => t.items > 0).sort((t, e) => e.at - t.at)[0];
  if (n && n.items > 20 && i < 0.6 * n.items)
    return (log("rolling backup skipped: " + i + " items vs " + n.items + " in the last backup"), null);
  const l = bkDir45(),
    o = JSON.stringify(a),
    r = [],
    put = (t, n) => {
      const c = l + "/" + n,
        d = c + ".tmp";
      if (!Native.writeText(d, o, !1)) return !1;
      if (!Native.renameFile(d, c) && (Native.deleteFile(c), !Native.renameFile(d, c))) return !1;
      try {
        l.indexOf("/Download") >= 0 && Native.scan(c);
      } catch (t) {}
      for (let t = s.length - 1; t >= 0; t--) s[t].path === c && s.splice(t, 1);
      return (
        s.push({
          kind: t,
          day: e,
          at: Date.now(),
          path: c,
          items: i,
          songs: (a.library || []).length,
          pls: (a.playlists || []).length,
          plays: ((a.hist7 && a.hist7.log) || []).length,
          size: o.length,
        }),
        r.push(c),
        !0
      );
    };
  put("daily", "Tunebox-daily-" + e + ".json");
  const c = s.filter((t) => "weekly" === t.kind).sort((t, e) => e.at - t.at)[0];
  (!c || Date.now() - c.at > 5616e5) && put("weekly", "Tunebox-weekly-" + e + ".json");
  for (const [t, e] of [
    ["daily", 7],
    ["weekly", 4],
  ])
    s.filter((e) => e.kind === t)
      .sort((t, e) => e.at - t.at)
      .slice(e)
      .forEach((t) => {
        try {
          Native.deleteFile(t.path);
        } catch (t) {}
        s.splice(s.indexOf(t), 1);
      });
  return (
    save("backups45", s),
    r.length && log("rolling backup: " + r.map((t) => t.split("/").pop()).join(", ") + " · " + i + " items"),
    r
  );
}
function restoreData45(t) {
  let e = 0;
  for (const s of t.library || []) !inLib(s.id) && fileExists(s.file) && (library.push(s), e++);
  for (const e of t.playlists || []) {
    const t = playlists.find((t) => t.id === e.id);
    t ? (e.ids || []).forEach((e) => t.ids.includes(e) || t.ids.push(e)) : playlists.push(e);
  }
  ((t.liked || []).forEach((t) => liked.add(t)),
    saveLiked(),
    Object.assign(keyId, t.keyId || {}),
    save("keyId", keyId),
    Object.assign(lyrOffsets, t.lyrOffsets || {}),
    save("lyrOffsets", lyrOffsets),
    saveLib(),
    savePl());
  try {
    restoreExtras(t);
  } catch (t) {
    log("restore extras", t.message);
  }
  try {
    (renderLibrary(), renderPlaylists());
  } catch (t) {}
  return e;
}
function restoreFile45(t) {
  let e = null;
  try {
    e = JSON.parse(readText(t) || "null");
  } catch (t) {
    e = null;
  }
  return e && "tunebox" === e.app
    ? (backup45(!0),
      restoreData45(e),
      toast(
        "Restored from " +
          new Date(e.at || Date.now()).toLocaleDateString() +
          " · " +
          (e.playlists || []).length +
          " playlists, " +
          (e.liked || []).length +
          " likes",
        4e3,
      ),
      !0)
    : (toast("That backup couldn't be read"), !1);
}
((window.backup45 = backup45),
  setTimeout(() => backup45(), 3e4),
  setInterval(() => backup45(), 108e5),
  (window.restoreData45 = restoreData45),
  (window.restoreFile45 = restoreFile45));
const mb45 = (t) => (t / 1048576).toFixed(t < 1048576 ? 2 : 1) + " MB";
function storageInfo45() {
  let t = 0,
    e = 0;
  for (const s of store._keys ? store._keys() : []) {
    const a = store.getItem(s) || "";
    isCacheKey(s) ? (e += a.length) : (t += a.length);
  }
  return { data: t, cache: e, files: !!STORE.files };
}
function backupSheet45() {
  const t = BK45.index.slice().sort((t, e) => e.at - t.at),
    e = storageInfo45();
  openSheet(
    `<div class="h"><div class="meta"><div class="t">Storage & backups</div><div class="s">${e.files ? "Saved as files on this device · no size limit" : "Saved in app storage"} · your data ${mb45(e.data)} · caches ${mb45(e.cache)}</div></div></div>\n    <div class="bk45">${t.length ? t.map((t) => `<div class="bkr45"><div class="meta"><div class="t">${new Date(t.at).toLocaleDateString(void 0, { weekday: "short", month: "short", day: "numeric" })} · ${"weekly" === t.kind ? "weekly" : "daily"}</div><div class="s">${t.songs} songs · ${t.pls} playlists · ${t.plays} plays</div></div><button class="btn ghost small" data-o="r:${esc(t.path)}">Restore</button></div>`).join("") : '<p class="stat" style="padding:4px 16px">No backups yet — the first one is made a minute after opening Tunebox, then once a day.</p>'}</div>\n    <p class="stat" style="padding:2px 16px 6px">Kept in Download/Tunebox Backups: the last 7 days + the last 4 weeks. Restoring adds back what's missing — it never deletes anything.</p>\n    <div class="row2" style="padding:6px 14px 14px"><button class="btn ghost small" data-o="clear">Clear caches</button><button class="btn ghost small" data-o="file">Restore from a file…</button><button class="btn small" data-o="now" style="margin-left:auto">Back up now</button></div>`,
    (e) => {
      if ("now" === e) {
        const t = backup45(!0);
        return (
          toast(
            t && t.length
              ? "Backed up · Download/Tunebox Backups"
              : "Backup skipped — see Settings → Advanced → Activity log",
          ),
          setTimeout(backupSheet45, 0),
          !0
        );
      }
      if ("clear" === e) {
        const t = freeCaches(store, 0);
        try {
          ((CROWD29.cache = {}), (SI41.disk = {}));
        } catch (t) {}
        return (toast("Cleared " + mb45(t) + " of caches"), setTimeout(backupSheet45, 0), !0);
      }
      if ("file" === e) return (setTimeout(() => restore(), 0), !1);
      if (e.startsWith("r:")) {
        const s = e.slice(2),
          a = t.find((t) => t.path === s);
        return (
          dialog(
            "RESTORE BACKUP",
            null,
            "Restore",
            `Add back everything from ${a ? new Date(a.at).toLocaleDateString() : "this backup"}? Nothing you have now is removed.`,
          ).then((t) => {
            t && restoreFile45(s);
          }),
          !1
        );
      }
      return !1;
    },
  );
}
window.backupSheet45 = backupSheet45;
const _ITEMS45 = ITEMS;
((ITEMS = function () {
  const t = _ITEMS45().filter((t) => "storage44" !== t.id && "backupNow" !== t.id),
    e = t.findIndex((t) => "autoBackup" === t.id);
  return (
    t.splice(e >= 0 ? e + 1 : t.length, 0, {
      cat: "data",
      id: "backups45",
      type: "button",
      title: "Storage & backups",
      btn: "Open",
      ghost: !0,
      desc: () => {
        const t = BK45.index.slice().sort((t, e) => e.at - t.at)[0];
        return (
          (STORE.files ? "Saved as files · no size limit" : "App storage") +
          (t ? " · last backup " + new Date(t.at).toLocaleDateString() : " · no backups yet")
        );
      },
      run: () => backupSheet45(),
      kw: "storage backup restore rolling daily weekly cache space files",
    }),
    t
  );
}),
  setTimeout(() => {
    if (STORE.files) {
      try {
        if (LS0) {
          const t = [];
          for (let e = 0; e < LS0.length; e++) t.push(LS0.key(e));
          t.forEach((t) => {
            "__t" !== t && store.getItem(t);
          });
        }
        (store.flush(),
          LS0 &&
            CACHE_KEYS.flat().forEach((t) => {
              try {
                LS0.removeItem(t);
              } catch (t) {}
            }),
          FSTORE.migrated && log("saving: moved " + FSTORE.migrated + " items to files in " + STORE.files));
      } catch (t) {
        log("saving: move to files", t.message);
      }
      (STORE.notes.forEach((t) => log(t)), (STORE.notes.length = 0));
    }
  }, 1200));
