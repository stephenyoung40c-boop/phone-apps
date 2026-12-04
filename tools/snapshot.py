"""Download each live app exactly as the phone receives it into <app>/.
Usage: python tools/snapshot.py  (run by .github/workflows/snapshot.yml)"""
import re, sys, pathlib, urllib.request, urllib.parse

APPS = {  # folder -> stable production domain (never a deploy-hash URL)
    "out-the-door": "https://out-the-door-omega.vercel.app",
    "poland-lift": "https://poland-lift.vercel.app",
    "charleston-life": "https://charleston-life.vercel.app",
    "dads-bedtime-library": "https://dads-bedtime-library.vercel.app",
    "wifey-workout-plan": "https://wifey-workout-plan.vercel.app",
}
BASE = ["/", "/sw.js", "/manifest.webmanifest", "/robots.txt"]
REF = re.compile(r"""["'(](/?[A-Za-z0-9_\-./]+\.(?:png|jpg|jpeg|svg|ico|json|webmanifest|js|css|txt|webp))["')?#]""")

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "phone-apps-snapshot"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()

ok = True
for folder, origin in APPS.items():
    out = pathlib.Path(folder); out.mkdir(exist_ok=True)
    seen, queue = set(), list(BASE)
    while queue:
        path = queue.pop(0)
        if path in seen: continue
        seen.add(path)
        try:
            data = get(origin + path)
        except Exception as e:
            print(f"skip {folder}{path}: {e}"); continue
        dest = out / ("index.html" if path == "/" else path.lstrip("/"))
        dest.parent.mkdir(parents=True, exist_ok=True); dest.write_bytes(data)
        print(f"saved {dest} ({len(data)} bytes)")
        if dest.suffix in (".html", ".js", ".webmanifest", ".json", ".css"):
            for ref in REF.findall(data.decode("utf-8", "ignore")):
                if ref.startswith("//"): continue
                p = urllib.parse.urljoin(path, ref)
                if p not in seen and not p.startswith("/api/"): queue.append(p)
    if not (out / "index.html").exists():
        print(f"ERROR: no index.html for {folder}"); ok = False
sys.exit(0 if ok else 1)
