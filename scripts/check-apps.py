#!/usr/bin/env python3
"""Pre-deploy check for the phone apps.

For each app folder given (or every app folder when none are given):
  1. every inline <script> must parse (node --check), so a typo can't ship a blank app;
  2. the shared theme block must match shared/theme.css (apps synced by scripts/sync-theme.py).
Exits non-zero on the first problem list. Used by .github/workflows/check-apps.yml.
"""
import pathlib, re, subprocess, sys, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
APPS = ["out-the-door", "poland-lift", "charleston-life", "dads-bedtime-library",
        "bride-workout-plan", "mission-control", "katie-command-center", "family-tree"]
THEME_SYNCED = [a for a in APPS if a != "mission-control"]  # Mission Control is the reference, not synced

def theme_block(text):
    m = re.search(r"/\*theme:start\*/(.*?)/\*theme:end\*/", text, re.S)
    return m.group(1).strip() if m else None

def main(apps):
    problems = []
    shared = (ROOT / "shared/theme.css").read_text()
    shared_block = theme_block(shared) or shared.strip()
    for app in apps:
        html_path = ROOT / app / "index.html"
        if not html_path.exists():
            problems.append(f"{app}: index.html missing")
            continue
        html = html_path.read_text()
        for i, (attrs, code) in enumerate(re.findall(r"<script(?![^>]*\bsrc=)([^>]*)>(.*?)</script>", html, re.S)):
            if "json" in attrs or "module" in attrs or not code.strip():
                continue
            with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False) as f:
                f.write(code)
            r = subprocess.run(["node", "--check", f.name], capture_output=True, text=True)
            if r.returncode:
                problems.append(f"{app}: inline script {i} does not parse:\n{r.stderr.strip()[:600]}")
        if app in THEME_SYNCED:
            block = theme_block(html)
            if block is not None and shared_block not in block and block not in shared_block:
                problems.append(f"{app}: shared theme block differs from shared/theme.css (run scripts/sync-theme.py)")
    for p in problems:
        print("::error::" + p.replace("\n", "%0A"))
    print(f"Checked {len(apps)} app(s): {'OK' if not problems else str(len(problems)) + ' problem(s)'}")
    return 1 if problems else 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1:] or APPS))
