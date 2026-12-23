let qLen49 = 0;
const Q49 = { open: !1, rows: new Map(), showPlayed: !1, upLimit: 150, seq: 0 },
  durOf49 = (e) => +(e && (e.durSec || e.dur || (e.duration > 1e3 ? e.duration / 1e3 : e.duration))) || 0,
  totalTxt49 = (e) => {
    if (!(e = Math.round(e))) return "";
    const t = Math.floor(e / 3600),
      s = Math.round((e % 3600) / 60);
    return t ? t + " h " + s + " min" : s + " min";
  },
  saveable49 = (e) =>
    e &&
    e.id &&
    !e.scanner &&
    !e.live &&
    !e.station &&
    !e.episode &&
    !e.podcast &&
    /^[A-Za-z0-9_-]{11}$|^local_/.test(e.id),
  kind49 = (e) => (e.scanner ? "📡 " : e.live || e.station ? "📻 " : e.episode || e.podcast ? "🎙 " : "");
function qRow49(e, t, s) {
  const a = "q" + ++Q49.seq;
  Q49.rows.set(a, e);
  const n = durOf49(e);
  return `<div class="row q49 ${t}" data-q49="${a}">${artHTML(e)}<div class="meta" data-qgo49="${a}"><div class="t">${kind49(e)}${esc(e.title || "Untitled")}</div><div class="s"><span>${esc(e.artist || "")}</span></div></div>${n ? `<span class="qd49">${fmt(n)}</span>` : ""}${s || ""}</div>`;
}
function queueHTML49() {
  Q49.rows.clear();
  const e = P.cur,
    t = P.queue.slice(P.idx + 1),
    s = P.queue.slice(0, Math.max(0, P.idx)),
    a = t.reduce((e, t) => e + durOf49(t), 0),
    n = String(P.ctx || "").trim();
  let o = `<div class="qhead49"><div class="meta"><div class="t">Queue</div><div class="s">${n && "LIBRARY" !== n ? "Playing from " + esc(n.charAt(0) + n.slice(1).toLowerCase()) : "Playing from your library"}</div></div><button class="ib" data-qx49="1" aria-label="Close">${ICON.close}</button></div>`;
  o +=
    '<div class="label q49l">Now playing</div>' +
    qRow49(e, "playing", `<span class="eq ${audio.paused ? "paused" : ""}"><i></i><i></i><i></i></span>`);
  const l = t.every((e) => e.scanner)
    ? ["call", "calls"]
    : t.every((e) => e.episode || e.podcast)
      ? ["episode", "episodes"]
      : t.every((e) => e.live || e.station)
        ? ["station", "stations"]
        : ["song", "songs"];
  if (
    ((o += `<div class="label q49l">Up next <span class="r">${t.length ? t.length + " " + l[1 === t.length ? 0 : 1] + (a ? " · " + totalTxt49(a) : "") : ""}</span></div>`),
    t.length)
  ) {
    o += `<div class="qacts49"><button class="chip small" data-qa49="shuffle">⤮ Shuffle</button>${P.queue.slice(P.idx).some(saveable49) ? '<button class="chip small" data-qa49="save">＋ Save as playlist</button>' : ""}<button class="chip small" data-qa49="clear">Clear</button></div>`;
    let s = DJ.on && DJ.meta.get(e) ? DJ.meta.get(e).set : null;
    ((o +=
      '<div class="qlist49" id="qUp49">' +
      t
        .slice(0, Q49.upLimit)
        .map((e) => {
          let t = "";
          if (DJ.on) {
            const a = DJ.meta.get(e);
            a &&
              a.set &&
              a.set !== s &&
              ((s = a.set), (t = `<div class="qset49">🎧 ${esc(a.set.title || "Next DJ set")}</div>`));
          }
          return (
            t +
            qRow49(
              e,
              "up",
              `<button class="ib qh49" data-qdrag49="1" aria-label="Drag to reorder">≡</button><button class="ib qrm49" data-qrm49="1" aria-label="Remove from queue">${ICON.close}</button>`,
            )
          );
        })
        .join("") +
      "</div>"),
      t.length > Q49.upLimit &&
        (o += `<button class="btn ghost small qmore49" data-qa49="more">Show ${Math.min(150, t.length - Q49.upLimit)} more</button>`));
  } else
    o += `<p class="stat q49e">${e.live || e.station ? "Live radio keeps playing until you stop it." : e.scanner ? "New calls will be added as they come in." : "Nothing up next" + (P.radio || DJ.on ? " — more songs will be added automatically" : !prefs.endless || e.episode || e.podcast ? "" : " — similar songs will keep playing") + "."}</p>`;
  return (
    s.length &&
      ((o += `<button class="label q49l q49p" data-qa49="played">Played <span class="r">${s.length} · ${Q49.showPlayed ? "hide" : "show"}</span></button>`),
      Q49.showPlayed &&
        (o +=
          '<div class="qlist49 played49">' +
          s
            .slice(-60)
            .reverse()
            .map((e) => qRow49(e, "past"))
            .join("") +
          "</div>")),
    o
  );
}
function renderQ49(e) {
  if (!Q49.open || !$("#sheet").classList.contains("show")) return void (Q49.open = !1);
  if (!P.cur || P.idx < 0) return void closeSheet();
  qLen49 = P.queue.length;
  const t = $("#sheetBody"),
    s = $("#sheet"),
    a = s.scrollTop;
  ((t.innerHTML = queueHTML49()), e && (s.scrollTop = a));
  try {
    "function" == typeof renderBelow7 && renderBelow7();
  } catch (e) {}
}
((queueSheet = function () {
  P.cur
    ? ((Q49.showPlayed = !1),
      (Q49.upLimit = 150),
      (Q49.drag = !1),
      openSheet('<div class="q49wrap"></div>', () => !0),
      $("#sheet").classList.add("qsheet49"),
      (Q49.open = !0),
      renderQ49(),
      ($("#sheet").scrollTop = 0))
    : toast("Nothing is playing yet");
}),
  (window.queueSheet = queueSheet),
  $("#queueBtn") && ($("#queueBtn").onclick = queueSheet));
