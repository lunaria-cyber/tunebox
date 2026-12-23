(!(function () {
  const t = document.getElementById("djCap");
  if (!t) return;
  const upd = () => {
    const e = t.classList.contains("show") && t.offsetHeight > 0;
    if ((document.body.classList.toggle("capon40", e), e)) {
      const e = t.getBoundingClientRect();
      let n = 0;
      try {
        n = new DOMMatrixReadOnly(getComputedStyle(t).transform).m42 || 0;
      } catch (t) {}
      (document.body.style.setProperty("--capB40", Math.round(e.bottom - n) + "px"),
        document.body.style.setProperty("--capT40", Math.round(innerHeight - (e.top - n)) + "px"));
    }
  };
  try {
    new ResizeObserver(upd).observe(t);
  } catch (t) {}
  (new MutationObserver(upd).observe(t, {
    attributes: !0,
    attributeFilter: ["class", "style"],
    childList: !0,
    subtree: !0,
    characterData: !0,
  }),
    addEventListener("resize", upd),
    t.addEventListener("transitionend", upd),
    vInterval(upd, 1e3),
    upd());
})(),
  (function () {
    const t = document.getElementById("mini"),
      upd = () => {
        let e = 150;
        var n;
        ((n = t) &&
          n.offsetHeight > 0 &&
          "hidden" !== getComputedStyle(n).visibility &&
          t.classList.contains("show") &&
          (e = Math.max(e, Math.round(innerHeight - t.getBoundingClientRect().top + 12))),
          document.body.style.setProperty("--toastB40", e + "px"));
      };
    try {
      new ResizeObserver(upd).observe(t);
    } catch (t) {}
    (new MutationObserver(upd).observe(t, { attributes: !0, attributeFilter: ["class"] }),
      addEventListener("resize", upd),
      vInterval(upd, 1500),
      upd());
  })());
