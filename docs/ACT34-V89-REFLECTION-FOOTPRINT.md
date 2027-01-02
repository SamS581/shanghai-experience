# V89 reflection sample footprint and per-pass source submission review

Independent optional review of exact V89 runtime at root 6d28f60c (JS SHA-256 `657f2a806c565273b423b5d70281dd5be86f7120e05bb86a18c5910b8dca95fd`). No default, source asset, lighting, texture, material, route or `main` edit. The root's actual V89 integrated start report has ~6.93M submitted triangles/1,486 calls and 157.76s software wall time; these figures include reflection/postprocess passes, not hardware FPS or the primary raster pass alone.

## Why this is a low-risk candidate, not an accepted visual optimization

- V89 already wraps native Water and Reflector callbacks to mutually hide the other receiver before capture. The candidate retains this behavior exactly; no claim of previously unbounded two-receiver recursion.
- V55's old wet-V35 fragment fingerprint cannot match active V56 finish. Reproduced actual V49 native Water constructor (+F09/F10) and V6/V70 wet receiver, with V56 on/off. Water and old V35 pins match prior source; V56 exact source SHA-256 is `49b39409e4205cf01950265311db6c71a1c7cc20e47ce5aee55b4940e3985f34`. Gate the exact profile at installation, snapshot shader text, reject subsequent shader/hook/material change. The adapter verifies exact V89 source SHA and mutual-hide source before generating the derivative.
- True source receiver geometry (including whichever actual V70 continuation is selected) is clipped against expanded homogeneous primary-camera planes. Conservative Float32 transform error per source vertex is propagated through the model-view/projection and sample transforms, clipped with widened constraints, then sample ratio extrema include numerator/denominator error. Uncertain sample denominators, unsupported source attributes, unknown receiver shaders, unsafe uniforms, non-exclusive targets or unexpected samplers fail closed. No visibility claim from a sphere or guessed occlusion.
- V56 shift is at most 1.2 nominal texels and blur at most 3.2 nominal texels. The .012 margin covers (4.4/512, 4.4/384), original branch, plus independent clamp-to-edge/bilinear support padding. Water retains the source-audited distortion and all F09/F10 lobe margins. A whole pass may be skipped only with no clipped source receiver triangles and exclusive color target; both native callback and state restoration remain in control. Unknown secondary consumer anywhere in the scene rejects optimization. No arbitrary reflective sky/paver color or target-resolution change.
- `profile` records actual renderer.info deltas per original renderer.render pass: `main`, `waterV44`, `wetV35|wetV56`, other scene camera, postprocess, plus auxiliary shadow/transmission cameras. Direct draw counter deltas are not double-counted as nested render calls. `empty` permits only empty-receiver pass omission; `crop` also conservative static reflection-only subfrustum draw/range trim; `crop-scissor` additionally bounds raster writes on the original target using a padded integer pixel rectangle. The original raster camera, viewport, shader values, texture dimensions and filters are unchanged. Static crop excludes unknown custom hooks, displacement, skinning, instances, transparent and transmission materials; full native callback order retained. Scissor is restored before native target return. Optional modes require actual identical frame proof before selection; no claim of visual parity from CPU alone. Scissor target counts are potential pixels not actual shaded fragments or measured GPU savings.

## Native evidence

Eight native tests passed in both ordinary and minified bundled runs: exact source shader regeneration, V56 20,402 analytic material offset cases, robust source clipping against dense Float32 shader-transform samples, real Three Water/V35/V56 callback mocks proving separate direct counts and safe crop/scissor restoration, empty receiver omission, hidden shared texture consumer and runtime shader mismatch fail closed, unknown shader injection rejected. In each native matched fixture main direct submissions stay 3/36 calls/triangles; reflection goes 3/36→2/24, with original raster camera and target preserved. This is native mocked submission proof, not a city render.

`reference/reflection-v89-native-stations.json` repeats exact Water receiver source and the actual V89 start/mid/reveal/ferryEast 640x410 camera poses at fov 51, conservative distortion 1.15: 210,944–232,448 (40.2–44.3%) of 524,288 water reflection target pixels lie outside the padded footprint. No source occlusion assumptions, wet continuation or actual render cost asserted. The real scene may produce other areas depending on exact camera/mode.

## Build and actual validation (pending sole browser slot)

```sh
# Native proof, needs the exact recovered V89 private source modules available as before:
./node_modules/.bin/esbuild reflection-footprint-v89.test.mjs --bundle --platform=node --format=esm --packages=external --minify --outfile=.reflection-tests-min.mjs
node --test .reflection-tests-min.mjs
# Generate optional derivative in a recovered V89 root with new source modules beside V89:
python tools/reflection-v89-adapter.py --root .
./node_modules/.bin/esbuild act34-roam-v89-reflection-review.js --bundle --format=esm --minify --outfile=staged-dist/act34-roam-v89-reflection-review.js
# Browser only when root assigns its exclusive test slot:
python tools/verify_act34_v89_reflection_review.py --root . --out /tmp/reflect89-start --view start --candidate crop-scissor --size 480 308
```

The full scene is retained, no hidden geometry; default includes actual V70/V79 people, exact V76/V56/Ferry source options, and full staged skyline. Test driver captures OFF profile, ON, OFF profile restore at identical eye-height pose/mood/time, compares exact frame and actor snapshots, reports actual renderer.info pass submissions with auxiliary camera subcounts. Run `--view mid|reveal|ferryEast`, day/dusk/night; `--no-crowd` is explicit separate scope. Begin with `profile`/`empty` or `crop` if scissor fails, no silent force. Do not select any optimization unless independently rendered pixel-identical and visually inspected. Software wall time is setup/compile/render and must not be interpreted as hardware FPS.
