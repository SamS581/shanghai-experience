# Natural sky and water night appearance candidates

## Sky only, real photographic atmosphere analogy
Existing blue-hour palette was calibrated from Lloyd Tudor's
2024-02-10 CC BY-SA dusk skyline (numeric angular samples only).
For sky texture, Poly Haven explicitly public-domain/CC0 sources
[Qwantani Dusk 2 Pure Sky](https://polyhaven.com/a/qwantani_dusk_2_puresky)
by Greg Zaal/Jarod Guest, and
[Kloppenheim 01 Pure Sky](https://polyhaven.com/a/kloppenheim_01_puresky)
by Greg Zaal/Jarod Guest. Original 2K Radiance HDR MD5 from official asset API
and verified SHA256: Qwantani 440d1b5d29c79bea0985a13777642df6829e80399602a9d5f39bc20203ae6d1b,
Kloppenheim 93ca2257ab8e20f71c1ae4680b015e6748af27c909bd3228fb7cd0fdd369611e.
These are unrelated cloud/weather analogues, deliberately not exact Shanghai
cloud conditions. No city/land backdrop or stretched photograph is used.
The geometry, lighting positions and free-look remain truly 3D.

Reproducible script decodes original RGBE RLE, derives setting twilight
horizon direction and rotates that to 265° west, grades east angular
palette to existing measured upper/middle/lower sky, retains real
direction-dependent sky radiance variation, smooth cloud texture and
warm horizon gradient. Derived local textures display-referred, not
calibrated HDR irradiance. Texture directional sampling is on far sky
sphere; real planar water captures the same environment. Two tiny
~27KB CC0 derivatives stored privately with their source and exact
checksums. Dusk-only candidate: `?puresky=overcast` or alternate
`?puresky=clear`. Optional `&skyhaze=1` increases distance color
attenuation (not spatial blur; no exact measured aerosol claim).
Three paired 960×600 actual views for baseline/overcast/overcast+haze,
one night control each (byte-identical). Facing east sky remains
subtle as in observed dusk; west facing sky and real reflection improve
strongly over the uniform rendered horizon. The haze improves depth
cue, but actual source photo exposure/weather differ, so preserve
separate opt-in. The west-only sphere diagnostic intentionally lacks
city context. No claim of photoreal scene already.

## Night river physical reflection and surface spectrum
Three 2026 CC0 nighttime reference photos by DvTor8303, earlier frozen
conditional camera poses. Training source 2 bottom water-only region
[80,650:1120,720]; independent source 3 and 4 predeclared lower 88–97%
vertical crop, x80 to width−80. Imperfect camera alignment prohibits
full-pixel accuracy or calibrated HDR claim. Actual prior reflectance
buffer underrepresented the illuminated city radiance and too strongly
parallel ripples (source2 luminance med87.16 vs prior35.29).
Optional `?waterv4=1` supplements actual world-space gravity/capillary
normal spectrum with 8 shorter cross-current modes, corrects
capillary dispersion, spreads specular distortion laterally,
amplifies the true reflection buffer 2.7× with highlight compression.
No copied water image, source sky photo overlay or fake city light
positions. Strong 3.4× trial also evaluated, not preferred given
source3 overshoot. Energy compensation is authored appearance correction
for underlit existing skyline; re-evaluate when city materials become
more accurate. Retain mode night only; dusk controls byte exactly equal.
All 18 actual browser renders passed zero console/page/failed/external
requests. For reference RGB luma quantile average absolute difference
(6 quantiles) on conditional water crops, prior→moderate:
source2 63.7→24.8, source3 54.8→7.7, source4 57.8→29.6 LDR levels.
Directional gradient ratio (vertical/horizontal) source2 ref1.85,
prior4.28→3.70; source3 ref2.16, prior2.76→2.51; source4 ref1.71,
prior2.02→2.09. All source luminance distributions improve; ripples
still overly regular on source2; strong gain better train and source4
but worse reserve source3, do not claim perfect reference realism.
Actual fixed eye views show brighter, more detailed city reflections,
but surrounding scene remains plainly computer-generated.

Reproduce with `tools/prepare_sky_hdri_v1.py`, followed by
`npx esbuild pudong-preview.js --bundle --format=esm --minify --outfile=dist/pudong-puresky-v1.js`
(and equivalent pudong-water-v4.js).
`tools/compare_pudong_puresky_v1.py` and
`tools/compare_pudong_water_v4.py` use local authorized reference data.
Private manifests separately preserve exact source HDRs, derivative
textures and actual visual proofs. Default paths remain unchanged.
