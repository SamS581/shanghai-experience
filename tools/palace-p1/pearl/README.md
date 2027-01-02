# R2 • Oriental Pearl at night

An independent eastern preview, using the V52 skyline module and its full architectural GLB. The five existing Pearl materials are the only recipients of the optional lighting function. No geometry, transforms, sky, camera calibration, reflection code, crowds or route changes. This preview excludes west geometry, the walking controller and the integrated ferries.

## Evidence

Use [DvTor8303's 17 April 2026 night photograph (2)](https://commons.wikimedia.org/wiki/File:Pudong_skyline_at_night_from_Huangpu_River_20260417_(2).jpg), CC0, reference only. See reference/pudong-20260417-source-register.json entry 2. The original was checked by SHA-256. In the original crop starting at (2110,435), width 760 height 3500, the lower sphere has a narrow bright belt, red pinpoints in staggered rows, darker top and a broad pink wash beneath. The upper has a larger lit cap with a hot underside. Dark separator decks interrupt a bright shaft core. The spire has intermittent red lights and a pale upper beacon. The oblique view is qualitative. No photograph sampling at runtime, camera solve, emitter survey, true radiometric calibration or animation claim.

The former 15.6 m lighting repeat runs across the model's actual deck bands. Read the decoded local Y extents using pearl-audit.mjs. Pearl recessed glass spans 142.5–145.6, 163.6–166.6, 184.4–187.7, 205.4–208.5 and 226.4–229.5 m. The new shaft treatment uses 144 + 21k m. Lattice radii peak near 25.1 and 22.7 m at 95.2 and 273 m. Latitude rows and staggered azimuthal lights use shader derivatives to soften undersampling. Counts, spill and brightness are interpretations. The blue-hour transition is deliberately subdued and extrapolated from the existing dusk study.

## Restore

Use a disposable complete V52 source and runtime restore per docs/RESUME.md at 8cbd437e0a03edcb47f763af3f6d57a98a014f50. Include the component restores and npm dependencies. From this directory run

```sh
python build.py "$ROOT"
cp pearl-audit.mjs "$ROOT/"
DIR=$PWD
cd "$ROOT"
node pearl-audit.mjs > pearl-heights.txt
python "$DIR/review.py" "$DIR/private/R2"
```

Set CHROME for Chromium with SwiftShader. Review loads pearl-review.html using the query from tools/verify_act34_v52_peace_warm.py. Set window.pearlPower.value to 1 or 0 then call pudongReview.draw('reveal','night'). The two translated stations have the existing 1.65 m preview height, with nominal ground at zero. The test uses a fixed water phase. The restored PNG and the day pair must be byte-identical. No production selection or hardware throughput claim.

## Comparison

The R1 trial imposed a near-black deck band across the continuous outer support. Rejected. R2 preserves most of the concrete spill through those heights, tones down the rows and limits strong separator contrast to the actual trim and recessed glass. Inner and outer surfaces of the inherited geometry are not exact matches to the photograph. Five measured intervals refer to model surfaces only. This study does not correct the sky, the neighboring bright river screen or neighboring generic context.

Run review.py with an output folder named R2 alongside the restored folder named native. Put the geometry audit output at pearl-heights in the same parent folder. Run package.py from that parent to generate private proofs and overlay. The optional R1/night-reveal-1.png is an archived trial, excluded from the gate. Sheet rows are night at reveal, night at south, dusk at reveal and unchanged day at south. Left uses the original shader branch, right the candidate in the same loaded scene. The pixel-difference bounds include bloom and any secondary reflection changes.
