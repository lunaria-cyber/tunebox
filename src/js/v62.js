regTheme61(
  "grim",
  {
    n: "Grimdark",
    c1: "214,176,74",
    c2: "168,22,22",
    c3: "232,214,172",
    bg: "#0b0806",
    text: "#efe2c6",
    muted: "#9a8a70",
  },
  "grim",
  "Grimdark reliquary",
);
const LITANY62 = [
  "IN SONO VERITAS",
  "CANTUS NUMQUAM DESINIT",
  "AD MAIOREM MUSICAE GLORIAM",
  "AUDI · CREDE · CANE",
  "DE PROFUNDIS CLAMAVI",
  "NOX EST PERPETUA",
  "SILENTIUM EST HOSTIS",
  "PER TENEBRAS AD SONUM",
  "MEMENTO CANTARE",
  "LUX IN TENEBRIS LUCET",
];
function rose62(e, t) {
  const i = ["#9b1010", "#1c3a8a", "#c9971e", "#1f6b3a"],
    pt = (e, t) => [(500 + Math.cos(e) * t).toFixed(1), (500 + Math.sin(e) * t).toFixed(1)];
  let r = "",
    o = "",
    s = "";
  for (let e = 0; e < 16; e++) {
    const t = (e / 16) * Math.PI * 2 - Math.PI / 2,
      o = ((e + 1) / 16) * Math.PI * 2 - Math.PI / 2,
      l = (t + o) / 2,
      [c, a] = pt(t + 0.03, 250),
      [n, d] = pt(o - 0.03, 250),
      [f, $] = pt(o - 0.05, 430),
      [g, p] = pt(t + 0.05, 430),
      [y, h] = pt(l, 470);
    r += `<path class="pn62 g${e % 4}" style="animation-delay:${(0.7 * -e).toFixed(1)}s" d="M${c} ${a} L${g} ${p} Q${y} ${h} ${f} ${$} L${n} ${d} Z" fill="${i[e % 4]}"/>`;
    const [x, u] = pt(l, 340);
    ((r += `<circle cx="${x}" cy="${u}" r="26" fill="${i[(e + 2) % 4]}" class="pn62 g${(e + 2) % 4}" style="animation-delay:${(0.5 * -e).toFixed(1)}s"/>`),
      (s += `<line x1="${pt(t, 150)[0]}" y1="${pt(t, 150)[1]}" x2="${pt(t, 470)[0]}" y2="${pt(t, 470)[1]}"/>`));
  }
  for (let e = 0; e < 8; e++) {
    const t = (e / 8) * Math.PI * 2 - Math.PI / 2,
      [r, s] = pt(t, 190);
    o += `<ellipse cx="${r}" cy="${s}" rx="48" ry="70" transform="rotate(${((180 * t) / Math.PI + 90).toFixed(1)} ${r} ${s})" fill="${i[(e + 1) % 4]}" class="pn62 g${(e + 1) % 4}" style="animation-delay:${(-e).toFixed(1)}s"/>`;
  }
  return `<g class="rose62">\n    <circle cx="500" cy="500" r="${t || 490}" fill="#1a120c"/>\n    <g filter="url(#glw62${e})">${r}${o}</g>\n    <g stroke="#120c08" stroke-width="10" fill="none">${s}<circle cx="500" cy="500" r="250"/><circle cx="500" cy="500" r="430"/><circle cx="500" cy="500" r="120"/></g>\n    <circle cx="500" cy="500" r="472" fill="none" stroke="#3a2c1e" stroke-width="22"/><circle cx="500" cy="500" r="472" fill="none" stroke="#6b5434" stroke-width="3" stroke-dasharray="4 10"/>\n    <circle cx="500" cy="500" r="96" fill="#b8860b" class="pn62 g2"/><circle cx="500" cy="500" r="96" fill="none" stroke="#120c08" stroke-width="12"/>\n    <path d="M500 432 L520 480 L568 500 L520 520 L500 568 L480 520 L432 500 L480 480Z" fill="#f4d58a" opacity=".85"/></g>`;
}
function cathedral62(e) {
  let t = "",
    i = -30;
  for (; i < 1030;) {
    const e = R61(40, 90),
      r = R61(180, 430),
      o = 1e3,
      s = o - r;
    ((t += `<path d="M${i} ${o} L${i} ${s + 0.35 * r} L${i + 0.15 * e} ${s + 0.3 * r} L${i + 0.5 * e} ${s} L${i + 0.85 * e} ${s + 0.3 * r} L${i + e} ${s + 0.35 * r} L${i + e} ${o} Z"/>`),
      (t += `<path d="M${i + 0.5 * e - 2} ${s - 26} h4 v26 h-4z M${i + 0.5 * e - 9} ${s - 18} h18 v4 h-18z"/>`));
    for (let o = 1; o < 4; o++)
      t += `<circle cx="${(i + 0.5 * e - (0.35 * e * o) / 4).toFixed(0)}" cy="${(s + (0.3 * r * o) / 4 + 4).toFixed(0)}" r="3"/>`;
    (Math.random() < 0.5 &&
      (t += `<path d="M${i + 0.3 * e} ${o - 0.45 * r} q${0.2 * e} -30 ${0.4 * e} 0 v40 h-${0.4 * e}z" fill="#3a1608" opacity=".9"/>`),
      (i += e + R61(-6, 18)));
  }
  return t;
}
function grimScene62(e) {
  let t = "";
  for (let e = 0; e < 40; e++)
    t += `<circle class="ds62" cx="${R61(250, 760).toFixed(0)}" cy="${R61(200, 900).toFixed(0)}" r="${R61(1, 2.6).toFixed(1)}" style="animation-delay:${R61(-20, 0).toFixed(1)}s;animation-duration:${R61(14, 26).toFixed(0)}s"/>`;
  let i = "";
  for (let e = 0; e < 7; e++)
    i += `<ellipse class="sm62" cx="${R61(100, 900).toFixed(0)}" cy="1000" rx="${R61(80, 160).toFixed(0)}" ry="${R61(40, 80).toFixed(0)}" style="animation-delay:${R61(-30, 0).toFixed(1)}s"/>`;
  return `<svg class="grim62 ${e}" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>\n      <radialGradient id="gsky62${e}" cx="50%" cy="25%" r="80%"><stop offset="0" stop-color="#2a1a10"/><stop offset=".55" stop-color="#120b07"/><stop offset="1" stop-color="#060403"/></radialGradient>\n      <linearGradient id="gray62${e}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd27a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></linearGradient>\n      <filter id="glw62${e}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>\n      <filter id="sblur62${e}"><feGaussianBlur stdDeviation="30"/></filter></defs>\n    <rect width="1000" height="1000" fill="url(#gsky62${e})"/>\n    <g transform="translate(320 70) scale(.36)">${rose62(e)}</g>\n    <g class="rays62"><polygon points="430,150 570,150 760,1000 240,1000" fill="url(#gray62${e})"/><polygon points="470,170 520,170 640,1000 330,1000" fill="url(#gray62${e})" opacity=".7"/></g>\n    <g class="dust62">${t}</g>\n    <g class="smk62" filter="url(#sblur62${e})">${i}</g>\n    <g fill="#070504">${cathedral62(e)}</g>\n  </svg>`;
}
!(function buildGrim62() {
  const e = $("#bg");
  e && !e.querySelector(".grim62.a62") && e.insertAdjacentHTML("beforeend", grimScene62("a62"));
  const t = $("#full");
  if (
    (t && !t.querySelector(".grim62.p62") && t.insertAdjacentHTML("afterbegin", grimScene62("p62")),
    t && !t.querySelector(".lit62"))
  ) {
    const e = LITANY62.map((e) => `<span>${e}</span><i>✠</i>`).join("");
    t.insertAdjacentHTML(
      "beforeend",
      `<div class="lit62" aria-hidden="true"><div>${e}${e}</div></div>\n      <div class="cnd62 l" aria-hidden="true">${[1, 0.72, 0.86].map((e, t) => `<i class="cd62" style="--h:${e};--fd:${(1.6 + 0.37 * t).toFixed(2)}s"><b></b></i>`).join("")}</div>\n      <div class="cnd62 r" aria-hidden="true">${[0.8, 1, 0.66].map((e, t) => `<i class="cd62" style="--h:${e};--fd:${(1.9 + 0.29 * t).toFixed(2)}s"><b></b></i>`).join("")}</div>`,
    );
  }
  const i = document.querySelector("#orbit .pd37");
  if (i && !i.querySelector(".gfr62")) {
    const corner = (e) =>
      `<svg class="gco62 ${e}" viewBox="0 0 60 60"><path d="M4 56 V22 Q4 4 22 4 H56" fill="none" stroke="url(#gold62)" stroke-width="5"/><path d="M14 46 V26 Q14 14 26 14 H46" fill="none" stroke="url(#gold62)" stroke-width="2"/><circle cx="12" cy="12" r="7" fill="url(#gold62)"/><path d="M12 5 L14 10 L19 12 L14 14 L12 19 L10 14 L5 12 L10 10Z" fill="#5a1010"/></svg>`;
    i.insertAdjacentHTML(
      "beforeend",
      `<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="gold62" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".3" stop-color="#d4a83a"/><stop offset=".6" stop-color="#7a5414"/><stop offset=".8" stop-color="#e8c060"/><stop offset="1" stop-color="#6a4410"/></linearGradient></defs></svg>\n      <svg class="grose62" viewBox="0 0 1000 1000"><defs><filter id="glw62r" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>${rose62("r")}</svg>\n      <div class="gfr62">${corner("tl")}${corner("tr")}${corner("bl")}${corner("br")}</div>\n      <div class="seal62"><i class="rb62 a"></i><i class="rb62 b"></i><svg viewBox="0 0 80 80"><defs><radialGradient id="wax62" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#d23a2a"/><stop offset=".6" stop-color="#8e1010"/><stop offset="1" stop-color="#4a0606"/></radialGradient></defs>\n        <path d="M40 3 C52 4 58 9 66 14 C74 22 77 30 77 40 C76 52 72 60 64 67 C56 74 48 77 40 77 C28 76 20 72 13 65 C6 57 3 49 3 40 C4 28 8 20 15 13 C22 7 30 3 40 3Z" fill="url(#wax62)"/>\n        <circle cx="40" cy="40" r="25" fill="none" stroke="#5a0808" stroke-width="2.5"/><circle cx="40" cy="40" r="21" fill="none" stroke="#c84030" stroke-width="1" opacity=".6"/>\n        <path d="M40 22c-8 0-13 5.4-13 12 0 4 2 7 4.5 8.8V48h4v-3h3v3h3v-3h3v3h4v-5.2c2.5-1.8 4.5-4.8 4.5-8.8C53 27.4 48 22 40 22z" fill="#6a0a0a"/><circle cx="34.5" cy="34" r="3.4" fill="#c43828"/><circle cx="45.5" cy="34" r="3.4" fill="#c43828"/></svg></div>`,
    );
  }
})();
const GR62 = { lit: 0 };
((ONSONG61.grim = () => {
  const e = $("#orbit .pd37");
  if (!e || prefs.calm) return;
  const t = document.createElement("i");
  ((t.className = "toll62"),
    e.appendChild(t),
    setTimeout(() => t.remove(), 1700),
    $(".lit62 div") && GR62.lit++);
}),
  (LOOP61.grim = (e, t) => {
    $("#full").style.setProperty("--gb", t.toFixed(3));
  }));
