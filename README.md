# ForgeFit

An [Expo Router](https://docs.expo.dev/router/introduction/) app (Expo SDK 57) with
NativeWind, tRPC + TanStack Query, and a safe-area setup that also works inside the
Manus preview container.

## Pulling this into Expo

The project runs in **Expo Go** on SDK 57 — no native build needed.

```bash
git clone -b claude/root-layout-setup-v30epu https://github.com/kimanijay-sudo/forgefit.git
cd forgefit
npm install        # required: node_modules is not committed
npx expo start
```

Scan the QR with Expo Go (iOS Camera / the Expo Go app on Android). If your phone
is not on the same network as this machine, use `npx expo start --tunnel`.

The dev server advertises `runtimeVersion: exposdk:57.0.0`, so Expo Go pulls it
directly — every dependency is on the version Expo Go ships for SDK 57.

Press `w` / `i` / `a` in the terminal for web, iOS simulator, or Android emulator.

Other scripts: `npm run typecheck`, `npm run web`, `npm run ios`, `npm run android`.

### Over-the-air pulls (EAS Update)

To pull updates OTA instead of from a dev server, run `npx eas update:configure`
against your own Expo account — that writes the `extra.eas.projectId` and
`updates.url` this repo intentionally leaves unset, since they are account-specific.

## What's in it

- **Today** — streak, weekly count, and one-tap start from a template (Push / Pull / Legs / Full Body) or an empty workout.
- **Active workout** — log weight × reps per set, tick sets off as you go, add or drop exercises mid-session, with a rest timer that restarts each time you complete a set.
- **Add exercise** — 26-exercise catalog filtered by muscle group, free-text search, and a fallback for logging a custom movement.
- **Workouts** — history list, plus a detail view with a "do it again" that carries the previous targets forward unticked.
- **Progress** — streak, totals, a 7-day volume bar chart, and heaviest-set personal records per exercise.
- **Max** — coaching notes computed from your own log: week-over-week volume trend, neglected muscle groups, session density, and training gaps.
- **Profile** — kg/lb toggle, light/dark/system theme, sign out.

Everything persists to `AsyncStorage` and survives a restart. Weights are stored in
kilograms and converted at the display edge, so switching units never rewrites
logged numbers. Sign-in is local to the device — there is no account server behind it.

## Layout

```
src/
  app/                     expo-router routes
    _layout.tsx            root layout: providers + stack
    (tabs)/                Today / Workouts / Progress (gated on sign-in)
    workout/active         live session logger
    workout/add-exercise   exercise picker
    workout/[id]           finished-workout detail
    login, forgot-password, profile, max, oauth/callback
  components/
    ui.tsx                 Card, Button, Stat, EmptyState, ...
    rest-timer.tsx         between-set countdown
  lib/
    theme-provider.tsx     light/dark/system, synced with NativeWind
    fitforge-store.tsx     sessions, history, units, auth + persistence
    exercise-library.ts    exercise catalog and workout templates
    insights.ts            the analysis behind the Max screen
    units.ts               kg/lb conversion and formatting
    storage.ts             defensive JSON wrapper over AsyncStorage
    trpc.ts                typed client + provider wiring
    _core/
      manus-runtime.ts     container bridge: cookies + safe-area insets
      nativewind-pressable.ts  registers className support on <Pressable>
  server/router.ts         tRPC router (source of the AppRouter type)
```

`@/*` resolves to `src/*`.

## Configuration

`EXPO_PUBLIC_API_URL` sets the tRPC origin. On web the client stays same-origin so the
container-injected cookie is sent; on native it falls back to the Metro dev host.
