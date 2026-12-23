const UNAV71 =
    /not available|unavailable|video is private|no longer available|sign in to confirm|not a bot|inappropriate for some users|age.?restricted/i,
  AGE71 = /confirm your age|inappropriate for some users|age.?restricted/i,
  ageGated71 = (e) => ((e && e.errs) || []).some((e) => AGE71.test(e)),
  PROBE71 = "jNQXAC9IVRw",
  R71 = { lastReset: 0, probe: { at: 0, ok: null }, coolUntil: 0, streak: 0, retries: {} },
  _downloadAudio71 = downloadAudio,
  goodId71 = (e) => /^[A-Za-z0-9_-]{11}$/.test(e || "");
function refusedAll71(e) {
  const t = ((e && e.errs) || []).filter((e) => !/^(inv|piped) /.test(e));
  return /all sources failed/.test(e && e.message) && t.length > 0 && t.every((e) => UNAV71.test(e));
}
async function freshSession71(e) {
  if (!e && Date.now() - R71.lastReset < 6e5) return !1;
  ((R71.lastReset = Date.now()), (visitorData = ""));
  try {
    store.removeItem("visitorData");
  } catch (e) {}
  try {
    await ensureVisitor();
  } catch (e) {}
  return (log("started a fresh YouTube session"), !0);
}
async function probe71() {
  if (Date.now() - R71.probe.at < 3e5 && null != R71.probe.ok) return R71.probe.ok;
  let e = !1;
  for (const t of playerOrder.filter((e) => !e.startsWith("YTJS_")).slice(0, 2))
    try {
      (await withTimeout(viaInnertube(PROBE71, t), 2e4, t), (e = !0));
      break;
    } catch (e) {
      log("probe", t, "->", e.message);
    }
  return (
    (R71.probe = { at: Date.now(), ok: e }),
    log(
      e
        ? "YouTube works from here · only this song's upload is blocked"
        : "YouTube is refusing this connection right now",
    ),
    e
  );
}
async function rematch71(e) {
  const t = await findOnYouTube({
    title: e.title || e.ytTitle || "",
    artist: e.artist || "",
    durSec: e.durSec || 0,
    album: e.album || "",
  });
  return t && goodId71(t.id) ? t : null;
}
async function otherUpload71(e, t, r) {
  const o = { title: e.title || e.ytTitle || "", artist: e.artist || "", durSec: e.durSec || 0 };
  if (!o.title) return [];
  const a = (o.artist ? o.artist.split(",")[0] + " " : "") + o.title,
    i = new Set(t),
    s = [],
    l = r
      ? [
          [a, "music"],
          [a + " audio", "yt"],
          [a + " lyrics", "yt"],
          [a, "yt"],
        ]
      : [
          [a, "music"],
          [a, "yt"],
        ];
  for (const [e, t] of l) {
    let r;
    try {
      r = await searchYT(e, t);
    } catch (e) {
      continue;
    }
    for (const e of r.items.slice(0, 10))
      goodId71(e.id) && !i.has(e.id) && (i.add(e.id), s.push({ c: e, sc: matchScore(e, o) }));
  }
  return s
    .filter((e) => e.sc >= 45)
    .sort((e, t) => t.sc - e.sc)
    .slice(0, r ? 6 : 3)
    .map((e) => e.c);
}
async function withMirrors71(e) {
  const t = prefs.fallback;
  prefs.fallback = !0;
  try {
    return await e();
  } finally {
    prefs.fallback = t;
  }
}
const altItem71 = (e, t) =>
  Object.assign({}, e, {
    id: t.id,
    ytTitle: t.title,
    durSec: e.durSec || t.durSec,
    thumb: e.thumb || t.thumb,
  });
