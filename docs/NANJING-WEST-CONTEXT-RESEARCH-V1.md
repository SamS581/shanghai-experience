# Inland Nanjing canyon context: source-backed replacement priorities

N13 architect dusk photo looking west from the Bund depicts a dense
layered street beyond the Peace/Palace pair: nearer low heritage fronts,
repeated gold-lit horizontal cornices, a central distant pale commercial
mass with a tall LED media rectangle and warm sloped roof, then a dark
stepped glass office block with a magenta/gold M-like roof symbol. The
identity of the last symbol is unverified; do not generate a brand.
N13 is reference only, no pixels as textures.

Current root `reference/bund-frame.json` west mapped coverage ends at
east coordinate -292.05m (approx 200m inland from selected east pedestrian
mouth, e=-78.19); `act34-west-context.js` extrudes one generic per-material
batch with the same window-spacing shader. Missing **real** buildings
explain the anomalous sky gaps. The architect's completed extension is
495m long ([Snøhetta](https://www.snohetta.com/projects/shanghai-nanjing-road-east-extension)).
A fresh OpenStreetMap ODbL 1.0 raw bbox (source pinned in accompanying JSON)
contains 3,172 elements and extends west through Henan. Same WGS84/EN
projection as `tools/calibrate_bund.py`; exact versioned way identities,
centroids and source distance from pedestrian mouth/reveal are listed in
`reference/nanjing-west-context-research-v1.json`. Counted distances are
straight centroid distances from mapped mouth, not walking distance.

## Priority 1: contiguous near commercial heritage blocks (not more hotel detail)

- North frontage No98 工联大厦 (OSM1196676110, center146.9m from
  pedestrian mouth, currently 15m **estimated**), No100 惠罗公司
  Whiteaway Laidlaw (OSM380339984, 189.2m, currently 8 mapped levels).
  [City heritage register](https://fgj.sh.gov.cn/yxlsjz/20200414/b9946bf8508e4b9689671fcd4146bb86.html)
  names No100; [Shanghai government architect article](https://service.shanghai.gov.cn/sheninfo/specialdetail.aspx?Id=af933e51-642e-48e7-a5fb-2366304d04ff)
  and [Gonda profile / façade evidence](https://service.shanghai.gov.cn/sheninfo/specialdetail.aspx?Id=41f3dfeb-f4c7-4f83-8b6e-2e504bf4fa86)
  explain original five-floor 1906 building and 1930 reface with larger
  steel casement windows, reduced masonry ornament and a restrained
  modern classical/deco face. Do not equate older historical levels with
  current mapped eight; fit observed contemporary elevation. No98
  address corroborated by public [Amap geographic entry](https://ditu.amap.com/place/B00151228A);
  current full façade evidence still needed.
- Along south side after Palace: former Lane Crawford No61, Central
  Mall/中央商场 No123 (OSM1196709516, 227.6m, absent root), Meilun
  No151–171 (1156620261, 302.9m, absent root). Preserve known surrounding
  tall mapped Jialing building 99 (1196704492, 180.1m) and Xinhuangpu
  Financial 1196704494 (120m, both 16 mapped levels); don't distort their
  office heights to match low historical frontage. Calibrate exposed
  lower street faces and setback upper form separately. Source:
  [Municipal Commerce east-extension route](https://sww.sh.gov.cn/swdt/20200927/66a808810b0840548834f938220379d0.html),
  [Huangpu archives publication on historic Lane Crawford](https://www.thepaper.cn/newsDetail_forward_9138198),
  [Restoration general contractor Shanghai Construction Group](https://sh2j.scg.com.cn/scg_ej_xwzx_mtjj/2022-01-07/Detail_226246.htm)
  provides contemporary Bund Central geometry and block renovation.
  Central Arcade, Meilun, Overseas Chinese and Xinkang blocks physically
  form linked historical courtyard; do not just fill the courtyard with
  rectangular boxes. OSM 1156620264 courtyard is not a building, omit
  extrusion. Reconstruct outside visible street frontage first.
- North farther: Ci'anli No120 (OSM380339993, 230.1m, 4 levels)
  and Ci Chang Li No146/172 (380339997, 300.4m 4 levels), absent root.
  Municipal Commerce source records actual 1911 brick/timber courtyard
  residential heritage and ground-floor retail, not glass high rise.
  Add muted low cream/red historic frontage, preserved brick and ground
  glazing; source contemporary photos for window rhythm and signage.
  The OSM No98–114 tag for Ci'anli differs official route No120; confirm
  exact boundaries by location rather than changing address data.
- The municipal route describes No181 East China Electric building
  (380339852, 353.8m, 7 tagged levels) and the No199 EDITION hotel
  near Henan; 33-level electrical tower way 378107140 (398.7m) and
  hotel POI are near one another, verify exact tower identity before
  signage. Existing M-like logo is not sufficient identification.

## Priority 2: Henan crossing retail silhouette

OSM378107236 NEW ONE, former New World Daimaru, approx 412.6m from
mouth, 502.3m from Bund reveal, absent root; official No228
[Commerce directory](https://english.shanghai.gov.cn/en-ShoppingCenters/20231217/37b23a3309f645798341a0c11c8996a1.html).
The operator's archived [J. FRONT Annual Report 2015 p.38](https://www.j-front-retailing.com/ir/library/pdf/annual/2015/J_FRONT_2015_J.pdf#page=38)
shows classical pale cladding, strong horizontal cornices, tall windows
and large upper media rectangle. Likely candidate for N13 center billboard
and warmly lit roof; validate via secondary viewpoint, not definitive ID
from one image. [Current operator](https://www.newworldnewone.com/5about/company.asp)
and [Shanghai government information office](https://touch.shio.gov.cn/jsp/zfxw_detail.jsp?id=20251229192241774)
confirm NEW ONE branding from Jan1 2026; older N13 signage is not a
claim of current tenants. Historical official description six above-ground
levels, current operator seven and OSM ten; resolve multi-part rooftop/
mechanical count from evidence rather than 10×3.7m rule blindly.
Further public blocks around E=-600m include Hongyi (102220714), Henderson
shopping mall (160821059/062); optional distant masses only, identify
actual N13 M-logo tower using geographically calibrated secondary visual
source first. No speculative rooftop branding.

## Engineering sequence

1. Source-pinned extension of the **west** context only, separate from
   existing detailed heritage and route. OSM raw map bbox reference pin;
   use existing EN frame, exact way ids and nonoverlap. Derive and retain
   footprint/height source confidence; preserve current grade/route.
2. Add optional `nanjing-west-context-v1.js` before static culling. Exclude
   only existing root IDs being replaced through existing `addWestContext`
   excludeIds contract. Add missing mapped building ways; avoid OSM
   courtyard and building-part overlaps. Current terrain -640m west
   supports much of this visual envelope; no expansion of locomotion.
3. Build first sweep 98/100 and 123/151–171 physically segmented walls
   (not photo quads), actual cornice, recessed windows/retail, source
   material atlas; align long façades to actual path sightline. Then
   120/146/181/199/228 with appropriate context LOD—the source scene
   can be dense at a distance without inventing precise surface details.
4. Eye-height full west-frame A/B (source N13 visual reference, not
   metrically calibrated), second translated station; gate missing sky,
   actual massing alignment, material/glare and no original route
   regressions; preserve previous build/default until manually reviewed.

No media pixels committed. Current note is research and map acquisition,
not geometry or browser validation.
