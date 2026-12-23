(() => {
  (STORE.notes.forEach((e) => log(e)), (STORE.notes.length = 0));
  try {
    CROWD29 && CROWD29.cache && (budget44(CROWD29.cache, 9e5), save("crowd29", CROWD29.cache));
  } catch (e) {}
  try {
    SI41 && SI41.disk && (budget44(SI41.disk, 5e5), save("songinfo41", SI41.disk));
  } catch (e) {}
  const used = () => {
    let e = 0;
    try {
      for (let t = 0; t < store.length; t++) {
        const o = store.key(t);
        e += o.length + (store.getItem(o) || "").length;
      }
    } catch (e) {}
    return e;
  };
  ((window.storageUsed44 = used),
    setTimeout(() => {
      (STORE.memory
        ? toast("Tunebox can't reach its storage right now — changes won't be kept. Restart the app.", 8e3)
        : STORE.full && !STORE.files
          ? toast("Tunebox's storage is full — some changes may not be saved. Settings → Storage.", 8e3)
          : STORE.freed > 0 &&
            toast(
              "Storage was full — cleared " +
                (STORE.freed / 1048576).toFixed(1) +
                " MB of cached song info. Your library is safe.",
              7e3,
            ),
        log("storage used: " + (used() / 1048576).toFixed(2) + " MB"));
    }, 2500));
  const e = ITEMS;
  ITEMS = function () {
    const t = e();
    return (
      t.push({
        cat: "data",
        id: "storage44",
        type: "button",
        title: "Storage",
        btn: "Clear caches",
        ghost: !0,
        desc: () =>
          (used() / 1048576).toFixed(1) +
          " MB used of about 5 MB · caches (song info, DJ data, voices) are safe to clear",
        run: () => {
          const e = freeCaches(store, 0);
          ((CROWD29.cache = {}),
            (SI41.disk = {}),
            toast("Cleared " + (e / 1048576).toFixed(1) + " MB of caches"));
        },
        kw: "storage space full cache clear memory",
      }),
      t
    );
  };
})();
