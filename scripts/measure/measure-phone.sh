#!/bin/bash
# usage: measure-phone.sh <rn|exact|nitro> <run#> <results.csv>
# One measured run of one app on a physical iPhone over USB: relaunch it, then
# make one Instruments recording through 20s idle, 8 swipes that move nothing
# (the tool's own cost), the same scripted swipes as measure.sh down the list
# and back up, and 16 screen changes. Appends one row to each of three files:
# <results>.csv (frames while scrolling), <results>-cpu.csv (CPU and memory)
# and <results>-nav.csv (frames while navigating).
# Env: PHONE_UDID (required: the phone's UDID), plus agent-device's
# runner signing (AGENT_DEVICE_IOS_TEAM_ID, AGENT_DEVICE_IOS_BUNDLE_ID).
set -euo pipefail
APP=$1; RUN=$2; OUT=$3
PHONE=${PHONE_UDID:?set PHONE_UDID to the UDID of the phone, from xcrun xctrace list devices}
IDLE_SECONDS=20 # four 5s feed ticks
SWIPES=8        # each way
# agent-device reads the whole accessibility tree before every swipe, which
# blocks the app's main thread for about half a second on a phone. The pause
# lets each fling come to rest first, so that read never lands on moving frames.
PAUSE_MS=3500
HERE=$(cd "$(dirname "$0")" && pwd)

case $APP in
  rn) ID=com.arberhh.sensordashboard; PROCESS="SensorDashboard" ;;
  exact) ID=com.arberhh.sensordashboard.exact; PROCESS="Exact SensorDashboard" ;;
  nitro) ID=com.arberhh.sensordashboard.nitro; PROCESS="NitroUI" ;;
  *) echo "rn, exact or nitro" >&2; exit 1 ;;
esac

ad() { agent-device "$@" --session sensor-measure --platform ios --udid "$PHONE" --json; }
now() { python3 -c "import time; print(time.time())"; }

TRACE=$(mktemp -d)/$APP-$RUN.trace
LOG=$TRACE.log

ad open "$ID" --relaunch >/dev/null
sleep 3 # first render and layout settle

# Release builds can't be attached to, so record every process and keep only
# the app's rows when reading the trace. Only the three instruments that are
# read: the Animation Hitches template also samples every thread, and saving
# that took three minutes a run.
xcrun xctrace record --template Blank --instrument Hitches --instrument Display \
  --instrument "Activity Monitor" --device "$PHONE" --all-processes \
  --output "$TRACE" --no-prompt >"$LOG" 2>&1 &
RECORDER=$!
# A run that fails must not leave its recorder behind: it keeps the phone's
# profiling lock, and every later recording fails with "could not lock kperf".
trap '[ -z "$RECORDER" ] || kill -TERM "$RECORDER" 2>/dev/null || true' EXIT
until grep -q "Ctrl-C to stop" "$LOG"; do
  kill -0 "$RECORDER" 2>/dev/null || { cat "$LOG" >&2; exit 1; }
  sleep 0.5
done
sleep 3 # the recording starts a moment after the prompt, and samples CPU once a second

T_IDLE=$(now); sleep "$IDLE_SECONDS"
# Sideways swipes across the header move nothing in any app, so they cost
# only agent-device's accessibility read: the tool's share to subtract. Half as
# many as the scroll has, to keep the run short; sysmon.py doubles their cost.
T_TOOL=$(now)
ad swipe 150 90 250 90 --count "$SWIPES" --pause-ms "$PAUSE_MS" --no-post-gesture-stabilization >/dev/null
sleep 3.5
T_SCROLL=$(now)
ad swipe 200 650 200 250 --count "$SWIPES" --pause-ms "$PAUSE_MS" --no-post-gesture-stabilization >/dev/null
sleep 3.5 # the last fling down comes to rest
ad swipe 200 250 200 650 --count "$SWIPES" --pause-ms "$PAUSE_MS" --no-post-gesture-stabilization >/dev/null
sleep 3.5
T_NAV=$(now)
# Open the first row's detail screen and go back, SWIPES times: the same
# number of transitions as the scroll has swipes. Plain taps by position,
# because agent-device's own back reads the screen again while it animates.
for _ in $(seq 1 "$SWIPES"); do
  ad press 200 330 >/dev/null; sleep 3.5 # the first row
  ad press 37 85 >/dev/null; sleep 3.5   # the back button, same place in every app
done
T_END=$(now)

kill -INT "$RECORDER" || { cat "$LOG" >&2; exit 1; } # it died early: show why
wait "$RECORDER" || true
RECORDER=
ad close >/dev/null

# The three reads of the trace run side by side: one after another they took 22s.
python3 "$HERE/hitches.py" "$TRACE" "$PROCESS" "$T_SCROLL" "$T_NAV" >"$TRACE.scroll" & SCROLL=$!
python3 "$HERE/sysmon.py" "$TRACE" "$PROCESS" "$T_IDLE" "$T_TOOL" "$T_SCROLL" "$T_NAV" >"$TRACE.cpu" & CPU=$!
python3 "$HERE/hitches.py" "$TRACE" "$PROCESS" "$T_NAV" "$T_END" >"$TRACE.nav" & NAV=$!
READ=ok
wait "$SCROLL" || READ=failed; wait "$CPU" || READ=failed; wait "$NAV" || READ=failed
if [ "$READ" = failed ]; then # no row for this run; the recording stays for a second try
  echo "reading the trace failed; it is kept at $TRACE" >&2
  exit 1
fi

row() { # <file> <header> <values>
  [ -f "$1" ] || echo "app,run,$2" > "$1"
  echo "$APP,$RUN,$3" | tee -a "$1"
}
wall() { python3 -c "print(round($2 - $1, 2))"; }
FRAMES=moving_s,hitches,hitch_ms,longest_hitch_ms,hitch_ms_per_s,fps_mean,fps_max
row "$OUT" "scroll_wall_s,$FRAMES" "$(wall "$T_SCROLL" "$T_NAV"),$(cat "$TRACE.scroll")"
row "${OUT%.csv}-cpu.csv" \
  idle_cpu_s,phone_tool_cpu_s,phone_scroll_cpu_s,phone_scroll_net_cpu_s,tool_wall_s,scroll_wall_s,mem_launch_mb,mem_scroll_mb \
  "$(cat "$TRACE.cpu")"
row "${OUT%.csv}-nav.csv" "nav_wall_s,$FRAMES" "$(wall "$T_NAV" "$T_END"),$(cat "$TRACE.nav")"
rm -rf "$(dirname "$TRACE")"
