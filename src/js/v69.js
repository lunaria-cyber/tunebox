null == prefs.lang69 && (prefs.lang69 = "auto");
const LANGS69 = [
    ["en", "English", "English"],
    ["es", "Español", "Spanish"],
    ["pt", "Português (Brasil)", "Portuguese"],
    ["fr", "Français", "French"],
    ["de", "Deutsch", "German"],
    ["it", "Italiano", "Italian"],
    ["ru", "Русский", "Russian"],
    ["ja", "日本語", "Japanese"],
    ["ko", "한국어", "Korean"],
    ["zh", "简体中文", "Chinese (Simplified)"],
    ["zh-TW", "繁體中文", "Chinese (Traditional)"],
    ["ar", "العربية", "Arabic", 1],
    ["hi", "हिन्दी", "Hindi"],
    ["tr", "Türkçe", "Turkish"],
    ["af", "Afrikaans", "Afrikaans"],
    ["sq", "Shqip", "Albanian"],
    ["am", "አማርኛ", "Amharic"],
    ["hy", "Հայերեն", "Armenian"],
    ["as", "অসমীয়া", "Assamese"],
    ["ay", "Aymar aru", "Aymara"],
    ["az", "Azərbaycan", "Azerbaijani"],
    ["bm", "Bamanankan", "Bambara"],
    ["eu", "Euskara", "Basque"],
    ["be", "Беларуская", "Belarusian"],
    ["bn", "বাংলা", "Bengali"],
    ["bho", "भोजपुरी", "Bhojpuri"],
    ["bs", "Bosanski", "Bosnian"],
    ["bg", "Български", "Bulgarian"],
    ["ca", "Català", "Catalan"],
    ["ceb", "Cebuano", "Cebuano"],
    ["ny", "Chichewa", "Chichewa"],
    ["co", "Corsu", "Corsican"],
    ["hr", "Hrvatski", "Croatian"],
    ["cs", "Čeština", "Czech"],
    ["da", "Dansk", "Danish"],
    ["dv", "ދިވެހި", "Dhivehi", 1],
    ["doi", "डोगरी", "Dogri"],
    ["nl", "Nederlands", "Dutch"],
    ["eo", "Esperanto", "Esperanto"],
    ["et", "Eesti", "Estonian"],
    ["ee", "Eʋegbe", "Ewe"],
    ["tl", "Filipino", "Filipino"],
    ["fi", "Suomi", "Finnish"],
    ["fy", "Frysk", "Frisian"],
    ["gl", "Galego", "Galician"],
    ["ka", "ქართული", "Georgian"],
    ["el", "Ελληνικά", "Greek"],
    ["gn", "Avañe’ẽ", "Guarani"],
    ["gu", "ગુજરાતી", "Gujarati"],
    ["ht", "Kreyòl ayisyen", "Haitian Creole"],
    ["ha", "Hausa", "Hausa"],
    ["haw", "ʻŌlelo Hawaiʻi", "Hawaiian"],
    ["he", "עברית", "Hebrew", 1],
    ["hmn", "Hmoob", "Hmong"],
    ["hu", "Magyar", "Hungarian"],
    ["is", "Íslenska", "Icelandic"],
    ["ig", "Igbo", "Igbo"],
    ["ilo", "Ilokano", "Ilocano"],
    ["id", "Bahasa Indonesia", "Indonesian"],
    ["ga", "Gaeilge", "Irish"],
    ["jv", "Basa Jawa", "Javanese"],
    ["kn", "ಕನ್ನಡ", "Kannada"],
    ["kk", "Қазақ тілі", "Kazakh"],
    ["km", "ខ្មែរ", "Khmer"],
    ["rw", "Kinyarwanda", "Kinyarwanda"],
    ["gom", "कोंकणी", "Konkani"],
    ["kri", "Krio", "Krio"],
    ["ku", "Kurdî", "Kurdish (Kurmanji)"],
    ["ckb", "کوردی", "Kurdish (Sorani)", 1],
    ["ky", "Кыргызча", "Kyrgyz"],
    ["lo", "ລາວ", "Lao"],
    ["la", "Latina", "Latin"],
    ["lv", "Latviešu", "Latvian"],
    ["ln", "Lingála", "Lingala"],
    ["lt", "Lietuvių", "Lithuanian"],
    ["lg", "Luganda", "Luganda"],
    ["lb", "Lëtzebuergesch", "Luxembourgish"],
    ["mk", "Македонски", "Macedonian"],
    ["mai", "मैथिली", "Maithili"],
    ["mg", "Malagasy", "Malagasy"],
    ["ms", "Bahasa Melayu", "Malay"],
    ["ml", "മലയാളം", "Malayalam"],
    ["mt", "Malti", "Maltese"],
    ["mi", "Māori", "Māori"],
    ["mr", "मराठी", "Marathi"],
    ["mni-Mtei", "ꯃꯤꯇꯩꯂꯣꯟ", "Meitei (Manipuri)"],
    ["lus", "Mizo ṭawng", "Mizo"],
    ["mn", "Монгол", "Mongolian"],
    ["my", "မြန်မာ", "Myanmar (Burmese)"],
    ["ne", "नेपाली", "Nepali"],
    ["no", "Norsk", "Norwegian"],
    ["or", "ଓଡ଼ିଆ", "Odia"],
    ["om", "Afaan Oromoo", "Oromo"],
    ["ps", "پښتو", "Pashto", 1],
    ["fa", "فارسی", "Persian", 1],
    ["pl", "Polski", "Polish"],
    ["pt-PT", "Português (Portugal)", "Portuguese (Portugal)"],
    ["pa", "ਪੰਜਾਬੀ", "Punjabi"],
    ["qu", "Runasimi", "Quechua"],
    ["ro", "Română", "Romanian"],
    ["sm", "Gagana Sāmoa", "Samoan"],
    ["sa", "संस्कृतम्", "Sanskrit"],
    ["gd", "Gàidhlig", "Scottish Gaelic"],
    ["nso", "Sepedi", "Sepedi"],
    ["sr", "Српски", "Serbian"],
    ["st", "Sesotho", "Sesotho"],
    ["sn", "chiShona", "Shona"],
    ["sd", "سنڌي", "Sindhi", 1],
    ["si", "සිංහල", "Sinhala"],
    ["sk", "Slovenčina", "Slovak"],
    ["sl", "Slovenščina", "Slovenian"],
    ["so", "Soomaali", "Somali"],
    ["su", "Basa Sunda", "Sundanese"],
    ["sw", "Kiswahili", "Swahili"],
    ["sv", "Svenska", "Swedish"],
    ["tg", "Тоҷикӣ", "Tajik"],
    ["ta", "தமிழ்", "Tamil"],
    ["tt", "Татарча", "Tatar"],
    ["te", "తెలుగు", "Telugu"],
    ["th", "ไทย", "Thai"],
    ["ti", "ትግርኛ", "Tigrinya"],
    ["ts", "Xitsonga", "Tsonga"],
    ["tk", "Türkmen", "Turkmen"],
    ["ak", "Twi", "Twi"],
    ["uk", "Українська", "Ukrainian"],
    ["ur", "اردو", "Urdu", 1],
    ["ug", "ئۇيغۇرچە", "Uyghur", 1],
    ["uz", "Oʻzbek", "Uzbek"],
    ["vi", "Tiếng Việt", "Vietnamese"],
    ["cy", "Cymraeg", "Welsh"],
    ["xh", "isiXhosa", "Xhosa"],
    ["yi", "ייִדיש", "Yiddish", 1],
    ["yo", "Yorùbá", "Yoruba"],
    ["zu", "isiZulu", "Zulu"],
    ["wingdings", "♋︎♍︎♏︎ ♏︎♍︎♌︎ (Wingdings)", "Wingdings (joke)"],
    ["uwu", "UwU (◕ᴗ◕✿)", "UwU (joke)"],
    ["enchant", "ᒷリᓵ⍑ᔑリℸ ̣╎リ⊣ ℸ ̣ᔑʖꖎᒷ (Enchanting Table)", "Enchanting Table (joke)"],
  ],
  LANG69 = {
    code: "en",
    dict: {},
    core: null,
    pending: new Set(),
    busy: !1,
    fail: 0,
    applied: new WeakMap(),
    orig: new WeakMap(),
  },
  TR69 = load("tr69", {});
