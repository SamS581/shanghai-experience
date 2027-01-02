# PHB2 continuous Palace physical environment and fresh diffuse transport V1

## Source/camera and actual built scene

PHB2 source geometry is the exact optional regular-bay derivative
`fbdde1e8388d9dc9a49caaba11918d7d96b0fe5b`; check
`docs/PALACE-HERO-EXTENSION-V2.md`. This offline physical experiment does
not change main or production defaults, add people/vehicles, or introduce
invented facade photographs. Recover the exact prior PCF native export
`Dusk-to-Neon-PCF-Cycles-native-export.zip` (21,642,291 bytes,
SHA-256 `e4c5c43d65492ccde0cc9a7e310895274d2a6b963e75dda823a97ad79256ec87`)
and PHB2 native geometry export
`Dusk-to-Neon-PHB2-native-proof.zip` (3,605,399 bytes,
SHA-256 `210b7f061989107a3033a2869102247c1a4ad6eef4a89800382f5c79212fa67b`)
from the owner-private Shanghai Experience Drive proofs folder and validate
each SHA before use. Source export JSON SHA
`e7b6d50401f4273a1c51f5ae9fe1dc8e469e0107be8c2eb02615a8f3db2eb4dc`;
PHB2 physical scene JSON SHA
`290c3ddb0252717389adb338a8ad302c852b96d2dd13a5c4d528bcddd9becef1`.

Actual Blender 4.3.2 build: 117 source-scope meshes, 871,227 triangles
(+23,844 vs original 847,383); new exact clay 63,860, ceramic 72,
frame 1,440 triangles. All new faces are source-compatible materials
and geometric depth, no inherited lightmap. Retained red/trim UV2
source interpolation is preserved but not path-traced a second time.
Original source geometry/materials outside the PHB2 delta unchanged;
source coordinate conversion is `(x,-z,y)` relative to the original
source camera origin. Native float32 positions, loops, all original UVs
and source geometry corner order are verified. No added world or fixtures.
The **306 source area fixtures** (including exact relative total source
radiometric strength 1390.341635 in authored units) plus 10 native street
lights are unchanged from prior physical reference. Source light fixture
locations, dimensions, aims and energy verified against original audit.
Original source relative HDR strength 2.222 and AgX EV+2.4 display
hypothesis retained; not absolute or calibrated photometry. Rejected PHB1
local aimed fixture not used. Actual packed camera Mid195, eye height
1.65m over true local floor, 51° vertical FOV. Packed 45 images, zero
unpacked; independent reopened Blender preflight confirmed all.
Standalone owner-private `Palace-PHB2-Cycles-Mid195.blend`,
37,748,077 B SHA
`30e870f598a453e28fdc53c1d10a5610647c3b971b2017f4a9dec807d6ccd29e`.
Full 640×410 32spp physically traced matched render has **not yet run**;
explicit exclusive CPU slot required. Packed default CPU1; two threads
optional only if coordinator authorizes.

## New diffuse transport UV, no rendered bake claim

Independent xatlas 0.0.11 running a single CPU produced fresh,
per-expanded-corner little-endian Float32 UVs preserving exact source face
order. We did not quantize, weld or modify any source triangle. Position
and normal hashes reconcile from Three through Blender transform;
`reference/phb2-diffuse-native-pins-v1.json` pins exact world-space
source attrs for the future optional runtime binding. All preexisting
native material coordinates remain bitwise unchanged; on new faces we
add only a fresh `phb2LightUV` (never old UV2). The native source normals
and exact source role identity persist. No inherited old baked UV applied.

| Role | full atlas | charts | nominal texels/m | strict interior pixel centers |
|---|---:|---:|---:|---:|
| clay | 4096² | 3670 | 48.36 | 3,116,408 |
| ceramic | 1024² | 36 | 28 | 136,718 |
| frames | 1024² | 120 | 36 | 127,018 |

All three atlases: same expanded source corner order, finite nonzero UV
triangle area, all UVs within bounds, exactly zero independently audited
interior pixel-center overlap within or between charts, 6px full packing
gutter. Preview half dimensions retain 3px gutter. Clay has 13,039
subpixel detail triangles in full tier; the atlas is for low-frequency
diffuse transport and not a substitute for high-frequency physical
surface normals, PBR material or native occlusion. Preview may have
additional microscopic undersampling; validate appearance and coverage.
Fresh actual Blender reopen preflight loaded each UV array into its exact
matching geometry and checked position and loop hash, old UV hash identity,
new UV byte equality, fixture record identity, source material and packed
image state. No source mutation persisted to the original packed scene.
The resulting UV inventory and preflight are private in proofs with
checksummed manifests. No baked texture, visual selection, or FPS claim.

## Reproduce / explicit exclusive slot

