const BGI_DEF39 = { bgImage: null, bgImages: [], bgFit: "fill", bgBlur: 0, bgDark: 45, bgPlayer: !1 };
for (const [e, t] of Object.entries(BGI_DEF39))
  void 0 === prefs[e] && (prefs[e] = Array.isArray(t) ? t.slice() : t);
const IMG_EXT39 = /\.(png|jpe?g|gif|webp|bmp|avif)$/i,
  bgDir39 = () =>
    String(musicDir || (hasNative ? Native.musicDir() : "")).replace(/\/+$/, "") + "/.backgrounds",
  bgUrl39 = (e) => (e && e.path ? "file://" + e.path + "?v=" + (e.at || 0) : "");
async function pickBg39() {
  if (!hasNative || !Native.pickAny) return void toast("Uploading a background works in the Tunebox app");
  Native.pickAny("image/*");
  const e = await pollResult("pick", 6e5);
  let t = [];
  try {
    t = JSON.parse(e || "[]");
  } catch (e) {}
  const a = t[0];
  if (!a || !a.path) return;
  const i = String(a.name || a.path.split("/").pop() || "image");
  if (!IMG_EXT39.test(i)) {
    try {
      Native.deleteFile(a.path);
    } catch (e) {}
    return void toast("That's not a picture — choose a PNG, JPG, GIF or WebP", 3e3);
  }
  if ((a.size || 0) > 62914560) {
    try {
      Native.deleteFile(a.path);
    } catch (e) {}
    return void toast("That file is too big (over 60 MB)", 3e3);
  }
  const s = bgDir39();
  Native.mkdirs(s);
  const r = (i.match(IMG_EXT39) || [".png"])[0].toLowerCase(),
    p = Date.now(),
    g = s + "/bg_" + p + r,
    l = Native.copyRange(a.path, 0, g, !1);
  try {
    Native.deleteFile(a.path);
  } catch (e) {}
  if (!(l > 0 && Native.fileSize(g) > 0)) return void toast("Couldn't save that picture", 2500);
  const n = { path: g, name: i, at: p, gif: /\.gif$/i.test(r), size: Native.fileSize(g) };
  ((prefs.bgImages = [n].concat((prefs.bgImages || []).filter((e) => e.path !== g))),
    prefs.bgImages.slice(8).forEach((e) => {
      try {
        Native.deleteFile(e.path);
      } catch (e) {}
    }),
    (prefs.bgImages = prefs.bgImages.slice(0, 8)),
    useBg39(n),
    n.gif &&
      n.size > 15728640 &&
      toast("Big GIFs can use more battery — Darken or Blur help it look smooth", 3500));
}
function useBg39(e) {
  ((prefs.bgImage = e || null),
    e
      ? ((prefs.bgFx = "image"), "full" !== prefs.fx && (prefs.fx = "full"))
      : "image" === prefs.bgFx && (prefs.bgFx = "grid"),
    savePrefs(),
    applyFx(),
    applyTheme());
  try {
    renderSettings();
  } catch (e) {}
}
function removeBg39(e) {
  try {
    Native.deleteFile(e.path);
  } catch (e) {}
  if (
    ((prefs.bgImages = (prefs.bgImages || []).filter((t) => t.path !== e.path)),
    prefs.bgImage && prefs.bgImage.path === e.path)
  )
    useBg39(prefs.bgImages[0] || null);
  else {
    savePrefs();
    try {
      renderSettings();
    } catch (e) {}
  }
}
function applyBg39() {
  const e = document.body,
    t = prefs.bgImage,
    a = "image" === prefs.bgFx && "full" === prefs.fx && !(!t || !t.path);
  (e.classList.toggle("bgi39", a), e.classList.toggle("bgip39", !!(t && t.path && prefs.bgPlayer)));
  const i = bgUrl39(t);
  (e.style.setProperty("--img39", i ? `url("${i.replace(/"/g, "%22")}")` : "none"),
    e.style.setProperty("--imgblur39", Math.max(0, Math.min(40, +prefs.bgBlur || 0)) + "px"),
    e.style.setProperty("--imgdark39", String(Math.max(0, Math.min(0.92, (+prefs.bgDark || 0) / 100)))),
    (e.dataset.bgfit = prefs.bgFit || "fill"));
}
((window.pickBg39 = pickBg39),
  (window.useBg39 = useBg39),
  !document.getElementById("img39") &&
    document.getElementById("bg") &&
    document.getElementById("bg").insertAdjacentHTML("afterbegin", '<div id="img39"></div>'));
