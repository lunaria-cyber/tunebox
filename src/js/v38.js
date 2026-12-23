((THEMES2.edge = {
  n: "Neon Edge",
  c1: "252,238,10",
  c2: "0,236,255",
  c3: "255,32,72",
  bg: "#08080b",
  text: "#f4f2e6",
  muted: "#8e8c78",
}),
  PSTYLES37.push(["edge", "Neon Edge HUD"]),
  NEW37.push("edge"),
  (function build38() {
    const e = document.querySelector("#orbit .pd37");
    e &&
      !e.querySelector(".hud38") &&
      e.insertAdjacentHTML(
        "beforeend",
        '<div class="hud38">\n    <i class="br38 tl"></i><i class="br38 tr"></i><i class="br38 bl"></i><i class="br38 br"></i>\n    <i class="gl38 a"></i><i class="gl38 b"></i><i class="scan38"></i>\n    <div class="tag38 top"><b>// AUDIO.LINK</b><span class="st38">ONLINE</span></div>\n    <div class="tag38 bot"><span class="id38">TRK-0000</span><span class="sig38">SIGNAL ▮▮▮▮▯</span></div>\n    <div class="side38"><div><small>BPM</small><b class="bpm38">—</b></div><div><small>KEY</small><b class="key38">—</b></div><div><small>T-</small><b class="rem38">0:00</b></div></div>\n  </div>',
      );
  })());
const H38 = { id: "" };
function hud38() {
  if ("edge" !== prefs.playerStyle || !$("#full").classList.contains("open") || !P.cur) return;
  const e = P.cur,
    t = e.altOf || e.id;
  if (H38.id !== t) {
    H38.id = t;
    let s = 0;
    for (const e of String(t)) s = (31 * s + e.charCodeAt(0)) >>> 0;
    $(".id38").textContent =
      "TRK-" +
      (s % 65535).toString(16).toUpperCase().padStart(4, "0") +
      " · " +
      (e.file ? "LOCAL" : e.live ? "LIVE" : "STREAM");
  }
  const s = "function" == typeof bpm33 ? Math.round(bpm33(e)) : 0,
    a = "function" == typeof camelot33 ? camelot33(e) : null;
  (($(".bpm38").textContent = s ? String(s) : "—"), ($(".key38").textContent = a ? a.n + a.l : "—"));
  const n = audio.duration,
    l = audio.currentTime || 0;
  $(".rem38").textContent = n && isFinite(n) ? fmt(Math.max(0, n - l)) : "LIVE";
  const r = $(".st38");
  ((r.textContent = audio.paused ? "STANDBY" : "ONLINE"), r.classList.toggle("off", audio.paused));
  const o = audio.paused ? 1 : 3 + (Math.floor(Date.now() / 700) % 3);
  $(".sig38").textContent = "SIGNAL " + "▮".repeat(o) + "▯".repeat(5 - o);
}
function edgeOn38() {
  return "edge" === prefs.theme;
}
vInterval(hud38, 400);
const _applyTheme38 = applyTheme;
applyTheme = function () {
  const e = document.body.classList.contains("edge38"),
    t = _applyTheme38.apply(this, arguments),
    s = edgeOn38();
  return (
    document.body.classList.toggle("edge38", s),
    !s ||
      e ||
      "edge" === prefs.playerStyle ||
      prefs.edgeKeepPlayer ||
      ((prefs.playerBefore38 =
        ("function" == typeof themedPlayer61 && themedPlayer61(prefs.playerStyle)) ||
        "undead" === prefs.playerStyle
          ? prefs.basePlayer61 || prefs.playerBefore58 || "minimal"
          : prefs.playerStyle),
      (prefs.playerStyle = "edge"),
      savePrefs(),
      applyPlayerStyle()),
    !s &&
      e &&
      "edge" === prefs.playerStyle &&
      prefs.playerBefore38 &&
      ((prefs.playerStyle = prefs.playerBefore38),
      delete prefs.playerBefore38,
      savePrefs(),
      applyPlayerStyle()),
    (document.body.dataset.player = prefs.playerStyle),
    t
  );
};
const _show38 = show;
((show = function () {
  const e = _show38.apply(this, arguments);
  return (
    edgeOn38() &&
      !prefs.calm &&
      (document.body.classList.remove("gx38"),
      document.body.offsetWidth,
      document.body.classList.add("gx38"),
      setTimeout(() => document.body.classList.remove("gx38"), 380)),
    e
  );
}),
  (window.show = show));
const _renderHome38 = renderHome;
((renderHome = function () {
  const e = _renderHome38.apply(this, arguments);
  return (
    edgeOn38() &&
      $$("#homeOut .label").forEach((e, t) => {
        e.querySelector(".code38") ||
          e.insertAdjacentHTML(
            "afterbegin",
            `<span class="code38">${String(t + 1).padStart(2, "0")}//</span>`,
          );
      }),
    e
  );
}),
  applyTheme());
