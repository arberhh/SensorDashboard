# SensorDashboard in NitroUI

The bare RN app in `../rn-sensor-dashboard` rebuilt in [NitroUI](https://github.com/margelo/nitro-ui):
the same two screens, 500-sensor seed, LOCAL/LIVE feed, TYPE filter and TREND/NAME sorts. It is
here so the builds can be measured side by side.

NitroUI is React and TypeScript, but not React Native: its own renderer runs the JavaScript on
the UI thread and draws UIKit and Android views. So the hooks and the logic carry over, and the
views, the list and the navigation are rewritten.

## Setup

Built and tested against NitroUI `0.3.0`, pinned exactly in `package.json`. It was released on
2 December 2026 and changes between releases, so keep that version when comparing numbers.

Needs Bun 1.4.2 and, for iOS, an Apple Silicon Mac with Xcode 27.

```sh
bun install    # links the shared packages in ../../packages and prepares the native projects
```

## Run

```sh
bun run typecheck
xcrun simctl list devices booted
bun run ios --device <simulator UDID>             # first build compiles Hermes: 10-15 min
bun run ios --device <simulator UDID> --release   # the build to measure
bun run start                                     # dev server with Fast Refresh
```

The CLI builds for the simulator only. For a phone, build `ios/NitroUI.xcodeproj` with
`xcodebuild`; the command is in `../../scripts/measure/README.md`.

LIVE needs the backend: `cargo run` in `../../server`. Without it LIVE shows the error and
retries every 5s, as the RN app does.

## What is shared with the RN app

| Part | How |
| --- | --- |
| Seed, types, filter, sort, reading maths | imported from `sensor-core` |
| Feed hooks and context, `useSensorSort`, theme tokens, display helpers | imported from `sensor-react` |
| Two tokens only NitroUI needs (`cardShadow`, `borderWidths`) | added in `src/theme.ts` |
| The backend socket | `src/feedSocket.ts`, on NitroUI's `WebSocket` (`nitro-networking`), which has listeners instead of `onmessage` and `onclose` |

`patches/nitro-ui-bundler.patch` adds `symlinks: false` to the bundler's two resolve
blocks. Without it the bundler follows the link to `packages/sensor-react` and looks for
`react` there, where there is no `node_modules`. `bun install` applies it. Drop it once NitroUI
releases its bundler plugins (documented on its main branch) or resolves this itself. tsc
needs the same, `preserveSymlinks` in `tsconfig.json`.

## Mapping

| RN | NitroUI |
| --- | --- |
| `style` on `View` and `Text` | `layout` (geometry), `style` (drawing), text props on `Text` |
| `StyleSheet.create` | `createStyles` and the `text` presets in `src/styles.ts`, spread onto the view or text |
| `Pressable` | a `TapGestureRecognizer`, through `src/hooks/useTap.ts` |
| `FlashList` with `data` and `renderItem` | `List` with a `ListDataSource`: `replaceData` once per change, the sensor id as the key |
| `ListHeaderComponent`, `ListEmptyComponent` | rows of their own type (`summary`, `empty`) |
| native-stack with `headerRight` | `nitro-ui-navigation` stack, native bar hidden, `src/components/Header.tsx` |
| `requestIdleCallback` on TYPE | applied directly |

## Differences from the RN app

- **The screens draw their own navigation bar.** NitroUI 0.3's native bar takes a title and a
  tint only: no right-hand item for the LOCAL/LIVE toggle and no background colour.
- **The TYPE filter is not deferred.** `requestIdleCallback` is not one of NitroUI's runtime
  globals, and no measurement has asked for a deferral here.
- **No pressed state** on chips, rows and the toggle: a tap recognizer reports the tap, not
  the touch going down.
- **No letter spacing** on the small labels: `Text` has no such prop.
- **React Compiler is on.** NitroUI's bundler runs it on every build, so components are
  memoized automatically. The RN app has no compiler and no manual memoization.
- **Layout runs on Lynx Starlight**, NitroUI's default, where React Native uses Yoga.
- **No tests or lint in this folder yet.** `bun run typecheck` is the only check.
- Bundle id `com.arberhh.sensordashboard.nitro` and display name "Nitro SensorDashboard", so
  it installs beside the other builds.
- iOS only. The starter's `android/` project is not in the repo; NitroUI's CLI can't recreate
  it, so Android starts from a fresh `create-nitro-ui` starter.
