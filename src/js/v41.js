const SI41 = { mem: new Map(), disk: load("songinfo41", {}) },
  SI_TTL41 = 2592e6,
  MB_UA41 = { "User-Agent": "Tunebox/9 ( personal music player )", Accept: "application/json" };
function siSave41() {
  const e = SI41.disk,
    t = Object.keys(e);
  (t.length > 160 &&
    t
      .sort((t, i) => (e[t].at || 0) - (e[i].at || 0))
      .slice(0, t.length - 120)
      .forEach((t) => delete e[t]),
    budget44(e, 5e5),
    save("songinfo41", e) || (SI41.disk = {}));
}
const keyOf41 = (e) => norm(ctitle5(e.title || "", e.artist)) + "|" + ak29(e.artist || ""),
  sentCut41 = (e, t) => {
    if (
      (e = String(e || "")
        .replace(/\s+/g, " ")
        .trim()).length <= t
    )
      return e;
    const i = e.slice(0, t),
      s = Math.max(i.lastIndexOf(". "), i.lastIndexOf("! "), i.lastIndexOf("? "));
    return s > 0.5 * t ? i.slice(0, s + 1) : i.replace(/\s+\S*$/, "") + "…";
  };
let mbLast41 = 0;
async function mb41(e) {
  const t = 1100 - (Date.now() - mbLast41);
  return (
    t > 0 && (await sleep(t)),
    (mbLast41 = Date.now()),
    withTimeout(
      getJSON("https://musicbrainz.org/ws/2/" + e + (e.includes("?") ? "&" : "?") + "fmt=json", MB_UA41),
      12e3,
      "musicbrainz",
    )
  );
}
const WANT41 =
  /^(background|background and (release|recording|composition|writing)|writing|writing and recording|recording|production|composition|composition and lyrics|lyrics|lyrical content|themes|music and lyrics|release|release and promotion|promotion|critical reception|reception|commercial performance|chart performance|music video|accolades|legacy|impact|live performances|cover versions|covers|in popular culture|other versions|usage in media)$/i;