const _closeSheet49 = closeSheet;
((closeSheet = function () {
  return ((Q49.open = !1), $("#sheet").classList.remove("qsheet49"), _closeSheet49.apply(this, arguments));
}),
  (window.closeSheet = closeSheet));
const _openSheet49 = openSheet;
((openSheet = function () {
  return ((Q49.open = !1), $("#sheet").classList.remove("qsheet49"), _openSheet49.apply(this, arguments));
}),
  (window.openSheet = openSheet));
const _loadCur49 = loadCur;
((loadCur = async function () {
  const e = await _loadCur49.apply(this, arguments);
  return (Q49.open && renderQ49(!0), e);
}),
  (window.loadCur = loadCur),
  vInterval(() => {
    if (!Q49.open) return;
    if (!P.cur) return void renderQ49();
    P.queue.length !== qLen49 && ((qLen49 = P.queue.length), Q49.drag || renderQ49(!0));
    const e = $("#sheet .q49.playing .eq");
    e && e.classList.toggle("paused", audio.paused);
  }, 700));
const tOf49 = (e) => Q49.rows.get(e.closest("[data-q49]").dataset.q49);
($("#sheet").addEventListener(
  "click",
  (e) => {
    if (!Q49.open) return;
    const t = e.target.closest("[data-qx49]"),
      s = e.target.closest("[data-qgo49]"),
      a = e.target.closest("[data-qrm49]"),
      n = e.target.closest("[data-qa49]");
    if (!(t || s || a || n)) return;
    if ((e.stopPropagation(), t)) return void closeSheet();
    if (s) {
      const e = tOf49(s),
        t = P.queue.indexOf(e);
      if (t < 0 || t === P.idx) return;
      return ((P.idx = t), void loadCur(!0));
    }
    if (a) {
      const e = a.closest(".row"),
        t = tOf49(a),
        s = P.queue.indexOf(t);
      if (s < 0 || s === P.idx) return;
      if ((P.queue.splice(s, 1), P.orig)) {
        const e = P.orig.indexOf(t);
        e >= 0 && P.orig.splice(e, 1);
      }
      return (
        s < P.idx && P.idx--,
        (qLen49 = P.queue.length),
        e.classList.add("gone49"),
        void setTimeout(() => renderQ49(!0), 180)
      );
    }
    const o = n.dataset.qa49;
    if ("played" === o) ((Q49.showPlayed = !Q49.showPlayed), renderQ49(!0));
    else if ("more" === o) ((Q49.upLimit += 150), renderQ49(!0));
    else if ("shuffle" === o) {
      const e = P.queue.splice(P.idx + 1);
      for (let t = e.length - 1; t > 0; t--) {
        const s = Math.floor(Math.random() * (t + 1));
        [e[t], e[s]] = [e[s], e[t]];
      }
      (P.queue.push(...e), (qLen49 = P.queue.length), renderQ49(!0), toast("Shuffled what's up next", 1500));
    } else if ("clear" === o) {
      const e = P.queue.length - P.idx - 1;
      (P.queue.splice(P.idx + 1),
        P.orig && (P.orig = null),
        (qLen49 = P.queue.length),
        renderQ49(!0),
        toast("Cleared " + e + " song" + (1 === e ? "" : "s") + " from the queue", 1800));
    } else if ("save" === o) {
      const e = P.queue.slice(P.idx).filter(saveable49);
      if (!e.length) return void toast("Nothing in the queue can be saved as a playlist");
      dialog(
        "SAVE QUEUE",
        [
          {
            label: "Playlist name",
            value: "Queue · " + new Date().toLocaleDateString([], { month: "short", day: "numeric" }),
          },
        ],
        "Save",
      ).then((t) => {
        if (!t) return;
        const s = newPlaylist(t[0] || "My queue");
        for (const t of e)
          (s.ids.includes(t.id) || s.ids.push(t.id),
            inLib(t.id) ||
              songMeta[t.id] ||
              (songMeta[t.id] = {
                title: t.title,
                artist: t.artist,
                album: t.album || "",
                thumb: t.thumb || ytThumb(t.id),
                durSec: durOf49(t),
              }));
        (saveMeta(), savePl());
        try {
          renderPlaylists();
        } catch (e) {}
        toast("Saved " + s.ids.length + " songs as “" + s.name + "”", 2400);
      });
    }
  },
  !0,
),
  $("#sheet").addEventListener(
    "pointerdown",
    (e) => {
      const t = e.target.closest("[data-qdrag49]");
      if (!t || !Q49.open) return;
      (e.preventDefault(), e.stopPropagation());
      const s = t.closest(".row"),
        a = s.parentElement,
        n = [...a.querySelectorAll(".row")],
        o = n.indexOf(s),
        l = s.getBoundingClientRect().height + 6,
        i = e.clientY,
        r = $("#sheet");
      let c = o,
        d = 0;
      ((Q49.drag = !0), s.classList.add("drag49"), a.classList.add("dragging49"));
      try {
        t.setPointerCapture(e.pointerId);
      } catch (e) {}
      const move = (e) => {
          const t = e.clientY - i;
          ((s.style.transform = `translateY(${t}px)`),
            (c = Math.max(0, Math.min(n.length - 1, o + Math.round(t / l)))),
            n.forEach((e, t) => {
              if (e === s) return;
              const a = o < c && t > o && t <= c ? -l : o > c && t < o && t >= c ? l : 0;
              e.style.transform = a ? `translateY(${a}px)` : "";
            }),
            cancelAnimationFrame(d));
          const a = r.getBoundingClientRect(),
            u = e.clientY < a.top + 60 ? -8 : e.clientY > a.bottom - 60 ? 8 : 0;
          u &&
            (d = requestAnimationFrame(() => {
              r.scrollTop += u;
            }));
        },
        up = () => {
          if (
            (t.removeEventListener("pointermove", move),
            t.removeEventListener("pointerup", up),
            t.removeEventListener("pointercancel", up),
            cancelAnimationFrame(d),
            (Q49.drag = !1),
            c !== o)
          ) {
            const e = tOf49(s),
              t = P.queue.indexOf(e);
            t > P.idx && (P.queue.splice(t, 1), P.queue.splice(P.idx + 1 + c, 0, e));
          }
          renderQ49(!0);
        };
      (t.addEventListener("pointermove", move),
        t.addEventListener("pointerup", up),
        t.addEventListener("pointercancel", up));
    },
    !0,
  ),
  document.querySelectorAll("nav button[data-v]").forEach((e) =>
    e.addEventListener(
      "click",
      () => {
        const t = $("#page");
        if (t && t.classList.contains("show")) ((pageStack.length = 0), t.classList.remove("show"));
        else if (e.dataset.v === curView) {
          const e = $("#v-" + curView);
          e && e.scrollTo({ top: 0, behavior: "smooth" });
        }
      },
      !0,
    ),
  ));
