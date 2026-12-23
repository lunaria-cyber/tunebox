Object.assign(
  prefs,
  Object.assign(
    {
      likeStyle: "heart",
      likeEmoji: "💖",
      likeColor: "theme",
      likeColorCustom: "#ff3d7f",
      likeAnim: "burst",
      likeHaptic: "light",
      likeSound: !1,
      likeToast: !0,
      likeDj: !0,
      likeAddPl: "",
      likeNotif: !0,
      likeRows: !0,
      dislikeBtn: !0,
      dislikeNotif: !0,
    },
    load("prefs", {}),
  ),
);
const LIKE10 = {
    heart: {
      n: "Heart",
      on: "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z",
      off: "M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z",
      glyph: "♥",
      added: "Added to Liked Songs",
      removed: "Removed from Liked Songs",
    },
    star: {
      n: "Star",
      on: "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
      off: "M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z",
      glyph: "★",
      added: "Starred",
      removed: "Unstarred",
    },
    thumb: {
      n: "Thumbs up",
      on: "M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z",
      off: "M9 21h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.58 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2zM9 9l4.34-4.34L12 10h9v2l-3 7H9V9zM1 9h4v12H1z",
      glyph: "👍",
      added: "Liked",
      removed: "Like removed",
    },
    fire: {
      n: "Fire",
      on: "M19.48 12.35c-1.57-4.08-7.16-4.3-5.81-10.23.1-.44-.37-.78-.75-.55C9.29 3.71 6.68 8 8.87 13.62c.18.46-.36.89-.75.59-1.81-1.37-2-3.34-1.84-4.75.06-.52-.62-.77-.91-.34C4.69 10.16 4 11.84 4 14.37c.38 5.6 5.11 7.32 6.81 7.54 2.43.31 5.06-.14 6.95-1.87 2.08-1.93 2.84-5.01 1.72-7.69z",
      off: "M12 23c-4.97 0-8-3.58-8-8.5 0-3.15 1.37-5.42 2.7-6.84.4-.43 1.1-.13 1.06.45-.08 1.2.11 2.6 1.24 3.66C8.4 6.6 10.6 3.4 13.35 1.6c.4-.26.92.07.86.54-.44 3.38 1.2 5.06 2.8 6.86C18.65 10.85 20 12.6 20 15c0 4.42-3.58 8-8 8zm-5.3-11.8C6.26 12.2 6 13.32 6 14.5 6 18.3 8.5 21 12 21c3.31 0 6-2.69 6-6 0-1.73-.95-3.04-2.47-4.73-1.27-1.42-2.83-3.16-3.06-5.9-1.66 1.66-2.6 3.9-2.19 6.18.08.47-.4.83-.83.62-1.33-.65-2.24-1.6-2.75-2.97z",
      glyph: "🔥",
      added: "🔥 Added to your fire list",
      removed: "Removed",
    },
    bookmark: {
      n: "Bookmark",
      on: "M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2z",
      off: "M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2zm0 15l-5-2.18L7 18V5h10v13z",
      glyph: "🔖",
      added: "Saved",
      removed: "Unsaved",
    },
    check: {
      n: "Add / check",
      on: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z",
      off: "M13 7h-2v4H7v2h4v4h2v-4h4v-2h-4V7zm-1-5C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z",
      glyph: "✓",
      added: "Added to your library",
      removed: "Removed from your library",
    },
    emoji: { n: "Any emoji", glyph: "", added: "Added", removed: "Removed" },
  },
  THUMBDOWN10 =
    "M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.47-.14.73v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L9.83 23l6.59-6.59c.36-.36.58-.86.58-1.41V5c0-1.1-.9-2-2-2zm4 0v12h4V3h-4z",
  LIKECOL10 = {
    theme: "",
    pink: "#ff3d7f",
    red: "#ff2d55",
    gold: "#ffc53d",
    green: "#2ee07a",
    blue: "#3da8ff",
    purple: "#a56bff",
    white: "#ffffff",
  },
  likeDef10 = () => LIKE10[prefs.likeStyle] || LIKE10.heart,
  likeEmoji10 = () => (String(prefs.likeEmoji || "💖").trim() || "💖").slice(0, 8),
  likeColor10 = () =>
    "custom" === prefs.likeColor
      ? prefs.likeColorCustom || "#ff3d7f"
      : "theme" === prefs.likeColor
        ? ""
        : LIKECOL10[prefs.likeColor] || "";