CACHE_KEYS[0].includes("tr69") || CACHE_KEYS[0].push("tr69");
const gcode69 = (e) => ("he" === e ? "iw" : "zh" === e ? "zh-CN" : "pt" === e ? "pt" : e);
function resolve69() {
  if (prefs.lang69 && "auto" !== prefs.lang69) return prefs.lang69;
  const e = ((navigator.languages && navigator.languages[0]) || navigator.language || "en").toLowerCase(),
    t = e.split("-")[0];
  return /^zh-(tw|hk|mo|hant)/.test(e)
    ? "zh-TW"
    : "pt-pt" === e
      ? "pt-PT"
      : "iw" === t
        ? "he"
        : "nb" === t || "nn" === t
          ? "no"
          : "fil" === t
            ? "tl"
            : LANGS69.some((e) => e[0] === t)
              ? t
              : "en";
}
const isRtl69 = (e) => {
    const t = LANGS69.find((t) => t[0] === e);
    return !(!t || !t[3]);
  },
  WD69 = {
    A: "✌",
    B: "👌",
    C: "👍",
    D: "👎",
    E: "☜",
    F: "☞",
    G: "☝",
    H: "☟",
    I: "✋",
    J: "☺",
    K: "😐",
    L: "☹",
    M: "💣",
    N: "☠",
    O: "⚐",
    P: "🏱",
    Q: "✈",
    R: "☼",
    S: "💧",
    T: "❄",
    U: "🕆",
    V: "✞",
    W: "🕈",
    X: "✠",
    Y: "✡",
    Z: "☪",
    a: "♋",
    b: "♌",
    c: "♍",
    d: "♎",
    e: "♏",
    f: "♐",
    g: "♑",
    h: "♒",
    i: "♓",
    j: "🙰",
    k: "🙵",
    l: "●",
    m: "❍",
    n: "■",
    o: "□",
    p: "◻",
    q: "❑",
    r: "❒",
    s: "⬧",
    t: "⧫",
    u: "◆",
    v: "❖",
    w: "⬥",
    x: "⌧",
    y: "⍓",
    z: "⌘",
    0: "📁",
    1: "📂",
    2: "📄",
    3: "🗏",
    4: "🗐",
    5: "🗄",
    6: "⌛",
    7: "🖮",
    8: "🖰",
    9: "🖲",
    "!": "✏",
    "?": "✍",
    ".": "📬",
    ",": "📪",
    ":": "🖳",
    "&": "🕮",
    "@": "@",
  },
  wingdings69 = (e) =>
    e.replace(
      /[A-Za-z0-9!?.,:&]/g,
      (e) => (WD69[e] || e) + (/[a-z]|[A-Z]/.test(e) && !/[DBCKMSP]/.test(e) ? "︎" : ""),
    ),
  SGA69 = {
    a: "ᔑ",
    b: "ʖ",
    c: "ᓵ",
    d: "↸",
    e: "ᒷ",
    f: "⎓",
    g: "⊣",
    h: "⍑",
    i: "╎",
    j: "⋮",
    k: "ꖌ",
    l: "ꖎ",
    m: "ᒲ",
    n: "リ",
    o: "𝙹",
    p: "!¡",
    q: "ᑑ",
    r: "∷",
    s: "ᓭ",
    t: "ℸ ̣",
    u: "⚍",
    v: "⍊",
    w: "∴",
    x: "̇/",
    y: "||",
    z: "⨅",
  },
  enchant69 = (e) => e.replace(/[A-Za-z]/g, (e) => SGA69[e.toLowerCase()]),
  JOKE69 = { wingdings: (e) => wingdings69(e), uwu: (e) => uwu69(e), enchant: (e) => enchant69(e) },
  FACES69 = ["(◕ᴗ◕✿)", "UwU", "OwO", ">w<", "^w^", "(｡♥‿♥｡)", "(*^ω^*)", "~nya", "(˶ᵔ ᵕ ᵔ˶)", "x3"];
