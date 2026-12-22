# SensorDashboard

A live sensor dashboard (500 mock IoT sensors, TYPE filter, TREND/NAME sort, a detail screen)
built in more than one stack, so the builds can be measured against each other on the same
device.

| Folder | Stack | On the phone |
| --- | --- | --- |
| [`apps/rn-sensor-dashboard`](apps/rn-sensor-dashboard/README.md) | Bare React Native CLI 0.87 | RN SensorDashboard |
| [`apps/exact-sensor-dashboard`](apps/exact-sensor-dashboard/README.md) | [Expo Exact](https://github.com/expo/exact) | Exact SensorDashboard |
| [`apps/nitro-sensor-dashboard`](apps/nitro-sensor-dashboard/README.md) | [NitroUI](https://github.com/margelo/nitro-ui) 0.3.0 | Nitro SensorDashboard |
| [`packages/sensor-core`](packages/sensor-core) | Seed data and pure logic every app imports | |
| [`packages/sensor-react`](packages/sensor-react) | Hooks, feed context, theme and display helpers for the React builds | |
| [`server`](server/README.md) | Rust backend for LIVE mode | |

Each app has its own toolchain and README; run its commands from its folder. The apps share
their seed data and pure logic through `sensor-core`; a behaviour change in one app's UI should
land in the others.

## Measurements

[`scripts/measure`](scripts/measure/README.md) measures the builds the same way, from outside the
app, on release builds. The results, with charts and the raw rows, are in
[`docs/measurements`](docs/measurements/README.md).

On an iPhone 17 Pro (22 December, iOS 27.2.1, all three builds in one session), RN and NitroUI
delivered almost no frames late while scrolling or navigating (0 to 6 per run) and Exact 8 to
15 per run; all runs are in Apple's good band. To scroll, NitroUI used the least CPU (1.26 s,
against 1.54 s for Exact and 3.39 s for RN) with the swipe tool's share taken off; with it
included, Exact is just under NitroUI (4.76 s and 4.89 s). After scrolling, NitroUI and Exact
used about 27 MB of memory and RN 43 MB. Zipped without debug symbols, RN and NitroUI are about
4.5 MB and Exact 9.6 MB.

On the simulator, NitroUI used the least CPU to scroll (1.32 s, against 2.12 s for Exact and
2.44 s for RN, the swipe tool's share taken off) and the least memory (274 MB after scrolling,
against about 300 MB).
