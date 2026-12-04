# Yongam migration plan

The existing Yongam release remains untouched until a city build passes the acceptance checks. The pinned upstream snapshot is a reference, not a city release. Do not publish its Kyungpook campus data or school content as Yongam.

## Inputs
- Source: yj-yu/yongam-rpg, existing data/raw-osm.osm.gz and data/places.json; preserve original evidence and ODbL attribution.
- World origin [127.507625,36.613539]; bbox [127.49139,36.60050,127.52386,36.62658].
- Terrain: acquire permitted DEM using the upstream tooling; record source and resolution. Never substitute flat terrain silently.
- Verified library floors: 3 above ground, only after matching actual footprint. Apartment building-level heights remain unknown until independently verified.

## Implementation gates
1. Import pinned university engine in full, including graphics, tests and tools. Review code and third-party licensing before redistribution.
2. Build city adapter on the copied engine, not a new renderer. Replace school identity, sample map, titles, roles, loading copy, quests and mascot. Keep city combat and school activities disabled; audit direct and lazy-loaded modules. Do not rely on manifest flags alone.
3. Use original OSM plus DEM to generate compatible campus.json. Retain source IDs, verified heights and uncertainty. Fix generic building classes and road surface logic for neighborhoods.
4. Validate public road spawn, building collisions, navigation, desktop/mobile boot, screenshots, performance, time/weather, safe vehicles and travel. No live multiplayer claims without actual two-client testing.
5. Only after tests, migrate to yongam-rpg main without force push. Keep its existing data, sources, license and history. Confirm Pages before hub registration.
