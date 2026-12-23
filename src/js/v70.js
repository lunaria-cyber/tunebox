const REPO70 = "lunaria-cyber/tunebox";
null == prefs.autoUpdate70 && (prefs.autoUpdate70 = !0);
const UP70 = { busy: !1, ready: null, last: load("update70", {}) },
  isDesk70 = () => !!window.DESKTOP;
function newer70(t, e) {
  const p = (t) =>
      String(t || "")
        .replace(/^v/i, "")
        .split(/[.-]/)
        .map((t) => parseInt(t, 10) || 0),
    a = p(t),
    s = p(e);
  for (let t = 0; t < Math.max(a.length, s.length); t++)
    if ((a[t] || 0) !== (s[t] || 0)) return (a[t] || 0) > (s[t] || 0);
  return !1;
}
function canInstall70() {
  return (
    hasNative &&
    (isDesk70() ? "function" == typeof Native.selfUpdate : "function" == typeof Native.installApk)
  );
}
function pickAsset70(t) {
  const e = (t.assets || []).filter((t) => t.browser_download_url && t.size > 1e5);
  if (isDesk70()) {
    let t = !0;
    try {
      t = 0 !== JSON.parse(Native.sysInfo() || "{}").app64;
    } catch (t) {}
    const a = e.filter((t) => /\.exe$/i.test(t.name));
    return t ? a.find((t) => !/32/.test(t.name)) || a[0] : a.find((t) => /32/.test(t.name)) || null;
  }
  return e.find((t) => /\.apk$/i.test(t.name)) || null;
}
async function check70(t) {
  if (!UP70.busy && hasNative) {
    UP70.busy = !0;
    try {
      // Builds are published in the repo's dist/ folder (dist/latest.json); GitHub Releases is the fallback.
      let e = { status: 0 };
      try {
        const d = await http("GET", "https://raw.githubusercontent.com/" + REPO70 + "/main/dist/latest.json?t=" + Date.now(), {
          "User-Agent": "Tunebox/" + VERSION,
        });
        if (200 === d.status) {
          const j = JSON.parse(d.body);
          j && j.version &&
            (e = {
              status: 200,
              body: JSON.stringify({
                tag_name: "v" + j.version,
                body: j.notes || "",
                assets: (j.assets || []).map((a) => ({
                  name: a.name,
                  size: a.size,
                  browser_download_url: /^https?:/.test(a.url || "") ? a.url : "https://raw.githubusercontent.com/" + REPO70 + "/main/dist/" + (a.url || a.name),
                })),
              }),
            });
        }
      } catch (t) {}
      200 !== e.status &&
        (e = await http("GET", "https://api.github.com/repos/" + REPO70 + "/releases/latest", {
          Accept: "application/vnd.github+json",
          "User-Agent": "Tunebox/" + VERSION,
        }));
      if (404 === e.status)
        return (
          (UP70.last = { at: Date.now(), ver: "", none: !0 }),
          save("update70", UP70.last),
          void (t && toast("No updates published yet · github.com/" + REPO70 + " hasn't been set up", 4500))
        );
      if (200 !== e.status) throw new Error("GitHub " + e.status);
      const a = JSON.parse(e.body),
        s = String(a.tag_name || "").replace(/^v/i, "");
      if (((UP70.last = { at: Date.now(), ver: s }), save("update70", UP70.last), !newer70(s, VERSION)))
        return void (t && toast("Tunebox is up to date (" + VERSION + ")", 2500));
      const n = pickAsset70(a);
      if (!n || !canInstall70())
        return void (t && toast("Tunebox " + s + " is out · get it from github.com/" + REPO70, 5e3));
      const o = musicDir + "/.tunebox-data";
      try {
        Native.mkdirs(o);
      } catch (t) {}
      const i = o + "/" + (isDesk70() ? "Tunebox-update.exe" : "Tunebox-update.apk");
      t && toast("Downloading Tunebox " + s + "…", 3e3);
      const u = await http(
          "GET",
          n.browser_download_url,
          { "User-Agent": "Tunebox/" + VERSION, Accept: "application/octet-stream" },
          null,
          i,
        ),
        r = +Native.fileSize(i) || 0;
      if ((200 !== u.status && 206 !== u.status) || r !== n.size)
        throw new Error("download incomplete (" + u.status + ", " + r + "/" + n.size + ")");
      ((UP70.ready = { ver: s, out: i, notes: String(a.body || "").slice(0, 1200) }), offer70());
    } catch (e) {
      ((UP70.failAt = Date.now()), log("update", e.message), t && toast("Couldn't check for updates · " + e.message, 4e3));
    } finally {
      UP70.busy = !1;
    }
  }
}
async function offer70() {
  const t = UP70.ready;
  t &&
    ((await dialog(
      "Tunebox " + t.ver + " is ready",
      [],
      isDesk70() ? "Restart & update" : "Install",
      (isDesk70()
        ? "Tunebox will close for a moment and reopen on the new version."
        : "Android will ask you to confirm the install.") +
        " Your music, playlists and settings stay." +
        (t.notes ? "\n\n" + t.notes : ""),
    ))
      ? install70()
      : toast("Update saved · Settings → About → Check for updates to install", 3500));
}
function install70() {
  const t = UP70.ready;
  if (!t) return;
  try {
    "function" == typeof backup45 && backup45(!0);
  } catch (t) {}
  let e = "";
  try {
    e = isDesk70() ? Native.selfUpdate(t.out) : Native.installApk(t.out);
  } catch (t) {
    e = t.message;
  }
  "1" !== e
    ? toast("Couldn't start the update (" + e + ")", 4e3)
    : isDesk70() || toast("Tap Install to finish updating · if asked, allow Tunebox to install apps", 6e3);
}
window.check70 = check70;
const _ITEMS70 = ITEMS;
((ITEMS = function () {
  const t = _ITEMS70(),
    e = UP70.last && UP70.last.at;
  return (
    t.push({
      cat: "about",
      id: "upd70",
      type: "button",
      title: "Check for updates",
      btn: UP70.ready ? "Install" : "Check",
      ghost: !UP70.ready,
      desc: () =>
        UP70.ready
          ? "Tunebox " + UP70.ready.ver + " is downloaded and ready"
          : "You're on " +
            VERSION +
            (UP70.last && UP70.last.none
              ? " · no update source yet (github.com/" + REPO70 + " isn't set up)"
              : (e ? " · checked " + new Date(e).toLocaleString() : "") + " · from github.com/" + REPO70),
      run: () => (UP70.ready ? install70() : check70(!0)),
      kw: "update upgrade new version github",
    }),
    t.push({
      cat: "about",
      id: "autoUpdate70",
      type: "toggle",
      title: "Update automatically",
      desc: "Download new versions in the background and ask before installing",
      kw: "update auto",
    }),
    t
  );
}),
  setTimeout(() => {
    prefs.autoUpdate70 && check70(!1);
  }, 6e4),
  vInterval(() => {
    prefs.autoUpdate70 &&
      !UP70.ready &&
      Date.now() - (UP70.failAt || 0) > 36e5 &&
      Date.now() - ((UP70.last && UP70.last.at) || 0) > 216e5 &&
      check70(!1);
  }, 6e5));
