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


def verify_kaykit():
    root = ROOT / "models" / "kaykit-city"
    pack = json.loads((root / "catalog.json").read_text(encoding="utf-8"))
    require(pack["license"] == "CC0-1.0", "Unexpected KayKit license")
    def checked(name, blob):
        p = (root / name).resolve()
        require(p.parent == root.resolve(), "Unsafe KayKit path")
        data = p.read_bytes()
        require(hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest() == blob, f"KayKit source mismatch: {name}")
        return p, data
    license_path, license_data = checked(pack["license_file"]["path"], pack["license_file"]["git_blob"])
    require(b"CC0" in license_data, "Missing KayKit CC0 notice")
    tex, data = checked(pack["texture"]["path"], pack["texture"]["git_blob"])
    require(data.startswith(b"\x89PNG\r\n\x1a\n") and len(data) == pack["texture"]["bytes"], "Invalid atlas")
    records = []
    for row in pack["models"]:
        path, gltf = checked(row["path"], row["git_blob"])
        buf, binary = checked(row["buffer"], row["buffer_git_blob"])
        j = json.loads(gltf)
        require(j["asset"]["version"] == "2.0", "Invalid glTF version")
        require(j["buffers"] == [{"byteLength": len(binary), "uri": row["buffer"]}], "Unexpected buffer dependency")
        require(all(i.get("uri") == pack["texture"]["path"] for i in j.get("images", [])), "Unexpected texture dependency")
        require(len(gltf) + len(binary) == row["bytes"], "Model byte mismatch")
        triangles = sum(j["accessors"][p["indices"]]["count"] // 3 for m in j["meshes"] for p in m["primitives"])
        require(triangles == row["triangles"], "Triangle count mismatch")
        records.append(dict(id=row["id"], path=path.relative_to(ROOT).as_posix(), buffer=buf.relative_to(ROOT).as_posix(), bytes=row["bytes"], triangles=triangles, source_dimensions=row["source_dimensions"], sha256=hashlib.sha256(gltf).hexdigest(), buffer_sha256=hashlib.sha256(binary).hexdigest(), license=pack["license"], author=pack["author"], source_repo=pack["source"], source_revision=pack["revision"], placement_status=row["placement_status"]))
    return dict(count=len(records), bytes=sum(r["bytes"] for r in records)+len(data), shared_texture_sha256=hashlib.sha256(data).hexdigest(), assets=records)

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
    require(sum(e["category"] == "nature" for e in entries if "category" in e) == 21,
            "Unexpected nature pack count")
    kaykit = verify_kaykit()
    report = dict(version=1, count=len(entries), bytes=sum(e["bytes"] for e in entries),
                  assets=entries, additional_packs={"kaykit-city": kaykit}, total_model_and_asset_count=len(entries)+kaykit["count"])
    (ROOT / "assets-manifest.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Validated {report['count']} existing assets and {kaykit['count']} additional KayKit models")

if __name__ == "__main__":
    main()
