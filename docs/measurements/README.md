# Measurements

Results from `scripts/measure` (see its README for the method and what each column means).
All runs use release builds and LOCAL mode, alternating the apps. Values are the median, with
the lowest and highest run in brackets.

## 2026-12-22, iPhone 17 Pro: RN, Exact and NitroUI

The first session with the faster method: one Instruments recording per run covers the idle
wait, the swipes, and the screen changes, and it holds only the Hitches, Display and Activity
Monitor instruments (see `scripts/measure/README.md`). The same phone (iOS 27.2.1), the same
three builds as on 2026-12-21, 3 runs per app, alternating, one build on the phone at a time.
The session took 43 minutes; the one of 2026-12-21 took 110.

### Frames while scrolling

![RN, Exact and NitroUI scrolling on an iPhone 17 Pro](2026-12-22-phone.svg)

| Metric | RN | Exact | NitroUI |
| --- | --- | --- | --- |
| Late frames during 16 swipes | 0 (0–0) | 14 (11–15) | 1 (0–2) |
| Hitch time per second of movement | 0 ms/s (0–0) | 2.0 ms/s (1.6–2.2) | 0.2 ms/s (0–0.5) |
| Longest hitch | none | 12.5 ms (8.3–16.7) | 12.5 ms (0–16.7) |
| Peak frames per second | 113 (113–114) | 110 (110–111) | 112 (111–114) |

Raw rows: [2026-12-22-phone.csv](2026-12-22-phone.csv).

- **RN delivered no frame late, NitroUI 0 to 2 per run, Exact 11 to 15.** All runs are in
  Apple's good band (under 5 ms/s).

### CPU and memory

![CPU and memory of RN, Exact and NitroUI on an iPhone 17 Pro](2026-12-22-phone-cpu.svg)

| Metric | RN | Exact | NitroUI |
| --- | --- | --- | --- |
| CPU during 16 swipes, less the tool's share | 3.39 s (3.08–3.41) | 1.54 s (1.48–1.60) | 1.26 s (1.14–1.31) |
| CPU during 16 swipes, the tool included | 6.85 s (6.70–7.12) | 4.76 s (4.73–4.79) | 4.89 s (4.84–4.99) |
| The tool's share (twice 8 swipes that move nothing) | 3.62 s (3.46–3.70) | 3.19 s (3.16–3.31) | 3.68 s (3.63–3.70) |
| CPU over 20 s idle | 0.10 s (0.10–0.10) | 0.15 s (0.14–0.15) | 0.07 s (0.07–0.07) |
| Memory after launch | 29.5 MB (29.4–29.7) | 24.5 MB (24.4–24.7) | 21.4 MB (21.0–21.6) |
| Memory after scroll | 43.3 MB (43.1–43.5) | 27.4 MB (27.2–28.1) | 27.3 MB (26.7–27.3) |

Raw rows: [2026-12-22-phone-cpu.csv](2026-12-22-phone-cpu.csv).

- **Scrolling:** NitroUI used the least CPU of its own and RN the most, more than twice the
  other two. With the tool included, Exact is just under NitroUI (4.76 s and 4.89 s).
- **RN's runs are further apart than on 2026-12-21**, 3.08 to 3.41 s against 3.06 to 3.14 s.
  The tool's share now comes from 8 swipes and is doubled, but that is not all of it: with the
  tool included they are further apart too (0.42 s against 0.14 s). The cause is not known.
- **Memory:** NitroUI and Exact end within 0.1 MB of each other; RN uses 16 MB more.
- **Idle:** all under 1% of one core.

### Navigation

![RN, Exact and NitroUI navigating on an iPhone 17 Pro](2026-12-22-phone-nav.svg)

| Metric | RN | Exact | NitroUI |
| --- | --- | --- | --- |
| Late frames during 16 transitions | 3 (1–6) | 9 (8–11) | 1 (0–1) |
| Hitch time per second of movement | 0.9 ms/s (0.1–1.6) | 1.8 ms/s (1.8–2.3) | 0.2 ms/s (0–0.3) |
| Longest hitch | 16.7 ms (8.3–33.3) | 58.3 ms (16.7–91.7) | 12.5 ms (0–16.7) |

