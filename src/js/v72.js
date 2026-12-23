const BR72 = load("scpBreach72", {}),
  h72 = (e, t) => hash61(String(e) + (t || "")),
  u72 = (e) => `<span class="nt69">${esc(e)}</span>`,
  pick72 = (e, t, n) => e[h72(t, n) % e.length];
function stats72(e) {
  const t = e.altOf || e.id,
    n = ("undefined" != typeof H7 && H7.songs[t]) || {};
  return {
    id: t,
    plays: n.n || 0,
    skips: n.s || 0,
    first: n.f || 0,
    liked: "undefined" != typeof liked && liked.has(t),
    local: /^local_/.test(e.id || ""),
  };
}
function classify72(e) {
  const t = stats72(e),
    n = class63(e);
  let a = n;
  (t.plays || t.liked || (a = "PENDING"),
    t.local && (a = "EXPLAINED"),
    t.liked && t.plays >= 25 && (a = "THAUMIEL"),
    "KETER" === n && t.plays >= 60 && (a = "APOLLYON"),
    t.plays >= 5 && t.skips > 0.7 * t.plays && (a = "NEUTRALIZED"));
  const s = "function" == typeof energyOf59 ? energyOf59(e) : null,
    o = null == s ? h72(t.id) % 5 : Math.min(4, Math.floor(5 * s));
  return {
    oc: a,
    disruption: ["DARK", "VLAM", "KENEQ", "EKHI", "AMIDA"][o],
    risk: ["NOTICE", "CAUTION", "WARNING", "DANGER", "CRITICAL"][Math.min(4, o + ("APOLLYON" === a ? 1 : 0))],
    lvl: o,
  };
}
const OCN72 = {
  SAFE: "Safe",
  EUCLID: "Euclid",
  KETER: "Keter",
  THAUMIEL: "Thaumiel",
  APOLLYON: "Apollyon",
  NEUTRALIZED: "Neutralized",
  EXPLAINED: "Explained",
  PENDING: "Pending",
};
function clearance72() {
  let e = 0;
  try {
    for (const t in H7.songs) e += H7.songs[t].n || 0;
  } catch (e) {}
  return e >= 800 ? 5 : e >= 200 ? 4 : e >= 50 ? 3 : e >= 10 ? 2 : 1;
}
const NEXT72 = [0, 10, 50, 200, 800, Infinity];
let FT72 = { t: null, tab: "doc" };
function R72(e, t) {
  e = String(e ?? "");
  const n = "█".repeat(Math.max(4, Math.min(16, e.length || 8)));
  return `<span class="rd63 nt69" data-rv="${esc(e || "[DATA EXPUNGED]")}" data-lv="${t || 1}">${n}</span>`;
}
const dateL72 = (e) => new Date(e).toLocaleDateString([], { month: "long", day: "numeric", year: "numeric" }),
  timeL72 = (e) =>
    new Date(e).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }),
  dclass72 = (e) => "D-" + String(1e4 + (h72(e, "d") % 89999)),
  DR72 = [
    "Dr. Hale",
    "Dr. Okafor",
    "Dr. Varga",
    "Dr. Lindqvist",
    "Dr. Moreau",
    "Dr. Tanaka",
    "Dr. Reyes",
    "Dr. Adeyemi",
    "Dr. Kowalski",
    "Dr. Brennan",
  ];
