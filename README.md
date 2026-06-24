# Sakina — Sujood Counter

> A quiet sujood & rak3a counter.

Sakina counts your sujood automatically using the **iPhone proximity sensor** — the
same sensor that turns the screen off when you hold the phone to your ear. Place the
phone face-up under your sujood position; when your head covers the sensor, that's one
sujood. Every **2 sujood = 1 rak3a**.

No camera. No backend. No tracking. Just the proximity sensor and two numbers.

---

## Progress checklist

- [x] 1. Create Expo React Native + TypeScript project (Expo SDK 56, Dev Build target)
- [x] 2. README with this progress checklist
- [x] 3. App UI with **mock** proximity status (works before the native module exists)
- [x] 4. Native iOS proximity module (Swift, Expo Modules API)
- [x] 5. Connect native proximity events to JavaScript (`covered: true/false`)
- [x] 6. Sujood / rak3a counting logic (500ms min cover, 1000ms cooldown, 2→rak3a)
- [x] 7. Haptics (light on sujood, double on rak3a, fails gracefully)
- [x] 8. AsyncStorage persistence (restore counts on launch)
- [x] 9. Keep screen awake while counting (`expo-keep-awake`)
- [x] 10. EAS Build config for an iOS development build (`eas.json`)
- [x] 11. Exact commands for running / building / testing from Windows (below)
- [ ] Custom app icon / logo artwork (placeholder Expo icon for now)
- [ ] Tested on a physical iPhone via EAS dev build (requires Apple Developer account)

---

## How it works

```
Face-up phone ──► head covers sensor ──► UIDevice.proximityState = true
        │
        ▼
Native Swift module emits  onProximityChange { covered: true }
        │
        ▼
useProximitySensor (JS)  ──►  useSujoodCounter
        │                         │
        │   cover held ≥ 500ms ───┘──► +1 sujood (light haptic)
        │                              every 2 sujood ──► +1 rak3a (double haptic)
        ▼
1000ms cooldown before the next cover can count
```

### Counting rules (edit in [`src/config/counting.ts`](src/config/counting.ts))

| Tunable | Default | Meaning |
| --- | --- | --- |
| `minimumCoveredDurationMs` | `500` | Cover must stay active this long before it counts |
| `cooldownMs` | `1000` | Ignore new covers for this long after a count |
| `SUJOOD_PER_RAKAA` | `2` | Sujood needed to complete one rak3a |

- Counts only on an **uncovered → covered** transition.
- Never counts twice during one continuous cover.
- A cover released before 500ms is ignored.
- A cover starting within 1000ms of the last count is ignored.

---

## Project structure

```
Sakina/
├── App.tsx                         # Root: hosts hooks, switches Counter/Debug screens
├── app.json                        # Expo config (branding, dark UI, iOS bundle id)
├── eas.json                        # EAS Build profiles (development / preview / production)
├── src/
│   ├── config/counting.ts          # minimumCoveredDurationMs, cooldownMs, SUJOOD_PER_RAKAA
│   ├── theme/colors.ts             # Color palette + spacing + radius tokens
│   ├── types.ts                    # Shared types (SensorStatus, CountDecision)
│   ├── lib/log.ts                  # Namespaced debug logger
│   ├── haptics/haptics.ts          # Haptic helpers (graceful no-op if unavailable)
│   ├── native/ProximitySensor.ts   # Bridge: native module OR mock fallback
│   ├── hooks/
│   │   ├── useProximitySensor.ts   # Availability, start/stop, covered state, status
│   │   └── useSujoodCounter.ts     # Timing logic, counts, persistence, manual edits
│   ├── components/
│   │   ├── Logo.tsx                # Abstract arch/sujood mark (pure Views, no SVG)
│   │   ├── CounterDisplay.tsx      # Big rak3a number + "Sujood 0/2"
│   │   ├── SensorStatus.tsx        # Off / Uncovered / Covered / Not available pill
│   │   └── ControlButtons.tsx      # Start/Pause, Reset, manual +/- buttons
│   └── screens/
│       ├── CounterScreen.tsx       # Main UI
│       └── DebugScreen.tsx         # Sensor test screen (read before trusting counts)
└── modules/
    └── expo-proximity/             # Local Expo native module (autolinked)
        ├── expo-module.config.json
        ├── index.ts
        ├── src/
        │   ├── ExpoProximity.types.ts
        │   └── ExpoProximityModule.ts   # requireNativeModule('ExpoProximity')
        └── ios/
            ├── ExpoProximityModule.swift  # UIDevice proximity monitoring
            └── ExpoProximity.podspec
```

