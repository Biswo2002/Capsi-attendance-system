# Caps Attendance

A React Native (CLI) Android/iOS app that tracks live GPS, draws a **100 metre office geofence** on a map, and allows **check-in only when the user is inside that fence**. Attendance is stored on the device. There is no backend.

This document is the project guide: what the app does, how it is built, and how to run it.

---

## 1. Purpose

Caps Attendance is a small demonstration of a **geolocation tracking and geofence-based attendance system**.

It covers:

| Requirement | How it is implemented |
| --- | --- |
| Real-time location tracking | `watchPosition` with high accuracy, ~1–2 s / 1 m updates |
| Map | Leaflet inside a WebView — user pin, office mark, 100 m circle |
| Fixed office geofence | Haversine distance vs. configured office, radius **100 m** |
| Check-in only inside the fence | Button disabled outside; save is rejected if distance > 100 m |
| Local storage | AsyncStorage (`@caps/attendance-records`) |
| Attendance history | Separate **History** tab |
| Permission / GPS off / offline | Status banners with retry / settings CTAs; check-in still works offline |

Login, OTP, splash, and Settings are extra product screens around that core.

---

## 2. What the user sees

**Flow:** Splash → Mobile login → 4-digit passcode → Home / History / Settings

### Splash

Ink splash with the Caps geofence stamp (concentric rings + pin). Holds ~2.4 s, then routes to login or home if a session already exists.

### Login

Indian mobile number (`+91`, 10 digits starting 6–9). No password.

### OTP

4-digit passcode. This build is **local-only** — there is no SMS.

**Demo passcode: `2468`**

The session (phone + login time) is saved on the device. Sign out from **Settings**.

### Home

- Live map: blue pin = you, dark square = office, coloured circle = 100 m fence
- Status banner: locating, permission needed, GPS off, inside, or outside
- Today card and location details (lat / lng / accuracy / distance / GPS)
- **Check In** — enabled only with a live fix **inside** the fence
- Offline banner: map tiles need internet; check-in still saves locally
- **Use my location as office** — for demos when you are not near the default HQ

### History

Past check-ins grouped by month. Filters: All / This week / This month. Each card shows date, Present, check-in time, distance, and accuracy when available.

### Settings

Read-only device status (permission, GPS, connectivity), geofence details, local record count, clear data, and sign out.

---

## 3. Tech stack

| Layer | Choice |
| --- | --- |
| Runtime | React Native **0.87.0** (CLI, New Architecture), React **19.2.3** |
| Language | TypeScript (strict) |
| Navigation | React Navigation 7 — native stack + bottom tabs |
| State | Redux Toolkit (location, office, attendance) + React context (auth) |
| Location | `@react-native-community/geolocation` |
| Network | `@react-native-community/netinfo` |
| Storage | `@react-native-async-storage/async-storage` |
| Map | Leaflet 1.9 in `react-native-webview` (OpenStreetMap tiles) |
| UI | Custom `Biswo*` primitives, `react-native-svg`, linear gradient |

Import alias: `$/` → `src/` (for example `$/hooks/useGeofence`).

---

## 4. Project structure

```
Caps-attendance-app/
├── App.tsx                          # Providers + NavigationContainer
├── src/
│   ├── Routes.tsx                   # Splash → Auth → App
│   ├── screens/
│   │   ├── public/SplashScreen.tsx
│   │   ├── auth/LoginScreen.tsx, OtpScreen.tsx
│   │   └── private/
│   │       ├── attendance/AttendanceScreen.tsx   # Home
│   │       ├── history/HistoryScreen.tsx
│   │       └── settings/SettingsScreen.tsx
│   ├── routes/                      # Auth stack, private stack, tabs
│   ├── hooks/                       # Live GPS, geofence, attendance, network
│   ├── services/                    # locationService, attendanceStorage, authSession
│   ├── redux/                       # store + slices
│   ├── context/AuthContext.tsx
│   ├── components/                  # Map, banners, cards, Biswo views
│   ├── utils/                       # Haversine, dates, AppStorage
│   ├── configs/config.ts            # Office, radius, OTP, map tiles
│   └── types/attendance.ts
├── android/                         # Native Android project
└── ios/                             # Native iOS project
```

---

## 5. How check-in is decided

