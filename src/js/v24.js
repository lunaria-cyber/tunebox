const HO24 = { loading: 0, endedAt: 0, repush: null, preRadio: null };
function inHandoff24() {
  if (P.closed || !P.cur) return !1;
  if (HO24.loading > 0) return !0;
  if (Date.now() - HO24.endedAt < 3e3) return !0;
  const t = audio.duration,
    e = audio.currentTime || 0;
  return audio.paused && t && isFinite(t) && e >= t - 0.4;
}
function repush24(t) {
  (clearTimeout(HO24.repush),
    (HO24.repush = setTimeout(() => {
      try {
        pushMedia();
      } catch (t) {}
    }, t)));
}
const _pushMedia24 = pushMedia;
((pushMedia = function () {
  if (hasNative && !window.DESKTOP && audio.paused && P.cur && inHandoff24()) {
    const t = P.cur,
      e = t.thumb && t.thumb.startsWith("file://") ? t.thumb.slice(7).split("?")[0] : "";
    try {
      Native.media(
        t.title || "",
        t.artist || "",
        e,
        !0,
        Math.round(1e3 * (audio.currentTime || 0)),
        t.live || !isFinite(audio.duration || 0) ? 0 : Math.round(1e3 * (audio.duration || t.durSec || 0)),
      );
    } catch (t) {}
    return void repush24(3200);
  }
  return _pushMedia24.apply(this, arguments);
}),
  (window.pushMedia = pushMedia),
  audio.addEventListener("ended", () => {
    HO24.endedAt = Date.now();
  }));
const _loadCur24 = loadCur;
loadCur = async function () {
  HO24.loading++;
  try {
    return await _loadCur24.apply(this, arguments);
  } finally {
    ((HO24.loading = Math.max(0, HO24.loading - 1)), repush24(600));
  }
};
const _startRadio24 = startRadio;
function wantsAutoplay24(t) {
  return (
    prefs.autoplay &&
    t &&
    0 === prefs.repeat &&
    P.idx + 1 >= P.queue.length &&
    !P.scanner &&
    !P.radio &&
    !t.live &&
    !t.direct &&
    !t.loop &&
    !t.podcast &&
    /^[A-Za-z0-9_-]{11}$/.test(t.id) &&
    !("undefined" != typeof JAM17 && "guest" === JAM17.role)
  );
}
((startRadio = async function () {
  HO24.loading++;
  try {
    return await _startRadio24.apply(this, arguments);
  } finally {
    ((HO24.loading = Math.max(0, HO24.loading - 1)), repush24(600));
  }
}),
  audio.addEventListener("timeupdate", async () => {
    const t = P.cur,
      e = audio.duration,
      i = audio.currentTime || 0;
    if (
      t &&
      e &&
      isFinite(e) &&
      !(e - i > 45) &&
      !audio.paused &&
      HO24.preRadio !== t &&
      wantsAutoplay24(t) &&
      !1 !== navigator.onLine
    ) {
      HO24.preRadio = t;
      try {
        const e = await withTimeout(getRadio(t.id), 15e3, "autoplay");
        if (P.cur !== t || !wantsAutoplay24(t)) return;
        const i = e.items.filter((e) => e.id !== t.id && !P.queue.some((t) => t.id === e.id)).slice(0, 25);
        if (!i.length) return;
        (i.forEach((t) => {
          (P.queue.push(inLib(t.id) || t), P.orig && P.orig.push(t));
        }),
          (P.radio = { seed: t, cont: e.cont, seen: new Set([t.id].concat(i.map((t) => t.id))), busy: !1 }),
          log("autoplay: added", i.length, "songs from", t.title, "before the queue ran out"),
          "function" == typeof pushQueue11 && pushQueue11());
        try {
          updatePlayerUI();
        } catch (t) {}
      } catch (t) {
        (log("autoplay early", t.message), (HO24.preRadio = null));
      }
    }
  }));