```bash
python tools/prepare_phb2_cycles_export_v1.py --source /private/PCF-native --hero /private/PHB2-native/geometry --out /tmp/PHB2-export
blender -b --factory-startup --threads 1 --python tools/build_palace_cycles_lookdev_v1.py -- /tmp/PHB2-export --output /tmp/PHB2-build --threads 1 --width 640 --samples 32 --fixture-scale 13.32 --world-strength 1
blender -b /tmp/PHB2-build/Palace-Cycles-Lookdev-V1.blend --threads 1 --python tools/prepare_phb2_packed_scene_v1.py -- --baseline-report /private/PCF-native/build-proof/cycles-build-report.json --hero-report /tmp/PHB2-build/cycles-build-report.json --out /tmp/PHB2-build
# Install xatlas==0.0.11 for Python 3.12; choose an allowed CPU from taskset -pc $$.
taskset -c 0 python tools/unwrap_phb2_diffuse_atlas_v1.py --export /tmp/PHB2-export --out /tmp/PHB2-uv
python tools/pin_phb2_diffuse_native_v1.py --native /private/PHB2-native/geometry --export /tmp/PHB2-export --uv /tmp/PHB2-uv --out /tmp/PHB2-native-pins.json
blender -b /tmp/PHB2-build/Palace-PHB2-Cycles-Mid195.blend --threads 1 --python tools/bake_phb2_diffuse_transport_v1.py -- --uv /tmp/PHB2-uv --packed-audit /tmp/PHB2-build/PHB2-packed-audit.json --source-build-report /tmp/PHB2-build/cycles-build-report.json --out /tmp/PHB2-preflight
# Last command without --bake is audit-only. Do not execute actual bakes or
# renders concurrently with browser/other heavy proof. Once coordinator
# grants exclusive slot:
blender -b /tmp/PHB2-build/Palace-PHB2-Cycles-Mid195.blend --threads 2 --python tools/render_phb2_packed_scene_v1.py -- --mode full --threads 2 --out /tmp/PHB2-actual
# Same packed source in a fresh Blender process; role-wise preview first.
blender -b /tmp/PHB2-build/Palace-PHB2-Cycles-Mid195.blend --threads 2 --python tools/bake_phb2_diffuse_transport_v1.py -- --uv /tmp/PHB2-uv --packed-audit /tmp/PHB2-build/PHB2-packed-audit.json --source-build-report /tmp/PHB2-build/cycles-build-report.json --out /tmp/PHB2-bake --bake ceramic --tier preview --samples 8 --threads 2
```

Actual full matched frame first. No additional unmeasured fixture
intensification; assess full continuous geometry and direct/indirect
role energy objectively. If a candidate physical render remains too hot
or too dark, compare actual source photos for luminance relationships,
inspect direct/indirect pass, distinguish geometry shading from material
and fixture terms, and only then change an explicitly bounded source-aware
parameter; never global exposure as an anatomy fix.

Preview bake is explicitly **fixture-only**: keep the original relative
306 architectural area sources, turn world and 10 native street sources
off only in fresh bake process. All source material geometry/occluders
and the 65,372 new faces remain physically present. Cycles diffuse
DIRECT+INDIRECT, COLOR disabled, no glossy pass baked. This separates
moving camera reflections and ambient from known fixture transport;
no reapplication of V85 on new mesh. Raw scene-linear Float32 RGBA
bottom-left stored with coverage, not tone-mapped screenshot. Alpha and
finite/range checks fail closed. Bakes unexecuted. Begin with ceramic
512² and frames 512² preview, clay 2048² preview after verifying actual
timing/coverage; full tiers later if warranted. Runtime browser binding
requires per-role raw native buffer SHA/corner count validation,
exclusive lightmap texture ownership and visual OFF/ON/OFF exact restore.
Treat bake values as source-relative fixture diffuse radiance; compare
known reference receiver against prior Three V85 normalization (Three
lightMap irradiance uses Lambert (1/π), so compare π-scaled radiance)
before selecting any gain. Preserve ambient, native direct lights and
moving specular; do not add full-sky or same synthetic source wash again.
Use alpha-aware valid texels and gutter, safe linear decoding, no
unvalidated UV flip/mip or color-space transform. KTX2/quantized UV
optional only after native texture/position identity and comparative
visual proof. None of these future implementation/visual gates has run.

## Actual original-rig geometry proof, preview fixture-only bake and PCR1 trial

Actual 640×410 original-rig Mid195 PHB2 raw multilayer Cycles EXR:
144.14 s, 32spp CPU2, same 316 source lights, relative HDR 2.222 and
AgX EV+2.4. SHA `701fabd6cce8149b2fe11e2f483b116e1aaa55f611e9c1b02b3e13455148e972`
24,459,302 B. Source and PHB1 matched raw EXR checksums from prior
verified private proof; source/PHB1/PHB2 actual comparison filtered by
the same pinned official OIDN2.4.0 approximate clipped DiffCol+GlossCol
and normal diagnostic (not a dedicated Denoising Albedo nor
a source detail reconstruction). Raw reconstruction MAE .4543 RGB
code values, max2, no pixel >8. The continuous geometry looks more
architecturally coherent but dark window recesses, excessive orange
warm clay, nearly white frieze, flat lower shops and pavement remain.
The render remains far from lifelike.

