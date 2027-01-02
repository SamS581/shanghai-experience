# Recover the new project

Do not modify the five paused projects. The IDE/Work session and independent calibration branch are separate. Check the current head of main and the handoff documents before touching any shared source file. Do not force-push main. An existing Work session may still be active.

```sh
git clone https://github.com/SamS581/shanghai-experience.git
cd shanghai-experience
git fetch origin dot/act3-4-calibration
# For independent geographic work, check out branch; leave main unchanged.
git switch -c dot-geo --track origin/dot/act3-4-calibration
npm ci --cache "/tmp/shanghai-neon-npm-cache" --no-audit --no-fund
npm test
npm run build
python pack.py
```

Use a temporary cache outside the checkout if required; never commit cache contents. The existing pinned materials builder fetches licensed CC0 source maps, checks provider hashes and derives WebP versions. A new GPU-dependent rendering feature must have a software-rendering correctness test plus independent hardware test before performance claims. See README for browser setup and `verify.py`/`smoke.py`. `docs/ACT3-4-CALIBRATION.md` provides exact public source-map regeneration and checksum comparison.

## Private Drive rehydration

In the connected owner's Google Drive, locate the exact `Shanghai Experience` folder by name and verify ownership/private sharing. The five subfolders are `01_research_and_references`, `02_source_scenes_and_assets`, `03_compiled_builds_and_bundles`, `04_visual_proofs_and_renders`, `05_manifests_and_checkpoints`. Read the latest manifest there (initial independent one is `Checkpoint-Dot-calibration-01.json`), use its private per-artifact ID in the authorized connector, preserve relative target path, and verify exact byte size and SHA-256 after downloading:

```sh
sha256sum path/to/downloaded-artifact
wc -c < path/to/downloaded-artifact
```

The manifest is intentionally not public Git content. Unverified or missing assets must stop dependent steps but not unrelated work. Existing CP01/CP02 artifacts remain at the Drive root to avoid disturbing the current Work session; their private manifest contains their original identifiers and proposed relative restore paths. Opening the existing HTML build on desktop should not need an internet connection to fetch assets. When the main source has advanced, make a fresh versioned build and archive with exact Git revision. Do not overwrite or delete prior user files. Record visual proof, comparison, and known limitations in PROGRESS before selecting any default changes.

For the private east skyline candidate, follow `docs/PUDONG-WEB-PORT-01.md`. Restore the exact `.blend` and meshopt GLB from the manifest into `private-assets/` (ignored). The offline checkpoint HTML is kept in Drive; never add it to Git because it embeds an owner photo derivative. The standalone preview is a diagnostic independent of the playable main.

For the physical waterfront/night v3 candidate, restore
`Checkpoint-Pudong-physical-waterfront-v3.json` and follow
`docs/PUDONG-PHYSICAL-WATERFRONT-V3.md`. Its two new local source assets and
the previous meshopt GLB are sufficient for the diagnostic. The full source
photo and original Blender file are necessary only for regeneration. Check
actual Drive SHA before using any candidate. Earlier v1/v2 archives remain
available unchanged.

For the first joined Act 3–4 inspection diagnostic, recover the pinned code
inputs and private asset checksums specified in
`docs/ACT34-JOINT-DIAGNOSTIC-01.md`. The two independent branches remain active;
the integration intentionally uses exact prior commits until newer work
passes representative joint views. Once the source ZIP is verified, use
`tools/restore_act34_components.py`, build, test, then pack. Do not copy
uncommitted source from other workstreams. The local-server package contains
owner-private photo derivatives; keep it private.

For the optional architectural tower candidate restore the private
Checkpoint-Pudong-architectural-heroes-01.json manifest and exact original
source; see docs/PUDONG-ARCHITECTURAL-REGISTRATION.md. Keep the prior v3
model available; this diagnostic is not selected.

For the optional source-light and daytime color/atmosphere candidate restore
Checkpoint-Pudong-source-light-atmosphere-01.json and its dependencies. See
docs/PUDONG-SOURCE-LIGHT-AND-ATMOSPHERE.md for exact flag combinations and
reproducible tests. Do not select as default based on conditional photo metrics.

For the combined V7 roam diagnostic, recover the exact dependencies and
private runtime manifest described in docs/ACT34-UNIFIED-V7.md.
Compiled runtime is locally serverable; no runtime network dependency.
Do not promote to main on the basis of navigation alone.