function likeIcon10(e, t) {
  if ("emoji" === prefs.likeStyle)
    return `<span class="lkemo10 ${e ? "on" : ""} ${t || ""}">${esc(likeEmoji10())}</span>`;
  const i = likeDef10();
  return `<svg class="i ${t || ""}" viewBox="0 0 24 24"><path d="${e ? i.on : i.off}"/></svg>`;
}
function applyLikeStyle10() {
  const e = likeDef10(),
    t = likeColor10(),
    i = document.body;
  ((i.dataset.likestyle = prefs.likeStyle),
    t ? i.style.setProperty("--like", t) : i.style.removeProperty("--like"),
    i.style.setProperty(
      "--like-glyph",
      JSON.stringify("emoji" === prefs.likeStyle ? likeEmoji10() : e.glyph),
    ),
    i.classList.toggle("nolkrows10", !prefs.likeRows),
    "undefined" != typeof IC7 && "emoji" !== prefs.likeStyle && ((IC7.heart = e.on), (IC7.heartO = e.off)),
    refreshLikeButtons10());
  try {
    hasNative &&
      Native.mediaLikeStyle &&
      Native.mediaLikeStyle(
        prefs.likeNotif ? "ic_" + ("emoji" === prefs.likeStyle ? "heart" : prefs.likeStyle) + "_on" : "none",
        prefs.likeNotif ? "ic_" + ("emoji" === prefs.likeStyle ? "heart" : prefs.likeStyle) + "_off" : "none",
        !!prefs.dislikeNotif,
      );
  } catch (e) {}
  "function" == typeof pushMedia && P.cur && pushMedia();
}
function refreshLikeButtons10() {
  const e = P.cur,
    t = !(!e || e.live || !liked.has(e.id)),
    i = $("#likeBtn");
  (!i ||
    (e && e.live) ||
    ((i.innerHTML = likeIcon10(t)),
    i.classList.toggle("on", t),
    i.setAttribute("aria-label", t ? "Unlike" : "Like")),
    ["#pbLike7", "#npLike7"].forEach((i) => {
      const o = $(i);
      o && e && !e.live && ((o.innerHTML = likeIcon10(t)), o.classList.toggle("on", t));
    }));
  const o = $("#dislike10");
  o &&
    (o.style.display =
      prefs.dislikeBtn && e && !e.live && !e.direct && isSongId(e.altOf || e.id) ? "" : "none");
}
const _onPlayerUI10 = onPlayerUI;
function dislike10() {
  const e = P.cur;
  if (!e || e.live || e.direct) return;
  const t = e.altOf || e.id;
  ((djTaste.skipIds[t] = Math.max(2, djTaste.skipIds[t] || 0)), saveTaste());
  const i = "function" == typeof recArtist8 ? recArtist8(e) : "";
  (i && ((djTaste.skipA[i] = (djTaste.skipA[i] || 0) + 1), saveTaste()),
    liked.has(t) && (liked.delete(t), saveLiked()),
    toast("Not for you — skipped, and it won't come back in mixes", 2600),
    haptic10("light"),
    next(!1));
}
function haptic10(e) {
  if (!prefs.haptics && "force" !== e) return;
  const t = "force" === e ? "light" : prefs.likeHaptic;
  if ("off" !== t)
    try {
      navigator.vibrate &&
        navigator.vibrate("strong" === t ? [0, 35, 45, 35] : "double" === t ? [0, 15, 60, 15] : 15);
    } catch (e) {}
}
((onPlayerUI = function (e) {
  const t = _onPlayerUI10.apply(this, arguments);
  return (refreshLikeButtons10(), t);
}),
  (() => {
    const e = $("#likeBtn");
    e &&
      !$("#dislike10") &&
      (e.insertAdjacentHTML(
        "beforebegin",
        `<button class="cb" id="dislike10" aria-label="Not for me" title="Not for me — skip and never play in mixes"><svg viewBox="0 0 24 24"><path d="${THUMBDOWN10}"/></svg></button>`,
      ),
      ($("#dislike10").onclick = () => dislike10()));
  })());
