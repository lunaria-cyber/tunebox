((THEMES2.undead = {
  n: "Undead",
  c1: "214,28,28",
  c2: "255,122,36",
  c3: "90,255,170",
  bg: "#070404",
  text: "#f1e6da",
  muted: "#94837a",
}),
  PSTYLES37.push(["undead", "Undead rounds"]),
  NEW37.push("undead"));
const UNDEAD_HEAD =
  'Impact,"Haettenschweiler","sans-serif-condensed","Arial Narrow Bold","Arial Narrow",sans-serif';
function embers58(e, t) {
  let s = "";
  for (let a = 0; a < e; a++)
    s += `<i class="${t}" style="--x:${(100 * Math.random()).toFixed(1)}%;--d:${(6 + 9 * Math.random()).toFixed(1)}s;--t:${(15 * -Math.random()).toFixed(1)}s;--s:${(1.5 + 3 * Math.random()).toFixed(1)}px;--w:${(60 * Math.random() - 30).toFixed(0)}px;--o:${(0.45 + 0.55 * Math.random()).toFixed(2)}"></i>`;
  return s;
}
!(function build58() {
  const e = document.getElementById("bg");
  e &&
    !document.getElementById("zbg58") &&
    e.insertAdjacentHTML(
      "beforeend",
      `<div id="zbg58" aria-hidden="true">\n    <i class="fog58 a"></i><i class="fog58 b"></i><i class="fog58 c"></i><div class="emb58">${embers58(18, "em58")}</div>\n    <i class="vig58"></i><i class="bolt58"></i></div>`,
    );
  const t = document.getElementById("full");
  t &&
    !t.querySelector(".zp58") &&
    t.insertAdjacentHTML(
      "afterbegin",
      `<div class="zp58" aria-hidden="true">\n    <i class="moon58"></i><i class="fog58 a"></i><i class="fog58 b"></i><div class="emb58">${embers58(26, "em58")}</div><i class="vig58"></i><i class="bolt58"></i></div>`,
    );
  const s = t && t.querySelector(".stage");
  s &&
    !s.querySelector(".hud58") &&
    s.insertAdjacentHTML(
      "beforeend",
      '<div class="hud58" aria-hidden="true">\n    <div class="rnd58"><small>ROUND</small><svg class="tal58" viewBox="0 0 120 80"></svg><b class="num58"></b></div>\n    <div class="pts58"><b>0</b><div class="pops58"></div></div></div>',
    );
  const a = document.querySelector("#orbit .pd37");
  (a &&
    !a.querySelector(".fr58") &&
    a.insertAdjacentHTML(
      "beforeend",
      '<div class="fr58"><i class="claw58"></i><i class="spl58 a"></i><i class="spl58 b"></i><i class="flk58"></i></div>',
    ),
    document.getElementById("chalk58") ||
      document.body.insertAdjacentHTML(
        "beforeend",
        '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="chalk58" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter></svg>',
      ));
})();
const Z58 = { round: 0, lastId: "", pts: 0, shown: -1, tick: 0, raf: 0, fb: new Uint8Array(64), bass: 0 },
  zOn58 = () => "undead" === prefs.playerStyle,
  zOpen58 = () => $("#full").classList.contains("open");
