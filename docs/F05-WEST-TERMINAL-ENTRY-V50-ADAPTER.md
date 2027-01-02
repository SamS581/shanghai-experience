# Optional F05 west terminal entry in exact V50 — native compiled, no actual full city yet

## Provenance and safe default
Parent root V50 c4383f2a1f55fc887cb9eaf9626d757b7131567a, tree
46fa179922979a20c28b5c8c6a7e52c6b8ccae6c. Root entry source Git blob
4a8456146485957b0c82f4dec11e43edd6d387f5, SHA-256
e4e620bab6c1c8ffd3cf1bdf7f53bfd94cf5bbbed1a5a73bcb859dbe69b42229;
HTML Git blob f3a38ac08d7c65f414f793bf7f5b83553bb9f6c1, SHA-256
b9f0328923a104094f9c7351663898ad8c32c3c6b3c93421417f842ec21302b2.
Verified local file Git blob hashes against the exact remote commit.
No root file edited; separate generated entry and HTML. Source diff
against root has four hunks: imports, null review state, a mode-mirroring
optional call in the existing renderer path, and optional initialization
before the existing review exposure. No route/controller, city, ferry,
pavement, skyline, reflection, HDR, lighting, or existing candidate
selection changes. Original URL never changes. Separate URL defaults
to baseline (including when review query requests resource preparation).
The review is enabled only with `terminalEntry=v3-review`, modern F05,
F03 connector and settled successful exact lazy texture pool; otherwise
it fails closed and leaves the original scene visible.

Source candidate V3 native/actual branch at
6a716efe9272238f27619f19e2371bd1488b15a5. This imports the exact V3
source modules, local SHA pins and shared lightweight geometry digest
helper as committed on the independent branch. See
F05-WEST-TERMINAL-ENTRY-V1/V2 and F05-WEST-TERMINAL-SCOPED-BAKE-V1
docs for primary evidence. The 16 scoped V2 frames showed more source-
true gates, rails and alcove but a clipping sill; 4 scoped V3 frames
verified the corrected kiosk close view. No new whole-root rendering
has been performed, and neither those separate views nor compilation
establishes photorealism.

### Nominal IEEE-754 root deck compatibility
The actual root preview `water.position.y=-3.63` plus 3.5 produces
`-0.1299999999999999`, not the original strict nominal `-.13`.
A generated separate irradiance module permits *only* those two exact
IEEE-754 nominal representations (and tide=0). This differs by
1.1102230246251565e-16m, no physical geometry shift or tolerance widening.
All native mesh SHA/transform/fixture pins still match; a 1e-10m
mismatched value fails closed. Original V3 source is not modified.
The generated canopy module imports this compatibility copy only.

### Native composition
`window.act34TerminalEntry.status()` exposes requested status, error,
and current native state. `setVariant('baseline'|'canopy'|'entry'|'combined')`
is explicit selection, no auto toggle. Canopy activation precedes entry
activation; entry restores before canopy restores; exact original source
range/material groups are checked/remapped. Preflight geometry and kiosk
visibility checks reject external mutations; the controller restores
baseline if a valid transition fails, and disposal restores baseline,
with pagehide abort/cleanup except for BFCache navigation. Existing
`act34Review` and all route methods are unchanged. The V50 original
ten canopy PointLight nodes stay mounted with intensity=0 only while
canopy candidate is active, adding no global spot lights; diffuse baked
floor contribution stays local to the validated stone receivers.

## CPU native validation
Exact V50 native ground with mirror allocation excluded (unchanged
floor source), F03B connector with southern heroes, actual contemporary
F04 vessel and F05 nominal routes. Root floor seam Y=0, nominal deckY
as above. 242 source meshes, 40 source lights, 310 source nodes snapshotted;
all source geometry/material pointers, byte-level attribute/index data,
groups, kiosk plane visibility, and original west child order restored.
22,272 exact source target triangles removed, 32,314 candidate triangles,
11 SHA-pinned source material meshes. All retained source geometry
attributes byte-identical; exact original source sill 12 triangles
removed, two native-material exposed end pieces 24 triangles remain.
Native six variant/mood transitions, wrong source pin/atlas/nominal
deck cases rejected, invalid variant rejected. No root scene lights,
unrelated geometry or materials edited.

- 1,749 unchanged native floor ray results (12 baseline misses without
  vessel in this first floor-only audit).
- Root-style 1,641 F05 terminal probes *with native vessel/steps*, zero
  misses, maximum floor error 3.489mm, all hit identities and coordinates
  unchanged between baseline and combined.
- 3,672 root/F03B connector native ground probes, zero failures, maximum
  error 15mm, seam center 0m and vertical 1.896mm, exact source hit parity.
- 255 open lane clearance rays clear candidate geometry.
- Kiosk AABB and nearest queue endpoint separation 0.25047m unchanged.

CPU source and route integrity are robust; these tests do not establish
browser image quality, full-scene native skyline occlusion, hardware FPS
or complete renderer behavior. Actual V50 test still pending.

## Reproduction
Restore exact V50 private source and runtime assets from the existing
V50 recovery manifest and selected native F05/F03 sliced dependencies
(those native slices are in the private recovery source bundle, not
duplicated on GitHub here). Restore the 131,072-byte F05 baked atlas
SHA-256 e0d934779e5f39f406e2c097506eade20d9f86cbec8e4d6c9064c2b9a2fc8447
at terminal-irradiance-assets/terminal-f05-canopy-floor-irradiance-v1.rgba
from the private adapter bundle; no raw asset committed. Keep previous
root assets and user references private. Then:

```sh
node build-terminal-entry-review-v50.mjs
node terminal-entry-v50-native.test.mjs
node_modules/.bin/esbuild act34-roam-v50-terminal-entry-review.js --bundle --format=esm --minify --outfile=staged-dist/act34-roam-v50-terminal-entry-review.js
# Later, only with explicit exclusive browser slot:
CHROME=/tmp/chromium python verify-terminal-entry-v50.py --out private-review/f05-v50-root-native --native-only
CHROME=/tmp/chromium python verify-terminal-entry-v50.py --out private-review/f05-v50-root-actual --station terminalWest --mode dusk
```

Generated source SHA-256 453844c2c91f4e001172c6cca3d457b454ec8c603bf6492acd3d41440ffb45d9;
generated HTML SHA-256 2cecb94ae7f0fd47ab00ce0349ee40d4609b34c12c57f6ad6c5d115856cc5434;
compiled ES module 3,876,457B SHA-256
d8b43cc9f38ea7c73e321aca6b45543ffd4f78d0a6eb8b2099c0c29ede745a30.
Private artifact contains exact generated HTML/bundle/atlas and detailed
CPU report. No public raw binary commit, no root branch update, no promotion.

## Full-root native browser recovery and bounded render attempt
The first independent V50 browser boot lacked the two required exact V50 Peace light-map files. Restored the existing `peace-light-v2-assets/` from the exact V50 private runtime checkpoint (both source byte hashes matched the original pins), leaving the baseline and root source unchanged. The recovered actual browser successfully prepared source scene and reported baseline → combined → baseline native gating: all 3,672 connector and 1,641 terminal probes passed in every variant, source-reversible and exact native route metrics, zero browser, HTTP or external errors. This verifies the actual native full root adapter rather than only local CPU scope.

The 320 s software WebGL full-scene render attempt timed out (exit124) before any frame readback; no full-scene visual comparison or selection is claimed. Preserve both failure and recovered native report. Next run the closer/justified scoped native review first, then a smaller single matched full-root pose or optimize exact reflection submission without deleting visible scenery. This is not a GPU hardware performance measurement.