The independent camera-level audit can be reproduced following
docs/PUDONG-LEVEL-POSE-AUDIT.md with the private source/geometry manifests.
The archive is a rejected calibration diagnostic, not new runtime input.

For the V8 western frontage candidate, see docs/ACT34-ROAM-V8.md and
reference/act34-heritage-v7-pins.json. Restore the private V7 frontage
materials and exact Git object; do not overwrite earlier V6 assets.

V10 assembly: see docs/ACT34-ROAM-V10.md; restore components using exact
pins reference/act34-v10-pins.json, previous private V8 verified artifact
manifest, and source branch V9/F02 manifests. Keep older builds intact.

For optional V12 material integration, restore exact baseline components
and V11 private assets first, then fetch the pinned west V10 source
revision in `reference/act34-v12-pins.json`, restore the three generated
sign assets from the private heritage V10 manifest, run
`python tools/restore_act34_v12_components.py`, and follow
`docs/ACT34-ROAM-V12.md`. Main and earlier runtime remain separate.

For contemporary lower-side ferry and geographic connector,
restore V11, V12 and F03B pinned components, then
`python tools/restore_act34_v15_components.py`, with sky derivatives
from the private SkyWaterV4 reference pack. Source V15
`docs/ACT34-ROAM-V15.md` records nominal-tide route and independent
proof. For optional V16 waterfront candidate restore its exact private
object-space atlas and run `python tools/restore_act34_v16_components.py`
before building any entry that imports the latest shared preview.
Verify against the private recovery manifest before choosing an
integrated candidate. Older exact V13–V15 private compiled snapshots
are separately preserved.

