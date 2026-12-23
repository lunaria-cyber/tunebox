const CHAT30 = {
    msgs: load("djChat30", []).slice(-40),
    artist: "",
    track: null,
    offer: null,
    userAt: 0,
    busy: !1,
  },
  saveChat30 = () => save("djChat30", CHAT30.msgs.slice(-40)),
  es30 = () => isEs(),
  curArtist30 = () => (P.cur ? mArtist5(P.cur.artist || "") : ""),
  curTitle30 = () => (P.cur ? ctitle5(P.cur.title || "", P.cur.artist) : ""),
  sentences30 = (e, t) =>
    (
      String(e || "")
        .replace(/\s*\([^)]*\)/g, "")
        .match(/[^.!?]+[.!?]+/g) || [e]
    )
      .slice(0, t || 2)
      .join(" ")
      .trim(),
  fmtN30 = (e) =>
    e >= 1e6
      ? Math.round(e / 1e5) / 10 + (es30() ? " millones" : " million")
      : e >= 1e3
        ? Math.round(e / 1e3) + (es30() ? " mil" : " thousand")
        : String(e);
function chatAdd30(e, t, s) {
  t &&
    (CHAT30.msgs.push(Object.assign({ who: e, text: String(t).slice(0, 600), at: Date.now() }, s || {})),
    CHAT30.msgs.length > 40 && CHAT30.msgs.splice(0, CHAT30.msgs.length - 40),
    saveChat30(),
    chatRender30());
}
function chatRender30() {
  const e = $("#dj30log");
  if (!e) return;
  const t = persona(),
    s = CHAT30.msgs[CHAT30.msgs.length - 1];
  ((e.innerHTML =
    CHAT30.msgs
      .slice(-16)
      .map(
        (e) =>
          `<div class="m30 ${"me" === e.who ? "me" : "dj"}">${"me" === e.who ? "" : `<b>${esc(t.name)}</b>`}<span>${esc(e.text)}</span>${e.offer && e === s && CHAT30.offer ? `<button class="chip" data-o="yes30">${esc(e.offer)}</button>` : ""}</div>`,
      )
      .join("") +
    (CHAT30.busy
      ? `<div class="m30 dj typing"><b>${esc(t.name)}</b><span><i></i><i></i><i></i></span></div>`
      : "")),
    e.classList.toggle("empty", !CHAT30.msgs.length),
    (e.scrollTop = e.scrollHeight));
}
const _djSay30 = djSay;
async function reply30(e, t) {
  ((CHAT30.offer = t || null), chatAdd30("dj", e, t ? { offer: t.label } : null), _djSay30(e, { duck: !0 }));
}
djSay = function (e, t) {
  if (e && Date.now() - CHAT30.userAt < 2e4 && (!t || !t.noChat)) {
    const t = CHAT30.msgs[CHAT30.msgs.length - 1];
    (t && "dj" === t.who && t.text === e) || chatAdd30("dj", e);
  }
  return _djSay30.apply(this, arguments);
};
const WIKI_MUSIC30 =
  /\b(band|singer|rapper|musician|group|duo|trio|dj|producer|songwriter|artist|composer|cantante|grupo|banda|músico|rapero|chanteu|sänger|cantautor|record producer|hip hop|rock|pop|metal|r&b)\b/i;
async function wiki30(e, t) {
  const s = (persona().lang || "en").slice(0, 2),
    a = "https://" + (["en", "es", "fr", "de", "it"].includes(s) ? s : "en") + ".wikipedia.org",
    sum = async (e) => {
      const t = await withTimeout(
        getJSON(a + "/api/rest_v1/page/summary/" + encodeURIComponent(e.replace(/ /g, "_"))),
        8e3,
        "wikipedia",
      );
      return t && t.extract && "disambiguation" !== t.type ? t : null;
    };
  try {
    const s = await withTimeout(
        getJSON(a + "/w/rest.php/v1/search/page?limit=6&q=" + encodeURIComponent(e + (t ? " music" : ""))),
        8e3,
        "wikipedia",
      ),
      n = (s && s.pages) || [],
      i =
        (t &&
          n.find(
            (t) =>
              WIKI_MUSIC30.test((t.description || "") + " " + (t.excerpt || "")) &&
              norm(t.title).includes(norm(e).split(" ")[0]),
          )) ||
        n[0];
    if (i) {
      const e = await sum(i.key || i.title);
      if (e) return e;
    }
  } catch (e) {
    log("wiki", e.message);
  }
  try {
    return await sum(e);
  } catch (e) {
    return null;
  }
}
async function dzTrack30(e) {
  if ("function" != typeof dz29 || !e) return null;
  try {
    const t = mArtist5(e.artist || ""),
      s = ctitle5(e.title || "", e.artist),
      a = await dz29("/search?limit=5&q=" + encodeURIComponent('artist:"' + t + '" track:"' + s + '"'), 30),
      n = ((a && a.data) || []).find((e) => same29((e.artist || {}).name, t));
    if (!n) return null;
    const i = await dz29("/track/" + n.id, 30);
    let r = null;
    try {
      i.album && i.album.id && (r = await dz29("/album/" + i.album.id, 30));
    } catch (e) {}
    return { track: i, album: r };
  } catch (e) {
    return (log("dz track", e.message), null);
  }
}
const yearOf30 = (e) => (String(e || "").match(/^\d{4}/) || [])[0] || "";
function myStats30(e) {
  const t = e ? Date.now() - 864e5 * e : 0,
    s = {},
    a = {};
  let n = 0,
    i = 0;
  for (const e of H7.log) {
    if (e[1] < t) continue;
    if (((n += e[2] || 0), e[3])) continue;
    i++;
    const r = mArtist5(e[4] || "");
    r && !junkArtist29(ak29(r)) && (s[r] = (s[r] || 0) + 1);
    const o = e[0];
    ((a[o] = a[o] || { n: 0, t: e[5], a: e[4] }), a[o].n++);
  }
  return {
    sec: n,
    n: i,
    artists: Object.entries(s).sort((e, t) => t[1] - e[1]),
    songs: Object.values(a).sort((e, t) => t.n - e.n),
  };
}
const hrs30 = (e) =>
    e >= 3600
      ? Math.round(e / 360) / 10 + (es30() ? " horas" : " hours")
      : Math.round(e / 60) + (es30() ? " minutos" : " minutes"),
  list30 = (e) =>
    e.length <= 1 ? e[0] || "" : e.slice(0, -1).join(", ") + (es30() ? " y " : " and ") + e[e.length - 1],
  Q_START30 =
    /^(who|whos|what|whats|when|where|why|how|which|is|are|was|were|does|did|do|can you tell|tell me|explain|any idea|qui[eé]n|qu[eé]|cu[aá]ndo|c[oó]mo|por qu[eé]|cu[aá]l|cu[eé]ntame|h[aá]blame)\b/,
  PLAY_START30 =
    /^(what about|how about|play|put on|start|shuffle|spin|throw on|give me|i want|i wanna|im in the mood|pon|ponme|quiero|reproduce)\b|^(can|could|would) you (please )?(play|put on|spin|queue|add)\b/;
