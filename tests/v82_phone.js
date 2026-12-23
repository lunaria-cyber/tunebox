// v82 phone UI logic: boots the built phone app in jsdom and checks back-button order, pull-to-close guard,
// retry on failed pages, Connections icon, Radio render on programmatic show, playlist scroll memory.
// Usage: node tests/v82_phone.js [out/assets]   (run tools/build.sh first)
const path = require("path"), fs = require("fs");
const { JSDOM, VirtualConsole } = require(path.join(__dirname, "../tools/node_modules/jsdom"));
const dir = path.resolve(process.argv[2] || path.join(__dirname, "../out/assets"));
const errs = [];
const vc = new VirtualConsole();
vc.on("jsdomError", (e) => errs.push(e.message));
let html = fs.readFileSync(dir + "/index.html", "utf8").replace(/<script src="([^"]+)"><\/script>/g, (m, s) =>
  fs.existsSync(dir + "/" + s) ? "<script>" + fs.readFileSync(dir + "/" + s, "utf8").replace(/<\/script>/g, "<\\/script>") + "</script>" : "");
const lib = Array.from({ length: 40 }, (_, i) => ({ id: ("song" + i + "xxxxxxxxx").slice(0, 11), title: "Song " + i, artist: "A", durSec: 100, file: "/x/" + i + ".m4a", added: 1, plays: 0 }));
const pls = Array.from({ length: 30 }, (_, i) => ({ id: "pl" + i, name: "List " + i, ids: lib.slice(0, 5).map((s) => s.id), created: 1 }));
const dom = new JSDOM(html, {
  runScripts: "dangerously", pretendToBeVisual: true, url: "https://appassets.androidplatform.net/assets/index.html", virtualConsole: vc,
  beforeParse(w) {
    w.localStorage.setItem("library", JSON.stringify(lib)); w.localStorage.setItem("playlists", JSON.stringify(pls));
    w.localStorage.setItem("prefs", JSON.stringify({ toured: true }));
    w.fetch = async () => ({ ok: false, status: 503, json: async () => ({}), text: async () => "", headers: new Map() });
    w.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.HTMLMediaElement.prototype.pause = () => {}; w.HTMLMediaElement.prototype.load = () => {};
    w.HTMLCanvasElement.prototype.getContext = function () { return new Proxy({}, { get: (t, k) => (k === "canvas" ? this : k === "measureText" ? () => ({ width: 10 }) : k === "getImageData" || k === "createImageData" ? () => ({ data: new Uint8ClampedArray(4) }) : typeof k === "string" ? () => ({ addColorStop() {} }) : undefined), set: () => true }); };
    w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} }; w.ResizeObserver = w.IntersectionObserver;
    w.requestIdleCallback = (f) => setTimeout(() => f({ timeRemaining: () => 10, didTimeout: false }), 1);
    w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {}; w.AudioContext = undefined;
  },
});
const w = dom.window, E = (s) => w.eval(s);
let fail = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); c || fail++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  await sleep(4000);
  ok(E("typeof pullBlocked82") === "function", "v82 loaded");
  ok(E("!!ICO.conn") && !/undefined/.test(E("svgI('conn')")), "Connections icon has a path");
  // pull-to-close guard
  E("document.body.classList.remove('wide','widefull','land')");
  const full = w.document.getElementById("full");
  const inner = w.document.createElement("div"); inner.id = "t82"; inner.style.overflowY = "auto"; full.appendChild(inner);
  ok(!E("pullBlocked82(document.getElementById('t82'))"), "pull allowed at top");
  Object.defineProperty(full, "scrollTop", { configurable: true, get: () => 300 });
  ok(E("pullBlocked82(document.getElementById('t82'))"), "pull blocked while player is scrolled");
  Object.defineProperty(full, "scrollTop", { configurable: true, get: () => 0 });
  Object.defineProperty(inner, "scrollTop", { configurable: true, get: () => 50 });
  ok(E("pullBlocked82(document.getElementById('t82'))"), "pull blocked inside a scrolled list (lyrics)");
  // back closes lyrics before the player
  E("P.cur = library[0]; document.getElementById('full').classList.add('open'); lyr.open = true; document.getElementById('lyrPanel').classList.add('show')");
  E("handleBack()");
  ok(!E("lyr.open") && E("document.getElementById('full').classList.contains('open')"), "back closes lyrics, player stays open");
  E("handleBack()");
  ok(!E("document.getElementById('full').classList.contains('open')"), "second back closes the player");
  // failed page gets a Retry button that re-runs the page
  E("window.__runs82 = 0; pagePush(() => { __runs82++; pageOpen('Artist', '<div class=\"empty\"><div class=\"big\">Couldn\\'t load artist</div>offline</div>'); })");
  ok(!!w.document.querySelector("#pageBody [data-retry82]"), "retry button shown on failed page");
  w.document.querySelector("#pageBody [data-retry82]").click();
  ok(E("__runs82") === 2 && E("pageStack.length") === 1, "retry re-runs the same page without stacking");
  E("pageBack()");
  ok(!w.document.getElementById("page").classList.contains("show"), "back closes page");
  // page stack remembers scroll per level
  const pb = w.document.getElementById("pageBody"); let pst = 0;
  Object.defineProperty(pb, "scrollTop", { configurable: true, get: () => pst, set: (v) => { pst = v; } });
  E("pagePush(() => pageOpen('Artist', '<p>artist</p>'))"); pst = 500;
  E("pagePush(() => pageOpen('Album', '<p>album</p>'))");
  ok(pst === 0, "new page starts at the top");
  E("pageBack()"); await sleep(100);
  ok(pst === 500, "back to the artist page restores its scroll (" + pst + ")");
  E("pageBack()");
  // radio renders when shown by code
  E("show('home'); document.getElementById('discOut').innerHTML=''; show('discover')");
  await sleep(300);
  ok(w.document.getElementById("discOut").innerHTML.trim().length > 0, "Radio tab renders on show('discover')");
  // playlist scroll memory
  E("show('library')"); await sleep(200);
  const vl = w.document.getElementById("v-library"); let st = 0;
  Object.defineProperty(vl, "scrollTop", { configurable: true, get: () => st, set: (v) => { st = v; } });
  st = 640; E("openPl = 'pl3'; renderPlaylists()"); st = 0;
  E("openPl = null; renderPlaylists()"); await sleep(100);
  ok(st === 640, "library scroll restored after closing a playlist (" + st + ")");
  ok(!errs.length, "no jsdom errors " + errs.slice(0, 3).join(" | "));
  console.log(fail ? fail + " failed" : "all passed");
  process.exit(fail ? 1 : 0);
})();
