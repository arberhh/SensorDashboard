# Measuring the apps against each other

Runs the same scripted session on each app on the iOS Simulator and records what it cost:
relaunch, 20s idle (four feed ticks), 30 swipes that do nothing (the tool's own cost), then
15 swipes down the list and 15 back up.

```sh
npm install -g agent-device            # once; drives the swipes through an XCTest runner
scripts/measure/run.sh 5               # 5 alternating runs per app, then the medians
```

Install **release** builds on the simulator first, or you measure Metro and debug checks:

```sh
(cd apps/rn-sensor-dashboard && npx react-native run-ios --mode Release --udid <udid> --no-packager)
(cd apps/exact-sensor-dashboard && bun exact.mjs ios --release --run --sim <udid>)
(cd apps/nitro-sensor-dashboard && bun run ios --device <udid> --release)
```

`APPS` picks the builds to run, for example `APPS="rn nitro" scripts/measure/run.sh 5`. The
default is all three.

`SIM_UDID` is required and picks the simulator (`xcrun simctl list devices`). Each run appends a
row to `measure-output/results-<time>.csv`. That folder is ignored: to keep a run, copy its CSV
to `docs/measurements/` and draw it with `python3 scripts/measure/chart.py <results.csv> <out.svg>`.

| Column | What it is |
| --- | --- |
| `startup_ms` | agent-device's `open` round trip: launch until the app answers. Includes the runner's own overhead, so compare apps, don't quote it as launch time |
| `idle_cpu_s` | CPU seconds the app used in 20s without input (the cost of four ticks) |
| `tool_cpu_s` | CPU seconds the app used during 30 sideways swipes across the header, which move nothing. This is agent-device's cost: it reads the app's whole accessibility tree before every swipe |
| `scroll_cpu_s` | CPU seconds the app used during the 30 swipes on the list, the tool's share included |
| `scroll_net_cpu_s` | `scroll_cpu_s` less `tool_cpu_s`: the app's own cost of scrolling |
| `scroll_wall_s` | how long the swipes took; should match between apps |
| `rss_launch_mb`, `rss_scroll_mb` | resident memory after launch and after the scroll |

## On a phone

The simulator can't report frames: Instruments' Hitches instrument refuses it ("Hitches is not
supported on this platform") and it draws at 60 Hz with the Mac's GPU. `TARGET=phone` runs one
session on a physical iPhone inside one Instruments recording: 20s idle, 8 swipes that move
nothing, 8 swipes down the list and 8 back up, then 8 times a tap that opens the first row's
detail screen and a tap on the back button. Everything is 3.5s apart: agent-device's
accessibility read blocks the app's main thread for about half a second on a phone, and at
400ms apart it lands on the previous fling and shows up as hitches (11 to 15 ms/s in RN and Exact,
against 0 to 2 once spaced). Closer taps were tried for the navigation too: at 2s apart Exact
had a 67 ms hitch in every recording and up to 6.3 ms/s, against 1.6 to 2.8 ms/s at 3.5s.

```sh
export PHONE_UDID=<udid>  # from: xcrun xctrace list devices
export AGENT_DEVICE_IOS_TEAM_ID=<team id> AGENT_DEVICE_IOS_BUNDLE_ID=<any id you own>.runner
TARGET=phone scripts/measure/run.sh 3  # under 5 minutes a run
```

Each run appends a row to three files: `results-phone-<time>.csv` (frames while scrolling),
`…-cpu.csv` (CPU and memory) and `…-nav.csv` (frames while navigating).

The recording holds only the instruments that are read: Hitches, Display and Activity Monitor.
Until 2026-12-21 the frames came from the Animation Hitches template, in a recording of their
own, and CPU from a second one. That template also samples every thread of every process, so
saving one recording took three minutes and a run of all three sessions about 14.

- The phone must be on USB and unlocked. Over Wi-Fi the recording drops after a second.
- agent-device installs its own runner app, signed with that team. On a free account it takes
  one of the three sideload slots, so at most two builds fit beside it: pick them with `APPS`.
  Or put the signed builds in one folder as `rn.app`, `exact.app` and `nitro.app` and pass
  `PHONE_APPS=<folder>`: before each run, `run.sh` removes the builds from the phone, installs
  the one it measures and launches it once.
- If agent-device ran before those variables were set, run `agent-device daemon stop` first:
  the running daemon keeps the old signing.
- A run that stops halfway can leave its recorder behind, and the next recording then fails
  with "could not lock kperf": end the leftover `xctrace record` process.
- `measure-phone.sh` hides agent-device's output. When a run fails without a reason, send the
  same `agent-device` command by hand.

### Putting the builds on a phone

Release builds, signed with your team. For `PHONE_APPS`, copy the `.app` each one leaves behind
into one folder as `rn.app`, `exact.app` and `nitro.app`.

```sh
# RN: the .app is in Xcode's DerivedData, under Build/Products/Release-iphoneos
(cd apps/rn-sensor-dashboard && npx react-native run-ios --mode Release --device "<name>" --no-packager \
  --extra-params "DEVELOPMENT_TEAM=<team id> CODE_SIGN_STYLE=Automatic -allowProvisioningUpdates")
# Exact: the .app is under target/clients/, in .../production/standalone
(cd apps/exact-sensor-dashboard && DEVELOPMENT_TEAM=<team id> bun exact.mjs ios --release --device --run)
# NitroUI: its CLI builds for the simulator only, so build the Xcode project, then install the
# .app (the RN and Exact commands install theirs)
(cd apps/nitro-sensor-dashboard && xcodebuild -project ios/NitroUI.xcodeproj -scheme NitroUI \
  -configuration Release -destination "platform=iOS,id=$PHONE_UDID" -derivedDataPath .nitro/build-device \
  DEVELOPMENT_TEAM=<team id> -allowProvisioningUpdates build &&
  xcrun devicectl device install app --device "$PHONE_UDID" \
    .nitro/build-device/Build/Products/Release-iphoneos/NitroUI.app)
```

- Exact can't create a provisioning profile. Make one first by building any Xcode project once
  with `PRODUCT_BUNDLE_IDENTIFIER=com.arberhh.sensordashboard.exact DEVELOPMENT_TEAM=<team id>
  -allowProvisioningUpdates`.
- A free account's profiles last 7 days. After that, rebuild the builds, and for the runner
  delete `~/.agent-device/apple-runner/derived/ios-device` so that it rebuilds too.
- "The profile has not been explicitly trusted by the user": trust the developer on the phone,
  in Settings, General, VPN & Device Management.
- "Runner did not connect": `agent-device daemon stop`, uninstall the runner app from the
  phone, delete the folder above and run again.
- Set Auto-Lock to Never for the session: a locked phone fails installs and recordings.

| Column | What it is |
| --- | --- |
| `moving_s` | seconds of the recording in which the screen showed a new frame |
| `hitches` | frames the app delivered late during the run |
| `hitch_ms`, `longest_hitch_ms` | total and longest time those frames were late |
| `hitch_ms_per_s` | `hitch_ms` over `moving_s`; Apple's guide: under 5 good, over 10 a problem |
| `fps_max` | the most frames shown in one second |
| `fps_mean` | frames per second over `moving_s`. Low by design: the phone slows its refresh rate as a fling slows, so don't read it as dropped frames |

The `…-nav.csv` file has the same columns for the 16 screen changes; its first column is
`nav_wall_s`.

The `…-cpu.csv` file:

| Column | What it is |
| --- | --- |
| `idle_cpu_s` | CPU seconds the app used in 20s without input |
| `phone_tool_cpu_s` | agent-device's cost for 16 swipes: twice the CPU seconds the app used during 8 sideways swipes that move nothing |
| `phone_scroll_cpu_s` | CPU seconds the app used during the 16 swipes on the list, the tool's share included |
| `phone_scroll_net_cpu_s` | `phone_scroll_cpu_s` less `phone_tool_cpu_s`. Noisy: the tool's share is the larger part |
| `tool_wall_s`, `scroll_wall_s` | how long the swipes took, the tool's 8 counted twice; they should match |
| `mem_launch_mb`, `mem_scroll_mb` | the app's memory footprint after launch and after the scroll |

## App size

`app-size.py` takes the built `.app` of each build and prints its size as built, with local
symbols stripped from every binary (`strip -x`), and stripped then zipped. It strips a copy, so
the build itself stays signed.

```sh
python3 scripts/measure/app-size.py rn=<path>/SensorDashboard.app exact=<path>.app nitro=<path>/NitroUI.app
```

Zipped is closer to a download than the size as built, but it is not the App Store size: the
store thins and compresses the app its own way.

## What this does not measure

Startup on the phone, and anything on Android.
