(regTheme61(
  "scp",
  {
    n: "Containment",
    c1: "232,232,226",
    c2: "205,32,32",
    c3: "255,196,0",
    bg: "#0b0c0d",
    text: "#dcdcd6",
    muted: "#8b8d88",
  },
  "scp",
  "Containment feed",
),
  null == prefs.breach63 && (prefs.breach63 = !0));
const EMBLEM63 = `<svg class="emb63" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="50" cy="50" r="12" fill="none" stroke="currentColor" stroke-width="4"/>\n  ${[0, 120, 240].map((e) => `<g transform="rotate(${e} 50 50)"><path d="M44 2 h12 v14 h7 L50 30 L37 16 h7z" fill="currentColor"/></g>`).join("")}</svg>`,
  item63 = (e) => {
    const t = hash61((e.altOf || e.id) + "scp");
    return String(1e3 + (t % 8e3));
  };
function class63(e) {
  const t = "function" == typeof energyOf59 ? energyOf59(e) : null;
  return e.live || e.scanner
    ? "EUCLID"
    : null == t
      ? ["SAFE", "EUCLID", "SAFE"][hash61(e.id) % 3]
      : t < 0.45
        ? "SAFE"
        : t < 0.75
          ? "EUCLID"
          : "KETER";
}
const cell63 = (e) => {
  const t = hash61(e.altOf || e.id);
  return "SITE-" + (10 + (t % 80)) + " · CELL " + "ABCDEFGH"[t % 8] + "-" + (1 + ((t >> 4) % 40));
};
(!(function buildScp63() {
  const scene = (e) =>
      `<div class="scp63 ${e}" aria-hidden="true"><svg class="cr63" width="100%" height="100%"><filter id="cn63${e}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .56  0 0 0 0 .55  0 0 0 .22 0"/></filter><rect width="100%" height="100%" filter="url(#cn63${e})"/></svg>\n    <i class="pnl63"></i><div class="wm63">${EMBLEM63}</div><i class="hz63"></i><i class="bcn63 a"></i><i class="bcn63 b"></i></div>`,
    e = $("#bg");
  e && !e.querySelector(".scp63.a63") && e.insertAdjacentHTML("beforeend", scene("a63"));
  const t = $("#full");
  (t && !t.querySelector(".scp63.p63") && t.insertAdjacentHTML("afterbegin", scene("p63")),
    document.querySelector(".brc63") ||
      document.body.insertAdjacentHTML(
        "beforeend",
        '<div class="brc63" aria-hidden="true"><b>CONTAINMENT BREACH</b><small></small></div>',
      ));
  const n = document.querySelector("#orbit .pd37");
  n &&
    !n.querySelector(".cam63") &&
    n.insertAdjacentHTML(
      "beforeend",
      '<div class="cam63"><canvas width="80" height="80"></canvas><i class="scl63"></i><i class="vig63"></i>\n    <span class="osd63 tl"><b class="camn63">CAM-07</b><br><em class="cell63">SITE-19 · CELL B-12</em></span><span class="osd63 tr"><i class="rec63"></i>REC</span>\n    <span class="osd63 bl ts63"></span><span class="osd63 br">ZOOM 1.0×</span><div class="lost63">NO SIGNAL</div></div>',
    );
  const a = $("#fullTitle");
  a &&
    !$(".doc63") &&
    a.insertAdjacentHTML(
      "beforebegin",
      '<div class="doc63"><span>ITEM #: <b class="it63">SCP-0000</b></span><span>OBJECT CLASS: <b class="oc63">SAFE</b></span></div>',
    );
})(),
  (BTN61.scp = {
    label: "File",
    icon: '<svg viewBox="0 0 24 24"><path d="M6 2h9l5 5v15H6z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 11h8M9 14h8M9 17h5" stroke="currentColor" stroke-width="1.8"/><rect x="9" y="7" width="4" height="2" fill="currentColor"/></svg>',
    run: () => file63(),
  }));
