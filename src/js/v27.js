(!hasNative ||
  window.DESKTOP ||
  load("direct27", !1) ||
  ((prefs.streamFx = !1),
  savePrefs(),
  save("direct27", !0),
  log("streams now play directly (background playback fix)")),
  (() => {
    if (!hasNative || window.DESKTOP || !1 !== prefs.streamFx) return;
    const fix = () =>
      !ENG.streamRouted || (!audio.paused && ENG.isStream)
        ? !ENG.streamRouted
        : (ENG.unrouteStreams(),
          (prefs.streamFx = !1),
          savePrefs(),
          log("streams switched to direct playback"),
          !0);
    if (!fix()) {
      const e = setInterval(() => {
        fix() && clearInterval(e);
      }, 3e3);
    }
  })());
