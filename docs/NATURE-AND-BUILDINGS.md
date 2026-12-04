# 실제 지형과 도시 에셋 / Terrain and urban asset kit

The former procedural ridge renderer could clamp several ridge radii to the same value for a large city. That is a concrete coplanar-depth conflict risk, consistent with the reported flickering; it is not proof of the sole cause. Replace the synthetic rings with a non-overlapping DEM exterior, preserving the original city elevation boundary. The outer terrain is actual sampled relief with illustrative land colors (not a land-cover survey). Adapt the Gwanak approach: coherent sky/horizon colors, atmospheric distance, time/weather and tree/water systems, no imported Gwanak-specific mountain coordinates.

The city facade module generates original instanced balcony slabs/rails, accent strips and roof equipment on nearby apartments. Geometry and color are illustrative; no photograph or restricted street-view texture is copied. The bounded instance budget is 1,600 per part on low settings, 3,600 otherwise; rebuild only after moving 110 m. The kit can be reused for other cities.

## Height sources
- Yongam Jugong 1: [reported 15 floors per block](https://chungyakalji.com/complex/A36010016), [building-register summary](https://aptchu.com/apt/43111-61); exact OSM way mapping from the existing Yongam PLACE-SOURCES. 45 m is a render estimate using 3 m per floor, NOT measured height.
- Larger unverified apartment footprints use an explicit local illustrative 15-floor visual profile; smaller or non-apartment buildings retain existing defaults. 25-storey complex maxima must not become individual tower measurements.
- For comprehensive matching use [MOLIT GIS building integrated data](https://www.data.go.kr/data/15083092/fileData.do) (public attribution license), geometrically match footprints and inspect ambiguous joins. Acquisition of the actual dataset remains outstanding.
- Use Mapillary or other imagery only where intended derivation is permitted. Log image location, capture date, license and observed exterior, never private interiors or faces. No all-building road-view review has yet been performed.

한국어: 기존 산 배경의 겹침 위험을 실제 외곽 DEM으로 제거하고, 하늘과 원경을 자연스럽게 잇는다. 주공1단지 5개 동의 공개 층수 근거를 적용하되 미터 높이는 추정이다. 나머지 대형 아파트의 15층은 시각화용 임시 기준이며 실제 층수로 주장하지 않는다. 발코니와 옥상 소품은 새로 만든 공용 절차적 에셋이다. 모든 건물의 외관과 높이는 자료 확보 후 개별 검증해야 한다.
