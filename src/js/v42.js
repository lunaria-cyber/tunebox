const FL42 = {
    base: "https://api.flowery.pw/v1",
    voices: null,
    loading: null,
    audio: null,
    cache: load("fltts42", {}),
    fails: 0,
    offUntil: 0,
  },
  UA42 = () =>
    "Tunebox/" + VERSION + " (" + (window.DESKTOP ? "Windows" : "Android") + "; personal music player)";
(null == prefs.ttsEngine && (prefs.ttsEngine = "flowery"), prefs.floweryVoices || (prefs.floweryVoices = {}));
const useFlowery42 = () =>
    "flowery" === prefs.ttsEngine &&
    !1 !== navigator.onLine &&
    Date.now() >= FL42.offUntil &&
    (hasNative || !!window.__floweryTest),
  PGENDER42 = {
    jay: "male",
    nova: "female",
    max: "male",
    sage: "female",
    riya: "female",
    dex: "male",
    luna: "female",
    leo: "male",
    camille: "female",
    lena: "female",
    gio: "male",
  },
  SRC_PREF42 = ["Microsoft", "Azure", "Amazon", "Polly", "Google", "IBM", "Acapela", "TikTok"];
async function voices42(e) {
  if (FL42.voices && !e) return FL42.voices;
  const t = load("flvoices42", null);
  return t && t.at && Date.now() - t.at < 6048e5 && t.list && t.list.length && !e
    ? (FL42.voices = t.list)
    : (FL42.loading ||
        (FL42.loading = (async () => {
          try {
            const e = await withTimeout(
                getJSON(FL42.base + "/tts/voices", { "User-Agent": UA42() }),
                12e3,
                "flowery voices",
              ),
              t = (e && (e.voices || e)) || [],
              s = (Array.isArray(t) ? t : [])
                .map((e) => ({
                  id: e.id,
                  name: e.name,
                  g: String(e.gender || "").toLowerCase(),
                  src: e.source || "",
                  lang: String((e.language && (e.language.code || e.language)) || "").replace("_", "-"),
                  ln: (e.language && e.language.name) || "",
                }))
                .filter((e) => e.id && e.name && e.lang);
            if (s.length) {
              FL42.voices = s;
              try {
                save("flvoices42", { at: Date.now(), list: s });
              } catch (e) {}
            }
            return FL42.voices || [];
          } catch (e) {
            return (log("flowery voices", e.message), FL42.voices || (t && t.list) || []);
          } finally {
            FL42.loading = null;
          }
        })()),
      FL42.loading);
}
function voicesForLang42(e) {
  const t = FL42.voices || [],
    s = String(e).toLowerCase(),
    o = s.split("-")[0],
    n = t.filter((e) => e.lang.toLowerCase() === s);
  return n.length ? n : t.filter((e) => e.lang.toLowerCase().split("-")[0] === o);
}
function pickVoice42(e, t) {
  const s = prefs.floweryVoices[e],
    o = voicesForLang42(t.lang);
  if (s && (FL42.voices || []).some((e) => e.id === s)) return s;
  if (!o.length) return null;
  const n = PGENDER42[e] || "",
    i = (o.filter((e) => e.g === n).length ? o.filter((e) => e.g === n) : o).slice().sort((e, t) => {
      const s = SRC_PREF42.findIndex((t) => e.src.includes(t)),
        o = SRC_PREF42.findIndex((e) => t.src.includes(e));
      return (s < 0 ? 99 : s) - (o < 0 ? 99 : o) || e.name.localeCompare(t.name);
    }),
    a = Object.keys(PERSONAS).filter((e) => PERSONAS[e].lang === t.lang && (PGENDER42[e] || "") === n);
  return i[Math.max(0, a.indexOf(e)) % i.length].id;
}
((window.voices42 = voices42), (window.pickVoice42 = pickVoice42));
const ttsDir42 = () => String(musicDir || (hasNative ? Native.musicDir() : "")).replace(/\/+$/, "") + "/.tts";
function hash42(e) {
  let t = 2166136261;
  for (let s = 0; s < e.length; s++) ((t ^= e.charCodeAt(s)), (t = Math.imul(t, 16777619) >>> 0));
  return t.toString(36);
}
async function clip42(e, t, s) {
  const o = hash42(t + "|" + s.toFixed(2) + "|" + e),
    n = FL42.cache[o];
  if (n && hasNative && Native.fileSize(n.path) > 500) return ((n.at = Date.now()), n.path);
  const i = ttsDir42();
  try {
    Native.mkdirs(i);
  } catch (e) {}
  const a = i + "/dj_" + o + ".mp3",
    l =
      FL42.base +
      "/tts?voice=" +
      encodeURIComponent(t) +
      "&text=" +
      encodeURIComponent(e) +
      "&translate=false&silence=0&audio_format=mp3&speed=" +
      s.toFixed(2),
    c = await withTimeout(
      http("GET", l, { "User-Agent": UA42(), Accept: "audio/mpeg" }, "", a),
      15e3,
      "flowery",
    );
  if (429 === c.status) throw ((FL42.offUntil = Date.now() + 6e4), new Error("flowery busy (429)"));
  if (200 !== c.status || !(Native.fileSize(a) > 500)) {
    try {
      Native.deleteFile(a);
    } catch (e) {}
    throw new Error("flowery " + c.status);
  }
  FL42.cache[o] = { path: a, at: Date.now() };
  const r = Object.keys(FL42.cache);
  return (
    r.length > 80 &&
      r
        .sort((e, t) => FL42.cache[e].at - FL42.cache[t].at)
        .slice(0, r.length - 80)
        .forEach((e) => {
          try {
            Native.deleteFile(FL42.cache[e].path);
          } catch (e) {}
          delete FL42.cache[e];
        }),
    save("fltts42", FL42.cache),
    a
  );
}
function chunks42(e) {
  const t = [];
  let s = "";
  for (const o of String(e).match(/[^.!?]+[.!?]+["”]?\s*|[^.!?]+$/g) || [e])
    ((s + o).length > 1800 && s && (t.push(s.trim()), (s = "")), (s += o));
  return (
    s.trim() && t.push(s.trim()),
    t.flatMap((e) => (e.length > 1800 ? e.match(/[\s\S]{1,1800}/g) : [e]))
  );
}
function play42(e, t) {
  return new Promise((s) => {
    const o = FL42.audio || (FL42.audio = new Audio());
    ((o.src = "file://" + e + "?v=" + t), (o.volume = 1));
    let n = !1;
    const fin = (e) => {
      n || ((n = !0), clearInterval(i), (o.onended = o.onerror = null), s(e));
    };
    ((o.onended = () => fin(!0)), (o.onerror = () => fin(!1)));
    const i = setInterval(() => {
      if (VOICE.seq !== t) {
        try {
          o.pause();
        } catch (e) {}
        fin(!0);
      }
    }, 120);
    setTimeout(() => fin(!0), 6e4);
    const a = o.play();
    a && a.catch && a.catch(() => fin(!1));
  });
}
window.djVoice42 = async (e, t, s) => {
  if (!useFlowery42()) return !1;
  try {
    await withTimeout(voices42(), 8e3, "voices");
    const o = pickVoice42(prefs.djPersona in PERSONAS ? prefs.djPersona : "jay", t);
    if (!o) return !1;
    const n = Math.max(0.5, Math.min(2, (t.rate || 1) * (prefs.djRate || 1)));
    for (const t of chunks42(e)) {
      if (VOICE.seq !== s) return !0;
      const e = await clip42(t, o, n);
      if (VOICE.seq !== s) return !0;
      if (!(await play42(e, s))) throw new Error("couldn't play the clip");
    }
    return ((FL42.fails = 0), !0);
  } catch (e) {
    return (
      log("flowery", e.message),
      ++FL42.fails >= 3 &&
        ((FL42.offUntil = Date.now() + 3e5),
        (FL42.fails = 0),
        log("flowery: using the phone voice for 5 minutes")),
      VOICE.seq !== s
    );
  }
};
const _djHush42 = djHush;
((djHush = function () {
  try {
    FL42.audio && FL42.audio.pause();
  } catch (e) {}
  return _djHush42.apply(this, arguments);
}),
  (window.djHush = djHush),
  setTimeout(() => {
    "flowery" === prefs.ttsEngine && hasNative && voices42();
  }, 6e3));
const _djSettings42 = djSettings;
((djSettings = async function () {
  await _djSettings42.apply(this, arguments);
  const e = $(".djset");
  if (!e || e.querySelector(".fl42")) return;
  const t = persona(),
    s = prefs.djPersona,
    o = "flowery" === prefs.ttsEngine;
  o && (await withTimeout(voices42(), 8e3, "voices").catch(() => null));
  const n = voicesForLang42(t.lang),
    i = o ? pickVoice42(s, t) : null,
    a = `<div class="fl42">\n    <div class="set51"><div class="meta"><div class="t">Voice engine</div><div class="s">${o ? "Flowery — natural online voices (the phone voice steps in when offline)" : "Your phone's built-in voice"}</div></div>\n      <div class="segmini fl42seg"><button class="${o ? "on" : ""}" data-fl42="flowery">Flowery</button><button class="${o ? "" : "on"}" data-fl42="phone">Phone</button></div></div>\n    ${o ? (n.length ? `<div class="set51"><div class="meta"><div class="t">Voice for ${esc(t.name)}</div><div class="s">${n.length} Flowery voices for ${esc(t.lang)}</div></div><select id="fl42Sel"><option value="">Automatic</option>${n.map((e) => `<option value="${esc(e.id)}" ${prefs.floweryVoices[s] === e.id ? "selected" : ""}>${esc(e.name)}${e.g ? " · " + esc(e.g) : ""}${e.src ? " · " + esc(e.src) : ""}</option>`).join("")}</select></div>\n      <p class="stat" style="margin:2px 2px 8px">Now using: ${esc(((FL42.voices || []).find((e) => e.id === i) || {}).name || "—")} · what the DJ says is sent to Flowery to be spoken.</p>` : '<p class="stat" style="margin:2px 2px 8px">Couldn\'t load Flowery voices right now — the phone voice is used until they load.</p>') : ""}\n  </div>`;
  if (((e.querySelector(".row2") || e.querySelector(".persgrid")).insertAdjacentHTML("afterend", a), o)) {
    const t = e.querySelector('[data-o="ttsset"]');
    t && (t.style.display = "none");
    const s = e.querySelector("#djVoiceSel");
    s && (s.closest(".set51").style.display = "none");
  }
}),
  (window.djSettings = djSettings),
  document.addEventListener(
    "click",
    (e) => {
      const t = e.target.closest("[data-fl42]");
      t &&
        (e.stopPropagation(),
        (prefs.ttsEngine = t.dataset.fl42),
        savePrefs(),
        (FL42.offUntil = 0),
        (FL42.fails = 0),
        setTimeout(djSettings, 30),
        djSay(isEs() ? "Así sueno ahora." : "This is how I sound now.", { duck: !0 }));
    },
    !0,
  ),
  document.addEventListener(
    "change",
    (e) => {
      "fl42Sel" === e.target.id &&
        ((prefs.floweryVoices[prefs.djPersona] = e.target.value),
        savePrefs(),
        djSay(isEs() ? "Así sueno ahora." : "This is how I sound now.", { duck: !0 }));
    },
    !0,
  ));
const _ITEMS42 = ITEMS;
ITEMS = function () {
  const e = _ITEMS42(),
    t = e.findIndex((e) => "djPersona" === e.id);
  return (
    e.splice(t >= 0 ? t + 1 : e.length, 0, {
      cat: "dj",
      id: "ttsEngine",
      type: "select",
      title: "Voice engine",
      desc: () =>
        "flowery" === prefs.ttsEngine
          ? "Flowery — natural online voices; the phone voice steps in when offline"
          : "Your phone's built-in voice",
      options: [
        ["flowery", "Flowery"],
        ["phone", "Phone voice"],
      ],
      apply: () => {
        ((FL42.offUntil = 0), djSay(isEs() ? "Así sueno ahora." : "This is how I sound now.", { duck: !0 }));
      },
      kw: "tts text to speech voice flowery google",
    }),
    e
  );
};
