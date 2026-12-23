(() => {
  const autosave43 = () => {
    if (DJ.on && !DJ.starting && P.cur && DJ.meta.has(P.cur)) {
      ((DJS34.lastId = P.cur.id), (DJS34.pos = audio.currentTime || 0));
      try {
        snapshot34();
      } catch (t) {
        log("dj autosave", t.message);
      }
    }
  };
  ((window.autosave43 = autosave43),
    setInterval(autosave43, 15e3),
    document.addEventListener("visibilitychange", () => {
      document.hidden && autosave43();
    }),
    window.addEventListener("pagehide", autosave43));
  const t = onDjTrack;
  ((onDjTrack = function () {
    const e = t.apply(this, arguments);
    return (setTimeout(autosave43, 1500), e);
  }),
    (window.onDjTrack = onDjTrack));
  const e = snapshot34;
  ((snapshot34 = function () {
    const t = P.queue.filter((t) => DJ.meta.has(t));
    if (1 !== t.length) return e.apply(this, arguments);
    const s = t[0],
      n = DJ.meta.get(s) || {},
      a = DJ.sets.slice(-12),
      i = {};
    for (const t of [
      "id",
      "title",
      "artist",
      "album",
      "thumb",
      "art",
      "durSec",
      "duration",
      "source",
      "file",
      "size",
      "square",
      "why29",
      "altOf",
    ])
      null != s[t] && (i[t] = s[t]);
    ((DJS34.snap = {
      at: Date.now(),
      curId: s.id,
      pos: Math.max(0, (P.cur === s ? audio.currentTime : DJS34.pos) - 2),
      tracks: [i],
      metas: [{ s: a.indexOf(n.set), first: !!n.first }],
      sets: a.map((t) => ({
        id: t.id,
        type: t.type,
        title: t.title,
        intro: t.intro,
        v: { req: t.v && t.v.req, label: t.v && t.v.label },
      })),
      set: a.indexOf(DJ.set),
      lastTypes: DJ.lastTypes.slice(-6),
      played: [...DJ.played].slice(-300),
    }),
      save("djSnap34", DJS34.snap));
  }),
    (canResume34 = function () {
      const t = DJS34.snap;
      return !!(t && Date.now() - t.at < 6048e5 && t.tracks && t.tracks.length >= 1);
    }));
  const s = resume34;
  resume34 = async function () {
    const t = await s.apply(this, arguments);
    try {
      if (DJ.on && P.queue.length - P.idx <= 2 && "function" == typeof makeSet) {
        const t = await makeSet();
        t && DJ.on && enqueueSet(t, !1, t.intro);
      }
    } catch (t) {
      log("dj top-up", t.message);
    }
    return (setTimeout(autosave43, 2e3), t);
  };
})();
