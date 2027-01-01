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
