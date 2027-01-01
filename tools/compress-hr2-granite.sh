#!/usr/bin/env bash
set -euo pipefail
out="${1:?material folder}"
toktx --version
# Explicit color transfer spaces, mipmap wrap and preserved RGB tangent normal encoding.
toktx --t2 --genmipmap --lower_left_maps_to_s0t0 --assign_oetf srgb --encode etc1s --qlevel 192 --threads 2 "$out/hr2-granite-color.ktx2" "$out/hr2-granite-color.png"
toktx --t2 --genmipmap --lower_left_maps_to_s0t0 --assign_oetf linear --normal_mode --input_swizzle rgb1 --encode uastc --uastc_quality 2 --zcmp 18 --threads 2 "$out/hr2-granite-normal.ktx2" "$out/hr2-granite-normal.png"
toktx --t2 --genmipmap --lower_left_maps_to_s0t0 --assign_oetf linear --encode uastc --uastc_quality 2 --zcmp 18 --threads 2 "$out/hr2-granite-roughness.ktx2" "$out/hr2-granite-roughness.png"
