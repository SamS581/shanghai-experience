# Pudong source-aligned context architecture, moving water and distant bank

A new opt-in source-informed reconstruction of three formerly generic mapped
buildings: Wanxiang (gmp 80 m, square grid in white natural stone with paired
storey openings), Foxconn (Kris Yao | ARTECH, four detached-looking upper
slender volumes with physical folded V glazing), Bank of Shanghai
(Tange, 230 m main body and 46 floors, pale stone wings and central
recessed curtain wall with inferred antenna details). See
reference/pudong-context-architecture.json for primary pages and photographic
reference links. No architect image bytes included in the repository or
rendered asset; exact panel widths and hidden sides are inferred.

The exact native three material primitives alone are hidden, and 16 obsolete
horizontal native roof triangles are removed from the shared context material
only when every vertex is at the corresponding original roof height and inside
the mapped footprint with a narrow tolerance. Wanxiang 6, Foxconn 2, Bank of
Shanghai 8 removed. V1 exposed obvious floating original roofs; V2 removed those
and V3 increased depth separation behind the physical glazing to suppress
fighting. Added geometry triangles 9,468 / 24,576 / 6,980; three source-supported
architectural identities, no measured facade survey. V3 eight actual renders
including five fixed physical eyes and three separate conditional camera
comparisons; prior eight matched views; zero errors/failed/external requests.
Exact conditional source pose uses each source image's own native aspect ratio.
No camera alignment or photo-fit metric is asserted; the source2 Wanxiang
width and position differ visibly in the conditional views. Recognizable
architecture, but dense surroundings and many forms still synthetic.

## River, bank and low waterfront
- **River chop**, opt-in query riverchop=1, introduces directional mixed,
  wave-group-modulated physical world-space normals while retaining planar
  scene reflections and Fresnel. Ten actual paired views, including temporal
  comparison. Prior bottom-100px change fraction >4 RGB = 82.571%, candidate
  81.192%; skyline top-350px MAE 0.00651 and 0.00998, respectively.
  The candidate breaks mechanical horizontal repeats and makes the water
  somewhat more irregular. Still a synthetic river; not measured wind/tide.
- **Bank life**, opt-in banklife=1, adds bounded scattered distant lower-bank
  light fixtures, 103 anonymous low-LOD visitor silhouettes, 61 with bounded
  walking motion, 83 candidate recessed lamps; native support 308/311 tested
  intersections, 3 rejected. The actual photo-supported inspiration is
  intermittent warm and violet wash, garden/terrace light from the MAP
  lighting design: https://lobsintl.com/project/museum-of-art-pudong-map/.
  All positions are inferred on the exact native mesh, not surveyed or
  identities from photos. Ten actual matched eye views incl. closer bank
  and motion prove it loads; still visibly simplified, distant only.
- **River hero2**, opt-in riverhero2=1, changes the Convention Center's
  recessed tall arch-head glazing and physical steel/stone surround,
  horizontal floor illumination on globes, and MAP Great Glass's
  restrained generated cyan/pale gallery light rather than a blown-out
  flat rectangle. Based on official architect and physical lighting design:
  https://www.jeannouvel.com/en/projects/shanghai-pudong-art-museum/ and
  https://lobsintl.com/project/museum-of-art-pudong-map/. Actual source2
  photos show tall arches and glass spheres. Ten paired actual views,
  skyline temporal MAE <.01; changed geometry and lower screen bloom
  visible but no exact lighting schedule. Optional candidate, not final.

The broader unobserved background facade shader (contextfallback=1)
is an experimental analytic view-dependent glass + tenant-floor fallback.
The first night view showed overbright window checker patterns; do not
promote it merely because total luminous coverage is increased. Preserve
native known/photo-supported material groups and more restrained defaults.

## Reproduction
Use exact prior private source asset manifests documented in PROGRESS and
RESUME. Build standalone entry bundles with the existing esbuild pipeline.
The three material/geometry source files are small; no new heavy inputs.
Run tools/compare_pudong_context_architecture.py with the private source2
and 3 camera configs and independent level-pose audit JSON, after building
dist/pudong-context-architecture.js from pudong-preview.js. The analogous
river-chop, bank-life and river-heroes-v2 scripts use separate immutable
bundles (same source, different output name). Use node --test
pudong-context-architecture.test.mjs. Private proof archive:
Pudong-East-Context-River-V3-Proofs.zip plus paired grids;
no runtime redistribution of private assets. No hardware FPS claim.
