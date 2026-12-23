// v81 — performance: lazy work, coalesced storage, fewer wasted frames. No behaviour/visual changes.
const PERF81 = { libSkip: 0, libResume: 0 };

// 1) Library list: libMore() keeps appending rows (200 per frame) until the list is ~1500px past the
// viewport. While the library is hidden (other tab, other library section) its scroll box has no size,
// so it used to render the WHOLE library (2,000+ rows, 40k+ nodes) at boot. Now it pauses while hidden
// and resumes as soon as the list is shown again — exactly as if the user had scrolled there.
const _libMore81 = libMore;
libMore = function () {
  const e = document.getElementById("library");
  if (e && !e.getClientRects().length) return void PERF81.libSkip++;
  return _libMore81.apply(this, arguments);
};
const libResume81 = () => {
  const e = document.getElementById("library");
  libMore.list &&
    libMore.n < libMore.list.length &&
    e &&
    e.getClientRects().length &&
    (PERF81.libResume++, libMore());
};
if ("function" == typeof ResizeObserver) {
  const e = document.getElementById("library"),
    t = document.getElementById("v-library");
  let s = 0;
  const ro = new ResizeObserver(() => {
    s || (s = requestAnimationFrame(() => ((s = 0), libResume81())));
  });
  (e && ro.observe(e), t && ro.observe(t));
}
const _show81 = show;
((show = function () {
  const e = _show81.apply(this, arguments);
  return (setTimeout(libResume81, 0), e);
}),
  (window.show = show));

// 2) Pending "save soon" timers are written out when the app is hidden or closed, so a song's play count
// can't be lost in the 2 s window. Registered last, so it also runs after every other pagehide saver.
function flushAll81() {
  try {
    "undefined" != typeof saveLibT && saveLibT && (clearTimeout(saveLibT), (saveLibT = null), saveLib());
  } catch (e) {}
  flushSaves81();
  try {
    store.flush && store.flush();
  } catch (e) {}
}
(addEventListener("pagehide", flushAll81),
  addEventListener("beforeunload", flushAll81),
  document.addEventListener("freeze", flushAll81),
  document.addEventListener("visibilitychange", () => {
    document.hidden && flushAll81();
  }));
// Back on Home closes the app (Native.exit): write pending data first.
const _back81 = window.handleBack;
window.handleBack = function () {
  return ("home" === curView && flushAll81(), _back81.apply(this, arguments));
};

// 3) While the full player is open, settled and opaque over the whole window, the app UI and the
// animated background underneath are invisible: pause their CSS animations (style.css: body.fullcov81)
// so the device composites only what is on screen. Un-paused the moment the player starts to close.
function cover81() {
  const f = document.getElementById("full");
  let on = !1;
  if (f && f.classList.contains("open")) {
    const r = f.getBoundingClientRect(),
      cs = getComputedStyle(f),
      m = cs.backgroundColor.match(/rgba?\(([^)]+)\)/),
      al = m ? (null == m[1].split(",")[3] ? 1 : +m[1].split(",")[3]) : 0;
    on =
      r.left <= 1 &&
      r.top <= 1 &&
      r.right >= innerWidth - 1 &&
      r.bottom >= innerHeight - 1 &&
      "hidden" !== cs.visibility &&
      +cs.opacity >= 0.99 &&
      al >= 0.99;
  }
  document.body.classList.toggle("fullcov81", on);
}
(() => {
  const f = document.getElementById("full");
  if (!f || "function" != typeof MutationObserver) return;
  let t = 0,
    was = f.classList.contains("open");
  (new MutationObserver(() => {
    const o = f.classList.contains("open");
    o !== was &&
      ((was = o),
      clearTimeout(t),
      o ? (t = setTimeout(cover81, 700)) : document.body.classList.remove("fullcov81"));
  }).observe(f, { attributes: !0, attributeFilter: ["class"] }),
    f.addEventListener("transitionend", (e) => {
      e.target === f && f.classList.contains("open") && cover81();
    }),
    addEventListener("resize", () => {
      f.classList.contains("open") && (clearTimeout(t), (t = setTimeout(cover81, 300)));
    }));
})();
window.PERF81 = PERF81;