function uwu69(e) {
  if (!/[A-Za-z]{2}/.test(e)) return e;
  let t = 0;
  for (const a of e) t = (31 * t + a.charCodeAt(0)) >>> 0;
  let a = e
    .replace(/(?:r|l)/g, "w")
    .replace(/(?:R|L)/g, "W")
    .replace(/n([aeiou])/g, "ny$1")
    .replace(/N([aeiou])/g, "Ny$1")
    .replace(/N([AEIOU])/g, "NY$1")
    .replace(/\bove\b/g, "uv")
    .replace(/\bthe\b/g, "da")
    .replace(/\bThe\b/g, "Da")
    .replace(/\bthis\b/g, "dis")
    .replace(/\bThis\b/g, "Dis")
    .replace(/!+/g, () => "! " + FACES69[t % FACES69.length]);
  return (
    e.length > 10 && t % 3 == 0 && (a = a.replace(/^([A-Za-z])/, "$1-$1")),
    e.split(" ").length > 2 &&
      t % 2 == 0 &&
      !/[!]$/.test(a) &&
      (a = a.replace(/([.…]?)$/, " " + FACES69[(t >> 3) % FACES69.length] + "$1")),
    a
  );
}
let USER69 = new Set(),
  userSig69 = "";
function mine69(e) {
  const t = library.length + "/" + playlists.length + "/" + (P.cur ? P.cur.id || P.cur.title : "");
  if (t !== userSig69) {
    ((userSig69 = t), (USER69 = new Set()));
    const add = (e) => {
      e && "string" == typeof e && USER69.add(e.trim());
    };
    for (const e of library) (add(e.title), add(e.artist), add(e.album));
    for (const e of playlists) add(e.name);
    const e = P.cur;
    e && (add(e.title), add(e.artist), add(e.album));
    for (const e of P.queue || []) (add(e.title), add(e.artist));
  }
  return USER69.has(e);
}
function tpl69(e) {
  const t = [];
  return { t: e.replace(/\d+(?:[.,:]\d+)*/g, (e) => (t.push(e), "{" + t.length + "}")), nums: t };
}
const fill69 = (e, t) => e.replace(/\{(\d+)\}/g, (e, a) => (null != t[+a - 1] ? t[+a - 1] : e)),
  BRAND69 = /tunebox/i,
  coreSet69 = new Set("undefined" != typeof CORE69_EN ? CORE69_EN : []);
