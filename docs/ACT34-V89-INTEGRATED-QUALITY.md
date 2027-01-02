# V89 integrated Act 3–4 visual quality checkpoint (2027-01-02)

**Status: technical integration passed; visual/performance release gate failed.**
This is the first joined review of the latest engineering Palace survey V76,
V85 denoised source lighting and metric brick/cream, Peace PRV86 three-bay
source geometry, optional native V79 crowd, physical continuation/shoreline,
and source FC1/FRo1/FM1/FR1 ferry interior/rail. All normal scene groups are
available to the renderer; no local hero isolation. We explicitly upgraded
skyline atlas to full detail. Query and exact toggles are in
`tools/verify_act34_v89_integrated_quality.py`. All features remain optional;
this is a proof of integration, not a new selected production preset.

The initial attempt failed closed because the driver omitted mandatory
`palaceBrick=review`; no geometry pin was loosened. The corrected driver
qualified all source-native geometry/material candidates, crowd 32 source
models, native Nanjing, connector and terminal checks, and exact skyline
upgrade. 4 actual 640×410 dusk frames at 1.65 m, no errors, failed or
external requests. No user camera override proposed; these fixed poses
are quality review diagnostics.

| Actual view | Aggregate submitted triangles | Aggregate calls | Software wall seconds |
|---|---:|---:|---:|
| Nanjing start 78° | 6,934,407 | 1,486 | 157.76 |
| Nanjing mid 195° | 7,625,394 | 1,173 | 44.27 |
| Bund reveal 95° | 4,076,600 | 936 | 3.23 |
| Ferry east 80° | 1,745,309 | 450 | 21.58 |

These are aggregate renderer submissions across passes and cloud CPU
SwiftShader timings, **not** per-main-pass counts, measured VRAM or hardware
FPS. The 1M triangles/250 draws target is not met. The initial large shader
and scene cost vs subsequent frames needs instrumented per-pass profiling;
we will prioritize exact sampled reflection-footprint and source-preserving
culling, not wholesale visible-detail loss.

## Visual audit (actual four frames)
- Start: recognizable canyon and Oriental Pearl silhouette, more coherent
  physical masonry and wet paving than the old warped photograph, but
  excessive uniform amber facade light, black retail apertures, flat
  wet-stone response, synthetic spectators and poorly layered distant city.
- Mid: the repeated bright terracotta/cream cornice bands look too saturated
  and uniform, central dark pole obstructs this particular review frame;
  daylight-like façade details and roughness/soft light are not balanced.
  Recessed windows have geometry but mostly featureless dark glazing.
- Reveal: recognizable skyline and reflective river; parts of the low bank
  are brightly colored and simple, several tower silhouettes/materials still
  too thin or faceted, horizon insufficiently atmospheric. R5 is not used:
  old V52 branch water and Pearl source enhancements need exact registration.
- Ferry: source-native transparent glazing reveals the full exterior;
  floor and walls remain too uniform, dominant seams and harsh flat ceiling,
  unconvincing indirect illumination. Actual source-backed diffuse opening
  field and dielectric reflection are promising independent tests.

Priority: (1) source directional local storefront reflection + coherent
source-backed lower illumination, (2) source-based cabin irradiance/finish,
(3) higher-fidelity static humans (V90 real scanned clothing, stance, foot
support) while keeping existing moving cohorts, (4) physically source-informed
wall/atmosphere balance and (5) exact reflection work reduction. No simulated
metrics alone certify photorealism. Full five-act production remains gated by
Phase 2 actual full-scene quality and target hardware performance.

Private verified actual proof `Dusk-to-Neon-V89-integrated-actual-proof.zip`,
SHA-256 `3560e332b1c83921ffc9e3f7703148c57be161e6df0935966ab466f029fedce1`;
four-frame comparison JPEG and matching private manifest stored in the user's
Shanghai Experience Drive hierarchy. No image or private ID in Git.