262,400 actual candidate source center rays (all local context blockers),
compared to actual EXR forward depth, median discrepancy 0.0000267m.
After <.07m depth gate and one-pixel role erosion, 12,673 clay,
718 ceramic, 1,716 frame pixels. Candidate mean scene-linear Y vs
original source corresponding eye rays: clay +24.3%, ceramic +79.2%,
frame -80.6%; relative PHB1 +16.8%, +12.54%, -75.5%.
191,214 stable depth source pixels -0.84% vs original and -0.19% vs
PHB1. These are candidate role-specific same-eye-ray diagnostics with
different old first surfaces, not measurement of relative photographic
accuracy. The 8spp fixture-only preview bakes completed:
clay2048² 85.35s / 1,505,763 alpha-valid texels; ceramic512² 8.27s /
60,568; frame512² 7.62s / 55,543. Raw float RGBA, bottom-left, SHA
respectively `46c0dbb6e3d86119fb0873413f9c05cea60d005d54d65724734ad7fe9a0e9b93`,
`ed511ad7c49e93eb68f4478cf0901b4fd85e7f0247501f48bffebd4d6a916e51`,
`b24979178a2bb5b07a9a6aaf26cd064947f6fdd4e332da1a8eee5b6c69e13750`.
Conservative visible UV alpha-valid four-neighbor coverage
99.495%/100%/100%; positive valid transport 97.93%/100%/98.25%.
Despite strong visible coverage, fixture-only * actual diffuse albedo
versus corresponding noisy total diffuse shows severe outliers: positive
samples exceed twice full actual diffuse in 25.0%,21.6%,12.5% and
p95 ratios 21.0×/10.0×/17.8×. Both the atlas and actual 32spp raw
have stochastic noise, and the sample is a single center ray, not an
inequality for every pixel. The preview has unacceptable unresolved
noise/transport normalization and no source-confirmed per-role scale.
**Reject runtime binding; preserve raw diagnostics.** No inferred missing
texel fill. Next full-quality gate: isolated visible chart groups, higher
32–64spp and/or progressive accumulation, independently calibrated unit
diffuse receiver, separate direct/indirect plus chart-aware noise
reduction preserving chart boundaries, validate against matched
physical EXR and multiple translated WebGL poses before texture
binding and any gain selection. No glossy or camera image bake;
world/native street lighting excluded from fixture-only transport.

N12 designer source research photograph SHA
`8c7fe08e77e122b88c3ebb09b81636de625e82b3defb7f09f3b6a15d6680aa3f`,
three manually adjacent clay/pale wall patch pairs produce encoded-linear
Y ratios .133–.196, source clay R/G about 2.2–2.6. Source photo material
surfaces are not calibrated for reflectance, lighting, white balance or
orientation; roughness is not measurable from a single view. Existing
native clay map 192×52, normal scale .29, material roughness .75,
model median clay/cream linear albedo Y .4327 and clay R/G2.894.
**PCR1** is optional bounded *new PHB2 clay only* linear color factor
[.75,.90,1.00], moves model ratio to .361 and R/G2.412 while retaining
source map, normal/roughness and material identity. It is an authored
trial based on chroma/contrast evidence, not measured land/material
albedo or proof of photographic match. Don't overdarken other source
materials or globally change exposure. The more convincing long-term
solution is a licensed high-res monotone warm-brown terracotta micrograin
and separate roughness/normal calibrated to the source grooves and seam
depth, no pasted photo and no synthetic gloss stripe. N14 night apparent
pier/wall 1.354 and cornice/wall2.456 are source relative, not directly
comparable to all role aggregates. Candidate filtered role-median display
Y ratio clay/source cream .333, ceramic1.514, frame.0285; source warmth
and dark recess deserve independent source-specific treatment.

PCR1 native 5/5 actual tests: exact 63,860 new clay source triangles;
all original and new geometry/map identity preserved, factor-only
color change, exact off/dispose restoration and tampered tint refusal.
Source module `palace-phb2-clay-relative-v1.js`; compile exact PHB2
derivative via `tools/palace-phb2-clay-relative-v1-adapter.py`.
Query `palaceHeroClay=review`, explicitly active PCF1 then prepare/set
PHB2 true before preparing PCR1. `await act34Review.preparePHB2Clay();`
`act34Review.setPHB2Clay(true)`; disable/dispose PCR1 before PHB2 and
source PCF1 options. Actual browser source-only verifier
`tools/verify_act34_v89_phb2_clay_relative.py` compares OFF/ON/OFF
with PHB2 geometry held on, expect zero triangle and draw change.
No actual PCR1 visual result or selection yet.
