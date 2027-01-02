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
