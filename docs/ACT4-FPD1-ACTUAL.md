# FPD1 upper cabin physical detail actual review

Source `ba5ab82ec497d856ca3d1183b08ea1353c129a0d`. Exact native F06
vessel, FCV1 illumination/glass and optional museum configuration selected
in a vessel-local day view at 1.65 m. Three matched OFF/ON/OFF actual
WebGL frames pass with exact restore and zero errors, failed or external
requests.

| Variant | Aggregate triangles | Draw calls |
|---|---:|---:|
| Original FCV1 cabin | 238,348 | 53 |
| FPD1 physical details | 260,472 | 56 |
| Restored | 238,348 | 53 |

Observed mean RGB difference 2.5684/255 and 7,268 pixels with maximum
channel difference >8. The pale window casings resemble the source
vessel better than the old broad black annulus, but there are dotted
edge artifacts around some distant rings and the ceiling trim. The
cabinet and roof still feel too clinical; exterior city and real
reflection are intentionally absent in the vessel-local test. Keep
optional, no production or photorealism selection. Diagnose subpixel
seams and any overlapping annulus depth while retaining physical
gaskets, pane openings and native route. Source-backed FPD1
refinement underway. Verified private actual proof and manifest saved.
