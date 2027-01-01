# Act 3–4 joint metric diagnostic 01

**Not the final vertical slice.** This is the first actual same-scene
integration of three independently developed workstreams; it is not the
five-act playable tour or a navigation, performance, or historical-accuracy
release. Main remains untouched.

## Exact inputs

- East bank / night and blue-hour geometry and materials:
  `0b8ee464bf0e4f73c0f95461950bdbc0e50dd2db`; see
  [physical waterfront v3](PUDONG-PHYSICAL-WATERFRONT-V3.md).
- Peace Hotel, Bank of China, Palace Hotel and ten-block architecture/road
  foundation: heritage v2 `816bd93b6c6ed43305e19b347f44d0aee7134d85`.
- Dongjin ferry F01 `fca3e9b339d5412ee35a31cfca286d52fb1267d3`; F02 is
  pending further Codex usage. This diagnostic intentionally freezes F01.
- `tools/restore_act34_components.py` reproduces the exact code of the two
  independent branches from pinned commits into ignored `.slice-components/`.
  It verifies the 3,371,259-byte private heritage material archive SHA
  0b5cd36eebb71d79d1731fe1fd5b84a25b692a888434d2df9420b0f5c7f617d1
  before restoring licensed textures. No copying from mutable active agents'
  working directories and no public textures.

The common easting/southing frame was checked numerically across independent
modules at three landmarks, without scale changes or folded geography.
The ferry uses the F01 geographic trajectory with the actual 967.4 m terminal
chord, not the 600 m folded greybox. Both pier parents are static. The vessel
is translated and rotated as a single object; the camera remains 1.65 m above
its local deck at two translated progress positions. The deck is provisionally
3.5 m above the modeled river level, chosen so the visible hull intersects
water; not a measured tide/boarding solution. Actual scheduled crossing
duration and 19:15 service still have the documented mismatch. No claim
of a real boarding connection or uninterrupted walking across the full route.

## Geometry and lighting integration

- Used the heritage v2 OSM-aware pavement/road and wet reflection. Both the
  west wet-street reflector and east river mirrored view render the same
  physical 3D city. Each hides the other reflection surface while its own
  reflective camera runs, preventing nested recursive reflections.
- Prior owner's existing physical fence provided type and section dimensions
  (granite stone piers, capped top, seven/eight narrow tension wires and tall
  lantern typology). Its absolute prior path disagrees with new mapped deck
  edge by up to 7.8 m at the sampled north section: do not silently import it.
  Rebuilt provisional continuous fence on the 420 m mapped deck edge, with
  physically textured granite, curved chamfered caps, slender steel wires,
  curb and seawall down to the modeled water surface. Approximate 1.28 m rail
  height, 1.75 m post pitch, 13 m granite pier/lantern pitch retained as
  staging geometry, not a measured fence survey.
- 119 additional actual west OSM footprint exteriors outside the 11 detailed
  heritage IDs prevent an empty street horizon and fill the southern ferry
  departure view. Estimated map heights and generic unobserved facades remain
  explicit **context only**; they cannot qualify as lifelike architecture.
  Underlying static west bank land and seawall follow the mapped shoreline.
- Adjusted shared light response rather than editing the pinned ferry source.
  Point lamps, window lighting and source-derived east lights remain distinct.
  Initial fixture test revealed severe close-lantern bloom; corrected
  luminaires to unlit warm glass with separate modest physical illuminator,
  rather than self-lighting emissive glass. Aft deck viewpoint was moved to
  the correct open end for looking west.

## Actual verification

Run after restoring private manifests and the exact code inputs:
```sh
git fetch origin dot/heritage-vertical-slice dot/ferry-vertical-slice
npm ci --cache /tmp/shanghai-neon-npm-cache --no-audit --no-fund
python tools/restore_act34_components.py --heritage-materials private-assets/act3-heritage-v2-materials.zip
./node_modules/.bin/esbuild act34-joined-preview.js --bundle --format=esm --outfile=dist/act34-joined-preview.js
python tools/verify_act34_joined.py --out private-review/act34-joint
python tools/pack_act34_joined.py private-review/Shanghai-Act34-Joint-Diagnostic-01.zip
```

The test is a sequence of eight actual 1000x650 translated camera inspections
and ferry positions. Verify all images rather than infer visual quality from
triangle counts. The final exact extracted package passed all eight views with zero browser errors and zero failed requests, and all eight prior Node tests passed. The first view has fully decoded textures after awaiting the material load. The earlier uncorrected scene rendered eight views, but
revealed the overexposed lantern and an unsafe visual claim about the west
view; retain the final corrective proof and report as separate artifacts.

The private local-server package lists all 32 input files and SHA-256s in
its internal manifest. Extract it, run `python -m http.server 8789` from the
Act34 folder, then open `http://localhost:8789/act34-joined-preview.html`.
The camera station keys 1–6 inspect both banks and the F01 ferry. No reliance
on online map services; the package contains owner-private photo derivatives
and must not be shared publicly.

## Remaining quality bar

Even with an integrated geometry/lighting foundation, the actual city is
still an empty synthetic environment. Street context remains blocky; near
building material seams and incomplete facade microgeometry, ground/rail
pitched sections, realistic pedestrians/trees, full city lighting and distant
horizon still need work. Ferry interior remains schematic. West-facing ferry
view south of detailed 11-building block remains mostly generic map masses.
This is the visual baseline to upgrade, not a final acceptance measurement.
Do not start scaling to all five acts until a coherent representative slice
reaches the user's lifelike expectation.

One additional camera-fit diagnostic on Lloyd Tudor's 2024 dusk reference
used the documented 36mm nominal full-frame EXIF lens and eight manual
skyline marks. Both the prior model and published-height variant yielded
implausibly low camera heights (lower-bound 2m vs visibly elevated photo),
cropping bounds and held-point errors. No global photo projection or geometry
update was selected. A future step should use physically reliable
architectural dimensions/axis surveys, independent camera constraints and
licensed per-surface detail rather than warp the whole view. The municipal
official [Pearl Tower source](https://www.meet-in-shanghai.net/en/pudong-new-area/the-oriental-pearl-tv-tower-341119/)
gives 468m tower height and observation deck levels. The prior photo-derived
model top is only about 454.6m relative to its approximate base; resolve that
discrepancy before final geometry selection. See also 2026 study
[A Study on the Optimization of the Dynamic Visual Quantitative Method for
the External Spatial Form of Super-Large Cities' High-Density Waterfront
Iconic Building Clusters](https://www.mdpi.com/2075-5309/16/1/93), Table 2
for an independently sourced height schedule; verify primary architect
sources before changing individual model geometry.

Private checkpoint manifest: `05_manifests_and_checkpoints/Checkpoint-Act34-joint-diagnostic-01.json` (package and actual final proofs). The diagnostic ZIP is 14.37 MB, 32 referenced files; all per-file SHA values checked after packing.
