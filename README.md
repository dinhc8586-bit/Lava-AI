# Lava AI Mobile — starter project

This is a starter web UI + Capacitor Android wrapper source. It is not a compiled APK yet.

## Features
- Dark mobile chat UI
- API URL, key and model settings
- Chat history stored on-device in localStorage
- Multiple local chats
- OpenAI-compatible `/v1/chat/completions` API integration

## Important connectivity note
The default URL `http://127.0.0.1:3001/v1` only works if the API service is reachable from the Android app's own network context. A Termux localhost service may not be reachable from the app WebView. If using a remote API, set its reachable HTTPS base URL in app settings. Do not put secret API keys into public source code or share APKs that contain a hardcoded key.

## Build Android project
Use a computer with Node.js, Java JDK and Android Studio/SDK installed:

```bash
npm install
npx cap add android
npx cap sync android
npx cap open android
```

Then in Android Studio:
- Build > Build Bundle(s) / APK(s) > Build APK(s)
- For future updates, keep `appId` (`com.lavaai.mobile`) and signing key unchanged.
- Increment `versionCode` and `versionName` in Android app Gradle config before release.

## Update web UI
Edit files under `www/`, then run:

```bash
npx cap sync android
```

Rebuild APK in Android Studio.

## Security / production notes
This starter stores API key locally in app WebView storage. For a production public app, prefer a backend proxy with per-user authentication and quotas rather than shipping a shared provider key in the APK.