let pop10 = null;
function likeSound10() {
  if (prefs.likeSound)
    try {
      pop10 = pop10 || new (window.AudioContext || window.webkitAudioContext)();
      const e = pop10,
        t = e.createOscillator(),
        i = e.createGain(),
        o = e.currentTime;
      ((t.type = "sine"),
        t.frequency.setValueAtTime(660, o),
        t.frequency.exponentialRampToValueAtTime(1320, o + 0.08),
        i.gain.setValueAtTime(1e-4, o),
        i.gain.exponentialRampToValueAtTime(0.18, o + 0.01),
        i.gain.exponentialRampToValueAtTime(1e-4, o + 0.16),
        t.connect(i),
        i.connect(e.destination),
        t.start(o),
        t.stop(o + 0.18));
    } catch (e) {}
}
function likeBurst10(e) {
  const t = prefs.likeAnim;
  if ("none" === t || !e || !e.getBoundingClientRect) return;
  const i = e.getBoundingClientRect();
  if (!i.width) return;
  if (
    (e.classList.remove("lkpop10", "lkpulse10"),
    e.offsetWidth,
    e.classList.add("pulse" === t ? "lkpulse10" : "lkpop10"),
    "pop" === t || "pulse" === t)
  )
    return;
  const o = document.createElement("div");
  ((o.className = "lkfx10"),
    (o.style.left = i.left + i.width / 2 + "px"),
    (o.style.top = i.top + i.height / 2 + "px"));
  const n = likeColor10() || "rgb(var(--c2))",
    l = "confetti" === t ? 18 : "float" === t ? 7 : 10;
  for (let e = 0; e < l; e++) {
    const i = document.createElement("i"),
      s = (2 * Math.PI * e) / l + 0.4 * Math.random(),
      a = "float" === t ? 0 : 28 + 26 * Math.random();
    (i.style.setProperty("--dx", (Math.cos(s) * a).toFixed(1) + "px"),
      i.style.setProperty(
        "--dy",
        ("float" === t ? -(40 + 50 * Math.random()) : Math.sin(s) * a).toFixed(1) + "px",
      ),
      i.style.setProperty("--sx", "float" === t ? (50 * (Math.random() - 0.5)).toFixed(1) + "px" : "0px"),
      i.style.setProperty(
        "--d",
        ("float" === t ? 900 + 500 * Math.random() : 550 + 250 * Math.random()) + "ms",
      ),
      "confetti" === t
        ? ((i.className = "cf10"),
          (i.style.background = ["#ff3d7f", "#ffc53d", "#3da8ff", "#2ee07a", "#a56bff"][e % 5]),
          (i.style.transform = "rotate(" + Math.round(360 * Math.random()) + "deg)"))
        : ((i.className = "float" === t ? "fl10" : "sp10"),
          (i.innerHTML =
            "emoji" === prefs.likeStyle
              ? esc(likeEmoji10())
              : `<svg viewBox="0 0 24 24"><path d="${likeDef10().on}" fill="${n}"/></svg>`)),
      o.appendChild(i));
  }
  (document.body.appendChild(o), setTimeout(() => o.remove(), 1600));
}
const _toggleLike10 = toggleLike;
((toggleLike = function (e) {
  if (!e) return;
  const t = liked.has(e),
    i = likeDef10(),
    o = toast;
  toast = () => {};
  try {
    _toggleLike10.apply(this, arguments);
  } finally {
    toast = o;
  }
  const n = liked.has(e);
  if (n !== t && (prefs.likeToast && toast(n ? i.added : i.removed, 1600), n)) {
    (haptic10(), likeSound10());
    const t = P.cur;
    if (
      (likeBurst10(
        [$("#likeBtn"), $("#pbLike7"), $("#npLike7")].find(
          (i) => i && i.offsetParent && t && (t.id === e || t.altOf === e),
        ) || document.activeElement,
      ),
      prefs.likeAddPl)
    ) {
      const t = playlists.find((e) => e.id === prefs.likeAddPl);
      t && addToPlaylist(t.id, e, !0);
    }
    if (prefs.likeDj && "undefined" != typeof djTaste) {
      const i = trackById(e) || t,
        o = i && "function" == typeof recArtist8 ? recArtist8(i) : "";
      o && ((djTaste.loveA[o] = (djTaste.loveA[o] || 0) + 1), saveTaste());
    }
  }
  refreshLikeButtons10();
}),
  (window.toggleLike = toggleLike));
