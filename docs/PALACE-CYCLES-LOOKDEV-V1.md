# Palace source-native Cycles look-development pilot V1 (review only)

## Question and controlled differences

PCF1 makes the actual Mid195 facade less grid-like but does not solve the
oversaturated repetitive warm cornices and dark, synthetic-looking windows.
The next diagnostic is a physically traced offline scene at the *same*
source-native camera. If it looks substantially more convincing, investigate
light transport/shadowing and bake transfer before remodeling everything.
If it does not, prioritize source architectural/material detail/geometry
and more complete reflection surroundings. This is a lookdev comparison,
not an isolated render-engine benchmark: known approximations below
prevent attributing every difference to Cycles alone.

- Exact source V89 root a2e835baffa5b17f4d5d20556eae417d431e5f0c;
  exact PCF1 candidate acfddb6c4b8536bd61b49801c8906a11c6a153e7.
- 114 source-native meshes, 847,383 triangles in a 120m horizontal
  camera-centered square, including the complete pinned 93,136 Palace
  V76 engineering masonry triangles (11,876 cream, 22,428 red and
  58,832 trim). Neighboring HN1 source heritage geometry including
  HR3/PC1/PalaceRetailV41; native road and continuous Nanjing surface
  and V40 street lamp geometry. No fictional hero or raw site-photo
  pixels. Exact per-corner positions after rigid coordinate conversion,
  source face order, normals and UV0/1/2/3 are transferred; vertex
  position/loop/UV readback exact in Blender. Source hash pins checked
  before export. The source masks and geometry are preserved by default.
- Source-native camera exact Mid195 (source Three camera
  [130.61234430444492, 1.5380000039935093, -324.55379429515926],
  source eye height 1.65m over local floor, 51° vertical FOV, pitch +4°,
  yaw 195°, 640x410), mapped eye-height camera. Blender center and top
  frustum checks within 1e-6 normalized coordinate. Exact source root
  actual render SHA 70b3a4598bc54757269c7fe0b75365cd8f0a31e296b006fe17a94b3217462467.
- 45 SHA-pinned source texture files, 11.12MB. Source material colors,
  roughness G channel, map transforms, alpha, normal strengths, native
  source PCF1 ceramic/terracotta map allocation and trim mask metric
  phase mapped to shader nodes. No texture pixels from the Snøhetta
  photos. Those photos remain visual references only.
- Physically traced diffuse/indirect/glossy/transmission, actual
  occlusion and light falloff; no duplicate V85 lightmap or WebGL
  procedural wash, no screen-space AO or fake reflection overlay.
  V85 texture/UVs retained in native export for later bake comparison.
  Existing V85 source-authored 306 area-fixture positions, aim, widths,
  spreads, RGB and relative power are reproduced. Default trial
  energy ×18×.74 relative to the V80 bake rig reflects exact web
  source gain and dusk modulation, not measured physical photometry.
  Never claim measured watts, fixture counts or absolute exposure.
  Ten V40 native street-light positions, RGB, directions and cone
  settings retained; watt conversion approximate. Source V30 relative
  dusk HDR environment (not measured absolute illumination).
- Glazing alpha/metal/roughness are translated to physical transparent
  + Principled mixture; not a new fully surveyed transparent interior.
  PCF1 normal interpolation is a physical tangent-space approximation.
  Source wet floor geometry/texture phase preserved; wetness uses
  similar source range and metric noise but actual GI rather than
  custom V35 reflector, and does not recreate V56 joint/strip shader.
  Outer city, actor assets, late non-heritage context layers, native
  custom sky gradients/postprocessing and actual WebGL reflection
  passes omitted. AgX display differs from web tone mapping.
  These differences must be reported in comparisons, not hidden.

## Reproduction

Run from the exact V89 runtime asset checkout with the PCF1 private
texture folder and the source V89 root review report.
No browser or GPU needed for this setup.

