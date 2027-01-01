# Roadmap Phase 2 — exact shared architectural image 4236, KTX2 pilot

Root V31 inventory identifies 312 referenced textures and ~787.8 MB estimated decoded bytes (not measured GPU residence). The existing largest single native image is image index3/texture index3, name 4236, in exact Pudong architectural-heroes Meshopt GLB SHA 71679a27…, the original 9,795,672-byte private asset. Its original 6,939,478-byte JPEG SHA a3c29347… is 5712×4284, shared as both base-color and emissive by 13 exact original material entries (BOC, IFC, river-bank architectural surfaces, Aurora, hotel, Mirae, museum and Pearl lattice among them). No arbitrary resizing or source replacement.

Original JPEG embeds Apple Display P3 ICC profile, EXIF orientation1. glTF calls the map an sRGB color/emissive texture; pinned r188 GLTFLoader on supported Chromium uses ImageBitmapLoader whose createImageBitmap options explicitly disable colorSpaceConversion. To preserve the existing encoded numeric RGB rather than silently gamut-convert/changing appearance, both KTX2 candidates assign sRGB/BT709, RGB, upper-left rd orientation without gamut conversion. Actual browser A/B verifies this runtime; other non-ImageBitmapLoader/browser color management must be independently tested.

## Pinned toolchain and exact structural invariants

Khronos official KTX-Software 4.4.2 foundation installer archive SHA a8781bad05f9624edbf910b7f258cd0a4ba7d3e63b49ecc0a0ab440bf6a0a245; actual ktx validate --gltf-basisu passed for each. UASTC quality2 with Zstandard8, ETC1S q255/clevel2, both 2 threads, full 13 native-resolution mip chain, no resize. Khronos rgba8 CPU transcode used for reference quality; actual GPU compressed-target output separately qualified. Exact GLB image-only splice updates image3 MIME, texture3 KHR_texture_basisu source and required extension, byte offset shifts following image padding, preserving all other binary and JSON semantics. All 63 non-target raw views (10,599 bytes), all 358 EXT_meshopt compressed views (2,655,512 bytes), every byte before/after original image payload/padding, reversible full original JSON (materials, primitives, accessors, indices, geometry, transforms, other texture references), exact proof. Original JPEG asset untouched.

## Actual CPU source quality and resource tradeoff

Khronos full-resolution RGBA8 transcode comparison on all 24,470,208 original encoded pixels:

| candidate | image bytes | GLB bytes | RGB MAE code | PSNR dB | luminance SSIM 8×8 | full mips estimated block bytes |
|---|---:|---:|---:|---:|---:|---:|
| Original JPEG | 6,939,478 | 9,795,672 | 0 | — | 1 | RGBA8 130,503,688 |
| UASTC q2 | 23,103,292 | 25,959,984 | 0.2408 | 52.9829 | 0.99896 | BC7/ASTC4×4 32,637,408 |
| ETC1S q255 | 3,435,736 | 6,292,008 | 2.0845 | 38.5483 | 0.97864 | ETC1/BC1 16,318,704 |

UASTC CPU p99 channel absolute error2, 0.00369% pixels max channel>8, fine Mirae crop MAE0.1939 and PSNR54.95dB. ETC1S p99 error10, 3.124% pixels max channel>8, fine Mirae crop MAE1.953 and PSNR40.03dB, central observed context SSIM.97277 and PSNR37.09dB. UASTC is much higher fidelity but increases transfer footprint substantially; ETC1S reduces transfer and estimated GPU storage but introduces real compression damage. These are CPU RGBA8 transcodes, not final GPU format proof; GPU target formats vary by device. Full mip resource estimates calculated from exact per-level block dimensions; no measured total GPU VRAM, no false assertion that WebGL2 always supports BC7/ETC. Preserve original fallback privately; do not select until actual matched browser test.

## Actual browser qualification (prepared)

Pinned r188 static singleton uses exact foundation tools/static-loaders.js SHA1c6e0c05562cec04d11440550cc46e4d492bbb24e3682f6fbf346df37ba7e27a, copied unmodified to diagnostic directory. Real Basis transcoder js SHA8478b5b6d6b74e7d3082b89f6417321d8d1dc0307f2b30d4484bb11b441696a1; wasm SHA6cf17dc889352c42e9acf8897107978d127005fe3386c36a0e3845e27967630a (from pinned package). One page sequentially loads native original, UASTC, ETC1S and disposes each model before next. Same actual native GLB geometry/camera/lighting: map reveal 1.65m day, translated ferry 1.65m night, actual edge36 grazing close geometry diagnostic and direct actual GPU-decoded source crop. Controlled native-only lighting/linear ACES, not entire selected root city. No nonselective bloom. Verify material identity, actual texture dimensions/orientation/colorSpace/mip count, target GPU decoder format and sum of actual uploaded compressed payload sizes, identical geometry counts across variants, capture actual same-pose framebuffer comparisons. All source-derived images private; code, metadata and quality reports only in Git.

