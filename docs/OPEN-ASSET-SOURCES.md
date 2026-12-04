# Open asset discovery and reuse / 오픈소스 에셋 발굴 및 재사용

**Reuse before authoring.** Before creating new generic models, materials, animations or sounds, search the existing WORLD catalog, Gwanak, KAIST and university templates, then the original open asset publishers. Use verified reusable assets proactively, but do not replace accurate local buildings with generic stylized models.

| Original source | License / status | Priority use |
|---|---|---|
| [KayKit City Builder Bits](https://github.com/KayKit-Game-Assets/KayKit-City-Builder-Bits-1.0) | CC0; 7 models copied byte-for-byte at pinned revision | Utility, shop props, signal and lamp geometry |
| [Kenney City Kit Roads](https://kenney-assets.itch.io/city-kit-roads) | CC0; existing subset, additional 65+ source models are discovery candidates | Roadside props, barriers, streetlights |
| [Kenney City Kit Suburban](https://kenney-assets.itch.io/city-kit-suburban) | CC0, candidate | Fences, driveways and yard details |
| [Quaternius Ultimate Buildings](https://quaternius.com/packs/ultimatetexturedbuildings.html) | CC0, candidate; 76 models | Modular architectural parts, fictional buildings only unless matched to evidence |
| [Poly Haven textures](https://polyhaven.com/textures) and [license](https://polyhaven.com/license) | Candidate; check each asset and acquisition terms | Photoreal asphalt, concrete, bricks, paving, metals |
| [KayKit official packs](https://github.com/KayKit-Game-Assets) | Verify each pack's own license | Furniture, everyday props, cars and modular scenery |

## Reuse in templates
The existing 67-asset library is already used by the WORLD street renderer. The new `models/kaykit-city/` pack contains seven original glTF models and their BIN files, shared atlas, catalog and upstream license. It is intentionally staged as reusable library assets, not surveyed street fixtures or automatically placed traffic-control objects. Original units are not assumed to be metres. Calibrate against the intended real object, ground the model, and test orientation and footprint. Reuse the existing GLTFLoader and instanced placement system; do not create another engine or loader. Source geometry is stylized and needs material/scale adaptation where a realistic scene requires it.

Copy the selected pack from a reviewed template revision, keeping relative file dependencies, original license and catalog. Check source Git blob hashes, SHA-256, triangles and size with tools/verify_assets.py. When using a campus template, copy the assets into its own local models folder rather than depending on remote runtime URLs. Do not replace campus-specific assets or road centerlines.

Record the search result, original license file, exact source revision, selected file and changes. CC0 preferred; CC-BY only when attribution is implemented and other terms fit. Free-to-download is not equivalent to redistributable. Do not republish restricted map imagery, copyrighted logos, or personal/private records. Add only assets needed by the world; share geometry and atlas, batch instances, use distance LOD and test mobile. Realistic surfaces should use appropriately licensed photo-based materials. Avoid invented actual locations or fixtures.

한국어: 새 에셋을 직접 만들기 전에 기존 프로젝트와 원작자 공개 에셋을 반드시 조사한다. 공용 템플릿에 원본 출처·버전·라이선스와 모델 규격을 함께 보존하고, 지역마다 필요한 부분만 복제한다. 새 KayKit 소품은 파일 검증 대상이며 실제 배치는 별도 검증한다. 도로와 건물의 실측 형태를 저폴리곤 에셋으로 임의 대체하지 않는다. 실제 사진 기반 재질을 우선 조사하되 사용 조건을 확인한다.
