# V18 actual KTX2 codec parity: frozen HR2B Mid

Exact original V18 render bundle 18f6a1c80b8f589d8b82360ce4a65d9efcaf5c80a86d8bff52b927a9e26c3d7a, root V36 HR2B commit 33597b8ace84e138bd41264538330b059c8e0c9f, same native geometry, original wardrobe/assignment, no extra irradiance, all contact shadows retained, conservative cone off. Comparison prior WebP report SHA ac9df5e9be374a28d91adae4378c365ee786b98762cb00f2ddd502c029568103. Actual eye-height Mid at exact camera [130.61234430444492, 1.5380000039935093, -324.55379429515926]; eye 1.65m over native route deck.

- All 12 source models, 89 unique textures actually decoded as Three RGBA_BPTC_Format (36492, BC7), 39 sRGB and 50 linear; zero RGBA fallback. Actual native compressed mip buffer bytes 98,218,992 (~93.67 MiB).
- Source geometry 177,998 triangles, 71 skin draws and 22 contact draws unchanged; native 699 ground support and exact source rig gait/pose pass. Actual scoped submitted triangles 2,350,088 and draws 355 in both states. Zero browser errors, failed or external requests.
- Same scoped referenced texture inventory estimated 1,113,945,313 -> 819,297,771 bytes (26.45% reduction, 294,647,542 bytes); this is inventory, not measured VRAM. Software first-frame wall time 18.67s candidate vs earlier .227s baseline, uncontrolled warmup/transcode/deferred compilation, no FPS or steady-state performance claim.
- Actual separately encoded .96 JPEG compare: mean absolute RGB error 0.0490701/255, p95 max channel 0, fraction pixels >8/255 = .0000609756, >16 = .00000762195. Candidate PNG preserved, prior original WebP only JPEG, no lossless framebuffer claim.
- Visual gate: inspected side-by-side; codec change visually indistinguishable apart from tiny texture rounding. Human appearance remains synthetic (noticeable repeated outfit). This validates original V18 optional codec route in this software browser, not crowd realism, general hardware/device support or full-scene selection. Keep source WebP fallback and no crowd production default. BC7 transport is larger than WebP; device capability and loading budget are separate.

Run in exact privately restored diagnostic root:
```
python <branch>/scripts/heritage-v18-v36-review.py --variant v18 --codec ktx2 --ibl off --assignment original --wardrobe original --cull off --contact all --exact-bundle --station nanjingMid --raw --out <out>
python <branch>/scripts/heritage-v18-codec-compare.py <prior-WebP> <out> <compare.json> --mode codec
```
Next: lossless same-bundle conservative cone off/on parity with wet mirror, then separately source-preserving native skinned LOD and measured budget when root permits. No added scene detail or new human models.
