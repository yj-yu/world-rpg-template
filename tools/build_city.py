"""Assemble an independent city runtime from a validated staged map and the pinned public engine."""
import argparse, hashlib, json, math, shutil
from pathlib import Path
import xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parents[1]
MODULES=("three.min.js","i18n.js","world.js","player.js","school-routes.js","campus-perf.js","campus-clock.js","campus-weather.js","campus-sky.js","campus-nature.js","campus-wind.js","campus-lamps.js")
COLORS={"apartments":["#ddd3be","#d6dce0","#c9b8a5"],"residential":["#ded1b9","#d2c1b0"],"house":["#c9af96","#d4c8b4"],"commercial":["#aeb9bf","#d6d1c4"],"education":["#d1bcb1","#c1c5ca"],"civic":["#d6dadc","#bfb8aa"],"hospital":["#d9e0df"],"religious":["#b9a79a"],"industrial":["#b9c0c3"],"garage":["#bdb8ad"]}
def inside(p,poly):
    x,z=p;v=False
    for a,b in zip(poly,poly[1:]+poly[:1]):
        if (a[1]>z)!=(b[1]>z) and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]:v=not v
    return v
def distance(p,a,b):
    dx,dz=b[0]-a[0],b[1]-a[1];t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz or 1)))
    return math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t)
