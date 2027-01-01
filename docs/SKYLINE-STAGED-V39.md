# V39 optional staged skyline and cold bootstrap dependency plan

Baseline exact commit 1b434948f6b4dbd5ee8aca4f8daba34834d445a3,
tree 359e23360940d24f7df68ae7f16e35eb6e65474d:
entry blob 533d30565707cd701f5d5d05d23243447e9079da;
east preview 145aeaa5137c1f73fa9660473c1a93cfa85b8fe5; HTML
c581f9b29f6384aa6b60d6574d5e877e2b34b194. No existing root files
or selected default modified.

## Stage A: real optional exact-city candidate
Build separate entry:
```sh
npx esbuild act34-roam-v39-skyline.js --bundle --minify --format=esm \
  --outfile=staged-dist/act34-roam-v39-skyline.js
node --test skyline-staged-v39.test.mjs
python verify_staged_skyline_v39.py --out private-review/staged-skyline-v39
```
Restore full V39 baseline and pinned dependencies per root V39 records, then
restore original private city and prior Skyline Stream LOD V1 archive:
`staged-skyline-assets/skyline-atlas-lod-2048.glb` (3,565,992 bytes,
SHA-256 274f9b220fcca94f222e5ca17c3fc0a82b37a6f334d5edc8ae535f831ee52ee9)
and `staged-skyline-assets/skyline-atlas-full-exact.jpg`
(6,939,478 bytes SHA-256 a3c29347970faf48d121c514bfab4d743d3d829bb1169a1a5a29db8d1e2651d2).
The source original 9,795,672-byte GLB at
`private-assets/pudong-architectural-heroes-meshopt.glb` remains exact
71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef.
Only query `skylineLOD=2048` with the architectural native city opts in.
Separate URL entry remains experimental. Without opt-in, root exact original
loader and runtime behavior are retained.

Initial request is one SHA/size-verified source; no duplicate city geometry.
On unavailable, corrupt, unparseable or native remediation-failing proxy, dispose
detached parsed objects and retry one exact original. The original source SHA
is never spoofed. Dongchang requires exact certified proxy SHA and explicit
opt-in in addition to original geometry gate; both actual native Meshopt GLBs
remove exactly faces 14656–14677 of 17,153, no ambiguous flags, exact kept
indices/attributes, untouched other geometry. Unknown hash or opt-in absent
rejects mutation. The Node proof stubs only image decoding (not geometry);
this is not a GPU visual or upload proof.

Full atlas stage begins at deliberate walking start/guide movement, not boot;
the direct ferry/terminal review must await `act34Review.prepareSkyline()`.
Native connector endpoint remains walkable while it waits for full atlas;
camera remains in continuous control, including reverse direction. Close
ferry/deck/direct terminal entry gated on full readiness. The immutable
atlas upgrader collects scene plus inactive source/night material pairs, checks
byte hash and decoded dimensions, preuploads, atomically substitutes texture
bindings, then retires original proxy only after complete binding proof.
If standalone full atlas fails, fetch and hash original GLB bytes, extract
its exact image #3 JPEG, verify SHA/dimensions; never parse/add its geometry.
Failure of both keeps proxy visible; cooldown prevents fetch storms; explicit
review retry or next proximity request can retry. A genuine pagehide aborts
pending work without destroying still-visible data; bfcache pagehide retained.
Normal first-load benefit is 6,229,680 fewer GLB bytes, not total browser
wire, and full geometry remains 255,894 triangles. The full JPEG later
adds 6,939,478 bytes (original full fallback transfers worse, by design).
No GPU FPS or total memory claim.

Eight native tests passed with actual private files. Full V39 root browser
route/render proof pending at this source checkpoint, and V39 12 MiB target
not already met. Prior V36 2048→full actual scoped skyline pairs passed as
separate evidence only, not a whole-root comparison. Do not select default
before actual initial/free-look and near river/ferry paired visual proof, and
route, mode, cancellation, collision, reflection and local cold-load checks.