Reproduction from branch root with original private GLB and foundation-pinned KTX tools:
    python tools/ktx4236/encode.py --glb private-assets/pudong-architectural-heroes-meshopt.glb --ktx-root .tools/ktx/KTX-Software-4.4.2-Linux-x86_64 --out review/ktx4236
    python tools/ktx4236/replace_4236_exact.py --glb private-assets/pudong-architectural-heroes-meshopt.glb --ktx review/ktx4236/4236-uastc-q2.ktx2 --out review/ktx4236/uastc.glb --report reference/ktx4236-uastc-exact-splice.json
    python tools/ktx4236/replace_4236_exact.py --glb private-assets/pudong-architectural-heroes-meshopt.glb --ktx review/ktx4236/4236-etc1s-q255.ktx2 --out review/ktx4236/etc1s.glb --report reference/ktx4236-etc1s-exact-splice.json
    python tools/ktx4236/compare_texture.py --original review/ktx4236/original-4236-private.jpg --decoded review/ktx4236/4236-uastc-decoded-private.png --out reference/ktx4236-uastc-rgba8-quality.json --proof review/ktx4236/uastc-crop-private.jpg
    ./node_modules/.bin/esbuild tools/ktx4236/preview.js --bundle --format=esm --outfile=tools/ktx4236/preview.bundle.js
    python tools/ktx4236/prove.py --serve-root . --page /tools/ktx4236/index.html --decoder-root /dist/app/decoders/ --jpeg /private-assets/pudong-architectural-heroes-meshopt.glb --uastc /review/ktx4236/uastc.glb --etc1s /review/ktx4236/etc1s.glb --out review/ktx4236/actual --chromium /path/to/chromium

No selected root geometry or original file changed. Source private native chart is existing project authorized original photographic derivative; no raw protected image in Git/public runtime release.

## Actual singleton native codec qualification — UASTC preferred, optional streamed artifact

All 12 actual WebGL frames valid, no GL/browser/failed/external requests. One foundation renderer-owned loader singleton, original JPEG → UASTC → ETC1S sequential loads and disposal. All exact decoded geometry counts match (255,894 asset triangles, 107 meshes and materials, 13 shared texture material names), all view poses and visible triangle/call counts equal between variants. Both KTX2s actual transcoded to RGBA_BPTC_Format BC7 on SwiftShader with 13 mip levels and exact total actual compressed upload payload 32,637,408 bytes (original full-chain RGBA8 allocation estimate 130,503,688 bytes; approximately75% reduction in texture payload). This is actual decoded compressed mip payload, **not measured process/GPU-resident VRAM**, hardware elsewhere may select ASTC/ETC/BC1 or RGBA fallback. ETC1S does not save additional GPU payload on this tested device because BC7 selected for both. Both loaded actual original size 5712×4284, same sRGB/map identity and flipY false. Browser JPEG image/map shared baseColor+emissive, both KTX2 variants shared same object (no duplicate). The actual local native-only views are codec qualification, not a finished city quality claim.

Measured actual framebuffer difference vs baseline, RGB code MAE / PSNR:
- Reveal day: UASTC .13165 / 51.04dB; ETC1S .23207 / 47.26dB.
- Translated ferry night: UASTC .35911 / 47.53dB (0.2055% actual pixels max-channel >8); ETC1S1.08009 / 38.80dB (4.6075% pixels >8).
- Grazing exact edge36 (advanced close diagnostic, same native geometry): UASTC .33811 / 51.78dB (3/400000 pixels >8); ETC1S1.75133 / 39.51dB (1.5775% pixels >8).
- Direct actual GPU-decoded source crop: UASTC .39454 / 51.90dB, p99=2, 0 pixels >8. ETC1S1.67187 / 41.25dB, p99=6, 0.22775% pixels >8. ETC1S visibly simplifies/blockifies dark curtain-wall colors in the same actual crop; UASTC substantially preserves the original blurry/source limited detail, not magically increases resolution.

**Preferred candidate UASTC q2**, because the user prioritizes lifelike visual fidelity and the actual ETC1S candidate visibly loses detail while not saving GPU payload on this runtime. Original 9.80 MB GLB stays default; UASTC 25.96 MB derived GLB can stream after adjacent pocket/foreground first if integration later passes root exact same-pose day/night comparisons. It exceeds the 12 MB initial transfer budget and must NOT become initial boot dependency. Retain ETC1S 6.29 MB as private comparative rejected alternative, not a selected city artifact. Consider conservative UASTC RDO compression conditioning separately; no source downscale. All artifacts private, no image or GLB in Git. No selected root or main edit.

## Optional conservative UASTC RDO λ0.25 — independent CPU test

Khronos 4.4.2, identical original image, encoded RGB/sRGB/BT709 assignment without ICC conversion, 5712×4284, 13 mips, UASTC quality2, two threads, Zstd8. Only the RDO λ0.25 switch changes. `ktx validate --gltf-basisu` succeeds. The exact image-only splice independently passes the preceding same structural invariants. Reproduce with `encode.py --rdo-only` plus exact splice/compare scripts and `4236-uastc-rdo025.ktx2` as the input.

| candidate | KTX2 bytes | derived GLB bytes | full RGB MAE | PSNR dB | SSIM | p99 code | fine facade PSNR dB |
|---|---:|---:|---:|---:|---:|---:|---:|
| UASTC q2 | 23,103,292 | 25,959,984 | .24080 | 52.9829 | .998960 | 2 | 54.9482 |
| UASTC q2 RDO λ0.25 | 19,420,539 | 22,277,232 | .47373 | 49.4472 | .994855 | 3 | 51.1263 |

Savings: 3,682,752 derived GLB bytes (14.19%); fine facade crop contains no pixels with >8-code error in either candidate. RDO increases full MAE .233 code, while PSNR falls 3.54 dB. CPU source quality remains high, but the transfer footprint is still over the initial 12 MB budget, and actual target GPU parity must be separately established. Preserve previous q2 preference; this RDO encode is optional, not selected. Exact derived GLB SHA256 417ff684aa0585217023341fb9767a3de84ebffb8571275256194ddcb7b42ee6. Private comparison images not in Git.
