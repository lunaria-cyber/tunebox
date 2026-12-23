Object.assign(
  prefs,
  Object.assign(
    { djPersona: "jay", djTalk: "on", djCaptions: !0, djName: "", djDiscover: 50, djRate: 1, djVoices: {} },
    load("prefs", {}),
  ),
);
let djTaste = Object.assign(
  { skipA: {}, loveA: {}, skipIds: {}, block: {}, reqs: [], sessions: 0 },
  load("djTaste", {}),
);
const saveTaste = () => save("djTaste", djTaste),
  PERSONAS = {
    jay: {
      name: "Jay",
      lang: "en-US",
      style: "classic",
      pitch: 1,
      rate: 1,
      accent: "American",
      vibe: "Warm, upbeat radio host",
    },
    nova: {
      name: "Nova",
      lang: "en-GB",
      style: "chill",
      pitch: 1.06,
      rate: 0.94,
      accent: "British",
      vibe: "Calm, late-night smooth",
    },
    max: {
      name: "Max",
      lang: "en-AU",
      style: "hype",
      pitch: 0.94,
      rate: 1.1,
      accent: "Australian",
      vibe: "High-energy hype",
    },
    sage: {
      name: "Sage",
      lang: "en-IE",
      style: "nerd",
      pitch: 1,
      rate: 0.98,
      accent: "Irish",
      vibe: "Music nerd, loves a fact",
    },
    riya: {
      name: "Riya",
      lang: "en-IN",
      style: "classic",
      pitch: 1.08,
      rate: 1,
      accent: "Indian",
      vibe: "Bright and friendly",
    },
    dex: {
      name: "Dex",
      lang: "en-US",
      style: "hype",
      pitch: 0.86,
      rate: 1.04,
      accent: "American",
      vibe: "Deep-voiced party starter",
    },
    luna: {
      name: "Luna",
      lang: "es-MX",
      style: "classic",
      pitch: 1.06,
      rate: 1,
      accent: "Mexicana",
      vibe: "Cálida y alegre",
    },
    leo: {
      name: "Leo",
      lang: "es-ES",
      style: "hype",
      pitch: 0.95,
      rate: 1.06,
      accent: "Española",
      vibe: "Con mucha energía",
    },
    camille: {
      name: "Camille",
      lang: "fr-FR",
      style: "chill",
      pitch: 1.04,
      rate: 0.98,
      accent: "Française",
      vibe: "Douce et élégante",
      tr: !0,
    },
    lena: {
      name: "Lena",
      lang: "de-DE",
      style: "classic",
      pitch: 1.02,
      rate: 1,
      accent: "Deutsch",
      vibe: "Freundlich und klar",
      tr: !0,
    },
    gio: {
      name: "Gio",
      lang: "it-IT",
      style: "hype",
      pitch: 0.97,
      rate: 1.04,
      accent: "Italiano",
      vibe: "Pieno di energia",
      tr: !0,
    },
    bia: {
      name: "Bia",
      lang: "pt-BR",
      style: "classic",
      pitch: 1.05,
      rate: 1,
      accent: "Brasileira",
      vibe: "Animada e simpática",
      tr: !0,
    },
  },
  persona = () => PERSONAS[prefs.djPersona] || PERSONAS.jay,
  isEs = () => /^es/.test(persona().lang),
  fill = (e, t) => e.replace(/\{(\w+)\}/g, (e, s) => (null != t[s] ? t[s] : "")),
  dayPart = () => {
    const e = new Date().getHours();
    return e < 5 ? "late" : e < 12 ? "morning" : e < 17 ? "afternoon" : e < 22 ? "evening" : "late";
  },
  EN = {
    hey: {
      classic: ["Hey", "Hey there", "What's up"],
      chill: ["Hey", "Hi there", "Well hello"],
      hype: ["Yo", "Let's go", "What's good"],
      nerd: ["Hello", "Hey there", "Right then"],
    },
    greet: {
      morning: [
        "Good morning{name}. It's {dj}, your DJ — let's ease into the day.",
        "Morning{name}! {dj} here. Coffee in one hand, music in the other.",
        "Rise and shine{name}. {dj} on the decks, and I've got your morning sorted.",
      ],
      afternoon: [
        "Good afternoon{name}! {dj} here, keeping your day moving.",
        "Hey{name}, it's {dj}. Afternoon slump? Not on my watch.",
        "{dj} here{name}. Let's power through the afternoon together.",
      ],
      evening: [
        "Good evening{name}. {dj} here — time to unwind with some great music.",
        "Evening{name}! It's {dj}. I've lined up something special for tonight.",
        "Hey{name}, {dj} here. The day's done — let's make the evening sound good.",
      ],
      late: [
        "Still up{name}? {dj} here. Let's keep it smooth.",
        "Late-night session{name}. It's {dj}, and I've got you.",
        "{dj} here{name}. The city's quiet, so let's turn the music up a little.",
      ],
    },
    sets: {
      favorites: [
        "Let's start with some of your recent favorites — the songs you just can't stop playing.",
        "First up, the ones you've had on repeat lately.",
        "Kicking off with your heavy rotation. You know these.",
      ],
      throwbacks: [
        "Time for some throwbacks — songs you loved a while ago and haven't heard in ages.",
        "Let's take it back. Remember these?",
        "Throwback time. Some old favorites you might have forgotten about.",
      ],
      liked: [
        "Straight from your liked songs — the ones you hearted.",
        "A run through your liked songs. Good taste, I have to say.",
        "Your liked songs, shuffled up just right.",
      ],
      deepcuts: [
        "Some deep cuts from your library — songs you saved but barely played.",
        "You saved these but never really gave them a chance. Let's fix that.",
        "Digging through your library for the hidden gems.",
      ],
      discover: [
        "Now something new. Based on what you love, I think you'll dig these.",
        "Fresh finds coming up — new songs picked for your taste.",
        "Let's discover something. These are new to you, but I've got a good feeling.",
      ],
      artist: [
        "You've been playing a lot of {artist}, so here's a little {artist} spotlight.",
        "All about {artist} for the next few songs.",
        "Let's spend some time with {artist} — one of your top artists.",
      ],
      mood: ["{moodline}", "Setting the mood: {label}.", "Here's a set for right now — {label}."],
      trending: [
        "Let's check what's hot right now — the biggest songs out there.",
        "Trending tracks coming up. Here's what everyone's playing.",
        "Time for the charts. These are blowing up right now.",
      ],
      similar: [
        "More in the style of {title}. Here we go.",
        "You liked where that was going, so let's stay in that lane.",
        "Keeping the vibe of {title} going.",
      ],
      request: [
        "You asked for {req} — here you go.",
        "{req}, coming right up.",
        "Got it. {req}, starting now.",
      ],
      rotate: ["Switching lanes now.", "Let's change it up.", "New set, new vibe."],
    },
    moodlines: {
      morning: "Something bright to wake you up.",
      afternoon: "Some energy to carry you through the afternoon.",
      evening: "A smooth set to wind down the evening.",
      late: "Late-night vibes — low lights, good music.",
    },
    moodlabels: {
      morning: "Morning boost",
      afternoon: "Afternoon energy",
      evening: "Evening wind-down",
      late: "Late-night vibes",
    },
    intro: [
      "Here's {title} by {artist}.",
      "This is {artist} with {title}.",
      "Up next, {artist}. {title}.",
      "{title}, from {artist}.",
      "Coming up: {title}.",
    ],
    facts: {
      plays: [
        "You've played this one {n} times. Clearly a favorite.",
        "{n} plays and counting on this one.",
        "You keep coming back to this — {n} plays so far.",
      ],
      liked: [
        "One from your liked songs.",
        "You hearted this one.",
        "A liked song — you've got great taste.",
      ],
      forgotten: [
        "You haven't played this since {when}.",
        "It's been a while — last played {when}.",
        "Haven't heard this one from you since {when}.",
      ],
      fresh: [
        "This one's new to you — tell me what you think.",
        "A brand new pick for you.",
        "First time hearing this? Let me know if it's a keeper.",
      ],
      saved: ["You saved this {when}.", "In your library since {when}."],
      bpm: ["It moves at about {bpm} beats per minute.", "Around {bpm} BPM — perfect pace."],
      year: ["This came out in {year}.", "A {year} release.", "Straight out of {year}."],
      album: ["It's from the album {album}.", "Taken from {album}."],
    },
    ack: ["You got it.", "On it.", "Say less.", "Coming right up.", "Love that idea.", "Good call."],
    switchup: [
      "Switching it up.",
      "Let's go a different direction.",
      "Change of pace, coming up.",
      "Alright, something different.",
    ],
    skips: [
      "Not feeling it? Let's try something else.",
      "Okay, I hear you. Changing direction.",
      "Noted — let's switch it up.",
    ],
    quietOn: "Got it, I'll keep the talking to a minimum.",
    chattyOn: "You want more commentary? You got it — I'll talk you through the songs.",
    what: "That's {title} by {artist}.",
    bye: ["That's it from me. Thanks for listening!", "{dj} signing off. Catch you next time."],
    wake: [
      "Good morning{name}! It's {time}. Time to wake up — I've got some music to get you going.",
      "Rise and shine{name}, it's {time}. Let's start the day right.",
    ],
    none: "I couldn't find anything for that one. Let's keep the music going instead.",
  },
  ES = {
    hey: {
      classic: ["Hola", "¿Qué tal?"],
      chill: ["Hola", "Buenas"],
      hype: ["¡Ey!", "¡Vamos!"],
      nerd: ["Hola", "Muy bien"],
    },
    greet: {
      morning: [
        "Buenos días{name}. Soy {dj}, tu DJ. Empecemos el día con buena música.",
        "¡Buen día{name}! {dj} por aquí. Café en una mano, música en la otra.",
      ],
      afternoon: [
        "Buenas tardes{name}. {dj} aquí para acompañar tu tarde.",
        "¡Hola{name}! Soy {dj}. Vamos a darle energía a esta tarde.",
      ],
      evening: [
        "Buenas noches{name}. {dj} por aquí, es hora de relajarse.",
        "¡Hola{name}! Soy {dj}. Tengo algo especial para esta noche.",
      ],
      late: [
        "¿Sigues despierto{name}? {dj} aquí. Vamos con calma.",
        "Sesión nocturna{name}. Soy {dj} y aquí estoy contigo.",
      ],
    },
    sets: {
      favorites: [
        "Empezamos con tus favoritas recientes, las que no dejas de escuchar.",
        "Primero, las que tienes en repetición.",
      ],
      throwbacks: [
        "Hora de clásicos: canciones que te encantaban y hace mucho no escuchas.",
        "Vamos a viajar al pasado. ¿Te acuerdas de estas?",
      ],
      liked: ["Directo de tus canciones favoritas.", "Un repaso por las canciones que te gustan."],
      deepcuts: [
        "Joyas escondidas de tu biblioteca: canciones que guardaste pero casi no escuchas.",
        "Vamos a darles una oportunidad a estas.",
      ],
      discover: [
        "Ahora algo nuevo. Por lo que te gusta, creo que estas te van a encantar.",
        "Descubrimientos frescos, elegidos para ti.",
      ],
      artist: [
        "Has escuchado mucho a {artist}, así que aquí va un especial de {artist}.",
        "Un rato con {artist}, uno de tus favoritos.",
      ],
      mood: ["{moodline}", "Para este momento: {label}."],
      trending: ["Veamos lo que está sonando ahora mismo en todo el mundo.", "Lo más escuchado del momento."],
      similar: ["Más canciones en el estilo de {title}.", "Seguimos con esa misma onda."],
      request: ["Pediste {req}. ¡Aquí va!", "{req}, ahora mismo.", "Entendido: {req}."],
      rotate: ["Cambiamos de rumbo.", "Vamos con otra cosa."],
    },
    moodlines: {
      morning: "Algo brillante para despertar.",
      afternoon: "Energía para toda la tarde.",
      evening: "Un set tranquilo para cerrar el día.",
      late: "Música para la madrugada.",
    },
    moodlabels: {
      morning: "Energía mañanera",
      afternoon: "Energía de la tarde",
      evening: "Para relajarse",
      late: "Vibras nocturnas",
    },
    intro: [
      "Aquí está {title} de {artist}.",
      "Esta es {title}, de {artist}.",
      "Ahora, {artist} con {title}.",
    ],
    facts: {
      plays: ["La has escuchado {n} veces. Claramente una favorita.", "Ya van {n} reproducciones de esta."],
      liked: ["Una de tus canciones favoritas.", "Esta tiene tu corazón."],
      forgotten: ["No la escuchabas desde {when}.", "Hace tiempo, la última vez fue {when}."],
      fresh: ["Esta es nueva para ti. Dime qué te parece.", "Una recomendación nueva para ti."],
      saved: ["La guardaste {when}."],
      bpm: ["Va a unos {bpm} pulsos por minuto."],
      year: ["Salió en {year}.", "Un lanzamiento de {year}."],
      album: ["Es del álbum {album}."],
    },
    ack: ["¡Claro!", "Hecho.", "Va.", "¡Buena idea!", "Ahora mismo."],
    switchup: ["Cambiamos la onda.", "Vamos con algo diferente.", "Un cambio de ritmo."],
    skips: ["¿No te convence? Probemos otra cosa.", "Entendido, cambiamos de rumbo."],
    quietOn: "Entendido, hablaré lo mínimo.",
    chattyOn: "¿Quieres más comentarios? Te cuento sobre cada canción.",
    what: "Esta es {title} de {artist}.",
    bye: ["Eso es todo por mi parte. ¡Gracias por escuchar!", "{dj} se despide. ¡Hasta la próxima!"],
    wake: ["¡Buenos días{name}! Son las {time}. Hora de levantarse, tengo música para empezar el día."],
    none: "No encontré nada para eso. Sigamos con la música.",
  },
  STYLE_EXTRA = {
    hype: { pre: ["Let's go!", "Turn it up!", "Okay okay!"], post: ["Let's get it!", "Volume up!"] },
    chill: { pre: ["Mm.", "Alright.", ""], post: ["Just breathe and enjoy.", ""] },
    nerd: { pre: ["Fun fact time.", "Okay, music history moment.", ""], post: [""] },
    classic: { pre: ["", "Alright."], post: [""] },
  },
  W = () => (isEs() ? ES : EN),
  nameBit = () => (prefs.djName ? (isEs(), ", " + prefs.djName) : ""),
  agoWords = (e) => {
    const t = Math.round(e / 864e5),
      s = isEs();
    return t < 2
      ? s
        ? "ayer"
        : "yesterday"
      : t < 14
        ? s
          ? "hace " + t + " días"
          : t + " days ago"
        : t < 60
          ? s
            ? "hace " + Math.round(t / 7) + " semanas"
            : Math.round(t / 7) + " weeks ago"
          : t < 365
            ? s
              ? "hace " + Math.round(t / 30) + " meses"
              : "back in " + new Date(Date.now() - e).toLocaleString("en", { month: "long" })
            : s
              ? "hace más de un año"
              : "over a year ago";
  },
  VOICE = { ready: 0, voices: null, seq: 0, cur: null };