Raw rows: [2026-12-22-phone-nav.csv](2026-12-22-phone-nav.csv).

- **NitroUI delivered at most one frame late per run, RN 1 to 6, Exact 8 to 11.** All runs are
  in Apple's good band.
- **Exact has a long hitch in two of three runs** (58 and 92 ms), as in the runs before.

### Against 2026-12-21

The order of the apps is the same for scroll CPU, idle CPU, memory and late frames while
navigating. RN and NitroUI swap on late frames while scrolling (2 and 0 then, 0 and 1 now), a
difference too small for three runs to settle; Exact has the most in both. Scroll CPU, memory
and idle CPU are within 0.3 s and 1.5 MB of that session. Exact delivered fewer frames late
while navigating (9 against 15), and a second session the same day gave 11. The recording is
lighter than the Animation Hitches template and the navigation now follows the scroll in the
same launch, so navigation frames are not comparable across the two methods. The app sizes are
those of 2026-12-21: the builds are the same.

## 2026-12-21, iPhone 17 Pro: RN, Exact and NitroUI

All three builds through every phone session on one day: frames while scrolling, CPU and
memory, and navigation. The phone is on iOS 27.2.1 and the builds are made with Xcode 27.3
from the same commit. 3 runs per app per session, alternating. One build was on the phone at
a time: `run.sh` with `PHONE_APPS` removed the builds, installed the one it measured and
launched it once before its run.

### Frames while scrolling

![RN, Exact and NitroUI scrolling on an iPhone 17 Pro](2026-12-21-phone.svg)

| Metric | RN | Exact | NitroUI |
| --- | --- | --- | --- |
| Late frames during 16 swipes | 2 (0–5) | 13 (8–16) | 0 (0–1) |
| Hitch time per second of movement | 0.4 ms/s (0–1.2) | 1.9 ms/s (1.1–2.6) | 0 ms/s (0–0.2) |
| Longest hitch | 16.7 ms (0–25.0) | 12.5 ms (8.3–16.7) | none (0–12.5 ms) |
| Peak frames per second | 113 (111–113) | 114 (113–119) | 113 (112–114) |

Raw rows: [2026-12-21-phone.csv](2026-12-21-phone.csv).

- **NitroUI delivered one frame late in three runs, RN 0 to 5 per run, Exact 8 to 16.** All
  runs are in Apple's good band (under 5 ms/s).
- RN's 5 late frames in its third run are the most of any RN scroll run so far.
- NitroUI's swipes took about 2 s longer to send (72.5 to 72.9 s against 70.2 to 70.9 s).

### CPU and memory

![CPU and memory of RN, Exact and NitroUI on an iPhone 17 Pro](2026-12-21-phone-cpu.svg)

| Metric | RN | Exact | NitroUI |
| --- | --- | --- | --- |
| CPU during 16 swipes, less the tool's share | 3.13 s (3.06–3.14) | 1.55 s (1.48–1.67) | 1.16 s (1.14–1.38) |
| CPU during 16 swipes, the tool included | 6.75 s (6.72–6.86) | 4.71 s (4.70–4.75) | 4.84 s (4.73–5.00) |
| The tool's share (16 swipes that move nothing) | 3.67 s (3.62–3.72) | 3.16 s (3.08–3.22) | 3.62 s (3.59–3.68) |
| CPU over 20 s idle | 0.10 s (0.10–0.10) | 0.15 s (0.13–0.15) | 0.07 s (0.07–0.08) |
| Memory after launch | 29.6 MB (29.5–29.9) | 24.6 MB (24.6–24.7) | 21.2 MB (21.2–21.3) |
| Memory after scroll | 44.7 MB (44.5–45.1) | 27.8 MB (27.6–28.0) | 27.4 MB (27.3–27.4) |

Raw rows: [2026-12-21-phone-cpu.csv](2026-12-21-phone-cpu.csv).

