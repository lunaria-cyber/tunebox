(load("xfDefault15", !1) ||
  (+prefs.crossfade > 0 || ((prefs.crossfade = 6), savePrefs()), save("xfDefault15", !0)),
  document.addEventListener(
    "input",
    (e) => {
      e.target && "xfR" === e.target.id && save("xfDefault15", !0);
    },
    !0,
  ),
  audio.addEventListener("timeupdate", () => {
    const e = P.cur,
      i = +prefs.crossfade || 0;
    if (
      !e ||
      !(i > 0) ||
      P.xfading ||
      audio.paused ||
      e.live ||
      e.direct ||
      2 === prefs.repeat ||
      P.sleepEnd ||
      P.scanner
    )
      return;
    const t = audio.currentTime || 0,
      n = audio.duration;
    if (!n || !isFinite(n) || n < 2 * i + 5) return;
    const d = n - t;
    if (d > i || d < 0.3) return;
    const r = P.queue[P.idx + 1] || (1 === prefs.repeat && P.queue.length > 1 ? P.queue[0] : null);
    if (!r || r.live || r.direct) return;
    const a = r.file ? r : inLib(r.id);
    ((a && a.file) || (isSongId(r.id) && cachedStream(r.id))) &&
      ((P.xfading = !0), next(!1, Math.max(0.5, d)));
  }),
  audio.addEventListener("timeupdate", () => {
    const e = P.cur,
      i = +prefs.crossfade || 0;
    if (!e || !(i > 0) || e.live) return;
    const t = audio.currentTime || 0,
      n = audio.duration;
    if (!n || !isFinite(n) || n - t > i + 30) return;
    const d = P.queue[P.idx + 1];
    !d ||
      d.file ||
      inLib(d.id) ||
      !isSongId(d.id) ||
      cachedStream(d.id) ||
      STR8.prefetched === d.id ||
      ((STR8.prefetched = d.id), fastStream(d.id, []).catch(() => {}));
  }));
const _next15 = next;
((next = function (e, i, ...t) {
  if (!(i > 0 && ENG.holding && P.cur && ENG.holding !== P.cur)) return _next15.call(this, e, i, ...t);
  P.xfading = !1;
}),
  (window.next = next));
