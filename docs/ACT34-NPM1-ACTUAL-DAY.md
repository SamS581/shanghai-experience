# NPM1 physical East Nanjing surface: actual independent/material/transport review

Source branch dot/nanjing-physical-paving-v1, a9614f696af52ac0527a16a1b7718cd0c4552b34
and reproducibility supplement 8cafcb8b1adae2f48a3c4d8140ddf691d775bdc3.
Source-pinned 5,760-triangle floor, same material/UV owner/mirror target;
independent matte stone correction and native mapped building-massing
daylight sun/sky visibility field. Actual West-local retained pavement,
heritage, context, mirror; not full river or hardware performance proof.

Actual Peace Mid287/14, 640×410 native 1.65m, fixed daylight camera.
Five actual frames, all 1,748,723 triangles / 468 draws. Exact OFF restore,
zero browser errors, failed or external requests.

| Variant | Mean abs RGB | Pixels >8 |
|---|---:|---:|
| Material only | 1.47874 | 28,195 |
| Transport only | 2.73362 | 23,850 |
| Joint | 4.21442 | 28,303 |
| Restore | 0 | 0 |

Mapped geometric shadow is clearly visible and the ground reads warmer and
less glaring. Source confirmed actual beige-gray granite with matte and
rough finishes. The earlier brightest square inserts are still visibly
present but substantially less intense. The street still falls far short of
photorealism; facades need their own physical day transport and material.
Fixed projected native V56 interior tile sample set (same sampled pixels
for all variants, only baseline luma >80 excluded; no true depth-buffer
occlusion or calibrated image target):

| Finish, distance | Native sample count | OFF >235 | Material | Transport | Joint |
|---|---:|---:|---:|---:|---:|
| Satin 2–50m | 413 | 44.07% | 10.41% | 37.29% | 1.45% |
| Satin 20–50m | 85 | 74.12% | 50.59% | 44.71% | 7.06% |

Rough-stone median display Y 202.77→190.41 material /192.20 transport/
179.55 joint, satin median 230.56→215.84/225.70/209.20. No measured
BRDF, survey or photorealism claim; numbers corroborate visual proof
of reduced over-gloss and spatially coherent source-mapped daylight.
Keep optional pending translated Palace/down and dusk/night appearance
checks, preserve source true mirror and no transport in dusk/night.
Private actual proof/checksum manifest saved.

## Additional daylight actual view verification

After reconnecting from a temporary workspace reset, actual translated
Palace (Mid195/4) and downward Peace (Mid287/-14) reviews completed
all six frames at 640×410 native 1.65m, source west-local. Both source
OFF restores exact, no browser/failed/external requests.

| View | Triangles/draws unchanged | Joint MAE | Pixels >8 |
|---|---:|---:|---:|
| Palace | 3,072,702/451 | 13.10158 | 73,921 |
| Down | 1,756,567/474 | 28.24303 | 165,461 |

The Palace gray, uniformly lit foreground becomes warmer and visibly
muted. The downward Peace view confirms the coherent source-mapped
long shadow and restrained material tone in a larger near-ground
image. Some satin insert squares still appear too white at glancing
angles, and the color contrast/artistic model is not yet a convincing
finished street. This is a materially visible improvement, not
calibrated or measured source photometry. Preserve as optional day
candidate pending dusk/night independent material/transport checks.

Single-boot multi-mood harness syntax checked; same source OFF/ON/OFF
native camera, exact restoration, daylight-only transport must
be pixel-identical in dusk and night:
```sh
CHROME=/tmp/chromium python tools/verify_act34_v89_paving_physical_moods.py --root . --out private-review/npm1-moods --views down --moods dusk night --size 640 410 --variants transport joint
```

## Dusk/night negative-control and material assessment

First strict actual dusk transport-only gate failed by a single channel
code in one pixel, not a physical illumination effect: mean abs RGB
1.2703252e-6, max1, 0 pixels >8. The original failed proof is retained.
Actual alternative shader mathematically identity but its compiled
floating-point path can round differently. Explicit bounded gate now
requires max1 and at most eight altered pixel positions, while the
subsequent source OFF restore must still be byte-identical.
Single-boot actual dusk and night at fixed 1.65m downward Peace both
passed: four frames per mood; transport-only each exactly one changed
pixel, max1, no >8, both full source restores byte-identical.
All 1,756,580 triangles / 487 draws, zero browser/failed/external requests.

Joint material + transport: actual dusk MAE10.51675, 165,474px>8, night
MAE8.50778, 162,215px>8. The candidate darkens the warm surface and
reduces sharp near-floor reflection highlights. Muted daytime stone is a
credible improvement but the darker post-rain neon material quality is
not independently convincing; retain previously qualified source dusk
and night appearance for now. Review-select the daytime combination only
in a future reversible integrated lab; no production/main change.
Native daylight-only transport remains protected; do not claim exact
cross-mood transport-only identity beyond sub-code rounding.
