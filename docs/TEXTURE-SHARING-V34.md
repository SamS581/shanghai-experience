# Optional verified immutable Texture Source sharing
Follows exact agent implementation 714004334964d92eb410eb88a21e8595f699b1d8.
One ordinary immutable image Source can serve multiple texture objects
without sharing each object's transform, sampler state, or color space.
44 local eligible URI inputs hashed before installation. Only west and
southern loads created after the east preview boot are intercepted;
distinct sampler/format/color keys remain independent. On failed verification
the original texture loader and runtime stay intact; no remote fetch.
No compressed/Canvas/video/render-target textures are eligible.
Three native matched scoped agent frames byte-identical, allocated eligible
keys 65→35; referenced actual allocations 85→55, renderer 86→56; scoped
65.24MB estimated eligible RGBA+mip storage avoided (not measured VRAM).
Proper Reflector owner disposal left one common renderer-owned allocation and
zero live static or geometries in each branch. No root global memory claim.
Opt-in `textureshare=v1`, comparison `textureshare=review` (unshared).
Do not install globally or change source after upload. Only hook during
initial loading, retain pool audit until teardown.
Roadmap: texture bytes and duplicate upload are separate from high-resolution
render quality; the source image and UV/material details remain identical.