const _mediaCmd10 = window.mediaCmd;
window.mediaCmd = (e) => ("dislike" === e ? dislike10() : _mediaCmd10(e));
const _CATS10 = CATS,
  _ITEMS10 = ITEMS;
function likePreviewHTML10() {
  const e = likeColor10();
  return `<div class="lkprev10"${e ? ` style="--like:${e}"` : ""}><button class="lkbig10 on" data-lktest10="1" aria-label="Try it">${likeIcon10(!0)}</button><button class="lkbig10" data-lktest10="1" aria-label="Try it">${likeIcon10(!1)}</button><span>Tap to try it</span></div>\n    <div class="lkstyles10">${Object.entries(
    LIKE10,
  )
    .map(
      ([e, t]) =>
        `<button class="lks10 ${prefs.likeStyle === e ? "on" : ""}" data-lks10="${e}">${"emoji" === e ? `<span class="lkemo10 on">${esc(likeEmoji10())}</span>` : `<svg viewBox="0 0 24 24"><path d="${t.on}"/></svg>`}<span>${esc(t.n)}</span></button>`,
    )
    .join("")}</div>`;
}
((CATS = function () {
  const e = _CATS10(),
    t = e.findIndex((e) => "gest" === e.id);
  return (
    e.splice(t < 0 ? e.length : t, 0, {
      id: "like",
      name: "Like button",
      sum: () =>
        likeDef10().n +
        ("emoji" === prefs.likeStyle ? " " + likeEmoji10() : "") +
        " · " +
        {
          burst: "Burst",
          pop: "Pop",
          pulse: "Pulse",
          confetti: "Confetti",
          float: "Float up",
          none: "No animation",
        }[prefs.likeAnim],
    }),
    e
  );
}),
  (ICO.like = LIKE10.heart.on),
  (ITEMS = function () {
    const e = _ITEMS10(),
      ap = () => {
        (applyLikeStyle10(),
          document
            .querySelectorAll('[data-sid="likePrev"]')
            .forEach((e) => (e.innerHTML = likePreviewHTML10())));
      };
    return (
      [
        { sec: "Look" },
        {
          id: "likePrev",
          type: "custom",
          title: "Style",
          kw: "heart star thumbs fire bookmark emoji icon",
          html: likePreviewHTML10,
        },
        {
          id: "likeEmoji",
          type: "text",
          title: "Your emoji",
          ph: "💖",
          desc: "Used when the style is “Any emoji”",
          apply: ap,
          kw: "emoji custom",
        },
        {
          id: "likeColor",
          type: "select",
          title: "Color",
          options: [
            ["theme", "Theme color"],
            ["pink", "Pink"],
            ["red", "Red"],
            ["gold", "Gold"],
            ["green", "Green"],
            ["blue", "Blue"],
            ["purple", "Purple"],
            ["white", "White"],
            ["custom", "Custom…"],
          ],
          apply: ap,
        },
        {
          id: "likeColorCustom",
          type: "text",
          title: "Custom color",
          ph: "#ff3d7f",
          desc: "Any color code, used when Color is Custom",
          apply: ap,
        },
        { sec: "Feel" },
        {
          id: "likeAnim",
          type: "select",
          title: "Animation",
          options: [
            ["burst", "Burst"],
            ["pop", "Pop"],
            ["pulse", "Pulse"],
            ["confetti", "Confetti"],
            ["float", "Float up"],
            ["none", "None"],
          ],
          apply: ap,
        },
        {
          id: "likeHaptic",
          type: "select",
          title: "Vibration",
          options: [
            ["light", "Light tap"],
            ["double", "Double tap"],
            ["strong", "Strong"],
            ["off", "Off"],
          ],
        },
        { id: "likeSound", type: "toggle", title: "Sound", desc: "A soft pop when you like something" },
        {
          id: "likeToast",
          type: "toggle",
          title: "Confirmation message",
          desc: "“Added to Liked Songs” at the bottom",
        },
        { sec: "When you like a song" },
        {
          id: "dlLiked",
          type: "toggle",
          title: "Download it too",
          desc: "Liked songs are saved for offline",
          kw: "offline auto download",
        },
        {
          id: "likeAddPl",
          type: "select",
          title: "Also add it to a playlist",
          get options() {
            return [["", "No"]].concat(playlists.map((e) => [e.id, e.name]));
          },
        },
        {
          id: "likeDj",
          type: "toggle",
          title: "Teach the DJ and mixes",
          desc: "More from artists you like in radio, autoplay and the DJ",
        },
        { sec: "Where it shows" },
        {
          id: "likeNotif",
          type: "toggle",
          title: "In the notification & lock screen",
          desc: "Also in the quick-settings player and Android Auto",
          apply: ap,
        },
        {
          id: "dislikeBtn",
          type: "toggle",
          title: "“Not for me” button in the player",
          desc: "Skips the song and keeps it out of radio, autoplay and the DJ",
          apply: ap,
        },
        {
          id: "dislikeNotif",
          type: "toggle",
          title: "“Not for me” in the media controls",
          desc: "Lock screen, quick settings and Android Auto (Android 13+)",
          apply: ap,
        },
        { id: "likeRows", type: "toggle", title: "Mark liked songs in lists", apply: ap },
        { id: "dblLike", type: "toggle", title: "Double-tap the cover to like", kw: "gesture" },
      ].forEach((t) => e.push(Object.assign({ cat: "like" }, t))),
      e
    );
  }),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-lks10]");
    if (t)
      return (
        (prefs.likeStyle = t.dataset.lks10),
        savePrefs(),
        applyLikeStyle10(),
        document
          .querySelectorAll('[data-sid="likePrev"]')
          .forEach((e) => (e.innerHTML = likePreviewHTML10())),
        void ("emoji" === prefs.likeStyle && toast("Type your emoji below"))
      );
    const i = e.target.closest("[data-lktest10]");
    i &&
      (haptic10("force"),
      likeSound10(),
      likeBurst10(i),
      i.classList.toggle("on"),
      (i.innerHTML = likeIcon10(i.classList.contains("on"))));
  }),
  applyLikeStyle10(),
  Object.assign(
    prefs,
    Object.assign(
      {
        fxWidth: 100,
        fxCrossfeed: 0,
        fxNight: !1,
        fxClarity: 0,
        fxRoom: "off",
        fxRoomAmt: 25,
        fxLoudness: !0,
        trimSilence: !0,
        streamFx: !0,
      },
      load("prefs", {}),
    ),
  ));