async function wikiSong41(e, t) {
  const i = "https://en.wikipedia.org/w/api.php?format=json&formatversion=2&",
    s = await withTimeout(
      getJSON(i + "action=query&list=search&srlimit=6&srsearch=" + encodeURIComponent(`"${e}" ${t} song`)),
      9e3,
      "wikipedia",
    ),
    n = ((s.query && s.query.search) || []).filter((t) =>
      norm(t.title).includes(norm(e).split(" ").slice(0, 3).join(" ")),
    );
  for (const e of n.slice(0, 3)) {
    const s = await withTimeout(
        getJSON(
          i +
            "action=query&redirects=1&prop=extracts|pageprops|description|pageimages|info&inprop=url&explaintext=1&exsectionformat=wiki&piprop=thumbnail&pithumbsize=500&titles=" +
            encodeURIComponent(e.title),
        ),
        9e3,
        "wikipedia",
      ),
      n = s.query && s.query.pages && s.query.pages[0];
    if (!n || !n.extract) continue;
    const a = (n.description || "") + " " + n.extract.slice(0, 700),
      r =
        /\b(song|single|track|composition|anthem|ballad)\b/i.test(a) &&
        !/\b(album|film|novel|television series|video game)\b/i.test(n.description || ""),
      o = norm(a).includes(ak29(t).replace(/^the /, "").split(" ")[0]);
    if (!r || !o) continue;
    const c = n.extract.split(/\n(?==+\s)/),
      l = [];
    let d = "";
    for (const e of c) {
      const t = /^(=+)\s*(.+?)\s*=+\s*\n?([\s\S]*)$/.exec(e);
      if (!t) {
        d += e;
        continue;
      }
      const i = t[2].trim(),
        s = t[3]
          .replace(/\n=+[^\n]*=+\n?/g, "\n")
          .replace(/\n{2,}/g, "\n")
          .trim();
      2 === t[1].length && WANT41.test(i) && s.length > 60 && l.push({ name: i, text: sentCut41(s, 900) });
    }
    return {
      title: n.title,
      desc: n.description || "",
      intro: sentCut41(d, 1300),
      sections: l.slice(0, 7),
      url: n.fullurl || "https://en.wikipedia.org/wiki/" + encodeURIComponent(n.title.replace(/ /g, "_")),
      img: n.thumbnail && n.thumbnail.source,
      qid: n.pageprops && n.pageprops.wikibase_item,
    };
  }
  return null;
}
const WDP41 = {
  P86: "composer",
  P676: "lyricist",
  P162: "producer",
  P175: "performer",
  P264: "label",
  P136: "genre",
  P577: "date",
  P361: "album",
  P2047: "duration",
  P166: "award",
  P1411: "nominated",
  P144: "basedOn",
  P5707: "samples",
  P1552: "has quality",
  P4969: "derivative",
};
async function wikidata41(e) {
  if (!e) return null;
  const t = "https://www.wikidata.org/w/api.php?format=json&action=wbgetentities&languages=en&",
    i = await withTimeout(getJSON(t + "props=claims|descriptions&ids=" + e), 9e3, "wikidata"),
    s = i.entities && i.entities[e];
  if (!s) return null;
  const n = {},
    a = new Set();
  for (const [e, t] of Object.entries(WDP41))
    for (const i of (s.claims && s.claims[e]) || []) {
      const e = i.mainsnak && i.mainsnak.datavalue && i.mainsnak.datavalue.value;
      null != e &&
        (e.id
          ? (a.add(e.id), (n[t] = n[t] || []).push(e.id))
          : e.time
            ? (n[t] = n[t] || []).push(e.time.replace(/^\+/, "").slice(0, 10).replace(/-00/g, ""))
            : e.amount && (n[t] = n[t] || []).push(+e.amount));
    }
  if (a.size) {
    const e = await withTimeout(
        getJSON(t + "props=labels&ids=" + [...a].slice(0, 50).join("|")),
        9e3,
        "wikidata",
      ),
      lab = (t) =>
        (e.entities &&
          e.entities[t] &&
          e.entities[t].labels &&
          e.entities[t].labels.en &&
          e.entities[t].labels.en.value) ||
        null;
    for (const e of Object.keys(n))
      n[e] = n[e].map((e) => ("string" == typeof e && /^Q\d+$/.test(e) ? lab(e) : e)).filter(Boolean);
  }
  return ((n.qid = e), n);
}
async function musicbrainz41(e, t) {
  const i = `recording:"${e.replace(/"/g, "")}" AND artist:"${t.replace(/"/g, "")}"`,
    s = await mb41("recording?limit=8&query=" + encodeURIComponent(i)),
    credited = (e) =>
      !e["artist-credit"] ||
      e["artist-credit"].some((e) => same29(e.name || (e.artist && e.artist.name) || "", t)),
    n = (s.recordings || []).filter((e) => (e.score || 0) >= 80 && credited(e));
  if (!n.length) return null;
  n.sort((e, t) =>
    String(e["first-release-date"] || "9999").localeCompare(String(t["first-release-date"] || "9999")),
  );
  const a = n[0],
    r = await mb41(
      "recording/" + a.id + "?inc=artist-credits+releases+isrcs+artist-rels+work-rels+genres+tags+ratings",
    ),
    o = {},
    add = (e, t, i) => {
      if (!t) return;
      const s = e;
      o[s] = o[s] || [];
      const n = t + (i ? " (" + i + ")" : "");
      o[s].includes(n) || o[s].push(n);
    };
  for (const e of r.relations || []) {
    const t = e.artist && e.artist.name,
      i = (e.attributes || []).join(", ");
    "producer" === e.type
      ? add("Produced by", t)
      : "engineer" === e.type || "recording" === e.type
        ? add("Engineering", t)
        : "mix" === e.type
          ? add("Mixing", t)
          : "mastering" === e.type
            ? add("Mastering", t)
            : "instrument" === e.type
              ? add("Musicians", t, i || "instruments")
              : "vocal" === e.type
                ? add("Vocals", t, i && "lead vocals" !== i ? i : "")
                : "programming" === e.type
                  ? add("Programming", t)
                  : ("arranger" !== e.type && "orchestrator" !== e.type) || add("Arranged by", t);
  }
  let c = null,
    l = 0;
  const d = (r.relations || []).find((e) => "work" === e["target-type"] && e.work);
  if (d)
    try {
      const e = await mb41("work/" + d.work.id + "?inc=artist-rels");
      for (const t of e.relations || []) {
        const e = t.artist && t.artist.name;
        "composer" === t.type || "writer" === t.type
          ? add("Written by", e)
          : "lyricist" === t.type
            ? add("Lyrics by", e)
            : "publisher" === t.type && add("Publisher", e);
      }
      ((c = { title: e.title, iswc: (e.iswcs || [])[0] || "", lang: e.language || "" }),
        (l = (await mb41("recording?limit=1&query=" + encodeURIComponent("wid:" + d.work.id))).count || 0));
    } catch (e) {
      log("mb work", e.message);
    }
  const u = (r.releases || []).filter((e) => "Bootleg" !== e.status),
    p = u.slice().sort((e, t) => String(e.date || "9999").localeCompare(String(t.date || "9999")))[0];
  return {
    id: r.id,
    title: r.title,
    credits: o,
    work: c,
    versions: l,
    first: r["first-release-date"] || (p && p.date) || "",
    firstRelease: p ? p.title : "",
    releases: u.length,
    isrc: (r.isrcs || [])[0] || "",
    genres: ((r.genres && r.genres.length ? r.genres : r.tags) || [])
      .sort((e, t) => t.count - e.count)
      .slice(0, 5)
      .map((e) => e.name),
    rating: r.rating && r.rating.value ? { v: r.rating.value, n: r.rating["votes-count"] } : null,
    url: "https://musicbrainz.org/recording/" + r.id,
  };
}
async function itunes41(e, t) {
  const i = await withTimeout(
      getJSON("https://itunes.apple.com/search?entity=song&limit=8&term=" + encodeURIComponent(e + " " + t)),
      9e3,
      "itunes",
    ),
    s =
      ((i && i.results) || []).find(
        (i) => same29(i.artistName || "", t) && norm(i.trackName || "").includes(norm(e).split(" ")[0]),
      ) || null;
  return (
    s && {
      genre: s.primaryGenreName,
      date: (s.releaseDate || "").slice(0, 10),
      album: s.collectionName,
      ms: s.trackTimeMillis,
      explicit: "explicit" === s.trackExplicitness,
      url: s.trackViewUrl,
    }
  );
}
async function odesli41(e) {
  const t = isSongId(e.id) ? "https://music.youtube.com/watch?v=" + e.id : null;
  if (!t) return null;
  const i = await withTimeout(
      getJSON("https://api.song.link/v1-alpha.1/links?userCountry=US&url=" + encodeURIComponent(t)),
      9e3,
      "song.link",
    ),
    s = (i && i.linksByPlatform) || {},
    n = {};
  for (const [e, t] of [
    ["spotify", "Spotify"],
    ["appleMusic", "Apple Music"],
    ["youtubeMusic", "YouTube Music"],
    ["tidal", "Tidal"],
    ["amazonMusic", "Amazon Music"],
    ["deezer", "Deezer"],
    ["soundcloud", "SoundCloud"],
    ["pandora", "Pandora"],
  ])
    s[e] && s[e].url && (n[t] = s[e].url);
  return (i && i.pageUrl && (n["All platforms"] = i.pageUrl), Object.keys(n).length ? n : null);
}
async function gather41(e, t) {
  const i = keyOf41(e),
    s = SI41.mem.get(i) || (SI41.disk[i] && Date.now() - SI41.disk[i].at < SI_TTL41 ? SI41.disk[i] : null);
  if (s && s.done) return (t(s), s);
  const n = ctitle5(e.title || "", e.artist),
    a = mArtist5(e.artist || ""),
    r = { at: Date.now(), title: n, artist: a, done: !1 };
  SI41.mem.set(i, r);
  const step = (e, i) =>
      i
        .then((i) => ((r[e] = i || null), t(r), i))
        .catch((i) => (log("song info", e, i.message), (r[e] = null), t(r), null)),
    o = [
      step("wiki", wikiSong41(n, a)).then((e) => step("wd", wikidata41(e && e.qid))),
      step("mb", musicbrainz41(n, a)),
      step("dz", "function" == typeof dzTrack30 ? dzTrack30(e) : Promise.resolve(null)),
      step("it", itunes41(n, a)),
      step("links", odesli41(e)),
      step("artistWiki", wikiSummary(`${a} musician`)),
    ];
  return (
    await Promise.all(o),
    (r.done = !0),
    (r.at = Date.now()),
    t(r),
    (r.wiki || r.mb || r.dz || r.it) && ((SI41.disk[i] = r), siSave41()),
    r
  );
}
window.gather41 = gather41;
const uniq41 = (e) => {
    const t = new Set();
    return e.filter((e) => {
      const i = norm(String(e));
      return !(!e || t.has(i) || (t.add(i), 0));
    });
  },
  date41 = (e) => {
    if (!e) return "";
    const t = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/.exec(e);
    return t
      ? t[2]
        ? new Date(+t[1], +t[2] - 1, +(t[3] || 1)).toLocaleDateString(
            [],
            t[3] ? { year: "numeric", month: "long", day: "numeric" } : { year: "numeric", month: "long" },
          )
        : t[1]
      : e;
  };