let MEMO69 = new Map(),
  MEMOZ69 = new Map(),
  memoSig69 = "";
function clearMemo69() {
  ((MEMO69 = new Map()), (MEMOZ69 = new Map()));
}
function translate69(e, t) {
  if ("en" === LANG69.code || null == e) return e;
  const a = library.length + "/" + playlists.length + "/" + (P.cur ? P.cur.id || P.cur.title : "");
  a !== memoSig69 && ((memoSig69 = a), clearMemo69());
  const n = t ? MEMOZ69 : MEMO69,
    i = n.get(e);
  if (void 0 !== i) return i;
  const s = LANG69.pending.size,
    o = translateRaw69(e, t);
  return (
    ((LANG69.pending.size === s && o !== e) || (LANG69.pending.size === s && !/[A-Za-z]{2}/.test(e))) &&
      (n.size > 4e3 && n.clear(), n.set(e, o)),
    o
  );
}
function translateRaw69(e, t) {
  const a = LANG69.code,
    n = e.match(/^\s*/)[0],
    i = e.match(/\s*$/)[0],
    s = e.trim();
  if (!s || !/\p{L}{2}/u.test(s) || /^tunebox$/i.test(s)) return e;
  if (mine69(s)) return e;
  if (JOKE69[a]) {
    if (t && !coreSet69.has(s) && !/\d/.test(s)) return e;
    const o = JOKE69[a];
    return (
      n +
      s
        .split(/(tunebox)/i)
        .map((e) => (BRAND69.test(e) ? e : o(e)))
        .join("") +
      i
    );
  }
  if (!/[A-Za-z]{2}/.test(s)) return e;
  if (s.includes(" · "))
    return (
      n +
      s
        .split(" · ")
        .map((e) => translate69(e, t))
        .join(" · ") +
      i
    );
  const o = LANG69.dict;
  if (null != o[s] && (!t || coreSet69.has(s))) return n + o[s] + i;
  const { t: r, nums: l } = tpl69(s);
  if (t && !l.length) return e;
  if (null != o[r]) return n + fill69(o[r], l) + i;
  const c = s.match(/^([^\p{L}]*)(.+?)([^\p{L}]*)$/u);
  return !c || (!c[1] && !c[3]) || null == o[c[2]] || (t && !coreSet69.has(c[2]))
    ? (r.length < 400 && (LANG69.pending.add(r), schedule69()), e)
    : n + c[1] + o[c[2]] + c[3] + i;
}
const zoneCache69 = new WeakMap(),
  ART69 = ":scope>.art,:scope>img,:scope>.cover,:scope>.ph,:scope>canvas.art,:scope>.thumb,:scope>picture";
