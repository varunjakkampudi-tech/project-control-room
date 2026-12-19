#!/usr/bin/env python3
"""Validate control-room data, local links and secret safety."""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
errors = []

data = json.loads((ROOT / "data/projects.json").read_text())
projects = data.get("projects", [])
if len(projects) != 9:
    errors.append(f"expected 9 projects, got {len(projects)}")
if not data.get("updated_at_ist"):
    errors.append("updated_at_ist missing")

for p in projects:
    for field in ("name", "status", "domain", "pending", "testPack", "envTemplate"):
        if not p.get(field):
            errors.append(f"{p.get('name')}: missing {field}")
    for field in ("previous", "latest"):
        v = p.get(field)
        if v is not None and not (isinstance(v, (int, float)) and 0 <= v <= 100):
            errors.append(f"{p['name']}: {field}={v} out of range")
    for field in ("testPack", "envTemplate"):
        if p.get(field) and not (ROOT / p[field]).is_file():
            errors.append(f"{p['name']}: {field} file missing: {p[field]}")

# Env templates must contain key names only (blank values).
for f in (ROOT / "env-templates").glob("*.env.example"):
    for line in f.read_text().splitlines():
        line = line.strip()
        if line and not line.startswith("#"):
            if not re.fullmatch(r"[A-Z][A-Z0-9_]*=", line):
                errors.append(f"{f.name}: non-blank or malformed line: {line[:40]}")

# Secret-pattern scan over text files.
patterns = [r"re_[A-Za-z0-9]{16,}", r"sk-[A-Za-z0-9]{16,}", r"ghp_[A-Za-z0-9]{20,}",
            r"AKIA[0-9A-Z]{16}", r"-----BEGIN [A-Z ]*PRIVATE KEY-----"]
for f in ROOT.rglob("*"):
    if f.is_file() and f.suffix in {".md", ".json", ".html", ".js", ".css", ".py", ".example", ".yml"}:
        text = f.read_text(errors="ignore")
        for pat in patterns:
            if re.search(pat, text):
                errors.append(f"possible secret pattern in {f.relative_to(ROOT)}")

assert all("needsAction" in p for p in projects), "needsAction missing"
assert sum(1 for p in projects if isinstance(p.get("latest"),(int,float)))==8, "scored count"
# browser checks: controls present, no nested-interactive card role
html=(ROOT/"index.html").read_text(); js=(ROOT/"assets/app.js").read_text()
for token in ["search","project-grid","detail-overlay","bottom-nav"]:
    if token not in html: errors.append(f"missing control {token}")
if 'role="button"' in js: errors.append("nested interactive card role")
for token in ["needsAction","aria-pressed","data-detail"]:
    if token not in js: errors.append(f"missing behaviour {token}")
import subprocess
r=subprocess.run(["node","tests/browser-check.mjs"],capture_output=True,text=True)
if r.returncode: errors.append("browser-check: "+r.stdout+r.stderr)
if errors:
    print("FAIL")
    for e in errors: print(" -", e)
    sys.exit(1)
print(f"PASS: {len(projects)} projects, links OK, env templates blank, no secret patterns")