### Fast exact V15 compiled recovery (review and integration)
The V15 compiled ZIP in the private checkpoint store is an exact review-input
recovery shortcut, not a replacement for raw asset authoring sources. After
cloning the calibration-branch history and installing pinned npm dependencies,
download and SHA-256 verify `Shanghai-Act34-Roam-V15.zip` from its private
manifest. Run `python tools/restore_act34_v15_compiled.py /path/to/ZIP`.
The script verifies the entire ZIP, all 157 internal file checksums and pinned
source object identities, restores only private runtime assets and source
components, and refuses to replace conflicting existing asset bytes. Then
restore the V16 object-space atlas from its separately verified private
manifest and run `python tools/restore_act34_v16_components.py` for V16.
For V17 opt-in integration also restore the initial (verified, not refinement)
V11 overlay and V4 sign mask from private manifests, fetch component pins in
`reference/act34-v17-pins.json`, and run `python tools/restore_act34_v17_components.py`.
See `docs/ACT34-ROAM-V17.md` for precise feature flags and scope.
For V18 wet-stone option restore the verified V12 private texture overlay,
fetch the source pins in `reference/act34-v18-pins.json`, run
`python tools/restore_act34_v18_components.py` and follow `docs/ACT34-ROAM-V18.md`.
For optional V19 mall also restore exact V5 private sign mask, fetch source
pin `reference/act34-v19-pins.json`, run `tools/restore_act34_v19_components.py`.
See V19 doc. Do not select solely on compiled source or native boot proof.
V19 additional opt-in podium and 12 standing ferry actors are exact pinned
source in the same V19 restore script; the existing V11 assets and MIT
license/notices must remain in every actor-enabled delivery.
V20 optional exact static chunk review and V7 dark-media source require V19
assets, pinned V7 code and `tools/restore_act34_v20_components.py`; see
`docs/ACT34-ROAM-V20.md`. No change to underlying native runtime assets.
For optional V21 sky-IBL, restore exact `Shanghai-east-IBL-v1-CC0-derived.zip`
from private manifest, verify `reference/act34-v21-pins.json` files and use
`docs/ACT34-ROAM-V21.md`; dusk visual acceptance still requires actual A/B.
V22 optional verified River Wing/F08 imported pinned sources require
`tools/restore_act34_v22_components.py` and exact V8.1 sign texture from its
private artifact manifest. See `docs/ACT34-ROAM-V22.md` for feature flags.
V23 optional former HSBC relief and masonry lighting extend V22. Restore
three bank12-stone textures from the checksum-verified private
Bund12-lit-V19-overlay.zip, fetch exact commit in reference/act34-v23-pins.json,
and run tools/restore_act34_v23_components.py. See docs/ACT34-ROAM-V23.md.
V24 optional infiniteSky=1 source-only trial uses prior V23 assets;
see docs/ACT34-INFINITE-SKY-V24.md. V25 optional nanjing=v1 keeps the
same verified assets, map source in reference/nanjing-east-approach-v1.json,
and uses the extended optional controller. See
docs/ACT34-NANJING-APPROACH-V1.md. Restore source OSM way original from
private research manifest; it is not needed for runtime.
V26 exact optional Act4 wake=f09v2 needs no new runtime textures. Run
tools/restore_act34_v26_components.py using pinned F09 source commit;
build/pack V26 as docs/ACT34-ROAM-V26.md describes.
V27 optional customs13=1 uses V26 and existing bank12-stone assets;
fetch exact commit in reference/act34-v27-pins.json then run
tools/restore_act34_v27_components.py. See docs/ACT34-ROAM-V27.md.
V28 exact architecture is V27 plus optional root rail=v28; no new
runtime texture files. Build as V27, bundle ESM/minify and pack via
tools/pack_act34_roam_v28.py. Inspect docs/ACT34-ROAM-V28.md and source
fit numeric reference; private source images not required by runtime.
V29 optional clear-dusk sky `observedsky=v29&infiniteSky=1`: no new
runtime photo assets; build from V28 with existing 177 archived assets
and numeric sky reference, see docs/ACT34-ROAM-V29.md. The new V29
compiled snapshot checksums every file. Do not select as default
post-rain weather until integrated review. All source references and
private artifacts are maintained by exact hashes in Drive manifests.
V30 optional physical lighting: root inherits V29 compiled/native source
pins plus exact three HDR derivatives in V30 archive. Retrieve private
Shanghai-V30-physical-IBL-source.zip (raw and derived verified by SHA),
root source from the committed branch and exact package lock. See
docs/LIGHTING-V30.md, tools/pack_act34_roam_v30.py. Optional lighting30=review
starts baseline and provides independent feature toggles. Do not promote
without matched actual native proof; use V29 or V15 fallback.
V31 optional root HTTP ESM joint candidate: restore V29 and V30 artifacts,
then exact 196-file V31 checksummed runtime snapshot; use
tools/restore_act34_v31_components.py for pinned HN1, canopy V15b,
F10 V2 and foundation singleton decoder source. Six runtime texture
inputs are verified by reference/act34-v31-pins.json; codec payloads
self-hosted, reproducible from pinned packages and prepare script.
Main and V15 fallback retained, root V31 native review pending.
V32 candidate needs no new runtime texture assets beyond V31b; restore
exact source pins by tools/restore_act34_v32_components.py, bundle ESM
act34-roam-v32.js and pack. Only optional canopy=v16 and contextbatch=v1
extension-qualified exact renderer changes; actual full root proof still
needed. See docs/ACT34-ROAM-V32.md.
V33: restore V32 exact components/runtime; generate the three CC0 granite
swatches using tools/make_nanjing_grain_v33.py and verify their SHA-256 in
reference/nanjing-paving-v33-pins.json. Bundle with
npx esbuild act34-roam-v33.js --bundle --minify --format=esm --outfile=dist/act34-roam-v33.js
and run tools/pack_act34_roam_v33.py. Use paving=review for unchanged V1
baseline / toggled V33, paving=v33 for the optional candidate. V33 no
new private raw photo dependency; the 2023 dimensions and 2020 designer
reference links are recorded in docs/NANJING-PAVING-V33.md.
V34 uses the V33 private runtime assets (no new texture assets), plus exact
texture-source-sharing.js and reference/texture-source-sharing-v1-verified.json
in source. Build ESM act34-roam-v34.js. `textureshare=v1` enables opt-in
pre-upload Source sharing; absent flag preserves original. Full root review
pending; independent proof archived privately.
V35: same compiled source assets as V34 (no new texture asset), new optional
paving=review35/v35 and nanjingreflect=review/v35. Build ESM as V34 with
V35 filename. `node --test nanjing-paving-v35.test.mjs` then
`python tools/verify_act34_v35_paving.py --scope west --out private-review/v35`.
True shared reflector must pass native scope and full-scene review, no
extra reflection target; previous V1 baseline remains by omitting query.
V36 root candidate: retrieve HR2B clean-granite six file asset bundle
and exact source from reference/act34-v36-hr2b-pins.json, add to V35 runtime,
bundle ESM act34-roam-v36.js; tools/pack_act34_roam_v36.py verifies all
material files. `hotel=hr2b` shared root IBL, `hr2codec=png` fallback
comparison, `hotel=hn1` previous. Actual root proof pending. 
V37 optional Palace candidate extends V36, source scripts
tools/make_palace_grain_v37.py and tools/palace-v37-glyphs.py, exact grain
pins reference/palace-v37-grain-pins.json, source data docs/PALACE-V37.md.
Build ESM act34-roam-v37.js; node --test palace-v37.test.mjs; use
tools/verify_act34_v37_joined.py for actual. Full scene or explicit scope.
No source landmark image is embedded.
V38: exact V37 assets unchanged, optional HR3 upper source widget and
source evidence; build ESM act34-roam-v38.js and pack with V38 tool.
Run node --test peace-palace-v38.test.mjs. `upper=hr3` opt-in atop
hotel=hr2b&palace=v37, full actual tools/verify_act34_v38_joined.py.
V37 root pending material tracking repair applied to both. No selection.
V39: V38 exact runtime assets unchanged, revised source-only glazing/
ornamental illumination on same geometry. Build ESM act34-roam-v39.js,
node --test peace-palace-v39.test.mjs; verify tools/verify_act34_v39_joined.py
and new root actual before any selection. 
V40 candidate: V39 exact 209 runtime assets unchanged; new code
nanjing-approach-v40.js/nanjing-lightrow-v40.js and primary source evidence
reference/nanjing-lightrow-v40.json. `lightrow=v40` optional; 3 native
CPU tests pass; bundle ESM V40 entry and use verify_act34_v40_joined.py.
No source photos or new heavy assets required.
V41: V40 209 runtime assets unchanged. Source-only
palace-retail-v41.js, reference/palace-retail-v41-glyphs.json generated
via OFL tools/palace-retail-v41-glyphs.py. Enable `retail=v41` atop
hotel=hr2b&palace=v39&upper=hr3; `lightrow=v40` optional. 
Run node --test palace-retail-v41.test.mjs and actual V41 verification.
V42 source uses exact PC1 helper palace-corner-pc1.js (blob faa15aef...)
and reference/palace-corner-pc1.json (blob f66866d...), combined V41
factory plus `corner=pc1`; exact core fix at native Palace audited grade
before root support queries. V41 exact 209 assets and prior V40 flags.
Run node --test palace-corner-v42.test.mjs (writes private-review/v42-native).
Build V42 ESM, pack V42, actual tools/verify_act34_v42_joined.py.

