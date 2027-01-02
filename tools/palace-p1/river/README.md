# R5 • Huangpu reflections

This optional study uses the V52 eastern skyline preview and R2 Pearl lights in both comparison columns. It leaves the V52 controller, mesh positions, geometry, materials on land, heritage registration and prior P3 artifacts unchanged. No compatibility with later west-bank revisions is assumed.

## Source and interpretation

[Photograph 2 by DvTor8303, April 17 2026, CC0](https://commons.wikimedia.org/wiki/File:Pudong_skyline_at_night_from_Huangpu_River_20260417_(2).jpg) shows broken vertical pools of warm, red and pale-blue light on darker crossing ripples. See reference/pudong-20260417-source-register.json. The reference has a different camera, vantage and exposure. Use the verified original as a qualitative check, never a projection or in-game texture. measure.py checks its SHA-256 before producing descriptive sRGB statistics. Reference rows 88.7–98.5% and preview rows 75.5–98.5% exclude most bank surfaces. Luma percentiles and channel spread describe displayed pixels, not HDR radiance or an error score.

R3 tested 15 directional samples. Its near field lost too much energy as the reflection buffer ran out and the far field showed isolated bright points. The new trial uses 23 stratified slope samples and three longer gravity waves with the native V4 slope spectrum. It projects outgoing world rays through Three Water's actual reflection matrix. A Schlick term with water F0 of 0.0204, projected-area weighting, bounded highlights and reduced weights at the camera limit alter the reflected contribution. The original response still contributes, with more retained at dusk. Long-wave steepness, roughness spread, gain and angular sampling are authored. No map of city lights is drawn into water. The existing water plane and reflected geometry remain the locus of the effect.

## Reproduction

Use a fresh V52 source/runtime restore per docs/RESUME.md at 8cbd437e0a03edcb47f763af3f6d57a98a014f50. Include all restored slice dependencies and pinned npm packages. Set CHROME to a headless Chromium with SwiftShader. From this source directory use a private working directory containing native/ (the disposable restore) and pearl.jpg (checked original source 2).

```sh
DIR=$PWD
cd "$WORK"
python "$DIR/build.py" native
(cd native && python "$DIR/review.py" ../R5)
(cd native && python "$DIR/isolate.py" ../NoBloom)
python "$DIR/measure.py" R5 pearl.jpg > stats.json
mv stats.json R5/
python "$DIR/package.py"
```

The optional rejected trial frame can be included at R3/night-reveal-1.png. Restore the private overlay at the V52 runtime root, serve via localhost and follow river-readme.txt. Set window.currentPower.value to 1 or 0 and redraw as documented. The original R2 preview remains separate. The comparison uses two translated eastern preview camera stations at nominal 1.65 m, 150 m apart. Both use waterTime 4.2. The night restoration and day control PNGs must match exactly. The review omits West geometry, route control and ferry simulation. The 92-tap path is expensive and retains the original mirror frustum limits. No hardware frame rate, temporal stability, measured tide or production selection is implied.

R4 used 31 single-point reflection lookups. The trial brightened the near field but introduced fine speckling. R5 uses four taps on a small elliptical footprint for each of 23 slopes. No mip policy change is applied to the mirror. A 23% night chroma expansion is an artistic adjustment to the linear light sample, with zero expansion at dusk. The footprint adds 92 texture reads at active water fragments. Treat this as a quality reference pending performance work. fineResidual in measure.py is the 90th percentile of the absolute difference of each pixel's display luma from its four-neighbor mean. It is a spatial indicator affected by real wave structure too. Use only to compare like-sized matched views. The high-resolution source image is not resolution matched.

## Visual gate

The baseline and candidate are switched within one compiled water shader at identical positions, poses and water time. First night view lower-band red-minus-green 95th percentile rose from 22 to 54, and 90th percentile channel spread from 22 to 47. The translated view rose from 32 to 43 and 31 to 50 respectively. Fine residual dropped from 14.19 to 12.70 and from 16.99 to 14.13. The CC0 reference's spread of 100 and red dominance of 82 remain higher. The comparison indicates stronger reflected color and less granular breakup, with muted near-field contrast and an overly bright museum light box still visible. No visual equivalence claim.

A first packaging gate rejected the composed frames because some night pixels above the river changed by more than 8/255. That gate was split into explicit reporting of bloom spill and a separate same-view control with bloom disabled. The latter requires byte-identical RGB across the first 250 rows and nonzero difference across the water. Dusk and day are independently checked in the composed proof. Controls are in the private archive.

Palace P3 and P3L are separate historical V52 overlays. Their anchors and source cuts have not been registered to the revised V76+ Palace facade and must not be assumed to fit it. The water study does not require either overlay.