function tally58(e) {
  const r = (t) => ((7919 * e + 104729 * t) % 1e3) / 1e3 - 0.5;
  let t = "";
  for (let s = 0; s < Math.min(4, e); s++) {
    const e = 18 + 19 * s,
      a = 6 * r(s);
    t += `<path d="M${e + a} 10 L${e - 0.6 * a + 4 * r(s + 9)} 70" />`;
  }
  return (e >= 5 && (t += `<path d="M6 58 L${108 + 4 * r(5)} 18" />`), t);
}
function round58(e, t) {
  const s = $(".tal58"),
    a = $(".num58"),
    n = $(".rnd58");
  s &&
    a &&
    (e <= 5
      ? ((s.innerHTML = tally58(e)), (s.style.display = ""), (a.textContent = ""), (a.style.display = "none"))
      : ((s.style.display = "none"), (a.style.display = ""), (a.textContent = String(e))),
    t &&
      !prefs.calm &&
      (n.classList.remove("chg58"),
      n.offsetWidth,
      n.classList.add("chg58"),
      setTimeout(() => n.classList.remove("chg58"), 3200)));
}
function pop58(e, t) {
  const s = $(".pops58");
  if (!s || prefs.calm) return;
  const a = document.createElement("span");
  ((a.className = "pop58" + (t ? " big" : "")),
    (a.textContent = e),
    a.style.setProperty("--dx", (40 * Math.random() - 20).toFixed(0) + "px"),
    s.appendChild(a),
    setTimeout(() => a.remove(), 1500));
}
function addPts58(e, t) {
  Z58.pts += e;
  const s = $(".pts58 b");
  (s && (s.textContent = Z58.pts.toLocaleString()), t && pop58("+" + e, e >= 50));
}
function onSong58() {
  const e = P.cur;
  if (!e) return;
  const t = e.altOf || e.id;
  if (t === Z58.lastId) return;
  const s = !Z58.lastId;
  ((Z58.lastId = t), Z58.round++, zOn58() && (round58(Z58.round, !s), s || addPts58(50, zOpen58())));
}
setInterval(() => {
  (onSong58(),
    P.cur && !audio.paused && ++Z58.tick >= 10 && ((Z58.tick = 0), addPts58(10, zOn58() && zOpen58())));
}, 1e3);
const _toggleLike58 = toggleLike;
function pulse58() {
  if (((Z58.raf = 0), !zOn58() || !zOpen58())) return;
  Z58.raf = requestAnimationFrame(pulse58);
  let e = 0;
  if (!audio.paused) {
    let t = !1;
    try {
      t = ENG.freq(Z58.fb);
    } catch (e) {}
    if (t) e = ((Z58.fb[1] || 0) + (Z58.fb[2] || 0) + (Z58.fb[3] || 0) + (Z58.fb[4] || 0)) / 1020;
    else {
      const t = audio.currentTime || 0;
      e = 0.35 + 0.3 * Math.max(0, Math.sin(7.4 * t)) * (0.6 + 0.4 * Math.sin(1.3 * t));
    }
  }
  ((Z58.bass += (e - Z58.bass) * (e > Z58.bass ? 0.5 : 0.12)),
    $("#full").style.setProperty("--zb", Z58.bass.toFixed(3)));
}
((toggleLike = function (e) {
  const t = liked.has(e),
    s = _toggleLike58.apply(this, arguments);
  return (!t && liked.has(e) && zOn58() && addPts58(100, zOpen58()), s);
}),
  (window.toggleLike = toggleLike),
  vInterval(() => {
    zOn58() && zOpen58() && !Z58.raf && !prefs.calm && (Z58.raf = requestAnimationFrame(pulse58));
  }, 300));
const zTheme58 = () => "undead" === prefs.theme,
  _applyTheme58 = applyTheme;
((applyTheme = function () {
  const e = document.body.classList.contains("zmb58"),
    t = _applyTheme58.apply(this, arguments),
    s = zTheme58();
  return (
    document.body.classList.toggle("zmb58", s),
    s && document.body.style.setProperty("--head", UNDEAD_HEAD),
    s &&
      !e &&
      "undead" !== prefs.playerStyle &&
      ((prefs.playerBefore58 =
        ("function" == typeof themedPlayer61 && themedPlayer61(prefs.playerStyle)) ||
        "edge" === prefs.playerStyle
          ? prefs.basePlayer61 || prefs.playerBefore38 || "minimal"
          : prefs.playerStyle),
      (prefs.playerStyle = "undead"),
      savePrefs(),
      applyPlayerStyle()),
    !s &&
      e &&
      "undead" === prefs.playerStyle &&
      prefs.playerBefore58 &&
      ((prefs.playerStyle = prefs.playerBefore58),
      delete prefs.playerBefore58,
      savePrefs(),
      applyPlayerStyle()),
    (document.body.dataset.player = prefs.playerStyle),
    t
  );
}),
  (window.applyTheme = applyTheme));
const _aps58 = applyPlayerStyle;
((applyPlayerStyle = function () {
  const e = _aps58.apply(this, arguments);
  if (zOn58()) {
    round58(Math.max(1, Z58.round), !1);
    const e = $(".pts58 b");
    e && (e.textContent = Z58.pts.toLocaleString());
  } else $("#full").style.removeProperty("--zb");
  return e;
}),
  (window.applyPlayerStyle = applyPlayerStyle));
const _show58 = show;
((show = function () {
  const e = _show58.apply(this, arguments);
  if (zTheme58() && !prefs.calm) {
    const e = document.body;
    (e.classList.remove("zf58"),
      e.offsetWidth,
      e.classList.add("zf58"),
      setTimeout(() => e.classList.remove("zf58"), 520));
  }
  return e;
}),
  (window.show = show),
  applyTheme());
