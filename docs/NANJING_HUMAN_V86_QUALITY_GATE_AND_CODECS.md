# V86 source pilots: actual visual rejection, optional codec study
The root's actual isolated WebGL baseline/candidate comparison rendered eight eye-height views (male/female × day/dusk × existing Rocketbox/new native MakeHuman), with zero browser errors, failed or external requests. Native floor correction residual stayed below 1.4e-11 m. The renders show a clear reason to **reject the V86 characters**: source-template blue logo shirts, visibly stiff jeans, plastic faces and coarse hair silhouettes look more game-like than the original Rocketbox clothes; both remain inadequate for close photoreal people. Retain prior default unchanged. The model detail/bandwidth gains below are technical proof, not justification to promote an unattractive character.

## Exact decoded WebP, optional technical candidate
Both original PNG GLBs were repacked with EXT_texture_webp, comparing every decoded RGBA pixel (including transparent colors) and exact ICC bytes. All 25 source maps passed. Independent verification checks all unchanged non-image bufferViews byte-for-byte, and mesh, skin, node, animation, accessor and material declarations exactly equal. A 23,749,408 → 17,785,236 B (-25.11%); B 23,082,128 → 16,871,972 B (-26.90%). Native images remain canonical and private archive retains original texture metadata. No lossy encoding. Browser decoder/framebuffer equality not run; optional `--lossless --quick` proof compares original PNG and WebP under same actual camera and requires exact decoded RGB screen pixels.

Source textures count: 25 total; 18 unique SHA, seven duplicate copies. Estimated decoded RGBA8 base 337.64 MB, with nominal mipmaps 450.19 MB; exact cross-model immutable source sharing would yield 292.55 MB base /390.07 MB mips. This is not measured VRAM. Lossless WebP cuts transfer only; no decoded memory reduction.

## Full-resolution UASTC q2 → actual BC7 CPU
Four representative texture maps separately encoded in pinned Khronos KTX-Software 4.4.2 (official Linux x86_64 tarball SHA256 a8781bad05f9624edbf910b7f258cd0a4ba7d3e63b49ecc0a0ab440bf6a0a245; https://github.com/KhronosGroup/KTX-Software/releases/tag/v4.4.2). No source resizing or RDO; native mip chains, upper-left glTF texture orientation, sRGB color/alpha and linear normal/roughness. Actual BC7 compressed blocks produced by KTX transcode and independently decoded with Pillow DDS, not an intermediate uncompressed Basis output. Compare source RGB and alpha directly; normal vectors compared by angular error; roughness compared in green channel. All four pass our conservative CPU pilot thresholds, **not exact visual equivalence**, no browser UV/shader/mip parity or memory measurement.

- 2K skin: visible RGB MAE 0.423/255, p95 max channel 2, no alpha cutoff change; 3.50MB KTX2 vs 3.59MB source PNG and 2.84MB exact WebP.
- 2K hair cutout: visible RGB MAE 0.807/255, alpha p99 3, 0.02515% texels cross 0.5 mask threshold. 2.37 MB KTX2 vs 3.55 MB source PNG and 2.07 MB exact WebP; near silhouette must visually pass separately.
- 4K native garment normal: RGB MAE .247/255, normal angular p95 1.012°, p99 1.799°. BC7 mip payload 22.37 MB vs 89.48 MB nominal RGBA8.
- 512 roughness: green p95 error .00392; encoded KTX2 is larger than source.
Actual compressed BC7 mip block payload is about 25% of nominal equivalent RGBA8, but these are candidate estimates, no renderer allocation measured and no blanket codec selection.

Reproduce against the original archived V86 models:
```sh
python scripts/v86-lossless-webp.py v86-human-native-assets /tmp/v86-lossless
python scripts/v86-native-uastc-bc7-study.py --ktx-bin /tmp/KTX-Software-4.4.2/bin --source v86-human-native-assets --out /tmp/v86-uastc
```
Private recovery archives (not public binaries): v86-human-native-lossless.zip 34,668,209 B SHA 489796dd4c29624312a50e51a2dbf91d0273a6a6983ef2420a31e0e2914f7190; v86-native-uastc-bc7-study.zip 11,651,430 B SHA 4f65f87b894fb928b7e2cec23d836dd416c89b8dfbe4caaf524439661ad322b6. Matching v86-optional-codec-manifest.json SHA ba719ad7b598e8154c906ae2ba2dcdc1db875e155f4d5f207f35c2f34cd84f56. Do not select either V86 human for the scene. The next serious route is a genuinely photographed garment/body source with documented consent and extractable commercial redistribution rights rather than further optimizing synthetic faces.