function facts41(e, t) {
  const i = t.mb || {},
    s = t.wd || {},
    n = (t.dz && t.dz.track) || {},
    a = (t.dz && t.dz.album) || {},
    r = t.it || {},
    o = i.credits || {},
    c = [],
    l = [],
    put = (e, t, i, s) => {
      null == i ||
        "" === i ||
        (Array.isArray(i) && !i.length) ||
        e.push([t, Array.isArray(i) ? i.join(", ") : String(i), s]);
    };
  (put(c, "Performed by", uniq41([t.artist].concat(s.performer || []))),
    put(c, "Written by", uniq41((o["Written by"] || []).concat(s.composer || [])), "MusicBrainz · Wikidata"),
    put(c, "Lyrics by", uniq41((o["Lyrics by"] || []).concat(s.lyricist || []))),
    put(c, "Produced by", uniq41((o["Produced by"] || []).concat(s.producer || []))));
  for (const e of [
    "Arranged by",
    "Vocals",
    "Musicians",
    "Programming",
    "Engineering",
    "Mixing",
    "Mastering",
    "Publisher",
  ])
    put(c, e, o[e]);
  const d = [i.first, (s.date || [])[0], n.release_date, r.date].filter(Boolean).sort();
  (put(l, "Released", date41(d[0])),
    put(
      l,
      "Album",
      [(s.album || [])[0], n.album && n.album.title, r.album, i.firstRelease].find(
        (e) => e && norm(e) !== norm(t.title),
      ) || "",
    ),
    put(l, "Label", uniq41((s.label || []).concat(a.label ? [a.label] : [])).slice(0, 3)),
    put(
      l,
      "Genre",
      uniq41(
        (s.genre || [])
          .concat(
            i.genres || [],
            r.genre ? [r.genre] : [],
            ((a.genres && a.genres.data) || []).map((e) => e.name),
          )
          .map((e) => String(e).replace(/\b\w/g, (e) => e.toUpperCase())),
      ).slice(0, 5),
    ));
  const u = n.duration || (r.ms && r.ms / 1e3) || (s.duration || [])[0] || e.durSec;
  put(l, "Length", u ? fmt(Math.round(u)) : "");
  const p = (n.bpm > 40 ? Math.round(n.bpm) : 0) || ("function" == typeof bpm33 ? Math.round(bpm33(e)) : 0);
  put(l, "Tempo", p ? p + " BPM" : "");
  const m = "function" == typeof camelot33 ? camelot33(e) : null;
  (put(l, "Key", m ? m.name + " (" + m.n + m.l + ")" : ""),
    put(l, "Loudness", null != n.gain && 0 !== n.gain ? Math.round(10 * n.gain) / 10 + " dB" : ""),
    put(
      l,
      "Explicit",
      null != n.explicit_lyrics
        ? n.explicit_lyrics
          ? "Yes"
          : "No"
        : null != r.explicit
          ? r.explicit
            ? "Yes"
            : "No"
          : "",
    ),
    put(
      l,
      "Popularity",
      n.rank
        ? n.rank > 8e5
          ? "Huge — one of the most played songs"
          : n.rank > 6e5
            ? "Very popular"
            : n.rank > 4e5
              ? "Popular"
              : "A deeper cut"
        : "",
    ),
    put(
      l,
      "Versions",
      i.versions > 1
        ? i.versions.toLocaleString() + " recordings of this song (covers, live and remixes)"
        : "",
    ),
    put(l, "On releases", i.releases > 1 ? i.releases + " albums, singles and compilations" : ""),
    put(
      l,
      "Rating",
      i.rating
        ? i.rating.v.toFixed(1) +
            " / 5 from " +
            i.rating.n +
            " MusicBrainz " +
            (1 === i.rating.n ? "vote" : "votes")
        : "",
    ),
    put(l, "ISRC", i.isrc),
    i.work && i.work.iswc && put(l, "ISWC", i.work.iswc));
  const g = [];
  return (
    put(g, "Awards", s.award),
    put(g, "Nominations", s.nominated),
    put(g, "Based on", s.basedOn),
    put(g, "Samples", s.samples),
    { credits: c, details: l, recog: g }
  );
}
function you41(e) {
  const t = e.altOf || e.id,
    i = H7.songs[t] || {},
    s = [];
  if (
    (i.n && s.push(["Plays", i.n + (1 === i.n ? " time" : " times")]),
    i.sec && s.push(["Listened", durText(i.sec)]),
    i.f &&
      s.push([
        "First played",
        new Date(i.f).toLocaleDateString([], { year: "numeric", month: "long", day: "numeric" }),
      ]),
    "function" == typeof rankThisYear31)
  ) {
    const e = rankThisYear31(t);
    e && s.push(["This year", "#" + e + " most played"]);
  }
  return (i.s && s.push(["Skipped", i.s + (1 === i.s ? " time" : " times")]), s);
}
function webLinks41(e) {
  const t = encodeURIComponent(e.title + " " + e.artist),
    i = encodeURIComponent(e.artist);
  return [
    ["Genius", "Lyrics meaning & annotations", "https://genius.com/search?q=" + t],
    [
      "Songfacts",
      "Stories behind the song",
      "https://www.songfacts.com/search/songs/" + encodeURIComponent(e.title),
    ],
    ["AllMusic", "Reviews & credits", "https://www.allmusic.com/search/songs/" + t],
    ["Discogs", "Every release & pressing", "https://www.discogs.com/search/?type=all&q=" + t],
    ["WhoSampled", "Samples, covers & remixes", "https://www.whosampled.com/search/?q=" + t],
    ["Last.fm", "Listeners & tags", "https://www.last.fm/search?q=" + t],
    ["setlist.fm", "When it's played live", "https://www.setlist.fm/search?query=" + i],
  ];
}
function render41(e, t) {
  const i = document.getElementById("si41");
  if (!i || i.dataset.key !== keyOf41(e)) return;
  const s = facts41(e, t),
    n = t.wiki,
    a = !t.done,
    kv = (e, t) =>
      `<div class="kv41 ${t || ""}">${e.map(([e, t]) => `<div class="k">${esc(e)}</div><div class="v">${esc(t)}</div>`).join("")}</div>`,
    r = [],
    o = (s.details.find((e) => "Released" === e[0]) || [])[1];
  o && r.push(esc(o.replace(/^.*(\d{4}).*$/, "$1")));
  const c = (s.details.find((e) => "Genre" === e[0]) || [])[1];
  c &&
    c
      .split(", ")
      .slice(0, 3)
      .forEach((e) => r.push(esc(e)));
  const l = t.links ? Object.entries(t.links) : [];
  i.innerHTML = `\n    <div class="hero41">${artHTML(e)}<div class="meta"><div class="t">${esc(t.title)}</div><div class="s">${esc(t.artist)}</div>${r.length ? `<div class="ch41">${r.map((e) => `<span>${e}</span>`).join("")}</div>` : ""}</div></div>\n    ${l.length ? `<div class="lnk41">${l.map(([e, t]) => `<button class="chip" data-url41="${esc(t)}">${esc(e)}</button>`).join("")}</div>` : ""}\n    ${
    n
      ? `<div class="card41"><div class="h41">The story</div>${n.desc ? `<div class="desc41">${esc(n.desc)}</div>` : ""}<p class="p41">${esc(n.intro)}</p>\n      ${n.sections
          .map((e) => {
            return (
              (t = e.name),
              (i = `<p class="p41">${esc(e.text)}</p>`),
              `<details class="sec41" ><summary>${esc(t)}</summary><div class="body41">${i}</div></details>`
            );
            var t, i;
          })
          .join(
            "",
          )}\n      <button class="linkbtn" data-url41="${esc(n.url)}">Read the full article on Wikipedia ›</button>\n      <div class="lic41">Text from Wikipedia, CC BY-SA 4.0 · shortened</div></div>`
      : a
        ? '<div class="card41"><div class="h41">The story</div><div class="skel41"><i></i><i></i><i></i></div></div>'
        : ""
  }\n    ${s.credits.length > 1 ? `<div class="card41"><div class="h41">Credits</div>${kv(s.credits)}</div>` : a ? '<div class="card41"><div class="h41">Credits</div><div class="skel41"><i></i><i></i></div></div>' : ""}\n    ${s.details.length ? `<div class="card41"><div class="h41">Details</div>${kv(s.details)}</div>` : ""}\n    ${s.recog.length ? `<div class="card41"><div class="h41">Recognition</div>${kv(s.recog)}</div>` : ""}\n    ${you41(e).length ? `<div class="card41"><div class="h41">You & this song</div>${kv(you41(e))}</div>` : ""}\n    ${t.artistWiki ? `<div class="card41"><div class="h41">About ${esc(t.artist)}</div><p class="p41">${esc(sentCut41(t.artistWiki.text, 600))}</p>${t.artistWiki.url ? `<button class="linkbtn" data-url41="${esc(t.artistWiki.url)}">More on Wikipedia ›</button>` : ""}<div class="lic41">Wikipedia, CC BY-SA 4.0</div></div>` : ""}\n    ${prefs.djAiKey && t.done && (n || s.details.length) ? '<div class="card41"><div class="h41">Quick take</div><div id="ai41"><button class="btn ghost small" data-ai41="1">Summarize with AI</button></div></div>' : ""}\n    <div class="card41"><div class="h41">Read more on the web</div><div class="web41">${webLinks41(
    t,
  )
    .map(([e, t, i]) => `<button data-url41="${esc(i)}"><b>${esc(e)}</b><span>${esc(t)}</span></button>`)
    .join(
      "",
    )}</div></div>\n    <div class="src41">${a ? '<span class="ld41">Still gathering…</span> ' : ""}Sources: ${[n && "Wikipedia (CC BY-SA)", t.wd && "Wikidata (CC0)", t.mb && "MusicBrainz (CC0)", t.dz && "Deezer", t.it && "iTunes", t.links && "Odesli / song.link"].filter(Boolean).join(" · ") || "—"}</div>\n    ${t.done && !n && !s.details.length && s.credits.length <= 1 ? '<p class="stat" style="text-align:center;margin-top:16px">Not much is written about this one yet — try the links above.</p>' : ""}`;
}
async function songInfo41(e) {
  if (!e || e.live || e.direct) toast("Song info is for songs");
  else {
    try {
      (closeSheet(), closeFull());
    } catch (e) {}
    pagePush(() => {
      (pageOpen("Song info", `<div id="si41" data-key="${esc(keyOf41(e))}"></div>`),
        (pageCtx = { tracks: [e], seed: e, ctx: "SONG INFO" }),
        render41(e, { title: ctitle5(e.title || "", e.artist), artist: mArtist5(e.artist || ""), done: !1 }),
        gather41(e, (t) => render41(e, t)));
    });
  }
}
async function aiTake41(e) {
  const t = String(prefs.djAiKey || "").trim();
  if (!t) return "";
  const i = facts41({}, e),
    s = [
      e.wiki ? e.wiki.intro + "\n" + e.wiki.sections.map((e) => e.name + ": " + e.text).join("\n") : "",
      i.credits
        .concat(i.details, i.recog)
        .map((e) => e[0] + ": " + e[1])
        .join("\n"),
    ]
      .join("\n")
      .slice(0, 6e3),
    n = JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Using ONLY the facts below, write 2–3 lively sentences about the song "${e.title}" by ${e.artist} for a music fan: what makes it interesting. Do not add facts that are not below. Do not quote lyrics.\n\n${s}`,
            },
          ],
        },
      ],
      generationConfig: { temperature: 0.6, maxOutputTokens: 220 },
    });
  for (const e of (prefs.djAiModel ? [prefs.djAiModel] : []).concat([
    "gemini-flash-latest",
    "gemini-2.5-flash",
  ]))
    try {
      const i = await withTimeout(
        http(
          "POST",
          "https://generativelanguage.googleapis.com/v1beta/models/" + e + ":generateContent",
          { "Content-Type": "application/json", "x-goog-api-key": t },
          n,
        ),
        2e4,
        "ai",
      );
      if (404 === i.status) continue;
      return 200 !== i.status
        ? ""
        : (JSON.parse(i.body).candidates[0].content.parts || [])
            .map((e) => e.text || "")
            .join("")
            .trim();
    } catch (e) {
      return "";
    }
  return "";
}
((window.songInfo41 = songInfo41),
  (songFacts = function (e) {
    return songInfo41(e);
  }),
  (window.songFacts = songFacts),
  document.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-url41]");
    if (t) {
      e.preventDefault();
      const i = t.dataset.url41;
      return void (hasNative && Native.openIntent
        ? Native.openIntent("android.intent.action.VIEW", i)
        : window.open(i, "_blank"));
    }
    if (e.target.closest("[data-ai41]")) {
      const e = document.getElementById("ai41"),
        t = document.getElementById("si41");
      if (!e || !t) return;
      const i =
        [...SI41.mem.values()].find((e) => keyOf41({ title: e.title, artist: e.artist }) === t.dataset.key) ||
        null;
      if (!i) return;
      ((e.innerHTML = '<div class="skel41"><i></i><i></i></div>'),
        (e.innerHTML = `<p class="p41">${esc((await aiTake41(i)) || "Couldn't summarize right now.")}</p><div class="lic41">Written by AI from the facts on this page</div>`));
    }
  }));
const BELOW41 = { key: "", busy: !1 };
function belowCard41() {
  const e = document.getElementById("below7"),
    t = P.cur;
  if (!e || !t || t.live || t.direct) return;
  const i = keyOf41(t),
    s = SI41.mem.get(i) || SI41.disk[i];
  let n = e.querySelector(".si41b");
  const a = `<div class="bh7">${icon7("info")}About this song <button class="linkbtn" data-si41="1">Song info</button></div>${s && s.wiki ? `<p class="p41 clamp41">${esc(sentCut41(s.wiki.intro, 320))}</p>` : s && s.done ? '<p class="stat">Credits, details and links — tap Song info.</p>' : '<div class="skel41"><i></i><i></i></div>'}`;
  (n
    ? n.dataset.k !== i + (s && s.done ? "1" : "0") && (n.innerHTML = a)
    : (e.insertAdjacentHTML("afterbegin", `<div class="bc7 si41b">${a}</div>`),
      (n = e.querySelector(".si41b"))),
    (n.dataset.k = i + (s && s.done ? "1" : "0")),
    (s && s.done) ||
      BELOW41.busy ||
      BELOW41.key === i ||
      ((BELOW41.key = i),
      (BELOW41.busy = !0),
      gather41(t, () => {}).finally(() => {
        ((BELOW41.busy = !1), P.cur === t && belowCard41());
      })));
}
(vInterval(() => {
  $("#full").classList.contains("open") && belowCard41();
}, 1500),
  document.addEventListener(
    "click",
    (e) => {
      e.target.closest("[data-si41]") && P.cur && (e.stopPropagation(), songInfo41(P.cur));
    },
    !0,
  ));
const _ans41 = answer30;
answer30 = async function (e) {
  const t = await _ans41.apply(this, arguments);
  if (e && "aboutSong" === e.k && P.cur) {
    const e = CHAT30.msgs[CHAT30.msgs.length - 1];
    e &&
      "dj" === e.who &&
      !e.offer &&
      ((e.offer = "Open song info"),
      (CHAT30.offer = { label: "Open song info", run: () => songInfo41(P.cur) }),
      saveChat30(),
      chatRender30());
  }
  return t;
};