At the full-roadmap review, before promoting any Act34 full-scene candidate, run `python tools/test_act34_release_budget.py` and `python tools/check_act34_release_budget.py <actual-full-report.json>`. A nonzero gate is expected for V39 and is not a test crash; no release promotion. See ROADMAP-IMPLEMENTATION-AUDIT.md for prioritized next work. Actual full-report verification must run with scope all; preserve prior exact checkpoints.

V43 staged skyline + exact-lazy wire candidate source and one actual dusk
parity checkpoint are on the calibration branch (V42 baseline unchanged).
Restore the V42 runtime as before; staged private skyline proxy/full atlas
pair is pinned in skyline-staged-v39.js, under staged-skyline-assets/.
Rebuild `npx esbuild act34-roam-v43-staged.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v43-staged.js`.
Run `node --test skyline-staged-v39.test.mjs pinned-wire-texture-pool.test.mjs`
and `python tools/verify_act34_v43_staged.py --out private-review/v43-stage --one`.
Explicit query skylineLOD=2048&wiretextures=v1 only; do not set main default
or claim whole-route parity yet. New throttled route proof is
tools/verify_act34_v43_throttled_route.py, still pending actual test.

V44 optional integrated source uses exact V43 stage/wire plus V42 proven
range and bank slices, and independently prepared (not proven actual)
mode HDR stream. Build pinned esbuild command in ACT34-V44-STREAM-CULL.md
and run tools/verify_act34_v44_stream_cull.py --one. All flags remain opt-in.
The actual V42 exact cull proof is privately archived; do not infer V44
combined performance from independent V42/V43 results.

