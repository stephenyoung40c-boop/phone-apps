#!/usr/bin/env python3
"""Copy shared/theme.css into every app between /*theme:start*/ and /*theme:end*/.
Run from the repo root after editing shared/theme.css, then commit.
Usage: python3 scripts/sync-theme.py [--check]"""
import pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
theme = (root / "shared/theme.css").read_text().strip()
pat = re.compile(r"/\*theme:start\*/.*?/\*theme:end\*/", re.S)
block = "/*theme:start*/\n" + theme + "\n/*theme:end*/"
stale = []
for f in sorted(root.glob("*/index.html")):
    s = f.read_text()
    if "/*theme:start*/" not in s:
        continue
    new = pat.sub(lambda m: block, s, count=1)
    if new != s:
        stale.append(f.parent.name)
        if "--check" not in sys.argv:
            f.write_text(new)
print(("out of date: " if "--check" in sys.argv else "updated: ") + (", ".join(stale) or "none"))
sys.exit(1 if stale and "--check" in sys.argv else 0)
