# Deterministic direct diffuse transport research for the shared environment engine

**Diagnostic only: no runtime overlay, bake, renderer invocation or promotion.**
The source is the exact packed Palace PHB2 candidate (871,227 native triangles,
117 meshes, 306 area fixtures, 10 separate street sources), same local
geometry, fixed 1.65m Mid195 camera, original fixture powers/orientations and
source material. This independent CPU method addresses unstable Monte Carlo
texel confidence but has not been evaluated as a continuous atlas or engine
lighting binding. It must not be used to brighten geometry by arbitrary gain.
Consolidated engine work can reuse the tested transport equations and source
proof when a shared physically calibrated lighting pipeline is designed.

## Exact source convention

Blender installed v4.3.2 and this exact source tagged version:

- [scene/light.cpp](https://github.com/blender/blender/blob/v4.3.2/intern/cycles/scene/light.cpp), SHA256 `2b909f5439a471d6241ed8f4f29b14383fc01fe17604bc4805d495c62cbc242d`: normalized area light source default, rectangular area from axes, inverse area and normalized angular spread.
- [blender/light.cpp](https://github.com/blender/blender/blob/v4.3.2/intern/cycles/blender/light.cpp), SHA256 `a8f94c11354a3c8b64d1af13082d75d137b6b0d6ea5cac7dc258789f3e3cd3c2`: source strength light color multiplied by authored energy, source world transform and rectangle size/spread.
- [kernel/light/area.h](https://github.com/blender/blender/blob/v4.3.2/intern/cycles/kernel/light/area.h), SHA256 `2b2dd5789afae42ea7cae7b1b9b2a56e0f4268b9a6725c45e389572450e7114d`: softbox-grid angular spread attenuation proportional to `max(tan(h)-tan(theta),0)/(tan(h)-h)` for halfspread h (small-angle stable term), flux to radiance = `invArea / pi`. Full hemisphere attenuation 1. The source also clips the emitting rectangle to the cone-support bound; reproducing that analytically makes integration practical for the 306 fixtures.
- [kernel/closure/bsdf_diffuse.h](https://github.com/blender/blender/blob/v4.3.2/intern/cycles/kernel/closure/bsdf_diffuse.h), SHA256 `bd419e0aa6e89b8d0f57b3b6bb0af897374f3c984911f2bf242a3f4ed884e73e`: Lambert diffuse eval includes `cos(theta)/pi`.
- [kernel/svm/closure.h](https://github.com/blender/blender/blob/v4.3.2/intern/cycles/kernel/svm/closure.h), SHA256 `93145680838ce15e7ff2bd8f96d879b81dcfaf9da05f9044b5f87267c632be7a`: Principled diffuse uses Lambert only for effectively zero diffuse roughness (otherwise Oren–Nayar), layered material attenuation; this estimator does not replicate the full Principled BSDF, glossy/indirect/world, transparent shadow shader, or per-pixel stochastic filter. The independent camera AOV normal and diffuse-color are used only for diagnostics, not baked into an engine texture.

No third-party source code copied into this repository; formulas independently
implemented. All fixture powers are **relative source-authored units**, not
surveyed photometry or absolute lux. For a candidate receiver point P with
normal N and a rectangle source element Q, outgoing white Lambert radiance
is the integral over the fixture surface of emitted radiance times both
projected cosines divided by distance squared and pi, using actual source
visibility. In the source normalized spread convention `Le=power*RGB*spread(theta)/(pi*A)`.
Every light is considered; no guessed contribution threshold or global gain.
The cone bound clips each rectangle to guaranteed possible support, then
independent midpoint grids at 8, 16, 32 per axis converge. Ray tracing uses
`scene.ray_cast` on the exact native packed scene geometry with 0.15mm source
offset and endpoint margin. Geometric receiver normal and front-facing ray
check are independent, with separate AOV shading-normal comparison. Opaque
blockers reject; explicitly unknown alpha/transmission blockers conservatively
bound zero-to-clear direct visibility, not fake exact transparent shadowing.
No Blender render/bake calls.

## Procedure

- Exact source packed SHA256 `30e870f598a453e28fdc53c1d10a5610647c3b971b2017f4a9dec807d6ccd29e`.
- Independent synthetic source unit receiver from the earlier fixture-only
  direct+indirect normalization proof, 81 deterministic grid pixel samples,
  uncolored direct white-lambert analytic prediction times actual diffuse-color.
  This verifies absolute **relative-source** integration convention for a
  known Lambertian/no-world source, not a fitted photographic exposure.
- PHB2 actual source raw SHA256 `701fabd6cce8149b2fe11e2f483b116e1aaa55f611e9c1b02b3e13455148e972`.
  Extract only source-depth/eroded 718 actual ceramic role pixels from exact
  native source mask; 54 spatial samples in 8px tiles, chosen by positions
  (center closest and tile farthest), no intensity selection. Each pixel
  is independently rehit on the correct original ceramic native object;
  all 306 area fixtures from the actual packed Blender transform exactly match
  prior registered position/aim/dimensions/power. Raw scene AOV contains world
  and street sources excluded from this direct-fixture integral. Compare full
  mask tile means and both separately traced raw fixture-only seeds, no
  selecting high-confidence bright values, and report convergence and opacity
  uncertainty. The resulting source-sample table is a sparse diagnostic, not
  a map representing unobserved chart pixels.

Reproduce (source paths supplied by the existing private PHB2 manifests):

```
PYTHONPATH=/path/to/OpenEXR/python OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python tools/prepare_phb2_direct_aov_v1.py --root /path/to/PHB2-private-root --out private-review
OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 blender -b /path/to/Palace-PHB2-Cycles-Mid195.blend -t 1 --python tools/estimate_phb2_direct_area_v1.py -- --samples private-review/phb2-direct-area-native-samples.json --fixture-audit /path/to/PHB2-private-root/build/cycles-build-report.json --out private-review
PYTHONPATH=/path/to/OpenEXR/python OPENBLAS_NUM_THREADS=1 python tools/evaluate_phb2_direct_area_v1.py --root /path/to/PHB2-private-root --native private-review/phb2-direct-area-native-report.json --out private-review
OPENBLAS_NUM_THREADS=1 python tools/test_phb2_direct_area_integral_v1.py
```

CPU-only three unit tests validate angular-spread flux normalization, cone
clipping/frontside/receiver geometry, and deterministic smooth quadrature.
Results (native report and diagnostic summary, private checksummed artifact)
record source uncertainty; no candidate visual acceptance or engine change.

## Observed results — diagnostic only

The actual packed source contains 117 meshes (871,227 triangles), 306 area
emitters and 10 excluded spotlights. Registered fixture positions and energy
match exactly; maximum orientation discrepancy is 3.25e-7 and dimension/spread
discrepancy is 7.02e-8. 197,588 native geometry shadow rays included 123,410
opaque blockers, zero transparent-uncertain hits and no cap.

| Independent comparison | Result |
| --- | ---: |
| Synthetic Lambert receiver, 81 samples, actual/prediction luminance | .319527/.319569 |
| Synthetic receiver predicted/actual, no fitted gain | 1.00013 |
| Synthetic receiver mean/max relative error | .0499%/.1834% |
| Exact ceramic role gate / sampled pixels / spatial tiles | 718 / 54 / 30 |
| Predicted geometry-normal weighted direct luminance | .100329 |
| Complete actual scene AOV direct / indirect luminance | .106847 / .010648 |
| Two raw fixture-only direct seed means | .102739 / .106289 |
| Predicted / actual full direct | .9390 |
| Predicted / fixture-only mean | .9600 |
| Predicted occluded / unoccluded | .9528 |
| 8→16 / 16→32 quadrature weighted absolute relative change | .0919% / .0206% |
| Geometric vs actual AOV normal weighted absolute relative change | 1.05% |
| Tile prediction/actual full-direct p10/p50/p90 | .672/.942/1.126 |
| Tile prediction/fixture-only mean p10/p50/p90 | .797/.941/1.051 |

The full-source comparison includes world/street contributions outside the
estimator; it is not an absolute error measurement of physical fixture-only
direct transport. Agreement in synthetic normalization and aggregate real
source transport supports further investigation of deterministic area-light
quadrature in a shared physical lighting pipeline, not a local replacement
overlay. The sparse tile results still show material/sampling variation.
No full atlas, browser rendering, scene change, indirect transport, visual
selection or runtime integration was performed. Three analytical tests passed.
Under the current consolidation directive this checkpoint stops at diagnostic
source and private measured proof, pending shared engine phase gates.
