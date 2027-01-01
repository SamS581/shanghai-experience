# Act 3 western bank: source-conditioned near-field context, V4–V5 diagnostic

**Status:** optional standalone near-field candidate, not integrated into main, not photoreal. The biggest V3 failure at normal 1.65 m eye height was the unpopulated, implausibly flat city-facing space. This experiment targets the whole pedestrian composition, not more masonry micro-patches. The upper promenade, lower road/plaza, planted separation, lamps and foreground seating must have consistent depth when translated. Actual camera pairs are preserved privately.

## Source controls recovered read-only

Reused geometry/evidence from the owner's previously saved Shanghai Bund recovery archives, not an old HTML/scene or image viewer:
- CP555 `Bund-CP555-canopy-road-private.zip`: 145 surveyed-*candidate* road cross-sections from earlier **mapped and inferred** geometry (not a survey). Reuse the local grade only; retain current OSM road alignment.
- CP559 `Bund-recovery-559-private.zip`: 86 m seating profile derived from 13 fitted source nodes (median camera-balanced residual 0.093 m, height .330–.496 m; width .55 m was inferred); 27 shrub crown centers/radii; road emitter candidates. Only the three positions previously visually confirmed (23, 14 and 12 independent bright views, camera spans 80.74, 50.74 and 38.14 m) become modeled fixture anchors. Pole shape, luminous power and fixture details remain estimates.
- CP561 `Bund-recovery-561-private.zip`: 774 supported lower planting cells, 173 fitted rear-guard/bed profile samples, 10 conditional inner street tree centers/heights/radii. Three additional trunk triangulations were accepted for further validation (max residual .29–1.41 px from two training views); first three failed and are never imported.
- CP592 `Bund-recovery-592-private.zip`: 15 independently supported ornament crown envelopes from 48 training cameras, median camera support 4–11; 4.525–6.775 m modeled heights. Root elevations originally inferred at -3.4 m. The *previous* low-density CP598 trees became thinner than the reference and were rejected in two actual independent views. We reuse the positional evidence, not the rejected vegetation geometry.

All four original private ZIP hashes and exact input members are preserved in the private control package. No raw photos, Drive IDs, or non-redistributable source bytes in Git. These derived source controls remain private until their redistribution rights are resolved. OSM attribution and limitations from V3 continue.

## Geometry and rendering

The prior upper deck ground datum varies; the central old fitted planter profile is approximately -2 m, rather than zero. Southern old deck datum estimated from the two registered camera heights minus the required 1.65 m eye height. V5 translates each local street grade and candidate building base consistently with that local deck (rigid per-building offset, no facade shear). Keep the original root world EN horizontal frame. Do not equate the inferred local elevation to a new survey, and do not automatically alter the integrated walk.
- Source old road level is locally about 1.4 m below central deck, about 3.8 m below southern deck. Standalone V4/V5 standalone ground strip changes only those bounded sectors; no root river rail/seawall duplication.
- Source-adapted branch geometry: broadleaf photo texture cut out at twig scale on differently oriented small planes, real tapering 3D trunk/branches, normal and roughness maps. No camera-facing complete tree billboard. **Not a botanical identification:** the source foliage is a rights-cleared broadleaf analogue; bark is a Platanus PBR source. The V5 candidate renders 24 tree crown envelopes, excludes four candidates (outside bounded support or central map/deck conflict), 768 supported cover cells, 27 fitted shrub envelopes, 3 conditional actual emitter centers and the original 86 m ledge. Added planting/seat/light geometry has ~134,208 triangles; original heritage buildings ~938,940 triangles. Four merged plant material batches. No hardware FPS claim.
- The southern edge is a *provisional* canopy-clearance envelope, widened from the purely OSM walk edge where the original measured ornament center actually intersects it. Retains >=3.8 m model walkway at control samples; not a precise retaining wall survey.
- Physical upper ground/curb, opaque soil, seating ledge. Lower road uses standard PBR rather than a reflecting sheet at the upper deck level. Existing planar wet reflection retained for upper ground only. Dawn/dusk lighting remains diagnostic; root is handling integrated lighting.
- Actual central 1024×768 eye-height (1.65 m) browser render at EN(9.4,7) and a 5.385 m translated position EN(7.4,12). V3 is the baseline; V4 first tested the ground+trees and rough low-cover; V5 is the expanded seating/plant/light context. Southern pair at EN(45.4,194) and EN(43.2,199.2), same fixed camera target; no alignment claim versus archived source camera, because the new visual scene is still diagnostic.

## Material provenance and reproducibility

[Poly Haven Bark Platanus](https://polyhaven.com/a/bark_platanus), [Tree Small 02](https://polyhaven.com/a/tree_small_02): CC0. Five original 1K maps were verified against Poly Haven API MD5 and SHA-256 recorded privately. Plane bark color, GL normal and roughness; broadleaf diff and alpha cropped from selected clean single-leaf UV regions, recomposed into small translucent twig planes. No generated full-scene texture. Existing V3 rights-cleared granite maps used for modeled stone; original V5 render shows some streaking on ledge because metric atlas UV still needs refinement.

Private package names in Shanghai Experience:
- `act3-heritage-v3-materials.zip` cumulative initial textures
- `act3-heritage-v5-source-controls.zip` (5,272,879 B, SHA256 de3d8178f901d449ec0efbccaaccdac10a720740f829e177f5a8d9b5761c71b3)
- `act3-heritage-v5-materials.zip` (1,125,977 B, SHA256 86696b42253e0ae74d3611603845c916a247582400b3730c8954aa84d77c7e79)
- proofs/manifest stored separately (see follow-on visual checkpoint).

After checkout of the heritage branch:
```bash
npm ci
mkdir -p private
unzip act3-heritage-v3-materials.zip -d private
unzip act3-heritage-v5-source-controls.zip -d private
unzip act3-heritage-v5-materials.zip -d private
# optional regenerate from original recovery ZIP files in private/old-control:
python scripts/heritage-street-controls.py
# optional regenerate maps from exact archived originals:
python scripts/heritage-street-materials.py
npm test
npx esbuild heritage-preview.js --bundle --outfile=dist/heritage.js
python scripts/heritage-render-v4.py --browser /path/to/chromium --variants 3 5
```

19 repository tests pass including the two new terrain/edge unit tests. Test camera selection in actual render proof is not a full walking collision test. Before selecting or merging, reconcile actual metric upper deck and root shoreline, independently check plant/seat volumes against whole route clearance, inspect lower terrace transitions, street vehicle and crowd scale and final lighting. Visually V5 improves the entire ground-to-facade gap, but the stage still reads as a synthetic scene because of uniform simplified buildings, cutout foliage and lack of pedestrians/road traffic. Do not call it final photorealism.

### Subsequent V6 clearance correction
The V5 southern translated original pose EN(43.2,199.2) is **not a valid walking pose**: it falls 0.332 m landward of the provisional corrected edge, although the eye Y=1.65 m. Preserve the earlier archive as historical diagnostic only. V6 proof archive supersedes that one V5 comparison with a rerender at EN(46.4,199.2), which has adequate modeled clearance; see `ACT3-HERITAGE-V6.md`. The other three V5 matched eye-height poses pass the local modeled boundary. The original V5 artifact hashes and rendered images remain unchanged.
