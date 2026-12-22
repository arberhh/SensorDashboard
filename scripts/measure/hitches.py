"""usage: hitches.py <trace> <process name> <t_start> <t_end>
Reads the Hitches and Display instruments of a trace and prints, for one
process and for the part of the recording between the two times (epoch seconds):
moving_s,hitches,hitch_ms,longest_hitch_ms,hitch_ms_per_s,fps_mean,fps_max
"""
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
from datetime import datetime

trace, process = sys.argv[1], sys.argv[2]
t_start, t_end = float(sys.argv[3]), float(sys.argv[4])


def export(*args):
    return ET.fromstring(subprocess.run(
        ["xcrun", "xctrace", "export", "--input", trace, *args],
        capture_output=True, text=True, check=True,
    ).stdout)


# Rows carry nanoseconds since the recording started.
recording = datetime.fromisoformat(export("--toc").find(".//start-date").text).timestamp()


def table(schema):
    """The rows of a table that start between the two times."""
    root = export("--xpath", f'/trace-toc/run[@number="1"]/data/table[@schema="{schema}"]')
    columns = [col.findtext("mnemonic") for col in root.iter("col")]
    # xctrace writes a repeated value once and points back at it with ref=.
    seen = {}
    rows = []
    for row in root.iter("row"):
        values = {}
        for column, cell in zip(columns, list(row)):
            if "ref" in cell.attrib:
                cell = seen[cell.attrib["ref"]]
            elif "id" in cell.attrib:
                seen[cell.attrib["id"]] = cell
            values[column] = cell
        if t_start <= recording + int(values["start"].text) / 1e9 < t_end:
            rows.append(values)
    return rows


hitches = [
    int(row["duration"].text) / 1e6
    for row in table("hitches")
    if re.sub(r" \(\d+\)$", "", row["process"].attrib.get("fmt", "")) == process
]
# Seconds with no new frame are the list at rest between swipes, so the hitch
# rate and the mean frame rate are taken over the seconds that showed a frame.
fps = [int(row["count"].text) for row in table("displayed-surfaces-per-second")]
moving = [count for count in fps if count > 0]
seconds = max(len(moving), 1)

print(
    f"{len(moving)},{len(hitches)},{sum(hitches):.1f},{max(hitches, default=0):.1f},"
    f"{sum(hitches) / seconds:.2f},{sum(moving) / seconds:.1f},{max(fps, default=0)}"
)