function clean30(e) {
  return String(e || "")
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[¿¡!.,]/g, " ")
    .replace(/\?/g, " ? ")
    .replace(/\s+/g, " ")
    .trim();
}
const PRONOUN30 =
  /^(this|this artist|this band|this singer|this guy|this girl|the artist|the band|them|him|her|they|that artist|that band|ellos|este artista|esta banda|el|ella)$/;
let RAW30 = "";
function case30(e) {
  if (!(e = String(e || "").trim())) return e;
  try {
    const t = "function" == typeof profile29 ? profile29() : {},
      s = ak29(e);
    if (t[s]) return t[s].name;
  } catch (e) {}
  const t = RAW30.toLowerCase().replace(/[’`]/g, "'").indexOf(e.toLowerCase());
  return t >= 0 ? RAW30.substr(t, e.length) : e.replace(/\b\w/g, (e) => e.toUpperCase());
}
function target30(e) {
  return !(e = String(e || "")
    .replace(/\?/g, "")
    .replace(/^(the )?(artist|band|singer|rapper|group) /, "")
    .trim()) || PRONOUN30.test(e)
    ? CHAT30.artist || curArtist30()
    : case30(e);
}
const isSongRef30 = (e) =>
  !e ||
  /^(this|it|that|this song|this track|the song|this one|that song|esta|esta cancion|esta canción)$/.test(
    String(e).replace(/\?/g, "").trim(),
  );
async function understand30(e) {
  RAW30 = String(e || "");
  const t = clean30(e),
    s = t.replace(/ \?/g, "").replace(/'/g, "");
  let a;
  if (
    CHAT30.offer &&
    /^(yes|yeah|yep|yup|sure|ok|okay|do it|please|go ahead|go for it|lets go|absolutely|of course|si|sí|dale|claro|vale|por favor)\b/.test(
      s,
    )
  )
    return { k: "accept" };
  if (CHAT30.offer && /^(no|nah|nope|not now|later|no gracias)\b/.test(s)) return { k: "decline" };
  if (
    (a =
      /^(?:can you |could you |please )?(?:add|queue|queue up|put)\s+(.+?)\s+(?:to|in|on|into)\s+(?:the |my )?(?:queue|up next|list)(?: please)?$/.exec(
        s,
      )) ||
    (a = /^(?:queue|queue up)\s+(.+)$/.exec(s)) ||
    (a = /^(?:play|put on)\s+(.+?)\s+(?:next|after this(?: one| song)?)$/.exec(s)) ||
    (a = /^(?:agrega|añade|pon)\s+(.+?)\s+(?:a la cola|despues|después|a continuacion|a continuación)$/.exec(
      s,
    ))
  )
    return { k: "queue", q: case30(a[1].replace(/^(the song |the track )/, "")) };
  if (/^(hi|hey|hello|yo|sup|hola|buenas|whats up|good (morning|afternoon|evening))( there| dj)?$/.test(s))
    return { k: "hello" };
  if (
    /^(thanks|thank you|thx|ty|gracias|nice|cool|awesome|great|perfect|love it|love this)\b/.test(s) &&
    s.split(" ").length <= 5
  )
    return { k: "thanks" };
  if (/^how are you|^how(s| is) it going|^como estas|^qué tal|^que tal/.test(s)) return { k: "howru" };
  if (
    /\b(what can you do|help me|what do you do|how do (i|you) use|que puedes hacer)\b/.test(s) ||
    "help" === s
  )
    return { k: "help" };
  if (/\b(who are you|whats your name|what is your name|como te llamas|quien eres)\b/.test(s))
    return { k: "whoami" };
  if (
    /\b(what|which) (song|track) (is )?(this|playing|is playing|is on)\b|\bwhats (playing|this song|on)\b|\bwhat am i (listening to|hearing)\b|\bwho (sings|sang|is singing|made|makes|performs|wrote|is) (this|it|this song)\b|\bname of (this|the) song\b|\bqu[eé] canci[oó]n es\b|\bqui[eé]n canta\b/.test(
      s,
    )
  )
    return { k: "now" };
  if (
    /\b(when|what year) (did|was|does|is) (this|it|that|this song|this track|this one)( song| track)? (come out|came out|released|release|made|drop|dropped|from)\b|\bhow old is (this|it|this song)\b|\bwhat year is (this|it)( from)?\b|\bcu[aá]ndo sali[oó]\b/.test(
      s,
    )
  )
    return { k: "year" };
  if (/\b(what|which) album\b|\balbum (is )?(this|it) (from|on)\b|\bde qu[eé] [aá]lbum\b/.test(s))
    return { k: "album" };
  if (/\b(what|which) (genre|kind of music|type of music|style)\b|\bqu[eé] g[eé]nero\b/.test(s))
    return { k: "genre", x: (/\b(?:genre|music|style) (?:is|does) (.+?)(?: play| make)?$/.exec(s) || [])[1] };
  if (/\b(bpm|tempo|how fast|beats per minute)\b/.test(s)) return { k: "bpm" };
  if (/\b(explicit|clean version|swear|cuss)\b/.test(s)) return { k: "explicit" };
  if (/\blyrics?\b|\bwhat (is|are) (he|she|they) (saying|singing)\b|\bletra\b/.test(s))
    return { k: "lyrics" };
  if (
    /\bwhy (did you|do you|are you|this|have you|would you) (play|pick|choose|chose|playing|picking|this|put)\b|\bwhy this (song|one)\b|\bpor qu[eé] (esta|pusiste)\b/.test(
      s,
    )
  )
    return { k: "why" };
  if (
    /\bwhats (next|coming( up)?|after this|on deck)\b|\bwhat (is|are) (next|coming up|up next)\b|\bwhat songs? (are|is) (next|coming|queued)\b|\bqu[eé] sigue\b/.test(
      s,
    )
  )
    return { k: "next" };
  if (
    (a =
      /\bhow (many times|often) (have i|did i|do i) (played|play|listened to|listen to|heard|hear)\s*(.*)$/.exec(
        s,
      ))
  )
    return { k: "count", x: a[4] };
  if (
    /\b(my|whos my|who is my|whats my|what is my|what are my|who are my)\s*(top|favou?rite|most (played|listened))\s*(artist|band|singer)s?\b/.test(
      s,
    ) ||
    /\bwho do i (listen to|play) (the )?most\b/.test(s)
  )
    return {
      k: "topA",
      d: /\b(this|past) week\b/.test(s)
        ? 7
        : /\b(this|past) month\b/.test(s)
          ? 30
          : /\b(this|past) year\b/.test(s)
            ? 365
            : 90,
    };
  if (
    /\b(my|whats my|what are my)\s*(top|favou?rite|most (played|listened))\s*(songs?|tracks?)\b|\bwhat (song|songs) do i (play|listen to) (the )?most\b/.test(
      s,
    )
  )
    return {
      k: "topS",
      d: /\bweek\b/.test(s) ? 7 : /\bmonth\b/.test(s) ? 30 : /\byear\b/.test(s) ? 365 : 90,
    };
  if (
    /\bhow (much|long) (have i|did i|do i)( been)? (listen|listened|listening)\b|\bmy listening time\b/.test(
      s,
    )
  )
    return {
      k: "time",
      d: /\btoday\b/.test(s)
        ? 1
        : /\bweek\b/.test(s)
          ? 7
          : /\bmonth\b/.test(s)
            ? 30
            : /\byear\b/.test(s)
              ? 365
              : 7,
    };
  if (
    ((a =
      /\b(?:who|what artists?|which artists?|what bands?|which bands?|anyone|anybody)\s+(?:else\s+)?(?:sounds?|is|are)\s+(?:like|similar to)\s+(.+)$/.exec(
        s,
      )) ||
      (a = /\b(?:artists?|bands?|singers?|rappers?|music)\s+(?:like|similar to)\s+(.+?)(?: \?)?$/.exec(s)) ||
      (a = /\bsimilar (?:artists?|bands?) (?:to )?(.+)$/.exec(s)) ||
      (a = /\bartistas (?:como|parecidos a) (.+)$/.exec(s))) &&
    !PLAY_START30.test(s)
  )
    return { k: "similarA", x: target30(a[1]) };
  if (
    (a =
      /\b(?:most popular|biggest|best|top|most famous|greatest|best known)\s+(?:songs?|hits?|tracks?)\s+(?:by|of|from)\s+(.+)$/.exec(
        s,
      )) ||
    (a =
      /^(?:what (?:are|is|were) )?(.+?)s (?:biggest|best|top|most popular|greatest) (?:songs?|hits?|tracks?)$/.exec(
        s,
      )) ||
    (a = /\bwhat (?:are|is) (.+?)(?:s|'s) (?:biggest|best|top) (?:songs?|hits?)\b/.exec(s))
  )
    return { k: "topOf", x: target30(a[1]) };
  if (
    (a =
      /^(?:tell me (?:more )?about|what do you know about|who (?:is|are|was|were)|info (?:on|about)|give me (?:some )?info (?:on|about)|whats the story (?:with|of|behind)|cu[eé]ntame (?:de|sobre)|h[aá]blame de|qui[eé]n(?:es)? (?:es|son|era))\s+(.+?)$/.exec(
        s,
      ))
  ) {
    const e = a[1].replace(/\?$/, "").trim();
    return isSongRef30(e) || /^(this|that|the) (song|track)$/.test(e)
      ? { k: "aboutSong" }
      : { k: "about", x: target30(e) };
  }
  return !PLAY_START30.test(s) && (Q_START30.test(s) || (/\?\s*$/.test(t) && s.split(" ").length >= 4))
    ? { k: "ask", x: e }
    : { k: "request" };
}
async function answer30(e, t) {
  const s = es30(),
    a = P.cur,
    needSong = () =>
      !a &&
      (reply30(
        s
          ? "Ahora mismo no está sonando nada. Pídeme algo y lo pongo."
          : "Nothing's playing right now — ask me for something and I'll put it on.",
      ),
      !0);
  switch (e.k) {
    case "hello":
      return reply30(
        s
          ? "¡Hola! ¿Qué te pongo? También puedes preguntarme sobre lo que está sonando."
          : pick([
              "Hey! What are we listening to? You can also ask me about whatever's playing.",
              "Hey there! Ask me for a song, a mood, or anything about the music.",
            ]),
      );
    case "thanks":
      return reply30(
        s ? "¡De nada! Aquí estoy." : pick(["Anytime!", "You got it.", "Glad you're enjoying it!"]),
      );
    case "howru":
      return reply30(
        s ? "¡Muy bien, con buena música! ¿Y tú?" : "I'm great — good music all day. How about you?",
      );
    case "whoami":
      return reply30(
        s
          ? "Soy " + persona().name + ", tu DJ de Tunebox."
          : "I'm " +
              persona().name +
              ", your Tunebox DJ. I pick the music, and you can ask me anything about it.",
      );
    case "help":
      return reply30(
        s
          ? "Pídeme un artista, una canción o un ambiente. O pregúntame: quién canta esto, cuándo salió, artistas parecidos, tus artistas más escuchados… y di «añade X a la cola» para ponerla después."
          : "Ask me for an artist, a song, a mood or a decade. Or ask me things — who sings this, when it came out, artists like it, your top artists. Say “add X to the queue” to line something up next.",
      );
    case "lyrics":
      return reply30(
        s
          ? "No puedo mostrar letras, pero te puedo contar sobre la canción o el artista."
          : "I can't show lyrics, but I can tell you about the song or the artist.",
      );
    case "decline":
      return reply30(s ? "Sin problema." : pick(["No problem.", "All good — I'll keep it going."]));
    case "accept": {
      const e = CHAT30.offer;
      return ((CHAT30.offer = null), e && e.run ? e.run() : void 0);
    }
    case "now": {
      if (needSong()) return;
      CHAT30.artist = curArtist30();
      const e = a.why29 && "function" == typeof whyLine29 ? " " + whyLine29(a) : "";
      return reply30(
        (s ? "Esta es «" + curTitle30() + "» de " : "This is “" + curTitle30() + "” by ") +
          (curArtist30() || (s ? "un artista desconocido" : "an unknown artist")) +
          "." +
          e,
        curArtist30()
          ? {
              label: s ? "Cuéntame de " + curArtist30() : "Tell me about " + curArtist30(),
              run: () => answer30({ k: "about", x: curArtist30() }),
            }
          : null,
      );
    }
    case "year":
    case "album":
    case "genre":
    case "explicit":
    case "aboutSong": {
      if ("genre" === e.k && e.x && !isSongRef30(e.x)) return artistGenre30(target30(e.x));
      if (needSong()) return;
      CHAT30.artist = curArtist30();
      const [t, n] = await Promise.all([
          dzTrack30(a),
          withTimeout(mbRecording(a), 6e3, "mb").catch(() => null),
        ]),
        i = t && t.track,
        r = t && t.album,
        o = yearOf30(n && n.first) || yearOf30(i && i.release_date) || yearOf30(r && r.release_date),
        c = (n && n.album) || (i && i.album && i.album.title) || "",
        u = ((r && r.genres && r.genres.data) || []).map((e) => e.name).slice(0, 2),
        l = "“" + curTitle30() + "”";
      if ("year" === e.k)
        return reply30(
          o
            ? s
              ? l + " salió en " + o + (c ? ", en el álbum " + c : "") + "."
              : l + " came out in " + o + (c ? ", on " + c : "") + "."
            : s
              ? "No encuentro el año de esta canción."
              : "I couldn't find when this one came out.",
        );
      if ("album" === e.k)
        return reply30(
          c
            ? s
              ? "Es del álbum " + c + (o ? " (" + o + ")" : "") + "."
              : "It's from " +
                c +
                (o ? ", released in " + o : "") +
                (r && r.nb_tracks ? " — " + r.nb_tracks + " tracks" : "") +
                "."
            : s
              ? "No sé de qué álbum es — puede ser un sencillo."
              : "I'm not sure what album it's on — it might be a single.",
        );
      if ("genre" === e.k)
        return u.length
          ? reply30((s ? "Es " : "It's ") + list30(u).toLowerCase() + ".")
          : artistGenre30(curArtist30());
      if ("explicit" === e.k)
        return reply30(
          i
            ? i.explicit_lyrics
              ? s
                ? "Sí, esta versión es explícita."
                : "Yes — this one's marked explicit."
              : s
                ? "No, está marcada como limpia."
                : "Nope, it's marked clean."
            : s
              ? "No lo sé con seguridad."
              : "I can't tell for sure.",
        );
      const d = [];
      (d.push(
        l +
          (s ? " de " : " by ") +
          curArtist30() +
          (o ? (s ? ", de " + o : ", from " + o) : "") +
          (c ? (s ? ", álbum " + c : ", off " + c) : "") +
          ".",
      ),
        u.length && d.push((s ? "Género: " : "Genre: ") + list30(u).toLowerCase() + "."));
      const h = (moods[a.id] && moods[a.id].bpm) || (i && i.bpm > 40 ? Math.round(i.bpm) : 0);
      return (
        h && d.push(h + " BPM."),
        i &&
          i.rank > 6e5 &&
          d.push(s ? "Es de sus canciones más escuchadas." : "One of their most-played songs."),
        reply30(d.join(" "), {
          label: s ? "Cuéntame de " + curArtist30() : "Tell me about " + curArtist30(),
          run: () => answer30({ k: "about", x: curArtist30() }),
        })
      );
    }
    case "bpm": {
      if (needSong()) return;
      let e = moods[a.id] && moods[a.id].bpm;
      try {
        !e &&
          "undefined" != typeof TRX19 &&
          TRX19[a.id] &&
          TRX19[a.id].bpm &&
          (e = Math.round(TRX19[a.id].bpm));
      } catch (e) {}
      if (!e) {
        const t = await dzTrack30(a);
        t && t.track && t.track.bpm > 40 && (e = Math.round(t.track.bpm));
      }
      return reply30(
        e
          ? (s ? "Va a unos " + e + " BPM" : "About " + e + " BPM") +
              (e >= 125
                ? s
                  ? " — rápida."
                  : " — that's up-tempo."
                : e <= 85
                  ? s
                    ? " — tranquila."
                    : " — nice and laid-back."
                  : ".")
          : s
            ? "Todavía no sé el tempo de esta."
            : "I don't know the tempo of this one yet — give it a minute and I'll have it.",
      );
    }
    case "why": {
      if (needSong()) return;
      if (a.why29 && "function" == typeof whyLine29) return reply30(whyLine29(a));
      const e = DJ.meta.get(a),
        t = inLib(a.id);
      return e && e.set
        ? reply30(
            s
              ? "Es parte del set «" +
                  e.set.title +
                  "»" +
                  (e.set.v && e.set.v.req ? ", porque pediste " + e.set.v.req : "") +
                  "."
              : "It's part of the “" +
                  e.set.title +
                  "” set" +
                  (e.set.v && e.set.v.req ? ", because you asked for " + e.set.v.req : "") +
                  ".",
          )
        : t && liked.has(t.id)
          ? reply30(s ? "Es una de tus canciones favoritas." : "It's one of your liked songs.")
          : reply30(
              s ? "Está en lo que pusiste a sonar." : "It's in the list you started — it's playing in order.",
            );
    }
    case "next": {
      const e = P.queue.slice(P.idx + 1, P.idx + 4);
      return reply30(
        e.length
          ? (s ? "Después: " : "Coming up: ") +
              list30(
                e.map(
                  (e) =>
                    "“" +
                    ctitle5(e.title, e.artist) +
                    "”" +
                    (e.artist ? (s ? " de " : " by ") + mArtist5(e.artist) : ""),
                ),
              ) +
              "."
          : s
            ? "No hay nada más en la cola — seguiré con música parecida."
            : "Nothing queued — I'll keep it going with similar music.",
      );
    }
    case "count": {
      const t = (e.x || "").replace(/\?/g, "").trim();
      if (isSongRef30(t)) {
        if (needSong()) return;
        const e = playsOf(a.altOf || a.id);
        return reply30(
          e
            ? s
              ? "Has escuchado «" + curTitle30() + "» " + e + (1 === e ? " vez" : " veces") + "."
              : "You've played “" + curTitle30() + "” " + e + (1 === e ? " time" : " times") + "."
            : s
              ? "Es la primera vez que la escuchas."
              : "This is your first time hearing it!",
        );
      }
      const n = target30(t),
        i = H7.log.filter((e) => !e[3] && same29(e[4], n)).length;
      return reply30(
        i
          ? s
            ? "Has escuchado " + i + " canciones de " + n + "."
            : "You've played " + n + " " + i + (1 === i ? " time" : " times") + "."
          : s
            ? "No has escuchado a " + n + " todavía."
            : "You haven't played " + n + " yet.",
        i ? null : { label: s ? "Pon a " + n : "Play " + n, run: () => runReq30("play " + n) },
      );
    }
    case "topA": {
      const t = myStats30(e.d),
        a = t.artists.slice(0, 3).map((e) => e[0]);
      if (!a.length)
        return reply30(
          s
            ? "Todavía no tengo suficiente historial."
            : "I don't have enough listening history yet — keep playing!",
        );
      const n =
        7 === e.d
          ? s
            ? "esta semana"
            : "this week"
          : 30 === e.d
            ? s
              ? "este mes"
              : "this month"
            : 365 === e.d
              ? s
                ? "este año"
                : "this year"
              : s
                ? "últimamente"
                : "lately";
      return reply30(
        (s ? "Tus artistas más escuchados " + n + ": " : "Your top artists " + n + ": ") +
          list30(a) +
          ". " +
          (s
            ? a[0] + " va primero con " + t.artists[0][1] + " canciones."
            : a[0] + " leads with " + t.artists[0][1] + " plays."),
        {
          label: s ? "Artistas como " + a[0] : "Artists like " + a[0],
          run: () => answer30({ k: "similarA", x: a[0] }),
        },
      );
    }
    case "topS": {
      const t = myStats30(e.d).songs.slice(0, 3);
      return t.length
        ? reply30(
            (s ? "Tus canciones más escuchadas: " : "Your most-played songs: ") +
              list30(t.map((e) => "“" + ctitle5(e.t || "") + "” (" + e.n + ")")) +
              ".",
          )
        : reply30(
            s ? "Todavía no tengo suficiente historial." : "I don't have enough listening history yet.",
          );
    }
    case "time": {
      const t = myStats30(e.d),
        a =
          1 === e.d
            ? s
              ? "hoy"
              : "today"
            : 30 === e.d
              ? s
                ? "este mes"
                : "this month"
              : 365 === e.d
                ? s
                  ? "este año"
                  : "this year"
                : s
                  ? "esta semana"
                  : "this week";
      return reply30(
        t.sec
          ? s
            ? "Llevas " + hrs30(t.sec) + " de música " + a + ", " + t.n + " canciones."
            : "You've listened for " + hrs30(t.sec) + " " + a + " — " + t.n + " songs."
          : s
            ? "No has escuchado nada " + a + " todavía."
            : "Nothing yet " + a + " — let's fix that.",
      );
    }
    case "about":
      return aboutArtist30(e.x);
    case "similarA":
      return similarArtists30(e.x);
    case "topOf":
      return topSongs30(e.x);
    case "queue":
      return queue30(e.q);
    case "ask":
      return openQuestion30(t);
  }
}
async function aboutArtist30(e) {
  const t = es30();
  if (!e) return reply30(t ? "¿De qué artista?" : "Which artist?");
  CHAT30.artist = e;
  const [s, a] = await Promise.all([
      wiki30(e, !0),
      "function" == typeof dzArtist29 ? dzArtist29(e).catch(() => null) : null,
    ]),
    n = [];
  (s && s.extract && n.push(sentences30(s.extract, 2)),
    a &&
      a.nb_fan > 1e3 &&
      n.push(
        t
          ? "Tiene " + fmtN30(a.nb_fan) + " de fans en Deezer."
          : "They have about " + fmtN30(a.nb_fan) + " fans on Deezer.",
      ));
  const i = H7.log.filter((t) => !t[3] && same29(t[4], e)).length;
  return (
    i >= 3 &&
      n.push(t ? "Y tú los has escuchado " + i + " veces." : "And you've played them " + i + " times."),
    n.length
      ? reply30(n.join(" "), { label: t ? "Pon a " + e : "Play some " + e, run: () => runReq30("play " + e) })
      : reply30(t ? "No encontré mucho sobre " + e + "." : "I couldn't find much about " + e + ".", {
          label: t ? "Pon a " + e : "Play " + e,
          run: () => runReq30("play " + e),
        })
  );
}
async function similarArtists30(e) {
  const t = es30();
  if (!e) return reply30(t ? "¿Parecidos a quién?" : "Similar to who?");
  CHAT30.artist = e;
  let s = [];
  try {
    const t = await dzArtist29(e);
    if (t) {
      const e = await dz29("/artist/" + t.id + "/related?limit=8", 14);
      s = ((e && e.data) || [])
        .map((e) => e.name)
        .filter((e) => !djTaste.block[ak29(e)])
        .slice(0, 5);
    }
  } catch (e) {
    log("similar", e.message);
  }
  return s.length
    ? reply30(
        (t ? "Los fans de " + e + " también escuchan a " : "Fans of " + e + " also listen to ") +
          list30(s) +
          ".",
        {
          label: t ? "Pon una mezcla" : "Play a mix of them",
          run: () => mixOf30([e].concat(s.slice(0, 3)), e),
        },
      )
    : reply30(
        t
          ? "No encontré artistas parecidos a " + e + "."
          : "I couldn't find artists like " + e + " right now.",
        {
          label: t ? "Pon algo como " + e : "Play something like " + e,
          run: () => runReq30("something like " + e),
        },
      );
}
async function topSongs30(e) {
  const t = es30();
  if (!e) return reply30(t ? "¿De qué artista?" : "Which artist?");
  CHAT30.artist = e;
  let s = [];
  try {
    const t = await dzArtist29(e);
    if (t) {
      const e = await dz29("/artist/" + t.id + "/top?limit=10", 7);
      s = ((e && e.data) || [])
        .filter((e) => !junkTitle29(e.title))
        .map((e) => e.title_short || e.title)
        .filter((e, t, s) => s.indexOf(e) === t)
        .slice(0, 4);
    }
  } catch (e) {
    log("top songs", e.message);
  }
  return s.length
    ? reply30(
        (t ? "Lo más escuchado de " + e + ": " : e + "'s biggest songs: ") +
          list30(s.map((e) => "“" + e + "”")) +
          ".",
        {
          label: t ? "Pon «" + s[0] + "»" : "Play “" + s[0] + "”",
          run: () => runReq30("play " + s[0] + " by " + e),
        },
      )
    : reply30(
        t ? "No encontré sus canciones más populares." : "I couldn't find " + e + "'s top songs right now.",
        { label: t ? "Pon a " + e : "Play " + e, run: () => runReq30("play " + e) },
      );
}
async function artistGenre30(e) {
  const t = es30();
  CHAT30.artist = e;
  const s = await wiki30(e, !0),
    a = s && (s.description || "");
  return reply30(
    a
      ? t
        ? e + ": " + a + "."
        : e + " — " + a + "."
      : t
        ? "No estoy seguro del género."
        : "I'm not sure what genre " + e + " is.",
  );
}
async function mixOf30(e, t) {
  const s = es30();
  chatAdd30("dj", s ? "¡Va! Preparando la mezcla…" : "On it — putting the mix together…");
  let a = [];
  if ("function" == typeof crowdPicks29)
    try {
      a = await crowdPicks29(7, { seeds: e.slice(0, 1) });
    } catch (e) {}
  for (const t of e)
    a.length < 8 &&
      (a = a.concat(
        (await searchSongs(t, 3))
          .filter((e) => same29(e.artist, t) && !a.some((t) => t.id === e.id))
          .slice(0, 1),
      ));
  if (!a.length)
    return reply30(s ? "No encontré canciones para la mezcla." : "I couldn't build that mix right now.");
  const n = await buildSet("request", {
    label: (s ? "Mezcla: " : "Mix: ") + t,
    req: t,
    tracks: shuffled(a).slice(0, 8),
  });
  n &&
    (DJ.on || ((DJ.on = !0), djUI()),
    P.cur ? (P.queue.splice(P.idx + 1), enqueueSet(n, !1, ""), next(!1, 0, !0)) : enqueueSet(n, !0, ""),
    Object.assign(DJ.meta.get(n.tracks[0]) || {}, { quiet: !0 }),
    reply30(
      s
        ? "Aquí va una mezcla de " + list30(e.slice(0, 3)) + "."
        : "Here's a mix of " + list30(e.slice(0, 3)) + ".",
    ));
}
async function queue30(e) {
  const t = es30();
  if (!(e = String(e || "").trim())) return reply30(t ? "¿Qué quieres que añada?" : "What should I add?");
  let s = null;
  const a = /^(.+?)\s+(?:by|de)\s+(.+)$/.exec(e);
  if (((s = (await searchSongs(a ? a[1] + " " + a[2] : e, 3))[0]), !s))
    return reply30(t ? "No encontré «" + e + "»." : "I couldn't find “" + e + "”.");
  if (!P.cur)
    return (
      playList([s], 0, "DJ"),
      reply30(
        t
          ? "Poniendo «" + ctitle5(s.title, s.artist) + "»."
          : "Playing “" + ctitle5(s.title, s.artist) + "” now.",
      )
    );
  (P.queue.splice(P.idx + 1, 0, s),
    P.orig && P.orig.push(s),
    DJ.on &&
      DJ.meta.set(s, { set: DJ.set || { title: "Request", v: {} }, first: !1, intro: null, quiet: !0 }));
  try {
    "function" == typeof pushMedia && pushMedia();
  } catch (e) {}
  return reply30(
    t
      ? "Añadida: «" +
          ctitle5(s.title, s.artist) +
          "» de " +
          mArtist5(s.artist || "") +
          ". Va después de esta."
      : "Added “" + ctitle5(s.title, s.artist) + "” by " + mArtist5(s.artist || "") + " — it's up next.",
  );
}
async function openQuestion30(e) {
  const t = es30(),
    s = clean30(e)
      .replace(/\?/g, "")
      .replace(/^(who|what|when|where|why|how|which)( is| are| was| were| did| does| do)?( the)? /, "")
      .replace(/^(tell me|can you tell me|do you know)( about| if| what| who)? /, "")
      .trim(),
    a =
      s.length > 2
        ? await wiki30(
            s,
            /\b(song|album|band|singer|rapper|music|genre|artist|tour|concert)\b/.test(clean30(e)),
          )
        : null;
  return a && a.extract
    ? reply30(sentences30(a.extract, 2) + (t ? " (Wikipedia)" : " (from Wikipedia)"))
    : reply30(
        t
          ? "No sé la respuesta a eso. Puedo contarte sobre canciones y artistas, o poner lo que quieras."
          : "I'm not sure about that one. I can tell you about songs and artists, or play anything you like." +
              (prefs.djAiKey ? "" : " (For open-ended chat, add a free AI key in Settings → AI DJ.)"),
      );
}
const AI_MODELS30 = ["gemini-flash-latest", "gemini-2.5-flash", "gemini-2.0-flash"];
async function ai30(e) {
  const t = String(prefs.djAiKey || "").trim();
  if (!t) return !1;
  const s = persona(),
    a = P.queue
      .slice(P.idx + 1, P.idx + 4)
      .map((e) => ctitle5(e.title, e.artist) + " – " + mArtist5(e.artist || ""))
      .join("; "),
    n = myStats30(60),
    i = H7.log
      .slice(-8)
      .filter((e) => !e[3])
      .map((e) => ctitle5(e[5] || "") + " – " + mArtist5(e[4] || ""))
      .join("; "),
    r = `You are ${s.name}, the AI radio DJ inside the Tunebox music app. Personality: ${s.vibe} (${s.accent}). Reply in the language of this locale: ${s.lang}.\nYou are spoken aloud by text-to-speech, so answer like a DJ talking: warm, natural, at most 3 short sentences, no lists, no markdown, no emoji.\nNever write out song lyrics (you may name songs and describe them). If you aren't sure of a fact, say so briefly instead of guessing.\nNow playing: ${P.cur ? curTitle30() + " – " + curArtist30() : "nothing"}. Up next: ${a || "nothing"}.\nListener's top artists (last 2 months): ${
      n.artists
        .slice(0, 8)
        .map((e) => e[0])
        .join(", ") || "unknown"
    }. Recently played: ${i || "unknown"}.${"function" == typeof aiStats31 ? "\nListening stats: " + aiStats31() + "." : ""}\nYou can control the music. Reply ONLY with JSON: {"say": "<what you say>", "action": "none" | "play" | "queue" | "skip" | "similar" | "pause", "query": "<YouTube Music search for play/queue, e.g. 'Numb Linkin Park' or 'chill 90s r&b'>"}.\nUse "play" when they want to hear something now, "queue" to add a song after the current one, "similar" for more like what's playing. Otherwise "none".`,
    o = CHAT30.msgs
      .slice(-9, -1)
      .map((e) => ({
        role: "me" === e.who ? "user" : "model",
        parts: [{ text: "me" === e.who ? e.text : JSON.stringify({ say: e.text, action: "none" }) }],
      })),
    c = JSON.stringify({
      systemInstruction: { parts: [{ text: r }] },
      contents: o.concat([{ role: "user", parts: [{ text: e }] }]),
      generationConfig: { temperature: 0.8, maxOutputTokens: 400, responseMimeType: "application/json" },
    });
  for (const e of (prefs.djAiModel ? [prefs.djAiModel] : []).concat(AI_MODELS30)) {
    const s = await withTimeout(
      http(
        "POST",
        "https://generativelanguage.googleapis.com/v1beta/models/" + e + ":generateContent",
        { "Content-Type": "application/json", "x-goog-api-key": t },
        c,
      ),
      2e4,
      "ai",
    );
    if (404 === s.status) continue;
    if (400 === s.status || 401 === s.status || 403 === s.status)
      return (
        log("ai", s.status, (s.body || "").slice(0, 160)),
        toast(
          /API_KEY|key/i.test(s.body || "")
            ? "The AI key doesn't work — check it in Settings → AI DJ"
            : "AI unavailable (" + s.status + ")",
          3500,
        ),
        !1
      );
    if (429 === s.status) return (toast("AI limit reached for now — using built-in answers", 3e3), !1);
    if (200 !== s.status) return (log("ai", s.status, (s.body || "").slice(0, 160)), !1);
    let a,
      n = "";
    try {
      n = JSON.parse(s.body)
        .candidates[0].content.parts.map((e) => e.text || "")
        .join("");
    } catch (e) {
      return !1;
    }
    try {
      a = JSON.parse(n.replace(/^```(json)?|```$/g, "").trim());
    } catch (e) {
      a = { say: n.replace(/[{}"]/g, "").slice(0, 400), action: "none" };
    }
    prefs.djAiModel !== e && ((prefs.djAiModel = e), savePrefs());
    const i = String(a.say || "").trim(),
      r = String(a.action || "none"),
      o = String(a.query || "").trim();
    return "queue" === r && o
      ? (i && chatAdd30("dj", i), await queue30(o), !0)
      : "play" === r && o
        ? (await runReq30(o, i), !0)
        : "similar" === r
          ? (await runReq30("more like this", i), !0)
          : "skip" === r
            ? (i && reply30(i), next(!1), !0)
            : "pause" === r
              ? (i && reply30(i), audio.paused || toggle(), !0)
              : !!i && (reply30(i), !0);
  }
  return !1;
}
const LOCAL30 = ["accept", "decline", "queue", "now", "next", "count", "topA", "topS", "time"],
  _djRequest30 = djRequest;
async function runReq30(e, t) {
  return (t && chatAdd30("dj", t), (CHAT30.userAt = Date.now()), _djRequest30(e));
}
((djRequest = async function (e, t) {
  if (!(e = String(e || "").trim())) return;
  const s = $("#djQ");
  let a;
  (s && (s.value = ""), chatAdd30("me", e), (CHAT30.userAt = Date.now()));
  try {
    a = await understand30(e);
  } catch (e) {
    a = { k: "request" };
  }
  if (
    (log("dj chat", a.k, e.slice(0, 80)),
    (!prefs.djAiKey ||
      "request" !== a.k ||
      t ||
      PLAY_START30.test(clean30(e)) ||
      !(clean30(e).split(" ").length >= 5)) &&
      ("request" === a.k || (t && "queue" !== a.k)))
  )
    return ((CHAT30.offer = null), _djRequest30(e, t));
  ((CHAT30.busy = !0), chatRender30());
  try {
    if ((djHush(), prefs.djAiKey && !LOCAL30.includes(a.k))) {
      if (await ai30(e).catch((e) => (log("ai", e.message), !1))) return;
      if ("request" === a.k) return ((CHAT30.busy = !1), chatRender30(), _djRequest30(e, t));
    }
    await answer30(a, e);
  } catch (e) {
    (log("dj chat", e.message),
      reply30(
        es30()
          ? "Ups, algo falló. Inténtalo otra vez."
          : "Hmm, something went wrong there — try asking again.",
      ));
  } finally {
    ((CHAT30.busy = !1), chatRender30());
  }
}),
  (window.djRequest = djRequest));
const _djAsk30 = djAsk;
djAsk = function () {
  _djAsk30.apply(this, arguments);
  const e = $("#djQ");
  if (!e) return;
  ((e.placeholder = es30() ? "Pide música o pregúntame algo" : "Ask for music, or ask me anything"),
    e.closest(".djin").insertAdjacentHTML("beforebegin", '<div id="dj30log" class="dj30log"></div>'),
    chatRender30(),
    (e.onkeydown = (e) => {
      "Enter" === e.key && e.target.value.trim() && (e.preventDefault(), djRequest(e.target.value));
    }));
  const t = $("#sheet"),
    s = t.onclick;
  t.onclick = (e) => {
    const t = e.target.closest("[data-o]");
    if (!t || "yes30" !== t.dataset.o)
      return t && "clear30" === t.dataset.o
        ? ((CHAT30.msgs = []), (CHAT30.offer = null), saveChat30(), void chatRender30())
        : s && s(e);
    djRequest(es30() ? "sí" : "yes");
  };
};
const _promptChips30 = promptChips;
promptChips = function () {
  const e = _promptChips30.apply(this, arguments),
    t = es30();
  if (!P.cur) return e;
  const s = t
    ? ["¿Quién canta esto?", "¿Cuándo salió?", "Artistas parecidos"]
    : ["Who is this?", "When did this come out?", "Artists like this", "Why this song?"];
  return (!t && H7.log.length > 20 && s.push("Who are my top artists?"), s.concat(e).slice(0, 16));
};
const _und30 = understand30;
understand30 = async function (e) {
  const t = clean30(e).replace(/ \?/g, "");
  return /^(artists like this|artistas parecidos|similar artists)$/.test(t)
    ? { k: "similarA", x: curArtist30() }
    : _und30(e);
};
const _ITEMS30 = ITEMS;
((ITEMS = function () {
  const e = _ITEMS30(),
    t = e.findIndex((e) => "djReset" === e.id),
    s = [
      { cat: "dj", sec: "Conversation" },
      {
        cat: "dj",
        id: "djAiKey",
        type: "text",
        title: "Smarter conversation (optional)",
        ph: "Paste a free Google Gemini API key",
        desc: "Without a key the DJ still answers music questions. With a free key from aistudio.google.com (Get API key), it can chat about anything. Your message, the song playing and your top artists are sent to Google.",
        kw: "ai gemini chat conversation key questions",
      },
      {
        cat: "dj",
        id: "djChatClear",
        type: "button",
        title: "Clear the conversation",
        desc: () => CHAT30.msgs.length + " messages",
        btn: "Clear",
        ghost: !0,
        run: () => {
          ((CHAT30.msgs = []), (CHAT30.offer = null), saveChat30(), toast("Conversation cleared"));
        },
      },
    ];
  return (e.splice(t >= 0 ? t + 1 : e.length, 0, ...s), e);
}),
  null == prefs.djAiKey && (prefs.djAiKey = ""));