```bash
node tools/export_palace_cycles_lookdev_v1.mjs /tmp/PCF-Cycles-export private-review/v89-integrated-quality-fixed/report.json /path/to/PCF1/assets
blender -b --factory-startup --threads 2 --python tools/build_palace_cycles_lookdev_v1.py -- /tmp/PCF-Cycles-export --output /tmp/PCF-Cycles-build
# Only after owner compute slot permits; first measure a bounded smoke.
blender -b --factory-startup --threads 2 --python tools/build_palace_cycles_lookdev_v1.py -- /tmp/PCF-Cycles-export --output /tmp/PCF-Cycles-smoke --width 320 --samples 12 --threads 2 --render
```

Actual setup: Blender 4.3.2 CPU, construction ~11.4s, 101MB native
export (before compression), packed compressed .blend 41,569,386 B.
No render run yet. 320x205 12spp two-thread smoke estimated 30–120s,
640x410 24–32spp 2–6min contingent actual smoke speed. Do not spend
larger CPU budget without the coordinator's slot. The scene is a
portable artifact and material/lighting variants are not production
settings. First inspect the actual frame, compare with exact matched
web camera, and independently compare morphology to source night/day
reference photos (not geometrically matched if photography is uncalibrated).
If Cycles is much better, use linear HDR color, direct/indirect diffuse,
glossy, shadow/normal/depth passes at same eye and fixed translated
view. Bake irradiance (not base-color or view-specific reflections)
on existing V85 UV2 and separately transfer bounded reflection
probes with explicit linear encoding, compare actual A/B in web.
No default promotion without whole-scene translated visuals.

## Actual CPU benchmark (Jan 2; no production selection)

Root exclusive CPU slot: actual Blender 4.3.2 installed build has no
OpenImageDenoise support; integrated denoising failed before any frame.
All actual renders below are raw Monte Carlo, not externally enhanced.
The denoise failure is preserved in the private proof. Actual two-thread
320x205 12spp exposure 0/world strength 1 took 17.60s and is severely
dark/noisy. Native V30 normalized its dusk HDR to just 45% of previous
hemisphere diffuse energy (docs/LIGHTING-V30.md). A second 320x205
48spp actual trial restores the full relative share with world
strength 1/.45; 53.43s and still dark/grainy. No change in source
geometry, material, fixture radiance, or camera during this ambient
correction. Physical area fixtures retain 13.32× source bake power
(18× source bake gain and .74 dusk factor). Relative constants are
not measured watts/lux.

The subsequent exposure bracket is grounded in an independent visible
N14 open sky patch, not an arbitrary scene gain or photo pixel transfer.
Original architect source photo SHA
5d08988bf74759bf6ba4049f18b77bbee3bb7413f2593cce14f614e82c59f8d6,
2048x1366 open sky box [1297,228,1548,455]. Its median display-linear
Y is .57452 (SRGB medians .67843/.80/.88235). Twelve actual world-only
64x64 frames at native Mid195 bearing and 20/30/40° elevation with
AgX EV 0/1/2/3 and restored relative world strength give interpolated
EV 2.399/2.328/2.464. Rounded +2.4 is a plausible display hypothesis,
not an absolute lighting or camera calibration: N14 exposure, weather,
sky direction unknown, AgX desaturation differs. No photo pixels in the
artifact. The full actual Cycles 640x410 render at 32 spp, two CPU
threads, 6 max bounces took 145.32s. Both EV0 and EV+2.4 display PNGs
are from exactly the same raw scene-linear rendering, no postprocessed
image gain nor geometry edits. Multilayer EXR contains linear combined,
diffuse color/direct/indirect, glossy color/direct/indirect, depth,
world normal, emission, environment, AO (pass only). AO is not
multiplied into the beauty image.