Latest V46 optional actual connector-from-end route proof passes.
Restore prior V44 plus V45 and V46 incremental builds from private
manifests; build exact V46 source with pinned esbuild command in
ACT34-V46-REVERSIBLE-SEAM.md. Run
`python tools/verify_act34_v43_throttled_route.py --candidate v46 --from-end --out private-review/v46-native`
for actual native seam replay; remove --from-end for full preceding
approach, add --views for expensive held/recross matched images.
V45 shared lighting A/B proof is independent; not selected until
actual visual/runtime review.

### Fast exact V46 source and runtime recovery (verified January 1)
The ephemeral machine was reset; the original local worktree was absent.
Restore the private manifests' V42 compiled runtime (209 entries), V44/V45/V46
incremental runtime archives, and V39 staged skyline pair (only the
`staged-skyline-assets/` subtree). Check each entire archive SHA and size
before extraction; V42 contains the already materialized converted textures
and source-control JSON required by the runtime. Do not re-download raw
private photo collections just for reviewing or recompiling. Clone the
calibration branch separately and copy its tracked files into the extracted
runtime root (never replace a user's local checkout). In that root:

```sh
export GIT_DIR=/absolute/path/to/source-clone/.git
python tools/restore_act34_v46_from_runtime.py --fetch
unset GIT_DIR
npm ci --cache /tmp/dusk-npm-cache
node_modules/.bin/esbuild act34-roam-v46-reversible-seam.js --bundle --minify --format=esm --outfile=/tmp/v46-rebuilt.js
sha256sum staged-dist/act34-roam-v46-reversible-seam.js /tmp/v46-rebuilt.js
node --test act34-reverse-seam-crossing.test.mjs act34-deferred-mode-resources.test.mjs nanjing-paving-v35.test.mjs
```

Verified from a genuinely empty cloud workspace: all 209 V42 payloads plus
V44/45/46 incremental files and staged skyline pins passed, 39 source commit
objects restored via existing pins, V46 reconstructed bundle byte-for-byte
identical (SHA256 c281901b03997dbf9c2f70f5db517306431c0866c03eb3e834dc3d12cad8d25a),
nine native tests passed. No runtime code change, no new heavy archive.

V48 optional Cycles upper Peace baked irradiance review restores V47
incremental archive and exact V46 dependencies, plus private V48 compiled
runtime + lightmap and UV asset archive. Source/UV pins in
reference/peace-upper-light-v1-pins.json. Regenerate with exact source and
tools listed in ACT34-V48-PEACE-BAKE.md. No raw photos required.

### V50–V52 physical architectural lighting candidates

The root calibration branch remains an optional diagnostic, not a
selected release. Restore the exact previous native V46/V47/V48 assets
and V49 runtime, then extract the separately checksummed
`Act34-V50-Peace-Linear-Runtime.zip`,
`Act34-V51-Peace-Gain-Runtime.zip` and
`Act34-V52-Peace-Warm-Runtime.zip` from the private Shanghai Experience
compiled-build folder into the repository directory. The corresponding
manifest files in the private checkpoint folder specify exact SHA-256,
byte sizes and interior relative paths. Verify all hashes before using.
The V50 raw-source archive contains actual V5 Cycles output and the
source-native projection report; V48's previous raw archive and
native source exporter are needed to reconstruct the complete source
geometry, blocker triangle and UV cache if it is missing. Do not copy
large binary assets into the Git repository history.

Use Node and the repository's pinned dependency lock (Three r188,
esbuild 0.28.2) and the existing verified local Chromium/SwiftShader
headless route tests; no desktop hardware performance is inferred.
Review V52 in a distinct output directory:

```sh
node --test tools/peace-upper-warm-native.test.mjs
node_modules/.bin/esbuild act34-roam-v52-peace-warm.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v52-peace-warm.js
python tools/verify_act34_v52_peace_warm.py --out private-review/v52-peace-warm --station nanjingMid --fraction .78 --target-height 15 --restore --size 640 410
```

