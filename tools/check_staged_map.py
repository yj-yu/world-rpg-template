"""Check city-engine map output before it can be used in a candidate runtime.

This is a staging check, not browser QA or a claim of survey accuracy.
"""
import argparse
import collections
import json
import math
from pathlib import Path

def check(stage):
    stage = Path(stage)
    def read(path):
        return json.loads((stage / path).read_text(encoding="utf-8"))
    world = read("world.json")
    dem = read("data/dem-provenance.json")
    data = read("campus.json")
    if data["origin"] != world["origin"] or data["site"] != world["name"]["ko"]:
        raise ValueError("Map identity mismatch")
    if dem["status"] != "complete" or dem["bbox"] != world["bbox"] or not dem["tiles"]:
        raise ValueError("DEM coverage not established")
    classification = read("data/city-classification.json")
    if classification["buildings"] != len(data["b"]) or classification["status"] != "classified-staging-only":
        raise ValueError("City classification mismatch")
    hm = data["hm"]
    if hm["n"] < 2 or len(hm["v"]) != hm["n"] ** 2:
        raise ValueError("Invalid DEM grid")
    if not all(isinstance(v, (int, float)) and math.isfinite(v) for v in hm["v"]):
        raise ValueError("Invalid elevations")
    lo, hi = min(hm["v"]), max(hm["v"])
    if hi <= lo:
        raise ValueError("Unexpected constant terrain; investigate")
    def point(p):
        return len(p) == 2 and all(isinstance(v, (int, float)) and math.isfinite(v) for v in p)
    if not data["b"] or not data["r"]:
        raise ValueError("Empty geometry")
    for b in data["b"]:
        if len(b["p"]) < 3 or not all(point(p) for p in b["p"]) or not point(b["c"]):
            raise ValueError("Invalid building polygon")
        if not (0 < b["h"] <= 1000):
            raise ValueError("Invalid building height")
        if b.get("hs") not in ("height", "levels", "default"):
            raise ValueError("Missing height provenance")
        if b.get("k") == "lecture" or not b.get("city_evidence"):
            raise ValueError("Legacy school class or missing city evidence")
        if b["hs"] == "default" and b["city_evidence"]["height_basis"] != "illustrative-default":
            raise ValueError("Default height mislabeled")
    road_evidence = read("data/road-evidence.json")
    if road_evidence["roads"] != len(data["r"]) or road_evidence["status"] != "road-evidence-only":
        raise ValueError("Road evidence coverage mismatch")
    counts = collections.Counter()
    for r in data["r"]:
        ev = r.get("road_evidence", {})
        status = ev.get("status")
        if status not in ("exact-geometry", "ambiguous", "unmatched", "incomplete-source"):
            raise ValueError("Invalid road evidence status")
        if status == "exact-geometry":
            if not ev.get("osm_way") or not isinstance(ev.get("tags"), dict):
                raise ValueError("Missing exact way evidence")
        elif "osm_way" in ev or "tags" in ev:
            raise ValueError("Unresolved road must not claim an OSM way")
        counts[status] += 1
        if len(r["p"]) < 2 or not all(point(p) for p in r["p"]):
            raise ValueError("Invalid road geometry")
    if dict(counts) != road_evidence["matches"] or not counts["exact-geometry"]:
        raise ValueError("Road evidence counts do not reconcile")
    result = {"status":"staged-map-only","world":world["id"],
              "buildings":len(data["b"]),"roads":len(data["r"]),
              "areas":len(data["a"]),"poi":len(data["poi"]),
              "elevation_m":{"min":lo,"max":hi,"grid":hm["n"]},
              "height_source":dict(collections.Counter(b["hs"] for b in data["b"])),
              "city_kind":dict(collections.Counter(b["k"] for b in data["b"])),
              "classification":classification,
              "road_evidence":road_evidence,
              "limitations":["City classes come from OSM tags; unknown footprints remain generic. Heights are not independently surveyed.",
                             "Bridge layers, relation inner rings and public-road spawn require separate checks.",
                             "No browser, asset placement, multiplayer or deployment verification."]}
    (stage/"data/map-validation.json").write_text(json.dumps(result,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(result,indent=2))
if __name__ == "__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("stage")
    check(p.parse_args().stage)
