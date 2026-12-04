# City build staging / 도시 지도 생성

The Stage Yongam real terrain workflow uses pinned public revisions, runs RPG Core fixture tests, stages the retained OSM and relation XML, downloads only the required actual elevation tiles, and runs the copied university map builder. The artifact contains a candidate map and evidence, never a deployed game. Check data/map-validation.json for geometry and height source counts. Inspect building classification, bridge and hole handling, exact place associations, spawn and browser rendering before use. No fallback to fictitious DEM is allowed.

용암동 지도는 원자료와 실제 고도 타일을 유지한 채 별도 빌드한다. 결과는 Actions의 yongam-staged-map 아티팩트로만 제공한다. 이전 게임 배포는 그대로 유지하며 도시 분류, 안전한 보행 시작점, 다리, 건물 층수와 실제 플레이 검증을 별도로 수행한다.
