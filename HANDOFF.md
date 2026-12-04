# WORLD RPG handoff / 개발 인계

## Current state / 현재 상태

- The repository is initialized. The city runtime is not yet implemented or deployed.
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
