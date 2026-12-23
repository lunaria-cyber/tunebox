const BG26 = { userAt: 0, resumes: [], trouble: !1, lastState: "" },
  bgNative26 = () => hasNative && !window.DESKTOP;
function batteryOk26() {
  try {
    return !bgNative26() || !Native.batteryOk || Native.batteryOk();
  } catch (e) {
    return !0;
  }
}
function audioState26() {
  try {
    const e = String(Native.audioState ? Native.audioState() : "").split(",");
    return { mode: +e[0] || 0, other: "true" === e[1], fg: "false" !== e[2] };
  } catch (e) {
    return { mode: 0, other: !1, fg: !0 };
  }
}
const markUser26 = () => {
    BG26.userAt = Date.now();
  },
  _toggle26 = toggle;
((toggle = function () {
  return (audio.paused || markUser26(), _toggle26.apply(this, arguments));
}),
  (window.toggle = toggle));
const _mediaCmd26 = window.mediaCmd;
if (
  ((window.mediaCmd = (e) => (/^(pause|stop|close|toggle)$/.test(String(e)) && markUser26(), _mediaCmd26(e))),
  "function" == typeof setDriving11)
) {
  const e = setDriving11;
  setDriving11 = function (t) {
    return (t || markUser26(), e.apply(this, arguments));
  };
}
function tryResume26(e) {
  if (!audio.paused || !document.hidden || P.closed || Date.now() - BG26.userAt < 2500) return;
  const t = audioState26();
  if (0 !== t.mode) return void (e < 600 && setTimeout(() => tryResume26(e + 1), 3e3));
  const a = "undefined" != typeof ENG && ENG.anyPlaying;
  if (t.other && !a && 0 === e) return void setTimeout(() => tryResume26(1), 1500);
  if (t.other && !a) return void log("background pause: another app is playing — not resuming");
  if (audio.volume < 0.004)
    try {
      audio.volume = 0.004;
    } catch (e) {}
  const o = Date.now();
  return (
    (BG26.resumes = BG26.resumes.filter((e) => o - e < 6e5)),
    BG26.resumes.length >= 6
      ? ((BG26.trouble = !0), void log("background pause keeps happening — stopped retrying"))
      : (BG26.resumes.push(o),
        audio.readyState < 2 && P.cur && !P.cur.file
          ? (log("background pause: reloading the stream"), void loadCur(!0))
          : void audio.play().then(
              () => log("background pause: resumed"),
              (t) => {
                (log("background resume failed:", t.message),
                  e < 3 && setTimeout(() => tryResume26(e + 1), 2e3));
              },
            ))
  );
}
function bgSheet26(e) {
  openSheet(
    `<div class="bg26"><h3>Keep music playing with the screen off</h3>\n    <p>${e || "Your phone's battery saver can pause apps in the background."} Let Tunebox run without battery restrictions so the music never stops on its own.</p>\n    <p class="dim">On the next screen choose <b>Allow</b>. On Samsung, also check Settings → Battery → Background usage limits → make sure Tunebox isn't in “Sleeping apps”.</p>\n    <button class="btn" data-o="allow">Allow background playback</button><button class="btn ghost" data-o="later">Not now</button></div>`,
    (e) => {
      if ("allow" === e) {
        try {
          Native.askBattery();
        } catch (e) {}
        save("bat26", Date.now());
      }
      return ("later" === e && save("bat26", Date.now()), !1);
    },
  );
}
(document.addEventListener(
  "click",
  (e) => {
    e.target.closest("#playBtn, .d11pp, [data-d11='toggle']") && markUser26();
  },
  !0,
),
  audio.addEventListener("pause", () => {
    if (!bgNative26() || !document.hidden || P.closed || !P.cur) return;
    if (Date.now() - BG26.userAt < 2500) return;
    if ("function" == typeof inHandoff24 && inHandoff24()) return;
    const e = audio.duration,
      t = audio.currentTime || 0;
    if (e && isFinite(e) && t >= e - 0.6) return;
    if (P.sleepEnd && Date.now() >= P.sleepEnd - 8e3) return;
    if ("undefined" != typeof JAM17 && "guest" === JAM17.role) return;
    const a = audioState26();
    (log(
      "background pause at",
      t.toFixed(1) + "s of",
      P.cur.title,
      "· audio mode",
      a.mode,
      "· other music",
      a.other,
      "· service",
      a.fg ? "ok" : "NOT foreground",
      "· battery",
      batteryOk26() ? "unrestricted" : "restricted",
    ),
      (a.fg && batteryOk26()) || (BG26.trouble = !0),
      setTimeout(() => tryResume26(0), t < 3 ? 250 : 1200));
  }),
  setInterval(() => {
    if (!bgNative26() || audio.paused || !P.cur) return;
    const e = audioState26(),
      t = e.fg ? "ok" : "bad";
    if (t !== BG26.lastState && ((BG26.lastState = t), !e.fg)) {
      ((BG26.trouble = !0), log("playing, but the background service isn't in the foreground"));
      try {
        pushMedia();
      } catch (e) {}
    }
  }, 15e3),
  document.addEventListener("visibilitychange", () => {
    !document.hidden &&
      BG26.trouble &&
      bgNative26() &&
      ((BG26.trouble = !1),
      batteryOk26() ||
        setTimeout(() => bgSheet26("Tunebox noticed the music was paused while the phone was asleep."), 600));
  }));
const _ITEMS26 = ITEMS;
ITEMS = function () {
  const e = _ITEMS26();
  if (!bgNative26()) return e;
  const t = e.findIndex((e) => "endless" === e.id);
  return (
    e.splice(t >= 0 ? t + 1 : e.length, 0, {
      cat: "play",
      id: "bgPlay26",
      type: "button",
      title: "Background playback",
      desc: () =>
        batteryOk26()
          ? "Allowed — music keeps playing with the screen off ✓"
          : "Restricted by battery saver — music may stop with the screen off",
      get btn() {
        return batteryOk26() ? "Check" : "Fix";
      },
      run: () => {
        batteryOk26() ? toast("Background playback is allowed ✓") : bgSheet26();
      },
      kw: "battery screen off background stops sleep samsung",
    }),
    e
  );
};
