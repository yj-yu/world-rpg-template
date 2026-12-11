# ACTIVE WORK

- RIG-004 (P0), todo / depends on RIG-003 browser verification.
- Current source 6d661b92fdadffa1b1db7357128121533f8d369f; upstream/player.js blob 21472abe380ff9cd31e35fbc90d19d44f57a149a still has original low pivot. WILD uses same pinned blob; ARMY and Yongam consume separately pinned WORLD versions.
- Shared university candidate b5016a1397c9ebba28a9edde9e275434d18a9c7b has continuous closed skinned trousers and 975 numerical pose checks; browser/game verification not yet confirmed. Follow https://github.com/yj-yu/univ-rpg-template/blob/main/ACTIVE-WORK.md.
- Next: after the candidate passes real PC/mobile visual/vehicle tests, reuse its exact factory/gait portion via reviewed copy-time adapter preserving original pinned upstream and all movement, camera and save APIs. Run the existing city smoke on actual map, inspect rendered gait; then selectively propagate to independent worlds (Yongam, ARMY, WILD) with their own tests and source hashes.
- Keep previous normal release; do not overwrite school-specific or military/historical content. No fresh engine, no force push. No special person-based editing restriction; coordinate concurrent changes.
- Context policy: https://github.com/yj-yu/univ-rpg/blob/main/docs/CONTEXT-CHECKPOINTS.md and shared WORK-QUEUE.md. Read current checkpoint first, HANDOFF relevant entries on demand; update concise status and next action at each round.

- 2026-12-09 RIG-004 staged city fallback candidate: base aa55e74b949d68c09add39962c621676c8e868bb, copied exact MMU 1924232fab2af2a336d9cec6e262f416837946ad player rig block (blob cc3962a682d391d9dd634205e1b1ed2a3dd5ad51), without changing upstream/ or any release pin. Three r160 isolated execution: old missing rigVersion=2; candidate 614 vertices/1,224 triangles, all edges two-sided, 5 bones, 88,416 finite sampled skin vertices in standing/walk/run/air poses. Assembled player and city smoke JS syntax pass. Staged PC/mobile browser gate extended, full real terrain build and screenshot review pending. This is not a GLB wardrobe integration and not a public game release. Do not propagate until staging browser passes.

- 2026-12-09 RIG-004 verify: previous stage 48160669242 actual fallback PC/mobile run/jump gate passed. New separate authored GLB preview candidate reuses pinned MMU donor, isolated preview save key and existing city loader; existing fallback gate unchanged. Actual browser and artifact checks pending; no public pin change. Next: inspect new CI results, failure first.


## 2026-12-11 RIG-004 — verified campus donor, city staging only
- Base df1bc3921730ccc6917a80741981e4e744f2d3a3. Previous stage 48210379929 passed actual desktop/mobile authored motion (walk 5/9, run 5/8, air 16/25 frames, peak 1.08m; airborne clip Run), saved hairstyle/clothes and invalid GLB fallback. Not a released city.
- Upgrade only the isolated preview donor to MMU 2212bb4a9bc111af9fc3d285b51d955e1899d0fa, avatar blob 5f71132292ec7d1d223cd111bddd60dab0b22104. 90 asset/bake paths match old donor exactly; existing city adapter markers and patched module V8 syntax pass. MMU QA 48393140156 and Pages 48393140088 success. No map, release pin, upstream, save key or public game change. New real city browser checks and screenshots pending; do not release until they pass. Multiplayer, actual device FPS, dedicated jump clip remain unverified.
- 공용 대학 검증판을 도시 스테이징에만 적용. 기존 배포 및 지도 보존. 새로운 브라우저 결과와 캡처 검토 전 공개 이식 금지.
