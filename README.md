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

On an iPhone 17 Pro, RN and NitroUI delivered almost no frames late while scrolling (one in
three runs each) and Exact 12 to 21 per run. Navigation, CPU and memory on the phone are measured
for RN and Exact only: RN delivered almost no frames late while navigating and Exact about 10
per run, and Exact used less memory, 27 MB against 43 MB after scrolling.

On the simulator, NitroUI used the least CPU to scroll (1.32 s, against 2.12 s for Exact and
2.44 s for RN, the swipe tool's share taken off) and the least memory (274 MB after scrolling,
against about 300 MB).