function docTab72(e, t, n) {
  const a = stats72(e),
    s = e.durSec ? fmt(e.durSec) : "an undetermined length",
    o = Math.round(100 * (ENG.vol || 0.7)),
    i = cell63(e).replace(" · ", ", "),
    r = mArtist5(e.artist || "") || "unknown",
    c = {
      KETER: `SCP-${n} is to be stored in a sound-dampened containment locker at ${i}. Playback above ${Math.min(o, 70)}% volume requires approval from two Level 3 staff. Personnel who replay SCP-${n} more than ${R72(String(Math.max(3, a.plays)), 2)} times in one shift are to be rotated off duty.`,
      APOLLYON: `SCP-${n} cannot be contained. Current efforts are focused on delaying its spread: all copies are tracked, and Mobile Task Force ${R72('Tau-5 ("Encore")', 4)} is on permanent standby at ${i}. The Foundation estimates ${R72(String(100 + (h72(n) % 900)) + " days", 5)} until full saturation.`,
      THAUMIEL: `SCP-${n} is kept in a secure locker at ${i} and is cleared for use by the Foundation to contain other anomalous recordings. It is played at the start of each shift. Its location is known to ${R72("O5-" + (1 + (h72(n) % 13)), 4)} and the site director only.`,
      EUCLID: `SCP-${n} is to be kept in a standard audio containment locker at ${i}. Playback is permitted for research purposes. Any change in its behaviour during playback is to be reported to the site director.`,
      SAFE: `SCP-${n} is kept in a standard locker at ${i}. Due to its non-anomalous effect on listeners, staff may play SCP-${n} freely during off-hours.`,
      NEUTRALIZED: `SCP-${n} is no longer anomalous. Staff skipped it in ${Math.round((a.skips / Math.max(1, a.plays)) * 100)}% of exposures; it has lost its effect and is kept at ${i} for reference only.`,
      EXPLAINED: `SCP-${n} was found on a personal storage device and has a fully understood origin. It is stored at ${i} with no special procedures.`,
      PENDING: `SCP-${n} has not yet been tested. Until its first exposure it is to be kept sealed at ${i}.`,
    }[t.oc],
    l = {
      KETER: "elevated heart rate, an urge to increase the volume, and difficulty remaining still",
      APOLLYON: "an inability to stop humming its chorus, spreading to anyone within earshot",
      THAUMIEL: "calm focus, a stabilising effect on nearby anomalies",
      EUCLID:
        "a persistent recollection of its melody for up to " +
        R72(String(2 + (h72(n, "h") % 70)), 1) +
        " hours",
      SAFE: "a mild improvement in mood",
      NEUTRALIZED: "no effect",
      EXPLAINED: "nothing beyond ordinary enjoyment",
      PENDING: "effects not yet recorded",
    }[t.oc],
    d =
      "KETER" === t.oc || "APOLLYON" === t.oc
        ? `<div class="o572"><b>NOTE FROM O5 COMMAND</b>${pick72(["Do not let this one reach the radio again.", "Whoever added this to the morning playlist: see me.", "Containment is a courtesy. It knows that.", "Volume limits are not suggestions.", "We have reviewed the incident footage. Everyone was dancing."], n, "o5")}<small>— ${R72("O5-" + (1 + (h72(n, "o") % 13)), 4)}</small></div>`
        : "";
  return `<p><b>Special Containment Procedures:</b> ${c}</p>\n    <p><b>Description:</b> SCP-${n} is an audio recording of ${s}, catalogued as “${u72(e.title || "untitled")}” and attributed to ${R72(r, 1)}. ${e.album ? `It was recovered as part of a collection designated ${R72(e.album, 2)}. ` : ""}Subjects exposed to SCP-${n} report ${l}.</p>\n    <p><b>Discovery:</b> ${a.first ? `SCP-${n} first came into Foundation custody on ${R72(dateL72(a.first), 1)}.` : `The circumstances of SCP-${n}'s discovery are ${R72("unknown even to O5 Command", 3)}.`} It has been played ${R72(String(a.plays), 1)} times${a.skips ? `, and was interrupted on ${R72(String(a.skips), 2)} occasions` : ""}.</p>\n    ${d}`;
}
function testsTab72(e, t) {
  const n = stats72(e),
    a =
      "undefined" != typeof H7
        ? H7.log
            .filter((e) => e[0] === n.id)
            .slice(-6)
            .reverse()
        : [];
  if (!a.length) return `<p>No tests have been run on SCP-${t} yet. Play it to begin testing.</p>`;
  const s = Math.round(100 * (ENG.vol || 0.7));
  return (
    `<p><b>Test log ${t}-T</b> · supervised by ${pick72(DR72, t, "dr")}</p>` +
    a
      .map((e, n) => {
        const a = Math.max(1, Math.round(e[2] / 60)),
          o = dclass72(t + e[1]),
          i = e[3]
            ? pick72(
                [
                  `Subject requested to stop after ${a} min. Subject could not explain why.`,
                  'Exposure terminated early by the subject. Subject later asked to hear "the good part" again.',
                  `Subject removed headphones at ${a} min, citing "not in the mood".`,
                ],
                e[1],
                "r",
              )
            : pick72(
                [
                  `Full exposure (${a} min). Subject nodded along throughout.`,
                  `Full exposure (${a} min). Subject reported feeling "about 20% better".`,
                  `Full exposure (${a} min). Subject attempted to add it to a personal playlist; request denied.`,
                  `Full exposure (${a} min). No adverse effects. Subject hummed the melody for the rest of the day.`,
                ],
                e[1],
                "r",
              );
        return `<div class="tl72"><b>Test ${t}-${String.fromCharCode(65 + n)}</b> · ${timeL72(e[1])}<br>Subject: ${o} · Volume: ${s}%<br><i>Result:</i> ${i}</div>`;
      })
      .join("")
  );
}
function interviewTab72(e, t, n) {
  const a = mArtist5(e.artist || "") || "the artist",
    s = dclass72(n),
    o = pick72(DR72, n, "dr"),
    i = [
      [
        "Describe what you heard.",
        pick72(
          [
            "It started quiet and then it just... didn't stop building.",
            "A voice. Then drums. Then I forgot where I was.",
            "Honestly? A banger.",
            "Like someone put my week into four minutes.",
          ],
          n,
          "a1",
        ),
      ],
      ["Do you recognise the voice?", `${R72(a, 2)}? Everybody knows that voice.`],
      [
        "How do you feel now?",
        {
          KETER: "Wired. Can I hear it again? Louder?",
          APOLLYON: "I can't get it out. I can hear it in the vents.",
          THAUMIEL: "Calm. Clear. Like everything's in its place.",
          NEUTRALIZED: "Nothing. It's just a song now.",
          EXPLAINED: "Fine. It's my song, I put it there.",
          PENDING: "I haven't heard it yet.",
        }[t.oc] || "Good. Better than before.",
      ],
      [
        "Would you listen to it again?",
        pick72(
          [
            "Already am, in my head.",
            "On repeat, if you'll let me.",
            "Maybe on the drive home.",
            "[Subject begins humming. Interview paused.]",
          ],
          n,
          "a4",
        ),
      ],
    ];
  return `<p><b>Interview log ${n}-I</b></p><p class="ih72">Interviewer: ${o}<br>Interviewed: ${s}<br>Foreword: interview conducted ten minutes after exposure.</p>\n    <div class="iv72">${i.map(([e, t]) => `<p><b>${o.split(" ")[1]}:</b> ${e}</p><p><b>${s}:</b> ${t}</p>`).join("")}</div><p class="ih72">&lt;End log&gt;</p>`;
}
function incidentsTab72(e, t) {
  const n = stats72(e),
    a = BR72[n.id] || [];
  return a.length
    ? a
        .slice(-5)
        .reverse()
        .map(
          (e, n) =>
            `<div class="tl72 inc72"><b>Incident ${t}-${a.length - n}</b> · ${timeL72(e)}<br>SCP-${t} breached containment during playback in Sector ${2 + (h72(t + e) % 7)}. ${pick72(["All personnel evacuated. No casualties; two staff members danced.", "Mobile Task Force deployed. Item re-contained after 12 seconds.", "Lockdown initiated. Re-containment successful. Volume limits reviewed.", `Breach contained. ${R72(String(1 + (h72(e) % 9)) + " personnel", 3)} requested the item be played again.`], e, "i")}</div>`,
        )
        .join("")
    : `<p>No containment breaches involving SCP-${t} are on record.</p><p class="ih72">Breaches happen when a Keter-class item plays loud and heavy for a while (Settings → Appearance → Containment breaches).</p>`;
}
function relatedTab72(e, t) {
  const n = (e.artist || "").toLowerCase().split(",")[0].trim(),
    a = n
      ? library.filter((t) => t.id !== e.id && (t.artist || "").toLowerCase().includes(n)).slice(0, 12)
      : [];
  return a.length
    ? `<p>Items recovered from the same source as SCP-${t}:</p><div class="db72">${a
        .map((e) => {
          const t = classify72(e);
          return `<button class="dbr72" data-f72="${esc(e.id)}"><b>SCP-${item63(e)}</b><span class="oc63 ${t.oc.toLowerCase()}">${OCN72[t.oc]}</span><small>${u72(e.title || "")}</small></button>`;
        })
        .join("")}</div>`
    : "<p>No related items are on file.</p>";
}
function dbTab72() {
  const e = library.slice(0, 600).map((e) => ({ x: e, c: classify72(e), n: item63(e) })),
    t = {};
  return (
    e.forEach((e) => (t[e.c.oc] = (t[e.c.oc] || 0) + 1)),
    `<p><b>Foundation database</b> · ${e.length} items contained · your clearance: Level ${clearance72()}</p>\n    <p class="dbc72">${Object.keys(
      OCN72,
    )
      .filter((e) => t[e])
      .map((e) => `<span class="oc63 ${e.toLowerCase()}">${OCN72[e]} ${t[e]}</span>`)
      .join(
        " · ",
      )}</p>\n    <input class="dbq72" type="search" placeholder="Search item number, title or class" autocomplete="off">\n    <div class="db72">${e.map((e) => `<button class="dbr72" data-f72="${esc(e.x.id)}" data-s="${esc(("scp-" + e.n + " " + (e.x.title || "") + " " + e.c.oc).toLowerCase())}"><b>SCP-${e.n}</b><span class="oc63 ${e.c.oc.toLowerCase()}">${OCN72[e.c.oc]}</span><small>${u72(e.x.title || "")}</small></button>`).join("")}</div>`
  );
}
const TABS72 = [
  ["doc", "Document"],
  ["tests", "Tests"],
  ["iv", "Interview"],
  ["inc", "Incidents"],
  ["rel", "Related"],
  ["db", "Database"],
];
function render72() {
  const e = FT72.t;
  if (!e) return "";
  const t = classify72(e),
    n = item63(e),
    a = clearance72(),
    s = {
      doc: () => docTab72(e, t, n),
      tests: () => testsTab72(e, n),
      iv: () => interviewTab72(e, t, n),
      inc: () => incidentsTab72(e, n),
      rel: () => relatedTab72(e, n),
      db: () => dbTab72(),
    }[FT72.tab](),
    o =
      {
        KETER: "DANGER",
        APOLLYON: "UNCONTAINABLE",
        THAUMIEL: "AUTHORISED USE",
        NEUTRALIZED: "DECOMMISSIONED",
        EXPLAINED: "EXPLAINED",
        PENDING: "PENDING REVIEW",
      }[t.oc] || "CLASSIFIED";
  return `<div class="file63 f72"><div class="fh63">${EMBLEM63}<div><b>SECURE · CONTAIN · PROTECT</b><small>LEVEL ${a} CLEARANCE · ITEM ${n}</small></div><i class="stp72 s-${t.oc.toLowerCase()}">${o}</i></div>\n    <div class="cls72"><span><small>ITEM #</small><b>SCP-${n}</b></span><span><small>OBJECT CLASS</small><b class="oc63 ${t.oc.toLowerCase()}">${OCN72[t.oc]}</b></span><span><small>DISRUPTION</small><b>${t.disruption}</b></span><span><small>RISK</small><b class="rk72 r${t.lvl}">${t.risk}</b></span></div>\n    <div class="thr72" style="--lv:${(t.lvl + 1) / 5}"><i></i></div>\n    <div class="tabs72">${TABS72.map(([e, t]) => `<button class="tb72${FT72.tab === e ? " on" : ""}" data-t72="${e}">${t}</button>`).join("")}</div>\n    <div class="bd72">${s}</div>\n    <p class="tap63">Tap a redaction to request clearance. Your clearance rises as you listen (Level ${a}${a < 5 ? ` · next at ${NEXT72[a]} plays` : ", the highest"}).</p>\n    <p class="lic63">Based on the SCP Foundation · scp-wiki.wikidot.com · CC BY-SA 3.0</p></div>`;
}
function rerender72() {
  const e = document.querySelector(".f72");
  if (!e) return;
  const t = document.createElement("div");
  ((t.innerHTML = render72()), e.replaceWith(t.firstElementChild));
}
((file63 = function (e, t) {
  (e = e || P.cur) && ((FT72 = { t: e, tab: t || "doc" }), openSheet(render72(), () => !1));
}),
  (window.file63 = file63),
  document.addEventListener(
    "click",
    (e) => {
      const t = e.target.closest("[data-t72]");
      if (t) return ((FT72.tab = t.dataset.t72), void rerender72());
      const n = e.target.closest("[data-f72]");
      if (n) {
        const e = library.find((e) => e.id === n.dataset.f72);
        if (e) {
          ((FT72 = { t: e, tab: "doc" }), rerender72());
          const t = $("#sheetBody");
          t && (t.scrollTop = 0);
        }
        return;
      }
      const a = e.target.closest(".f72 .rd63");
      if (!a || a.classList.contains("on")) return;
      const s = +a.dataset.lv || 1;
      s > clearance72() &&
        (e.stopImmediatePropagation(),
        a.classList.add("den72"),
        (a.textContent = "ACCESS DENIED · LEVEL " + s),
        setTimeout(() => {
          a.isConnected &&
            (a.classList.remove("den72"),
            (a.textContent = "█".repeat(Math.max(4, Math.min(16, (a.dataset.rv || "").length)))));
        }, 1600));
    },
    !0,
  ),
  document.addEventListener("input", (e) => {
    if (!e.target.matches(".dbq72")) return;
    const t = e.target.value.toLowerCase().trim();
    document
      .querySelectorAll(".f72 .dbr72[data-s]")
      .forEach((e) => (e.style.display = !t || e.dataset.s.includes(t) ? "" : "none"));
  }));
const _breach72 = breach63;
((breach63 = function () {
  const e = SC63.breach;
  if ((_breach72.apply(this, arguments), !e && SC63.breach && P.cur)) {
    const e = P.cur.altOf || P.cur.id;
    ((BR72[e] = BR72[e] || []).push(Date.now()),
      BR72[e].length > 20 && BR72[e].shift(),
      save("scpBreach72", BR72));
  }
}),
  (window.breach63 = breach63));
const _hud72 = hud63;
hud63 = function () {
  _hud72();
  const e = P.cur,
    t = $(".oc63");
  if (e && t && !t.closest(".file63")) {
    const n = classify72(e);
    ((t.textContent = n.oc), (t.className = "oc63 " + n.oc.toLowerCase()));
  }
};