async function voiceInit() {
  if (1 === VOICE.ready) return !0;
  if (hasNative && Native.ttsInit) {
    let e = Native.ttsInit();
    for (let t = 0; t < 40 && 1 !== e && -1 !== e; t++) (await sleep(100), (e = Native.ttsInit()));
    if (((VOICE.ready = 1 === e ? 1 : -1), 1 === VOICE.ready))
      try {
        VOICE.voices = JSON.parse(Native.ttsVoices() || "[]");
      } catch (e) {
        VOICE.voices = [];
      }
    return 1 === VOICE.ready;
  }
  return ((VOICE.ready = window.speechSynthesis ? 1 : -1), 1 === VOICE.ready);
}
function voicesFor(e) {
  const t = e.split("-")[0].toLowerCase();
  return (VOICE.voices || []).filter((e) => (e.lang || "").toLowerCase().split("-")[0] === t);
}
function chooseVoice(e) {
  const t = prefs.djVoices[prefs.djPersona];
  if (t && (VOICE.voices || []).some((e) => e.name === t)) return t;
  const s = voicesFor(e.lang).filter((e) => !e.missing),
    a = s.filter((t) => (t.lang || "").toLowerCase() === e.lang.toLowerCase()),
    i = (a.length ? a : s).sort((e, t) => e.net - t.net || t.q - e.q),
    n = Object.keys(PERSONAS).filter((t) => PERSONAS[t].lang === e.lang);
  return i.length ? i[Math.max(0, n.indexOf(prefs.djPersona)) % i.length].name : "";
}
const trCache51 = new Map();
async function localize(e) {
  const t = persona();
  if (!t.tr) return e;
  const s = t.lang + "|" + e;
  if (trCache51.has(s)) return trCache51.get(s);
  try {
    const a = await withTimeout(gtx(e, t.lang.split("-")[0]), 5e3, "translate");
    return (trCache51.set(s, a.text), a.text);
  } catch (t) {
    return e;
  }
}
async function djSay(e, t) {
  if (((t = t || {}), !e)) return;
  e = await localize(e);
  const s = persona(),
    a = ++VOICE.seq;
  ((DJ.caption = e),
    (DJ.speaking = !0),
    djUI(),
    !1 !== t.duck &&
      P.cur &&
      (DJ.ducked || ((DJ.baseVol = ENG.vol || 1), (DJ.ducked = !0)),
      fadeBusy ? ENG.setVol(Math.min(DJ.baseVol, 0.22)) : rampVol(ENG.vol, Math.min(DJ.baseVol, 0.22), 350)));
  const i = await voiceInit(),
    n = 1800 + (70 * e.length) / (prefs.djRate || 1);
  let o = !1;
  if (window.djVoice42)
    try {
      o = await window.djVoice42(e, s, a);
    } catch (e) {
      (log("dj voice", e.message), (o = !1));
    }
  if (o || VOICE.seq !== a);
  else if (i && hasNative && Native.ttsSpeak) {
    const t = "dj" + a,
      i = Native.ttsSpeak(t, e, chooseVoice(s), s.lang, s.rate * (prefs.djRate || 1), s.pitch);
    if ("ok" === i)
      for (
        let e = 0;
        e < 2.5 * n + 4e3 && VOICE.seq === a && (await sleep(120), !Native.poll("tts:" + t));
        e += 120
      );
    else (log("dj voice", i), await sleep(n));
  } else
    i && window.speechSynthesis && window.SpeechSynthesisUtterance
      ? await new Promise((t) => {
          const a = new SpeechSynthesisUtterance(e);
          ((a.lang = s.lang), (a.rate = s.rate * (prefs.djRate || 1)), (a.pitch = s.pitch));
          const i = speechSynthesis
            .getVoices()
            .filter((e) => e.lang.replace("_", "-").toLowerCase().startsWith(s.lang.split("-")[0]));
          (i.length && (a.voice = i.find((e) => e.lang.replace("_", "-") === s.lang) || i[0]),
            (a.onend = a.onerror = t),
            speechSynthesis.cancel(),
            speechSynthesis.speak(a),
            setTimeout(t, 2.5 * n + 3e3));
        })
      : await sleep(n);
  VOICE.seq === a &&
    ((DJ.speaking = !1),
    djUI(),
    unduck(900),
    setTimeout(() => {
      VOICE.seq !== a || DJ.speaking || ((DJ.caption = ""), djUI());
    }, 4500));
}
function unduck(e) {
  if (!DJ.ducked) return;
  DJ.ducked = !1;
  const t = DJ.baseVol || 1;
  e && !fadeBusy ? rampVol(ENG.vol, t, e) : ENG.setVol(t);
}
function djHush() {
  (VOICE.seq++,
    (DJ.speaking = !1),
    hasNative && Native.ttsStop ? Native.ttsStop() : window.speechSynthesis && speechSynthesis.cancel(),
    unduck(0),
    djUI());
}
const DJ = {
    ducked: !1,
    baseVol: 1,
    on: !1,
    sets: [],
    set: null,
    meta: new Map(),
    played: new Set(),
    speaking: !1,
    caption: "",
    skipsInSet: 0,
    songsSinceTalk: 0,
    building: !1,
    lastTypes: [],
  },
  ytId = (e) => /^[A-Za-z0-9_-]{11}$/.test(e || ""),
  artistKey = (e) => norm(mArtist5(e.artist || ""));