const SC63 = { noiseAt: 0, rollAt: 0, breach: !1, bUntil: 0, cool: 0, hot: 0, lastTs: "" };
function hud63() {
  const e = P.cur;
  if (!e) return;
  const t = $(".it63"),
    n = $(".oc63"),
    a = class63(e);
  (t && (t.textContent = "SCP-" + item63(e)),
    n && ((n.textContent = a), (n.className = "oc63 " + a.toLowerCase())));
  const s = $(".cell63");
  s && (s.textContent = cell63(e));
  const o = $(".camn63");
  o && (o.textContent = "CAM-" + String(1 + (hash61(e.id) % 24)).padStart(2, "0"));
}
function breach63() {
  if (SC63.breach || prefs.calm) return;
  const e = P.cur;
  ((SC63.breach = !0),
    (SC63.bUntil = Date.now() + 12e3),
    (SC63.hot = 0),
    document.body.classList.add("breach63"));
  const t = $(".brc63 small");
  (t &&
    (t.textContent =
      (e ? "SCP-" + item63(e) + " · " : "") +
      "SECTOR " +
      (2 + (hash61(e ? e.id : "x") % 7)) +
      " · ALL PERSONNEL EVACUATE"),
    log("containment breach"));
}
function endBreach63() {
  ((SC63.breach = !1),
    (SC63.cool = Date.now() + 6e5),
    document.body.classList.remove("breach63"),
    toast("Item re-contained · breach logged", 2200));
}
function file63(e) {
  if (!(e = e || P.cur)) return;
  const t = e.altOf || e.id,
    n = item63(e),
    a = class63(e),
    s = ("undefined" != typeof H7 && H7.songs[t]) || {},
    R = (e, t) =>
      `<span class="rd63" data-rv="${esc(t || "")}">${"█".repeat(Math.max(4, Math.min(14, String(t || e).length)))}</span>`,
    o = e.durSec ? fmt(e.durSec) : "an undetermined length",
    c = Math.round(100 * (ENG.vol || 0.7)),
    r = s.n || 0,
    i = s.f ? new Date(s.f).toLocaleDateString([], { month: "long", day: "numeric", year: "numeric" }) : null,
    l =
      "undefined" != typeof H7
        ? H7.log
            .filter((e) => e[0] === t)
            .slice(-3)
            .reverse()
        : [],
    d =
      "KETER" === a
        ? `SCP-${n} is to be stored in a sound-dampened containment locker at ${cell63(e).replace(" · ", ", ")}. Playback above ${Math.min(c, 70)}% volume requires approval from two Level 3 staff. Personnel exhibiting the urge to replay SCP-${n} more than ${R("3", String(Math.max(3, r)))} times in one shift are to be rotated off duty.`
        : "EUCLID" === a
          ? `SCP-${n} is to be kept in a standard audio containment locker at ${cell63(e).replace(" · ", ", ")}. Playback is permitted for research purposes. Any change in its behaviour during playback is to be reported to the site director.`
          : `SCP-${n} is kept in a standard locker at ${cell63(e).replace(" · ", ", ")}. Due to its non-anomalous effect on listeners, staff may play SCP-${n} freely during off-hours.`;
  openSheet(
    `<div class="file63"><div class="fh63">${EMBLEM63}<div><b>SECURE · CONTAIN · PROTECT</b><small>LEVEL 2 / ${n} · CLASSIFIED</small></div></div>\n    <p><b>Item #:</b> SCP-${n}</p><p><b>Object Class:</b> <span class="oc63 ${a.toLowerCase()}">${"KETER" === a ? "Keter" : "EUCLID" === a ? "Euclid" : "Safe"}</span></p>\n    <p><b>Special Containment Procedures:</b> ${d}</p>\n    <p><b>Description:</b> SCP-${n} is an audio recording of ${o}, catalogued as “${esc(e.title || "untitled")}” and attributed to ${R("artist", mArtist5(e.artist || "") || "unknown")}. ${e.album ? `It was recovered as part of a collection designated ${R("album", e.album)}. ` : ""}Subjects exposed to SCP-${n} report ${"KETER" === a ? "elevated heart rate, an urge to increase the volume, and difficulty remaining still" : "EUCLID" === a ? "a persistent recollection of its melody for up to ██ hours" : "a mild improvement in mood"}.</p>\n    <p><b>Discovery:</b> ${i ? `SCP-${n} first came into Foundation custody on ${R("date", i)}.` : "The circumstances of SCP-" + n + "'s discovery are classified."} It has since been played ${R("n", String(r))} times${s.s ? `, and was interrupted on ${R("s", String(s.s))} occasions` : ""}.</p>\n    ${l.length ? `<p><b>Addendum ${n}-1: Exposure log</b></p><ul>${l.map((e) => `<li>${new Date(e[1]).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })} — ${Math.round(e[2] / 60)} min${e[3] ? " (terminated early)" : ""}</li>`).join("")}</ul>` : ""}\n    <p class="tap63">Tap a redaction to request clearance.</p>\n    <p class="lic63">Based on the SCP Foundation · scp-wiki.wikidot.com · CC BY-SA 3.0</p></div>`,
    () => !1,
  );
}
((ONSONG61.scp = () => {
  hud63();
  const e = $(".cam63");
  e && (e.classList.remove("cut"), e.offsetWidth, e.classList.add("cut"));
}),
  (LOOP61.scp = (e, t) => {
    if (!SC63.lastTs || e - SC63.noiseAt > 66) {
      SC63.noiseAt = e;
      const t = $(".cam63 canvas");
      if (t) {
        const e = t.getContext("2d"),
          n = e && e.createImageData && e.createImageData(80, 80);
        if (n && n.data) {
          for (let e = 0; e < n.data.length; e += 4) {
            const t = 255 * Math.random();
            ((n.data[e] = n.data[e + 1] = n.data[e + 2] = t), (n.data[e + 3] = 255));
          }
          e.putImageData(n, 0, 0);
        }
      }
    }
    const n = new Date(),
      a =
        n.getFullYear() +
        "-" +
        String(n.getMonth() + 1).padStart(2, "0") +
        "-" +
        String(n.getDate()).padStart(2, "0") +
        " " +
        n.toTimeString().slice(0, 8);
    if (a !== SC63.lastTs) {
      SC63.lastTs = a;
      const e = $(".ts63");
      (e && (e.textContent = a), hud63());
    }
    if (e - SC63.rollAt > 19e3) {
      SC63.rollAt = e;
      const t = $(".cam63");
      t && !prefs.calm && (t.classList.remove("roll"), t.offsetWidth, t.classList.add("roll"));
    }
    ($("#full").style.setProperty("--sb", t.toFixed(3)),
      prefs.breach63 &&
      !SC63.breach &&
      Date.now() > SC63.cool &&
      P.cur &&
      !audio.paused &&
      "KETER" === class63(P.cur) &&
      t > 0.55
        ? ((SC63.hot += 1), SC63.hot > 750 && Math.random() < 0.004 && breach63())
        : t < 0.4 && (SC63.hot = Math.max(0, SC63.hot - 2)),
      SC63.breach && Date.now() > SC63.bUntil && endBreach63());
  }),
  (window.breach63 = breach63),
  (window.endBreach63 = endBreach63),
  document.addEventListener("visibilitychange", () => {
    document.hidden && SC63.breach && endBreach63();
  }),
  vInterval(() => {
    SC63.breach && Date.now() > SC63.bUntil && endBreach63();
  }, 1e3),
  (window.file63 = file63),
  document.addEventListener("click", (e) => {
    const t = e.target.closest(".rd63");
    t &&
      !t.classList.contains("on") &&
      (t.classList.add("on"), (t.textContent = t.dataset.rv || "[DATA EXPUNGED]"));
  }));