function zone69(e) {
  let t = zoneCache69.get(e);
  if (null != t) return t;
  t = !1;
  for (
    let a = e, n = 0;
    a &&
    n < 3 &&
    a !== document.body &&
    "full" !== a.id &&
    "settings" !== a.id &&
    !a.classList.contains("set51");
    a = a.parentElement, n++
  )
    try {
      if (a.querySelector(ART69)) {
        t = !0;
        break;
      }
    } catch (e) {}
  return (zoneCache69.set(e, t), t);
}
function en69(e) {
  if (!e) return "";
  let t = "";
  for (const a of e.childNodes)
    t +=
      3 === a.nodeType
        ? LANG69.applied.get(a) === a.data && LANG69.orig.has(a)
          ? LANG69.orig.get(a)
          : a.data
        : en69(a);
  return t;
}
((window.translate69 = translate69), (window.en69 = en69), (window.t69 = translate69));
const SKIP69 =
    '#miniTitle,#miniSub,#miniArtist,[data-sid="lang69"],script,style,textarea,input,select,code,pre,[contenteditable],[data-nt69],.nt69,#lyrBody,#lyrPanel,.lyr,#fullTitle,.fsub,#mini .meta,.q49 .meta,.dt59,.m56meta,.pn67,.tk67 span,.it63,.roll59,.dz59 b,.file63 .rd63,#log,.log,#vidInfo,.art.ph,.ptitle,.pl-name,.pname,.aname,.alname',
  SKIPA69 = SKIP69.replace(/(^|,)(textarea|input|select)(?=,)/g, ""),
  skipCache69 = new WeakMap(),
  skipA69 = new WeakMap();