## Stage B: exact V39 first-cell plan; no invisible blank world
Observed V39 full report measured 37,497,012 local declared HTTP bytes:
original skyline 9,795,672; skyline ancillary 4,757,351;
root ESM 3,675,127; west retained 6,414,290; duplicated F03 aliases
2,216,760; HDR 1,588,371; bank12 3,824,088; wetstone 4,104,622;
near river maps 1,120,229; HTML 502. Exact repeated bytes 2,232,744
including 15,984 equal HSBC/Customs map copies. Source-shared GPU uploads
are NOT wire alias elimination; publish one canonical URL per proved byte
identity, serving identical sampler/transform instances and using staged
integrity verification only as dependencies become relevant.

At the actual Nanjing initial eye EN (-157.161509,-119.602550), mapped
nearest edges are Peace 8.925m, Palace 13.622m, Bund18 47.575m, AIA
82.622m, Bank of China 92.478m, CMB 103.365m, Shanghai Foreign Exchange
130.943m, Public Service 132.327m, No14 194.454m, Customs 236.424m,
HSBC 279.716m. Use the actual 80m Nanjing route and static map rings, not
camera heading. Maintain high-res physical HR3/Palace, V35 native stone
underfoot, real geometry and collision support. HSBC/Customs/No14 share
Bank12 stone textures; initial base Nanjing constructor loads the same
three maps even though selected V35 overrides floor material. Actual
wetstone shader targets the other continuous upper-deck promenade mesh,
not the selected Nanjing paving. Keep that real geometry and source stripes;
do not load full maps solely because an inactive fallback is retained.

Candidate source-derived mip-like maps preserve repeat/UV semantics and
normalized tangent normal directions (linear data), linear color averaging,
alpha-aware source photo resampling and lossless WebP encoded pixels.
Never downsample calibrated depth/occlusion maps, never invent a blank
skyline, never remove visible city geometry. Photos are owner-private.
Derived variants are not selected. Distant texture stage may require
spatially distinct material instances if the same source texture is used in
near and far geometry; do not globally replace a near asset with a low
resolution asset. Split source mesh batches by verified source building ID
or exact contiguous metre interval while retaining triangle/attribute multiset.
Retain existing source OSM/context silhouette, exact floor native geometry,
water and reflector coverage for 360-degree free-look. If deferred southern
context silhouette remains visible from the first cell, include a serialized
source-derived shell of actual exact geometry, material proxy and occlusion
support, then atomically replace it only after geometry + reflection proof.
Do not claim that shell already exists. Real F03C south/ferry geometry is
not arithmetically removed without actual visibility/projection proof.

Stage 0 shell code 111,002 raw/30,184 Brotli; cumulative shell+sky+west
1,977,202 raw/525,282 Brotli; ferry incremental 1,030,540/255,096;
people 20,439/7,475. This is emitted V39 registry graph, not integrated
boot HTTP. Staged runtime adapter is still needed. Exact proxy candidate
sizes (lossless decoded pixels verified) are in the private manifest.
No decimation or source geometry reduction in Stage A.

Scenario: retain all near V39 asset maps except separately proved far
repeated surface variants; canonicalize duplicate source bytes; first
mode dusk HDR only, prepare exact day/night HDRs before those modes;
defer F10 near-river maps until approaching waterfront, keeping existing
real water and reflects visible. A 512px bank/wet texture set + ancillary and
repeatable source proxies projects 13,356,095 bytes (above limit).
Far 256px bank/wet candidate with additional source proxy variants and
525,282 Brotli code projects 12,398,649 bytes, 184,263 bytes below
12 MiB. This optimistic budget is **not a verified cold load**, and assumes
no extra southern shell payload or protocol headers. The narrow margin
cannot justify visibly degrading materials: reject downsizing if near
surface/free-look checks render less convincing; if near/far bindings require
full variants at spawn, budget remains unmet. The safer next branch should
prove visibility/material scopes and reduce actual redundant code/texture
transfer before trying to meet a hard number through quality loss.

Cold gate: actual total local response bytes with first image frozen,
no hidden full scene duplicated (including integrity downloads), no
blank silhouette/occlusion, native route floor support preserved, initial
and rotated free-look at 1.65m, translated Nanjing midpoint and Bund
shore, reflection scene equivalence, near full map readiness before
arrival via prefetch along route and conservative distance, direct review
safety. Repeat slow network and hash-rejected fallback, ensure no forced
teleport, no unbounded memory or no silent source substitution. Compare
actual photographic reference and hardware performance, no software FPS claim.

