#!/usr/bin/env python3
"""usage: app-size.py <app>=<path to .app> [...]   e.g. rn=build/SensorDashboard.app

Prints three sizes per build, in MB: the .app as built, the same with local
symbols stripped from every Mach-O binary (`strip -x`, as an App Store build
would), and that stripped .app zipped. Zipped is closer to a download, but the
App Store thins and compresses the app its own way, so it is not the store size.
"""
import io
import os
import shutil
import subprocess
import sys
import tempfile
import zipfile

MACH_O = {b"\xcf\xfa\xed\xfe", b"\xca\xfe\xba\xbe"}  # 64-bit and universal


def files(app):
    for root, _, names in os.walk(app):
        for name in names:
            path = os.path.join(root, name)
            if not os.path.islink(path):
                yield path


def size(app):
    return sum(os.path.getsize(p) for p in files(app))


def is_mach_o(path):
    with open(path, "rb") as f:
        return f.read(4) in MACH_O


def zipped(app):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for p in files(app):
            z.write(p, os.path.relpath(p, app))
    return len(buf.getvalue())


print("app,built_mb,stripped_mb,stripped_zipped_mb")
for arg in sys.argv[1:]:
    name, app = arg.split("=", 1)
    with tempfile.TemporaryDirectory() as tmp:
        copy = os.path.join(tmp, os.path.basename(app))
        shutil.copytree(app, copy, symlinks=True)
        for p in files(copy):
            if is_mach_o(p):
                # Stripping invalidates the signature; the copy is only measured.
                subprocess.run(["xcrun", "strip", "-x", p], check=True, capture_output=True)
        mb = lambda b: f"{b / 1e6:.1f}"
        print(f"{name},{mb(size(app))},{mb(size(copy))},{mb(zipped(copy))}")