function skippedA69(e) {
  let t = skipA69.get(e);
  return (null == t && ((t = !!e.closest(SKIPA69)), skipA69.set(e, t)), t);
}
function skipped69(e) {
  if (!e) return !0;
  let t = skipCache69.get(e);
  return (null != t || ((t = !!e.closest(SKIP69)), skipCache69.set(e, t)), t);
}
function trText69(e) {
  const t = e.data;
  if (LANG69.applied.get(e) === t) return;
  const a = translate69(t, e.parentElement && zone69(e.parentElement));
  (LANG69.orig.set(e, t), a !== t ? ((e.data = a), LANG69.applied.set(e, a)) : LANG69.applied.delete(e));
}
const ATTR69 = ["placeholder", "aria-label", "title"];
function trAttrs69(e) {
  for (const t of ATTR69) {
    const a = e.getAttribute(t);
    if (!a) continue;
    const n = "a69" + t;
    if (e[n] === a) continue;
    const i = translate69(a);
    ((e["o69" + t] = a), i !== a && ((e[n] = i), e.setAttribute(t, i)));
  }
}
function walk69(e) {
  if ("en" === LANG69.code || !e) return;
  if (3 === e.nodeType) return void (skipped69(e.parentElement) || trText69(e));
  if (1 !== e.nodeType) return;
  if (skipped69(e))
    return void (
      skippedA69(e) ||
      (ATTR69.some((t) => e.hasAttribute(t)) && trAttrs69(e),
      e.querySelectorAll("[placeholder],[aria-label],[title]").forEach((e) => {
        skippedA69(e) || trAttrs69(e);
      }))
    );
  const t = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, {
    acceptNode: (e) => (skipped69(e.parentElement) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  let a;
  for (; (a = t.nextNode());) trText69(a);
  (e.hasAttribute && ATTR69.some((t) => e.hasAttribute(t)) && trAttrs69(e),
    e.querySelectorAll("[placeholder],[aria-label],[title]").forEach((e) => {
      skippedA69(e) || trAttrs69(e);
    }));
}
const Q69 = new Set();
let qRaf69 = 0;
function flush69() {
  qRaf69 = 0;
  const e = [...Q69];
  (Q69.clear(),
    e.forEach((e) => {
      e.isConnected && walk69(e);
    }));
}
const MO69 = new MutationObserver((e) => {
  for (const t of e)
    "characterData" === t.type || "attributes" === t.type
      ? Q69.add(t.target)
      : t.addedNodes.forEach((e) => Q69.add(e));
  Q69.size && !qRaf69 && (qRaf69 = requestAnimationFrame(flush69));
});
function observe69(e) {
  (MO69.disconnect(),
    e &&
      MO69.observe(document.body, {
        childList: !0,
        subtree: !0,
        characterData: !0,
        attributes: !0,
        attributeFilter: ATTR69,
      }));
}
let sched69 = 0;
function schedule69() {
  sched69 || (sched69 = setTimeout(fetchPending69, 1200));
}
async function mt69(e, t) {
  const a = e.join("\n"),
    n = await http(
      "POST",
      "https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=" +
        encodeURIComponent(gcode69(t)) +
        "&dt=t",
      { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8", "User-Agent": WEB_UA },
      "q=" + encodeURIComponent(a),
    );
  if (200 !== n.status) throw new Error("HTTP " + n.status);
  const i = (JSON.parse(n.body)[0] || [])
    .map((e) => e[0] || "")
    .join("")
    .split("\n")
    .map((e) =>
      e
        .replace(/\{\s*(\d+)\s*\}/g, "{$1}")
        .replace(/｛(\d+)｝/g, "{$1}")
        .trim(),
    );
  if (i.length !== e.length) throw new Error("line mismatch");
  return i;
}
async function fetchPending69() {
  sched69 = 0;
  const e = LANG69.code;
  if (LANG69.busy || "en" === e || JOKE69[e] || !hasNative) return;
  const t = [...LANG69.pending].filter((e) => null == LANG69.dict[e] && !/\n/.test(e));
  if ((LANG69.pending.clear(), !t.length)) return;
  LANG69.busy = !0;
  const a = (TR69[e] = TR69[e] || {});
  let n = 0;
  try {
    for (let i = 0; i < t.length; i += 40) {
      let s = t.slice(i, i + 40),
        o = null;
      try {
        o = await mt69(s, e);
      } catch (t) {
        o = [];
        for (const t of s)
          try {
            o.push((await mt69([t], e))[0]);
          } catch (e) {
            o.push(null);
          }
      }
      if (
        (s.forEach((e, t) => {
          const i = o[t];
          i &&
            (e.match(/\{\d+\}/g) || []).sort().join() === (i.match(/\{\d+\}/g) || []).sort().join() &&
            ((a[e] = i), (LANG69.dict[e] = i), n++);
        }),
        LANG69.code !== e)
      )
        break;
    }
    LANG69.fail = 0;
  } catch (e) {
    (LANG69.fail++, log("translate", e.message));
  }
  ((LANG69.busy = !1),
    n && (clearMemo69(), save("tr69", TR69), walk69(document.body)),
    LANG69.pending.size && LANG69.fail < 4 && setTimeout(schedule69, 3e3 * (LANG69.fail + 1)));
}
function restoreAttrs69() {
  document.querySelectorAll("[placeholder],[aria-label],[title]").forEach((e) =>
    ATTR69.forEach((t) => {
      const a = e["a69" + t];
      a &&
        e.getAttribute(t) === a &&
        null != e["o69" + t] &&
        ((e["a69" + t] = null), e.setAttribute(t, e["o69" + t]));
    }),
  );
}
function retranslateAll69() {
  restoreAttrs69();
  const e = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let t;
  for (; (t = e.nextNode());) {
    const e = LANG69.orig.get(t);
    null != e && LANG69.applied.get(t) === t.data && ((t.data = e), LANG69.applied.delete(t));
  }
  walk69(document.body);
}
function setLang69(e, t) {
  const a = LANG69.code;
  LANG69.code = e;
  const n = {},
    i = "undefined" != typeof CORE69 && CORE69["pt-PT" === e ? "pt" : e];
  if (
    (i &&
      CORE69_EN.forEach((e, t) => {
        i[t] && (n[e] = i[t]);
      }),
    Object.assign(n, TR69[e] || {}),
    i &&
      CORE69_EN.forEach((e, t) => {
        i[t] && (n[e] = i[t]);
      }),
    (LANG69.dict = n),
    clearMemo69(),
    (document.documentElement.lang = JOKE69[e] ? "en" : e),
    document.body.classList.toggle("rtl69", isRtl69(e)),
    document.body.classList.toggle("wd69", "wingdings" === e),
    "en" === e)
  ) {
    if ((observe69(!1), "en" !== a)) {
      const e = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let t;
      for (; (t = e.nextNode());) {
        const e = LANG69.orig.get(t);
        null != e && LANG69.applied.get(t) === t.data && (t.data = e);
      }
      restoreAttrs69();
    }
  } else (observe69(!0), a !== e && retranslateAll69());
  t ||
    ("wingdings" !== e && "enchant" !== e) ||
    setTimeout(() => toast("Can't read this? Settings (⚙) → first section → first row = Language", 6e3), 400);
}
function langName69(e) {
  const t = LANGS69.find((t) => t[0] === e);
  return t ? t[1] : e;
}
function langSheet69() {
  const e = prefs.lang69 || "auto",
    t = resolve69Auto(),
    row = (t, a, n) =>
      `<button class="lg69${e === t ? " on" : ""}" data-o="${t}"><b>${esc(a)}</b><small>${esc(n)}</small>${e === t ? "<i>✓</i>" : ""}</button>`;
  openSheet(
    `<div class="lgs69" data-nt69="1"><div class="h"><div class="meta"><div class="t">Language</div><div class="s">${LANGS69.length - 3} languages + 3 joke ones · your music is never translated</div></div></div>\n    <input class="lgq69" type="search" placeholder="Search languages" autocomplete="off">\n    <div class="lgl69">${row("auto", "Automatic", "Same as this device · " + langName69(t))}${LANGS69.map((e) => row(e[0], e[1], e[2])).join("")}</div></div>`,
    (e) => (
      (prefs.lang69 = e),
      savePrefs(),
      setLang69(resolve69()),
      toast("auto" === e ? "Language: automatic" : "Language: " + langName69(e), 1800),
      !1
    ),
  );
  const a = $(".lgq69");
  a &&
    a.addEventListener("input", () => {
      const e = a.value.toLowerCase().trim();
      $$(".lg69").forEach(
        (t) => (t.style.display = !e || t.textContent.toLowerCase().includes(e) ? "" : "none"),
      );
    });
}
function resolve69Auto() {
  const e = prefs.lang69;
  prefs.lang69 = "auto";
  const t = resolve69();
  return ((prefs.lang69 = e), t);
}
((window.setLang69 = setLang69), (window.langSheet69 = langSheet69));
const _ITEMS69 = ITEMS;
((ITEMS = function () {
  const e = _ITEMS69(),
    t = LANG69.dict.Language;
  return (
    e.unshift({
      cat: "look",
      id: "lang69",
      type: "button",
      title: "Language" + (t && "Language" !== t ? " · " + t : ""),
      btn: "Change",
      ghost: !0,
      nt: 1,
      desc: () =>
        ("auto" === prefs.lang69 ? "Automatic · " : "") +
        langName69(LANG69.code) +
        " · " +
        (LANGS69.length - 3) +
        " languages, plus Wingdings, UwU and Enchanting Table",
      run: langSheet69,
      kw: "language translate idioma sprache langue 语言 언어 言語 لغة भाषा dil язык",
    }),
    e
  );
}),
  setLang69(resolve69(), !0));
