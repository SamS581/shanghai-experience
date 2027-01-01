# Decisions · 2027-01-01
## 001 · Browser renderer
Adopt pinned Three.js WebGLRenderer for the first playable. It supports the software test rig and direct GLSL. [Three WebGPURenderer](https://threejs.org/manual/pages/webgpurenderer) offers backend fallback but moving custom GLSL to TSL is a separate engineering cost. Reconsider after hardware profiling. Babylon's integrated systems would be useful for complex physics but walking here needs only surface constraints. Native engines would add packaging and complicate immediate browser review.
## 002 · Reconstruct selectively
Use mesh-first authoring with photographic calibration. [PlayCanvas streamed splats](https://developer.playcanvas.com/user-manual/gaussian-splatting/building/unified-rendering/lod-streaming/) make large captures viable. [3DGS](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/) still needs overlapping calibrated views and cannot on its own supply collision or clean relighting. The project folder starts empty. No GPU for local training. Pilot a fixed-light recess when rights-cleared coverage exists. Use photogrammetry for stone relief with recoverable depth and de-lit texture, not specular water or moving foliage. Keep proxy geometry replaceable.
## 003 · Timing and geography
Compress links, preserve the reveal. At 1.35 m/s 480 m takes 356 s. Add a skywalk, 82 s ferry and 15 s lift and a brisk traversal still falls short of 15 minutes. Tune guided speed around 0.75 m/s with viewpoints and optional pauses. Measure the continuous route separately from user dwell. Never slow manual walking to enforce duration.
## 004 · Provenance
Public code and reproducible scripts on GitHub. Keep source captures and review bundles in the designated Drive folder. Version snapshots against commit IDs. No unlicensed archive substitutes. Distinguish placeholder line studies from historical evidence.

## 005 · 2027-01-01 · Corner geometry
Use a shared tangent frame for the wings and the circular nose at Wukang. Sweep the slabs and trim along the outside edge so each layer closes irrespective of projection. Leave the openings and balcony rails as geometry for silhouette and near-field shadows. See [measurements and remaining assumptions](WUKANG.md).

## 006 · 2027-01-01 · Calibrated surface scans
Adopt four CC0 scans for the first district. The same geometry is reused across instances with different dimensions. Calculate planar texture coordinates in metres so scaling a panel does not change brick dimensions. Integrate offline via a checksummed manifest and embedded WebP derivative. See [sources and memory cost](MATERIALS.md).

## 007 · 2027-01-01 · Separate LDR sky appearance from emissive bloom
Use an optional directional numeric sky fit rather than a blurry imported
sky photo. Invert the pinned ACES transform for the measured display
appearance, then exclude the sky-only far-depth pixels from the bloom
bright pass while retaining genuine illuminated geometry. Treat clear
dusk as a distinct weather state; no inferred HDR lighting claim.
[Actual shader proof and limitations](ACT34-ROAM-V29.md).

## 008 · Roadmap adaptation · isolate replacement lighting
Retain existing WGS-84/physical source assets and exact main fallback.
Validate actual HTTP Meshopt/KTX2 decoder pipeline on independent
foundation branch. For root near-world rendering, replace a controlled
fraction of hemisphere diffuse and specular with source-oriented
environment radiance; preserve photograph-calibrated materials. Native
two-cascade sun, linear AO and sky-depth-masked emissive bloom are
independently toggleable. Keep ACES until source-conditioned output has
a verified replacement. Measure actual contact, grazing, day/dusk/night
and heavyweight reflection costs before selection.

## ADR: 2027-01-01 — East Nanjing paving and budgeted real reflection
Decision: replace duplicate generic joints with exact municipal tender
nominal paver formats, an authored eight-module layout, seam-free metric
CC0 mineral maps and a physically restrained wet film. Original native
support unchanged. V33 actual matched views rejected overbright daytime
color and dense dark grout. V35 retains source-backed dimensions, biases
larger units, makes grout subpixel-correct, and moves the existing single
reflector to the verified flat lower surface only inside the pocket.
Reuse renderer target rather than adding another full reflected draw,
preserve exact original plane outside. Compare actual views, no geometry
claims based only on material metrics.

## ADR: 2027-01-01 — Resource identity, compression and streaming
Decision: verified immutable image Sources share identity only before
native WebGL upload. Per-texture UV transforms and GPU sampler/format keys
remain independent. Scoped actual 65.24 MB estimated eligible storage
saved, all 3 views byte-identical, no additional teardown allocation.
Use opt-in until integrated proof. Largest embedded atlas tested KTX2
UASTC q2 on actual renderer, near-numerically identical compared with
lossy ETC1S; stronger q2 quality chosen, not initial transfer path.
The payload increase requires deferred upgrade, not silent quality loss.
See ACT34-STREAMING-PLAN.md for next root architecture. No device FPS or
global resident-memory claim until measured hardware.

## ADR: Exact streamed assets and per-pass submission trimming (Act 3–4)
**Status:** independently actual verified at one full eye-height dusk pose;
combined V44 optional integration and complete route/visual/hardware gates
remain in progress.

**Decision.** Preserve one native city geometry and stream only its
resolution-specific image, verifying immutable source hash/size before an
atomic atlas swap. Canonicalize texture network requests by pinned exact
content while preserving separate texture sampler/color state and unknown
loader fallback. Defer noncurrent time-mode HDRs behind exact asynchronous
readiness and latest-request gating. For the existing broad native hero
material meshes, trim only contiguous original ordered draw ranges that
cannot contribute to the provided render-camera frustum. Keep actual native
collision/ray identity. For prior-bank planting, partition exact original
fixed instances into independent bounded row groups instead of adding or
reconstructing vegetation.

**Rationale.** V43 actual full atlas image is byte-identical and cold
declared delivery reduced 22.89%; V42 exact culling actual image also
byte-identical and submitted triangles reduced 32.63%. Both preserve
close source detail rather than a blanket simplification. Actual primary
and two reflected passes are separately measured; their projections cannot
blindly share pixels. Foliage culling adds some draw calls, explicitly
trading 29 aggregate calls for 2.21M fewer submitted triangles.
Texture handle estimates exclude undiscoverable internal allocations and
are not physical VRAM. Neither candidate hits the full product budget.

**Consequences.** Keep source and reversible prior candidates; only enable
explicit V44 review flags. Validate delayed high-resolution readiness
during the continuous free-look route and reverse seam, real translated
views, four moods and source geometry/visual comparisons before selecting.
Subsequent work must reduce calls and reflection overhead (without
disappearing real detail), select individually proved source-preserving
LOD farther away, then advance high-quality lighting/material/living-world
proof. No hardware FPS claims from software rendering.

## ADR: Borrow exact mode PMREM for physical lighting
**Status:** V45 optional review candidate, native lifecycle verified;
actual A/B and visual selection pending. Share the scene's renderer-owned,
source-normalized mode-specific PMREM between existing local Palace/Peace
material consumers and the V30 physical authored-material rig. This
avoids a second eager 3-mode load/generation and prevents stale-mode
substitution. Preserve all V44 exact streaming and native visibility
flags. Enable relative IBL/contact AO only in controlled matched visual
review, keep selected HDR bloom and no additional day shadows until
source/appearance/cost proof. The borrower never disposes shared
environment resources. No global environment override or copied imagery.

## ADR · 2027-01-01 · Separate surface delivery from final appearance

Retain the calibrated geometry and material identities. Stage the largest
distant texture families behind verified reduced-size derivatives. The
first view may sacrifice some distant detail. Full upgrade must match a
pre-upgrade reference captured with every original loaded, with no GL
errors. Keep separate figures for encoded cold HTTP bodies, decoded cold
content, cumulative transfer and referenced texture inventory. Staging
saves first-view traffic but increases total transfer by preview overhead.
It does not replace spatial unloading. Keep this on an isolated candidate.
