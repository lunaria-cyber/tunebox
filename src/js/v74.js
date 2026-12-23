const RANKS74 = [0, 10, 25, 50, 100, 200, 400, 800, 1500, 3e3],
  day74 = (e) => {
    const t = new Date(e);
    return 400 * t.getFullYear() + 32 * t.getMonth() + t.getDate();
  };
function stats74() {
  const e = {
    plays: 0,
    sec: 0,
    skips: 0,
    maxSong: 0,
    songs: [],
    artists: new Map(),
    likes: 0,
    night: 0,
    early: 0,
    weekend: 0,
    maxDay: 0,
    streak: 0,
    best: 0,
    lib: library.length,
    lists: playlists.length,
  };
  try {
    for (const [t, n] of Object.entries(H7.songs))
      ((e.plays += n.n || 0),
        (e.sec += n.sec || 0),
        (e.skips += n.s || 0),
        (e.maxSong = Math.max(e.maxSong, n.n || 0)),
        e.songs.push([t, n]));
    ((e.night = H7.hours.slice(0, 5).reduce((e, t) => e + t, 0)),
      (e.early = H7.hours.slice(5, 9).reduce((e, t) => e + t, 0)),
      (e.weekend = (H7.dow[0] || 0) + (H7.dow[6] || 0)));
    const t = new Map(),
      n = new Map();
    for (const s of H7.log) {
      const a = day74(s[1]);
      if ((t.set(a, (t.get(a) || 0) + (s[2] || 0)), s[4])) {
        const t = mArtist5(s[4]);
        t && e.artists.set(t, (e.artists.get(t) || 0) + 1);
      }
      s[5] && n.set(s[0], [s[5], s[4]]);
    }
    ((e.names = n), (e.maxDay = Math.max(0, ...t.values())));
    const s = [...t.keys()].sort((e, t) => t - e);
    let a = 0,
      r = null;
    for (const t of s) {
      const n =
        null == r
          ? 0
          : (new Date(Math.floor(r / 400), Math.floor((r % 400) / 32), r % 32) -
              new Date(Math.floor(t / 400), Math.floor((t % 400) / 32), t % 32)) /
            864e5;
      if (null != r && 1 !== Math.round(n)) break;
      (a++, (r = t), (e.best = Math.max(e.best, a)));
    }
    e.streak = a;
  } catch (e) {}
  for (const t of library)
    !e.artists.has(mArtist5(t.artist || "")) &&
      (H7.songs[t.id] || {}).n &&
      e.artists.set(mArtist5(t.artist || ""), H7.songs[t.id].n);
  e.artists.delete("");
  try {
    e.likes = liked.size;
  } catch (e) {}
  return (
    (e.hours = e.sec / 3600),
    e.songs.sort((e, t) => (t[1].n || 0) - (e[1].n || 0)),
    (e.rank = RANKS74.filter((t) => e.plays >= t).length - 1),
    (e.skipRate = e.plays ? e.skips / (e.plays + e.skips) : 0),
    e
  );
}
const titleOf74 = (e, t) => {
    const n = library.find((t) => t.id === e);
    return n
      ? [n.title || "Untitled", n.artist || ""]
      : (t && t.names && t.names.get(e)) || ["Unknown track", ""];
  },
  ACH74 = [
    ["p10", (e) => e.plays, 10],
    ["p100", (e) => e.plays, 100],
    ["p500", (e) => e.plays, 500],
    ["p2000", (e) => e.plays, 2e3],
    ["h1", (e) => e.hours, 1],
    ["h10", (e) => e.hours, 10],
    ["h50", (e) => e.hours, 50],
    ["h200", (e) => e.hours, 200],
    ["l5", (e) => e.likes, 5],
    ["l25", (e) => e.likes, 25],
    ["l100", (e) => e.likes, 100],
    ["a10", (e) => e.artists.size, 10],
    ["a50", (e) => e.artists.size, 50],
    ["a150", (e) => e.artists.size, 150],
    ["n10", (e) => e.night, 10],
    ["e10", (e) => e.early, 10],
    ["w50", (e) => e.weekend, 50],
    ["s3", (e) => e.best, 3],
    ["s7", (e) => e.best, 7],
    ["s30", (e) => e.best, 30],
    ["one20", (e) => e.maxSong, 20],
    ["one75", (e) => e.maxSong, 75],
    ["d2", (e) => e.maxDay / 3600, 2],
    ["d6", (e) => e.maxDay / 3600, 6],
    ["lib50", (e) => e.lib, 50],
    ["lib500", (e) => e.lib, 500],
    ["pl3", (e) => e.lists, 3],
    ["focus", (e) => (e.plays >= 50 ? Math.max(0, Math.round(1e3 * (0.1 - e.skipRate))) : 0), 1],
  ],
  ACHDESC74 = {
    p10: "Play 10 songs",
    p100: "Play 100 songs",
    p500: "Play 500 songs",
    p2000: "Play 2,000 songs",
    h1: "Listen for 1 hour",
    h10: "Listen for 10 hours",
    h50: "Listen for 50 hours",
    h200: "Listen for 200 hours",
    l5: "Like 5 songs",
    l25: "Like 25 songs",
    l100: "Like 100 songs",
    a10: "Hear 10 different artists",
    a50: "Hear 50 different artists",
    a150: "Hear 150 different artists",
    n10: "Play 10 songs between midnight and 5 AM",
    e10: "Play 10 songs between 5 and 9 AM",
    w50: "Play 50 songs on weekends",
    s3: "Listen 3 days in a row",
    s7: "Listen 7 days in a row",
    s30: "Listen 30 days in a row",
    one20: "Play one song 20 times",
    one75: "Play one song 75 times",
    d2: "Listen 2 hours in one day",
    d6: "Listen 6 hours in one day",
    lib50: "Have 50 songs in your library",
    lib500: "Have 500 songs in your library",
    pl3: "Make 3 playlists",
    focus: "Skip fewer than 1 in 10 songs (after 50 plays)",
  };