Native source V89 screenshot same camera and pixel size (except actual
nonheritage context layers). Actual PCF1 heritage-only comparison is
480x320 and has no foreground surface; compare qualitatively, not
pixel-error-match. Sparse native role support sampled x>145 to exclude
the large actual root foreground post. V89 vs raw Cycles EV2.4 median
display-linear Y cream .0952→.0439, trim .1093→.0975; cream p90
.1628→.5040 with large light/shadow and Monte Carlo variation. This is
diagnostic of lighting contrast, **not an improvement score**.

### Visual diagnosis and next high-leverage experiment

The physical frame has clearer recess shading and less uniformly
orange trim, and traces genuine occlusion rather than painting light
onto surfaces. However the untreated noisy image still looks gamey,
and OIDN is essential to judge fine shadows. Even after source-relative
exposure, the lower façade remains dark and flat: glazing dark/opaque,
illuminated display cards and shop panes too planar, simplified
repeating cornice/sill and stone profiles. The native source image N14
shows varied carved pilasters, stronger differentiated warmth across
vertical returns, bright shop interiors and recognizable physical
depth. More samples or tone/exposure changes alone cannot recover
missing profiles, actual interior geometry or reflected surrounding city.
The next quality leap should be a depth-rich, calibrated hero cross-
section bay, using source multi-plane molding profiles, sill returns,
granite course joints, true glass/transmission plus separate physical
shop interior surfaces and fixtures, with source-varying detail across
bays. Fit fixture mounting/aim and broad vertical wash to source
apparent relative transport once geometry exists, not simply higher
global gain. If the polished physical asset establishes substantial
visual advantage, transfer **only irradiance** to existing or
revalidated light UV and independent static diffuse/glossy probes
(never bake view-specific photographic color or reflections into masonry).
Validate translated full-scene native A/B before making any default.

Reproducible explicit actual-render CLI:
```bash
blender -b Palace-Cycles-Lookdev-V1.blend --threads 2 --python tools/render_palace_cycles_lookdev_v1.py -- --mode smoke --out /tmp/PCF-smoke
# modes ambient, skycal, full use same validated source .blend
python tools/audit_palace_cycles_lookdev_v1.py --n14 /private/N14.jpg --sky /tmp/PCF-sky --native-mask /private/PCF1-native-material-role-mask.json --baseline /private/V89-mid.png --cycles /tmp/PCF-full/mid195.png --cycles-ev0 /tmp/PCF-full/mid195-ev0.png --out /tmp/PCF-full/diagnostic.json
python tools/extract_palace_cycles_exr_v1.py /tmp/PCF-full/mid195.exr /tmp/PCF-full/features
```
The latter strictly parses actual ZIP single-part FLOAT EXR scanline
blocks and exports exact HDR RGB/diffuse/glossy/normal PFMs. The optional
clipped diffuse+glossy color sum is an approximate first-hit albedo
guide, not a dedicated Cycles denoise AOV. Normal normalization is
explicit and original pass retained. No CPU denoise performed by this
task. External OIDN result should be compared both with and without
approximate guides; preserve raw physical data.

### Independent OIDN diagnostic (coordinator's separate proof)

Coordinator ran official OpenImageDenoise v2.4.0 prebuilt Linux CPU tool
on the raw scene-linear full EXR, color-only and approximate diffuse+
glossy color / world-normal feature variants. Version binary archive
SHA 9ec7a60688de12c41f8437b42e0c29508bc13b03733af536f48e473d1a9fa677.
Reproduced original raw AgX EV+2.4 PNG with .454 RGB MAE, max2,
zero pixels >8, independently supporting extracted raw color display
conversion. Both denoised previews remove severe Monte Carlo noise;
the feature variant more clearly retains coherent trim and recess
shadows, but smoothing and darker windows still look stylized. This
supports the raw diagnosis: physical light transport improves warm
molding appearance, not missing optical/interior/spatial detail.
The small dark wedge in the left foreground warrants source floor
overlap/occlusion diagnosis. Denoising is a separate diagnostic
postprocess, not new detail, source renderer, ground-truth photo or
production selection. Coordinator independently archives OIDN workflow.
