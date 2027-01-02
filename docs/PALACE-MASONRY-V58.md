# Optional V58 Palace physical illumination and native scanned pale brick
## Diagnosis
Actual V57 preserved source geometry and succeeded in a five-frame
gain sweep, but the low sample radiance looked severely mottled.
The source N13/N14 photos from the architect show narrow mortar
seams, individual cool-gray pale ceramic facing, red-brown
architectural trim, and warm illuminated projecting cornices,
not flat white plaster. This V58 experiment targets those two
visible shortcomings without warping a photograph across the wall.

## Source-native physical light denoising
The identical 24-spp V57 raw Cycles field was filtered on the exact
native source UV2. Every rasterized texel carries its native face
owner, material class, interpolated local position and normal.
Separable passes use only same-material neighbors, dot product
greater than .975, and 3-sigma distance support with source-local
sigma .24m along facade, .035m depth, .105m up; radius 5 atlas
texels. Preserve invalid raw alpha exactly and derive bounded
2.01-texel raw-valid padding only from compatible closest native
interior. This is a conservative spatial estimator, not additional
surveyed light or a camera-space blur. Synthetic boundary tests
verify disconnected surfaces, opposite normals, exact alpha, and
noise suppression. Source audit: 2,859,122 unique native interior
texels; 1,858,792 originally valid padding texels filtered with
bounded support; raw valid count 5,303,955 and alpha unchanged.
Raw and output RGB mean differ ~2.2% (energy approximation).
Native first-surface exterior projection on 162,561 pixels and
139,565 same-material adjacent support pairs reduces normalized
P90 horizontal variation from 2.40–3.69 to .23–.28 on five normal
floor bands, and 1.688→.115 crown. The median rises on positive
surface support; this is a regularized physical estimate with
possible bias rather than independent recovered photometry.
Exact source UV and source geometry remain unchanged; actual
browser review must judge lighting distribution and residual artifacts.

The packer explicitly uses libwebp exact transparent-RGB storage:
ordinary lossless WebP modified 777,547 fully transparent RGB
values, despite no changes to any valid pixel or alpha. Since
filtered valid margins and shader sampling are important, require
exact decoded RGBA rather than ignore that discrepancy. Packed
actual UV2 footprint remains 2,859,122 unique texels, zero overlap,
25,440 subpixel faces and 97.92565% centroid defined.
Normalized sampled linear reconstruction P95 .001356. Full raw
fields and independent projection proof remain private.

## Material integration
The isolated source branch commit 721dbdd6c128749d1dc7708e2b50ff7e7902d378
uses existing licensed CC0 Poly Haven full brick scan, derived neutral
pale ceramic albedo, native full normal/roughness without baked
photo-view lighting. Existing source pitch nominal 145×72mm; source
texture periodicity estimated six columns and 20 courses, so native
UV3 maps physical .87×1.44m module independently of UV0/1/2.
Only exact cream source material (10,676 native triangles, 32,020
edge checks, max relative metric error .00008557) swaps maps and
normal scale and gates the redundant analytic mortar grid. Original
geometry, material identity, lighting hook, UV0/1 and bake UV2
retained. Source brick pigment/BRDF estimates are not surveyed.
Exact source files and private decoded map hashes pinned.

V58 uses exact V57 source/geometry and optional denoised
Palace map, plus independent `palaceBrick=review`. Native tests
(3 combined source tests + synthetic boundary test) passed.
Review gains 12/24 in addition to prior allowed gains.
No production selection based on source or scalar metrics.
Do not rerender or publish raw private source photographs.

```sh
python tools/denoise_palace_irradiance_v1.py /path/to/verified-V57-source /tmp/palace-upper-denoised-v1
python tools/test_palace_surface_denoise.py
python tools/pack_palace_irradiance_v1.py /tmp/palace-upper-denoised-v1 palace-light-v2-assets --gain 36
cp palace-light-v2-assets/palace-upper-light-pins.json reference/palace-upper-light-v2-pins.json
python tools/make_palace_brick_v1.py private-assets/heritage-v7/texture palace-brick-v1-assets reference/palace-brick-v1-pins.json
node --test tools/palace-brick-native.test.mjs tools/palace-upper-light-native.test.mjs
node_modules/.bin/esbuild act34-roam-v58-palace-masonry.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v58-palace-masonry.js
python tools/verify_act34_v58_palace_masonry.py --out private-review/v58-palace-masonry --station nanjingMid --fraction .55 --target-height 15 --restore --size 640 410 --gains 12 24
```
Private Act34-V58-Palace-Masonry-Runtime.zip, Act34-V58-Denoised-Physical-Source.zip
and matching manifest are checksum-verified; restore on exact V57 consolidated
runtime plus current source branch, not main. The 64-sample identical rig is a separate trial.

## Actual V58 full-root native visual review
Five actual 640×410 native 1.65m NanjingMid dusk views at the same
source-derived heading 197.667521°/pitch 37.025107° completed:
original off, brick alone, brick + physical gain12, brick +
gain24, and restored off. All had 3,176,907 submitted triangles
and 534 draws; native connector, terminal and Nanjing support
qualified, no errors or failed/external requests. The V58 initial
PNG is **byte-identical to the V57 original off PNG** and the
restored V58 PNG is byte-identical to it. Actual RGB changes
are 9.503/19.006/18.439 per255 for the three active variants.
These differences are not photo accuracy scores.

Visual inspection: the previously featureless cream surface is
now distinctly fine, cool-gray brick with visible scanned mortar;
the source-space-filtered physical wash removes the severe V57
speckle and produces relief-following warmer sill/cornice lighting.
Gain24 has more convincing architectural illumination than gain12
and the brick-only V39 strip, but the current facade still has
simplified window surrounds, dark synthetic glazing, a dark
generic background and some broad light mottling. Retain the
gain24 combination as the preferred **optional** candidate in
this specific view, not a production or photorealism selection.
Independent broad and translated views and the planned source
roof/cupola correction remain necessary.

The separate identical 64-sample CPU Cycles run was stopped at
the explicit 1150-second cap; it logged renderer setup and disk
buffer messages but produced no final linear irradiance file.
No additional high-sample result is claimed. Preserve the actual
24-spp filtered source and prioritize larger context/material
improvements before repeating the expensive bake unchanged.