- **Scrolling:** NitroUI used the least CPU of its own and RN the most, two to three times
  the other two. With the tool included, NitroUI and Exact are close (4.84 s and 4.71 s) and RN is at
  6.75 s. Unlike on 2026-11-26, the runs of each app are within 0.3 s of each other.
- **Memory:** NitroUI and Exact grew by 6 and 3 MB while scrolling and end within 0.4 MB of
  each other; RN grew by 15 MB.
- **Idle:** all under 1% of one core.
- NitroUI's second run was redone after the three: Instruments crashed (SIGSEGV) while
  reading back its first recording, so that row was empty.

### Navigation

![RN, Exact and NitroUI navigating on an iPhone 17 Pro](2026-12-21-phone-nav.svg)

| Metric | RN | Exact | NitroUI |
| --- | --- | --- | --- |
| Late frames during 16 transitions | 2 (1–4) | 15 (15–19) | 0 (0–3) |
| Hitch time per second of movement | 0.6 ms/s (0.3–1.1) | 2.1 ms/s (1.8–4.3) | 0 ms/s (0–0.6) |
| Longest hitch | 16.7 ms (16.7–16.7) | 16.7 ms (12.5–75.0) | none (0–12.5 ms) |

Raw rows: [2026-12-21-phone-nav.csv](2026-12-21-phone-nav.csv).

- **NitroUI delivered no frame late in two of three runs, RN 1 to 4, Exact 15 to 19.** All
  runs are in Apple's good band.
- **Exact's long hitch is rarer than on 2026-11-26:** one of 75 ms in three runs, where it had
  one of 75 to 83 ms in every run before.
- Peak frames per second is left out of the table: a transition is short, so the peak says
  little. It is in the CSV.

### App size

| Metric | RN | Exact | NitroUI |
| --- | --- | --- | --- |
| The `.app` as built | 22.7 MB | 19.4 MB | 22.0 MB |
| Symbols stripped | 12.1 MB | 19.4 MB | 13.3 MB |
| Symbols stripped, then zipped | 4.6 MB | 9.6 MB | 4.5 MB |

Raw rows: [2026-12-21-app-size.csv](2026-12-21-app-size.csv), from
`scripts/measure/app-size.py` on the three builds measured above.

- **RN** is mostly `React.framework` and `hermesvm.framework` with their debug symbols.
  **NitroUI** is one binary with Hermes built in, also with symbols. Stripping takes both to
  about 12 to 13 MB. **Exact** is one binary with few symbols, so stripping leaves it as is.
- RN and Exact are within 0.1 MB of 2026-11-19.

### Against the runs before

RN and Exact on 2026-11-26 were on iOS 26.6.2, with both builds installed and no install
before each run. Since then RN delivered a few more frames late (2 against 0 while scrolling,
2 against 1 while navigating) and Exact too (13 against 9, 15 against 11). Both used more CPU
to scroll (RN 3.13 s against 2.31 s, Exact 1.55 s against 0.98 s) and 1 to 2 MB more memory.
The iOS version, Xcode and the install before each run all changed, so the difference can't
be put on one of them.

## 2026-12-09, iPhone 17 Pro: RN, Exact and NitroUI

The first frames for the NitroUI build. The same phone and method as the runs below, 3 runs
per app, with three differences:

- The phone is on iOS 27.2.1 (it was on 26.6.2), and the builds are made with Xcode 27.2.
- One build was on the phone at a time. A free account's three slots held the measurement
  runner, an unrelated app and one build, so each build was installed right before its run
  and removed after it. The builds still alternate. The recorded launch is the second one
  after the install.