function achList74(e) {
  return ACH74.map(([t, n, s]) => {
    const a = Math.max(0, +n(e) || 0);
    return { id: t, v: a, g: s, done: a >= s, pct: Math.min(1, a / s) };
  });
}
const fmtN74 = (e) => (e >= 10 ? Math.floor(e).toLocaleString() : (Math.round(10 * e) / 10).toString()),
  h74 = (e, t) => hash61(String(e) + (t || "")),
  u74 = (e) => `<span class="nt69">${esc(e)}</span>`,
  pk74 = (e, t, n) => e[h74(t, n) % e.length],
  CX74 = {
    orbital: {
      btn: "Log",
      title: "FLEET SERVICE TERMINAL",
      sub: "PERSONNEL FILE · AUTHORISED ACCESS",
      cls: "o",
      ranks: [
        "Recruit",
        "Private",
        "Corporal",
        "Sergeant",
        "Staff Sergeant",
        "Lieutenant",
        "Captain",
        "Major",
        "Commander",
        "Fleet Admiral",
      ],
      ach: [
        "First Drop",
        "Veteran Trooper",
        "Long Haul",
        "Living Legend",
        "Hour on Station",
        "Ten-Hour Watch",
        "Deep Patrol",
        "Endless Vigil",
        "Wingmate",
        "Squad Loyalty",
        "Fleet Favourite",
        "Navigator",
        "Pathfinder",
        "Galaxy Mapper",
        "Night Shift",
        "Dawn Patrol",
        "Weekend Deployment",
        "Three-Day Op",
        "Week in Orbit",
        "Month in the Void",
        "Signature Weapon",
        "Bonded Gear",
        "Double Shift",
        "Siege Endurance",
        "Armory Stocked",
        "Fleet Armory",
        "Strike Groups",
        "Steady Aim",
      ],
      tabs: [
        ["brief", "Briefing"],
        ["rec", "Service record"],
        ["ach", "Medals"],
        ["map", "Star chart"],
        ["comms", "Comms"],
      ],
      unit: "Medal",
      noun: "sorties",
    },
    grim: {
      btn: "Codex",
      title: "LIBER CANTORUM",
      sub: "THE ILLUMINATED RECORD OF THE LISTENER",
      cls: "g",
      ranks: [
        "Initiate",
        "Acolyte",
        "Novice",
        "Adept",
        "Deacon",
        "Confessor",
        "Canon",
        "Abbot",
        "Cardinal",
        "High Lord",
      ],
      ach: [
        "Seal of First Hymns",
        "Seal of the Hundred",
        "Seal of Devotion",
        "Seal Eternal",
        "Hour of Vigil",
        "Ten Bells",
        "Fifty Vespers",
        "The Long Mass",
        "Five Blessings",
        "Choir of Favour",
        "Hundredfold Grace",
        "Ten Saints Known",
        "Pilgrim of Fifty",
        "Hagiographer",
        "Night Office",
        "Matins",
        "Sabbath Keeper",
        "Triduum",
        "Octave",
        "Lent Unbroken",
        "The Chosen Hymn",
        "The Eternal Psalm",
        "Two-Hour Rite",
        "Six-Hour Rite",
        "Scriptorium",
        "Great Library",
        "Three Chapels",
        "Unwavering Faith",
      ],
      tabs: [
        ["lit", "Litany"],
        ["saints", "Saints"],
        ["relics", "Relics"],
        ["ach", "Seals"],
        ["her", "Heresies"],
        ["chron", "Chronicle"],
      ],
      unit: "Seal",
      noun: "miracles",
    },
    hell: {
      btn: "Codex",
      title: "DEMONIC CODEX",
      sub: "FIELD NOTES OF A SURVIVOR IN THE PIT",
      cls: "h",
      ranks: [
        "Fodder",
        "Grunt",
        "Brawler",
        "Bruiser",
        "Berserker",
        "Reaper",
        "Warlord",
        "Pitwalker",
        "Demonbane",
        "Unkillable",
      ],
      ach: [
        "First Blood",
        "Hundred Kills",
        "Massacre",
        "Extinction Event",
        "Hour in the Pit",
        "Ten Hours of Fire",
        "Fifty Hours Burning",
        "Eternal Damnation",
        "Five Trophies",
        "Trophy Wall",
        "Hall of Skulls",
        "Ten Breeds Slain",
        "Fifty Breeds Slain",
        "Hunter of All",
        "Midnight Purge",
        "Dawn Raid",
        "Weekend Rampage",
        "Three-Day Siege",
        "Week of Wrath",
        "Month of Fury",
        "Favourite Gun",
        "Worn-Out Trigger",
        "Two-Hour Frenzy",
        "Six-Hour Frenzy",
        "Stocked Armory",
        "Arsenal of Hell",
        "Three Levels Built",
        "Never Retreat",
      ],
      tabs: [
        ["beast", "Bestiary"],
        ["kills", "Kills"],
        ["arms", "Arsenal"],
        ["ach", "Secrets"],
        ["lvl", "Levels"],
      ],
      unit: "Secret",
      noun: "kills",
    },
    undead: {
      btn: "Intel",
      title: "SURVIVOR INTEL",
      sub: "RECOVERED FIELD JOURNAL · DO NOT LOSE",
      cls: "u",
      ranks: [
        "Fresh Meat",
        "Scavenger",
        "Survivor",
        "Barricader",
        "Trainer",
        "Sharpshooter",
        "Hold-Out",
        "Round Runner",
        "Horde Breaker",
        "Last One Standing",
      ],
      ach: [
        "Round One",
        "Round Ten Thousand",
        "Iron Lung",
        "Unbreakable",
        "Hour Survived",
        "Ten-Hour Night",
        "Fifty-Hour Siege",
        "Endless Rounds",
        "Lucky Charm",
        "Field Medic",
        "Hoarder",
        "Ten Hordes",
        "Fifty Hordes",
        "Every Horde",
        "Lights Out",
        "First Light",
        "Weekend Barricade",
        "Three Nights",
        "One Week Alive",
        "Thirty Days Later",
        "Upgraded Favourite",
        "Cursed Favourite",
        "Two-Hour Hold",
        "Six-Hour Hold",
        "Supply Drop",
        "Bunker Stock",
        "Three Safehouses",
        "Clean Shot",
      ],
      tabs: [
        ["surv", "Survivor"],
        ["ach", "Perks"],
        ["horde", "Horde"],
        ["quest", "Quest"],
        ["jour", "Journal"],
      ],
      unit: "Perk",
      noun: "rounds",
    },
    edge: {
      btn: "Profile",
      title: "NETRUNNER PROFILE",
      sub: "STREET FILE · LEAKED FROM A FIXER'S DECK",
      cls: "e",
      ranks: [
        "Nobody",
        "Street Kid",
        "Punk",
        "Runner",
        "Merc",
        "Solo",
        "Fixer's Pick",
        "Edgelord",
        "Big Name",
        "Legend",
      ],
      ach: [
        "First Gig",
        "Hundred Jobs",
        "Street Rep",
        "Myth",
        "One Hour Jacked In",
        "Ten-Hour Run",
        "Fifty-Hour Run",
        "Burnout Proof",
        "Five Favours",
        "Inner Circle",
        "Everyone's Friend",
        "Ten Contacts",
        "Fifty Contacts",
        "The Whole City",
        "Night Owl Chrome",
        "Sunrise Run",
        "Weekend Warrior",
        "Three-Day Bender",
        "Week Jacked In",
        "Thirty-Day Grind",
        "Signature Track",
        "Burned Into Memory",
        "Two-Hour Session",
        "Six-Hour Session",
        "Data Hoard",
        "Black Market Vault",
        "Three Safehouses",
        "Ice Cold Focus",
      ],
      tabs: [
        ["cred", "Street cred"],
        ["ach", "Implants"],
        ["cont", "Contacts"],
        ["gigs", "Gigs"],
        ["net", "Net log"],
      ],
      unit: "Implant",
      noun: "jobs",
    },
    plague: {
      btn: "Lab",
      title: "PATHOGEN LABORATORY",
      sub: "CASE NOTES · BIOSAFETY LEVEL 4",
      cls: "p",
      ranks: [
        "Dormant",
        "Contained",
        "Local Cluster",
        "Outbreak",
        "Epidemic",
        "Regional Crisis",
        "Pandemic",
        "Global Emergency",
        "Extinction Risk",
        "Endgame",
      ],
      ach: [
        "First Infection",
        "Hundred Cases",
        "Mass Infection",
        "Total Saturation",
        "Incubation",
        "Ten-Hour Spread",
        "Fifty-Hour Spread",
        "Persistent Strain",
        "Five Carriers",
        "Super-spreaders",
        "Hyper-transmissible",
        "Ten Countries",
        "Fifty Countries",
        "Every Continent",
        "Night Transmission",
        "Dawn Transmission",
        "Weekend Gatherings",
        "Three-Day Fever",
        "Week-Long Fever",
        "Chronic Strain",
        "Dominant Variant",
        "Unstoppable Variant",
        "Two-Hour Exposure",
        "Six-Hour Exposure",
        "Sample Bank",
        "Global Database",
        "Three Strains",
        "Drug Resistance",
      ],
      tabs: [
        ["case", "Case file"],
        ["ach", "Mutations"],
        ["spread", "Spread"],
        ["zero", "Patient zero"],
        ["trial", "Trials"],
      ],
      unit: "Mutation",
      noun: "cases",
    },
  };
