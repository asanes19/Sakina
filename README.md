# Sakina

**Sujood Counter** — a quiet sujood & rak3a counter.

Sakina is a minimal, iPhone-first app that counts your sujood automatically using the
native iOS proximity sensor. No camera, no backend, no distractions.

---

## Overview

Sakina helps you keep count of sujood and rak3a during prayer without touching the
screen. You place the iPhone face-up on the ground under your sujood position. When you
go into sujood, your head/face covers the area around the iPhone's proximity sensor (the
same sensor that turns the screen off during a call). Each valid cover is counted as one
sujood, and every **2 sujood** completes **1 rak3a**.

The goal is a calm, premium, distraction-free utility — closer to a meditation timer or a
luxury watch face than a typical app. Counts are intentionally kept in memory only, so the
app always opens fresh at 0/0.

---

## Key features

- **Native iOS proximity detection** — uses `UIDevice` proximity monitoring through a
  local Expo native module (Swift).
- **Automatic counting** — every 2 sujood = 1 rak3a.
- **In-memory only** — counts are not saved; the app starts at 0/0 every launch.
- **Manual sujood correction** — `+ Sujood` and `− Sujood` for safe adjustments
  (no manual rak3a buttons).
- **Minimal black/white UI** — pure monochrome, large rak3a number, quiet typography.
- **Debug screen** — inspect sensor availability and live covered/uncovered events.
- **Mock fallback** — a simulated sensor for UI and logic testing on web/desktop.
- **Haptic feedback** — light tap per sujood, a stronger double tap per rak3a.
- **Keep-awake** — the screen stays awake while counting (when supported).

---

## How the counting works

A sujood is counted only when the proximity reading goes from **uncovered → covered** and
the cover is held long enough. The rules:

- An **uncovered → covered** transition is a potential sujood.
- The cover must stay active for at least **500 ms** before it counts.
- It is counted **only once** while covered.
- The sensor must become **uncovered** again before the next count is allowed.
- After a count, there is a **1000 ms cooldown** that ignores new covers.
- Every **2 sujood** increments the rak3a count by 1 and resets sujood to 0.

These thresholds are easy to edit in [`src/config/counting.ts`](src/config/counting.ts):

```ts
export const minimumCoveredDurationMs = 500;
export const cooldownMs = 1000;
export const SUJOOD_PER_RAKAA = 2;
```

Manual `+ Sujood` follows the same rule: reaching 2/2 completes a rak3a exactly like an
automatic count. Manual `− Sujood` is safe and never produces negative counts.

---

## Platform support

- **iPhone / iOS is the main target.** The proximity sensor is the core feature.
- The native sensor requires a **custom development build** (Expo Dev Build via EAS).
- **Expo Go will not work** for the proximity sensor — it cannot load the native module.
- **Web / mock mode** is for UI and counting-logic testing only; it uses a simulated
  sensor, not real hardware.
- **Android is not the current focus.** The app may run there, but it is untested and
  outside the current scope.

---

## Project status

The app is feature-complete for an MVP, but real on-device proximity behavior has not yet
been validated on a physical iPhone.

- [x] UI implemented (black/white minimal)
- [x] Counter logic implemented (500 ms hold, 1000 ms cooldown, 2 sujood → 1 rak3a)
- [x] Native iOS proximity module implemented (Swift, Expo Modules API)
- [x] Mock fallback implemented for development
- [x] TypeScript passes (`npx tsc --noEmit`)
- [x] Expo Doctor passes (`npx expo-doctor`)
- [ ] **Real iPhone proximity behavior — pending a physical EAS development build test**

---

## Getting started

Install dependencies and run the app in mock mode (no iPhone required):

```bash
npm install
npx expo start
```

Run directly in the browser for UI/logic testing:

```bash
npx expo start --web
```

Quality checks:

```bash
npx tsc --noEmit
npx expo-doctor
```

> In mock mode the sensor is simulated. Open the **Debug** screen to trigger
> "covered / uncovered" events manually.

---

## iPhone development build

Real proximity requires a development build installed on a physical iPhone. The build is
produced in the cloud by EAS, so a Mac is not required.

```bash
npm install -g eas-cli
eas login
eas init
eas device:create
eas build --profile development --platform ios
```

After the build finishes, install it on the iPhone from the link/QR that EAS provides,
then start the dev server and connect to the installed dev client:

```bash
npx expo start --dev-client
```

> An Apple Developer account may be required for registering a physical device
> (`eas device:create`) and for signing the build during `eas build`.

JavaScript/TypeScript changes hot-reload over Wi-Fi. A new EAS build is only needed when
native code changes.

---

## Testing flow

1. Test the **mock UI** first on web/desktop to confirm the layout and counting logic.
2. On the iPhone, open the **Debug** screen first.
3. Confirm **proximity available: yes**.
4. Cover and uncover the top of the phone and confirm the **covered / uncovered** events
   and timestamps update.
5. Only then test the real sujood position with the phone face-up on the ground.

---

## Folder structure

```
Sakina/
├── App.tsx                     # Root: hosts hooks, switches Counter/Debug screens
├── app.json                    # Expo config (branding, dark UI, iOS bundle id)
├── eas.json                    # EAS Build profiles
├── src/
│   ├── components/             # CounterDisplay, SensorStatus, ControlButtons, Logo
│   ├── screens/                # CounterScreen, DebugScreen
│   ├── hooks/                  # useProximitySensor, useSujoodCounter
│   ├── native/                 # ProximitySensor bridge (native module or mock)
│   ├── theme/                  # colors and spacing tokens
│   └── config/                 # counting thresholds
└── modules/
    └── expo-proximity/         # Local native iOS module (Swift)
```

---

## Important limitations

- Real proximity behavior depends on the **iPhone model**; trigger distance varies and is
  not adjustable in software.
- The proximity sensor is **binary and coarse** (near / far only).
- **Native code changes require a new EAS build** — JS/TS changes do not.
- **Counts are intentionally not persisted** and reset to 0/0 on every launch.
- The app is **not published to the App Store**.

---

## Privacy

- No backend — nothing leaves the device.
- No camera and no recording of any kind.
- No analytics (unless explicitly added later).
- The proximity sensor only reports a binary **covered / uncovered** state; it does not
  capture images or any other data.

---

## Future improvements

- Custom app icon and launch artwork.
- On-device calibration and sensor testing notes.
- Optional settings (for example, adjustable thresholds).
- Android support.
- App Store packaging.
