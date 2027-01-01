#!/usr/bin/env bash
# Explicit Phase0-pinned glTF Transform and KTX-Software must be on PATH.
# Original master and PNGs stay private. No geometry simplification in this checkpoint.
set -euo pipefail
out="${1:?HB1 asset folder}"
cli="${GLTF_TRANSFORM:-gltf-transform}"
"$cli" --version
toktx --version
"$cli" uastc "$out/HB1-hero.glb" "$out/HB1-hero-ao.glb" --slots occlusionTexture --level 2 --zstd 18 --jobs 2
"$cli" uastc "$out/HB1-hero-ao.glb" "$out/HB1-hero-an.glb" --slots normalTexture --level 2 --zstd 18 --jobs 2
"$cli" etc1s "$out/HB1-hero-an.glb" "$out/HB1-hero-ktx.glb" --slots baseColorTexture --quality 192 --jobs 2
"$cli" meshopt "$out/HB1-hero-ktx.glb" "$out/HB1-hero-web.glb" --level medium --quantize-position 16 --quantize-texcoord 14 --quantize-normal 12
"$cli" inspect "$out/HB1-hero-web.glb"