const LAB49 = [
  ["#miniPrev", "Previous"],
  ["#miniNext", "Next"],
  ["#prevBtn", "Previous"],
  ["#nextBtn", "Next"],
  ["#closeFull", "Close player"],
  ["#fullMore", "More options"],
  ["#shuffleBtn", "Shuffle"],
  ["#repeatBtn", "Repeat"],
  ["[data-menu]", "More options"],
  ["[data-retry]", "Retry download"],
  ["[data-rmh]", "Remove from history"],
  ["[data-dj=start]", "Start the AI DJ"],
  ["[data-dj=settings]", "DJ settings"],
  ['[data-o="settings"]', "Settings"],
  ["[data-save6]", "Save to your library"],
  ["[data-rm]", "Remove"],
  ["#lyrFacts", "Song info"],
  [".ib.more", "More options"],
];
function label49(e) {
  e = e || document;
  for (const [t, s] of LAB49)
    e.querySelectorAll(t).forEach((e) => {
      e.getAttribute("aria-label") ||
        (e.textContent || "").replace(/[\s -⯿]/g, "") ||
        e.setAttribute("aria-label", s);
    });
  const t = !audio.paused;
  ["#playBtn", "#miniPlay"].forEach((e) => {
    const s = $(e);
    s && s.setAttribute("aria-label", t ? "Pause" : "Play");
  });
  const s = $("#shuffleBtn");
  s && s.setAttribute("aria-pressed", String(!!prefs.shuffle));
  const a = $("#repeatBtn");
  a &&
    a.setAttribute("aria-label", ["Repeat: off", "Repeat: all", "Repeat: one"][0 | prefs.repeat] || "Repeat");
}
let lab49T = null;
const LAB49Q = new Set();
function labelNew49() {
  lab49T = null;
  const e = [...LAB49Q];
  LAB49Q.clear();
  for (const t of e)
    if (t.isConnected)
      for (const [e, s] of LAB49) {
        const hit = (e) => {
          e.getAttribute("aria-label") ||
            (e.textContent || "").replace(/[\s -⯿]/g, "") ||
            e.setAttribute("aria-label", s);
        };
        (t.matches && t.matches(e) && hit(t), t.querySelectorAll(e).forEach(hit));
      }
}
function segFit49() {
  document.querySelectorAll(".seg").forEach((e) => {
    const t = e.scrollWidth > e.clientWidth + 2;
    if (
      (e.classList.toggle("over49", t),
      e.classList.toggle("end49", e.scrollLeft + e.clientWidth >= e.scrollWidth - 30),
      !t)
    )
      return;
    const s = e.querySelector("button.on");
    if (!s) return;
    const a = s.offsetLeft - e.offsetLeft,
      n = a + s.offsetWidth;
    (a < e.scrollLeft
      ? (e.scrollLeft = a - 8)
      : n > e.scrollLeft + e.clientWidth && (e.scrollLeft = n - e.clientWidth + 8),
      e.classList.toggle("end49", e.scrollLeft + e.clientWidth >= e.scrollWidth - 30));
  });
}
(new MutationObserver((e) => {
  for (const t of e) for (const e of t.addedNodes) 1 === e.nodeType && LAB49Q.add(e);
  LAB49Q.size && !lab49T && (lab49T = setTimeout(labelNew49, 80));
}).observe(document.body, { childList: !0, subtree: !0 }),
  ["play", "pause"].forEach((e) => document.addEventListener(e, () => label49(), !0)),
  document.addEventListener(
    "click",
    (e) => {
      e.target.closest("#shuffleBtn,#repeatBtn") && setTimeout(() => label49(), 60);
    },
    !0,
  ),
  label49(),
  document.addEventListener(
    "click",
    (e) => {
      e.target.closest(".seg") && setTimeout(segFit49, 50);
    },
    !0,
  ),
  document.addEventListener(
    "scroll",
    (e) => {
      e.target.classList &&
        e.target.classList.contains("seg") &&
        e.target.classList.toggle(
          "end49",
          e.target.scrollLeft + e.target.clientWidth >= e.target.scrollWidth - 30,
        );
    },
    !0,
  ),
  addEventListener("resize", () => setTimeout(segFit49, 100)),
  vInterval(segFit49, 1500),
  setTimeout(segFit49, 600));
