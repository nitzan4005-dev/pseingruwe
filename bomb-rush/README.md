# BOMB RUSH

The game lives in `www/` as plain HTML and JavaScript, with no bundler. Capacitor wraps it as an Android and an iOS app.
The other app in this repository, ChallengeMe, is separate and shares no code with it.

| Path | What it is |
|-|-|
| `www/js/game.js` | Match rules, menus, input, multiplayer client |
| `www/js/platform.js` | Saving, vibration and other differences between web and apps |
| `www/js/controls.js` | Keyboard, Android back button, pausing sound in the background |
| `www/js/config.js` | Multiplayer server address |
| `www/privacy.html` | Privacy policy, also shown in Settings |
| `src/native.js` | Capacitor plugins, built to `www/js/vendor/native-kit.js` |
| `assets/` | Icon and splash sources |
| `store/` | Store text, artwork and submission guide |

The scripts share one global scope and load in the order listed in `www/index.html`. Keep that order.

## Run

Serve `www/` with any static web server. On a computer: WASD or arrows to move, Space to dash, E for power, click a rival to throw, Esc to pause.

## Build

Needs Node 24+. Android also needs JDK 21 and Android SDK 37. iOS needs a Mac with Xcode 26+.

```sh
npm ci
npm run sync                                   # after every change in www/ or src/
cd android && ./gradlew assembleDebug          # test APK
npx cap open android                           # Android Studio
npx cap open ios                               # Xcode
```

`npm run icons` rebuilds icons and splash screens from `assets/`.

## Multiplayer

The original game calls a server at `/api` that was never part of its file. While `SERVER` in `config.js` is empty, the game hides friends, clubs, rooms and online rankings, and plays against bots. Setting it brings those screens back. Before shipping that, update the privacy policy and both stores' data forms, and add ways to report and block players.
