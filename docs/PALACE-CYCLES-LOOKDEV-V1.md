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
