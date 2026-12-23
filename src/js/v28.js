const DG28 = { lastCmd: "", lastCmdAt: 0, hb: null, hiddenAt: 0, lastBeat: 0 },
  st28 = () => {
    const e = P.cur;
    return (
      (e
        ? "“" + String(e.title || "").slice(0, 30) + "” " + (audio.currentTime || 0).toFixed(1) + "s"
        : "nothing") + (document.hidden ? " [background]" : " [on screen]")
    );
  };
function bg28(...e) {
  log("BG", ...e);
}
if (hasNative && !window.DESKTOP) {
  (bg28(
    "start · Android API",
    (() => {
      try {
        return Native.sdk();
      } catch (e) {
        return "?";
      }
    })(),
    "· WebView",
    (navigator.userAgent.match(/Chrome\/([\d.]+)/) || [])[1] || "?",
    "· streams",
    !1 === prefs.streamFx ? "direct" : "through effects",
    "· battery",
    "function" == typeof batteryOk26 && batteryOk26() ? "unrestricted" : "restricted",
  ),
    document.addEventListener("visibilitychange", () => {
      document.hidden
        ? ((DG28.hiddenAt = Date.now()),
          bg28("app hidden ·", st28(), audio.paused ? "(paused)" : "(playing)"))
        : bg28(
            "app visible again after",
            Math.round((Date.now() - DG28.hiddenAt) / 1e3) + "s ·",
            st28(),
            audio.paused ? "(paused)" : "(playing)",
            "· last heartbeat",
            DG28.lastBeat ? Math.round((Date.now() - DG28.lastBeat) / 1e3) + "s ago" : "none",
          );
    }));
  const e = window.mediaCmd;
  ((window.mediaCmd = (t) => {
    const n = String(t || "");
    return (
      (/^(seek:|focus:)/.test(n) && !/^focus:/.test(n)) ||
        ((DG28.lastCmd = n.slice(0, 40)),
        (DG28.lastCmdAt = Date.now()),
        (document.hidden || /^(pause|stop|close|toggle|focus)/.test(n)) &&
          bg28("command from the phone:", n.slice(0, 40), "·", st28())),
      e(t)
    );
  }),
    audio.addEventListener("pause", () => {
      const e = audio.duration,
        t = audio.currentTime || 0,
        n =
          Date.now() - DG28.lastCmdAt < 1500
            ? "command “" + DG28.lastCmd + "”"
            : "undefined" != typeof BG26 && Date.now() - BG26.userAt < 2500
              ? "you"
              : e && isFinite(e) && t >= e - 0.6
                ? "song ended"
                : P.sleepEnd && Date.now() >= P.sleepEnd - 8e3
                  ? "sleep timer"
                  : "NOT from Tunebox (Android / WebView)";
      (document.hidden || /NOT/.test(n)) &&
        bg28(
          "paused ·",
          n,
          "·",
          st28(),
          "· network",
          !1 === navigator.onLine ? "offline" : "online",
          "· vol " + (+audio.volume).toFixed(3),
          "function" == typeof audioState26 ? "· " + JSON.stringify(audioState26()) : "",
        );
    }),
    ["error", "stalled", "waiting", "emptied", "suspend"].forEach((e) =>
      audio.addEventListener(e, () => {
        document.hidden && "suspend" !== e && bg28("player:", e, "·", st28());
      }),
    ),
    audio.addEventListener("playing", () => {
      document.hidden && bg28("playing ·", st28());
    }),
    setInterval(() => {
      document.hidden &&
        !audio.paused &&
        ((DG28.lastBeat = Date.now()),
        (!DG28.hb || Date.now() - DG28.hb > 55e3) && ((DG28.hb = Date.now()), bg28("heartbeat ·", st28())));
    }, 5e3));
}
