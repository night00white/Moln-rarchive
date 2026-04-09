# Moln-rarchive

## Run locally

1. Open a terminal in the project folder.
2. Start a local server:
   - Windows/macOS/Linux: `python -m http.server 5500`
3. Open the site in a browser:
   - `http://127.0.0.1:5500/home.html`

> Note: Opening via file:// will not load drawings correctly.

## Notes

- Session records are stored in local storage on web and in Capacitor Filesystem on iOS.
- Lightweight settings (profile, draft, last session) use local storage.
- To reset, clear site data for the local server URL.

## Capacitor iOS build (iPad)

Prereqs:
- Node.js + npm
- Xcode on macOS

Steps:
1. Install dependencies: `npm install`
2. Initialize Capacitor (first time only):
   - `npx cap init "Molnar Archive" com.molnar.archive`
3. Add iOS platform (first time only):
   - `npx cap add ios`
4. Copy web assets:
   - `npx cap copy`
5. Open iOS project:
   - `npx cap open ios`
6. In Xcode, set a signing team and run on an iPad.

Offline: All assets are packaged with the app, so it runs offline.
