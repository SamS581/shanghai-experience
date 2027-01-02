# Shanghai Tower T1 actual physical material review at dusk

Source checkpoint 367d4354b9b9b6b1f40a3efcef301c484c635011
(dot/shanghai-tower-worldheight-v89): correct inverted glTF V-based height
using physical world Y; retain exact exterior geometry, analytic antialiased
level rhythms and a separate inferred inner curtain-wall depth, no new geometry
or passes. Exact compiled SHA e4b512c1633522cdebbaf1eefd4595f47c41c2089a449b29cdba158c063c2949
restored after reset from verified private overlay.

Actual native east-asset scope (not water/rest of city), 1.65 m at two
translated Bund stations and closer ferry station. All OFF/ON/OFF restore
pairs pass, same geometry/draw count, zero browser/failed/external requests.

| View | Size | Triangles/draws | Mean RGB abs difference | Pixels >8 |
|---|---:|---:|---:|---:|
| reveal | 640×410 | 1,067,584/205 | .16523 | 1,682 |
| revealShift | 640×410 | 1,067,536/202 | .14195 | 1,474 |
| ferryEast | 768×512 | 439,680/78 | .41417 | 5,242 |

The actual glass is smoother and correctly coherent in the translated views,
without the old noisy mottled panel artifacts. It is still too dark and uniform
in comparison with the source photo and especially noticeable from the
closer ferry station. Numerical appearance-only crop from the source reference
in the source branch has median central skin/nearby sky ratios approximately
.50/.52/.55 (not calibrated exposure). Illustrative fixed rendered upper
central crop reveal [448:459,118:181] shows .41/.41/.43 vs nearby sky, whereas
the original .54/.52/.54 is closer in median brightness but visibly mottled.
Translated sample [315:324,143:202] roughly .38/.39/.42. Different camera
angles/exposures mean this is a directional look-development diagnostic,
not held-out image error. Do not select as production or apply global gain.
Next compare bounded physical inner occupied-stack radiance while retaining
the exact glass geometry, world-height coding and controlled reflection.
Three actual scope proofs are saved privately with SHA-256 manifest.
