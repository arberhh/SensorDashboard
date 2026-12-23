#!/bin/bash
# usage: run.sh [runs] [out-dir]   (default: 3 runs, measure-output/)
# Alternates the apps so drift on the machine (heat, background work) lands
# on all of them, then prints the per-app medians.
# APPS picks the builds, e.g. APPS="rn nitro" (default: all three).
set -euo pipefail
RUNS=${1:-3}; DIR=${2:-measure-output}
HERE=$(cd "$(dirname "$0")" && pwd)
# TARGET=phone measures on the iPhone instead, about 5 minutes a run: frames
# while scrolling, CPU and memory, and frames while navigating, in three files.
case ${TARGET:-simulator} in
  simulator) MEASURE=measure.sh ;;
  phone) MEASURE=measure-phone.sh ;;
  *) echo "TARGET is simulator or phone" >&2; exit 1 ;;
esac

IDS="com.arberhh.sensordashboard com.arberhh.sensordashboard.exact com.arberhh.sensordashboard.nitro"
# PHONE_APPS=<dir> puts one build at a time on the phone, from <dir>/<app>.app,
# before each of its runs. A free Apple account holds three sideloaded apps and
# the swipe tool's runner is one of them, so not every build fits at once.
# Returns 1 on failure by hand: set -e is off in a function called from an if.
install_only() {
  local id
  for id in $IDS; do
    xcrun devicectl device uninstall app --device "$PHONE_UDID" "$id" >/dev/null 2>&1 || true
  done
  xcrun devicectl device install app --device "$PHONE_UDID" "$PHONE_APPS/$1.app" >/dev/null || return 1
  case $1 in
    rn) id=com.arberhh.sensordashboard ;;
    exact) id=com.arberhh.sensordashboard.exact ;;
    nitro) id=com.arberhh.sensordashboard.nitro ;;
  esac
  # The first launch after an install does one-off work; keep it out of the run.
  xcrun devicectl device process launch --device "$PHONE_UDID" "$id" >/dev/null || return 1
  sleep 8
}

mkdir -p "$DIR"
OUT=$DIR/results-${TARGET:-simulator}-$(date +%Y%m%d-%H%M%S).csv
for run in $(seq 1 "$RUNS"); do
  for app in ${APPS:-rn exact nitro}; do
    # One failed install or run leaves its row out; the session goes on.
    if [ -n "${PHONE_APPS:-}" ] && ! install_only "$app"; then
      echo "run $run of $app skipped: it did not install or launch" >&2
      continue
    fi
    "$HERE/$MEASURE" "$app" "$run" "$OUT" || echo "run $run of $app failed" >&2
  done
done
for csv in "$OUT" "${OUT%.csv}-cpu.csv" "${OUT%.csv}-nav.csv"; do
  [ ! -f "$csv" ] || python3 "$HERE/summarize.py" "$csv"
done
