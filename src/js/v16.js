(Object.assign(
  prefs,
  Object.assign({ hpCorr: !0, hpModel: "", hpStrength: 100, hpAuto: !0 }, load("prefs", {})),
),
  "undefined" != typeof SOUND13 && SOUND13.push("hpModel", "hpStrength"));
const AEQ16 = { db: null, by: null, loading: null };
function loadAeq16() {
  return AEQ16.db
    ? Promise.resolve(AEQ16.db)
    : (AEQ16.loading ||
        (AEQ16.loading = new Promise((e) => {
          if (window.AEQ_DB) return e(window.AEQ_DB);
          const t = document.createElement("script");
          ((t.src = "autoeq.js"),
            (t.onload = () => e(window.AEQ_DB || null)),
            (t.onerror = () => e(null)),
            document.head.appendChild(t));
        }).then((e) =>
          e
            ? ((AEQ16.db = e), (AEQ16.by = new Map(e.d.map((e) => [e[0], e]))), e)
            : ((AEQ16.loading = null), null),
        )),
      AEQ16.loading);
}
function profile16(e) {
  const t = AEQ16.by && AEQ16.by.get(e);
  if (!t) return null;
  const o = t[2]
    .split("|")
    .map((e) => {
      const t = e[0],
        [o, n, s] = e.slice(1).split(",").map(Number);
      return { t, fc: o, g: n, q: s };
    })
    .filter((e) => e.fc > 10 && e.fc < 22e3 && isFinite(e.g) && isFinite(e.q));
  return { name: t[0], pre: t[1], filters: o, src: AEQ16.db.src[t[3]] };
}
const sq16 = (e) =>
    String(e || "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, ""),
  ALIAS16 = [
    [/\bqc\s?(\d+)/i, "quietcomfort $1"],
    [/\bqc\s?ultra/i, "quietcomfort ultra"],
    [/\bnc\s?700\b/i, "noise cancelling headphones 700"],
    [/\bbuds\s?(\d)/i, "buds$1"],
    [/\bxm(\d)/i, "xm$1"],
  ];
function cleanBt16(e) {
  let t = String(e || "")
    .replace(/^(le[_-]|ble[_-])/i, "")
    .replace(/^.{1,24}?['’]s\s+/i, "")
    .replace(/\s*\(([0-9a-f]{2,6}|left|right|l|r)\)\s*$/i, "")
    .replace(/\s*[-_ ]\s*(left|right|l|r)$/i, "")
    .replace(/\s+(le|ble)$/i, "")
    .trim();
  return (
    ALIAS16.forEach(([e, o]) => {
      t = t.replace(e, o);
    }),
    t
  );
}
function match16(e) {
  if (!AEQ16.db) return null;
  const t = sq16(cleanBt16(e));
  if (
    t.length < 4 ||
    /^(speaker|headset|headphones?|earbuds?|bluetooth|audio|car|stereo|soundbar|tv)$/.test(t)
  )
    return null;
  let o = null,
    n = 0;
  for (const e of AEQ16.db.d) {
    const s = e[0],
      r = s.replace(/\s*\(.*\)\s*$/, ""),
      p = sq16(r);
    let l = 0;
    if (p === t || sq16(s) === t) l = 100;
    else if (p.endsWith(t)) l = 80;
    else {
      if (!(p.includes(t) && t.length >= 6)) continue;
      l = 55;
    }
    (s !== r && sq16(s) !== t && (l -= 8),
      (l -= Math.min(15, 0.4 * (p.length - t.length))),
      e[3] === AEQ16.db.src.indexOf("oratory1990") && (l += 2),
      l > n && ((n = l), (o = s)));
  }
  return n >= 45 ? o : null;
}
function hpActive16() {
  return prefs.hpCorr &&
    prefs.hpModel &&
    "none" !== prefs.hpModel &&
    AEQ16.by &&
    (window.DESKTOP || "undefined" == typeof OUT13 || !OUT13.type || /^(bt|wired|usb)$/.test(OUT13.type))
    ? profile16(prefs.hpModel)
    : null;
}
const _fxWrap16 = window.fxWrap;
window.fxWrap = function (e, t) {
  const o = "function" == typeof _fxWrap16 ? _fxWrap16(e, t) : t(e),
    n = hpActive16();
  if (!n) return o;
  try {
    const t = Math.max(0, Math.min(100, +prefs.hpStrength || 0)) / 100;
    if (!t) return o;
    const s = e.createGain();
    s.gain.value = Math.pow(10, Math.min(0, n.pre * t * 0.5) / 20);
    let r = s;
    return (
      n.filters.forEach((o) => {
        const n = e.createBiquadFilter();
        ((n.type = "L" === o.t ? "lowshelf" : "H" === o.t ? "highshelf" : "peaking"),
          (n.frequency.value = o.fc),
          (n.gain.value = o.g * t),
          "P" === o.t && (n.Q.value = o.q),
          r.connect(n),
          (r = n));
      }),
      r.connect(o.input),
      (HP16.applied = n.name),
      { input: s, output: o.output }
    );
  } catch (e) {
    return (log("headphone correction", e.message), o);
  }
};
const HP16 = { applied: "" };
function applyHp16() {
  ((HP16.applied = ""), applyFx10());
}
const _outputChanged16 = outputChanged13;
function rerender16() {
  $$('[data-sid="hpBox"]').forEach((e) => (e.innerHTML = hpBoxHTML16()));
}
function hpBoxHTML16() {
  const e = "undefined" != typeof OUT13 && OUT13.key ? nice13(OUT13.key) : "",
    t = prefs.hpModel && "none" !== prefs.hpModel,
    o = t && AEQ16.by ? profile16(prefs.hpModel) : null,
    n = !window.DESKTOP && "undefined" != typeof OUT13 && OUT13.type && !/^(bt|wired|usb)$/.test(OUT13.type);
  return `<div class="hp16"><div class="hp16m"><b>${t ? esc(prefs.hpModel) : "No headphones chosen"}</b><small>${n ? "Not used on the " + esc(e.toLowerCase() || "speaker") + " — plug in or connect headphones" : t ? (o ? "Measured by " + esc(o.src) + (e ? " · for " + esc(e) : "") : "Loading…") : (e ? "For " + esc(e) + " · " : "") + "Pick your model to correct its sound"}</small></div><button class="btn small" data-hp16="pick">${t ? "Change" : "Choose"}</button></div>`;
}
function hpRows16(e) {
  if (!AEQ16.db) return '<p class="dim">Loading headphones…</p>';
  const t = norm(e || "")
      .split(/\s+/)
      .filter(Boolean),
    o = AEQ16.db.d
      .filter((e) => {
        const o = norm(e[0]);
        return t.every((e) => o.includes(e));
      })
      .slice(0, 60);
  return (
    (e
      ? ""
      : `<button class="hp16r ${prefs.hpModel && "none" !== prefs.hpModel ? "" : "on"}" data-hpset16="none"><b>None</b><small>No correction</small></button>`) +
    o
      .map(
        (e) =>
          `<button class="hp16r ${prefs.hpModel === e[0] ? "on" : ""}" data-hpset16="${esc(e[0])}"><b>${esc(e[0])}</b><small>${esc(AEQ16.db.src[e[3]])}</small></button>`,
      )
      .join("") +
    (e && !o.length ? '<p class="dim">No match — try just the model, like “XM4” or “Buds2”</p>' : "")
  );
}
async function pickHp16() {
  (openSheet(
    `<h3 class="hp16h">Your headphones</h3><div class="field"><input id="hpq16" placeholder="Search 5,000+ models (e.g. WH-1000XM5, AirPods Pro)" autocomplete="off"></div><div id="hpl16" class="hp16l">${hpRows16("")}</div><p class="hp16c">Correction data: AutoEq project (MIT License) — measurements by oratory1990, crinacle, Rtings and others.</p>`,
    (e, t) => !0,
  ),
    await loadAeq16());
  const e = $("#hpl16");
  if (!e) return;
  const t = "undefined" != typeof OUT13 && "bt" === OUT13.type ? cleanBt16(OUT13.name) : "",
    o = $("#hpq16");
  (t && !prefs.hpModel && (o.value = t),
    (e.innerHTML = hpRows16(o.value)),
    o.addEventListener("input", () => {
      e.innerHTML = hpRows16(o.value);
    }));
}
((outputChanged13 = function (e, t) {
  const o = !profiles13[e.key],
    n = _outputChanged16.apply(this, arguments);
  return (
    o
      ? ((prefs.hpModel = ""),
        "bt" === e.type && e.name && prefs.hpAuto
          ? loadAeq16().then(() => {
              const t = match16(e.name);
              OUT13.key === e.key &&
                (t && ((prefs.hpModel = t), toast("🎧 Recognised " + t + " — headphone correction on", 3200)),
                savePrefs(),
                profiles13[e.key] && (profiles13[e.key].s = snap13()),
                saveProfiles13(),
                applyHp16(),
                rerender16());
            })
          : (savePrefs(),
            profiles13[e.key] && (profiles13[e.key].s = snap13()),
            saveProfiles13(),
            applyHp16()))
      : prefs.hpModel && "none" !== prefs.hpModel && loadAeq16().then(applyHp16),
    n
  );
}),
  setTimeout(() => {
    prefs.hpCorr && prefs.hpModel && "none" !== prefs.hpModel && loadAeq16().then(applyHp16);
  }, 1200),
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-hp16]")) return void pickHp16();
    const t = e.target.closest("[data-hpset16]");
    t &&
      ((prefs.hpModel = t.dataset.hpset16),
      "none" !== prefs.hpModel && (prefs.hpCorr = !0),
      savePrefs(),
      "undefined" != typeof profiles13 &&
        OUT13.key &&
        profiles13[OUT13.key] &&
        ((profiles13[OUT13.key].s = snap13()), saveProfiles13()),
      applyHp16(),
      closeSheet(),
      rerender16(),
      toast(
        "none" === prefs.hpModel
          ? "Headphone correction off for this device"
          : "🎧 " + prefs.hpModel + " — corrected",
        2400,
      ));
  }));
