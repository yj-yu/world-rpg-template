# WORLD RPG handoff / 개발 인계

## Current state / 현재 상태

- A city runtime assembler and browser test now exist. The initial assembled real-map preview passed desktop/mobile smoke tests and Yongam Pages deployment; new candidates require separate verification.
- Original import failed because the university template is private and the Actions runner lacked source access.
- Public fallback: `kyungpook-rpg@c3c4cbe2aa5511e8f15a0d43a3fd63fe934aec49`. A comparison against the intended university template found 230 identical files out of 232 common top-level JS/CSS files, excluding school.js. Differences: campus-cheer.js and campus-street.js.
- Asset source: `gwanak-rpg@c05f8fa18b6cc40a4de97478af67764eea96685e`; import only the documented CC0 model packs.
- Import confirmed: [GitHub Actions run 47310249589](https://github.com/yj-yu/world-rpg-template/actions/runs/47310249589) succeeded. The main tree contains the upstream snapshot and 67 verified CC0 assets (1,428,535 bytes); assets-manifest.json records SHA-256 and source information. This confirms the import and inventory only, not city rendering or gameplay.
- Next: city-specific adapter, safe feature gating, actual Yongam data and DEM conversion, graphics integration and browser smoke tests. Existing Yongam Pages remains untouched.

## 검증 기록 / Evidence log

Record each round: date, source SHA, target SHA, changed modules, commands, pass/fail, screenshots and unresolved gaps. Report verified heights separately from estimates. Distinguish asset presence, asset loading, placement, rendering, frame rate and actual deployment.

## Ownership

Use the existing architecture document. RPG Core is optional, not a mandatory runtime dependency. New city worlds do not require changing university games.

## 2026-12-04 staging work

Added the real-terrain staging workflow and map structure/provenance checker, using pinned RPG Core and Yongam source revisions. No deployment is triggered by this workflow. Check the Actions result before claiming map generation success; unit fixtures are not real terrain. Existing Yongam runtime unchanged.

### Verified staging result / 실제 지도 빌드 성공

[Actions 47319067269](https://github.com/yj-yu/world-rpg-template/actions/runs/47319067269), 2026-12-04, source commit `03c7e9ca73bd306a1b1e29746fe22ee98d4b73d0`: succeeded. RPG Core fixture tests: 2 passed. Asset verifier: 67 assets, 1,428,535 bytes. Existing OSM XML SHA-256 matched the acquisition record (`2eaf68b11e3792a3d66ad7cebe9747fd5d2f2c3a61c64aedf0f6a020b82270ae`). Mapzen Terrarium DEM: 16 tiles; 161×161 height grid, 43.8–188.8 m. Map: 668 buildings, 1,604 road/waterway lines, 439 areas, 208 POI. Heights: 665 defaults, 3 derived from source levels, 0 measured-height records. All buildings currently have the legacy `lecture` classification, which is unsuitable for cities. The [staged map artifact](https://github.com/yj-yu/world-rpg-template/actions/runs/47319067269/artifacts/15833075329) is valid for seven days; regenerate from pinned inputs as needed. This is verified geometry/DEM generation, NOT a new playable release. Next priority: city classifications and evidence-safe heights, safe public spawn, minimal city runtime using the copied engine, then visual/browser QA and asset placement. Retain the current Yongam deployment until tests pass.

### City classification update (2026-12-04)

RPG Core `58e2ddb4c7948583491d83c32281161cec4578cc` adds exact OSM way-ID classification, safe height-unit parsing and illustrative defaults with explicit evidence. The staged-map workflow now applies it and rejects legacy lecture classes and missing evidence. New fixture and real-map run results are pending; current public Yongam is unchanged. City palettes and actual browser verification remain open.

### Verified classification result (2026-12-04)

[Run 47328604460](https://github.com/yj-yu/world-rpg-template/actions/runs/47328604460) succeeded at source `4e47cdb30a80bd2654e5da76353cc9f0b4dd23f8`. Five fixture tests passed; 67 assets checked; all 668 staged building footprints were retained, with 665 exact OSM way matches and three unmatched relation footprints. Classes: apartments 475, other 154, education 23, commercial 7, religious 4, civic 2, residential 2, hospital 1. No legacy lecture classes remain. Height provenance: 665 illustrative defaults, 3 levels-derived estimates, no independent measurements. Apartment default is deliberately illustrative (5 floors × 3 m), NOT the actual height of Yongam apartment blocks. Prioritize exact footprint-to-building-level evidence before releasing realistic apartment visuals. Terrain remains 43.8–188.8 m. [Artifact 15838880799](https://github.com/yj-yu/world-rpg-template/actions/runs/47328604460/artifacts/15838880799) expires after seven days. Existing published Yongam remained unchanged. Next: city rendering palettes, safe spawn, actual height evidence and minimal city runtime; test asset placement and browser behavior before deployment.

### City preview assembly and browser QA blocker / 도시 실행판 조립 및 브라우저 검증 장애

2026-12-04: [run 47330692132](https://github.com/yj-yu/world-rpg-template/actions/runs/47330692132), source `939f418cc18a75763a4a3e77d3aef90e58a1b260`. The real map stage, five core fixture tests, asset inventory, city assembler and JS syntax checks passed. The assembler reported spawn OSM way 1118800059 and 668 buildings. Browser installation failed BEFORE any browser launched: ubuntu-latest resolved to Ubuntu 26.04, unsupported by Playwright 1.51.1. This round pins Ubuntu 24.04, preserves an explicitly unverified build artifact even if browser QA fails, includes provenance in the preview, and records failed-browser diagnostics. The destination UI now labels straight-line distance (not routing) and provides a clear action; the smoke test checks search, unlocated places and target clearing. New results must be confirmed separately. No changes to existing Yongam Pages or university games. WebGL fallback, exact facade/height evidence, real bridge layers, optional vehicles/NPCs, multiplayer, model placement and code redistribution/license review remain release gates. The public compatibility repository has no repository-level license metadata; do not infer a general redistribution license from public visibility or the CC0 asset pack.

### Desktop pass; mobile input gate / 데스크톱 성공, 모바일 입력 검증 보강

2026-12-04: [run 47337432917](https://github.com/yj-yu/world-rpg-template/actions/runs/47337432917) at `a3e70d02489c2cc26f2829fdd3dc8a9127f82c71` completed assembly, JS syntax, real terrain and browser installation. Desktop boot, actual movement (0.51 m), 668 buildings, 25,921 DEM samples, sky, clock, vegetation, lamps, and place search/clear passed with no console errors. Mobile boot reached its movement assertion but failed; the previous test used desktop mouse events in a mobile viewport and a fixed 1.1 s hold under SwiftShader. This does not prove the root cause or confirm touch movement. The new test uses native Chromium touch events, checks hit testing and joystick state, holds until observed motion with a bounded timeout, and checks release/no drift. City UI now gives touch-specific controls, clears input on dialog close, and makes the joystick knob non-intercepting. A fresh run is required before claiming mobile success. Existing Yongam Pages remains untouched. No real-device FPS claim; no code redistribution license inferred from public visibility.

### Verified browser preview and Yongam deployment / 브라우저 검사 및 용암 배포 성공

2026-12-04: [template run 47346669407](https://github.com/yj-yu/world-rpg-template/actions/runs/47346669407) succeeded at `52d08e2b0ff61098bf0bdf4f798d74fed91339fb`; desktop and native Chromium touch movement, release/no drift, search and clearing passed. [Yongam release run 47356904884](https://github.com/yj-yu/yongam-rpg/actions/runs/47356904884) succeeded at `ce8d080e019ffb6c2e06dc0241b46e6bdc519e4d`: build, JS checks, legacy tests, repeated desktop/mobile browser smoke checks, Pages upload and deployment all succeeded. Existing runtime packaged at /legacy/. No independent public browser session or real-device performance verification in this round. Code reuse is specific to the owner's project request; a blanket upstream redistribution license remains unestablished.

### Road evidence preview / 도로 근거 보강

Pinned RPG Core `3c4aed141a7b1ce27f34e9c649f00003f94daa22` adds an independent OSM exact-geometry road/waterway join. The staging workflow preserves original road points and tags, validates resolved/unresolved counts, and packages road-evidence.json. The minimap distinguishes mapped pedestrian paths and explicitly tagged bridges visually; these colors are not a surveyed bridge deck, road width or turn-by-turn route. Browser QA checks that the evidence matches the packaged report. Fixture and real-map coverage are pending the new workflow. Existing public Yongam remains on its verified pinned engine until this candidate passes; do not deploy blindly.

### Real surrounding terrain and urban facade candidate

The old ridge radius cap can cause coplanar layers for a large map. This round replaces synthetic ridges with actual sampled outer DEM, uses brighter day/sky colors inspired by the existing Gwanak rendering approach, adds bounded original apartment balcony/roof geometry, and applies five exact OSM-way floor records with explicit estimated heights. Other large apartment footprints have a labeled visual default, not a measured height. New tests require no synthetic mountain mesh, unchanged inner samples, exterior triangles, five floor evidence matches and placed facade instances. The actual stage/browser run and Yongam rollout are pending. See docs/NATURE-AND-BUILDINGS.md. No new street-view survey or comprehensive official building-height import is claimed.

### Urban commerce candidate
Restored all 15 original MIT reconstruction skill files and added urban-commerce.md. Added optional pinned dated SEMAS/OSM importer, storefront procedural kit and shop search/minimap. Real dataset and browser validation pending. No all-building street-view audit claimed. Previous nature/building candidate succeeded in run 47360394740 and Yongam release 47360768508. This commit stages the commerce candidate only; rollout requires successful verification.

### Road and CC0 street asset candidate
Integrates RPG Core road_profile.py at db34579f13b2514095555bad964c8bccb7e9b834, replaces flat road colors with continuous pavement and near detail, and loads six Gwanak CC0 GLBs using the MIT r160 loader. Original map and prior commerce release preserved. Adds common urban-road reconstruction reference. Browser staging, new Pages release and street-view surveys must be confirmed separately. No measured-width or all-road visual verification claim. Concurrent fictional Army seed remains intact.

Directional lane candidate: previous road/street assets staging run 47368141145 passed 20 fixtures and both browser tests. New core direction/shared lane profile, render divider layouts and complete review CSV added; real official data not imported. New candidate verification required.

### Open asset expansion
Seven original KayKit CC0 glTF props copied from 63976910ca04d16f0fc531b9c614244be8128713 with exact Git blob hashes and shared texture. Catalog and verifier extension added, plus discovery guide. Binary transfer identity verified; offline verifier and browser loading/placement have not yet been run for this pack. No game placement or release claimed.

### Sector survey and building evidence candidate
2026-12-05: Used independent RPG Core `f2648a470143c2d23259510798baf867d85b88bd` on the preserved Yongam source blob `e8288e96a0088c48d3d8421efffb83652572ff4a`. `examples/yongam-sector-survey.json` records 138 primary sectors and 48 grade-tagged source ways, with 59 directed strict-interior crossing candidates. Counts describe source objects, not currently rendered scene instances. All items remain unseen; no visual QA performed. `examples/yongam-jugong2-candidate.json` records seven unassigned footprint candidates and public secondary floor-count summaries for Complex 2, with no individual building-number matches or height measurements. These are review inputs only, not rendering configuration. Existing Pages pin, workflows and previous public build unchanged. Use `docs/CITY-ROADS.md`, the original reconstruction skill and RPG Core `docs/SECTOR-SURVEY.md` for actual comparison and before/after captures. No external restricted imagery copied.

### 2026-12-05 pedestrian corridor clearance candidate
Donor: existing WORLD city-roads.js and city-street-assets.js at 6d30f5745e12db06cde0e84c72ac1d620a155afe, originally adapted from Gwanak. Fixed carriageway-only placement checks that could allow wide benches and bike racks to overlap drawn sidewalks. Index includes sidewalks; asymmetric capsule and actual GLB envelope screen all street props, with conservative verge spacing, pairwise clearance and boundary samples. No road dimensions, source IDs, buildings, GLBs, upstream files or public Yongam pin altered. V8 parsed three changed JS files and executed 15 actual pure-function fixtures (asymmetric sides, ends, rotation, wide sidewalks and footprint padding), all passed. Extended existing desktop/mobile smoke test to check loaded instances and clearance. Stage build/browser and before/after screenshots pending; do not release until verified. No new external street-view observation or exact accessibility measurement; no new workflow added.

### 2026-12-05 city minimap continuity candidate
Adapted existing city-runtime.js from 04661b9bbe843c27498d465f0d38148469a6af9f; fixed first-node culling that could hide long routes, distinguishes unresolved bridge/tunnel/layered centerlines with dashed strokes, caches route bounds, and corrects offscreen marker bearing. 84 actual pure-function assertions passed in V8, both JS files parsed. Added actual runtime fixtures and source-profile counts to the existing desktop/mobile smoke test. No new workflows, road geometry, raw maps, source evidence, university files or Yongam pin changed. Previous pedestrian-clearance candidate passed stage 47391523255; Yongam release 47368792469 remains in progress and 47374561404 pending when checked. New browser/assembly results, reference views and deployment are not yet confirmed.

### 2026-12-05 junction and kerb ribbon candidate
Previous candidate 7f52a149636808fa30b18121f50b6f2c4b6d1fc5 passed stage 47413705859. Adapted existing Gwanak-derived CITY road renderer at the same SHA; midpoint-only clearance could let marking/kerb ends overlap junctions, buildings, water and eligible crossings. New bounded 1.25m ribbon centre/edge checks and outer sidewalk checks, exposed rejection counts, extended actual browser fixtures. 76 V8 assertions passed (rotated/reversed local axes, both edges, endpoints and invalid input); both changed JS files parsed. No new workflow, raw geography, road profiles, asset files, upstream snapshot or Yongam pin changed. Actual stage/browser QA, runtime performance and matched visual captures remain pending. Prior Yongam build 47368792469 still at dependencies, 47374561404 pending; retain public release and avoid another queued publish. No street-view observations or measured dimensions claimed.
