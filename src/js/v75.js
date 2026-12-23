const RT75 = load("recentThemes75", []);
function noteTheme75() {
  const e = prefs.theme;
  if (!e || RT75[0] === e) return;
  const t = RT75.indexOf(e);
  (t >= 0 && RT75.splice(t, 1),
    RT75.unshift(e),
    (RT75.length = Math.min(RT75.length, 6)),
    save("recentThemes75", RT75));
}
const _applyTheme75 = applyTheme;
function themeName75(e) {
  return (("undefined" != typeof THEMES2 && THEMES2[e]) || {}).n || e.charAt(0).toUpperCase() + e.slice(1);
}
function quickThemes75() {
  const e = RT75.filter((e) => THEMES2[e]).slice(0, 4),
    t = Object.keys(THEMES2)
      .filter((t) => !e.includes(t))
      .slice(0, Math.max(0, 4 - e.length));
  openSheet(
    `<div class="qt75"><div class="h"><div class="meta"><div class="t">Switch theme</div><div class="s">Your recent themes · hold the logo any time</div></div></div>\n    <div class="qtl75">${e
      .concat(t)
      .map(
        (e) =>
          `<button class="qtb75${e === prefs.theme ? " on" : ""}" data-o="${e}">${esc(themeName75(e))}${e === prefs.theme ? " ✓" : ""}</button>`,
      )
      .join("")}</div>\n    <button class="btn ghost full" data-o="__all">All themes…</button></div>`,
    (e) => {
      if ("__all" === e)
        return (
          show("settings"),
          void setTimeout(() => {
            const e = document.querySelector('[data-cat="look"]');
            e && e.click();
          }, 50)
        );
      ((prefs.theme = e), savePrefs(), applyTheme(), toast("Theme · " + themeName75(e), 1500));
    },
  );
}
((applyTheme = function () {
  const e = _applyTheme75.apply(this, arguments);
  try {
    noteTheme75();
  } catch (e) {}
  try {
    store.setItem(
      "themeCls75",
      [...document.body.classList]
        .filter((e) => /^(th61-|pl61-|thbtn61$|p37$|lightacc73$)/.test(e))
        .join(" "),
    );
  } catch (e) {}
  return e;
}),
  (window.quickThemes75 = quickThemes75),
  (() => {
    const e = document.querySelector(".logo");
    if (!e) return;
    let t = null,
      n = !1;
    const start = () => {
        ((n = !1),
          clearTimeout(t),
          (t = setTimeout(() => {
            n = !0;
            try {
              navigator.vibrate && navigator.vibrate(20);
            } catch (e) {}
            quickThemes75();
          }, 550)));
      },
      stop = () => clearTimeout(t);
    (e.addEventListener("touchstart", start, { passive: !0 }),
      e.addEventListener("mousedown", start),
      ["touchend", "touchmove", "touchcancel", "mouseup", "mouseleave"].forEach((t) =>
        e.addEventListener(t, stop, { passive: !0 }),
      ),
      e.addEventListener(
        "click",
        (e) => {
          n && (e.stopPropagation(), e.preventDefault(), (n = !1));
        },
        !0,
      ),
      e.addEventListener("contextmenu", (e) => {
        e.preventDefault();
      }));
  })());
const EARN75 = load("earned75", null);
let earned75 = EARN75 ? new Set(EARN75.a) : null,
  rank75 = EARN75 ? EARN75.r : -1;
function checkEarn75(e) {
  if ("function" != typeof stats74) return;
  const t = stats74(),
    n = achList74(t)
      .filter((e) => e.done)
      .map((e) => e.id);
  if (null == earned75)
    return ((earned75 = new Set(n)), (rank75 = t.rank), void save("earned75", { a: n, r: rank75 }));
  const a = n.filter((e) => !earned75.has(e)),
    s = CX74[prefs.theme] ? prefs.theme : "function" == typeof themedPlayer61 ? themedPlayer61() : null,
    r = s && CX74[s],
    nameOf = (e) => {
      const t = ACH74.findIndex((t) => t[0] === e);
      return r ? r.ach[t] : ACHDESC74[e];
    };
  (e ||
    (a
      .slice(0, 2)
      .forEach((e, t) =>
        setTimeout(() => toast((r ? r.unit + " earned · " : "Achievement · ") + nameOf(e), 3500), 3800 * t),
      ),
    t.rank > rank75 &&
      rank75 >= 0 &&
      setTimeout(
        () => toast(r ? "Rank up · " + r.ranks[t.rank] : "Level up · rank " + (t.rank + 1) + " of 10", 3500),
        3800 * a.length,
      )),
    a.forEach((e) => earned75.add(e)),
    (rank75 = Math.max(rank75, t.rank)),
    save("earned75", { a: [...earned75], r: rank75 }));
}
if ("function" == typeof ses7End) {
  const e = ses7End;
  ((ses7End = function () {
    const t = e.apply(this, arguments);
    return (
      setTimeout(() => {
        try {
          checkEarn75();
        } catch (e) {}
      }, 400),
      t
    );
  }),
    (window.ses7End = ses7End));
}
setTimeout(() => {
  try {
    checkEarn75(!0);
  } catch (e) {}
}, 3e3);
