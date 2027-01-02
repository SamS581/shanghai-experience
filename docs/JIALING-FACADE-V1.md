# JAL1: source-conditioned stepped Jialing / Liza Hardoon building (No.99)

This candidate replaces only mapped OSM ID **1196704492**, the prominent
south-side building farther west along Nanjing Road E. It is an optional,
native Three module; no runtime source photos, tenant logos, generic
projected façade image or default-root selection. Exact evidence URLs,
photo SHA-256 pins, manual image landmarks, map and uncertainty:
`reference/jialing-facade-v1.json`.

## Architectural evidence and dimensions

- [Shanghai heritage register](https://fgj.sh.gov.cn/yxlsjz/20210922/8f72fa07617c4828a25ef948cd1c5da7.html)
  names No.99 as protected Jialing building. The
  [Shanghai local housing authority's 2020 restoration article](https://www.thepaper.cn/newsDetail_forward_9239369)
  documents the 1937 steel-window, reinforced-concrete building, warm
  yellow-sand faux ashlar cement, Jinshan stone plinth, north-low to
  south-high **8, 10 and 13 storeys**. The published historic plot area is
  1084 m², which is not identical to the existing OSM footprint 805.867 m²;
  no inferred additional footprint is added.
- [Shanghai city history, 2017](https://service.shanghai.gov.cn/sheninfo/specialdetail.aspx?Id=9085e4cc-fc63-43f6-b138-f08fe4787179)
  includes Professor Chang's description of commercial-Gothic/Art-Deco
  stepped geometry, vertical lines, repeated geometric patterns at the top
  and steel doors/windows. Its actual nearly frontal photo by Zhang Xuefei
  shows 6 upper storeys above a taller podium, two isolated outer casement
  channels and four close central casement channels separated by three
  projecting narrow fins. The near-front 2017 photograph is **pre-restoration**
  and is used only for the aperture rhythm, aspect ratio and roof layout.
- [2024 restoration coverage, Shanghai Huangpu](https://sghexport.shobserver.com/html/baijiahao/2024/06/06/1344014.html)
  is the more relevant current architectural appearance; the same article's
  [Sina photo reprint](https://finance.sina.com.cn/jjxw/2024-06-06/doc-inaxuyst4261736.shtml)
  supplies exact downloadable reference images. Its restored north
  entrance has a tall stepped gray-stone portal, physically recessed
  lower entry doors, substantial recessed gray mid-spandrel and dark upper
  opening. The restored western side has tall podium casements, square
  upper steel windows, discrete AC housings, pale scored walls and stepped
  roof. A close repair image confirms thin steel rails and upper transom,
  while the site's current north image confirms absence of AC boxes there.
- The exact mapped northern frontage is 17.637 m. Approximate normalized
  manual landmarks on the near-frontal source image (625 x 1000 scale,
  lateral wall boundaries x=61 and 539, flank roof y=94, facade ground
  y=894) give a relative north body height of **29.519m**.
  This is **not** calibrated photogrammetry: no lens/pose solution or
  measured elevation. Use 29.5m north body, source-visible higher central
  parapet and fins, and an approximate 3.1m additional floor pitch:
  35.7m middle and 45.0m southern tiers. Exact footprint stays unchanged;
  the old 59.2m uniform 16-level extrusion was inconsistent with the
  published floor profile. Cut locations 44% and 70% of normal depth are
  bounded interpretations, not surveyed. The north side source y
  coordinates supply six relative row positions, rather than a universal
  window shader.

## Built geometry and materials

- True wall strips, individually recessed glass, separate steel sash
  rails, closed jambs, ribbed spandrels, three projecting north fins, small
  source-conditioned frieze relief, pale scored ashlar and gray stone
  plinth. The dark upper portal void is separate from recessed lower glass
  doors and gray intermediate spandrel. Four modeled steps inside
  the portal footprint lead to the recessed doors.
- The exact mapped polygon is divided into non-overlapping roof-band
  polygons. External walls split across interpreted tier edges; exposed
  vertical risers have conservative solid wall treatment. Native Three
  roof tests verify three separate height bands at their actual geometric
  surfaces. Shallow raised central parapet/cap and fin tops follow the
  photographed north skyline; no whole extra invented storey.
- West facing Sichuan Road and south tower sides have source-conditioned
  tall podium channels, narrow individual steel upper casements, restrained
  vertical relief and 34 physically modeled small AC units guided
  qualitatively by 2024/2023 street evidence; specific positions and
  dimensions are not surveyed. The eastern return has weaker evidence
  and simpler conservative openings; tiny notches use neutral closed
  walls, not fictional apertures. No source pixels or invented signage.
- Mineral materials use subtle synthetic neutral fallback diffuse, normal
  and roughness tile, with optional supplied licensed native PBR trio(s)
  preserving metric UV repeat (1.53m cast cement, 1.26m plinth). Caller
  adjusts texture repeat for source scan dimensions; no map mutation
  or disposal. Day/dusk/night controls use restrained approximate warm
  pier/cornice wash and occasional lit glazing. This is not luminaire
  photometry, true glass reflection validation or full-scene lighting parity.
- Geometry budget 40,102 triangles, 24 grouped draws. Main north uses 3D
  steel frame and rib geometry. Distant side openings retain real recessed
  panes and true depth jamb faces; thin sash rails and rib relief use
  oriented explicit surfaces rather than gratuitous boxes.

## Integration API

```js
import {JIALING_FACADE_IDS,addJialingFacade} from './jialing-facade-v1.js';
const native=addWestContext(scene,{terrainPlan,excludeIds:JIALING_FACADE_IDS});
const candidate=addJialingFacade(scene,{
  terrainPlan,
  // optional caller-owned native texture sets; omit for synthetic fallback:
  mineralMaps:{map,normalMap,roughnessMap},
  plinthMaps:{map:greyStone,normalMap:greyNormal,roughnessMap:greyRough},
});
candidate.setMode('dusk');
```
Only exclude the ID when the replacement is selected in an optional
comparison. Restore native context without that exclusion on baseline
runs. For reversible group comparison `candidate.setEnabled(false)`
does not alter underlying context; remove/dispose with `candidate.dispose()`.
Bounded optional `northHeight`, `floorPitch`, `tierCutFractions` permit
later camera calibration without editing the native map.

## Native and visual-proof scope

`node --test jialing-facade-v1.test.mjs`: five native tests passed.
- Exact 805.867 m² union, source footprint/height pins, positive orthonormal
  face frames, native perimeter conservation and robust disjoint risers
  near the mapped notch.
- **415 actual Three aperture-center rays**, zero misses, glass depth within
  3 cm; includes 42 north apertures (36 upper, 4 lower flanks, 2 entry
  regions). **286 oblique rays** also hit real glass or masonry.
- Three native downward roof rays confirm 29.5/35.7/45.0m body heights,
  plus the raised center parapet near north and solid masonry rays.
- Exact geometry and UV array equality with caller-owned scan overrides,
  optional map validation and disposal safety, bounded mode controls.

Separate private Drive proof includes lightweight CPU orthographic
z-buffer projections of actual exported Three mesh positions and material
colors. They show the source-relative north elevation and stepped west
silhouette; no source photo pixels, real PBR map sampling, actual WebGL,
browser, city surroundings or physically based lighting. The diagram is
for geometry verification only. Full representative root view and actual
visual quality selection are still required.
