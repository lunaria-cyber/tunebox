// v82 — phone UI fixes & polish: back-button order, pull-to-close guard + drag feedback,
// scroll memory (library playlist detail, artist/album page stack), retry on failed pages,
// missing Connections icon, Radio tab rendering when opened programmatically.

// Settings → Connections had no icon (ICO.conn undefined → <path d="undefined"> + console error)
"undefined" != typeof ICO &&
  !ICO.conn &&
  (ICO.conn =
    "M3.9 12a3.1 3.1 0 013.1-3.1h4V7H7a5 5 0 000 10h4v-1.9H7A3.1 3.1 0 013.9 12zM8 13h8v-2H8v2zm9-6h-4v1.9h4a3.1 3.1 0 010 6.2h-4V17h4a5 5 0 000-10z");

// ---- pull-to-close guard: a downward swipe only closes the full player when nothing under the
// finger can still scroll up (player body, lyrics, cards). Used by app.js' #full touch handler.
function scrollUpAble82(t, root) {
  for (let e = t; e && 1 === e.nodeType; e = e.parentElement) {
    if (e.scrollTop > 2) {
      const s = getComputedStyle(e).overflowY;
      if ("auto" === s || "scroll" === s || e === root) return !0;
    }
    if (e === root) break;
  }
  return !1;
}
function pullBlocked82(t) {
  const e = document.getElementById("full");
  return !(!e || !t) && (!!t.closest("input,textarea,select,[contenteditable],#seek") || scrollUpAble82(t, e));
}

// visual feedback: the player follows the finger while pulling down
(() => {
  const e = document.getElementById("full");
  if (!e) return;
  let t = null,
    s = 0,
    o = 0,
    l = !1;
  const reset = () => {
    (e.style.removeProperty("transform"), e.style.removeProperty("transition"), (l = !1));
  };
  (e.addEventListener(
    "touchstart",
    (i) => {
      ((t = null),
        e.classList.contains("open") &&
          !document.body.classList.contains("wide") &&
          1 === i.touches.length &&
          !pullBlocked82(i.target) &&
          ((t = i.target), (s = i.touches[0].clientX), (o = i.touches[0].clientY)));
    },
    { passive: !0 },
  ),
    e.addEventListener(
      "touchmove",
      (i) => {
        if (!t) return;
        const n = i.touches[0].clientY - o,
          a = i.touches[0].clientX - s;
        if (!l) {
          if (Math.abs(n) < 10 && Math.abs(a) < 10) return;
          if (n <= 0 || Math.abs(a) > n || e.scrollTop > 2) return void (t = null);
          l = !0;
        }
        ((e.style.transition = "none"), (e.style.transform = `translateY(${Math.max(0, 0.55 * n)}px)`));
      },
      { passive: !0 },
    ),
    ["touchend", "touchcancel"].forEach((i) =>
      e.addEventListener(i, () => ((t = null), l && requestAnimationFrame(reset)), { passive: !0 }),
    ));
})();

// ---- back button: close the lyrics panel before closing the whole player
// (review) …but only when nothing that the older back handlers close first is above it: big video, car mode,
// alarm / hearing test / calibration screens, full-screen visualizer, tour, drive prompt.
function overUp82() {
  const vis = (e) => {
    const t = document.querySelector(e);
    return !!t && "none" !== getComputedStyle(t).display && t.getBoundingClientRect().height > 0;
  };
  const v = document.getElementById("vidWrap"),
    z = document.getElementById("vizFull");
  return !!(
    (v && v.classList.contains("big")) ||
    ("undefined" != typeof car && car && car.on) ||
    vis("#alarmScr") ||
    vis("#hear20") ||
    vis("#cal20") ||
    (z && z.classList.contains("show") && vis("#vizFull")) ||
    vis("#tour") ||
    document.getElementById("drive11")
  );
}
const _back82 = window.handleBack;
window.handleBack = () => {
  const e = (e) => {
    const t = document.querySelector(e);
    return !!t && t.classList.contains("show");
  };
  if (
    !e("#dlg") &&
    !e("#sheet") &&
    $("#full").classList.contains("open") &&
    "undefined" != typeof lyr &&
    lyr.open &&
    !document.getElementById("recap8") &&
    !document.body.classList.contains("wide") &&
    !overUp82()
  )
    return void showLyrics(!1);
  return _back82();
};

// ---- Radio tab: views opened by code (deep links, back, shortcuts) never rendered it
const _show82 = show;
((show = function (e) {
  const t = _show82.apply(this, arguments);
  if ("discover" === e) {
    const e = $("#discOut");
    e && !e.innerHTML.trim() && "function" == typeof renderDiscover && renderDiscover();
  }
  return t;
}),
  (window.show = show));

// ---- library: keep the list's scroll position when a playlist is opened and closed again
const PLS82 = { open: null, top: 0 };
function plScroll82(e) {
  const t = $("#v-library");
  if (!t || "undefined" == typeof openPl) return;
  const s = openPl || null;
  if (e) s && !PLS82.open && (PLS82.top = t.scrollTop);
  else if (!s && PLS82.open) {
    const e = PLS82.top;
    requestAnimationFrame(() => {
      openPl || (t.scrollTop = e);
    });
  }
  e || (PLS82.open = s);
}
const _renderPlaylists82 = renderPlaylists,
  _renderLibrary82 = renderLibrary;
((renderPlaylists = function () {
  plScroll82(!0);
  const e = _renderPlaylists82.apply(this, arguments);
  return (plScroll82(!1), e);
}),
  (renderLibrary = function () {
    plScroll82(!0);
    const e = _renderLibrary82.apply(this, arguments);
    return (plScroll82(!1), e);
  }));

// ---- artist/album/playlist pages: remember scroll per level, offer Retry when loading failed
const PGS82 = { tops: [], want: null };
const _pagePush82 = pagePush,
  _pageBack82 = pageBack,
  _pageOpen82 = pageOpen;
((pagePush = function () {
  const e = $("#pageBody");
  return (
    pageStack.length && e && (PGS82.tops[pageStack.length - 1] = e.scrollTop),
    (PGS82.want = null),
    _pagePush82.apply(this, arguments)
  );
}),
  (pageBack = function () {
    const e = pageStack.length - 2;
    return ((PGS82.want = e >= 0 ? PGS82.tops[e] || 0 : null), _pageBack82.apply(this, arguments));
  }),
  (pageOpen = function (e, t) {
    const s = "string" == typeof t && /<div class="empty"><div class="big">Couldn't load/.test(t) && !/data-retry82/.test(t);
    s &&
      (t = t.replace(
        /<\/div>$/,
        '<br><br><button class="btn ghost small" data-retry82="1">Retry</button></div>',
      ));
    const o = _pageOpen82.apply(this, [e, t].concat([].slice.call(arguments, 2)));
    if (null != PGS82.want && t !== loadingHTML) {
      const e = PGS82.want;
      ((PGS82.want = null),
        requestAnimationFrame(() => {
          $("#pageBody").scrollTop = e;
        }));
    }
    return o;
  }),
  ($("#pageBack").onclick = () => pageBack()),
  $("#pageBody").addEventListener(
    "click",
    (e) => {
      e.target.closest("[data-retry82]") &&
        (e.stopImmediatePropagation(), pageStack.length && pageStack[pageStack.length - 1]());
    },
    !0,
  ));
