# P1 engineering review

Accept for pipeline reuse. Hold scene selection. This is an independently authored near-view slice, with no evidence yet that it improves the joined route over V52.

The first 16-sample study had grainy stone and a conspicuous identical triplet in every case. Discarded for display. The retained 64-sample study varies case heights, metal, dial and back lighting with a single central stand. It reads more distinctly from oblique positions. The baked fill opens up the dark joints and softens the corner returns, but it cannot fix the conspicuous highlight on the smoked panel, overly regular displays or missing street reflections. Camera 4 sees little of the exterior stone. Its small bake difference is expected. The working display glass and other non-masonry pieces do not receive the atlas.

Chromium SwiftShader, 1000 × 800, three matched variants per eye. Transport compares packed with master. The control uses the same geometry and no baked maps.

| Local eye (X,Y,Z) m | Transport PSNR dB | SSIM8 | Mean absolute change from bakes (8-bit RGB) |
|---|---:|---:|---:|
| 0, 1.65, 4.15 | 51.05 | .9967 | 3.16 |
| −1.96, 1.65, 3.16 | 49.99 | .9953 | 3.34 |
| 1.70, 1.65, 2.24 | 53.44 | .9979 | 2.06 |
| .54, 1.65, 1.12 | 56.23 | .9988 | 1.08 |

57,488 GLB triangles. Exact decoded vertex streams and winding-preserving indices. 519,157 covered atlas texel centres with no double hits. Master + indirect 7,181,038 bytes, delivered GLB + indirect 3,192,964 bytes. This excludes the shared HDR, loader, transcoder and page. At this density an entire frontage should not repeat full close-up watch meshes. Prototype shared materials and a simplified display LOD before any bulk conversion. Offline runtime extraction passed, including byte-identical key 4 PNG. No hardware performance measurement.

For review extract PalaceP1-runtime.zip into a new folder. To rerun the matched tests, extract runtime and the non-duplicate members of PalaceP1-source.zip together into tools/palace-p1/private/. The shared notices and README are byte-identical. The master ZIP includes the uncompressed geometry, exported material master, maps and packed Blender scene. The proof ZIP contains the 12 original PNGs, recovered eyes, quality results and test logs. No private URLs belong in this repository.
