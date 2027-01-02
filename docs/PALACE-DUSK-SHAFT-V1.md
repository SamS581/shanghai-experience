# DVB1: source-relative evening Palace vertical shaft lighting

Independent optional V89 review. The actual full 640×410 native V89
Start78 dusk is not yet lifelike. In particular broad warm horizontal
cornice stripes look authentic in isolation, but dark vertical terracotta
returns and isolated bright fragments dominate contrast. The architect's
[N14 dusk photograph](https://snohetta.b-cdn.net/uploads/oa/shanghai-nanjing-road-east-extension/2019236_HK_N14_webimageland.jpg)
shows both horizontal warm bands **and** continuous softly lit red-clay
shafts extending much farther up each storey. N13 is a westward twilight
view and cannot justify blindly applying the same sky to eastward Start.
No photograph pixel enters a material or light map.

## Numeric evidence, not calibrated radiometry

The source N14 encoded median values for previous source-sampled pale
wall, warm mid-pier and cornice are .1569, .2125, .3853 (linearized sRGB
luminance); the pier/wall ratio is 1.3544. Recovered exact V76 native source
geometry, projected the same root V89 Start camera, and checked a sparse
3-pixel grid against local native first-hit triangles, with 71,864 source
opaque local occluder triangles and actual face normals. In 845/348/481
front-plane samples of cream/red/trim, respective linearized screenshot
medians are .103209/.029421/.150654; the red/cream ratio is just .28506.
These are unmatched viewpoints/exposures; source selected illuminated
piers while runtime red includes other red vertical faces. No exact
photometric or photo registration claim. The actual source bands should
not be dimmed wholesale: source cornices are brighter than walls as well.
Numbers and source hashes in `reference/palace-dusk-shaft-v1.json`.

The N14 three paired mid/low shaft samples give .80/.81/.69 ratio across
roughly 0.7–1.6 m separations when scaled by adjacent visible storey
height (structural 4.25 m, perspective uncertain). Existing analytic V39
upward decay .98 m is too short to broadly reproduce that visual pattern.
Conservative 2.5 m e-fold is a trial derived from the low end of observed
ratios, not actual surveyed fixture photometry. Existing V76 bands and
bay axes are retained. The bounded half-log ratio trial sqrt(1.3544/.2851)
=2.179715 limits red baked irradiance correction; it is **not** a measured
lamp power or an output RGB fit. Source field valid alpha, actual front
normal, existing native structural axes and 0.48 m soft shaft support
restrict the correction to the same material/geometry. Extra legacy
vertical component is only the difference between broader and original
profile, bounded by existing denoised V85 .35 mix; retains source shadows,
original upward direction and lamp spectrum. No added global exposure,
new texture/scene light, albedo edits, route changes, or arbitrary new
shop content. Cream, trim (including visible orange bands), all other
surfaces, modes and lower facade stay exactly original. Dusk-only,
strict source alpha gate and 6.10–28.55 m bounded native face, no light
on unobserved chart texels or back/underside. Source key, all four
original geometry arrays and exact UV2 slice verified, exact gain18
source field and .35 legacyMix shader required. CPU fixture proof uses
real source UV bytes and hash, dummy same-dimension texture state,
not actual rendering. No claim of equal energy because new relative
incident correction is authored source-motivated lighting, not a
measured photometric calibration.

## Reproduction

```
node --test tools/palace-dusk-shaft-v1-native.test.mjs
python tools/palace-dusk-shaft-v1-adapter.py --root .
node_modules/.bin/esbuild act34-roam-v89-dusk-shaft.js --bundle --format=esm --minify --outfile=staged-dist/act34-roam-v89-dusk-shaft.js
CHROME=/path/to/chromium python tools/verify_act34_v89_dusk_shaft.py --out private-review/dvb1-start --view start --scope hero-local --mode dusk --restore
# Also Mid195, translated full scene if possible; same day and night exact control.
```

Root exact V89 derivative starts OFF. Native checks 3/3 including exact
source SHA fail-closed, original hook/attributes/materials exact restore,
33,600 field samples, 21,704 affected; max scale 2.11101 (bound 2.179715),
max extra legacy term .500815. Day/night and alpha0/no bake/no control/
back/upward/outside/disabled leave field exact. Browser actual visual
selection waits for root; if overbright or still visibly artificial,
reduce amount or reject rather than promote. No actual browser run made
in this task. All reference photographs are diagnostic only. The raw
source and large runtime assets remain private; the proof archive
contains only generated native numeric/model outputs and actual root
image mask (not redistributed source photos).

Native and fully bundled/minified source checks each pass 3/3. To
reproduce diagnostic with actual saved Start screenshot/report and exact
source runtime recovered (no photo pixels):

```
node tools/export_palace_survey_lightmap_v80.mjs /tmp/dvb1-native
python tools/audit_palace_dusk_shaft_v1.py --native /tmp/dvb1-native --report /path/to/V89/report.json --frame /path/to/V89/start.png --out /tmp/dvb1-mask
```

Private 03 compiled archived source/runtime overlay
`Dusk-to-Neon-DVB1-source-overlay.zip` (1,725,526 B, SHA256
`0401d18464bb7a0f27cd7a326736a9841b5d6a3c1bc62604e3c80b9396c44e73`),
04 actual source/native diagnostic `Dusk-to-Neon-DVB1-native-diagnostic.zip`
(1,790,749 B, SHA256 `7519d15124c1f4e2eb7a5833b043ae30d75bb7c3d0642befa7f2228daf9c832c`),
05 `Dusk-to-Neon-DVB1-manifest.json` (1,464 B, SHA256
`808e76a4b62c5402a52eb105be7f282a54caf0c6734dfd7cab83eb6562e40253`)
verified exact SHA/size, owner-only. Compiled ESM SHA256
`d03c2a6a26319cc8d229e42a3178b5d2c25198c009d5cd87168a964a724396a6`.
No new raw references in Git; original V89 remains unchanged. This
is not an actual new browser render and does not establish a visual
improvement until the root compares translated eye-height images.

Follow-up actual-camera native field prediction: rerun sparse first-hit
with original triangle barycentrics, then sample the exact V85 lossless
RGBA atlas at native UV2 with actual bilinear orientation and evaluate
`shaftField()` directly (same authored analytic mask). All 348 native
red front samples have valid alpha above .8 (all quantiles 1); 307/348
scale above 1.01, median 1.36467, p90 1.76877, source irradiance luminance
sum ratio 1.48342 before extra legacy shaft component. No display output
prediction: the rendered impact requires actual browser A/B. The field
is thus meaningfully supported at this camera, not an imaginary fill of
missing chart texels. Reproduction audit argument collision corrected;
original source overlay's render files are unchanged. Restore original
overlay then overlay latest Git audit scripts when reproducing this CPU
proof. Run `python tools/audit_palace_dusk_shaft_v1_coverage.py --mask
/tmp/dvb1-mask/native-role-mask.json --out /tmp/dvb1-coverage` from root.
