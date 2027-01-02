# V48 optional exact native upper Peace Hotel lighting bake

## Why this scope
Owner strategy requests physical UV2 light baking and source-grounded real
architecture rather than procedural light tweaks. Existing exact 133.384 m
Peace facade HR3 has genuine recessed apertures but dark, weakly grounded
upper masonry. The [designer's N13/N14 photos](https://www.snohetta.com/projects/shanghai-nanjing-road-east-extension)
show a warm architectural upward wash above the lower frieze, a brighter
crown, and deeper lower storefronts. They are reference only. The exact
luminaire model, output, placement and IES curves are not surveyed.
This prototype uses the existing real-source geometry, independent
new UV chart and physically raytraced authored lighting, not a projected
photograph or another global scene light.

## Native source and physically baked transport
The exporter uses the exact recovered V46/V47 heritage source, pins native
source geometry/material positions, normals, uv and uv1 for four actual
upper HR3 stone/trim/spandrel/recess materials (25,416 triangles,
76,248 source vertices). Native 225,532 opaque nearby blocker triangles
remain in the Blender transport scene. Original material geometry and
navigation do not change; the PBR albedo still comes from existing source-
approved stone textures. Existing repeating metric UV0 and UV1 are kept;
a new independent TEXCOORD_2 (Three uv2, texture.channel=2) is used instead
of overwriting the existing secondary coordinate.

xatlas 0.0.11 welds only chart adjacency, preserves exact native triangle
corner correspondence, 12,487 charts, final 2016×2012 texture, 2 texels
padding. First full eight-mesh/90k-face attempt would have generated
4428×4424 and collapsed 1,040 source UV triangles when quantized; reject
that broad attempt. Four upper-mesh atlas has 0 collapsed native or
quantized UV faces, 1,289,553 independently rasterized strictly interior
texels and zero overlapping texels, all 25,416 native centroids defined.
Normalized u16 max error 7.63e-6 (~0.015 texture pixel).

Headless Blender 4.3.2 CPU Cycles physically evaluates diffuse direct and
indirect lighting of exact native geometry from source-informed radiance
fixtures, white Lambertian target and approximate gray native blocker
materials, no sky or previous wash baked. 3 trials:
- broad-v1 12 samples: mid 14–22 m source-front area-weighted red median
  ~.0038, 22–30 m .0012. Too little useful throw.
- longthrow-v2 16 samples: mid medians .0026/.0039; directional cone
  improves some upper coverage but remains uneven.
- layered-v3 24 samples, 142.5 s CPU: combined local, medium and long
  throw and crown illumination improves those medians to .0163/.0069.
  About 86% of source front area has positive baked signal over 14–30 m.
  Top 36–42 m coverage improves to 60.3%. These are simulation metrics,
  not measured values or visual proof. Relative radiometry is authored;
  the 6× normalization in runtime maps Blender bake units to this Three
  scene, not an absolute lamp calibration. Baseline wash contributes
  80% in the optional mode, reducing a green/black hard unlit transition.

## Runtime
The lossless WebP stores sqrt-companded linear radiance, no clipping
(half-scale range .5), exact decoded encoded pixels. Runtime sampler
NoColorSpace, explicit decode, no mipmap until chart-aware mip proof.
Texture 1,527,684 bytes; independent normalized u16 UV attribute 304,992
bytes. Conservative RGBA8 texture allocation ~16.2 MB without mips, not
measured GPU residency. Decoded linear texel MAE 4.22e-5, p95 2.18e-4.
76,248 selected actual native interior sample positions (three per face)
quantized UV + bilinear companded read MAE .000215, p95 .000870; max
.04908 shows some small chart/discontinuity errors, so visual gate needed.
Source texture/UV SHA/length and all four native positions/normals/old UVs
checked at runtime before mutation; failed pins fail closed. No new
global point/spot lights, framebuffer or triangle allocation.
Two native source tests passed: corrupted UV rejected before any source
change, all four geometry/attributes identical and shader wrapper reversible.

## Reproduce / actual gate
```sh
node tools/export_peace_lightmap_v1.mjs /tmp/peace-src --upper-only
PYTHONPATH=/path/to/xatlas-0.0.11 python tools/unwrap_peace_lightmap_v1.py /tmp/peace-src --resolution 1024 --padding 2
blender -b --threads 4 --python tools/blender_peace_irradiance_v1.py -- /tmp/peace-src 24 layered-v3
python tools/pack_peace_irradiance_v1.py /tmp/peace-src peace-light-v1-assets
node --test tools/peace-upper-light-native.test.mjs
node_modules/.bin/esbuild act34-roam-v48-peace-bake.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v48-peace-bake.js
python tools/verify_act34_v48_peace_bake.py --out private-review/v48-peace --station nanjingMid --fraction .78 --target-height 15 --restore
```
V48 optional URL parameter peaceBake=review; starts off, exact toggle
on/off. No source material or production default changed. Compiled
3,761,592 bytes SHA256 7eb687943512de1c6ae03e406da25684178ba70f46a35f7b3c8fe09692ce4212.
Actual native browser shader, translated visual quality, and texture
compression review pending. Don't confuse physically simulated lighting
with measured illumination or final photorealistic appearance. This is
a repeatable pipeline demonstration on a high-impact part of Act3.

### Corrected native camera test
The first actual V48 native full-scene boot passed exact geometry and
all route support with no errors, but the prior glass-study heading
label used the wrong sign on world Z for the actual drawPose convention.
Aborted that render before any image; avoid falsely naming a camera
target. New harness computes actual EN delta, world +Z direction and
elevation from the native station to the pinned Peace facade segment.
Five candidate gazes, 35 actual first-hit native Three rays each from
the same eye position, include 15/35 hits on the four target upper
materials at segment fraction .78, target height15m. Heading42.091667°
and pitch43.090039°, no forced locomotion or scene changes. The first
native test and this ray audit are not actual visual selection.
