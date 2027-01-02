# V62 – source-specific westward street context review

The native V61 review closed the distant vanishing point but the generic
nearest blocks still dominate most pixels. V62 integrates independent
source-specific replacements into the same actual street without changing
walk boundaries, prior material review settings, or default release.
Controls: `westFacades=review&westTerminus=review&inland=review`.
The original footprints 1196676110 and 380339984 are isolated from the
original context's material batches and hidden only while the matching
source replacements are visible. All other original context stays.
The three additions at the west terminus and 12 inland blocks use the
same WGS84-derived local frame; their printed dimensions are mapped or
reference-conditioned, not surveyed. The New One building receives its
specific curved facade/billboard geometry, not an invented brand logo.
The review preserves current walking route length; inland diagnostic
view is not a new walkable stop.

Independent source milestones:
- No98/Huiluo facade geometry: ca21c957998a8d6dc17a7f9263862826635d16af;
  42,436 triangles/33 draws, 192 recessed glazing rays pass. Optional
  mineral map uses existing mineral scan and physical 1.53m UV scale.
- West terminus: 1602ae4f102c0ea2412f8b341c0c5b291bb9cc6c;
  exact footprints, 246,880 triangles/20 batches. No201 tower height
  126m sourced from official municipal/architect evidence.
- V61 inland four named heritage and eight mapped rear buildings:
  149,549 triangles/77 building/material batches. Original geographic
  nearby street-width/elevation maintained along the continuation.
- V61 street life, optional `approachPeople=v61`:
  130df7894e27fc324631bf6c145d2f115ff52f11.
  Reuses exact 12 source actor GLBs; 12 additional far actors,
  grounded onto new actual native mapped floor, 5,121 unique route
  samples and 71 independent Three native floor rays. 156 pose tests,
  4.6–7.93mm contact clearance; bounded source identity and animation
  reuse. Additional far actor cost 39 max draws / 96,962 triangles,
  shared already fetched source assets. Neither actors nor western
  context changes the user's walking bounds; far actors need actual
  review before they become default.
  
Actual full-root comparison: `tools/verify_act34_v62_context_synthesis.py`.
Use the same material states, toggle exact original/new facade visibility,
and require exact OFF→ON→OFF restoration. Browser tests (SwiftShader)
are visual evidence, not hardware performance. No default changes;
Visual selection remains pending actual full-scene outcome.

## Actual full-root visual and performance observations (Jan 2)

Native 1.65m eye height, NanjingMid, heading 260°, pitch 4°, dusk,
640×410. OFF state uses the same prior selected V59 material layers.
ON switches all 17 source-specific new/replaced context footprints at once.
All 7 module native tests and 192 aperture rays pass. Actual browser:
 
| | Drawn triangles (all passes) | Calls |
| --- | ---: | ---: |
| V62 OFF | 2,310,202 | 419 |
| V62 ON | 3,628,069 | 809 |
| V62 restored OFF | 2,310,202 | 419 |

ON: mean RGB difference 1.539/255, 7,429 pixels change by >8 in one
or more channels. Restored OFF is byte-identical to V62 OFF; no browser,
network, terminal, connector or Nanjing errors. V62 OFF is **not**
pixel-identical to V61 OFF (mean 1.107/255, 16,699 pixels >8).
Its six extra calls result from splitting original material batches to
permit reversible replacement. Visual differences between baselines are
small, mostly lighting/ordering; no claim of cross-version exactness.

Visual inspection: skyline at the end of Nanjing Road is more continuous
and the additional façades make the far street recognizable. This is
not an adequate visual jump for the +1.32M submitted triangles and +390
calls, and the large near dark generic building remains distracting.
No default promotion. 2D exact mapped rays from this camera show the
nearest west context obstruction at bearings 221–245° is
OSM 1196704494 (新黄浦金融大厦), ~60–80 m behind the Palace Hotel;
OSM 1196704492 (Jialing Building) is next at ~134–143 m. Both currently
use an approximate 59.2m height and generic facade shader. Prioritize
source-confirmed near façades before adding distant detail. Potential
next efficiency work: a low-frequency model-derived facade atlas/LOD
for distant context, tested from fixed near and far native viewpoints,
preserving actual near recesses and silhouette.

## Actual optional street-life native A/B

Same fixed 1.65m NanjingMid dusk view as architecture review, with all
V62 context ON in both variants. Exact actor-disabled frame matches
the previous V62 architecture ON PNG byte-for-byte, despite actor source
payload initialization. Actor-disabled 3,628,069 triangles/809 calls;
actor-enabled 4,008,769/962; exact restored baseline, no errors or
external requests. Added +380,700 triangle submissions / +153 calls
across full passes. 4 near actors visible, 12 far native animated
actors enabled (79.6m+ from eye point, mostly very small in this view).
863 pixels change >8, mean RGB difference .153/255. Actual image
shows restrained pedestrian activity, but overall street remains too
empty/synthetic; a single static view does not prove walking animation
or contact shadow quality. Keep optional; optimize expensive distant
actor geometry and verify near views and motion before any promotion.