const _show49 = show;
function xlabels49() {
  document.querySelectorAll("#extras > button").forEach((e) => {
    [...e.childNodes].forEach((t) => {
      if (3 === t.nodeType && t.textContent.trim()) {
        const s = document.createElement("span");
        ((s.className = "xl49"), (s.textContent = t.textContent.trim()), e.replaceChild(s, t));
      }
    });
  });
}
((show = function () {
  const e = _show49.apply(this, arguments);
  return (setTimeout(segFit49, 60), e);
}),
  (window.show = show),
  setTimeout(xlabels49, 300),
  setInterval(xlabels49, 2e3),
  new MutationObserver(() => xlabels49()).observe($("#extras") || document.body, {
    childList: !0,
    subtree: !0,
    characterData: !0,
  }));
const _back49 = window.handleBack;
window.handleBack = () => {
  const vis = (e) => {
      const t = document.querySelector(e);
      return !!t && "none" !== getComputedStyle(t).display && t.getBoundingClientRect().height > 0;
    },
    tap = (e) => {
      const t = document.querySelector(e);
      return !!t && (t.click(), !0);
    };
  if (!$("#dlg").classList.contains("show") && !$("#sheet").classList.contains("show")) {
    if (vis("#alarmScr")) return void toast("Tap Stop or Snooze", 1600);
    if (vis("#hear20") && tap('#hear20 [data-h20="close"]')) return;
    if (vis("#cal20") && tap('#cal20 [data-c20="close"]')) return;
    if (document.getElementById("recap8"))
      return void (tap('#recap8 [data-rc8="close"]') || document.getElementById("recap8").remove());
    if (vis("#vizFull") && $("#vizFull").classList.contains("show") && tap('#vizFull [data-vz="close"]'))
      return;
    if (vis("#tour") && tap('#tour [data-t="skip"]')) return;
    if (document.getElementById("drive11") && tap('#drive11 [data-d11="pass"]')) return;
  }
  return _back49();
};
let djStart49 = null;
const _djStart49 = djStart;
((djStart = function () {
  return (
    djStart49 ||
    ((djStart49 = Promise.resolve(_djStart49.apply(this, arguments)).finally(() => {
      setTimeout(() => {
        djStart49 = null;
      }, 300);
    })),
    djStart49)
  );
}),
  (window.djStart = djStart));