let CXS74 = { k: null, tab: null };
const pct74 = (e) => `<span class="bar74"><i style="width:${Math.round(100 * e)}%"></i></span>`;
function rankBlock74(e, t) {
  const n = t.rank,
    s = RANKS74[n + 1];
  return `<div class="rk74"><small>RANK ${n + 1} / 10</small><b>${e.ranks[n]}</b>${s ? `${pct74((t.plays - RANKS74[n]) / (s - RANKS74[n]))}<small>${(s - t.plays).toLocaleString()} more ${e.noun} to ${e.ranks[n + 1]}</small>` : "<small>Highest rank reached</small>"}</div>`;
}
function achTab74(e, t) {
  const n = achList74(t),
    s = n.filter((e) => e.done).length,
    a = n
      .filter((e) => !e.done)
      .sort((e, t) => t.pct - e.pct)
      .slice(0, 3),
    row = (t) => {
      const n = ACH74.findIndex((e) => e[0] === t.id);
      return `<div class="ac74${t.done ? " ok" : ""}"><i>${t.done ? "★" : "☆"}</i><div><b>${e.ach[n]}</b><small>${ACHDESC74[t.id]}${t.done ? "" : " · " + fmtN74(t.v) + " / " + fmtN74(t.g)}</small>${t.done ? "" : pct74(t.pct)}</div></div>`;
    };
  return `<p class="hd74">${s} of ${n.length} ${e.unit.toLowerCase()}s earned</p>${a.length ? `<p class="sh74">NEXT UP</p>${a.map(row).join("")}<p class="sh74">ALL</p>` : ""}${n.map(row).join("")}`;
}
const topArt74 = (e, t) => [...e.artists.entries()].sort((e, t) => t[1] - e[1]).slice(0, t),
  recent74 = (e) => ("undefined" != typeof H7 ? H7.log.slice(-e).reverse() : []),
  when74 = (e) =>
    new Date(e).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }),
  en74 = (e) => ("function" == typeof energyOf59 ? energyOf59(e) : null) ?? (h74(e.id) % 100) / 100,
  BODY74 = {
    "orbital.brief": (e, t) => {
      const n = P.cur;
      if (!n) return "<p>No active mission. Start a song to receive a briefing.</p>";
      const s = en74(n);
      return `<div class="kv74"><span>OPERATION</span><b>${u74((n.title || "").toUpperCase())}</b><span>CALLSIGN</span><b>${u74(mArtist5(n.artist || "") || "UNKNOWN")}</b><span>DURATION</span><b>${n.durSec ? fmt(n.durSec) : "—"}</b><span>THREAT</span><b>${["LOW", "GUARDED", "ELEVATED", "HIGH", "SEVERE"][Math.min(4, Math.floor(5 * s))]}</b></div>\n    <p><b>Objective:</b> ${pk74(["Hold the line until the final chorus.", "Secure the bridge section and extract.", "Escort the melody to the outro without losses.", "Locate the drop and neutralise all silence.", "Maintain tempo across hostile territory."], n.id, "o")}</p>\n    <p><b>Intel:</b> ${(H7.songs[n.id] || {}).n ? `This operation has been run ${H7.songs[n.id].n} times before. Command expects a clean result.` : "First deployment. No prior intel on file."}</p>`;
    },
    "orbital.rec": (e, t) =>
      `${rankBlock74(e, t)}<div class="kv74"><span>SORTIES</span><b>${t.plays.toLocaleString()}</b><span>TIME IN FIELD</span><b>${fmtN74(t.hours)} h</b><span>LONGEST DAY</span><b>${fmtN74(t.maxDay / 3600)} h</b><span>CURRENT STREAK</span><b>${t.streak} days</b><span>ABORTED</span><b>${t.skips.toLocaleString()}</b></div>`,
    "orbital.map": (e, t) => {
      const n = topArt74(t, 14);
      return n.length
        ? `<p class="hd74">Systems visited, by sorties flown</p>${n.map(([e, t], s) => `<div class="ls74"><b>${u74(e)}</b><small>SYS ${String(100 + (h74(e) % 900))}-${String.fromCharCode(65 + (h74(e, "s") % 26))} · ${t} sorties</small>${pct74(t / n[0][1])}</div>`).join("")}`
        : "<p>No systems charted yet.</p>";
    },
    "orbital.comms": (e, t) => {
      const n = recent74(10);
      return n.length
        ? n
            .map(
              (e) =>
                `<div class="cm74"><small>${when74(e[1])}</small><b>${pk74(["CONTROL", "OVERWATCH", "ECHO-2", "BRAVO LEAD", "DROPSHIP"], e[1], "c")}:</b> ${e[3] ? `Abort on "${u74(e[5] || "track")}". Fall back.` : `"${u74(e[5] || "track")}" complete. ${pk74(["Good work.", "Clean run.", "Moving to next target.", "Confirmed.", "Nice shooting."], e[1], "w")}`}</div>`,
            )
            .join("")
        : "<p>Channel quiet.</p>";
    },
    "grim.lit": (e, t) => {
      const n = P.cur;
      if (!n) return "<p>The choir is silent. Begin a hymn.</p>";
      const s = n.title || "the hymn",
        a = mArtist5(n.artist || "") || "the nameless one";
      return `<div class="ps74"><p>From the noise of the void, deliver us.</p><p>Through <b>${u74(s)}</b>, steady our hands.</p><p>By the voice of <b>${u74(a)}</b>, keep the silence at bay.</p><p>Let the chorus return, and return again.</p><p><i>So it is sung. So it shall be played.</i></p></div>`;
    },
    "grim.saints": (e, t) => {
      const n = topArt74(t, 12);
      return n.length
        ? n
            .map(
              ([e, t], n) =>
                `<div class="ls74"><b>${0 === n ? "✠ " : ""}Saint ${u74(e)}</b><small>${pk74(["Patron of the long night", "Keeper of the chorus", "Protector of the weary", "Voice of the faithful", "Guardian of the drop", "Saint of the open road"], e, "p")} · ${t} miracles</small></div>`,
            )
            .join("")
        : "<p>No saints are yet recognised.</p>";
    },
    "grim.relics": (e, t) => {
      const n = t.songs.slice(0, 10);
      return n.length
        ? n
            .map(([e, n], s) => {
              const [a, r] = titleOf74(e, t);
              return `<div class="ls74"><b>Relic ${["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][s]}: ${u74(a)}</b><small>${u74(r)} · venerated ${n.n} times</small></div>`;
            })
            .join("")
        : "<p>The reliquary is empty.</p>";
    },
    "grim.her": (e, t) => {
      const n = t.songs.filter(([, e]) => (e.s || 0) >= 2 && e.s > 0.5 * (e.n || 0)).slice(0, 8);
      return n.length
        ? '<p class="hd74">Hymns under investigation for being abandoned before their end:</p>' +
            n
              .map(([e, n]) => {
                const [s, a] = titleOf74(e, t);
                return `<div class="ls74 bad74"><b>${u74(s)}</b><small>${u74(a)} · abandoned ${n.s} times · verdict: ${pk74(["pending", "penance", "exile to the archive", "mercy"], e, "v")}</small></div>`;
              })
              .join("")
        : "<p>No heresy has been found. The faithful listen to the end.</p>";
    },
    "grim.chron": (e, t) => {
      const n = recent74(10);
      return n.length
        ? n
            .map((e) => {
              const t = new Date(e[1]);
              return `<p class="cr74">In the ${t.getHours() + 1}${["th", "st", "nd", "rd"][(((t.getHours() + 1) % 100) - 20) % 10] || "th"} hour of the ${t.toLocaleDateString([], { weekday: "long" })}, the hymn “${u74(e[5] || "untitled")}” was ${e[3] ? "begun, and left unfinished" : "sung to its end"}.</p>`;
            })
            .join("")
        : "<p>The chronicle has no entries yet.</p>";
    },
    "hell.beast": (e, t) => {
      const n = library
        .slice(0, 400)
        .filter((e) => (H7.songs[e.id] || {}).n)
        .sort((e, t) => en74(t) - en74(e))
        .slice(0, 12);
      if (!n.length) return "<p>No demons catalogued. Go play something.</p>";
      const s = ["Imp", "Hellhound", "Soldier", "Knight", "Baron", "Overlord"];
      return n
        .map((e) => {
          const t = en74(e),
            n = s[Math.min(5, Math.floor(6 * t))];
          return `<div class="ls74"><b>${u74(e.title || "")}</b><small>${n} · HP ${e.durSec ? fmt(e.durSec) : "?"} · weakness: ${pk74(["volume", "repeat", "headphones", "the drop", "bass"], e.id, "w")} · slain ${(H7.songs[e.id] || {}).n || 0}×</small>${pct74(t)}</div>`;
        })
        .join("");
    },
    "hell.kills": (e, t) => {
      const n = recent74(10);
      return (
        `<div class="kv74"><span>TOTAL KILLS</span><b>${t.plays.toLocaleString()}</b><span>ESCAPED</span><b>${t.skips.toLocaleString()}</b><span>KILL RATE</span><b>${Math.round(100 * (1 - t.skipRate))}%</b></div>${rankBlock74(e, t)}<p class="sh74">RECENT</p>` +
        n
          .map(
            (e) =>
              `<div class="cm74"><small>${when74(e[1])}</small>${e[3] ? `“${u74(e[5] || "?")}” escaped.` : `“${u74(e[5] || "?")}” <b>slain</b> in ${Math.max(1, Math.round(e[2] / 60))} min.`}</div>`,
          )
          .join("")
      );
    },
    "hell.arms": (e, t) => {
      const n = topArt74(t, 8),
        s = [
          "Shotgun",
          "Super Shotgun",
          "Chaingun",
          "Plasma Rifle",
          "Rocket Launcher",
          "Railgun",
          "Chainsaw",
          "Gauss Cannon",
        ];
      return n.length
        ? n
            .map(
              ([e, t], a) =>
                `<div class="ls74"><b>${s[a]}</b><small>forged from ${u74(e)} · ${t} rounds fired</small>${pct74(t / n[0][1])}</div>`,
            )
            .join("")
        : "<p>Armory empty.</p>";
    },
    "hell.lvl": (e, t) =>
      playlists.length
        ? playlists
            .slice(0, 12)
            .map((e, t) => {
              const n = (e.ids || e.tracks || []).map((e) => e.id || e),
                s = n.filter((e) => (H7.songs[e] || {}).n).length,
                a = n.length ? s / n.length : 0;
              return `<div class="ls74"><b>Level ${1 + Math.floor(t / 9)}-${1 + (t % 9)}: ${u74(e.name || "Untitled")}</b><small>${s} / ${n.length} demons cleared${a >= 1 ? " · 100% · SECRET FOUND" : ""}</small>${pct74(a)}</div>`;
            })
            .join("")
        : "<p>No levels yet. Each playlist you make becomes a level.</p>",
    "undead.surv": (e, t) =>
      `${rankBlock74(e, t)}<div class="kv74"><span>BEST ROUND</span><b>${("undefined" != typeof ZB59 && ZB59.r) || 0}</b><span>BEST POINTS</span><b>${(("undefined" != typeof ZB59 && ZB59.p) || 0).toLocaleString()}</b><span>ROUNDS SURVIVED</span><b>${t.plays.toLocaleString()}</b><span>HOURS ALIVE</span><b>${fmtN74(t.hours)}</b><span>DAYS IN A ROW</span><b>${t.streak}</b></div>`,
    "undead.horde": (e, t) => {
      const n = topArt74(t, 12),
        s = ["Walkers", "Crawlers", "Screamers", "Brutes", "Runners", "Spitters", "Hellhounds", "Bloaters"];
      return n.length
        ? n
            .map(
              ([e, t]) =>
                `<div class="ls74"><b>${u74(e)}</b><small>${pk74(s, e, "k")} · ${t} put down</small>${pct74(t / n[0][1])}</div>`,
            )
            .join("")
        : "<p>No horde spotted yet.</p>";
    },
    "undead.quest": (e, t) => {
      const n = [
          ["Turn on the power", t.plays >= 1],
          ["Find all three parts (3 likes)", t.likes >= 3],
          ["Survive the night (play after midnight)", t.night >= 1],
          ["Hold out for two hours in one day", t.maxDay >= 7200],
          ["Feed the beast 20 songs by one artist", (topArt74(t, 1)[0] || [0, 0])[1] >= 20],
          ["Survive 7 days in a row", t.best >= 7],
        ],
        s = n.filter((e) => e[1]).length;
      return `<p class="hd74">MAIN QUEST · ${s} / ${n.length}${s === n.length ? " · COMPLETE — you hear a song only you know" : ""}</p>${n.map(([e, t]) => `<div class="ac74${t ? " ok" : ""}"><i>${t ? "✔" : "·"}</i><div><b>${e}</b></div></div>`).join("")}`;
    },
    "undead.jour": (e, t) => {
      const n = recent74(10);
      return n.length
        ? n
            .map(
              (e) =>
                `<p class="cr74"><small>${when74(e[1])}</small> ${e[3] ? `Had to cut “${u74(e[5] || "?")}” short. Too many of them.` : pk74([`Got through “${u74(e[5] || "?")}”. Still here.`, `“${u74(e[5] || "?")}” kept them back for ${Math.max(1, Math.round(e[2] / 60))} minutes.`, `Played “${u74(e[5] || "?")}” to drown out the scratching.`], e[1], "j")}</p>`,
            )
            .join("")
        : "<p>Pages blank.</p>";
    },
    "edge.cred": (e, t) =>
      `${rankBlock74(e, t)}<div class="kv74"><span>JOBS DONE</span><b>${t.plays.toLocaleString()}</b><span>HOURS JACKED IN</span><b>${fmtN74(t.hours)}</b><span>BAILED</span><b>${t.skips.toLocaleString()}</b><span>STREAK</span><b>${t.streak} days</b><span>HEAT</span><b>${["COLD", "LOW", "WARM", "HOT", "WANTED"][Math.min(4, Math.floor(t.night / 10))]}</b></div>`,
    "edge.cont": (e, t) => {
      const n = topArt74(t, 10),
        s = [
          "Fixer",
          "Street doc",
          "Netrunner",
          "Nomad",
          "Corporate insider",
          "Bartender",
          "Techie",
          "Media",
        ];
      return n.length
        ? n
            .map(
              ([e, t]) =>
                `<div class="ls74"><b>${u74(e)}</b><small>${pk74(s, e, "r")} · rep ${Math.min(100, 4 * t)} · ${t} jobs</small>${pct74(Math.min(1, (4 * t) / 100))}</div>`,
            )
            .join("")
        : "<p>No contacts. You're nobody yet.</p>";
    },
    "edge.gigs": (e, t) =>
      [
        [
          "Run 5 jobs tonight",
          (() => {
            const e = new Date();
            return (e.setHours(0, 0, 0, 0), H7.log.filter((t) => t[1] >= +e && !t[3]).length);
          })(),
          5,
        ],
        [
          "Jack in for an hour today",
          (() => {
            const e = new Date();
            return (
              e.setHours(0, 0, 0, 0),
              H7.log.filter((t) => t[1] >= +e).reduce((e, t) => e + t[2], 0) / 3600
            );
          })(),
          1,
        ],
        ["Work a contact 10 times", (topArt74(t, 1)[0] || [0, 0])[1], 10],
        ["Pull 3 night runs", t.night, 3],
        ["Collect 10 favours (likes)", t.likes, 10],
      ]
        .map(
          ([e, t, n]) =>
            `<div class="ac74${t >= n ? " ok" : ""}"><i>${t >= n ? "$$" : "··"}</i><div><b>${e}</b><small>${fmtN74(Math.min(t, n))} / ${n}${t >= n ? " · paid" : ""}</small>${pct74(Math.min(1, t / n))}</div></div>`,
        )
        .join(""),
    "edge.net": (e, t) => {
      const n = recent74(12);
      return n.length
        ? n
            .map(
              (e) =>
                `<div class="cm74 mono74"><small>${new Date(e[1]).toISOString().slice(11, 19)}</small> ${e[3] ? "DISCONNECT" : "UPLINK OK "} ${(h74(e[0]) >>> 0).toString(16).padStart(8, "0").toUpperCase()} :: ${u74((e[5] || "?").slice(0, 40))}</div>`,
            )
            .join("")
        : "<p>No traces.</p>";
    },
    "plague.case": (e, t) =>
      `${rankBlock74(e, t)}<div class="kv74"><span>CASES</span><b>${t.plays.toLocaleString()}</b><span>EXPOSURE</span><b>${fmtN74(t.hours)} h</b><span>CARRIERS (LIKES)</span><b>${t.likes}</b><span>RECOVERED (SKIPS)</span><b>${t.skips.toLocaleString()}</b><span>REGIONS</span><b>${t.artists.size}</b></div>`,
    "plague.spread": (e, t) => {
      const n = topArt74(t, 12);
      return n.length
        ? '<p class="hd74">Regions infected, by number of cases</p>' +
            n
              .map(
                ([e, t]) =>
                  `<div class="ls74"><b>${u74(e)}</b><small>${t} cases · ${pk74(["airborne", "waterborne", "via concerts", "via radio", "via playlists", "by word of mouth"], e, "v")}</small>${pct74(t / n[0][1])}</div>`,
              )
              .join("")
        : "<p>No spread recorded.</p>";
    },
    "plague.zero": (e, t) => {
      const n = "undefined" != typeof H7 ? H7.log[0] : null,
        s = t.songs.slice().sort((e, t) => (e[1].f || Infinity) - (t[1].f || Infinity))[0],
        a = n ? n[0] : s && s[0];
      if (!a) return "<p>Patient zero has not been identified.</p>";
      const [r, o] = n ? [n[5], n[4]] : titleOf74(a, t),
        i = n ? n[1] : s[1].f;
      return `<div class="kv74"><span>PATIENT ZERO</span><b>${u74(r || "Unknown")}</b><span>SOURCE</span><b>${u74(o || "Unknown")}</b><span>FIRST CASE</span><b>${i ? new Date(i).toLocaleDateString() : "—"}</b><span>TIMES SPREAD</span><b>${(H7.songs[a] || {}).n || 0}</b></div><p>Every infection on record can be traced back to this one recording.</p>`;
    },
    "plague.trial": (e, t) => {
      const n = t.songs.filter(([, e]) => (e.n || 0) >= 3).slice(0, 10);
      return n.length
        ? '<p class="hd74">Cure trials: how well each strain resists being skipped</p>' +
            n
              .map(([e, n]) => {
                const [s] = titleOf74(e, t),
                  a = (n.n || 0) / ((n.n || 0) + (n.s || 0));
                return `<div class="ls74"><b>${u74(s)}</b><small>resistance ${Math.round(100 * a)}% · ${a > 0.9 ? "cure ineffective" : a > 0.6 ? "partial response" : "cure effective"}</small>${pct74(a)}</div>`;
              })
              .join("")
        : "<p>Not enough data for clinical trials yet.</p>";
    },
  };
