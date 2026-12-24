"""Copies the few numbers the site draws out of each project's own results file."""
import json
from pathlib import Path
P = Path(__file__).resolve().parents[2]
load = lambda p: json.loads((P / p / "results" / "results.json").read_text(encoding="utf-8"))
f, c, m, i = load("forget-me")["one"], load("settle-or-sue"), load("moving-deadline"), load("ipo-money")["after_a_year"]
done = lambda k: [round(i[k]["kept"] * i[k]["promises"]), i[k]["promises"]]
out = {"gone": f,
       "court": {"india": [[round(v * 1000, 1) for v in c["india"]["open"]], c["india"]["tail"]], "places": [[d["state"], d["name"], d["open"], d["tail"]] for d in sorted(c["districts"], key=lambda d: (d["state"], d["name"]))]},
       "ipo": {"Repaying loans": done("repaying loans"), "Buildings and equipment": done("building and equipment")},
       "wait": {"now": m["now"], "dots": [[to, real] for _, to, real in m["dots"]]}}
(P / "website/data.json").write_text(json.dumps(out, separators=(",", ":")))
print({a: len(b) for a, b in out.items()})
