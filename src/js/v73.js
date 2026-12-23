function lightAcc73() {
  // v81: the accents are inline vars on <body> (set by applyTheme); reading them there avoids a forced
  // full-page style recalc in the middle of a theme switch. Falls back to computed style otherwise.
  const b = document.body.style,
    t = b.getPropertyValue("--c1").trim() ? b : getComputedStyle(document.body),
    lum = (t) => {
      const e = String(t)
        .split(",")
        .map((t) => +t / 255);
      if (e.length < 3 || e.some(isNaN)) return 0;
      const f = (t) => (t <= 0.03928 ? t / 12.92 : Math.pow((t + 0.055) / 1.055, 2.4));
      return 0.2126 * f(e[0]) + 0.7152 * f(e[1]) + 0.0722 * f(e[2]);
    },
    e = lum(t.getPropertyValue("--c1")),
    n = (0.9 * e + 0.75 * lum(t.getPropertyValue("--c2") || t.getPropertyValue("--c1"))) / 1.65;
  document.body.classList.toggle("lightacc73", n > 0.6 || e > 0.79);
}
const _applyTheme73 = applyTheme;
applyTheme = function () {
  const t = _applyTheme73.apply(this, arguments);
  try {
    lightAcc73();
  } catch (t) {}
  return t;
};
const MQ73 = window.matchMedia
  ? matchMedia("(orientation:landscape) and (min-width:700px)")
  : { matches: !1, addEventListener() {} };
function placeIntro73() {
  const t = document.querySelector(".intro59"),
    e = $("#orbit"),
    n = $("#full");
  if (!t || !e || !n) return;
  const c = MQ73.matches && "undead" === document.body.dataset.player ? e : n;
  t.parentElement !== c && c.appendChild(t);
}
try {
  MQ73.addEventListener("change", placeIntro73);
} catch (t) {}
const _applyTheme73b = applyTheme;
((applyTheme = function () {
  const t = _applyTheme73b.apply(this, arguments);
  try {
    placeIntro73();
  } catch (t) {}
  return t;
}),
  placeIntro73());
