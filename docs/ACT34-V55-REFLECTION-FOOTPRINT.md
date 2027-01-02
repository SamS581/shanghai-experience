# V55 — exact reflective receiver footprint review on V54

The broad native V53 street and V50 terminal proofs repeatedly timed
out on software WebGL. Prior V44 profiling showed two reflection
passes alone contributed 4.53M triangles/588 calls before exact
source range reduction. This blocks efficient visual validation and
would be unacceptable as a final browser performance claim.

Restore the independently committed V1 reflection-footprint module
and original shader-pin/test source byte-for-byte, then integrate only
as an optional V54-root diagnostic. Source exact water V44 and wet
V35 shader fingerprints regenerated with all 10 native tests passing.
The algorithm clips actual receiver geometry in the main view,
conservatively expands actual projective sample coordinates for
audited distortion/filter support, and uses a CPU-only cropped cull
camera for default static mesh submission. It never changes the
raster camera, material, texture, source geometry, visible object
flags or render ordering. Unknown shader, sampler, shared texture
consumer, invalid bound or custom geometry fails closed to original.
Only if all receiver triangles clip outside view and target unused can
a nested render be skipped. Original depth/light/lighting state is
preserved. Existing root exact range/planting cull remain present.
Full derivation in independent branch reflection-footprint-v1.

Candidate-first actual review protects against long baseline stalls.
Same camera, scene and disabled optional physical wall wash as prior
V53 OFF frame. Compare candidate against earlier exact native PNG
(weaker than same-page proof), then candidate/off/restored candidate
in same page if time. Any pixel mismatch disqualifies default.
Actual draw suppression and shader pins required; no hardware frame
rate claim from software rendering. No arbitrary omission or quality
trade-off is allowed for the selected experience.

```sh
node_modules/.bin/esbuild reflection-footprint-v1.native-test.mjs --bundle --platform=node --format=esm --outfile=reflection-test-native.mjs
node --test reflection-test-native.mjs
node_modules/.bin/esbuild act34-roam-v55-reflection-footprint.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v55-reflection-footprint.js
python tools/verify_act34_v55_reflection_footprint.py --out private-review/v55-footprint-mid --station nanjingMid --reference private-review/v53-peace-spectrum/midRoute-off.png --size 640 410
```

The actual review harness can optionally test V54 warm light in the
same browser after pixel-identical prior reference or same-page
candidate parity. If the optimization changes pixels, the optional
warm-wide test is skipped, rather than combining a disqualified
optimization with a visual comparison. Use `--after-bake`.

## Actual native browser attempt
The exact V54-root browser bootstrap passed both source reflective
shader fingerprints (waterV44 and wetV35), native connector/terminal/
Nanjing support checks and no errors or failed/external requests.
Candidate-first full wide NanjingMid software rendering exceeded the
440 s cap (exit124) before its initial readback. No actual cull counts,
pixel parity or hardware performance are available. Preserve the
native qualification and the timeout, not a performance or visual
claim. Retain the prior renderer. A future narrow source-correct
pose or smaller (explicitly diagnostic) framebuffer may establish
actual pixel parity before another large full-wide run; do not
repin modified V56 wet shader as the sampling warp/blur changes.
