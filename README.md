# WORLD RPG Template

**누구나 자신의 동네를 만들고, 모두의 세계를 여행한다.**

ETAVERSE의 도시·마을 제작 템플릿입니다. 기존 대학 RPG의 검증된 엔진과 공용 에셋을 복제하고 실제 지도, 지역 문화, 안전한 게임 콘텐츠를 추가합니다. 각 세계는 독립적으로 실행하고 배포합니다.

**현재 상태 / Status:** 개발 중입니다. 공개 호환 엔진 원본과 CC0 에셋 67종의 복제 및 파일 검증을 완료했으며, 용암동 도시 런타임의 데스크톱/모바일 브라우저 검사 및 Pages 배포가 성공했습니다. 아직 완성된 게임이나 원클릭 생성기는 아닙니다. `upstream/`은 참고용 캠퍼스 원본이지 도시 배포물이 아닙니다.

## 도시 실행판 / City preview

[Stage Yongam real terrain](https://github.com/yj-yu/world-rpg-template/actions/workflows/stage-yongam.yml) regenerates the pinned real map and assembles the copied engine via `python tools/build_city.py STAGE NEW_OUTPUT`. The output is a static preview; serve it with `python -m http.server 8080 --directory NEW_OUTPUT`. The workflow publishes an explicitly unverified build even if browser QA is blocked; only a successful desktop/mobile smoke test produces the tested preview artifact. Do not replace an existing public game on assembly success alone. Review code licenses and the feature regressions in HANDOFF before migration. The first pinned release passed Yongam Pages deployment; subsequent candidates must pass separately.

실제 지도 스테이징 후 별도 폴더에 도시 엔진을 조립합니다. 검증 전 빌드와 브라우저 검사 성공 빌드를 구분하며, 기존 공개 게임은 그대로 유지합니다. 실제 경로 탐색 대신 목적지 직선거리를 표시하고, 좌표가 확인되지 않은 장소는 이동 대상으로 선택할 수 없습니다.

## 개발 시작 / Start building

1. [AGENTS.md](AGENTS.md)와 [인계 문서](HANDOFF.md)를 읽습니다.
2. [도시 제작 가이드](skills/add-city-rpg/SKILL.md)를 따라 `examples/city-world.json`을 새 지역의 설정으로 복제하고 실제 지도 및 고도 출처를 기록합니다.
3. [실제 공간 재현 가이드](skills/real-world-reconstruction/SKILL.md)와 [에셋 가이드](docs/ASSETS.md)를 따라 필요한 건물, 길, 수목과 가구를 구현합니다.
4. [기여 가이드](CONTRIBUTING.md)에 따라 코드, 사진, 아이디어를 검토하고 테스트합니다. 실제 빌드와 플레이 검증 뒤에만 배포합니다.

설정 검증: `python3 tools/validate_world.py examples/city-world.json`. 에셋은 `python3 tools/verify_assets.py`로 출처와 파일을 검사합니다.

## 연결 / Ecosystem

- [UNIV RPG template](https://github.com/yj-yu/univ-rpg-template): 대학 전용 템플릿
- [RPG Core](https://github.com/yj-yu/rpg-core): 새 범용 기술과 스킬을 선택적으로 가져오는 저장소
- [Yongam RPG](https://github.com/yj-yu/yongam-rpg): 실제 동네 첫 구현 사례
- [Architecture](docs/WORLD-ARCHITECTURE.md): 복제 기반 호환 규격
- [Migration](docs/YONGAM-MIGRATION.md): 용암 이식의 검증 조건

## English

A copy-first toolkit for independently deployed, real-world neighborhood and city RPGs. Reuse proven modules, reconstruct places using documented public geographic evidence, and contribute local stories and gameplay. Do not equate artistic approximations with measured reality. Follow the linked setup, asset, contribution, and agent guides. Campus reference code is not a ready-to-deploy city.

## Licenses / 라이선스

Preserve upstream code notices and the original per-asset terms. Do not assume all public repository files share the CC0 asset license. OSM-derived data requires ODbL attribution; source photography and map services have separate terms. Public contributors must establish clear permission before redistributing their additions.

Road evidence / 도로 근거: the staging workflow adds the optional [RPG Core exact road evidence tool](https://github.com/yj-yu/rpg-core/blob/main/docs/ROAD-EVIDENCE.md); retain all source tags and report ambiguous joins separately. Do not treat minimap bridge styling as bridge elevation validation.
