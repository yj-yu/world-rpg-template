# City build staging / 도시 지도 생성

The Stage Yongam real terrain workflow uses pinned public revisions, runs RPG Core fixture tests, stages the retained OSM and relation XML, downloads only the required actual elevation tiles, and runs the copied university map builder. The artifact contains a candidate map and evidence, never a deployed game. Check data/map-validation.json for geometry and height source counts. Inspect building classification, bridge and hole handling, exact place associations, spawn and browser rendering before use. No fallback to fictitious DEM is allowed.

용암동 지도는 원자료와 실제 고도 타일을 유지한 채 별도 빌드한다. 결과는 Actions의 yongam-staged-map 아티팩트로만 제공한다. 이전 게임 배포는 그대로 유지하며 도시 분류, 안전한 보행 시작점, 다리, 건물 층수와 실제 플레이 검증을 별도로 수행한다.

## Classification and height evidence / 도시 건물 분류

The pinned RPG Core classifier now runs after the copied map builder. See [the classifier documentation](https://github.com/yj-yu/rpg-core/blob/main/docs/CITY-CLASSIFICATION.md). The artifact contains `data/city-classification.json` and original height/level tags in `city_evidence`. Untagged buildings remain generic, and illustrative defaults must not be described as actual floors. The checker rejects legacy lecture classifications and missing evidence. City-specific rendering and safe public spawn still need integration.

OSM 건물 ID로만 분류하고 원래 높이 및 층수 태그를 보존한다. 학교 전용 강의동 분류와 근거 없는 실측 표기를 검사 단계에서 차단한다. 도시 전용 렌더러 재질과 보행 시작점은 별도 구현이 필요하다.