function tasteScore(e) {
  const t = artistKey(e);
  return (
    0.8 * (djTaste.loveA[t] || 0) -
    0.6 * (djTaste.skipA[t] || 0) -
    1.5 * (djTaste.skipIds[e.id] || 0) -
    (djTaste.block[t] ? 99 : 0)
  );
}
const okTrack = (e) =>
    e && e.id && !DJ.played.has(e.id) && !djTaste.block[artistKey(e)] && (djTaste.skipIds[e.id] || 0) < 2,
  djTopArtists = (e) => {
    const t = {};
    return (
      allSongs().forEach((e) => {
        const s = mArtist5(e.artist || "");
        s &&
          !/unknown|local file|recording/i.test(s) &&
          (t[s] =
            (t[s] || 0) +
            1 +
            0.5 * (e.plays || 0) +
            (liked.has(e.id) ? 2 : 0) +
            (djTaste.loveA[norm(s)] || 0) -
            (djTaste.skipA[norm(s)] || 0));
      }),
      Object.entries(t)
        .filter(([e]) => !djTaste.block[norm(e)])
        .sort((e, t) => t[1] - e[1])
        .slice(0, e)
        .map((e) => e[0])
    );
  },
  shuffled = (e) => {
    for (let t = (e = e.slice()).length - 1; t > 0; t--) {
      const s = Math.floor(Math.random() * (t + 1));
      [e[t], e[s]] = [e[s], e[t]];
    }
    return e;
  },
  songsOnly = (e) =>
    (e || [])
      .filter((e) => (!e.kind || "song" === e.kind || "video" === e.kind) && ytId(e.id))
      .map((e) => Object.assign({ source: "youtube" }, e)),
  online = () => !1 !== navigator.onLine,
  SETS = {
    favorites: {
      title: () => (isEs() ? "Tus favoritas recientes" : "Your recent favorites"),
      lib: !0,
      build: () =>
        allSongs()
          .filter(okTrack)
          .map((e) => ({
            t: e,
            s:
              (e.plays || 0) *
                (e.lastPlayed ? Math.max(0.2, 1 - (Date.now() - e.lastPlayed) / 2592e6) : 0.1) +
              (liked.has(e.id) ? 1 : 0) +
              tasteScore(e) +
              Math.random(),
          }))
          .filter((e) => e.s > 0.6)
          .sort((e, t) => t.s - e.s)
          .slice(0, 7)
          .map((e) => e.t),
    },
    throwbacks: {
      title: () => (isEs() ? "Clásicos tuyos" : "Throwbacks"),
      lib: !0,
      build: () =>
        shuffled(
          allSongs().filter(
            (e) =>
              okTrack(e) && (e.plays || 0) >= 1 && (!e.lastPlayed || Date.now() - e.lastPlayed > 18144e5),
          ),
        ).slice(0, 6),
    },
    liked: {
      title: () => (isEs() ? "Tus me gusta" : "Liked songs spotlight"),
      lib: !0,
      build: () => shuffled([...liked].map(trackById).filter(okTrack)).slice(0, 6),
    },
    deepcuts: {
      title: () => (isEs() ? "Joyas escondidas" : "Deep cuts"),
      lib: !0,
      build: () =>
        shuffled(
          allSongs().filter(
            (e) => okTrack(e) && (e.plays || 0) <= 1 && !e.podGuid && "recording" !== e.source,
          ),
        ).slice(0, 6),
    },
    mood: {
      title: () => W().moodlabels[dayPart()],
      lib: !0,
      build: async () => {
        const e = dayPart(),
          t = {
            morning: (e) => e.b >= 0.45,
            afternoon: (e) => e.e >= 0.5,
            evening: (e) => e.e < 0.55,
            late: (e) => e.e < 0.45,
          }[e];
        let s = shuffled(
          allSongs().filter((e) => okTrack(e) && moods[e.id] && moods[e.id].e >= 0 && t(moods[e.id])),
        ).slice(0, 6);
        if (s.length < 4 && online()) {
          const t = {
            morning: "feel good morning songs",
            afternoon: "upbeat energetic songs",
            evening: "chill evening songs",
            late: "late night chill r&b",
          }[e];
          s = s.concat(await searchSongs(t, 6 - s.length));
        }
        return s;
      },
    },
    discover: {
      title: () => (isEs() ? "Descubrimientos para ti" : "Fresh finds for you"),
      net: !0,
      build: async () => {
        const e = shuffled(
          allSongs()
            .filter((e) => ytId(e.id) && tasteScore(e) > -1)
            .sort(
              (e, t) =>
                (t.plays || 0) + (liked.has(t.id) ? 3 : 0) - (e.plays || 0) - (liked.has(e.id) ? 3 : 0),
            )
            .slice(0, 8),
        ).slice(0, 2);
        let t = [];
        for (const s of e)
          try {
            const e = await withTimeout(getRadio(s.id), 12e3, "radio");
            t = t.concat(
              songsOnly(e.items)
                .filter((e) => !trackById(e.id) && okTrack(e))
                .slice(1, 6),
            );
          } catch (e) {
            log("dj discover", e.message);
          }
        t.length || (t = await searchSongs("new music " + new Date().getFullYear(), 6));
        const s = new Set();
        return shuffled(t.filter((e) => !s.has(e.id) && s.add(e.id))).slice(0, 6);
      },
    },
    artist: {
      title: (e) => (isEs() ? "Especial: " : "Spotlight: ") + e.artist,
      build: async (e) => {
        const t = e.artist,
          s = shuffled(allSongs().filter((e) => okTrack(e) && norm(e.artist || "").includes(norm(t)))).slice(
            0,
            3,
          ),
          a = norm(t).replace(/^the /, ""),
          i = online()
            ? (await searchSongs(t, 8)).filter(
                (e) => norm(e.artist || "").includes(a) && !s.some((t) => t.id === e.id),
              )
            : [];
        return shuffled(s.concat(i.slice(0, 4))).slice(0, 6);
      },
    },
    trending: {
      title: () => (isEs() ? "Lo más sonado" : "Trending now"),
      net: !0,
      build: async () => {
        try {
          const e = await withTimeout(getCharts(prefs.chartCc || prefs.gl || "ZZ"), 12e3, "charts"),
            t = songsOnly([].concat(...e.map((e) => e.items))).filter(okTrack);
          return shuffled(t.slice(0, 20)).slice(0, 6);
        } catch (e) {
          return searchSongs("top hits " + new Date().getFullYear(), 6);
        }
      },
    },
    similar: {
      title: (e) => (isEs() ? "Más como " : "More like ") + e.title,
      net: !0,
      build: async (e) => {
        try {
          const t = await withTimeout(getRadio(e.id), 12e3, "radio");
          return songsOnly(t.items)
            .filter((t) => t.id !== e.id && okTrack(t))
            .slice(0, 7);
        } catch (e) {
          return [];
        }
      },
    },
    request: { title: (e) => e.label, build: async (e) => e.tracks },
  };
