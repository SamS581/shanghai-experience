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