Source branches for terminal V3 full-scene native integration and
crowd V21 directional HDR remain independent, optional and disabled
by default. Use their exact source commits and private manifests,
then run actual independent baseline/candidate/restore tests before
merging. See their branch readmes and the current progress notes.

### Fast consolidated exact V57 review recovery
After another genuinely empty cloud workspace, V42's 209 runtime
payloads, all needed pinned V44–V57 runtime data and the 39 prior
source commit objects were recovered. V57 recompiles byte-identically
(SHA256 e1a89051bfe64634b1d6b8465fb78423c84f98517fc81d785667216105eafc1b)
and its two native tests pass. A single **private** consolidated
Act34-V57-Exact-Review-Checkpoint.zip with 966 checksummed
files (94,804,629 bytes) now avoids repeating the series of downloads.
It includes the restored optional review sources and compiled
assets, not npm dependencies, proofs or raw source-photo captures;
independent V56 source branch remains separate. Obtain the matching
private manifest file Act34-V57-Exact-Review-Checkpoint.json from
the requested Drive checkpoint folder. Use the exact external
archive SHA256 from the manifest, not an unverified download:

```sh
python tools/pack_recoverable_act34_checkpoint.py restore /path/to/Act34-V57-Exact-Review-Checkpoint.zip --root /path/to/empty-review --sha256 6e359329b3bade453414efd812ca142e2a841fdddfb8efb906da1db9bd6b848c
cd /path/to/empty-review
npm ci --cache /tmp/dusk-npm-cache
node --test tools/palace-upper-light-native.test.mjs
node_modules/.bin/esbuild act34-roam-v57-palace-physical.js --bundle --minify --format=esm --outfile=/tmp/v57-rebuilt.js
sha256sum /tmp/v57-rebuilt.js staged-dist/act34-roam-v57-palace-physical.js
```

Source revision for the archived worktree is ed0319eb1e3bafb6330f608b463662a800000fdd.
Restore into an empty directory; the script rejects inconsistent
existing source/asset bytes, symlinks, duplicate paths and mismatched
hashes. Do not put this private archive in git or treat it as a release.
Latest subsequent source-only commits may be applied separately.

V58 optional native scanned brick plus source-surface-denoised
Palace wash uses the consolidated V57 review worktree and exact
private Act34-V58-Palace-Masonry-Runtime.zip, as recorded by
its private manifest. Restore the separately pinned V58 source
files through the latest calibration branch. See
docs/PALACE-MASONRY-V58.md, and rebuild/check the compiled V58
SHA256 b46fca0b4985331c0f48d31c9f94f85b172267d544925e2a99ad25bde79624b8.
No new photograph textures embedded.

V59 combined western material/lighting review and V60 source-native
north-east cupola candidate are incremental private runtime ZIPs
Act34-V59-Street-Synthesis-Runtime.zip and
Act34-V60-Palace-Cupola-Runtime.zip on V58. Exact JSON manifests
list all dependencies/checksums. V59 compiled SHA256
39a69fa73afd93971544899909413a3bcb35e09def9c13817cd1b188114d9c22,
V60 c9f57d0298093628a002bf228a873f3af9902478007a673318104ff743b29046.
V59 native dusk full-root and scoped actual reversible comparisons
passed. V60 geometry is independent and initially optional. On reset
restore consolidated V57 first, then V58/V59/V60 incremental runtime
archives, and exact latest Git source from calibration branch. Existing
full source/compiled comparison evidence stays in private manifests.

V61 and V62 are further optional source-specific west context reviews,
not replacements for the V59 reviewed scene or main release. Rehydrate
the exact same consolidated V57 plus V58–V60 runtime sequence above,
then check private manifests `Act34-V61-Inland-Runtime.json` and
`Act34-V62-Context-Synthesis-Runtime.json` in the requested Drive
checkpoint folder. Validate their ZIP lengths and SHA-256 values before
extracting into the same review worktree; don't overwrite mismatched
non-identical source bytes. Retrieve exact current calibration branch
source and the existing V18 compact merged actor-wardrobe archive if
using the optional street-life feature. Its 12 GLBs must pass
`heritage-v19-source-pins.json` before use. V62 does not require actor
assets when `approachPeople` is omitted.

