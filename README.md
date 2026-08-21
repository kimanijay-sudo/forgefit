# ForgeFit

An [Expo Router](https://docs.expo.dev/router/introduction/) app (Expo SDK 57) with
NativeWind, tRPC + TanStack Query, and a safe-area setup that also works inside the
Manus preview container.

## Getting started

```bash
npm install
npm start          # then press w / i / a
```

Other scripts: `npm run typecheck`, `npm run web`, `npm run ios`, `npm run android`.

## Layout

```
src/
  app/                     expo-router routes
    _layout.tsx            root layout: providers + stack
    (tabs)/                Today / Workouts / Progress
    login, forgot-password, profile, max, oauth/callback
  lib/
    theme-provider.tsx     light/dark/system, synced with NativeWind
    fitforge-store.tsx     workout session state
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
