"""Validate imported model packs and write a reproducible inventory; no network."""
import hashlib
import json
import pathlib
import struct

ROOT = pathlib.Path(__file__).resolve().parents[1]
BASE = ROOT / "models" / "cc0"
SOURCE = "https://github.com/yj-yu/gwanak-rpg"
REVISION = "c05f8fa18b6cc40a4de97478af67764eea96685e"

def require(condition, message):
    if not condition:
        raise ValueError(message)

def record(path, license_id, **metadata):
    data = path.read_bytes()
    require(len(data) > 0, f"Empty: {path}")
    return dict(path=path.relative_to(ROOT).as_posix(), bytes=len(data),
                sha256=hashlib.sha256(data).hexdigest(), license=license_id,
                source_repo=SOURCE, source_revision=REVISION, **metadata)

def main():
    catalog = json.loads((BASE / "library.json").read_text(encoding="utf-8"))
    require(catalog["version"] == 1, "Unexpected catalog version")
    require(len(catalog["items"]) == 37, "Pinned CC0 library must have 37 items")
    require((BASE / "CREDITS.txt").is_file(), "Missing credits")
    entries = []
    for key, item in sorted(catalog["items"].items()):
        require(item["license"] == "CC0-1.0", f"Unapproved license: {key}")
        path = (BASE / item["file"]).resolve()
        require(path.is_relative_to(BASE.resolve()), f"Invalid path: {key}")
        require(path.suffix.lower() == ".glb", f"Invalid format: {key}")
        data = path.read_bytes()
        require(len(data) >= 12 and data[:4] == b"glTF", f"Invalid GLB: {key}")
        version, length = struct.unpack_from("<II", data, 4)
        require(version == 2 and length == len(data) == item["bytes"],
                f"Invalid GLB length/version: {key}")
        entries.append(record(path, item["license"], id=key,
                              author=item["author"], source_url=item["url"],
                              category=item["cat"], triangles=item["tris"],
                              size_m=item["size"]))
    for filename in ("basketball.json", "net.png"):
        path = BASE / filename
        entries.append(record(path, "CC0-1.0", credits="models/cc0/CREDITS.txt"))
    kenney = ROOT / "models" / "kenney"
    for category, license_file in (("city", "License-city-kit-roads.txt"),
                                  ("nature", "License-nature-kit.txt")):
        require("CC0" in (kenney / license_file).read_text(encoding="utf-8"),
                f"Missing CC0 statement: {license_file}")
        for path in sorted((kenney / category).glob("*.json")):
            json.loads(path.read_text(encoding="utf-8"))
            entries.append(record(path, "CC0-1.0", author="Kenney",
                                  source_url="https://kenney.nl/assets",
                                  credits=f"models/kenney/{license_file}",
                                  category=category))
    require(sum(e["category"] == "city" for e in entries if "category" in e) == 7,
            "Unexpected city pack count")
    require(sum(e["category"] == "nature" for e in entries if "category" in e) == 22,
            "Unexpected nature pack count")
    report = dict(version=1, count=len(entries), bytes=sum(e["bytes"] for e in entries),
                  assets=entries)
    (ROOT / "assets-manifest.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Validated {report['count']} assets, {report['bytes']} bytes")

if __name__ == "__main__":
    main()