async function searchSongs(e, t) {
  if (!online()) return [];
  try {
    const s = await withTimeout(searchYT(e, "music"), 12e3, "search");
    return songsOnly(s.items)
      .filter(okTrack)
      .slice(0, t || 6);
  } catch (e) {
    return (log("dj search", e.message), []);
  }
}
function nextSetType() {
  const e = (+prefs.djDiscover || 50) / 100,
    t = online(),
    s = allSongs().length,
    a = {
      favorites: s ? 1.2 * (1 - e) + 0.3 : 0,
      throwbacks: s > 8 ? 0.8 * (1 - e) + 0.2 : 0,
      liked: liked.size > 4 ? 0.7 : 0,
      deepcuts: s > 12 ? 0.5 + 0.3 * e : 0,
      mood: 0.8,
      discover: t && s ? 0.4 + 1.6 * e : 0,
      artist: s > 3 ? 0.7 : 0,
      trending: t ? 0.3 + 0.8 * e : 0,
    };
  s || Object.assign(a, { trending: t ? 2 : 0, mood: t ? 1.5 : 0 });
  for (const e of DJ.lastTypes.slice(-3)) a[e] && (a[e] *= 0.15);
  const i = Object.values(a).reduce((e, t) => e + t, 0);
  if (!i) return null;
  let n = Math.random() * i;
  for (const [e, t] of Object.entries(a)) if (((n -= t), n <= 0)) return e;
  return "mood";
}
async function buildSet(e, t) {
  if (((t = t || {}), "artist" === e && !t.artist)) {
    const e = shuffled(djTopArtists(5))[0];
    if (!e) return null;
    t.artist = e;
  }
  const s = SETS[e];
  if (!s) return null;
  let a = [];
  try {
    a = await s.build(t);
  } catch (t) {
    log("dj set", e, t.message);
  }
  if (((a = (a || []).filter((e) => e && okTrack(e))), !a.length)) return null;
  const i = W().sets[e] || W().sets.mood,
    n = fill(pick(i), {
      artist: t.artist || "",
      title: t.title || "",
      req: t.req || "",
      moodline: W().moodlines[dayPart()],
      label: s.title(t),
    });
  return { id: uid(), type: e, title: s.title(t), tracks: a, intro: n, v: t };
}
async function makeSet(e, t) {
  for (let t = 0; t < 6; t++) {
    const s = (0 === t && e) || nextSetType();
    if (!s) return null;
    const a = await buildSet(s);
    if (a) return (DJ.lastTypes.push(s), a);
    DJ.lastTypes.push(s);
  }
  if (!t && DJ.played.size) {
    const t = P.cur && P.cur.id;
    return (DJ.played.clear(), t && DJ.played.add(t), (DJ.lastTypes = []), makeSet(e, !0));
  }
  return null;
}
function enqueueSet(e, t, s) {
  (e.tracks.forEach((t, a) =>
    DJ.meta.set(t, { set: e, first: 0 === a, intro: 0 === a ? (null != s ? s : e.intro) : null }),
  ),
    DJ.sets.push(e),
    t
      ? ((DJ.starting = !0), playList(e.tracks, 0, "DJ · " + e.title.toUpperCase()), (DJ.starting = !1))
      : (P.queue.push(...e.tracks), P.orig && P.orig.push(...e.tracks)));
}
async function topUp() {
  if (DJ.on && !DJ.building && !(P.queue.length - P.idx - 1 > 2)) {
    DJ.building = !0;
    try {
      const e = await makeSet();
      e && DJ.on && enqueueSet(e, !1);
    } finally {
      DJ.building = !1;
    }
  }
}
async function songLine(e, t) {
  const s = W(),
    a = s.facts,
    i = [],
    n = fill(pick(s.intro), {
      title: ctitle5(e.title, e.artist),
      artist: mArtist5(e.artist) || (isEs() ? "un artista" : "an artist"),
    }),
    o = inLib(e.id);
  o && (o.plays || 0) >= 5 && Math.random() < 0.7
    ? i.push(fill(pick(a.plays), { n: o.plays }))
    : o && liked.has(o.id) && Math.random() < 0.6
      ? i.push(pick(a.liked))
      : o && o.lastPlayed && Date.now() - o.lastPlayed > 2592e6
        ? i.push(fill(pick(a.forgotten), { when: agoWords(Date.now() - o.lastPlayed) }))
        : o
          ? o &&
            o.added &&
            Math.random() < 0.4 &&
            i.push(fill(pick(a.saved), { when: agoWords(Date.now() - o.added) }))
          : i.push(pick(a.fresh));
  const r = moods[e.id];
  if (
    (r &&
      r.bpm &&
      ("nerd" === persona().style || Math.random() < 0.2) &&
      i.push(fill(pick(a.bpm), { bpm: r.bpm })),
    t || "nerd" === persona().style || "chatty" === prefs.djTalk)
  ) {
    const t = await withTimeout(mbRecording(e), 3500, "mb").catch(() => null);
    (t && t.first && /^\d{4}/.test(t.first) && i.push(fill(pick(a.year), { year: t.first.slice(0, 4) })),
      t &&
        t.album &&
        "nerd" === persona().style &&
        Math.random() < 0.5 &&
        i.push(fill(pick(a.album), { album: t.album })));
  }
  const l = STYLE_EXTRA[persona().style] || STYLE_EXTRA.classic;
  return [
    !isEs() && Math.random() < 0.35 ? pick(l.pre) : "",
    i.length && Math.random() < 0.5 ? i.join(" ") + " " + n : n + " " + i.join(" "),
  ]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}