const _ITEMS63 = ITEMS;
ITEMS = function () {
  const e = _ITEMS63();
  return (
    e.push(
      {
        cat: "look",
        id: "breach63",
        type: "toggle",
        title: "Containment breaches (Containment)",
        desc: "Keter-class songs played loud can break containment — red beacons and alarms on screen for a few seconds",
        kw: "scp breach alarm containment",
      },
      {
        cat: "look",
        id: "breachT63",
        type: "button",
        title: "Trigger a containment breach",
        btn: "Trigger",
        ghost: !0,
        desc: "With the Containment player",
        run: () => {
          prefs.calm ? toast("Turn off Calm mode first") : ((SC63.cool = 0), breach63());
        },
        kw: "scp breach test",
      },
      {
        cat: "about",
        id: "scpCredit63",
        type: "button",
        title: "Containment theme credits",
        btn: "Show",
        ghost: !0,
        desc: "Based on the SCP Foundation · CC BY-SA 3.0",
        run: () =>
          openSheet(
            '<div class="file63"><p><b>The Containment theme</b> is based on the SCP Foundation, a collaborative fiction project at scp-wiki.wikidot.com. SCP Foundation content is licensed under Creative Commons Attribution-ShareAlike 3.0 (creativecommons.org/licenses/by-sa/3.0). The emblem, artwork and documents in Tunebox are drawn and written for this app.</p></div>',
            () => !1,
          ),
        kw: "scp license credits attribution",
      },
    ),
    e
  );
};
