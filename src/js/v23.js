const isPod23 = (e) =>
  !!e &&
  ("podcast" === e.source || e.podcast || "Podcast" === e.album || /^(ep|pod|local_ep_):?/.test(e.id || ""));
function albumInOrder23() {
  return /^ALBUM/.test(P.ctx || "") && !prefs.shuffle;
}
function noFade23() {
  const e = P.cur,
    n = P.queue[P.idx + 1];
  return albumInOrder23() || isPod23(e) || isPod23(n);
}
const _next23 = next;
if (
  ((next = function (e, n, ...t) {
    if (!(n > 0 && noFade23())) return _next23.call(this, e, n, ...t);
    P.xfading = !1;
  }),
  (window.next = next),
  "function" == typeof smartOn19)
) {
  const e = smartOn19;
  smartOn19 = function () {
    return !noFade23() && e.apply(this, arguments);
  };
}
const HP_NAME23 =
  /(buds|pods|headphone|headset|earphone|earbud|\bear\b|in-?ear|wh-|wf-|\bqc\s?\d|quietcomfort|momentum|\bmdr|\bath-|\bhd\s?\d|beats (studio|solo|fit|flex|powerbeats)|powerbeats|galaxy buds|pixel buds|nothing ear|soundcore (life|liberty|space)|jabra elite|tws)/i;
function kindFor23(e) {
  const n = "undefined" != typeof profiles13 && profiles13[e];
  if (n && n.kind) return n.kind;
  const [t, ...s] = String(e).split(":"),
    o = s.join(":");
  if ("wired" === t || "usb" === t) return "headphones";
  if ("bt" !== t) return "speaker";
  const i = n && n.s;
  return (i && i.hpModel && "none" !== i.hpModel) || HP_NAME23.test(o) ? "headphones" : "speaker";
}
function isHeadphoneOut23() {
  return (
    !!window.DESKTOP ||
    (!("undefined" == typeof OUT13 || !OUT13.key) && "headphones" === kindFor23(OUT13.key))
  );
}
if ("function" == typeof hpActive16) {
  const e = hpActive16;
  hpActive16 = function () {
    return window.DESKTOP ||
      "undefined" == typeof OUT13 ||
      "bt" !== OUT13.type ||
      "headphones" === kindFor23(OUT13.key)
      ? e.apply(this, arguments)
      : null;
  };
}
function kindsHTML23() {
  if ("undefined" == typeof profiles13) return "";
  const e = Object.keys(profiles13).filter((e) => e.startsWith("bt:"));
  return e.length
    ? `<div class="dev13">${e
        .map((e) => {
          const n = kindFor23(e);
          return `<div class="dev13r"><span class="dev13i">${"headphones" === n ? "🎧" : "🔊"}</span><div class="dev13m"><b>${esc(nice13(e))}</b><small>${"headphones" === n ? "Headphones — 3D, hearing tune and headphone correction can apply" : "Speaker — headphone-only effects stay off"}</small></div><button class="btn ghost small" data-kind23="${esc(e)}">${"headphones" === n ? "It's a speaker" : "It's headphones"}</button></div>`;
        })
        .join("")}</div>`
    : '<p class="dim">Bluetooth devices appear here once they\'ve played something.</p>';
}
document.addEventListener("click", (e) => {
  const n = e.target.closest("[data-kind23]");
  if (!n) return;
  const t = n.dataset.kind23;
  profiles13[t] &&
    ((profiles13[t].kind = "headphones" === kindFor23(t) ? "speaker" : "headphones"),
    saveProfiles13(),
    applyFx10(),
    $$('[data-sid="devKinds23"]').forEach((e) => (e.innerHTML = kindsHTML23())),
    toast(nice13(t) + " — " + ("headphones" === profiles13[t].kind ? "headphones" : "speaker"), 1800));
});
const _ITEMS23 = ITEMS;
ITEMS = function () {
  const e = _ITEMS23();
  if (window.DESKTOP) return e;
  const n = e.findIndex((e) => "devList" === e.id);
  return (
    n >= 0 &&
      e.splice(n + 1, 0, {
        cat: "audio",
        id: "devKinds23",
        type: "custom",
        title: "Bluetooth: headphones or speaker?",
        html: kindsHTML23,
        kw: "bluetooth speaker car stereo headphones",
      }),
    e
  );
};
