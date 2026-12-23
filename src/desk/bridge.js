!(function () {
  if (!window.Native) {
    var e = { fileSize: 1, sdk: 1, freeSpace: 1, copyRange: 1 },
      i = {
        backupServer: 1,
        miniWindow: 1,
        deleteFile: 1,
        storageOk: 1,
        mkdirs: 1,
        writeB64: 1,
        renameFile: 1,
        locPerm: 1,
        audioPerm: 1,
        isMetered: 1,
        writeText: 1,
        canWriteSettings: 1,
      },
      t =
        "poll start progress cancel musicDir publicDir fileSize deleteFile renameFile mkdirs readText writeText readB64 writeB64 copyRange freeSpace storageOk audioPerm locPerm isMetered canWriteSettings sdk queryAudio pickFiles pickAny openIntent shareText shareFile notify keepScreen setAlarm cancelAlarm takeAlarm listen trim setRingtone exit media mediaStop scan requestPerm requestLoc requestFix requestStorage requestAudioPerm icyStart takeShared lastLocation discord discordStatus authListen smtc audioDevices setAudioDevice backupServer localIps miniWindow convertMedia probeMedia sysInfo selfUpdate streamRelay".split(
          " ",
        ),
      r = {};
    (t.forEach(function (t) {
      r[t] = function () {
        var r = null;
        try {
          r = window.prompt("__tbx__" + t, JSON.stringify(Array.prototype.slice.call(arguments)));
        } catch (e) {}
        return e[t] ? (null == r ? ("fileSize" === t ? -2 : -1) : +r) : i[t] ? "1" === r : r;
      };
    }),
      (window.Native = r),
      (window.DESKTOP = !0));
  }
})();
