# Engineering-geometry Palace illumination, V80 source preparation

V76 corrects the Palace's structural datum heights, bay rhythm and
entrance position. Older V2 lighting atlas cannot be reused, because
its source triangle/UV hashes no longer match. This work re-prepares
the physically simulated illumination on the corrected *native*
receivers from 93,136 triangles (279,408 native corners) and 71,864
nearby source occluder triangles. New source export is exact position,
normal, UV0 and UV1 hashed per mesh. No photo pixels enter the bake.

xatlas 0.0.11, resolution target 1536, padding 3, generated a
2758 x 2762 atlas with 19,198 charts and 89.71% utilization.
All 93,136 nondegenerate faces retain UV area even after normalized
uint16 quantization (maximum coordinate error 7.65e-6).
The original source geometry remains unmodified. Native shader tests
passed 2/2: corrupted UV or old geometry identifier fail closed,
three exact mesh hashes are required, geometry/normal/UV0/UV1
remain exact, and optional source light gain/enable are reversible.
The new vertical wash begins at the engineering 6.10m structural band
rather than the old 5.25m approximation.

The new physically simulated fixture rig uses corrected 6.10, 10.35,
14.60, 18.85, 23.10, 28.28m levels and revised broader lobes, warm
color and neutral occluding surfaces, based on the observed continuous
building wash. These are authored relative light values, not surveyed
actual fixtures/wattage or photometrically calibrated. CPU Cycles
24-sample diffuse direct/indirect bake is underway. No actual rendered
appearance or runtime selection is claimed yet. Private source export,
independent atlas and proof were saved for recovery.

Reproduce from repository and restored source:
```sh
node tools/export_palace_survey_lightmap_v80.mjs private-review/v80-survey-bake
python -m pip install xatlas==0.0.11
python tools/unwrap_peace_lightmap_v1.py private-review/v80-survey-bake --resolution 1536 --padding 3
node --test tools/palace-survey-light-v80-native.test.mjs
blender -b --threads 3 --python tools/blender_palace_survey_irradiance_v80.py -- private-review/v80-survey-bake 24
```

Native exact shader chain further tested with V80 light map binding,
V79 metric brick + contrast and PCW1 source-relative tint all installed.
Three tests passed, including fail-closed wrong source geometry,
unchanged position/normal/UV0/UV1, independent UV2/UV3 and correct
mode-gated warm compensation. Uses dummy light texture for this test,
not a claim that the actual Cycles image is finished. Existing V39/V2
legacy key is still accepted; only exact engineering V80 material
prefix is added for the new source.

## Actual CPU Cycles bake complete
24 diffuse samples, actual 552.3 seconds (3 threads), source-bound
4,436,986 defined texels on 2758×2762 atlas; exact native target and
occluder counts retained. Raw array SHA recorded in private archive.
Packing lossless companded RGBA with scale2 produces 1,585,486B
texture +1,117,632B uint16 UVs. Independent raster audited 2,232,748
strict interior texels with zero chart overlaps; 90.65% source-face
centroids defined. 47,624 very small triangles are subpixel; exact
geometry is untouched and alpha validity preserves the legacy wash
where unobserved. Linear texel MAE 7.69e-5, native face sample P95
0.003024 in normalized authored light units. No measured photometry;
gain36 is an optional review setting only. Private exact raw and
runtime assets verified and manifested. Actual browser dusk selection
still pending.
