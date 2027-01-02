# Peace Hotel lower three-bay retail candidate (V86)

This optional geometry/material replacement extends the V82 evidence study, not a reconstruction of unknown interiors. It targets only bays 9, 10 and 11 of the existing native Peace lower front. The retained historic portals, cornices, native stone surrounds, wall/collision core, upper facade, route and all unrelated meshes remain untouched.

## Photographic evidence and limits

- Restoration context/photo: https://imagepphcloud.thepaper.cn/pph/image/286/658/822.jpg
- More recent street-facing photo: https://youimg1.c-ctrip.com/target/0100x1200083ebo4j2081.jpg
- See PEACE-RETAIL-V82-RESEARCH.md for further registration and source history.
- The images support a dark polished-stone lower plinth, three broad lower glazing modules per opening, four paired upper divisions with top transom, and two distinct stacked dark spandrel zones: an inset smooth bordered upper plate and a lower dense horizontal louvre with center break. The first opening has mostly closed light curtains, whereas the next two show clearer reflective glass. The candidate represents that variation without branded merchandise or invented lit interiors.
- The source-supported approximate plinth height is 0.68–0.77 m; the conditional single-image registration gives varying lower and upper glass bounds, so common provisional levels 0.73/3.56/4.96/6.53 m are used rather than claiming exact per-bay survey. The thicknesses, recessed depth and material roughness are explicitly authored interpretations, not surveyed measurements. The original source stone map is reused with a darker polished stone treatment; no source photograph pixels are copied or embedded.

## Installation and ownership

Import `preparePeaceRetailV86` and initialize with `{heritageGroup:wgroup,parent:scene,worldEN,enabled:false,mode:'dusk'}` immediately after obtaining the source heritage group, before UCF1 or other material-program hooks. The candidate supports `setEnabled(on)`, `setMode(mode)`, `audit()` and `dispose()`. Reset any exact-range cull following a toggle. Keep Peace lower probe and Peace central vestibule reviews disabled where they claim overlapping native merged frame/glass intervals; the candidate refuses changed ownership/source signatures instead of guessing. Existing HR2 native glazing material identity and dynamic environment are retained. The candidate is optional and is not a default scene change.

The 11 exact index/material intervals are pinned by ordered local position FNV at millimeter precision and source material properties. Disabled state restores exact original geometries/materials; enabled state uses an index view of the same original attributes and preserves the byte-identical retained triangle sequence. Candidate geometry is strictly inside the three storefront extents (including native plinth projection), with bounded backing at -2.56 m and glass at -.56 m. No source geometry is globally recolored.

## Native proof and remaining gate

Run `PRV86_REPORT=private-review/peace-retail-v86/native-report.json node --test peace-retail-v86.test.mjs` in the exact restored heritage environment.

Six native tests passed: 11 exact source index views retain 41,882 triangles and remove 3,648 replaced triangles; 138 unrelated native meshes preserve identity and attribute hashes; the replacement adds 11,190 triangles in nine draws (net +7,542 triangles). 33 real Three ray probes verify plinth, glazing, upper partitions, curtain variation and recessed backing. 55 native first-hit comparisons outside the targeted bays match, including surrounding stone and unrelated architecture. Disabled restoration, mood changes, malformed-pin rejection, and the independent Palace V76 candidate were exercised. Source, candidate and verification reports are archived privately; this repo contains no reference photo pixels.

No native geometry test proves photorealism. Require actual eye-height dusk A/B and translated views, including the Mid260 pitch4 intermediate view, at the same camera, exposure, surrounding geometry and route. The third bay is not visible in that one intermediate view, so also use an independent walking-angle view. Inspect material color, mullion scale, glazing depth/reflection, curtain variation and silhouette. Do not select by numerical pass alone; leave current default unchanged until visual comparison.

### Bundled runtime source-pin compatibility

The first actual V87 boot rejected color 877965 because the staged esbuild-minified Three.js default `onBeforeCompile(){}` has a different function-string spelling from unbundled Three.js. Three's default cache-key implementation returns that string directly. For built-in shader pins, verify exact identity against both the current Three Material prototype's default callback and cache-key method; do not normalize arbitrary callback strings. For the native HR2 custom glass, retain the exact explicit source key. All color/emissive/count/topology, ordered target positions/FNV and envelope checks are unchanged.

The exact native source and hooks are tested in the minified ESM build as well as native source:
```sh
./node_modules/.bin/esbuild peace-retail-v86.test.mjs --bundle --platform=node --format=esm --minify --outfile=peace-retail-v86-minified-test.mjs
PRV86_REPORT=private-review/peace-retail-v86/native-minified-report.json node --test peace-retail-v86-minified-test.mjs
```
A counterfeit empty callback and explicit cache key returning the formerly pinned literal are rejected.
