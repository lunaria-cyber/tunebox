"use strict";
(document.body.classList.add("desktop"),
  (() => {
    const t = $('#libSeg [data-l="folders"]');
    t && (t.textContent = "On this PC");
    const e = new Set(["saveTo", "wifiOnly", "move", "haptics", "shake", "shakeSens"]),
      s = ITEMS;
    if (
      ((ITEMS = function () {
        return s()
          .filter((t) => !e.has(t.id))
          .map((t) =>
            "backup" === t.id
              ? Object.assign({}, t, {
                  title: "Back up to this PC",
                  desc: "Everything → your Downloads folder",
                })
              : t,
          );
      }),
      "function" == typeof renderSettings)
    )
      try {
        renderSettings();
      } catch (t) {}
    (addEventListener(
      "keydown",
      (t) => {
        const e = document.activeElement,
          s = e && (/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) || e.isContentEditable);
        return "Escape" === t.key
          ? (t.preventDefault(), void (s ? e.blur() : handleBack()))
          : !t.ctrlKey || ("f" !== t.key && "k" !== t.key)
            ? void (
                s ||
                t.altKey ||
                ("Space" !== t.code || t.ctrlKey
                  ? t.ctrlKey && "ArrowRight" === t.key
                    ? (t.preventDefault(), next())
                    : t.ctrlKey && "ArrowLeft" === t.key
                      ? (t.preventDefault(), prev())
                      : !t.ctrlKey ||
                        ("l" !== t.key && "L" !== t.key) ||
                        !P.cur ||
                        P.cur.live ||
                        (t.preventDefault(), toggleLike(P.cur.id))
                  : (t.preventDefault(), toggle()))
              )
            : (t.preventDefault(), show("search"), void setTimeout(() => $("#q").focus(), 120));
      },
      !0,
    ),
      addEventListener("mouseup", (t) => {
        3 === t.button && (t.preventDefault(), handleBack());
      }),
      addEventListener("dragover", (t) => {
        (t.preventDefault(), document.body.classList.add("dropping"));
      }),
      addEventListener("dragleave", (t) => {
        t.relatedTarget || document.body.classList.remove("dropping");
      }),
      addEventListener("drop", async (t) => {
        (t.preventDefault(), document.body.classList.remove("dropping"));
        const e = [...((t.dataTransfer && t.dataTransfer.files) || [])].filter(
          (t) => /\.(mp3|m4a|aac|flac|ogg|opus|wav|webm)$/i.test(t.name) && t.size < 4e8,
        );
        if (!e.length) return void toast("Drop MP3, M4A, FLAC, OGG or WAV files to add them");
        toast("Adding " + e.length + " file" + (1 === e.length ? "" : "s") + "…");
        let s = 0;
        for (const [t, i] of e.entries()) {
          const e = i.name.replace(/[\\/:*?"<>|]/g, "_"),
            n = musicDir + "/" + Date.now() + "_" + e;
          let a = !0;
          for (let t = 0; t < i.size && a; t += 4 << 20) {
            const e = new Uint8Array(await i.slice(t, t + (4 << 20)).arrayBuffer());
            a = Native.writeB64(n, bytesToB64(e), t > 0);
          }
          if (!a) {
            Native.deleteFile(n);
            continue;
          }
          const l = i.name.replace(/\.[^.]+$/, "").replace(/_/g, " "),
            o = l.match(/^(.+?)\s+-\s+(.+)$/),
            r = {
              id: "local_" + uid() + t,
              title: o ? o[2] : l,
              artist: o ? o[1] : "Local file",
              file: n,
              size: i.size,
              thumb: "",
              source: "local",
              added: Date.now(),
              plays: 0,
              durSec: 0,
              duration: "",
            };
          (library.unshift(r), probeDuration(r), s++);
        }
        (saveLib(),
          renderLibrary(),
          updateStorage(),
          toast(
            s
              ? "Added " + s + " song" + (1 === s ? "" : "s") + " to your Folder"
              : "Couldn't add those files",
          ));
      }));
    const i = navigator.mediaSession;
    if (i) {
      const act = (t, e) => {
        try {
          i.setActionHandler(t, e);
        } catch (t) {}
      };
      (act("play", () => mediaCmd("play")),
        act("pause", () => mediaCmd("pause")),
        act("nexttrack", () => mediaCmd("next")),
        act("previoustrack", () => mediaCmd("prev")),
        act("seekto", (t) => mediaCmd("seek:" + Math.round(1e3 * (t.seekTime || 0)))));
    }
    const n = pushMedia;
    pushMedia = function () {
      n();
      const t = P.cur;
      if (
        ((document.title = t
          ? (t.title || "") + (t.artist ? " – " + t.artist : "") + " · Tunebox"
          : "Tunebox"),
        i && t)
      )
        try {
          const e = /^https?:/.test(t.thumb || "")
            ? t.thumb
            : /^https?:/.test(t.art || "")
              ? t.art
              : isSongId(t.id)
                ? ytThumb(t.id)
                : "";
          ((i.metadata = new MediaMetadata({
            title: t.title || "",
            artist: t.artist || "",
            album: t.album || "",
            artwork: e ? [{ src: e, sizes: "480x360", type: "image/jpeg" }] : [],
          })),
            (i.playbackState = audio.paused ? "paused" : "playing"));
        } catch (t) {}
    };
  })(),
  (() => {
    const t = $("#app"),
      L = (t, e) => {
        try {
          const s = localStorage.getItem("dl7:" + t);
          return null == s ? e : JSON.parse(s);
        } catch (t) {
          return e;
        }
      },
      Sv = (t, e) => {
        try {
          localStorage.setItem("dl7:" + t, JSON.stringify(e));
        } catch (t) {}
      },
      e = { libOpen: L("libOpen", !0), npOpen: L("npOpen", !0), vol: L("vol", 1), fwd: [] };
    (t.insertAdjacentHTML(
      "afterbegin",
      `<div id="top7">\n    <div class="tl7"><span class="logo7">TUNEBOX</span><button class="ib" id="tBack7" title="Back (Esc)">${ICON.back}</button><button class="ib fwd7" id="tFwd7" title="Forward">${ICON.back}</button></div>\n    <div class="tc7"><button class="ib round7" id="tHome7" title="Home">${icon7("home")}</button>\n      <div class="tsearch7"><svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg><input id="tq7" placeholder="What do you want to play?" autocomplete="off" spellcheck="false"><button class="ib" id="tqx7" title="Clear">${ICON.close}</button></div>\n      <button class="ib round7" id="tRadio7" title="Radio">${icon7("radio")}</button></div>\n    <div class="tr7"><button class="ib" id="tDl7" title="Downloads">${icon7("dlArrow")}<span class="badge" id="tBadge7" style="display:none"></span></button><button class="ib" id="tStats7" title="Your stats">${icon7("chart")}</button><button class="ib" id="tSet7" title="Settings"><svg viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.49.49 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 00-.59.22L2.74 8.87a.48.48 0 00.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.49.49 0 00-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1112 8.4a3.6 3.6 0 010 7.2z"/></svg></button><button class="ib" id="tNp7" title="Now Playing panel">${icon7("queue")}</button></div>\n  </div>\n  <aside id="lib7"></aside>\n  <aside id="np7"><div class="nph7"><div class="npctx7" id="npCtx7"></div><button class="ib" id="npClose7" title="Hide">${ICON.close}</button></div><div id="npBody7"></div></aside>\n  <div id="pbar7">\n    <div class="pl7l"><div id="pbArt7"></div><div class="meta"><div class="t" id="pbT7"></div><div class="s" id="pbS7"></div></div><button class="ib" id="pbLike7" title="Like (Ctrl+L)">${icon7("heartO")}</button></div>\n    <div class="pl7c"><div class="pbtn7"><button class="ib" id="pbShuf7" title="Shuffle">${icon7("shuffle")}</button><button class="ib" id="pbPrev7" title="Previous (Ctrl+←)"><svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg></button><button class="pp7" id="pbPlay7" title="Play (Space)"></button><button class="ib" id="pbNext7" title="Next (Ctrl+→)"><svg viewBox="0 0 24 24"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg></button><button class="ib" id="pbRep7" title="Repeat">${icon7("loop")}</button></div>\n      <div class="pseek7"><span id="pbCur7">0:00</span><div class="pbar7t" id="pbSeek7"><div id="pbFill7"></div><i id="pbKnob7"></i></div><span id="pbDur7">0:00</span></div></div>\n    <div class="pl7r"><button class="ib" id="pbLyr7" title="Lyrics">${icon7("lyrics")}</button><button class="ib" id="pbQ7" title="Queue">${icon7("queue")}</button><button class="ib" id="pbMute7" title="Mute"><svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0014 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/></svg></button><div class="vol7" id="pbVol7"><div id="pbVolF7"></div></div><button class="ib" id="pbFull7" title="Full screen player">${icon7("grid")}</button></div>\n  </div>`,
    ),
      $("#np7").querySelector("#npBody7").appendChild($("#below7")),
      ($("#pbPlay7").innerHTML =
        '<svg class="p" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg><svg class="z" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>'));
    const apply = () => {
      const t = innerWidth >= 960;
      (document.body.classList.toggle("dl7", t),
        document.body.classList.toggle("libmin7", t && (!e.libOpen || innerWidth < 1100)),
        document.body.classList.toggle("npoff7", t && (!e.npOpen || innerWidth < 1280 || !P.cur)),
        t && (renderLib7(), renderNp7()));
    };
    addEventListener("resize", () => {
      (clearTimeout(apply.t), (apply.t = setTimeout(apply, 80)));
    });
    const s = show;
    show = function (t) {
      (curView && curView !== t && !show.fromNav && (e.fwd = []), s(t), markTop());
    };
    const markTop = () => {
      ($("#tHome7").classList.toggle("on", "home" === curView),
        $("#tRadio7").classList.toggle("on", "discover" === curView),
        $("#tSet7").classList.toggle("on", "settings" === curView));
    };
    (($("#tBack7").onclick = () => {
      const t = curView;
      (handleBack(), curView !== t && e.fwd.push(t));
    }),
      ($("#tFwd7").onclick = () => {
        const t = e.fwd.pop();
        t && ((show.fromNav = !0), show(t), (show.fromNav = !1));
      }),
      ($("#tHome7").onclick = () => show("home")),
      ($("#tRadio7").onclick = () => show("discover")),
      ($("#tSet7").onclick = () => show("settings")),
      ($("#tStats7").onclick = () => {
        (show("library"), $('#libSeg [data-l="stats"]').click());
      }),
      ($("#tDl7").onclick = () => $("#hdrTransfers").click()),
      ($("#tNp7").onclick = () => {
        ((e.npOpen = !e.npOpen || document.body.classList.contains("npoff7")),
          Sv("npOpen", e.npOpen),
          apply());
      }),
      ($("#npClose7").onclick = () => {
        ((e.npOpen = !1), Sv("npOpen", !1), apply());
      }));
    const i = $("#tq7");
    let n = null;
    const runQ = () => {
      const t = i.value.trim();
      (($("#q").value = t),
        ($("#qClear").style.display = t ? "" : "none"),
        t ? doSearch(t) : $("#v-search").classList.add("idle"));
    };
    (i.addEventListener("focus", () => {
      "search" !== curView && show("search");
    }),
      i.addEventListener("input", () => {
        ("search" !== curView && show("search"),
          clearTimeout(n),
          (n = setTimeout(runQ, 450)),
          ($("#tqx7").style.visibility = i.value ? "visible" : "hidden"));
      }),
      i.addEventListener("keydown", (t) => {
        ("Enter" === t.key && (clearTimeout(n), runQ()), "Escape" === t.key && i.blur());
      }),
      ($("#tqx7").onclick = () => {
        ((i.value = ""), ($("#tqx7").style.visibility = "hidden"), runQ(), i.focus());
      }),
      ($("#tqx7").style.visibility = "hidden"),
      new MutationObserver(() => {
        const t = $("#hdrBadge"),
          e = $("#tBadge7");
        ((e.textContent = t.textContent), (e.style.display = t.style.display));
      }).observe($("#hdrBadge"), { attributes: !0, childList: !0 }),
      addEventListener(
        "keydown",
        (t) => {
          document.body.classList.contains("dl7") &&
            t.ctrlKey &&
            ("f" === t.key || "k" === t.key) &&
            (t.preventDefault(), t.stopImmediatePropagation(), i.focus(), i.select());
        },
        !0,
      ));
    let a = L("libF", "all"),
      l = "";
    function renderLib7() {
      if (!document.body.classList.contains("dl7")) return;
      const t = $("#lib7"),
        e = document.body.classList.contains("libmin7"),
        s = [];
      (s.push({
        k: "liked",
        cover: LIKED_ART,
        t: "Liked Songs",
        s: "Playlist · " + liked.size + " songs",
        pin: 1,
      }),
        s.push({
          k: "folder",
          cover: FOLDER_ART,
          t: "My files",
          s: "Playlist · " + folderSongs().length + " songs",
          pin: 1,
        }),
        ("all" !== a && "pl" !== a) ||
          playlists
            .slice()
            .sort(
              (t, e) =>
                Math.max(plPlayed7[e.id] || 0, e.created || 0) -
                Math.max(plPlayed7[t.id] || 0, t.created || 0),
            )
            .forEach((t) =>
              s.push({
                k: "pl:" + t.id,
                cover: mosaic(t.ids),
                t: t.name,
                s: "Playlist · " + t.ids.length + " songs",
              }),
            ),
        ("all" !== a && "al" !== a) ||
          savedAlbums.forEach((t) =>
            s.push({
              k: "al:" + t.id,
              cover: artHTML({ title: t.title, thumb: t.thumb }),
              t: t.title,
              s: "Album · " + (t.artist || ""),
            }),
          ),
        ("all" !== a && "ar" !== a) ||
          savedArtists.forEach((t) =>
            s.push({
              k: "ar:" + t.id + ":" + t.name,
              cover: artHTML({ title: t.name, thumb: t.thumb }),
              t: t.name,
              s: "Artist",
              round: 1,
            }),
          ));
      const i = norm(l),
        n = i ? s.filter((t) => norm(t.t + " " + t.s).includes(i)) : s,
        o =
          "library" === curView
            ? folderOpen
              ? "folder"
              : "smart:liked" === openPl
                ? "liked"
                : openPl
                  ? "pl:" + openPl
                  : ""
            : "";
      t.innerHTML = `<div class="lh7"><button class="ib" id="libTog7" title="${e ? "Expand" : "Collapse"} Your Library">${icon7(e ? "list" : "grid")}</button>${e ? "" : `<b>Your Library</b><button class="ib" id="libAdd7" title="Create playlist">${ICON.add}</button>`}</div>\n      ${
        e
          ? ""
          : `<div class="chips lf7">${[
              ["all", "All"],
              ["pl", "Playlists"],
              ["al", "Albums"],
              ["ar", "Artists"],
            ]
              .map(([t, e]) => `<button class="chip ${a === t ? "on" : ""}" data-lf="${t}">${e}</button>`)
              .join(
                "",
              )}</div>\n      <div class="lq7"><svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg><input id="libQ7" placeholder="Search in Your Library" value="${esc(l)}"></div>`
      }\n      <div class="ll7">${n.map((t) => `<div class="li7 ${t.round ? "round" : ""} ${t.k === o ? "on" : ""}" data-li="${esc(t.k)}" title="${esc(t.t)}">${t.cover}${e ? "" : `<div class="meta"><div class="t">${esc(t.t)}</div><div class="s">${t.pin ? `<span class="pin7">${icon7("pin")}</span>` : ""}${esc(t.s)}</div></div>`}</div>`).join("") || '<p class="stat" style="padding:10px">Nothing matches</p>'}</div>`;
      const r = $("#libQ7");
      r &&
        (r.oninput = () => {
          ((l = r.value), renderLib7());
          const t = $("#libQ7");
          (t.focus(), t.setSelectionRange(t.value.length, t.value.length));
        });
    }
    $("#lib7").addEventListener("click", (t) => {
      if (t.target.closest("#libTog7"))
        return (
          (e.libOpen = document.body.classList.contains("libmin7")),
          Sv("libOpen", e.libOpen),
          void apply()
        );
      if (t.target.closest("#libAdd7")) return $("#libPlus").click();
      const s = t.target.closest("[data-lf]");
      if (s) return ((a = s.dataset.lf), Sv("libF", a), void renderLib7());
      const i = t.target.closest("[data-li]");
      if (!i) return;
      const n = i.dataset.li;
      if ("folder" === n) (show("library"), openFolderView());
      else if ("liked" === n || n.startsWith("pl:"))
        (show("library"),
          $('#libSeg [data-l="playlists"]').click(),
          (openPl = "liked" === n ? "smart:liked" : n.slice(3)),
          renderPlaylists(),
          ($("#v-library").scrollTop = 0));
      else if (n.startsWith("al:")) openAlbum(n.slice(3));
      else if (n.startsWith("ar:")) {
        const [, t, ...e] = n.split(":");
        openArtist(t || null, e.join(":"));
      }
      renderLib7();
    });
    const o = renderPlaylists;
    renderPlaylists = function () {
      (o.apply(this, arguments), renderLib7());
    };
    const r = toggleLike;
    ((toggleLike = function () {
      (r.apply(this, arguments), renderLib7(), renderNp7(), syncBar(!0));
    }),
      $("#pageBody").addEventListener("click", (t) => {
        t.target.closest("[data-save6]") && setTimeout(renderLib7, 50);
      }));
    let c = "";
    function renderNp7() {
      if (!document.body.classList.contains("dl7")) return;
      const t = P.cur;
      if ((document.body.classList.toggle("npoff7", !e.npOpen || innerWidth < 1280 || !t), !t)) return;
      const s = t.id + "|" + liked.has(t.id);
      if (
        (($("#npCtx7").textContent = (P.ctx || "Now playing").replace(
          /^PLAYLIST · |^ALBUM · |^ARTIST · /,
          "",
        )),
        s !== c)
      ) {
        c = s;
        let e = $("#npHead7");
        (e ||
          ($("#npBody7").insertAdjacentHTML("afterbegin", '<div id="npHead7"></div>'), (e = $("#npHead7"))),
          (e.innerHTML = `<div class="npart7" id="npArt7">${artHTML(t)}</div><div class="npt7"><div class="meta"><div class="t">${esc(t.title)}</div><button class="s linkbtn7" id="npArtist7">${esc(t.artist || "")}</button></div><button class="ib ${liked.has(t.id) ? "on" : ""}" id="npLike7">${icon7(liked.has(t.id) ? "heart" : "heartO")}</button></div>`));
      }
      renderBelow7();
    }
    $("#np7").addEventListener("click", (t) =>
      t.target.closest("#npLike7") && P.cur
        ? toggleLike(P.cur.id)
        : t.target.closest("#npArtist7") && P.cur
          ? goToArtist(P.cur)
          : void (t.target.closest("#npArt7") && openFull()),
    );
    const fmtT = (t) =>
      !isFinite(t) || t < 0 ? "0:00" : Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
    let d = "",
      p = !1;
    function syncBar(t) {
      const e = P.cur,
        s = $("#pbPlay7");
      if ((document.body.classList.toggle("noplay7", !e), !e)) return;
      const i = e.id + "|" + liked.has(e.id);
      if (t || i !== d) {
        ((d = i),
          ($("#pbArt7").innerHTML = artHTML(e)),
          ($("#pbT7").textContent = e.title || ""),
          ($("#pbS7").textContent = e.artist || ""));
        const t = $("#pbLike7");
        (t.classList.toggle("on", liked.has(e.id)),
          (t.innerHTML = icon7(liked.has(e.id) ? "heart" : "heartO")),
          (t.style.display = e.live ? "none" : ""),
          renderNp7(),
          renderLib7());
      }
      (s.classList.toggle("playing", !audio.paused),
        $("#pbShuf7").classList.toggle("on", !!prefs.shuffle),
        $("#pbRep7").classList.toggle("on", !!prefs.repeat),
        $("#pbRep7").classList.toggle("one", 2 === prefs.repeat));
      const n = e.live ? 0 : isFinite(audio.duration) && audio.duration > 0 ? audio.duration : e.durSec || 0,
        a = audio.currentTime || 0;
      if (
        (($("#pbCur7").textContent = e.live ? "LIVE" : fmtT(a)),
        ($("#pbDur7").textContent = e.live ? "" : fmtT(n)),
        !p)
      ) {
        const t = n ? 100 * Math.min(1, a / n) : 0;
        (($("#pbFill7").style.width = t + "%"), ($("#pbKnob7").style.left = t + "%"));
      }
    }
    (setInterval(() => {
      document.body.classList.contains("dl7") && syncBar();
    }, 250),
      ($("#pbPlay7").onclick = () => toggle()),
      ($("#pbPrev7").onclick = () => prev()),
      ($("#pbNext7").onclick = () => next()),
      ($("#pbShuf7").onclick = () => $("#shuffleBtn").click()),
      ($("#pbRep7").onclick = () => $("#repeatBtn").click()),
      ($("#pbLike7").onclick = () => P.cur && toggleLike(P.cur.id)),
      ($("#pbLyr7").onclick = () => {
        P.cur && (openFull(), setTimeout(() => showLyrics(!0), 250));
      }),
      ($("#pbQ7").onclick = () => queueSheet()),
      ($("#pbFull7").onclick = () => P.cur && openFull()),
      ($("#pbArt7").onclick = () => {
        document.body.classList.contains("npoff7") && ((e.npOpen = !0), Sv("npOpen", !0), apply());
      }),
      ($("#pbT7").onclick = () => P.cur && openFull()));
    const seekAt = (t, e) => {
      const s = $("#pbSeek7").getBoundingClientRect(),
        i = Math.max(0, Math.min(1, (t - s.left) / s.width));
      (($("#pbFill7").style.width = 100 * i + "%"), ($("#pbKnob7").style.left = 100 * i + "%"));
      const n = isFinite(audio.duration) ? audio.duration : (P.cur && P.cur.durSec) || 0;
      e && n && P.cur && !P.cur.live && ((audio.currentTime = i * n), pushMedia());
    };
    ($("#pbSeek7").addEventListener("pointerdown", (t) => {
      ((p = !0), $("#pbSeek7").setPointerCapture(t.pointerId), seekAt(t.clientX, !1));
    }),
      $("#pbSeek7").addEventListener("pointermove", (t) => {
        p && seekAt(t.clientX, !1);
      }),
      $("#pbSeek7").addEventListener("pointerup", (t) => {
        p && ((p = !1), seekAt(t.clientX, !0));
      }));
    let u = e.vol;
    const setVol = (t) => {
        ((e.vol = t),
          ENG.setVol(t),
          ($("#pbVolF7").style.width = 100 * t + "%"),
          $("#pbMute7").classList.toggle("muted", 0 === t),
          Sv("vol", t));
      },
      volAt = (t) => {
        const s = $("#pbVol7").getBoundingClientRect();
        setVol(Math.round(100 * Math.max(0, Math.min(1, (t - s.left) / s.width))) / 100);
        try {
          dispatchEvent(new CustomEvent("uservol55", { detail: e.vol }));
        } catch (t) {}
      };
    let b = !1;
    ($("#pbVol7").addEventListener("pointerdown", (t) => {
      ((b = !0), $("#pbVol7").setPointerCapture(t.pointerId), volAt(t.clientX));
    }),
      $("#pbVol7").addEventListener("pointermove", (t) => {
        b && volAt(t.clientX);
      }),
      $("#pbVol7").addEventListener("pointerup", () => {
        ((b = !1), e.vol > 0 && (u = e.vol));
      }),
      $("#pbVol7").addEventListener(
        "wheel",
        (t) => {
          (t.preventDefault(),
            setVol(Math.round(100 * Math.max(0, Math.min(1, e.vol - 0.05 * Math.sign(t.deltaY)))) / 100));
        },
        { passive: !1 },
      ),
      ($("#pbMute7").onclick = () => {
        e.vol > 0 ? ((u = e.vol), setVol(0)) : setVol(u || 0.8);
      }),
      setVol(e.vol),
      apply(),
      markTop());
  })(),
  (() => {
    const on = () => document.body.classList.contains("dl7"),
      ago = (t) => {
        if (!t) return "—";
        const e = (Date.now() - t) / 864e5;
        return e < 1
          ? "Today"
          : e < 2
            ? "Yesterday"
            : e < 7
              ? Math.floor(e) + " days ago"
              : e < 30
                ? Math.floor(e / 7) + " week" + (e < 14 ? "" : "s") + " ago"
                : new Date(t).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
      };
    function tableize(t, e) {
      const s = [...t.querySelectorAll(":scope > .row[data-lib]:not(.tr7)")];
      if (!s.length) return;
      (t.classList.add("tt7"),
        t.classList.toggle("noalb7", !e.album),
        t.querySelector(":scope > .tth7") ||
          t.insertAdjacentHTML(
            "afterbegin",
            `<div class="tth7"><span class="n">#</span><span>Title</span>${e.album ? "<span>Album</span>" : ""}<span>${e.dateLabel || "Date added"}</span><span class="d"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 18a8 8 0 110-16 8 8 0 010 16zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg></span></div>`,
          ));
      const i = [...t.querySelectorAll(":scope > .row[data-lib]")];
      (s.forEach((t) => {
        const s = trackById(t.dataset.lib);
        if (!s) return;
        const n = i.indexOf(t) + 1,
          a = e.date ? e.date(s) : s.added;
        ((t.className = "row tr7"),
          t.style.removeProperty("--i"),
          (t.innerHTML = `<span class="n"><b>${n}</b><span class="pi"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span><span class="eq"><i></i><i></i><i></i></span></span>\n        <div class="c1">${artHTML(s)}<div class="meta"><div class="t">${esc(s.title)}</div><div class="s">${s.explicit ? '<span class="ex7">E</span>' : ""}${esc(s.artist || "")}</div></div></div>\n        ${e.album ? `<span class="alb7">${esc(s.album || "")}</span>` : ""}<span class="dt7">${esc("string" == typeof a ? a : ago(a))}</span>\n        <span class="d"><span class="lk7 ${liked.has(s.id) ? "on" : ""}">${liked.has(s.id) ? "♥" : ""}</span>${s.durSec ? fmt(s.durSec) : ""}<button class="ib" data-menu="${esc(s.id)}">${ICON.more}</button></span>`));
      }),
        "function" == typeof markPlaying && markPlaying());
    }
    function decoratePlaylist() {
      const t = $("#libPlaylists .pl7");
      if (!t) return;
      t.classList.add("hz7");
      const e = t.querySelector(".plhead7 h1");
      if (e && !e.dataset.sz) {
        const t = e.textContent.length;
        ((e.style.fontSize = (t <= 14 ? 76 : t <= 24 ? 60 : t <= 40 ? 44 : 34) + "px"), (e.dataset.sz = 1));
      }
      const s = plById(openPl);
      e &&
        !t.querySelector(".ptype7") &&
        e.insertAdjacentHTML(
          "beforebegin",
          `<div class="ptype7">${s && s.smart ? (s.id.startsWith("mood:") ? "Mood mix" : "Smart playlist") : "Playlist"}</div>`,
        );
      const i = $("#plList7");
      i && tableize(i, { album: !0, date: s && "smart:liked" === s.id ? (t) => t.added || null : null });
    }
    function decoratePage() {
      const t = $("#pageBody"),
        e = t.querySelector(".albhead"),
        s = t.querySelector(".hero");
      if (e && !e.classList.contains("hz7")) {
        e.classList.add("hz7");
        const t = e.querySelector("h2");
        if (t) {
          const e = t.textContent.length;
          t.style.fontSize = (e <= 14 ? 76 : e <= 26 ? 58 : e <= 44 ? 42 : 32) + "px";
        }
      }
      s && s.classList.add("hz7");
    }
    const t = new MutationObserver(() => {
      on() &&
        (clearTimeout(t.t),
        (t.t = setTimeout(() => {
          (document.body.classList.toggle("plopen7", "library" === curView && (!!openPl || folderOpen)),
            decoratePlaylist(),
            folderOpen && tableize($("#library"), { album: !0, dateLabel: "Added" }),
            decoratePage());
        }, 0)));
    });
    (setInterval(() => {
      on() && document.body.classList.toggle("plopen7", "library" === curView && (!!openPl || folderOpen));
    }, 400),
      [$("#libPlaylists"), $("#library"), $("#pageBody")].forEach(
        (e) => e && t.observe(e, { childList: !0, subtree: !0 }),
      ),
      document.addEventListener(
        "click",
        (t) => {
          const e = t.target.closest(".tr7 .n");
          if (e) {
            const t = e.closest(".tr7");
            t && t.click();
          }
        },
        !0,
      ));
    const e = renderAll;
    renderAll = function () {
      e.apply(this, arguments);
      const t = $("#results"),
        s = t.querySelector(".top6");
      if (!s) return;
      const i = [...t.querySelectorAll(":scope > .label")],
        n = i.find((t) => /Top result/.test(t.textContent)),
        a = i.find((t) => /^Songs/.test(t.textContent.trim()));
      if (!n || !a) return;
      const l = a.nextElementSibling,
        o = document.createElement("div");
      o.className = "ts7";
      const r = document.createElement("div"),
        c = document.createElement("div");
      ((r.className = "tsA7"),
        (c.className = "tsB7"),
        n.before(o),
        r.append(n, s),
        c.append(a, l),
        o.append(r, c),
        [...l.querySelectorAll("[data-r]")].slice(4).forEach((t) => t.classList.add("xtra7")));
    };
  })(),
  (() => {
    const t = $("#pickBtn");
    if (t) {
      const e = [...t.childNodes].reverse().find((t) => 3 === t.nodeType && t.textContent.trim());
      e && (e.textContent = "Add files from this PC");
    }
    const e = $("#v-import");
    e &&
      e.querySelectorAll("p").forEach((t) => {
        t.innerHTML = t.innerHTML
          .replace("already on your phone", "already on this PC")
          .replace(
            "Tip: in the Spotify or YouTube app, tap <b>Share</b> and choose <b>Tunebox</b>. ",
            "Tip: copy a link from YouTube or Spotify and paste it here. ",
          );
      });
  })(),
  (() => {
    try {
      "undefined" != typeof pv &&
        pv.el &&
        ((pv.el.crossOrigin = "anonymous"), pv.el.addEventListener("play", () => ENG.routeEl(pv.el)));
    } catch (t) {}
  })(),
  (() => {
    if (!window.Native || !Native.discord) return;
    (Object.assign(
      prefs,
      Object.assign(
        {
          rpcOn: !0,
          rpcId: "1574798370730409984",
          rpcType: "listen",
          rpcName: "song",
          rpcDetails: "{title}",
          rpcState: "by {artist}",
          rpcLarge: "{album}",
          rpcArt: !0,
          rpcTime: "bar",
          rpcPaused: "show",
          rpcYt: !0,
          rpcBtnLabel: "",
          rpcBtnUrl: "",
          rpcLocal: !0,
        },
        load("prefs", {}),
      ),
    ),
      prefs.rpcId || (prefs.rpcId = "1574798370730409984"),
      (ICO.discord =
        "M19.3 5.3A16.5 16.5 0 0015.2 4l-.5 1a15.3 15.3 0 00-5.4 0L8.8 4a16.4 16.4 0 00-4.1 1.3C2.1 9.2 1.4 13 1.7 16.8a16.6 16.6 0 005 2.5l1.1-1.7a10.7 10.7 0 01-1.7-.8l.4-.3a11.8 11.8 0 0011 0l.4.3-1.7.8 1.1 1.7a16.5 16.5 0 005-2.5c.4-4.4-.7-8.2-3-11.5zM8.7 14.5c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2zm6.6 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2z"));
    const status = () => {
        try {
          return Native.discordStatus() || "off";
        } catch (t) {
          return "off";
        }
      },
      idOk = (t) => /^\d{17,21}$/.test(String(t || "").trim()),
      fill = (t, e) =>
        String(t || "")
          .replace(
            /\{(title|artist|album|playlist|source)\}/g,
            (t, s) =>
              ({
                title: e.title || "",
                artist: e.artist || "",
                album: e.album || "",
                playlist: ("undefined" != typeof P && P.label) || "",
                source: e.live ? "Radio" : /^local_/.test(e.id) || e.file ? "Downloaded" : "Streaming",
              })[s],
          )
          .replace(/\s+/g, " ")
          .replace(/^(by|·|-)\s*$/i, "")
          .trim(),
      clip = (t, e) => (
        (t = String(t || "")).length > e && (t = t.slice(0, e - 1) + "…"),
        1 === t.length ? t + " " : t
      );
    function activity() {
      const t = P && P.cur;
      if (!t) return null;
      const e = !audio.paused;
      if (!e && "hide" === prefs.rpcPaused) return null;
      if (!prefs.rpcLocal && (/^local_/.test(t.id) || (t.file && !isSongId(t.id)))) return null;
      const s = { type: "play" === prefs.rpcType ? 0 : 2 };
      2 !== s.type ||
        "app" === prefs.rpcName ||
        n ||
        (s.status_display_type = "artist" === prefs.rpcName ? 1 : 2);
      const i = fill(prefs.rpcDetails, t) || t.title || "Tunebox",
        a = fill(prefs.rpcState, t);
      ((s.details = clip(i, 128)),
        a ? (s.state = clip(e ? a : "Paused · " + a, 128)) : e || (s.state = "Paused"));
      const l = t.art || t.thumb || "";
      if (prefs.rpcArt && /^https:\/\//.test(l) && l.length <= 256) {
        s.assets = { large_image: l };
        const e = fill(prefs.rpcLarge, t);
        e.length >= 2 && (s.assets.large_text = clip(e, 128));
      }
      const o = audio.currentTime || 0,
        r = +audio.duration > 0 && isFinite(audio.duration) ? audio.duration : t.durSec || 0;
      if (e && !t.live && "none" !== prefs.rpcTime) {
        const t = Date.now() - 1e3 * o;
        ((s.timestamps = { start: Math.round(t) }),
          "bar" === prefs.rpcTime &&
            r > 0 &&
            (s.timestamps.end = Math.round(t + (1e3 * r) / (+prefs.speed || 1))));
      }
      const c = [],
        d = isSongId(t.altOf || t.id) ? t.altOf || t.id : "";
      return (
        prefs.rpcYt &&
          d &&
          c.push({ label: "Listen on YouTube Music", url: "https://music.youtube.com/watch?v=" + d }),
        prefs.rpcBtnLabel &&
          /^https?:\/\//.test(prefs.rpcBtnUrl || "") &&
          c.push({
            label: clip(fill(prefs.rpcBtnLabel, t), 32),
            url: fill(prefs.rpcBtnUrl, t).slice(0, 512),
          }),
        c.length && (s.buttons = c.slice(0, 2)),
        s
      );
    }
    let t = "",
      e = 0,
      s = 0,
      i = null,
      n = !1;
    function push(n) {
      const a = prefs.rpcOn && idOk(prefs.rpcId) ? prefs.rpcId.trim() : "",
        l = a ? activity() : null,
        o = l && l.timestamps ? l.timestamps.start : 0,
        r = a + "|" + JSON.stringify(l, (t, e) => ("timestamps" === t ? (e.end ? "bar" : "t") : e));
      if (!n && r === t && Math.abs(o - e) < 3e3) return;
      const c = Math.max(0, s + 4200 - Date.now());
      if (c && !n) return (clearTimeout(i), void (i = setTimeout(() => push(!0), c)));
      ((t = r), (e = o), (s = Date.now()));
      try {
        Native.discord(a, l ? JSON.stringify(l) : "");
      } catch (t) {
        log("discord", t.message);
      }
    }
    (setInterval(() => {
      const t = status();
      !n &&
        /^error/.test(t) &&
        /status_display_type/i.test(t) &&
        ((n = !0), log("discord: older client, sending without status_display_type"), push(!0));
    }, 3e3),
      (window.rpcPush = push),
      ["play", "pause", "seeked", "loadedmetadata", "ratechange"].forEach((t) =>
        audio.addEventListener(t, () => setTimeout(push, 300)),
      ),
      setInterval(push, 5e3),
      setTimeout(push, 2500));
    const a = CATS,
      l = ITEMS;
    if (
      ((CATS = function () {
        const t = a(),
          e = t.findIndex((t) => "notif" === t.id);
        return (
          t.splice(e < 0 ? t.length : e, 0, {
            id: "discord",
            name: "Discord status",
            sum: () =>
              prefs.rpcOn
                ? idOk(prefs.rpcId)
                  ? status().replace(/^connected/, "On · connected")
                  : "Needs an Application ID"
                : "Off",
          }),
          t
        );
      }),
      (ITEMS = function () {
        const t = l(),
          ap = () => push(!0);
        return (
          [
            { sec: "Rich Presence" },
            {
              id: "rpcOn",
              type: "toggle",
              title: "Show what I'm playing on Discord",
              desc: () => "Status: " + status(),
              apply: ap,
              kw: "rich presence rpc activity profile",
            },
            {
              id: "rpcId",
              type: "text",
              title: "Discord Application ID",
              ph: "e.g. 1312345678901234567",
              desc: () =>
                idOk(prefs.rpcId)
                  ? "Its name shows as “Listening to …” (name your app Tunebox)"
                  : "Required — tap “How to get one” below",
              store: (t) => String(t || "").replace(/\D/g, ""),
              apply: ap,
              kw: "client id discord developer",
            },
            {
              id: "rpcHelp",
              type: "button",
              title: "How to get an Application ID",
              desc: "Free, takes a minute, no Premium needed",
              btn: "Show me",
              ghost: !0,
              run: () =>
                dialog(
                  "DISCORD APPLICATION ID",
                  null,
                  "Open Discord developers",
                  "1. Go to discord.com/developers/applications and sign in.\n2. New Application → name it Tunebox (this name appears on your profile) → Create.\n3. Copy the Application ID from General Information and paste it here.\nOptional: under Rich Presence → Art Assets you can upload pictures, but Tunebox already shows each song's cover.",
                ).then((t) => {
                  t &&
                    Native.openIntent(
                      "android.intent.action.VIEW",
                      "https://discord.com/developers/applications",
                    );
                }),
            },
            { sec: "What it shows" },
            {
              id: "rpcType",
              type: "select",
              title: "Activity",
              options: [
                ["listen", "Listening to …"],
                ["play", "Playing …"],
              ],
              apply: ap,
            },
            {
              id: "rpcName",
              type: "select",
              title: "Name in the member list",
              desc: "What appears after “Listening to” next to your name",
              options: [
                ["song", "Song title"],
                ["artist", "Artist"],
                ["app", "App name (Tunebox)"],
              ],
              apply: ap,
            },
            {
              id: "rpcDetails",
              type: "text",
              title: "First line",
              ph: "{title}",
              desc: "Use {title} {artist} {album} {playlist} {source}",
              apply: ap,
              kw: "template details",
            },
            {
              id: "rpcState",
              type: "text",
              title: "Second line",
              ph: "by {artist}",
              apply: ap,
              kw: "template state",
            },
            { id: "rpcLarge", type: "text", title: "Cover hover text", ph: "{album}", apply: ap },
            { id: "rpcArt", type: "toggle", title: "Show the song's cover", apply: ap },
            {
              id: "rpcTime",
              type: "select",
              title: "Time",
              options: [
                ["bar", "Progress bar"],
                ["elapsed", "Time elapsed"],
                ["none", "Nothing"],
              ],
              apply: ap,
            },
            {
              id: "rpcPaused",
              type: "select",
              title: "When paused",
              options: [
                ["show", "Show as paused"],
                ["hide", "Hide my status"],
              ],
              apply: ap,
            },
            { id: "rpcLocal", type: "toggle", title: "Show downloaded / local files too", apply: ap },
            { sec: "Buttons" },
            {
              id: "rpcYt",
              type: "toggle",
              title: "“Listen on YouTube Music” button",
              desc: "Friends can open the song (you don't see your own buttons)",
              apply: ap,
            },
            {
              id: "rpcBtnLabel",
              type: "text",
              title: "Custom button text",
              ph: "e.g. My playlist",
              apply: ap,
            },
            { id: "rpcBtnUrl", type: "text", title: "Custom button link", ph: "https://…", apply: ap },
            {
              id: "rpcTest",
              type: "button",
              title: "Refresh status now",
              desc: () => "Status: " + status(),
              btn: "Refresh",
              ghost: !0,
              run: () => (push(!0), new Promise((t) => setTimeout(t, 1500))),
            },
          ].forEach((e) => t.push(Object.assign({ cat: "discord" }, e))),
          t
        );
      }),
      "function" == typeof renderSettings)
    )
      try {
        renderSettings();
      } catch (t) {}
  })());