const _ITEMS16 = ITEMS;
ITEMS = function () {
  const e = _ITEMS16();
  let t = e.findIndex((e) => "devSound" === e.id);
  return (
    t > 0
      ? t--
      : ((t = -1),
        e.forEach((e, o) => {
          "audio" === e.cat && (t = o);
        }),
        t++),
    e.splice(
      t,
      0,
      ...[
        { sec: "Headphone correction" },
        {
          id: "hpCorr",
          type: "toggle",
          title: "Headphone correction",
          desc: "Evens out your headphones' own sound colouring, toward a neutral studio balance — using real measurements",
          apply: applyHp16,
          kw: "autoeq airpods sony bose harman target",
        },
        { id: "hpBox", type: "custom", title: "Your headphones", html: hpBoxHTML16 },
        {
          id: "hpStrength",
          type: "slider",
          title: "Correction strength",
          desc: "100% is the full correction; lower keeps some of the headphones' own character",
          min: 0,
          max: 100,
          step: 10,
          fmt: (e) => e + "%",
          apply: applyHp16,
        },
        {
          id: "hpAuto",
          type: "toggle",
          title: "Recognise new Bluetooth headphones",
          desc: "Picks the profile by the headphones' name the first time they connect",
        },
      ].map((e) => Object.assign({ cat: "audio" }, e)),
    ),
    e
  );
};