((downloadAudio = async function (e, t) {
  const r = R71.coolUntil - Date.now();
  if (
    (r > 0 &&
      (log("waiting", Math.ceil(r / 1e3) + "s for YouTube to calm down"), await sleep(Math.min(r, 12e4))),
    e.id && !isDlId(e.id) && e.title)
  ) {
    const t = await rematch71(e).catch(() => null);
    t && (log("fixed a broken video id for", e.title, "→", t.id), (e.id = t.id));
  }
  let o;
  try {
    const r = await _downloadAudio71(e, t);
    return ((R71.streak = 0), r);
  } catch (e) {
    if (!refusedAll71(e))
      throw (
        log("recovery skipped (" + VERSION + "):", (e.errs || []).slice(0, 8).join(" | ") || e.message),
        e
      );
    o = e;
  }
  if (
    (log("YouTube refused every source for", e.title || e.id, "· recovering (" + VERSION + ")"),
    ageGated71(o))
  ) {
    log("age-restricted upload · looking for another upload of", e.title || e.id);
    const r = [e.id];
    for (const o of await otherUpload71(e, r, !0)) {
      log("trying another upload of", e.title || e.id, "→", o.title, o.id);
      try {
        const r = await _downloadAudio71(altItem71(e, o), t);
        return ((e.id = r.id), r);
      } catch (e) {
        (r.push(o.id), refusedAll71(e) || log("other upload failed", e.message));
      }
    }
    throw new Error("This upload is age-restricted on YouTube and no other upload of the song worked");
  }
  if ((R71.streak++, !(await probe71()))) {
    if ((await freshSession71(!0), (R71.probe.at = 0), await probe71()))
      try {
        const r = await _downloadAudio71(e, t);
        return ((R71.streak = 0), r);
      } catch (e) {
        if (!refusedAll71(e)) throw e;
      }
    try {
      const r = await withMirrors71(() => _downloadAudio71(e, t));
      return ((R71.streak = 0), r);
    } catch (e) {}
    ((R71.coolUntil = Date.now() + 6e4 * Math.min(15, 3 * R71.streak)),
      (prefs.parallel71 = prefs.parallel71 || prefs.parallel),
      (prefs.parallel = 1));
    const r = new Error(
      "YouTube is blocking downloads from this internet connection right now · Tunebox will retry by itself",
    );
    throw ((r.retry71 = !0), r);
  }
  if (await freshSession71())
    try {
      return await _downloadAudio71(e, t);
    } catch (e) {
      if (!refusedAll71(e)) throw e;
    }
  const a = [e.id],
    i = await otherUpload71(e, a);
  for (const r of i) {
    log("trying another upload of", e.title || e.id, "→", r.title, r.id);
    try {
      const o = await _downloadAudio71(altItem71(e, r), t);
      return ((e.id = o.id), o);
    } catch (e) {
      (a.push(r.id), refusedAll71(e) || log("other upload failed", e.message));
    }
  }
  try {
    return await withMirrors71(() => _downloadAudio71(e, t));
  } catch (e) {}
  throw new Error("YouTube refused this song from every source, and no other upload worked");
}),
  (window.downloadAudio = downloadAudio));
const _runJob71 = runJob;
function later71(e) {
  setTimeout(
    () => {
      "failed" === e.state && e.retryAt71 && (delete e.retryAt71, retryJob(e.key));
    },
    Math.max(1e3, e.retryAt71 - Date.now()),
  );
}
((runJob = async function (e) {
  if ((await _runJob71(e), "done" === e.state))
    return void (
      prefs.parallel71 &&
      0 === R71.streak &&
      ((prefs.parallel = prefs.parallel71), delete prefs.parallel71)
    );
  if ("failed" !== e.state || !/blocking downloads|refused this song|age-restricted/.test(e.error || ""))
    return;
  const t = (R71.retries[e.key] = (R71.retries[e.key] || 0) + 1);
  if (t > 2) return;
  const r = 1 === t ? 15 : 60;
  ((e.error += " · retrying in " + r + " min"),
    (e.retryAt71 = Date.now() + 6e4 * r),
    refreshJob(e),
    saveJobs(),
    later71(e));
}),
  (window.runJob = runJob),
  setTimeout(() => {
    try {
      jobs.forEach((e) => {
        "failed" === e.state && e.retryAt71 && later71(e);
      });
    } catch (e) {}
    prefs.parallel71 && ((prefs.parallel = prefs.parallel71), delete prefs.parallel71, savePrefs());
  }, 3e3));