---

## Running from Windows

You **cannot** run this on an iPhone with Expo Go — it needs the native module, so it
requires a **development build** made in the cloud by EAS. You also can't build iOS
locally on Windows. The flow is: build a dev client in the cloud once, install it on
your iPhone, then iterate over Wi-Fi from your PC.

### 0. Install JS dependencies

```powershell
npm install
```

### 1. Develop the UI in a browser / mock (no iPhone needed)

The app falls back to a **mock proximity sensor** when the native module isn't present,
so you can build and test the whole UI first:

```powershell
npx expo start
```

Press `w` for web. On the **Debug** screen there are "Simulate covered / uncovered"
buttons (mock mode only) so you can exercise the counting logic without hardware.

> Web/Expo Go will report the sensor as a **mock** — real proximity only works in the
> EAS dev build on a physical iPhone.

---

## EAS Build — iOS development build (the real thing)

### 1. Install the EAS CLI and log in

```powershell
npm install -g eas-cli
eas login
```

(Create a free Expo account at https://expo.dev if you don't have one.)

### 2. Link the project (creates the EAS project id)

```powershell
eas init
```

This writes `extra.eas.projectId` into `app.json`. Commit it.

### 3. Register your iPhone (needed for device builds)

```powershell
eas device:create
```

Follow the link/QR on your iPhone to install the provisioning profile. **This step and
on-device installs require a paid Apple Developer account ($99/yr)** — Apple only allows
ad-hoc/development device provisioning under a paid membership.

### 4. Build the iOS development client in the cloud

> EAS uploads your **git-tracked** files. Commit everything first (the
> `modules/expo-proximity` native module must be included):
>
> ```powershell
> git add -A
> git commit -m "Sakina MVP"
> ```

```powershell
eas build --profile development --platform ios
```

- EAS runs `expo prebuild`, installs CocoaPods, **compiles the Swift proximity module**,
  and signs the app — all on a macOS cloud machine. Nothing iOS is built on your PC.
- The first time, EAS will offer to **create/manage your Apple signing credentials**.
  Log in with your Apple Developer account when prompted (this is the second place an
  Apple Developer account is required).

### 5. Install the build on your iPhone

When the build finishes, EAS prints a URL + QR code. Open it on the iPhone (or check
https://expo.dev → your project → Builds) and tap **Install**. Trust the developer
profile under **Settings → General → VPN & Device Management** the first time.

### 6. Iterate from Windows over Wi-Fi

```powershell
npx expo start --dev-client
```

Scan the QR with the **Sakina dev build** (not Expo Go). JS changes hot-reload instantly.
You only need a **new EAS build** when native code changes (the Swift module or new
native dependencies) — plain JS/TS edits do not.

---

## Where an Apple Developer account is required

1. **`eas device:create`** — registering a physical device for development needs a paid
   membership.
2. **Signing during `eas build`** — EAS manages certificates/profiles under your Apple
   Developer account.

Building the JS/UI and the mock flow needs **no** Apple account.

---

## Testing checklist (do this before trusting the counter)

Open the **Debug** screen and confirm:

- [ ] **Proximity available: yes** on the physical iPhone (will say *no/mock* on web).
- [ ] Covering the top of the phone flips status to **Covered**, uncovering to **Uncovered**.
- [ ] **Last event timestamp** updates on each cover/uncover.
- [ ] A cover held ≥ 500ms shows outcome **counted**; a quick tap shows **ignored**.
- [ ] A cover within 1s of a count shows **ignored (cooldown)**.
- [ ] Counts persist across an app restart.

---

## Known limitations

- Proximity sensor is **binary and coarse** (near/far) — sensitivity and exact trigger
  distance vary by iPhone model and are not adjustable by software.
- Real proximity only works on a **physical iPhone** running the EAS dev build.
- Uses the legacy `splash` config and the default Expo icon — custom artwork is a TODO.
- Counts persist locally only (AsyncStorage); there is no sync/backup by design.
- The project lives under a OneDrive folder; if `node_modules` sync causes file locks,
  consider moving it outside the synced path.