```sh
npm ci --cache /tmp/dusk-npm-cache
node --test nanjing-inland-context-v1.test.mjs nanjing-west-facades-v1.test.mjs west-terminus-v1.test.mjs
node_modules/.bin/esbuild act34-roam-v62-context-synthesis.js --bundle --minify --format=esm --outfile=/tmp/v62-rebuilt.js
sha256sum /tmp/v62-rebuilt.js staged-dist/act34-roam-v62-context-synthesis.js
# Expected b7e7bc4f7fd4eb3ad6d4e479ad1b6f947d2b01708063985d0bd72c5bb8be84db
python tools/verify_act34_v62_context_synthesis.py --out private-review/v62-context-synthesis --station nanjingMid --heading 260 --pitch 4 --restore
# Optional, separate actual browser slot:
python tools/verify_act34_v62_street_life.py --out private-review/v62-street-life --station nanjingMid --heading 260 --pitch 4 --restore
```

V61 and V62 actual full-root context reversible comparisons passed
but are not visually selected. Their actual proof archives and
individual source references are kept in Drive; no third-party imagery
or heavy compiled build is committed. A high-cost distant context
candidate is not sufficient to satisfy the visual/performance gate.

V63 independently isolated No61 source-specific southwest facade uses
the same V62 stack plus `Act34-V63-South-Front-Runtime.zip` and manifest.
Select `southFacades=review` to enable the review API; no change to default.
Source and native test entries are in `docs/NANJING-SOUTH-FACADES-V1.md`.
V63 compiled SHA256
5c2d922a1ca7b1c3fb21ba4f72c864c5302932381aff1ed59f717e6c926a8513.
Use actual `tools/verify_act34_v63_south_front.py` for the source-specific
optional native A/B, heading 240 from NanjingMid. Restore the original
source by disabling the review, not by deleting its native geometry.

## Native west context V64–V69 optional review checkpoints (Jan 2)

Continue the exact prior V63 root restore chain (consolidated V57 plus
incremental V58–V63), then the private runtime/manifests named below:

- V64-Terminus-LOD-Runtime: optional pinned private source projection
  atlas in reference/west-terminus-lod-atlas.json, separate source/native
  selector. Actual NanjingMid near/far/restore passed.
- V65-V66-Cull-Sky-Runtime: optional native skinned cull review and
  source-conditioned western dusk palette. V65 full software readback
  stalled before first frame; V66 actual same-scene dusk and restore
  passed. See the separate checkpoint docs.
- V67-South-Street-Runtime: original geometry + No61 lower-glazing
  source-informed repair and restored Jialing; private generated
  sign private-assets/no61-retail/bank-name.png is checksum-pinned.
  Actual translated dusk and exact restore passed.
- V68-Inland-LOD-Runtime: four private source-generated projection
  PNGs + meta in private-assets/inland-lod-v1/. Actual distance-selected
  source-native near and projected far preferred in one native eye
  view; byte-identical native restoration passed. Other modes pending.
- V69-Street-Life-Native-LOD-Runtime: optional source-index pack in
  heritage-far-v64-assets/far-v64-indices.json, and construction-time
  near distribution with exact source GLBs from previous V18 private
  wardrobe. Runtime input pins embedded in source; preserve prior
  exact asset paths. Native proofs are verified, actual fresh-boot
  render review pending.

All named ZIPs and exact JSON manifests are private in the project
Drive artifact store. Check file lengths/SHA256 before extracting into
the existing exact checkpoint directory, not into main or arbitrary
new roots. Use source-only branch dot/act3-4-calibration and the
manifest source commit to regenerate each HTML/JS bundle; source
modules retain prior versioned HTML entries. All generated atlas,
raw photo, texture, native source GLB and proof assets remain
outside Git. Use the named diagnostics in ACT34-V64, ACT34-V65,
ACT34-V66, ACT34-V67, ACT34-V68 and ACT34-V69 docs for native gates.
None is a production default; review flags require explicit opt-in.

## V70–V72 look-development (Jan 2)

Continue the V69 exact restore chain. V69 fresh native matched street-life
A/B and V70 source continuation reflector A/B are now archived in
04_visual_proofs_and_renders; manifests in 05_manifests_and_checkpoints.
V70 two full native eye-height comparisons passed, with exact restored
PNG and no extra calls; still optional. V69 distribution changed native
actor positions so it is intentionally not pixel-identical.