const _applyTheme39 = applyTheme;
applyTheme = function () {
  const e = _applyTheme39.apply(this, arguments);
  try {
    applyBg39();
  } catch (e) {}
  return e;
};
const _applyFx39 = applyFx;
function galleryHTML39() {
  const e = prefs.bgImages || [],
    t = prefs.bgImage && prefs.bgImage.path;
  return `<div class="bgh39"><b>Background image</b><span>${e.length ? "Tap a picture to use it · ✕ deletes it" : "Upload a picture or an animated GIF from your device"}</span></div><div class="bgg39">\n    <button class="bgt39 add" data-bg39="add"><span>＋</span><small>Upload image or GIF</small></button>\n    ${e.map((e, a) => `<div class="bgt39 ${t === e.path ? "on" : ""}"><button class="pv39" data-bg39="use:${a}" style="background-image:url(&quot;${esc(bgUrl39(e))}&quot;)" aria-label="Use ${esc(e.name)}">${e.gif ? "<em>GIF</em>" : ""}${t === e.path ? "<i>✓</i>" : ""}</button><button class="x39" data-bg39="del:${a}" aria-label="Delete">✕</button></div>`).join("")}\n    ${t ? '<button class="bgt39 off" data-bg39="none"><span>⦸</span><small>No image</small></button>' : ""}\n  </div>`;
}
((applyFx = function () {
  const e = _applyFx39.apply(this, arguments);
  if ("full" === prefs.fx && "image" === prefs.bgFx)
    try {
      stars.stop();
    } catch (e) {}
  return ((document.body.dataset.bgfx = "full" === prefs.fx ? prefs.bgFx : "plain"), e);
}),
  setTimeout(() => {
    const e = prefs.bgImage;
    !e ||
      !hasNative ||
      Native.fileSize(e.path) > 0 ||
      ((prefs.bgImages = (prefs.bgImages || []).filter((t) => t.path !== e.path)),
      useBg39(prefs.bgImages[0] || null));
  }, 4e3),
  document.addEventListener(
    "click",
    (e) => {
      const t = e.target.closest("[data-bg39]");
      if (!t) return;
      e.stopPropagation();
      const a = t.dataset.bg39,
        i = prefs.bgImages || [];
      if ("add" === a) return pickBg39();
      if ("none" === a) return useBg39(null);
      if (a.startsWith("use:")) return useBg39(i[+a.slice(4)]);
      if (a.startsWith("del:")) {
        const e = i[+a.slice(4)];
        e && removeBg39(e);
      }
    },
    !0,
  ));
const _ITEMS39 = ITEMS;
((ITEMS = function () {
  const e = _ITEMS39(),
    t = e.find((e) => "bgFx" === e.id);
  (t && !t.options.some((e) => "image" === e[0]) && t.options.push(["image", "Your image"]),
    e.find((e) => "playerBg" === e.id));
  const a = e.findIndex((e) => "bgFx" === e.id),
    A = () => applyTheme();
  return (
    e.splice(
      a >= 0 ? a + 1 : e.length,
      0,
      ...[
        {
          id: "bgimg39",
          type: "custom",
          title: "Background image",
          html: galleryHTML39,
          kw: "background image picture photo gif wallpaper upload custom",
        },
        {
          id: "bgFit",
          type: "select",
          title: "Image fit",
          options: [
            ["fill", "Fill the screen"],
            ["fit", "Fit (whole image)"],
            ["tile", "Tile"],
            ["center", "Center"],
          ],
          apply: A,
          kw: "wallpaper scale",
        },
        {
          id: "bgBlur",
          type: "slider",
          title: "Image blur",
          min: 0,
          max: 30,
          step: 2,
          fmt: (e) => (e ? e + " px" : "Off"),
          apply: A,
          kw: "wallpaper soft",
        },
        {
          id: "bgDark",
          type: "slider",
          title: "Darken image",
          desc: "Keeps text easy to read over bright pictures",
          min: 0,
          max: 90,
          step: 5,
          fmt: (e) => e + "%",
          apply: A,
          kw: "wallpaper dim brightness",
        },
        {
          id: "bgPlayer",
          type: "toggle",
          title: "Show it behind the player too",
          apply: A,
          kw: "now playing wallpaper",
        },
      ].map((e) => Object.assign({ cat: "look" }, e)),
    ),
    e
  );
}),
  applyTheme());