def dump(path,obj):
    path.write_text(json.dumps(obj,ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf-8")
def build(stage,out):
    stage,out=Path(stage),Path(out)
    if out.exists():raise FileExistsError("Use a fresh output directory")
    world=json.loads((stage/"world.json").read_text())
    data=json.loads((stage/"campus.json").read_text())
    places=json.loads((stage/"data/places.json").read_text())
    dem=json.loads((stage/"data/dem-provenance.json").read_text())
    if dem.get("status")!="complete" or not data["b"] or len(data["hm"]["v"])!=data["hm"]["n"]**2 or max(data["hm"]["v"])<=min(data["hm"]["v"]):raise ValueError("Real, validated terrain required")
    lon,lat=world["origin"];kx=111320*math.cos(math.radians(lat));ky=110574
    def project(p):return [round((p[0]-lon)*kx,1),round(-(p[1]-lat)*ky,1)]
    # Keep source geometry and height evidence; palette is only an artistic default.
    for i,b in enumerate(data["b"]):
        if not b.get("city_evidence") or b["k"]=="lecture":raise ValueError("City classification required")
        if not b.get("col") and b["k"] in COLORS:b["col"]=COLORS[b["k"]][i%len(COLORS[b["k"]])]
    data["worldType"]=world["type"]
    outer=stage/"data/surrounding-terrain.json"
    if not outer.is_file():raise ValueError("Real surrounding DEM required")
    data["surroundingTerrain"]=json.loads(outer.read_text())
    shops=json.loads((stage/"data/shops.json").read_text(encoding="utf-8"))
    if shops["report"]["total"]!=len(shops["shops"]):raise ValueError("Shop report mismatch")
    data["cityShops"]=shops["shops"]
    if not all("road_profile" in r for r in data["r"]):raise ValueError("Run road_profile before city assembly")
    data["campus"]=[]
    bounds=data["bounds"];polys=[b["p"] for b in data["b"]]+[a["p"] for a in data["a"] if a["t"] in ("water","basin","reservoir","swimming_pool")]
    boxes=[(min(q[0] for q in p)-1,min(q[1] for q in p)-1,max(q[0] for q in p)+1,max(q[1] for q in p)+1,p) for p in polys if len(p)>=3]
    def safe(p):
        x,z=p
        if not(bounds[0]+3<x<bounds[2]-3 and bounds[1]+3<z<bounds[3]-3):return False
        return not any(a<=x<=c and b<=z<=d and (inside(p,poly) or min(distance(p,u,v) for u,v in zip(poly,poly[1:]+poly[:1]))<1) for a,b,c,d,poly in boxes)
    # Select a spawn only on source-tagged pedestrian-accessible roads, never a private driveway.
    nodes={};ways={}
    for file in sorted((stage/"data/raw/osm").glob("*.osm")):
        root=ET.parse(file).getroot()
        nodes.update({n.get("id"):project([float(n.get("lon")),float(n.get("lat"))]) for n in root.findall("node")})
        ways.update({w.get("id"):([n.get("ref") for n in w.findall("nd")],{t.get("k"):t.get("v") for t in w.findall("tag")}) for w in root.findall("way")})
    candidates=[]
    for wid,(ids,tags) in ways.items():
        if tags.get("highway") not in ("footway","pedestrian","path","residential","living_street","unclassified"):continue
        if tags.get("access") in ("private","no","customers","destination","permit") or tags.get("foot") in ("no","private") or tags.get("service")=="driveway" or tags.get("tunnel")=="yes" or tags.get("bridge")=="yes":continue
        for a,b in zip(ids,ids[1:]):
            if a not in nodes or b not in nodes:continue
            p,q=nodes[a],nodes[b]
            n=max(1,math.ceil(math.dist(p,q)/8))
            for j in range(n):
                t=(j+.5)/n;point=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
                candidates.append((point,wid,math.atan2(q[0]-p[0],q[1]-p[1])))
    target=project(next((p["coordinates"] for p in places["places"] if p.get("id")=="manggol-park" and p.get("coordinates")),world["origin"]))
    spawn=next((c for c in sorted(candidates,key=lambda c:math.dist(c[0],target)) if safe(c[0])),None)
    if not spawn:raise ValueError("No safe mapped spawn")
    for p in places["places"]:
        if p.get("coordinates"):p["local"]=project(p["coordinates"])
    out.mkdir(parents=True)
    for name in MODULES:shutil.copy2(ROOT/"upstream"/name,out/name)
    for path in (ROOT/"city").iterdir():
        if path.is_file() and not path.name.endswith(".inc.js"):shutil.copy2(path,out/path.name)
    # Small, fail-closed copy-time adapter; upstream files remain untouched.
    player=out/"player.js"
    raw=player.read_bytes()
    # Fail closed on upstream changes; this is a staged visual adapter, not a new engine pin.
    if hashlib.sha1(b"blob "+str(len(raw)).encode("ascii")+b"\0"+raw).hexdigest()!="21472abe380ff9cd31e35fbc90d19d44f57a149a":
        raise ValueError("Review WORLD avatar adapter for changed upstream player")
    s=raw.decode("utf-8")
    rig_start="    // All geometry is generated locally, with no downloaded assets."
    rig_end="    // 시작 자리와 바라보는 쪽은 school.js"
    if s.count(rig_start)!=1 or s.count(rig_end)!=1 or s.index(rig_start)>=s.index(rig_end):
        raise ValueError("Upstream avatar block changed")
    s=s[:s.index(rig_start)]+(ROOT/"city/avatar-rig.inc.js").read_text(encoding="utf-8")+s[s.index(rig_end):]
    marker="const resetJump = () => { jumpHeight = 0; jumpVelocity = 0; };"
    if s.count(marker)!=1:raise ValueError("Upstream jump API changed")
    s=s.replace(marker,marker+"\n    P.cityJump=()=>{if(!P.jumping)jumpVelocity=5.2;};")
    player.write_text(s,encoding="utf-8")
    render=out/"world.js";s=render.read_text(encoding="utf-8")
    marker="(top - y0) / 3.8 * ws"
    if s.count(marker)!=1:raise ValueError("Upstream facade API changed")
    s=s.replace(marker,"(b.fl > 0 ? b.fl : (top - y0) / 3.8) * ws")
    # Single pavement texture and consistent DEM triangle interpolation.
    start=s.index("    const RW = {")
    end=s.index("    const groundTex =",start)
    s=s[:start]+"    window.CityRoads.paint(g,D,TX,TZ,sx);\n"+s[end:]
    marker="HV[k] * (1 - fu) * (1 - fv) + HV[k + 1] * fu * (1 - fv) + HV[k + GN] * (1 - fu) * fv + HV[k + GN + 1] * fu * fv - BASE"
    if s.count(marker)!=1:raise ValueError("Upstream height interpolation changed")
    s=s.replace(marker,"(fu+fv<=1?HV[k]+(HV[k+1]-HV[k])*fu+(HV[k+GN]-HV[k])*fv:HV[k+GN+1]+(HV[k+GN]-HV[k+GN+1])*(1-fu)+(HV[k+1]-HV[k+GN+1])*(1-fv))-BASE")
    # Widen the useful view range; move the old flat far plane below all terrain.
    for old,new in [('new T.Fog(SKY, 250, MOBILE ? 900 : 1500)','new T.Fog(SKY, 420, MOBILE ? 3000 : 4400)'),('0.5, 4000','0.8, 7000'),('(Z0 + Z1) / 2); scene.add(far);','(Z0 + Z1) / 2); far.position.y=-300; scene.add(far);')]:
        if s.count(old)!=1:raise ValueError("Upstream terrain API changed: "+old)
        s=s.replace(old,new)
    render.write_text(s,encoding="utf-8")
    nature=out/"campus-nature.js";s=nature.read_text(encoding="utf-8")
    marker="let mtn = null;\n    {"
    if s.count(marker)!=1:raise ValueError("Upstream ridge API changed")
    s=s.replace(marker,"let mtn = null;\n    if (!K.D.surroundingTerrain) {")
    for old,new in [
        ("const w = RW[r.t]; if (!w || r.tu) continue;","const w = r.road_profile?.width_m ?? RW[r.t]; if (!w || r.tu || (r.road_profile && !r.road_profile.detail && r.road_profile.mode!==\"water\")) continue;"),
        ("(w + 1.6) * msx","(w + 1.6 + 2*Math.max(r.road_profile?.sidewalks?.left?.width_m||0,r.road_profile?.sidewalks?.right?.width_m||0)) * msx"),
        ("STREET.test(r.t) && !r.tu","STREET.test(r.t) && r.road_profile?.detail && !r.tu"),
        ("(RW[r.t] || 6) / 2 + 2.2","(r.road_profile?.width_m || RW[r.t] || 6) / 2 + Math.max(r.road_profile?.sidewalks?.left?.width_m||0,r.road_profile?.sidewalks?.right?.width_m||0) + 1.2")
    ]:
        if s.count(old)!=1:raise ValueError("Upstream nature road API changed: "+old)
        s=s.replace(old,new)
    nature.write_text(s,encoding="utf-8")
    route=out/"school-routes.js";s=route.read_text(encoding="utf-8")
    for old,new in [
        ("const w = WIDTH[r.t]; if (!w || r.tu) continue;","const w = r.road_profile?.width_m ?? WIDTH[r.t]; if (!w || r.tu || (r.road_profile && !r.road_profile.detail)) continue;"),
        ("LOOP_TYPES.test(r.t) && r.p.length > 1","LOOP_TYPES.test(r.t) && r.road_profile?.detail && r.p.length > 1")
    ]:
        if s.count(old)!=1:raise ValueError("Upstream route API changed: "+old)
        s=s.replace(old,new)
    route.write_text(s,encoding="utf-8")
    lamps=out/"campus-lamps.js";s=lamps.read_text(encoding="utf-8")
    for old,new in [
        ("if (!rx.test(r.t) || !r.p || r.p.length < 2) continue;","if (!rx.test(r.t) || !r.road_profile?.detail || !r.p || r.p.length < 2) continue;"),
        ("K.roadWidth && K.roadWidth(r.t) ? K.roadWidth(r.t) / 2 + 1.1 : r.t === \"service\" ? 3.2 : 5","r.road_profile.width_m/2+Math.max(r.road_profile.sidewalks.left.width_m,r.road_profile.sidewalks.right.width_m)+.55"),
        ("const cell = Math.round(x / 20)","if (!K.cityRoads.clear(x,z) || K.cityRoads.occupied(x,z,.3)) continue; const cell = Math.round(x / 20)"),
        ("if (fl.length) {","if (false && fl.length) {"),
        ("K.lamps = { count: spots.length, pools, halos };","K.lamps = { count: spots.length, pools, halos, spots };")
    ]:
        if s.count(old)!=1:raise ValueError("Upstream lamp API changed: "+old)
        s=s.replace(old,new)
    lamps.write_text(s,encoding="utf-8")
    clock=out/"campus-clock.js";s=clock.read_text(encoding="utf-8")
    for old,new in [("START=8*60+20","START=11*60"),("#b9d8ef","#c4dff2"),("#df9c78","#e9b99a"),("clamp(warm,0,1)*.72","clamp(warm,0,1)*.32"),("clamp(warm,0,1)*.65","clamp(warm,0,1)*.40")]:
        if s.count(old)!=1:raise ValueError("Upstream clock API changed: "+old)
        s=s.replace(old,new)
    clock.write_text(s,encoding="utf-8")
    school={"id":world["id"],"short":[world["name"]["ko"],world["name"]["en"]],"full":[world["name"]["ko"],world["name"]["en"]],"campus":[world["name"]["ko"],world["name"]["en"]],"start":spawn[0],"yaw":spawn[2],"colors":{"main":"#235d70"},"worldType":world["type"]}
    (out/"school.js").write_text("window.SCHOOL="+json.dumps(school,ensure_ascii=False)+";\n",encoding="utf-8")
    dump(out/"campus.json",data);dump(out/"places.json",places);dump(out/"world.json",world);dump(out/"shops.json",{"sources":shops["sources"],"report":shops["report"]})
    # Carry data lineage with the preview; it must not depend on transient runner logs.
    (out/"provenance").mkdir()
    for name in ("staging-provenance.json","dem-provenance.json","city-classification.json","road-evidence.json","height-evidence.json","surrounding-dem-provenance.json","road-profile.json"):
        shutil.copy2(stage/"data"/name,out/"provenance"/name)
    shutil.copy2(stage/"data/lane-review.csv",out/"provenance"/"lane-review.csv")
    shutil.copy2(ROOT/"upstream-revision.txt",out/"provenance"/"upstream-revision.txt")
    shutil.copytree(ROOT/"models",out/"models")
    shutil.copy2(ROOT/"assets-manifest.json",out/"provenance"/"assets-manifest.json")
    dump(out/"city-build.json",{"source":"pinned university-compatible engine","status":"unverified-preview","provenance":"provenance/","road_evidence":"provenance/road-evidence.json","spawn_osm_way":spawn[1],"spawn":spawn[0],"height_sources":{k:sum(b["hs"]==k for b in data["b"]) for k in ("height","levels","default")},"features":{"combat":False,"vehicles":False,"multiplayer":False,"terrain":True}})
    print("Assembled city runtime:",world["id"],"spawn way",spawn[1],"buildings",len(data["b"]))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("stage");p.add_argument("output");a=p.parse_args();build(a.stage,a.output)