async function onDjTrack(e) {
  const t = DJ.meta.get(e);
  if (!t) return;
  if (
    ((DJ.set = t.set),
    DJ.played.add(e.id),
    (P.ctx = "DJ · " + t.set.title.toUpperCase()),
    djUI(),
    t.first && (DJ.skipsInSet = 0),
    t.quiet)
  )
    return ((t.quiet = !1), void topUp());
  const s = prefs.djTalk;
  if (t.intro && "short" !== s) {
    let a = t.intro;
    (("chatty" === s || Math.random() < 0.45) && (a += " " + (await songLine(e))),
      (DJ.songsSinceTalk = 0),
      djSay(a));
  } else
    t.intro && "short" === s && t.ack
      ? djSay(t.intro)
      : "chatty" === s || ("on" === s && DJ.songsSinceTalk >= 3 && Math.random() < 0.5)
        ? ((DJ.songsSinceTalk = 0), djSay(await songLine(e)))
        : DJ.songsSinceTalk++;
  topUp();
}
async function djStart(e) {
  if (((e = e || {}), !allSongs().length && !online()))
    return void toast("The DJ needs some songs in your library or an internet connection");
  (djHush(),
    (DJ.on = !0),
    (DJ.sets = []),
    DJ.meta.clear(),
    DJ.played.clear(),
    (DJ.lastTypes = []),
    (DJ.skipsInSet = 0),
    djTaste.sessions++,
    saveTaste(),
    djUI(),
    toast("🎧 " + persona().name + " is getting your set ready…", 2500),
    voiceInit());
  const t = e.request
    ? null
    : await makeSet(
        e.prefer ||
          (allSongs().length ? (liked.size > 3 && Math.random() < 0.3 ? "liked" : "favorites") : "trending"),
      );
  if (e.request) return ((DJ.on = !0), djRequest(e.request, !0));
  if (!t)
    return (toast("The DJ couldn't build a set — try downloading a few songs"), (DJ.on = !1), void djUI());
  const s = W(),
    a = e.wake
      ? fill(pick(s.wake), {
          name: nameBit(),
          time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
        })
      : fill(pick(s.greet[dayPart()]), { name: nameBit(), dj: persona().name });
  (enqueueSet(t, !0, "short" === prefs.djTalk ? "" : t.intro),
    djSay(a + ("short" === prefs.djTalk ? "" : " " + t.intro), { duck: !0 }),
    Object.assign(DJ.meta.get(t.tracks[0]), { intro: null, quiet: !0 }),
    openFull());
}
function djStop(e) {
  DJ.on && ((DJ.on = !1), djHush(), (DJ.set = null), djUI(), e || toast("DJ off"));
}
async function djSwitch(e) {
  if (!DJ.on) return djStart();
  djHush();
  const t = W(),
    s = pick("skips" === e ? t.skips : t.switchup),
    a = await makeSet();
  a
    ? (P.queue.splice(P.idx + 1),
      enqueueSet(a, !1, ""),
      Object.assign(DJ.meta.get(a.tracks[0]), { quiet: !0 }),
      djSay("short" === prefs.djTalk ? s : s + " " + a.intro),
      next(!1, 0, !0))
    : toast("Couldn't find a new set right now");
}
const FILLER =
    /\b(for (my|the|a|an)|while i|when i|hey|ok(ay)?|dj|please|pls|can you|could you|would you|i want( to)?( hear| listen to)?|i('?d| would) like( to hear)?|lets( hear)?|give me|put on|play( me)?|some|something|songs?|music|tracks?|tunes?|a (few|couple)|for me|me|now|right now|pon(me)?|quiero( escuchar)?|algo( de)?|canciones?|musica|m[uú]sica|por favor|dame|unas?|de la|del|el|la|los|las)\b/g,
  INTENTS = [
    [/^(skip|next( song)?|siguiente|salta)\b/, { cmd: "skip" }],
    [
      /\b(switch( it)? up|change (it|the vibe|things) up|something (else|different)|surprise me|otra cosa|cambia|sorpr[eé]ndeme|algo diferente)\b/,
      { cmd: "switch" },
    ],
    [
      /\b(more like (this|that)|similar|keep (this|that) vibe|parecid[ao]s?|m[aá]s como esta)\b/,
      { cmd: "similar" },
    ],
    [
      /\b((stop|less) (talking|commentary|chatter)|dont talk|be quiet|shut up|no (more )?(talking|commentary)|silencio|habla menos|c[aá]llate)\b/,
      { cmd: "quiet" },
    ],
    [
      /\b(talk more|more (talking|commentary)|tell me (more|about the songs)|habla m[aá]s)\b/,
      { cmd: "chatty" },
    ],
    [
      /\b(what('?s| is) (this|playing|that)|who (sings|is (this|singing))|qu[eé] (canci[oó]n|suena|es esto)|qui[eé]n canta)\b/,
      { cmd: "what" },
    ],
    [/\b(stop( the)? dj|turn off( the)? dj|apaga( el)? dj)\b/, { cmd: "stop" }],
    [/\b(dont play|no more|i hate|not feeling) (this artist|him|her|them)\b/, { cmd: "block" }],
  ],
  SET_WORDS = [
    [/\b(my )?(favou?rites|on repeat|most played|mis favoritas)\b/, "favorites"],
    [/\b(liked|hearted|me gusta)\b/, "liked"],
    [/\b(throwbacks?|old favou?rites|nostalgi\w*|recuerdos)\b/, "throwbacks"],
    [/\b(deep cuts|hidden gems|joyas)\b/, "deepcuts"],
    [
      /\b(new( music| stuff)?|discover\w*|fresh|something new|algo nuevo|nuev[ao]s?|descubr\w*)\b/,
      "discover",
    ],
    [/\b(trending|charts?|popular|top hits|viral|lo m[aá]s (sonado|escuchado))\b/, "trending"],
  ],
  MOOD_WORDS = {
    chill:
      /\b(chill|calm|relax\w*|mellow|slow( it down)?|soft|tranqui\w*|calma|relajad\w*|sleep\w*|study\w*|focus)\b/,
    energy:
      /\b(energy|energetic|hype|pump\w*|workout|gym|run(ning)?|party|fiesta|bailar|dance|upbeat|pick it up|turn it up|energ[ií]a|animad\w*)\b/,
    sad: /\b(sad|heartbreak|cry\w*|emotional|triste\w*|melanc\w*)\b/,
    happy: /\b(happy|feel good|sunny|cheerful|alegre\w*|feliz)\b/,
  };
function parseRequest(e) {
  const t = norm(String(e).replace(/['’`]/g, ""));
  for (const [e, s] of INTENTS) if (e.test(t)) return s;
  let s = /(?:play|pon|ponme)\s+(.+?)\s+by\s+(.+)$/.exec(t);
  if (!s) {
    const e = /(?:pon|ponme|play)\s+(.+?)\s+de\s+(.+)$/.exec(t);
    e && djTopArtists(60).some((t) => norm(t) === e[2]) && (s = e);
  }
  if (s) return { song: s[1] + " " + s[2], label: s[1] + (isEs() ? " de " : " by ") + s[2] };
  for (const [e, s] of SET_WORDS)
    if (e.test(t) && t.replace(e, "").replace(FILLER, "").trim().split(" ").filter(Boolean).length <= 1)
      return { set: s };
  const a = Object.keys(MOOD_WORDS).find((e) => MOOD_WORDS[e].test(t));
  return {
    query: t.replace(FILLER, " ").replace(/\s+/g, " ").trim() || e,
    mood: a,
    era: (t.match(/\b(19|20)?\d0s\b|\b(19|20)\d\d\b/) || [])[0],
    label: e.trim().replace(/^(play|pon(me)?)\s+/i, ""),
  };
}
async function djRequest(e, t) {
  if (!(e = String(e || "").trim())) return;
  ((djTaste.reqs = [e].concat(djTaste.reqs.filter((t) => t.toLowerCase() !== e.toLowerCase())).slice(0, 12)),
    saveTaste(),
    DJ.on || ((DJ.on = !0), djUI()));
  const s = parseRequest(e),
    a = W();
  if ((log("dj request", e, JSON.stringify(s)), djHush(), "skip" === s.cmd)) return void next(!1);
  if ("switch" === s.cmd) return djSwitch();
  if ("quiet" === s.cmd) return ((prefs.djTalk = "short"), savePrefs(), void djSay(a.quietOn));
  if ("chatty" === s.cmd) return ((prefs.djTalk = "chatty"), savePrefs(), void djSay(a.chattyOn));
  if ("stop" === s.cmd) return void djSay(fill(pick(a.bye), { dj: persona().name })).then(() => djStop(!0));
  if ("what" === s.cmd)
    return void (
      P.cur &&
      djSay(
        fill(a.what, { title: ctitle5(P.cur.title, P.cur.artist), artist: mArtist5(P.cur.artist) }) +
          " " +
          (await songLine(P.cur, !0)).replace(/^.*?\.\s*/, ""),
      )
    );
  if ("block" === s.cmd)
    return (P.cur && ((djTaste.block[artistKey(P.cur)] = 1), saveTaste()), djSwitch("skips"));
  let i = null;
  if ("similar" === s.cmd)
    P.cur &&
      ytId(P.cur.id) &&
      (i = await buildSet("similar", { id: P.cur.id, title: ctitle5(P.cur.title, P.cur.artist) }));
  else if (s.set) i = await buildSet(s.set);
  else if (s.song) {
    const e = await searchSongs(s.song, 1);
    if (e[0]) {
      let t = [];
      try {
        const s = await withTimeout(getRadio(e[0].id), 12e3, "radio");
        t = songsOnly(s.items)
          .filter((t) => t.id !== e[0].id && okTrack(t))
          .slice(0, 5);
      } catch (e) {}
      i = await buildSet("request", { label: s.label, req: s.label, tracks: [e[0]].concat(t) });
    }
  } else {
    const t = s.query.split(" ").filter((e) => e.length > 2);
    let a = allSongs().filter(
      (e) =>
        okTrack(e) && t.length && t.every((t) => norm([e.title, e.artist, e.album].join(" ")).includes(t)),
    );
    if (s.mood && Object.keys(moods).length) {
      const e = {
        chill: (e) => e.e < 0.45,
        energy: (e) => e.e >= 0.58,
        sad: (e) => e.e < 0.4 && e.b < 0.45,
        happy: (e) => e.b >= 0.5 && e.e >= 0.45,
      }[s.mood];
      a = a.concat(
        allSongs().filter(
          (t) => okTrack(t) && moods[t.id] && moods[t.id].e >= 0 && e(moods[t.id]) && !a.includes(t),
        ),
      );
    }
    a = shuffled(a).slice(0, 3);
    const n = djTopArtists(40).find((e) => norm(e) === s.query),
      o = await searchSongs(
        (s.query || e) +
          (s.era && !s.query.includes(s.era) ? " " + s.era : "") +
          (n || (s.query.split(" ").length <= 2 && !s.mood) ? "" : " songs"),
        8,
      ),
      r = n
        ? ((await buildSet("artist", { artist: n })) || { tracks: [] }).tracks
        : shuffled(a.concat(o.filter((e) => !a.some((t) => t.id === e.id)))).slice(0, 7);
    i = r.length ? await buildSet("request", { label: s.label, req: s.label, tracks: r }) : null;
  }
  if (!i) return (djSay(a.none), toast("Nothing found for “" + e + "”"), void (P.cur || djStart()));
  const n = "short" === prefs.djTalk ? pick(a.ack) : pick(a.ack) + " " + i.intro;
  (t || !P.cur ? (enqueueSet(i, !0, ""), openFull()) : (P.queue.splice(P.idx + 1), enqueueSet(i, !1, "")),
    Object.assign(DJ.meta.get(i.tracks[0]), { quiet: !0 }),
    djSay(n),
    !t && P.cur && P.queue[P.idx] !== i.tracks[0] && next(!1, 0, !0));
}
async function djListen() {
  if (!hasNative || !Native.listen) return void djAsk();
  (djHush(), Native.listen(persona().lang, isEs() ? "¿Qué quieres escuchar?" : "What do you want to hear?"));
  const e = await pollResult("voice", 6e4);
  if ("!unavailable" === e)
    return (toast("Voice input isn't available on this phone — type your request instead"), void djAsk());
  e && (toast("🎙 “" + e + "”", 2200), djRequest(e));
}
const _next52 = next;
next = function (e, t, s) {
  if (!e && !s && DJ.on && P.cur && DJ.meta.has(P.cur) && (audio.currentTime || 0) < 30) {
    const e = artistKey(P.cur);
    if (
      ((djTaste.skipA[e] = (djTaste.skipA[e] || 0) + 1),
      (djTaste.skipIds[P.cur.id] = (djTaste.skipIds[P.cur.id] || 0) + 1),
      saveTaste(),
      DJ.skipsInSet++,
      DJ.skipsInSet >= 3)
    )
      return ((DJ.skipsInSet = 0), djSwitch("skips"));
  }
  return _next52(e, t);
};
const _toggleLike52 = toggleLike;
toggleLike = function (e) {
  const t = liked.has(e);
  _toggleLike52(e);
  const s = inLib(e) || (P.cur && P.cur.id === e ? P.cur : null);
  if (s && DJ.on) {
    const e = artistKey(s);
    ((djTaste.loveA[e] = (djTaste.loveA[e] || 0) + (t ? -1 : 1)), saveTaste());
  }
};
const _playList52 = playList;
playList = function (e, t, s) {
  return (DJ.on && !DJ.starting && djStop(!0), _playList52(e, t, s));
};
const _loadCur52 = loadCur;
function djOrb(e) {
  return `<span class="djorb ${e || ""} ${DJ.speaking ? "talk" : ""}"><i></i><i></i><i></i><b>${esc(persona().name[0])}</b></span>`;
}
function djCardHTML() {
  const e = persona();
  return `<div class="djcard ${DJ.on ? "live" : ""}" data-dj="card">\n    ${djOrb("big")}\n    <div class="meta"><span class="kick">AI DJ · ${esc(e.name.toUpperCase())}</span><span class="t">${DJ.on ? esc(DJ.set ? DJ.set.title : "Live") : isEs() ? "Tu DJ personal" : "Your personal DJ"}</span><span class="s">${DJ.on ? (DJ.caption ? "“" + esc(DJ.caption.slice(0, 70)) + (DJ.caption.length > 70 ? "…" : "") + "”" : "Tap the DJ button to ask for anything") : "Music picked for you, with commentary. Ask for anything."}</span></div>\n    <div class="djacts"><button class="djplay" data-dj="${DJ.on ? "ask" : "start"}">${DJ.on ? '<svg viewBox="0 0 24 24"><path d="M12 14a3 3 0 003-3V5a3 3 0 00-6 0v6a3 3 0 003 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/></svg>' : ICON.play}</button><button class="ib" data-dj="settings">${ICON.more}</button></div></div>`;
}
function djUI() {
  (document.body.classList.toggle("djon", DJ.on), document.body.classList.toggle("djtalk", DJ.speaking));
  const e = $(".djcard");
  (e && (e.outerHTML = djCardHTML()),
    $("#djMini") ||
      ($("#miniPrev").insertAdjacentHTML(
        "beforebegin",
        '<button class="ib djbtn" id="djMini" aria-label="DJ"><span class="djorb sm"><i></i><i></i><i></i><b></b></span></button>',
      ),
      $("#extras").insertAdjacentHTML(
        "afterbegin",
        '<button id="djFull" class="djbtn" aria-label="DJ"><span class="djorb sm"><i></i><i></i><i></i><b></b></span>DJ</button>',
      ),
      $("#djCap") ||
        document.body.insertAdjacentHTML(
          "beforeend",
          '<div id="djCap"><span class="who"></span><span class="txt"></span></div>',
        ),
      [$("#djMini"), $("#djFull")].forEach((e) => {
        let t = null,
          s = !1;
        (e.addEventListener(
          "touchstart",
          () => {
            ((s = !1),
              (t = setTimeout(() => {
                ((s = !0), navigator.vibrate && navigator.vibrate(15), djListen());
              }, 450)));
          },
          { passive: !0 },
        ),
          ["touchend", "touchcancel", "touchmove"].forEach((s) =>
            e.addEventListener(s, () => clearTimeout(t), { passive: !0 }),
          ),
          e.addEventListener("contextmenu", (e) => e.preventDefault()),
          e.addEventListener("click", (e) => {
            (e.stopPropagation(), s ? (s = !1) : djAsk());
          }));
      })),
    $$(".djbtn .djorb").forEach((e) => {
      ((e.querySelector("b").textContent = persona().name[0]), e.classList.toggle("talk", DJ.speaking));
    }));
  const t = $("#djCap");
  (t.classList.toggle("show", !!(DJ.on && DJ.caption && prefs.djCaptions)),
    (t.querySelector(".who").textContent = persona().name),
    (t.querySelector(".txt").textContent = DJ.caption || ""),
    requestAnimationFrame(() =>
      document.body.style.setProperty(
        "--capH",
        t.classList.contains("show") ? t.offsetHeight + 10 + "px" : "0px",
      ),
    ),
    DJ.on && DJ.set && P.cur && DJ.meta.has(P.cur) && setStatus("🎧 DJ · " + DJ.set.title.toUpperCase()));
}
function promptChips() {
  const e = dayPart(),
    t = isEs(),
    s = t
      ? {
          morning: ["Algo para despertar", "Café y música suave"],
          afternoon: ["Energía para la tarde", "Música para concentrarme"],
          evening: ["Algo tranquilo", "Música para cocinar"],
          late: ["Vibras nocturnas", "Para dormir"],
        }[e]
      : {
          morning: ["Wake-up energy", "Coffee shop acoustic"],
          afternoon: ["Focus music", "Afternoon pick-me-up"],
          evening: ["Chill evening vibes", "Cooking playlist"],
          late: ["Late-night R&B", "Something to fall asleep to"],
        }[e],
    a = djTopArtists(3),
    i = [
      t ? "Sorpréndeme" : "Surprise me",
      t ? "Más como esta" : "More like this",
      t ? "Algo nuevo" : "New music for me",
      t ? "Mis clásicos" : "Throwbacks",
      ...s,
    ];
  return (
    a[0] && i.push((t ? "Pon " : "Play ") + a[0]),
    a[1] && i.push((t ? "Algo como " : "Something like ") + a[1]),
    i.push(
      t ? "Fiesta" : "Hype me up",
      t ? "Éxitos del momento" : "Today's hits",
      t ? "Clásicos de los 2000" : "2000s throwback hip hop",
      t ? "Reggaetón" : "80s rock",
    ),
    [...new Set(djTaste.reqs.slice(0, 3).concat(i))].slice(0, 14)
  );
}
function djAsk() {
  const e = persona(),
    t = DJ.set,
    s = DJ.on ? P.queue.slice(P.idx + 1, P.idx + 6) : [];
  (openSheet(
    `<div class="djask">\n    <div class="djhd">${djOrb("big")}<div class="meta"><div class="t">${esc(e.name)} · ${isEs() ? "¿Qué quieres escuchar?" : "What do you want to hear?"}</div><div class="s">${DJ.on && t ? (isEs() ? "Sonando: " : "Now: ") + esc(t.title) : isEs() ? "Pide un artista, una canción o un ambiente" : "Ask for an artist, a song, a mood or a decade"}</div></div><button class="ib" data-o="settings">${ICON.more}</button></div>\n    <div class="djin"><input id="djQ" placeholder="${isEs() ? "Ej: reggaetón de los 2000" : "e.g. upbeat indie for a run"}" enterkeyhint="send" autocomplete="off"><button class="mic" data-o="mic" aria-label="Speak"><svg viewBox="0 0 24 24"><path d="M12 14a3 3 0 003-3V5a3 3 0 00-6 0v6a3 3 0 003 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/></svg></button><button class="send" data-o="send" aria-label="Send"><svg viewBox="0 0 24 24"><path d="M2 21l21-9L2 3v7l15 2-15 2z"/></svg></button></div>\n    <div class="djchips">${promptChips()
      .map((e) => `<button class="chip" data-o="q:${esc(e)}">${esc(e)}</button>`)
      .join(
        "",
      )}</div>\n    <div class="row2" style="margin:12px 0 4px">${DJ.on ? `<button class="btn small" data-o="switch">⟲ ${isEs() ? "Cambiar la onda" : "Switch it up"}</button><button class="btn ghost small" data-o="stop">${isEs() ? "Apagar DJ" : "Stop DJ"}</button>` : `<button class="btn small" data-o="start">${ICON.play}${isEs() ? "Iniciar DJ" : "Start DJ"}</button>`}</div>\n    ${s.length ? `<div class="label" style="margin:14px 2px 6px">${isEs() ? "A continuación" : "Up next"}</div>${s.map((e) => `<div class="row" style="padding:5px 4px">${artHTML(e)}<div class="meta"><div class="t">${esc(e.title)}</div><div class="s">${esc(e.artist || "")}${DJ.meta.get(e) && DJ.meta.get(e).first ? " · " + esc(DJ.meta.get(e).set.title) : ""}</div></div></div>`).join("")}` : ""}\n    ${DJ.on && P.cur ? `<button class="btn ghost small" style="margin-top:10px" data-o="block">🚫 ${isEs() ? "No me pongas a " : "Not feeling "}${esc(mArtist5(P.cur.artist) || "this artist")}</button>` : ""}\n    <p class="stat" style="margin:12px 2px 0;font-size:12px">${isEs() ? "Mantén pulsado el botón DJ para hablar." : "Tip: press and hold the DJ button to speak your request."}</p></div>`,
    (e) => {
      if ("send" === e) {
        const e = $("#djQ").value;
        return !e.trim() || (djRequest(e), !1);
      }
      return e.startsWith("q:")
        ? (djRequest(e.slice(2)), !1)
        : "mic" === e
          ? (setTimeout(djListen, 250), !1)
          : "switch" === e
            ? (djSwitch(), !1)
            : "stop" === e
              ? (djStop(), !1)
              : "start" === e
                ? (djStart(), !1)
                : "settings" === e
                  ? (setTimeout(djSettings, 280), !1)
                  : "block" !== e || (djRequest("not feeling this artist"), !1);
    },
  ),
    ($("#djQ").onkeydown = (e) => {
      "Enter" === e.key && e.target.value.trim() && (closeSheet(), djRequest(e.target.value));
    }));
}
async function djSettings() {
  await voiceInit();
  const e = persona(),
    t = voicesFor(e.lang);
  openSheet(
    `<div class="djset">\n    <div class="h"><div class="meta"><div class="t">DJ settings</div><div class="s">Voice, commentary and how adventurous the picks are</div></div></div>\n    <div class="sec51" style="margin-top:4px">Voice</div>\n    <div class="persgrid">${Object.entries(
      PERSONAS,
    )
      .map(
        ([e, t]) =>
          `<button class="pers ${prefs.djPersona === e ? "on" : ""}" data-o="p:${e}"><span class="djorb sm"><i></i><i></i><i></i><b>${esc(t.name[0])}</b></span><b>${esc(t.name)}</b><small>${esc(t.accent)} · ${esc(t.vibe)}</small></button>`,
      )
      .join(
        "",
      )}</div>\n    <div class="row2" style="margin:10px 0"><button class="btn small" data-o="preview">▶ ${isEs() ? "Escuchar voz" : "Hear voice"}</button>${hasNative ? '<button class="btn ghost small" data-o="ttsset">Get more voices</button>' : ""}</div>\n    ${t.length > 1 ? `<div class="set51"><div class="meta"><div class="t">Voice for ${esc(e.name)}</div><div class="s">Voices installed on your phone for ${esc(e.lang)}</div></div><select id="djVoiceSel"><option value="">Automatic</option>${t.map((e) => `<option value="${esc(e.name)}" ${prefs.djVoices[prefs.djPersona] === e.name ? "selected" : ""}>${esc(e.name.replace(/^[a-z]{2}-[a-z]{2}-x-/i, "").replace(/-(local|network)$/, (e) => ("-network" === e ? " (online)" : "")))}${e.missing ? " ⤓" : ""}</option>`).join("")}</select></div>` : t.length ? "" : `<p class="stat" style="margin:4px 2px 10px">No ${esc(e.lang)} voice is installed on this phone — tap “Get more voices”. Captions still show what the DJ says.</p>`}\n    <div class="sec51">Commentary</div>\n    <div class="segmini">${[
      ["on", "On"],
      ["short", "Brief only"],
      ["chatty", "Chatty"],
    ]
      .map(([e, t]) => `<button class="${prefs.djTalk === e ? "on" : ""}" data-o="t:${e}">${t}</button>`)
      .join(
        "",
      )}</div>\n    <p class="stat" style="margin:6px 2px 0">${"short" === prefs.djTalk ? "Talks only briefly when you start the DJ or ask for something — the music keeps going." : "chatty" === prefs.djTalk ? "Introduces most songs and shares facts about them." : "Introduces each set and chats now and then."}</p>\n    <div class="set51"><div class="meta"><div class="t">Captions</div><div class="s">Show what the DJ says on screen</div></div><button class="tog ${prefs.djCaptions ? "on" : ""}" data-o="cap"></button></div>\n    <div class="set51 block"><div class="meta"><div class="t">Speaking speed</div></div><div class="sl51"><input type="range" min="0.8" max="1.3" step="0.05" value="${prefs.djRate}" id="djRate"><output id="djRateO">${(+prefs.djRate).toFixed(2)}×</output></div></div>\n    <div class="sec51">Music</div>\n    <div class="set51 block"><div class="meta"><div class="t">Familiar ↔ New</div><div class="s">How often the DJ mixes in songs you haven't heard</div></div><div class="sl51"><input type="range" min="0" max="100" step="10" value="${prefs.djDiscover}" id="djDisc"><output id="djDiscO">${prefs.djDiscover}%</output></div></div>\n    <div class="set51"><div class="meta"><div class="t">What should the DJ call you?</div></div><div class="field" style="max-width:48%;height:40px"><input id="djName" value="${esc(prefs.djName)}" placeholder="Your name"></div></div>\n    <div class="set51"><div class="meta"><div class="t">Reset what the DJ learned</div><div class="s">${Object.keys(djTaste.skipA).length} artists skipped · ${Object.keys(djTaste.loveA).length} loved · ${Object.keys(djTaste.block).length} blocked</div></div><button class="btn ghost small" data-o="reset">Reset</button></div></div>`,
    (e) =>
      e.startsWith("p:")
        ? ((prefs.djPersona = e.slice(2)),
          savePrefs(),
          djUI(),
          setTimeout(djSettings, 30),
          djSay(fill(pick(W().greet[dayPart()]), { name: nameBit(), dj: persona().name }), { duck: !0 }),
          !0)
        : "preview" === e
          ? (djSay(fill(pick(W().greet[dayPart()]), { name: nameBit(), dj: persona().name }), { duck: !0 }),
            !0)
          : "ttsset" === e
            ? (Native.openIntent("com.android.settings.TTS_SETTINGS", ""), !0)
            : e.startsWith("t:")
              ? ((prefs.djTalk = e.slice(2)), savePrefs(), setTimeout(djSettings, 30), !0)
              : "cap" === e
                ? ((prefs.djCaptions = !prefs.djCaptions),
                  savePrefs(),
                  $('[data-o="cap"]').classList.toggle("on", prefs.djCaptions),
                  djUI(),
                  !0)
                : "reset" !== e ||
                  ((djTaste = {
                    skipA: {},
                    loveA: {},
                    skipIds: {},
                    block: {},
                    reqs: [],
                    sessions: djTaste.sessions,
                  }),
                  saveTaste(),
                  toast("The DJ's memory was reset"),
                  setTimeout(djSettings, 30),
                  !0),
  );
  const s = $("#sheet");
  ((s.oninput = (e) => {
    ("djRate" === e.target.id &&
      ((prefs.djRate = +e.target.value),
      ($("#djRateO").textContent = prefs.djRate.toFixed(2) + "×"),
      savePrefs()),
      "djDisc" === e.target.id &&
        ((prefs.djDiscover = +e.target.value),
        ($("#djDiscO").textContent = prefs.djDiscover + "%"),
        savePrefs()));
  }),
    (s.onchange = (e) => {
      ("djVoiceSel" === e.target.id &&
        ((prefs.djVoices[prefs.djPersona] = e.target.value),
        savePrefs(),
        djSay(isEs() ? "Así sueno ahora." : "This is how I sound now.", { duck: !0 })),
        "djName" === e.target.id && ((prefs.djName = e.target.value.trim().slice(0, 24)), savePrefs()));
    }));
}
((loadCur = async function () {
  const e = P.queue[P.idx],
    t = e && DJ.meta.get(e);
  DJ.on && t && ((DJ.set = t.set), (P.ctx = "DJ · " + t.set.title.toUpperCase()), djUI());
  const s = await _loadCur52.apply(this, arguments);
  return (DJ.on && P.cur && (DJ.meta.has(P.cur) ? onDjTrack(P.cur) : P.cur.loop || djStop(!0)), s);
}),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-dj]");
    if (!t) return;
    const s = t.dataset.dj;
    "start" === s
      ? (e.stopPropagation(), djStart())
      : "ask" === s
        ? (e.stopPropagation(), djAsk())
        : "settings" === s
          ? (e.stopPropagation(), djSettings())
          : "card" === s && (DJ.on ? openFull() : djStart());
  }),
  (window.djStart = djStart));
const BROWSE = () =>
  isEs()
    ? [
        "Para relajarse",
        "Fiesta",
        "Para entrenar",
        "Concentración",
        "Romántica",
        "Clásicos de los 90",
        "Para dormir",
        "Algo nuevo",
      ]
    : [
        "Chill vibes",
        "Party",
        "Workout",
        "Focus",
        "Feel-good",
        "Late-night R&B",
        "90s throwbacks",
        "Rainy day",
        "Road trip",
        "Something new",
      ];
($("#homeOut").addEventListener("click", (e) => {
  const t = e.target.closest("[data-djq]");
  t && (DJ.on ? djRequest(t.dataset.djq) : djStart({ request: t.dataset.djq }));
}),
  new MutationObserver(() =>
    document.body.classList.toggle("fullopen", $("#full").classList.contains("open")),
  ).observe($("#full"), { attributes: !0, attributeFilter: ["class"] }));
const _ringAlarm52 = ringAlarm;
((ringAlarm = function (e) {
  if ("dj" !== alarm.src) return _ringAlarm52(e);
  (ENG.setVol(1),
    djStart({ wake: !0 }),
    showAlarmScreen(),
    !e && alarm.repeat ? scheduleAlarm() : e || ((alarm.on = !1), saveAlarm()));
}),
  (ICO.dj = "M12 3a9 9 0 00-9 9v7a2 2 0 002 2h3v-8H5v-1a7 7 0 0114 0v1h-3v8h3a2 2 0 002-2v-7a9 9 0 00-9-9z"));
const _CATS52 = CATS,
  _ITEMS52 = ITEMS;
((CATS = function () {
  const e = _CATS52();
  return (
    e.splice(1, 0, {
      id: "dj",
      name: "AI DJ",
      sum: () =>
        persona().name +
        " · " +
        { on: "Commentary on", short: "Brief only", chatty: "Chatty" }[prefs.djTalk] +
        " · " +
        prefs.djDiscover +
        "% new",
    }),
    e
  );
}),
  (ITEMS = function () {
    const e = _ITEMS52();
    return (
      [
        { sec: "Your DJ" },
        {
          id: "djStartBtn",
          type: "button",
          get title() {
            return DJ.on ? "DJ is live" : "Start the DJ";
          },
          desc: () => (DJ.on && DJ.set ? "Now: " + DJ.set.title : "A personal mix with commentary"),
          btn: DJ.on ? "Ask" : "Start",
          run: () => (DJ.on ? djAsk() : djStart()),
          kw: "ai dj radio host",
        },
        {
          id: "djPersona",
          type: "select",
          title: "Voice",
          desc: () => persona().accent + " · " + persona().vibe,
          options: Object.entries(PERSONAS).map(([e, t]) => [e, t.name + " (" + t.lang + ")"]),
          apply: () => {
            (djUI(),
              djSay(fill(pick(W().greet[dayPart()]), { name: nameBit(), dj: persona().name }), { duck: !0 }));
          },
          kw: "persona accent language spanish",
        },
        {
          id: "djVoiceOpen",
          type: "button",
          title: "Voices & preview",
          desc: "Pick a persona, hear it, choose the phone voice",
          btn: "Open",
          ghost: !0,
          run: djSettings,
        },
        {
          id: "djTalk",
          type: "select",
          title: "Commentary",
          desc: "Brief only = the DJ just acknowledges requests, no chat between songs",
          options: [
            ["on", "On"],
            ["short", "Brief only"],
            ["chatty", "Chatty"],
          ],
          kw: "talking quiet commentary off",
        },
        {
          id: "djCaptions",
          type: "toggle",
          title: "Captions",
          desc: "Show what the DJ says on screen",
          apply: () => djUI(),
        },
        {
          id: "djRate",
          type: "slider",
          title: "Speaking speed",
          min: 0.8,
          max: 1.3,
          step: 0.05,
          fmt: (e) => (+e).toFixed(2) + "×",
        },
        { sec: "Music" },
        {
          id: "djDiscover",
          type: "slider",
          title: "Familiar ↔ New",
          desc: "How often the DJ mixes in songs you haven't heard",
          min: 0,
          max: 100,
          step: 10,
          fmt: (e) => e + "%",
          kw: "discovery adventurous",
        },
        { id: "djName", type: "text", title: "What should the DJ call you?", ph: "Your name" },
        {
          id: "djReset",
          type: "button",
          title: "Reset what the DJ learned",
          desc: () =>
            Object.keys(djTaste.skipA).length +
            " skipped · " +
            Object.keys(djTaste.loveA).length +
            " loved · " +
            Object.keys(djTaste.block).length +
            " blocked artists",
          btn: "Reset",
          ghost: !0,
          run: () => {
            ((djTaste = {
              skipA: {},
              loveA: {},
              skipIds: {},
              block: {},
              reqs: [],
              sessions: djTaste.sessions,
            }),
              saveTaste(),
              toast("The DJ's memory was reset"));
          },
        },
      ].forEach((t) => e.push(Object.assign({ cat: "dj" }, t))),
      e
    );
  }),
  djUI());
