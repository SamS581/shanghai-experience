# Actual native Cycles source transport decomposition

This diagnostic uses the exact raw 640×410 32 spp linear EXR from
the source-native Mid195 lookdev and sparse native material-role
projection (4 px grid within the upper facade; masks omit street
props and reflected surfaces, so they are not exact visible material IDs
for all layers). No photo pixels or light-groups data entered the
calculation. Source EXR SHA-256
`f77c88d00cf8ef6c4144bc18e8cd2450a06769f50d85d2ef6d044dc18943f2a5`;
native role mask SHA-256
`9773ede0c677bc8e2b70cb593dbd78255273e0c565a1730c90d60189f4b1b56a`.

Using [Blender Cycles passes](https://docs.blender.org/manual/en/4.5/render/layers/passes.html),
multiply direct/indirect diffuse and glossy contributions by their
corresponding native Color pass, then add direct emission and environment.
No AO multiplication or new image texture. Actual reconstructed scene-linear
Y matches Combined to mean absolute 1.38×10⁻⁹ and maximum 1.63×10⁻⁷.
These are energy fractions of sparse source samples, not calibrated light
measurements, photographic error or display-space averages.

| Source role | Samples | Direct diffuse | Indirect diffuse | Combined glossy |
|---|---:|---:|---:|---:|
| Cream | 1,655 | 83.15% | 10.69% | 6.16% |
| Red | 1,182 | 66.15% | 17.71% | 16.14% |
| Trim | 1,631 | 82.05% | 4.84% | 13.10% |

The actual direct pass carries most upper-wall energy, concentrating at
the fixture-adjacent bands. Direct includes world + fixture contributions;
separation needs explicit light groups. Medians are much lower than
energy-weighted totals due to spatial contrast and 32-spp noise. The
window/display cards dominate the Emission pass: this exposes exactly why
the storefronts remain visibly flat despite path tracing. Glossy camera
dependence is particularly significant on red and trim; do not bake it into
diffuse/albedo. The next hero bay should use actual fixture shape/placement
and source-constrained contact and indirect irradiance, preserving genuine
material reflectance and view-dependent optical response separately. After
geometry and source fixture revision, UV2 bake physically plausible direct
and indirect contributions and independently compare translated views.
No source geometry/shader/default edits are made by this diagnostic.

A private actual proof sheet uses 4×4 linear box pooled raw contributions
for broad transport inspection and the same AgX EV+2.4 display transformation.
This makes no new surface detail and is not a new rendered scene. Reproduce
from raw files with `tools/analyze_cycles_transport_review.py`.
