// Shared jsdom harness for v79 tests: boots the built phone bundle with a mocked Native bridge (HTTP router,
// files, stream relay), a fake youtubei.js, and a media simulator that answers each new audio src with
// "playing" or an error event. Builds the bundle from src/ if out/assets is missing.
const path = require("path"),
  fs = require("fs"),
  { execSync } = require("child_process");
const ROOT = path.resolve(__dirname, ".."),
  { JSDOM, VirtualConsole } = require(ROOT + "/tools/node_modules/jsdom");

function bundle() {
  const tmp = path.join(require("os").tmpdir(), "tb79-" + process.pid + ".js");
  execSync(`node ${ROOT}/tools/bundle.js ${ROOT}/src/js ${tmp}`, { stdio: "ignore" });
  const js = fs.readFileSync(tmp, "utf8");
  fs.unlinkSync(tmp);
  return js;
}
let BUNDLE = null;

async function boot(sc) {
  BUNDLE = BUNDLE || bundle();
  const errs = [];
  const vc = new VirtualConsole();
  vc.on("jsdomError", (e) => errs.push("jsdomError: " + ((e.detail && e.detail.stack) || e.message).split("\n").slice(0, 3).join(" | ")));
  let html = fs.readFileSync(ROOT + "/src/index.html", "utf8").replace(/<script src="([^"]+)"><\/script>/g, (m, s) =>
    s === "app.bundle.js" ? "<script>" + BUNDLE.replace(/<\/script>/g, "<\\/script>") + "</script>" : "",
  );
  const files = new Map(); // path -> size
  const reqs = new Map();
  const http = []; // log of requests
  const dom = new JSDOM(html, {
    runScripts: "dangerously",
    pretendToBeVisual: true,
    url: "https://appassets.androidplatform.net/assets/index.html",
    virtualConsole: vc,
    beforeParse(w) {
      w.fetch = async () => ({ ok: !1, status: 503, json: async () => ({}), text: async () => "", headers: new Map() });
      w.matchMedia = (q) => ({ matches: !1, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.HTMLMediaElement.prototype.play = function () {
        return Promise.resolve();
      };
      w.HTMLMediaElement.prototype.pause = function () {};
      w.HTMLMediaElement.prototype.load = function () {};
      w.HTMLCanvasElement.prototype.getContext = function () {
        return new Proxy({}, { get: (t, k) => (k === "measureText" ? () => ({ width: 10 }) : typeof k === "string" ? () => ({ addColorStop() {} }) : undefined), set: () => !0 });
      };
      w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.requestIdleCallback = (f) => setTimeout(() => f({ timeRemaining: () => 10, didTimeout: !1 }), 1);
      w.scrollTo = () => {};
      w.Element.prototype.scrollIntoView = function () {};
      w.AudioContext = undefined;
      const impl = {
        musicDir: () => "/m",
        publicDir: () => "",
        storageOk: () => !0,
        sdk: () => 33,
        isMetered: () => !1,
        mkdirs: () => !0,
        freeSpace: () => 5e9,
        fileSize: (p) => (files.has(p) ? files.get(p) : -1),
        deleteFile: (p) => (files.delete(p), !0),
        renameFile: (a, b) => (files.set(b, files.get(a) || 0), files.delete(a), !0),
        writeText: () => !0,
        readText: () => null,
        streamRelay: () => sc.relay || "",
        start(id, method, url, headers, body, file) {
          http.push(method + " " + url);
          Promise.resolve()
            .then(() => (sc.route ? sc.route(method, url, body, file) : null))
            .then((r) => {
              r = r || { status: -1, body: "unreachable (test)" };
              r.file && files.set(file, r.file);
              reqs.set(id, r.status + "\napplication/json||" + url + "\n" + (typeof r.body === "string" ? r.body : JSON.stringify(r.body || {})));
            });
        },
        poll: (id) => {
          const r = reqs.get(id);
          return r == null ? null : (reqs.delete(id), r);
        },
        progress: () => 0,
      };
      w.Native = new Proxy(impl, { get: (t, k) => (k in t ? t[k] : () => "") });
      // fake youtubei.js (YTJS_* clients + the player used to decipher TV_SAMSUNG)
      w.YTJS = {
        UniversalCache: class {},
        Platform: { shim: {} },
        Innertube: {
          create: async () => ({
            session: {
              user_agent: "ytjs-ua",
              player: {
                player_id: "p1",
                signature_timestamp: 20000,
                decipher: async (u, sc2) => u || new URLSearchParams(sc2).get("url") + "&sig=ok",
              },
            },
            getBasicInfo: async (id, o) => {
              const r = (sc.ytjs || {})[o.client];
              if (!r || r.err) return { playability_status: { status: "LOGIN_REQUIRED", reason: (r && r.err) || "Sign in to confirm you're not a bot" } };
              return {
                playability_status: { status: "OK" },
                basic_info: { title: "T", author: "A", duration: 200 },
                streaming_data: { adaptive_formats: [{ mime_type: "audio/webm; codecs=\"opus\"", bitrate: 130000, content_length: 3e6, decipher: async () => r.url(id) }], formats: [] },
              };
            },
          }),
        },
      };
    },
  });
  const w = dom.window;
  await new Promise((r) => setTimeout(r, 1500));
  // media simulator: every time the active element gets a new src, answer per sc.media(url)
  const media = { seen: [], last: "" };
  // answer every ENG.setSrc (also a repeated identical src, like a real reload)
  w.eval("ENG.setSrc = (function(o){return function(){var r=o.apply(this,arguments);window.__onSrc&&window.__onSrc();return r}})(ENG.setSrc)");
  w.__onSrc = () => {
    const el = w.eval("ENG.el"),
      src = el.getAttribute("src") || "";
    if (!src) return;
    media.seen.push(src);
    const out = sc.media ? sc.media(src) : "ok";
    setTimeout(() => {
      if (el.getAttribute("src") !== src) return;
      if (out === "ok") el.dispatchEvent(new w.Event("playing"));
      else if (/^err/.test(out)) {
        Object.defineProperty(el, "error", { value: { code: +out.slice(3) || 4 }, configurable: !0 });
        el.dispatchEvent(new w.Event("error"));
        delete el.error;
      }
    }, 30);
  };
  const tick = 0;
  const toasts = [];
  // record what is actually shown in the toast element
  new w.MutationObserver(() => {
    const t = w.document.querySelector("#toast");
    t && toasts.push(t.textContent);
  }).observe(w.document.querySelector("#toast"), { childList: !0, characterData: !0, subtree: !0 });
  return {
    w,
    errs,
    http,
    files,
    media,
    toasts,
    ev: (s) => w.eval(s),
    logs: () => w.eval("logLines").slice(),
    close() {
      clearInterval(tick);
      w.close();
    },
  };
}
async function until(f, ms, what) {
  const t = Date.now();
  for (;;) {
    let v;
    try {
      v = f();
    } catch (e) {}
    if (v) return v;
    if (Date.now() - t > ms) throw new Error("timeout waiting for " + what);
    await new Promise((r) => setTimeout(r, 25));
  }
}
// YouTube innertube router helpers
const GV = (c, id, n) => `https://rr${n || 1}---sn-x.googlevideo.com/videoplayback?c=${c}&id=${id}&expire=${Math.floor(Date.now() / 1e3) + 2e4}&itag=251`;
function ytRoute(player) {
  return (m, url, body) => {
    if (/youtubei\/v1\/search/.test(url)) return { status: 200, body: { responseContext: { visitorData: "VD" } } };
    if (/youtubei\/v1\/player/.test(url)) {
      const b = JSON.parse(body),
        c = b.context.client,
        key = c.clientName === "TVHTML5" && c.deviceMake === "Samsung" ? "TV_SAMSUNG" : c.clientName,
        r = player[key];
      if (!r || r.err) return { status: 200, body: { playabilityStatus: { status: "LOGIN_REQUIRED", reason: (r && r.err) || "Sign in to confirm you're not a bot" } } };
      const u = r.url(b.videoId);
      const f = key === "TV_SAMSUNG" ? { signatureCipher: "s=abc&sp=sig&url=" + encodeURIComponent(u) } : { url: u };
      return {
        status: 200,
        body: {
          playabilityStatus: { status: "OK" },
          videoDetails: { title: "T", author: "A", lengthSeconds: "200" },
          streamingData: { adaptiveFormats: [Object.assign({ mimeType: 'audio/webm; codecs="opus"', bitrate: 130000, contentLength: "3000000", itag: 251 }, f)] },
        },
      };
    }
    return null;
  };
}
function check(cond, msg) {
  if (!cond) throw new Error("FAIL: " + msg);
  console.log("  ok -", msg);
}
module.exports = { boot, until, GV, ytRoute, check };
