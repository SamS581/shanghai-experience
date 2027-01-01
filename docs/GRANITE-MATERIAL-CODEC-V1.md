# Six existing 2K granite maps, CPU KTX2 study (not selected)

Use exact decoded existing WebP source pixels (no reconditioning or
rescaling), KTX-Software pinned 4.4.2, self-hosted existing decoder.
Color uses high-quality ETC1S q255, normals/roughness UASTC quality2
RDO0.75/Zstd18, linear channels for normals/roughness and sRGB color.
Mip chain generated; bottom-up KTX row orientation intended to match
previous HR2 native texture-loader behavior. CPU extracted source
comparison confirms flipped row orientation, not actual shader UV proof.

All six candidates increase total cold source transfer from 7,928,710 B
to 14,836,239 B (+87.1%). High-resolution diffuse alone declines from
3,336,036 to 1,665,482 B but p95 maximum channel differences are 14
and 21 (potential visible near-surface degradation). UASTC normals
have p95 angular errors 2.005° /2.288°, roughness green channel p95
errors .00392/.00784, but their encoded transfers are substantially
larger than the existing WebP. Do NOT select this set for cold delivery.
If useful later, preserve full original near materials and prove a
distance/streaming-specific codec substitution at matched native views.
The candidate may be worth evaluating for actual GPU handle memory
versus wire cost only when buffered/deferred, not as transfer saving.

`python tools/prepare-granite-material-codec-v1.py --ktx-bin <pinned-KTX-Software-bin> --out <private-output>`.
Exact source and candidate SHA-256 per slot in
reference/granite-material-codec-v1-cpu.json; source maps remain the
selected existing private artifacts. The unselected generated heavy
binary maps need not be duplicated in Git/Drive; exact reproducible
script and CPU report are retained. No actual texture appearance or
native compressed upload proof for these six candidates.
