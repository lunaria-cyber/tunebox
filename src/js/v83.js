// v83 — desktop shell + theme/player polish
// Settings category icons: "conn" (Connections, v77) had no ICO path, which rendered <path d="undefined">.
ICO.conn ||
  (ICO.conn =
    "M3.9 12a3.1 3.1 0 013.1-3.1h4V7H7a5 5 0 000 10h4v-1.9H7A3.1 3.1 0 013.9 12zM8 13h8v-2H8v2zm9-6h-4v1.9h4a3.1 3.1 0 010 6.2h-4V17h4a5 5 0 000-10z");
for (const c83 of CATS()) ICO[c83.id] || (ICO[c83.id] = ICO.about);
if ("function" == typeof renderSettings)
  try {
    renderSettings();
  } catch (e) {}

// ---- desktop (Windows EXE) polish ----
const DESK83 = !!window.DESKTOP;
// Wording: on the PC the UI is clicked, not tapped. Exact UI phrases only, so song titles are never touched.
const WORDS83 = [
  ["Tap to open the lyrics", "Click to open the lyrics"],
  ["tap Song info", "click Song info"],
  ["Double-tap the cover to like", "Double-click the cover to like"],
  ["Double-tap cover to like", "Double-click the cover to like"],
  ["double-tap the cover to like a song", "double-click the cover to like a song"],
  ["Tap ♥ on anything you love", "Click ♥ on anything you love"],
  ["tap “Add songs”", "click “Add songs”"],
  ["Search for any song, tap to play", "Search for any song, click to play"],
  ["Search anything, tap to play", "Search anything, click to play"],
  ["Tap a redaction", "Click a redaction"],
  ["tap STABILIZE", "click STABILIZE"],
  ["Tap ⋯ → Download", "Click ⋯ → Download"],
  ["tap ♡ Save", "click ♡ Save"],
  ["and tap Follow", "and click Follow"],
  ["Tap to close", "Click to close"],
  ["tap the DJ card", "click the DJ card"],
  ["tap the style button", "click the style button"],
  ["Tap the DJ button", "Click the DJ button"],
  ["Tap a picture to use it", "Click a picture to use it"],
  ["tap Video in the player", "click Video in the player"],
  ["tap to filter", "click to filter"],
  ["— tap for help", "— click for help"],
  ["Tap to try it", "Click to try it"],
  ["music already on your phone", "music already on this PC"],
];
const WORDRX83 = /[Tt]ap\b|phone/;
function deskWords83(s) {
  if (!s || !WORDRX83.test(s)) return s;
  for (const [a, b] of WORDS83) s.includes(a) && (s = s.split(a).join(b));
  return s;
}
function deskWordsIn83(root) {
  if (!root) return;
  if (3 === root.nodeType) {
    const v = root.nodeValue,
      w = deskWords83(v);
    return void (w !== v && (root.nodeValue = w));
  }
  if (1 !== root.nodeType || /^(INPUT|TEXTAREA|SCRIPT|STYLE)$/.test(root.tagName) || root.isContentEditable) return;
  const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n;
  for (; (n = it.nextNode()); ) {
    const v = n.nodeValue;
    if (!WORDRX83.test(v)) continue;
    const p = n.parentElement;
    if (p && (p.isContentEditable || /^(INPUT|TEXTAREA|SCRIPT|STYLE)$/.test(p.tagName))) continue;
    const w = deskWords83(v);
    w !== v && (n.nodeValue = w);
  }
}
if (DESK83) {
  // first-run tour: the PC copy, not the phone one
  if ("undefined" != typeof TOUR)
    for (const t of TOUR) {
      t[2] = deskWords83(t[2])
        .replace("Downloads and the music already on your phone live in My files", "Downloads and the music on this PC live in My files")
        .replace("Long-press a song to select several", "Right-click a song for its menu");
    }
  deskWordsIn83(document.body);
  new MutationObserver((ms) => {
    for (const m of ms)
      if ("characterData" === m.type) deskWordsIn83(m.target);
      else for (const n of m.addedNodes) deskWordsIn83(n);
  }).observe(document.body, { childList: !0, subtree: !0, characterData: !0 });
}