const FX10 = { nodes: null },
  irCache10 = {};
function roomIR10(e, t) {
  const i = t + "@" + e.sampleRate;
  if (irCache10[i]) return irCache10[i];
  const o = { room: 0.8, club: 1.5, hall: 2.8 }[t] || 1,
    n = e.sampleRate,
    l = Math.floor(n * o),
    s = e.createBuffer(2, l, n);
  for (let e = 0; e < 2; e++) {
    const i = s.getChannelData(e);
    let o = 1234 + 777 * e;
    const rnd = () => ((o = (16807 * o) % 2147483647), (o / 2147483647) * 2 - 1);
    for (let e = 0; e < l; e++) {
      const o = e / l;
      i[e] = rnd() * Math.pow(1 - o, "hall" === t ? 2.2 : 3.2) * (e < 0.004 * n ? e / (0.004 * n) : 1);
    }
    [0.011, 0.019, 0.027, 0.041].forEach((o, s) => {
      const a = Math.floor(o * n * ("hall" === t ? 2 : 1)) + 37 * e;
      a < l && (i[a] += (0.5 - 0.1 * s) * (e ? -1 : 1));
    });
  }
  return (irCache10[i] = s);
}
function buildFx10(e) {
  const G = (t) => {
      const i = e.createGain();
      return ((i.gain.value = t), i);
    },
    BQ = (t, i, o, n) => {
      const l = e.createBiquadFilter();
      return (
        (l.type = t),
        (l.frequency.value = i),
        null != o && (l.gain.value = o),
        n && (l.Q.value = n),
        l
      );
    },
    t = G(1);
  ((t.channelCount = 2), (t.channelCountMode = "explicit"), (t.channelInterpretation = "speakers"));
  let i = t;
  const o = {},
    n = Math.max(0, Math.min(2, (+prefs.fxWidth || 100) / 100)),
    l = Math.max(0, Math.min(0.6, (+prefs.fxCrossfeed || 0) / 100));
  if (Math.abs(n - 1) > 0.01 || l > 0) {
    const t = e.createChannelSplitter(2),
      o = e.createChannelMerger(2),
      s = (1 + n) / 2,
      a = (1 - n) / 2,
      r = G(s),
      c = G(a),
      d = G(s),
      f = G(a);
    (i.connect(t),
      t.connect(r, 0),
      t.connect(c, 1),
      t.connect(d, 1),
      t.connect(f, 0),
      r.connect(o, 0, 0),
      c.connect(o, 0, 0),
      d.connect(o, 0, 1),
      f.connect(o, 0, 1),
      l > 0 &&
        [
          [1, 0],
          [0, 1],
        ].forEach(([i, n]) => {
          const s = e.createDelay(0.01);
          s.delayTime.value = 28e-5;
          const a = BQ("lowpass", 700),
            r = G(l);
          (t.connect(s, i), s.connect(a), a.connect(r), r.connect(o, 0, n));
        }));
    const p = G(1 / (1 + l));
    (o.connect(p), (i = p));
  }
  if (prefs.fxNight) {
    const t = e.createDynamicsCompressor();
    ((t.threshold.value = -34),
      (t.knee.value = 12),
      (t.ratio.value = 6),
      (t.attack.value = 0.008),
      (t.release.value = 0.25));
    const o = G(1.9);
    (i.connect(t), t.connect(o), (i = o));
  }
  const s = +prefs.fxClarity || 0;
  if (s > 0) {
    const e = BQ("peaking", 3e3, 0.5 * s, 0.9),
      t = BQ("highshelf", 7500, s);
    (i.connect(e), e.connect(t), (i = t));
  }
  if (prefs.fxRoom && "off" !== prefs.fxRoom) {
    const t = e.createConvolver();
    t.buffer = roomIR10(e, prefs.fxRoom);
    const o = G(Math.max(0, Math.min(0.6, (+prefs.fxRoomAmt || 25) / 100))),
      n = G(1),
      l = G(1);
    (i.connect(n), i.connect(t), t.connect(o), n.connect(l), o.connect(l), (i = l));
  }
  ((o.lsLow = BQ("lowshelf", 90, 0)),
    (o.lsHigh = BQ("highshelf", 9e3, 0)),
    i.connect(o.lsLow),
    o.lsLow.connect(o.lsHigh),
    (i = o.lsHigh));
  let a = null;
  if ("undefined" != typeof LIM13 && LIM13.ready === e)
    try {
      a = new AudioWorkletNode(e, "tbx-limiter", {
        numberOfInputs: 1,
        numberOfOutputs: 1,
        outputChannelCount: [2],
        channelCount: 2,
        channelCountMode: "explicit",
      });
    } catch (e) {
      a = null;
    }
  return (
    a ||
      ((a = e.createDynamicsCompressor()),
      (a.threshold.value = -1.5),
      (a.knee.value = 0),
      (a.ratio.value = 20),
      (a.attack.value = 0.002),
      (a.release.value = 0.12)),
    (FX10.limiter = a),
    i.connect(a),
    (FX10.nodes = o),
    loudness10(),
    { input: t, output: a }
  );
}
function loudness10() {
  const e = FX10.nodes;
  if (!e || !e.lsLow) return;
  const t = Math.max(0, Math.min(1, ENG.vol)),
    i = prefs.fxLoudness ? Math.max(0, (0.8 - t) / 0.8) : 0;
  try {
    const t = ENG.ctx.currentTime;
    (e.lsLow.gain.setTargetAtTime(9 * i, t, 0.1), e.lsHigh.gain.setTargetAtTime(3.5 * i, t, 0.1));
  } catch (e) {}
}
const applyFx10 = () => {
  !ENG.setPost((e) => ("function" == typeof window.fxWrap ? window.fxWrap(e, buildFx10) : buildFx10(e))) &&
    prefs.engine;
};
applyFx10();
const _setVol10 = ENG.setVol.bind(ENG);
ENG.setVol = (e) => {
  (_setVol10(e), loudness10());
};
const RT10 = { id: null, silent: 0, lastT: 0, warned: !1 };
setInterval(() => {
  if (
    !hasNative ||
    window.DESKTOP ||
    !ENG.enhanced ||
    !ENG.streamRouted ||
    !ENG.isStream ||
    audio.paused ||
    !P.cur ||
    P.cur.live
  )
    return void (RT10.silent = 0);
  RT10.id !== P.cur.id && ((RT10.id = P.cur.id), (RT10.silent = 0), (RT10.lastT = 0));
  const e = audio.currentTime || 0;
  e < 2 || e - RT10.lastT < 1
    ? (RT10.lastT = e)
    : ((RT10.lastT = e),
      (RT10.silent = ENG.isSilent() ? RT10.silent + 1 : 0),
      RT10.silent >= 4 &&
        ((RT10.silent = 0),
        ENG.unrouteStreams() &&
          !RT10.warned &&
          ((RT10.warned = !0),
          toast("Effects for streams aren't supported on this phone — playing them normally", 4e3))));
}, 3e3);
const TR10 = { buf: null, quietSince: 0, id: null, heard: 0, lastC: 0 };
audio.addEventListener("timeupdate", () => {
  const e = P.cur;
  if (
    !prefs.trimSilence ||
    !e ||
    e.live ||
    e.podcast ||
    e.direct ||
    2 === prefs.repeat ||
    !ENG.enhanced ||
    audio.paused
  )
    return void (TR10.quietSince = 0);
  if (
    (TR10.id !== e.id && ((TR10.id = e.id), (TR10.quietSince = 0), (TR10.heard = 0), (TR10.lastC = 0)),
    ENG.isStream && !ENG.streamRouted)
  )
    return void (TR10.quietSince = 0);
  if (!ENG.ctx || "running" !== ENG.ctx.state || P.xfading) return void (TR10.quietSince = 0);
  const t = audio.currentTime || 0,
    i = audio.duration,
    o = t - TR10.lastC;
  TR10.lastC = t;
  const n = ENG.levelMs ? ENG.levelMs() : null;
  null != n &&
    (n > 1e-5 && o > 0 && TR10.heard++,
    !i || !isFinite(i) || i < 60 || t < 30 || i - t > 25 || i - t < 0.8
      ? (TR10.quietSince = 0)
      : !(TR10.heard < 20) && o > 0 && n < 1e-7
        ? TR10.quietSince
          ? t - TR10.quietSince > 3 &&
            ((TR10.quietSince = 0),
            log("skipping", Math.round(i - t), "s of silence at the end of", e.title),
            next(!0))
          : (TR10.quietSince = t)
        : (TR10.quietSince = 0));
});
const _ITEMS10b = ITEMS;
ITEMS = function () {
  const e = _ITEMS10b(),
    t = (() => {
      let t = -1;
      return (
        e.forEach((e, i) => {
          "audio" === e.cat && (t = i);
        }),
        t + 1
      );
    })(),
    ap = () => applyFx10(),
    need = (e) => e + ("enhanced" === prefs.engine ? "" : " · needs Enhanced audio");
  return (
    e.splice(
      t,
      0,
      ...[
        { sec: "Effects" },
        {
          id: "fxWidth",
          type: "slider",
          title: "Stereo width",
          desc: () => need("100% = as recorded · lower is narrower, higher is wider"),
          min: 0,
          max: 200,
          step: 10,
          fmt: (e) => (100 === +e ? "Normal" : e + "%"),
          apply: ap,
          kw: "spatial wide 3d",
        },
        {
          id: "fxCrossfeed",
          type: "slider",
          title: "Headphone crossfeed",
          desc: () =>
            need(
              "Blends a little of each side into the other ear, like speakers in a room — less fatigue on headphones",
            ),
          min: 0,
          max: 60,
          step: 5,
          fmt: (e) => (+e ? e + "%" : "Off"),
          apply: ap,
          kw: "headphones bs2b",
        },
        {
          id: "fxClarity",
          type: "slider",
          title: "Clarity",
          desc: () => need("Brings vocals and detail forward"),
          min: 0,
          max: 6,
          step: 1,
          fmt: (e) => (+e ? "+" + e + " dB" : "Off"),
          apply: ap,
          kw: "treble presence vocals",
        },
        {
          id: "fxRoom",
          type: "select",
          title: "Room ambience",
          desc: () => need("A touch of space around the music"),
          options: [
            ["off", "Off"],
            ["room", "Small room"],
            ["club", "Club"],
            ["hall", "Concert hall"],
          ],
          apply: ap,
          kw: "reverb",
        },
        {
          id: "fxRoomAmt",
          type: "slider",
          title: "Ambience amount",
          min: 5,
          max: 60,
          step: 5,
          fmt: (e) => e + "%",
          apply: ap,
        },
        {
          id: "fxNight",
          type: "toggle",
          title: "Night mode",
          desc: () => need("Quiet parts louder, loud parts softer — easy listening at low volume"),
          apply: ap,
          kw: "dynamic range compression",
        },
        {
          id: "fxLoudness",
          type: "toggle",
          title: "Loudness compensation",
          desc: () => need("Adds back bass and treble as you turn the volume down, like a hi-fi amp"),
          apply: () => loudness10(),
          kw: "bass low volume",
        },
        {
          id: "trimSilence",
          type: "toggle",
          title: "Skip silence between songs",
          desc: "Moves on when a song ends in a long quiet tail",
          kw: "gap",
        },
        {
          id: "streamFx",
          type: "toggle",
          title: "Effects for streamed songs",
          desc: () =>
            window.DESKTOP
              ? "Always on for this PC"
              : "EQ, effects and DJ transitions for songs you stream. Off by default on phones: on some phones (Samsung especially) it makes music stop when the screen is off. Takes effect after reopening Tunebox.",
          apply: (e) => toast("Restart Tunebox to apply"),
          kw: "eq streaming",
        },
        {
          id: "fxInfo",
          type: "custom",
          title: "Safety limiter",
          html: () =>
            '<div class="fxinfo10"><b>Safety limiter is always on</b><span>Big EQ boosts and effects can\'t distort or clip — it looks a few milliseconds ahead and turns peaks down before they happen.</span></div>',
        },
      ].map((e) => Object.assign({ cat: "audio" }, e)),
    ),
    e
  );
};