function render74() {
  const e = CXS74.k,
    t = CX74[e];
  if (!t) return "";
  const n = stats74(),
    s = CXS74.tab || t.tabs[0][0],
    a = "ach" === s ? achTab74(t, n) : (BODY74[e + "." + s] || (() => ""))(t, n);
  return `<div class="cx74 cx74-${t.cls}"><div class="ch74"><b>${t.title}</b><small>${t.sub}</small><span>${t.ranks[n.rank].toUpperCase()}</span></div>\n    <div class="tabs74">${t.tabs.map(([e, t]) => `<button class="tb74${s === e ? " on" : ""}" data-t74="${e}">${t}</button>`).join("")}</div>\n    <div class="bd74">${a}</div></div>`;
}
function openCodex74(e, t) {
  CX74[e] && ((CXS74 = { k: e, tab: t || null }), openSheet(render74(), () => !1));
}
((window.openCodex74 = openCodex74),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-t74]");
    if (!t) return;
    CXS74.tab = t.dataset.t74;
    const n = document.querySelector(".cx74");
    if (!n) return;
    const s = document.createElement("div");
    ((s.innerHTML = render74()), n.replaceWith(s.firstElementChild));
  }));
const ICON74 =
  '<svg viewBox="0 0 24 24"><path d="M5 3h11l3 3v15H5z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 9h8M8 13h8M8 17h5" stroke="currentColor" stroke-width="1.6"/></svg>';
for (const e of ["orbital", "grim", "hell", "undead", "edge"])
  BTN61[e] || (BTN61[e] = { label: CX74[e].btn, icon: ICON74, run: () => openCodex74(e) });
if (
  (document.addEventListener(
    "click",
    (e) => {
      e.target.closest(".lab74") && (e.stopPropagation(), openCodex74("plague"));
    },
    !0,
  ),
  "function" == typeof evolve67)
) {
  const e = evolve67;
  ((evolve67 = function () {
    const t = e.apply(this, arguments);
    return (
      setTimeout(() => {
        const e = $("#sheetBody");
        e &&
          !e.querySelector(".lab74") &&
          e.insertAdjacentHTML(
            "afterbegin",
            '<button class="lab74">Open the Lab · case notes, mutations, patient zero</button>',
          );
      }, 0),
      t
    );
  }),
    (window.evolve67 = evolve67),
    BTN61.plague && (BTN61.plague.run = () => evolve67()));
}
((window.stats74 = stats74), (window.achList74 = achList74));