// Keyboard: the shortcuts a desktop player is expected to have, plus a "?" cheat sheet.
const KEYS83 = [
  ["Space", "Play / pause"],
  ["Ctrl + → / ←", "Next / previous song"],
  ["Shift + → / ←", "Seek 10 seconds forward / back"],
  ["Ctrl + ↑ / ↓", "Volume up / down"],
  ["M", "Mute / unmute"],
  ["Ctrl + L", "Like the current song"],
  ["Ctrl + M", "Mini player on / off"],
  ["Ctrl + F  or  Ctrl + K", "Search"],
  ["F", "Open / close the full-screen player"],
  ["Q", "Queue"],
  ["Esc", "Back · close the player or a menu"],
  ["Right-click a song", "Song menu"],
  ["?", "This list"],
];
function keysSheet83() {
  // v56's own "?" listener (registered earlier, also capture) and this one both fire: open the sheet once
  const sh = document.getElementById("sheet");
  if (sh && sh.classList.contains("show") && sh.querySelector(".keys83")) return;
  openSheet(
    `<div class="h"><div class="meta"><div class="t">Keyboard shortcuts</div><div class="s">Work anywhere outside a text box</div></div></div><div class="keys83">${KEYS83.map(([k, d]) => `<div class="k83"><kbd>${esc(k)}</kbd><span>${esc(d)}</span></div>`).join("")}</div>`,
    () => !1,
  );
}
function seekBy83(s) {
  const t = P.cur;
  if (!t || t.live) return;
  const d = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : t.durSec || 0;
  if (!d) return;
  audio.currentTime = Math.max(0, Math.min(d - 0.5, (audio.currentTime || 0) + s));
  try {
    pushMedia();
  } catch (e) {}
}
function volStep83(up) {
  const v = $("#pbVol7");
  v && v.dispatchEvent(new WheelEvent("wheel", { deltaY: up ? -100 : 100, bubbles: !0, cancelable: !0 }));
}
function keyHandler83(e) {
  const a = document.activeElement,
    typing = a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable),
    tour = document.getElementById("tour");
  if (tour) {
    // first-run tour: Enter/→ next, Esc skip — and nothing else reaches the app underneath
    const b = tour.querySelector('[data-t="' + ("Escape" === e.key ? "skip" : "next") + '"]');
    return void (
      ("Escape" === e.key || "Enter" === e.key || "ArrowRight" === e.key || " " === e.key) &&
      (e.preventDefault(), e.stopImmediatePropagation(), b && b.click())
    );
  }
  if (typing || e.altKey || e.metaKey) return;
  const k = e.key,
    stop = () => (e.preventDefault(), e.stopImmediatePropagation());
  if (e.ctrlKey && !e.shiftKey && ("ArrowUp" === k || "ArrowDown" === k)) return (stop(), volStep83("ArrowUp" === k));
  if (e.shiftKey && !e.ctrlKey && ("ArrowRight" === k || "ArrowLeft" === k)) return (stop(), seekBy83("ArrowRight" === k ? 10 : -10));
  if (e.ctrlKey || e.repeat) return;
  if ("?" === k) return (stop(), keysSheet83());
  if ("m" === k || "M" === k) {
    const b = $("#pbMute7");
    return void (b && (stop(), b.click()));
  }
  if (("f" === k || "F" === k) && P.cur)
    return (stop(), void ($("#full").classList.contains("open") ? closeFull() : openFull()));
  if (("q" === k || "Q" === k) && P.cur) return (stop(), queueSheet());
  // hardware media keys only arrive as key events when the OS media session doesn't take them
  if (!navigator.mediaSession) {
    if ("MediaPlayPause" === k) return (stop(), toggle());
    if ("MediaTrackNext" === k) return (stop(), next());
    if ("MediaTrackPrevious" === k) return (stop(), prev());
  }
}
DESK83 && addEventListener("keydown", keyHandler83, !0);
// v56's "?" cheat sheet (older, shorter list) is replaced by this one, so one key press shows one sheet
"function" == typeof keysSheet56 && ((keysSheet56 = keysSheet83), (window.keysSheet56 = keysSheet83));

// Right-click a song anywhere → its menu (instead of the browser's Back / Reload / Inspect menu)
function ctxTarget83(t) {
  const row = t.closest(".row, .tr7, [data-r]");
  if (row) {
    const b = row.querySelector("[data-menu]");
    if (b) return () => b.click();
    const id = row.dataset.lib || row.dataset.id;
    if (id && "function" == typeof trackById && trackById(id)) return () => songMenu(id);
  }
  const h = t.closest("[data-hplay]");
  if (h && "function" == typeof trackById && trackById(h.dataset.hplay)) return () => songMenu(h.dataset.hplay);
  return null;
}
DESK83 &&
  document.addEventListener("contextmenu", (e) => {
    if (e.defaultPrevented) return;
    const t = e.target;
    if (!(t instanceof Element)) return;
    if (t.closest("input,textarea,select,[contenteditable]") || String(getSelection() || "").trim()) return;
    e.preventDefault();
    const go = ctxTarget83(t);
    go && go();
  });

// Radio (Discover) only rendered from the phone nav button's click handler; the desktop top-bar Radio button,
// back/forward and every other show("discover") opened an empty page.
const _show83 = show;
show = function (t) {
  const r = _show83.apply(this, arguments);
  if ("discover" === t) {
    const o = $("#discOut");
    o && !o.children.length && "function" == typeof renderDiscover && renderDiscover();
  }
  return r;
};
