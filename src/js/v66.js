null == prefs.perf66 && (prefs.perf66 = "auto");
const OLD66 = { on: !1, why: [], info: {}, probe: null, told: load("old66told", !1) };
function sysInfo66() {
  let o = {};
  try {
    hasNative && Native.sysInfo && (o = JSON.parse(Native.sysInfo() || "{}") || {});
  } catch (e) {
    o = {};
  }
  ((o.cores = o.cores || navigator.hardwareConcurrency || 0),
    !o.ram && navigator.deviceMemory && (o.ram = 1024 * navigator.deviceMemory));
  try {
    const e = document.createElement("canvas"),
      n = e.getContext("webgl") || e.getContext("experimental-webgl");
    if (n) {
      const e = n.getExtension("WEBGL_debug_renderer_info");
      o.gpu = e ? String(n.getParameter(e.UNMASKED_RENDERER_WEBGL) || "") : "";
      const t = n.getExtension("WEBGL_lose_context");
      t && t.loseContext();
    } else o.gpu = "none";
  } catch (e) {
    o.gpu = "";
  }
  const e = navigator.userAgent.match(/(?:Edg|Chrome)\/(\d+)/);
  return ((o.engine = e ? +e[1] : 0), o);
}
function reasons66(o, e) {
  const n = [];
  return (
    window.DESKTOP &&
      o.major &&
      o.major < 10 &&
      n.push(6 === o.major && 1 === o.minor ? "Windows 7" : 6 === o.major ? "Windows 8" : "old Windows"),
    window.DESKTOP && 0 === o.os64 && n.push("32-bit Windows"),
    o.cores && o.cores <= 2 && n.push(o.cores + " CPU core" + (1 === o.cores ? "" : "s")),
    o.ram && o.ram <= 4200 && n.push(Math.round(o.ram / 1024) + " GB RAM"),
    /swiftshader|basic render|llvmpipe|software|none/i.test(o.gpu || "") &&
      n.push("no graphics acceleration"),
    e && n.push("slow frames"),
    n
  );
}
function probe66() {
  return new Promise((o) => {
    let e = 0,
      n = 0,
      t = 0,
      r = 0;
    const f = (s) => {
      (n ? (s - t > 34 && r++, (t = s)) : (n = t = s),
        ++e < 90 && s - n < 4e3 ? _raf66(f) : o({ fps: e / Math.max(0.001, (s - n) / 1e3), long: r }));
    };
    _raf66(f);
  });
}
const _raf66 = window.requestAnimationFrame.bind(window),
  _caf66 = window.cancelAnimationFrame.bind(window),
  RAFMAP66 = new Map();
let rafId66 = 0;
function apply66() {
  const o = "on" === prefs.perf66 || ("auto" === prefs.perf66 && OLD66.why.length > 0);
  ((OLD66.on = o), document.body.classList.toggle("old66", o));
}
function detect66(o) {
  if (
    ((OLD66.info = sysInfo66()),
    (OLD66.why = reasons66(OLD66.info, !1)),
    apply66(),
    o && "auto" === prefs.perf66 && !OLD66.why.length && !document.hidden)
  ) {
    const slow = (o) => o.fps < 38 || o.long > 25;
    probe66().then((o) => {
      ((OLD66.probe = o),
        slow(o) &&
          setTimeout(
            () =>
              probe66().then((o) => {
                ((OLD66.probe = o),
                  slow(o) &&
                    !document.hidden &&
                    ((OLD66.why = reasons66(OLD66.info, !0)), apply66(), tell66()));
              }),
            2e4,
          ));
    });
  }
  tell66();
}
function tell66() {
  OLD66.on &&
    !OLD66.told &&
    "auto" === prefs.perf66 &&
    ((OLD66.told = !0),
    save("old66told", !0),
    setTimeout(
      () =>
        toast(
          "This " +
            (window.DESKTOP ? "computer" : "device") +
            " looks older (" +
            OLD66.why.slice(0, 2).join(", ") +
            ") — Old computer mode is on for smoother playback · Settings → Appearance",
          5e3,
        ),
      3e3,
    ),
    log("old computer mode on: " + OLD66.why.join(", ")));
}
((window.requestAnimationFrame = function (o) {
  if (!OLD66.on) return _raf66(o);
  const e = --rafId66;
  return (
    RAFMAP66.set(
      e,
      setTimeout(() => {
        RAFMAP66.set(
          e,
          _raf66((n) => {
            (RAFMAP66.delete(e), o(n));
          }),
        );
      }, 28),
    ),
    e
  );
}),
  (window.cancelAnimationFrame = function (o) {
    if (o < 0) {
      const e = RAFMAP66.get(o);
      return void (null != e && (clearTimeout(e), _caf66(e), RAFMAP66.delete(o)));
    }
    return _caf66(o);
  }),
  (window.apply66 = apply66),
  apply66(),
  setTimeout(() => detect66(!0), 6e3));
const _ITEMS66 = ITEMS;
ITEMS = function () {
  const o = _ITEMS66(),
    e = Math.max(
      0,
      o.findIndex((o) => "fx" === o.id),
    ),
    n = OLD66.info,
    t = [];
  return (
    window.DESKTOP &&
      n.major &&
      t.push(
        n.major >= 10
          ? n.build >= 22e3
            ? "Windows 11"
            : "Windows 10"
          : 6 === n.major && 1 === n.minor
            ? "Windows 7"
            : 6 === n.major && n.minor >= 2
              ? "Windows 8"
              : "Windows",
      ),
    window.DESKTOP && null != n.os64 && t.push(n.os64 ? "64-bit" : "32-bit"),
    n.cores && t.push(n.cores + " cores"),
    n.ram && t.push((n.ram / 1024).toFixed(n.ram < 10240 ? 1 : 0) + " GB RAM"),
    o.splice(e, 0, {
      cat: "look",
      id: "perf66",
      type: "select",
      title: "Old computer mode",
      desc: () =>
        (OLD66.on ? "On — " : "Off — ") +
        "no blur, no moving backgrounds, smoother on old laptops and phones" +
        (t.length ? " · this device: " + t.join(", ") : "") +
        (OLD66.why.length ? " · looks older: " + OLD66.why.join(", ") : ""),
      options: [
        ["auto", "Automatic"],
        ["on", "Always on"],
        ["off", "Off"],
      ],
      apply: apply66,
      kw: "performance slow old laptop lag battery light mode fps",
    }),
    o
  );
};