- `Act34-V70-Continuation-Reflect-Runtime.zip` and runtime manifest:
  coplanar receiver extension only. `continuationReflect=review`.
- `Act34-V71-Continuation-Lamps-Runtime.zip`: source-informed eight
  continuation fixtures. Compiled bundle SHA256
  62ac4e2b3003711bfc4f9b4e2b68fb649aa05fd046accffe44f6e6f8abba2a82.
  `continuationLamps=review`.
- `Act34-V72-Palace-Transom-Runtime.zip`: reversible PRT1 insertion
  behind exact Palace native apertures. Compiled bundle SHA256
  7708c7e4a84629d57f39968f36f7eaef9ea21821846a47a3dc37771ca9b42d29.
  `palaceTransom=review`.

V71 and V72 checksums, exact archive/target paths and source commits are
in private `Act34-V71-V72-Runtime-Manifests.json`. Both source modules
and native unit tests are committed; real-device performance and broad
visual approval remain open. No source photos or private asset IDs in
Git. Rebuild each root entry after recovery with pinned local esbuild
(`--bundle --minify --format=esm --outfile=staged-dist/<same>.js`).
Use matching tools/verify_act34_v70..v72 diagnostics for actual pairs.

## V73–V75 optional source continuation (Jan 2)

Continue the preceding exact V72 restore chain. V72 actual direct
Palace transom proof is independently preserved in private proofs.
V73 native props/mid-level layout root source uses the existing
pinned actor models and index resources without additional GLBs:
`Act34-V73-Human-Activity-Runtime.zip`, source bundle SHA256
3f12cc33c8b619943540f036f18f1d66532382b21e757069cf247c26d2cdb482.
V74 exact east Peace lower reflection root source:
`Act34-V74-Peace-Local-Probe-Runtime.zip`, SHA256
78e3b8077cf9c66bcd06bebf965a679e0c3a3b9441a4a9ae9a099e6c2a7926fa.
V75 lower Palace display visual correction:
`Act34-V75-Palace-Display-Runtime.zip`, SHA256
b3e2a19ba189d7abd3f833b35f776fa304d01f4a442198329b448fcd86dac856.
Runtime archive/relative target file hashes in private
`Act34-V73-V75-Runtime-Manifests.json`. Refer to root ACT34 version
docs and matching test harnesses. All options separately reversible;
reserve main production promotion for a separately validated
slice, including actual representative translations and moods.

## V76 engineering alternative
Primary dimensional source data in reference/palace-engineering-v76.json,
private drawing reference archive and visual proof in Drive.
Optional root act34-roam-v76-palace-survey.html and corresponding
staged-dist bundle, `palaceSurvey=v76` construction flag. New geometry
is not compatible with old exact Palace baking or prior aperture
patch pins; remaining original branch views unchanged by default.
Run `node --test palace-survey-v76.test.mjs`, and the matching
fresh-browser diagnostic under tools. Source drawing numeric values
only in Git; restore private proof/compiled manifest if needed.

## V77–V78 optional preservation-first candidates
V77 source Palace grazing and Peace central vestibule are independent
exact-source variants on the old V75 geometry; don't enable them on
V76 changed source until new proof. V78 source distinct cohort
`distinctPeople=near|far|all` requires existing V73 actor queries
(`humanLook=v70&midLife=v70`) and both actual native paver meshes.
The source original actor GLBs/animations and optional 512/256
texture-only alternatives are private, with exact separately verified
V74 and V74T1 manifests; restore directories v74-native-assets,
v74-mip512-assets, v74-mip256-assets according to manifest. Source pins
in Git, large GLBs only Drive. V78 source depth must explicitly
prepare after source display selection and before installing original
outer range wrapper, compare verified actual framebuffer parity
before promotion. Source-only V77/V78 compiled runtime archives and
SHA file manifests in Drive. No default changes.

V79 corrected V76 metric cream source alternative:
act34-roam-v79-palace-survey-material.html, with flags
palaceSurvey=v76&palaceBrick=review&palaceSurveyCream=review.
Older exact V39/V2 bake still incompatible with changed engineering
geometry; actual source CC0 brick assets use prior manifest pins,
new metric source pin in reference/palace-survey-v76-cream-pins.json.
Use V79 actual matched material comparison and original engineering
geometry proof. No source photo pixels or default changes.
