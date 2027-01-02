# Optional Nanjing V19 side-by-side social groups (exact V47 review)

No main/root mutation or production/default selection. Builds from exact
`dot/act3-4-calibration` V47 commit 3ffb0e51ab454dd49b555e1236f499b963edd7a8,
tree 4d8e9399523b4b770003964b21d701f2788bde38; root source SHA256
4d2734731a019af8af6fca92b675368351003d2e4d532df3e73cdb7aec5627ae. A distinct optional
entry point only loads source people upon `approachPeople=v19`.
Prior V18 group baseline remains available untouched at its exact branch
commit 7cb0a9d7e0f4d27e261204c676ead7f4fa4e5167.

## Physical and visual design

Primary public-realm designer [Snøhetta, Shanghai Nanjing Road East Extension](https://www.snohetta.com/projects/shanghai-nanjing-road-east-extension):
N11–N14 show open Peace/Palace Hotel forecourt paving with anonymous
pedestrian activity, including moving pairs and stopping visitors. Planted
seat walls and canopied seating in other photographed blocks are not placed
in this foreground. Actual 80m route and nominal central lamp positions
come from pinned V40 geographic source; no new furniture, lighting, floor
or building change. Twelve unique previously source-verified MIT Rocketbox
rigs/wardrobes only (8 walkers, 4 encounter participants). Preserved
native source skin, clothing, animation and contact-shadow behavior. No
identity, survey population count or measured visitor routes claimed.
Rocketbox original + conversion pins and included MIT notices are inherited
from V18 (source 0943055db6ec570bcef9f2c8b41c9e5467c808f9, conversion
2fd9ec82fbe1613d40ae38aadcca3f410725f740); rehydrate existing archive and
retain notices. No source photographs or native GLBs added to Git.

V18 put pairs in approximate single file with 1.5–1.65m longitudinal
separation. V19 uses four distinct companion trajectories across both
native lateral walking regions, with 0.94–0.98m side-by-side distance,
different native gait phase/body scale, modest individual stepping rates
through an outside/inside turn and two face-to-face stationary encounters.
Outside companion actually walks farther; native animation time derives
from each actor's exact cumulative integrated travel, not common
percentage playback. Eased turn angular parameters avoid onset speed
jumps. Start phases distribute groups across the route instead of
clustering: at t=0 native perspective center projection has visible-eligible
pairs approximately 13m/20m from Start and 7m/18m from Mid, not an actual
renderer visibility/photorealism claim. Candidate imagery needs review.

## Native gates conducted (actual Three.js CPU geometry and source models)

Three alternative path drafts failed speed, distance or acceleration gates
and are archived in the private diagnostics; **not selected**. Final phase
distribution re-tested without weakening any acceptance thresholds:

- 4,801 time samples (20 minutes, quarter-second increments), all 12
  actor pairs: 316,866 oriented source-body envelope pair checks, zero
  overlap; worst conservative separation 0.2388m (all 96 selected-clip
  native sample extents per rig included). Companions 0.939–0.980m apart,
  non-group centers >=1.830m; actual speed 0.658–1.502m/s, worst quarter-second
  acceleration 1.047m/s², native travel direction dot >=0.9936.
- Four continuous path loops and actual source body envelope corners
  inside the mapped domain. 9,488 body-radius and 9,472 source rectangular
  envelope probes; minimum source-body guide clearance 1.403m, lamp
  clearance 2.683m and mapped body-radius margin 2.223m.
- Native V6-ground + exact V40 actual paver geometry constructed via
  unchanged source code, texture-only loader stub and wet reflector omitted.
  Spatial index of 7,794 actual ground triangles computes exact
  barycentric hits, not a surrogate terrain. 20,146 exact support queries,
  same highest V40 paver hit (5,760 triangles), 301 independently sampled
  Three Raycaster queries equal within 1µm, exact floor -0.111999996m,
  zero floor step, zero wrong ground object. No image render.
- Actual Three CPU GLTFLoader, exact verified 12 source merged GLBs.
  1,152 selected-clip poses with textures stripped only from ephemeral
  diagnostic parse; source sole interpolation sample range 4.29–9.63mm
  above floor, native actor source geometry 96,962 triangles, 39 native
  skinned draws +12 two-foot contact draws. No repeat model. Runtime API
  independently replays 120 poses and exact travel/snapshot match; sole
  range 4.45–8.03mm, hidden/restored state, no default requests, exact
  source pin gate rejects corrupted GLB before parse. BFCache pagehide
  preserves candidate; true pagehide releases locally owned material/
  geometry/skeleton/texture resources and aborts ongoing fetch; borrowed
  PMREM is never disposed. CPU parser-retained bitmap ownership not
  measured. No real browser texture/shader/lifecycle or hardware claim.
- Existing conservative cone review is optional, not default, and
  parent V18 projected/mirror/shadow tests preserved. Radius 1.5m exceeds
  source body and foot-contact envelope; actual full-scope mirror
  same-frame off/on/off pixel parity required. No forced camera changes.
  95m enter/105m exit distance hysteresis retains all human-scale Nanjing
  near actors, no distant cliff in the 80m pocket.

## VAT investigation, source-specific rather than generic

Native source primitive vertex counts and exact clip durations imply
137,327,388 bytes (24Hz) or 171,285,540 bytes (30Hz) uncompressed position
RGBA16F + oct normals/tangents RGBA8 GPU textures (excludes padding and
other costs). Long real native standing/Talk clips dominate (~12–27s).
Native source bone matrices only 61,440 bytes (excludes skeleton/texture
other bytes). Twelve unique rigs instantiated once retain **39** material
draws with VAT unless an independent atlas/merge reduces material passes.
Do not add this near-tier VAT cost for no proven draw win. Far repeated
actors with simplified geometry, shorter loop classes, official KTX2
compression and a source-validated shared atlas are a separate future
measurement. Neither VAT footage nor GPU FPS was benchmarked.

WebP source GLB wire ~35MB; KTX2 prior native transcode BC7 proof retained
but wire ~82MB and ~93.67MiB compressed native mips measured in V18 (not
a V19 runtime measurement). Optional initial review uses the existing
WebP/KTX2 sources; no core shell transfer changes. Actual two-pocket
streaming, cold transfer and per-pass draw targets remain unsatisfied,
so **not a shipping crowd**. A/B render before any quality selection.

## Exact isolated recovery and review

Restore V47 root in a separate review directory, preserving compiled
runtime and source. Restore the exact previous compact V18 merge archive
(`heritage-v18-compact-merged/`) from private manifest with all source
GLBs + notices; archive SHA256
f674050c3ee40ea981927d0de5e4e2c201a4b4f6a585e7444bccfcb48997c9f7,
35,120,838 bytes. KTX2 opt-in restores prior three exact ZIPs from that
manifest, no new heavy asset build. New source pins are public-safe
hashes, relative paths and lengths; no private Drive IDs stored in Git.

```sh
node scripts/v19-native-proof.mjs <V47-root> <merged-assets> <out.json>
node scripts/v19-runtime-test.mjs <V47-root> <merged-assets> <out.json>
node scripts/v19-vat-budget.mjs <V47-root> <merged-assets> <out.json>
python scripts/v19-root-adapter.py <isolated-V47-copy> --component .
cd <isolated-V47-copy>
node_modules/.bin/esbuild act34-roam-v47-crowd-v19.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v47-crowd-v19.js
# Only with exclusive assigned browser slot:
python <branch>/scripts/v19-root-review.py --out <out-dir> --station nanjingMid --codec webp --scope full --restore-frame
# Optional narrower west review is not whole root; optional --cone-proof
# requires actual image equality before parity selection.
```

Actual native/browser harness uses source verified GLB hashes before
decode, requires actual root V47 support/terminal and wire integrity,
then same frozen pose baseline/crowd/reverted screenshots. Verify
translated 1.65m views, near actual silhouette and contact, motion/wardrobe
appearance, cold wire/GPU/renderer counts. Optional KTX2 codec and
`crowdibl=shared` branch separately proof. Root shared terrain, world,
legacy promenade crowds and V47 wet material toggle untouched.
**No browser or visual proof of V19 yet.** Retain previous no-crowd default.
