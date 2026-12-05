# City road rendering / 도시 도로 렌더링

Run RPG Core road_evidence.py and road_profile.py before city assembly. Preserve all original road records and exact geometry joins. Tagged widths/lanes/surfaces are separate from illustrative defaults. Unresolved bridges/tunnels are not painted as fictitious at-grade roads.

Adapt the Gwanak RPG road and streetscape techniques reviewed at 04d2075e33bbfd19a1270cadac0beeac6ec85c3d: continuous pavement, world-space surface texture, DEM triangle drape, near-detail batches and occupancy-aware prop placement. This is a city adapter, not a copy of campus coordinates. Use local terrain for the road surface, clipped near lane/crossing markings and decorative kerbs; raised kerbs do not establish accessible ramp or vehicle collision accuracy.

Package the existing reviewed CC0 library, credits and asset manifest. Six Gwanak library GLBs (two benches, trash bin, planter, bike rack and bicycle_b) are loaded with the copied r160 MIT GLTFLoader and instanced. Mapped and illustrative placements are distinct. Retain Three.js MIT notices. Verify width, lanes, all-road reference views, bridge deck elevations, real-device performance and actual imagery separately. See skills/real-world-reconstruction/references/urban-roads.md.

한국어: 실제 OSM 도로 속성, 지형과 포장을 연결하고 관악의 공용 에셋을 활용한다. 폭·보도·차선의 확인값과 추정값을 구분한다. 모든 도로의 실측 및 거리뷰 대조는 별도 조사 사항이다.

## Directional lanes
RPG Core 7bd651ee435aaf9398d6d7be729bc916a5c18830 preserves forward/backward/shared counts and turn lane strings. A lane review CSV enumerates each vehicle road. The renderer uses separate boundaries for a tagged shared center lane and white dividers for one-way carriageways; road classes are only visual defaults. Official NGII HD road map requires login/large-file transfer; ITS standard node-link and municipal imagery remain acquisition/review candidates. Actual lane survey is not completed.

## Pedestrian corridor clearance / 보행 공간 보호
The existing road index now includes the asymmetric sidewalk width. Street props are screened against a conservative shifted capsule and a disk enclosing the actual loaded GLB at every yaw. Model disks also screen neighbouring props, trees, lamps, crossings and sampled building/water boundaries. Larger assets are proposed farther out from the sidewalk. Mapped props failing the screen are omitted rather than moved. Original geometry and evidence remain untouched. This is a conservative visual placement screen, not a surveyed accessible width or collision system. Rounded ends and disk envelopes may over-reject acceptable placements. Browser and reference-view inspection remain necessary.

## Minimap continuity / 미니맵 연결성
Long mapped polylines are culled by cached full-route bounds rather than their first node. Grade-separated roads whose elevation is unresolved appear as dashed blue-gray lines, not confirmed traversable surfaces. Destination arrows intersect the inset frame along their actual straight-line bearing. The map does not provide a route or establish bridge accessibility. Korean and English tooltip/accessible description explain these conventions.

## Junction and kerb ribbon screening / 교차로와 연석 간섭 개선
Previous marking and kerb decisions used a single midpoint. The existing renderer now checks the actual strip centre and both edges at intervals of at most 1.25 m, including endpoints, against mapped junctions, buildings, water and eligible crossings. Kerbs also screen the outer sidewalk edge and other mapped at-grade routes. Unsafe decorative strips are omitted, not relocated; counters expose rejected strips. Sampling is conservative and does not prove continuous obstacle-free geometry or accessible ramps. No new measured width or survey evidence is introduced. Existing terrain drape, batched geometry and profiles are preserved.

## Detail rebuild locality / 도로 디테일 갱신 최적화
Use the existing occupancy grid to find near vehicle segments, deduplicate references, and retain exact distance and source-order tie breaking. Bound four-metre chunk iteration by player projection without moving chunk starts or changing dash phase, final partial chunks, marking clearance, terrain drape or geometry budgets. The browser smoke test compares indexed selection and chunk lists to the former exhaustive calculation at six location/radius combinations on each viewport. This reduces candidate work, not a measured FPS gain. No street-view or surveyed geometry claim.

## Street prop locality / 거리 소품 근거리 배치
Reuse the existing road grid for vehicle roads and paths. Select by exact segment distance instead of midpoint distance, with a conservative 80 m lateral-offset margin. Preserve chainage spacing and skip distant sample intervals. Existing placement radius, access/park checks, asset clearance and per-type limits remain. Near-first sorting may change decorative placements; these are not surveyed prop positions or measured FPS.

한국어: 긴 도로 중앙점이 멀어도 가까운 구간의 가로시설을 배치할 수 있도록 기존 인덱스를 재사용한다. 실제 소품 간격과 배치 제한을 유지하되 예시 소품 배치는 달라질 수 있다.
