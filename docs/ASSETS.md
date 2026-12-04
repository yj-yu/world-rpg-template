# Asset library / 공용 에셋 가이드

## Pinned library

The import workflow successfully copied the following from the reviewed public `gwanak-rpg` revision `c05f8fa18b6cc40a4de97478af67764eea96685e`. The verified inventory contains 67 assets (1,428,535 bytes). Six existing street models have been placed by the city runtime; see CITY-ROADS.md.

| Path | Contents | License |
| --- | --- | --- |
| models/cc0/lib/ | 37 GLB models: furniture, bicycles, animals, plants, street props | CC0-1.0 per library.json |
| models/cc0/ | catalog, credits, basketball and net assets | CC0 per credits |
| models/kenney/city/ | 7 road/construction/utility props in JSON format | Kenney CC0 |
| models/kenney/nature/ | 21 vegetation, rock and ground props in JSON format | Kenney CC0 |

The catalog contains creator, source URL, dimensions, byte size and triangle count. The verifier checks GLB headers, lengths, licenses, pack counts and SHA-256, and writes `assets-manifest.json`. Preserve original credit files. Do not copy campus logos, school-specific landmarks, music, textures, people or photos merely because they are publicly hosted.

## Integration / 적용 방법

Load models on demand; reuse geometry/materials, instance repeated trees and benches, and unload distant detail. Keep units in meters and base at ground level. Check axis, footprint, shadows, collision, accessibility, and placement on actual sidewalks or parks. Do not place props in traffic lanes or private interiors. Use deterministic placement seeded by world/feature IDs where possible. Verify on lower-end phones before expanding density.

A low-poly model is a useful gameplay prop, not automatically a realistic representation of a particular building. Reconstruct landmarks and facades using permitted evidence, matching scale, floor count, roofline and materials. Add texture packs only after documenting redistribution permission, resolution, file budget and source.

## New assets / 신규 에셋

Add a record with ID, author, source URL, license, original and transformed file paths, units, dimensions, bytes, triangle count and permitted use. Include a preview and test result. New self-contained generic assets may be contributed to RPG Core; copy selected packs to each game without introducing a mandatory remote runtime dependency.

## Asset discovery and extension
Read [OPEN-ASSET-SOURCES.md](OPEN-ASSET-SOURCES.md) before authoring any generic asset. Seven original KayKit street models are now vendored under models/kaykit-city with pinned CC0 provenance, shared atlas, geometry dimensions and validation. Placement and metre calibration remain separate from import.