1. Permission is requested (`ACCESS_FINE_LOCATION` / `ACCESS_COARSE_LOCATION` on Android; When In Use on iOS).
2. A live watch keeps `latitude`, `longitude`, and `accuracy` in Redux.
3. Distance to the office is computed with **Haversine** (`src/utils/geo.ts`).
4. `inside = distanceMeters <= 100`.
5. **Check In** is enabled only when status is `success`, coords exist, and `inside` is true.
6. On save, distance is checked again. If it is over 100 m, the record is not written.

Default office (change in `src/configs/config.ts`):

```
Caps HQ — Park Street, Kolkata
22.5726, 88.3639
Radius: 100 metres
```

For a local demo, tap **Use my location as office** on Home, or edit `LocationConfig.OFFICE`.

Each saved record:

- `id`, `checkedInAt` (ISO)
- `latitude`, `longitude`, `accuracyMeters`
- `distanceMeters`, `insideGeofence: true`

---

## 6. Local storage keys

| Key | Contents |
| --- | --- |
| `@caps/auth-session` | `{ phone, loggedInAt }` |
| `@caps/attendance-records` | Check-in array |
| `@caps/office-override` | Temporary office from “use my location” |
| `@caps/core/bootstrap_complete` | Splash already shown |

Clearing attendance from Settings removes records only. Sign out removes the session only.

---

## 7. Edge cases

| Situation | Behaviour |
| --- | --- |
| Location permission denied | Amber banner → **Grant permission** |
| Permission blocked (never ask again) | Red banner → **Open settings** |
| GPS / location services off | Red banner → **Turn on location** |
| GPS timeout / error | Red banner → **Retry** |
| Outside the 100 m fence | Red banner; Check In disabled; helper text explains why |
| Offline | Orange banner; OSM tiles may be blank; check-in still saves locally |
| App returns to foreground | Watch restarts if permission/GPS was previously failing |

---

## 8. Prerequisites

- Node.js **≥ 22.11**
- Yarn 1.x or npm
- JDK 17
- Android Studio + SDK (API 36/37), or Xcode 16+ for iOS
- A device or emulator with **Location** enabled
- For Android USB: debugging on, `adb devices` shows the phone

React Native environment: [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment).

---

## 9. Install and run

From `Caps-attendance-app/`:

```sh
yarn
```

### Metro

```sh
yarn start
```

Reset cache if modules fail to resolve:

```sh
yarn start:reset
```

### Android

```sh
yarn android
```

Or install on a specific device:

```sh
adb devices
yarn android --device <deviceId>
```

If Gradle cannot download `gradle-9.4.1` from `services.gradle.org`, the wrapper can use a local zip. See `android/gradle/wrapper/gradle-wrapper.properties`.

### iOS

```sh
bundle install
cd ios && bundle exec pod install && cd ..
yarn ios
```

### Other commands

```sh
yarn typecheck
yarn lint
yarn test
```

---

## 10. First-run smoke test

1. Allow location when asked. Turn GPS on.
2. Login with any valid 10-digit Indian mobile number.
3. Enter passcode **2468**.
4. Home: map should move with you; distance and inside/outside should update.
5. If you are far from Kolkata HQ, tap **Use my location as office**, then check in.
6. Open **History** — the new record should be there.
7. Turn on airplane mode — check-in should still save; map tiles may not load.
8. Deny location or turn GPS off — the matching banner and CTA should appear.

---

## 11. Configuration

Edit `src/configs/config.ts`:

| Field | Meaning |
| --- | --- |
| `LocationConfig.OFFICE` | Fixed office lat / lng / label / address |
| `LocationConfig.RADIUS_METERS` | Geofence radius (default `100`) |
| `LocationConfig.MAP.TILE_URL` | OSM tile URL |
| `AuthConfig.DEMO_OTP` | Local passcode (`2468`) |

Android permissions live in `android/app/src/main/AndroidManifest.xml`.  
iOS usage string: `NSLocationWhenInUseUsageDescription` in `ios/CapsAttendanceApp/Info.plist`.

---

## 12. Out of scope

This is a **client-only MVP**. It does not include:

- A real SMS / OTP gateway
- A server, database, or admin panel
- Background tracking when the app is killed
- Selfie / photo capture
- Multi-office management beyond the Home “use my location” override

Those can be added later without changing the geofence rule: **no check-in unless distance ≤ 100 m**.
# Capsi-attendance-system
# Capsi-attendance-system