- The RN build has the scene lifecycle fix (#50). Without it RN ends at launch on iOS 27.

![RN, Exact and NitroUI compared on an iPhone 17 Pro](2026-12-09-phone.svg)

| Metric | RN | Exact | NitroUI |
| --- | --- | --- | --- |
| Late frames during 16 swipes | 0 (0–1) | 14 (12–21) | 0 (0–1) |
| Hitch time per second of movement | 0 ms/s (0–0.3) | 2.0 ms/s (1.7–5.2) | 0 ms/s (0–0.3) |
| Longest hitch | none (0–16.7 ms) | 16.7 ms (12.5–141.7) | none (0–16.7 ms) |
| Peak frames per second | 112 (111–113) | 115 (112–118) | 114 (110–114) |

Raw rows: [2026-12-09-phone.csv](2026-12-09-phone.csv).

- **NitroUI and RN are alike:** one late frame each in three runs.
- **Exact delivered 12 to 21 frames late per run.** Two runs are in Apple's good band; the
  third is just over it at 5.2 ms/s, because of one hitch of 141.7 ms. The cause of that hitch
  was not looked into.
- **Exact against the earlier runs:** 14 late frames here, 9 and 10 before. The iOS version,
  Xcode and the install before each run all changed, so the difference can't be put on one of
  them.
- NitroUI's swipes took about 2 s longer to send (72.5 to 73.1 s against 70.3 to 70.8 s).
- Two earlier attempts on the same day stopped early (the phone locked, and RN did not launch
  before its fix). Their five finished recordings are not in the table and agree with it:
  Exact 10 and 11 late frames, NitroUI 0 in all three.
- Not measured: CPU and memory on the phone, and navigation, for the NitroUI build.

## 2026-12-09, iOS Simulator: RN, Exact and NitroUI

iPhone 17 Pro simulator (iOS 26.4), 5 runs per app, the same session as the simulator run of
2026-11-19 below. The first run with the NitroUI build. The three builds are from the same
commit, after the React builds moved their hooks and screen logic to `sensor-react`.
Xcode 27.2, simulator runtime iOS 26.4 (23E244).

![RN, Exact and NitroUI compared on the iOS Simulator](2026-12-09-simulator.svg)

| Metric | RN | Exact | NitroUI |
| --- | --- | --- | --- |
| CPU during 30 swipes, less the tool's share | 2.44 s (2.37–2.47) | 2.12 s (2.08–2.30) | 1.32 s (1.02–1.35) |
| CPU during 30 swipes, the tool included | 6.15 s (6.06–6.24) | 5.55 s (5.47–5.71) | 5.47 s (5.27–5.48) |
| The tool's share (30 swipes that move nothing) | 3.75 s (3.69–3.80) | 3.41 s (3.39–3.45) | 4.15 s (4.13–4.25) |
| CPU over 20 s idle | 0.08 s (0.05–0.09) | 0.12 s (0.11–0.12) | 0.07 s (0.04–0.07) |
| Startup | 1337 ms (1314–2697) | 1168 ms (1136–1181) | 1172 ms (1130–1180) |
| Memory after launch | 251 MB (251–254) | 261 MB (258–261) | 243 MB (241–244) |
| Memory after scroll | 299 MB (296–303) | 300 MB (298–302) | 274 MB (268–277) |

Raw rows: [2026-12-09-simulator.csv](2026-12-09-simulator.csv).

- **Scrolling:** NitroUI used the least CPU of its own, 1.32 s against 2.12 s for Exact and
  2.44 s for RN, and every NitroUI run is below every run of the other two.
- **That gap depends on the subtraction.** The swipe tool cost NitroUI more (4.15 s against
  3.41 s and 3.75 s), so more is taken off. With the tool included, NitroUI and Exact are
  nearly equal (5.47 s and 5.55 s) and RN is at 6.15 s.
- **Memory:** NitroUI is the lowest, about 26 MB under the other two after the scroll.
- **Idle:** NitroUI and RN are alike, Exact a little higher. All are under 1% of one core.
- **Startup:** NitroUI and Exact are alike, RN about 170 ms slower. RN's 2697 ms is its first
  launch after the install; its other four runs are 1314 to 1346 ms.
- **RN and Exact against 2026-11-19:** scroll CPU, idle CPU and startup are the same within
  the ranges. Memory is 14 to 20 MB lower for both. Exact's code did not change in between,
  so this is the simulator or the toolchain and not the apps: don't compare simulator memory
  between dates.
- NitroUI's swipes took slightly longer to send (29.0 s against 28.2 s and 28.6 s).
- Simulator CPU and memory are not device numbers, so read them as one build against another
  only. Frames can't be measured on the simulator; they are in the phone run above.

## 2026-11-26, iPhone 17 Pro

The same phone and method as the run of 2026-11-19 below, 3 runs per app, after RN's two
screens moved to a shared sort hook and shared chips.

![RN and Exact compared on an iPhone 17 Pro](2026-11-26-phone.svg)

| Metric | RN | Exact |
| --- | --- | --- |
| Late frames during 16 swipes | 0 (0–1) | 9 (7–16) |
| Hitch time per second of movement | 0 ms/s (0–0.2) | 1.4 ms/s (1.2–2.8) |
| Longest hitch | none (0–16.7 ms) | 16.7 ms (16.7–25.0) |
| Peak frames per second | 113 (112–114) | 112 (110–113) |

Raw rows: [2026-11-26-phone.csv](2026-11-26-phone.csv).

- **The same picture as a week before.** RN delivered one frame late in three runs, Exact about
  9 per run, and both stay in Apple's good band.
- **The RN refactor cost no frames.**
- **Noisier than the first run.** In three of the six runs the swipes took 84 to 107s to send,
  against 72s, so `scroll_wall_s` does not match between runs. Hitch time per second of
  movement still compares. Exact's third run was its worst (16 late frames, one of 25 ms) and
  was redone after two failed attempts.

## 2026-11-26, iPhone 17 Pro: CPU and memory

The same phone, 3 runs per app. Each run: relaunch, then Instruments' Activity Monitor records
through 20s idle (four feed ticks), 16 swipes that move nothing, and the same 16 swipes as the
frames run. Memory is the app's footprint, the number Xcode's memory gauge shows.

![CPU and memory of RN and Exact on an iPhone 17 Pro](2026-11-26-phone-cpu.svg)

| Metric | RN | Exact |
| --- | --- | --- |
| CPU during 16 swipes, less the tool's share | 2.31 s (1.87–3.21) | 0.98 s (0.22–1.61) |
| CPU over 20 s idle | 0.11 s (0.07–0.12) | 0.16 s (0.10–0.18) |
| Memory after launch | 27.7 MB (27.7–28.1) | 23.5 MB (23.3–23.7) |
| Memory after scroll | 43.2 MB (43.0–43.2) | 26.6 MB (26.5–26.7) |

Raw rows: [2026-11-26-phone-cpu.csv](2026-11-26-phone-cpu.csv).

- **Memory:** Exact used 4 MB less after launch and 17 MB less after the scroll. RN grew by
  about 15 MB while scrolling, Exact by about 3 MB. The runs agree within 0.4 MB.
- **CPU to scroll:** every Exact run is below every RN run (1.61 against 1.87), but the number
  is noisy. The tool's share is 2.6 to 4.1s a run, more than what is left for the app, and it
  moves by over a second between runs.
- **Idle:** RN used less CPU per tick, and the ranges overlap. Both are under 1% of one core.

## 2026-11-26, iPhone 17 Pro: navigation

The same phone, 3 runs per app. Each run: relaunch, then Instruments' Animation Hitches records
while a tap opens the first row's detail screen and a tap on the back button returns, 8 times
(16 transitions), 3.5s apart.

![RN and Exact navigating on an iPhone 17 Pro](2026-11-26-phone-nav.svg)

| Metric | RN | Exact |
| --- | --- | --- |
| Late frames during 16 transitions | 1 (0–1) | 11 (9–13) |
| Hitch time per second of movement | 0.1 ms/s (0–0.1) | 3.3 ms/s (2.4–4.5) |
| Longest hitch | 8.3 ms (0–8.3) | 83.3 ms (75.0–83.3) |

Raw rows: [2026-11-26-phone-nav.csv](2026-11-26-phone-nav.csv).

- **RN delivered at most one frame late per run**, one refresh interval behind at 120 Hz.
- **Exact had one long hitch in every run**, 75 to 83 ms, and 9 to 13 late frames. Its hitch
  time stays under Apple's 5 ms/s, but is the highest of any run here.
- Which of the two transitions the long hitch belongs to is not known yet.

## 2026-11-19, iPhone 17 Pro

A physical iPhone 17 Pro (iOS 26.6.2) over USB, 3 runs per app. Each run: relaunch, then
Instruments' Animation Hitches records while 8 scripted swipes fling the list down and 8 fling
it back up, 3.5s apart.

![RN and Exact compared on an iPhone 17 Pro](2026-11-19-phone.svg)

| Metric | RN | Exact |
| --- | --- | --- |
| Late frames during 16 swipes | 0 (0–0) | 10 (10–12) |
| Hitch time per second of movement | 0 ms/s | 1.6 ms/s (1.5–1.7) |
| Longest hitch | none | 16.7 ms (12.5–16.7) |
| Peak frames per second | 110 (109–113) | 114 (110–120) |

Raw rows: [2026-11-19-phone.csv](2026-11-19-phone.csv).

- **RN dropped no frames** in any run. Exact delivered about 10 frames late per run, each one
  or two frames behind at 120 Hz.
- **Both are smooth by Apple's guide** (under 5 ms/s is good, over 10 a problem).
- **Both reach the 120 Hz range.** The mean frame rate is left out: the phone slows its refresh
  rate as a fling slows, so a low mean is not dropped frames.
- Why Exact drops those frames is not known yet.

## 2026-11-19, iOS Simulator

iPhone 17 Pro simulator, 5 runs per app. Each run: relaunch, 20s idle (four feed ticks), 30
swipes that move nothing, then 15 swipes down the list and 15 back up.

![RN and Exact compared on the iOS Simulator](2026-11-19-simulator.svg)

| Metric | RN | Exact |
| --- | --- | --- |
| CPU during 30 swipes, less the tool's share | 2.43 s (2.36–2.48) | 2.13 s (1.97–2.35) |
| CPU over 20 s idle | 0.08 s (0.07–0.09) | 0.13 s (0.12–0.17) |
| Startup | 1346 ms (1161–1368) | 1175 ms (1162–1207) |
| Memory after launch | 271 MB (269–272) | 275 MB (275–275) |
| Memory after scroll | 319 MB (318–319) | 316 MB (315–316) |

Raw rows: [2026-11-19-simulator.csv](2026-11-19-simulator.csv).

- **Scrolling:** Exact used about 12% less CPU, and every Exact run is below every RN run, by a
  thin margin (2.35 against 2.36).
- **Idle:** RN used less CPU per tick. Both are under 1% of one core.
- **Startup and memory:** within a few percent of each other. Startup includes the tool's own
  overhead.
- Simulator CPU and memory are not device numbers, so read them as RN against Exact only.

## 2026-11-19, app size

The release builds for the phone, RN and Exact.

| Metric | RN | Exact |
| --- | --- | --- |
| On the phone | 24 MB | 19 MB |
| The `.app` as built | 22.7 MB | 19.3 MB |
| Symbols stripped, then zipped | 4.6 MB | 9.6 MB |

- **The RN build keeps its debug symbols.** Stripping them takes it from 22.7 to 12.1 MB, most
  of it from `React.framework` and `hermesvm.framework`. Exact's single binary has few symbols,
  so stripping leaves it at 19.3 MB.
- **Stripped and zipped is closer to a store download**, but it is not one: the App Store
  thins and compresses the app its own way.
- The phone's figure is the one the phone shows for the installed app.

## The swipe tool distorts both

agent-device reads the app's whole accessibility tree before every swipe, and the app pays for
it on its main thread. A time profile on the phone put 80 to 85% of each app's main-thread time
during rapid swipes in that read.

- On the phone, swipes 400ms apart gave 11.5 ms/s of hitches for RN and 14.6 for Exact. Those
  were the tool. Spaced 3.5s apart, the read happens while the list is at rest.
- On the simulator, the read was about 3.6s of the 6s of CPU during the swipes. The script now
  measures it with swipes that move nothing (`tool_cpu_s`) and subtracts it.

## Not measured yet

LIVE mode, filter and sort, startup on the phone, and Android.

To redraw a chart: `python3 scripts/measure/chart.py <results.csv> <out.svg> [title]`.
