# Tunebox

A private music player for Android and Windows. One web app (`src/`) runs inside an Android WebView (APK) and a Windows WebView2 shell (EXE).

## Download
Get the latest build from the **[dist/](dist/)** folder:
- `Tunebox.apk` — Android
- `Tunebox.exe` — Windows 64-bit
- `Tunebox-32bit.exe` — Windows 32-bit

Every older version is in **[releases/](releases/)** — the list there runs newest at the top to oldest at the bottom.

The app's built-in updater (Settings) checks `dist/latest.json` in this repository.

## Build
`bash tools/build.sh <version> <versionCode>` repacks the JS/CSS into the APK and EXEs (needs the original 9.39.2 builds in `orig/` and the signing key, which is not in this repo). Tests: `bash tools/runtests.sh`.

Theme credits: Containment theme uses terms from the SCP Foundation wiki, licensed CC BY-SA 3.0.
