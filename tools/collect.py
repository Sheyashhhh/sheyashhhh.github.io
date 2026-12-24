"""Copies the few numbers the site draws out of each project's own results file."""
import json
from pathlib import Path
P = Path(__file__).resolve().parents[2]
load = lambda p: json.loads((P / p / "results" / "results.json").read_text(encoding="utf-8"))
q, f, c, l = load("first-guess"), load("forget-me")["one"], load("settle-or-sue"), load("late-by-design")
out = {"quakes": q["points"], "gone": f,
       "court": {"india": [[round(v * 1000, 1) for v in c["india"]["open"]], c["india"]["tail"]], "places": [[d["state"], d["name"], d["open"], d["tail"]] for d in sorted(c["districts"], key=lambda d: (d["state"], d["name"]))]},
       "slips": [[r, s] for _, r, s in l["slips"] if r and -1500 < s < 3700]}
(P / "website/data.json").write_text(json.dumps(out, separators=(",", ":")))
print({a: len(b) for a, b in out.items()})
