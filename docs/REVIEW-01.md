# Checkpoint 01 · 2027-01-01

Renderer source at 4375a04. Standalone HTML SHA-256 fa46992d85017a119043e9a22ce5855a058d81ef9c3440be002b9ef82a2117b0.

## Results
- Node fixed-step guide tests at 15 and 60 steps/s reached the unlock at 992.07 and 992.03 simulated seconds. Ferry bounds, lift bounds, route width and height assertions passed. Reverse movement stays aboard. These are logic tests. The dt cap slows simulation below 10 fps.
- Chromium SwiftShader exercised the offline bundle in manual-frame mode. Checked start, guided movement, local postcard creation and the unlock menu. Injected near-end platform states for the crossing and lift. No full real-time hardware run.
- Eight 800 × 450 browser canvas captures, without HTML controls. Renderer counters are indicative for the final pass only. Reflections and shadows add work.

| Station (m) | Draws | Triangles |
|---|---:|---:|
| 0 | 119 | 206518 |
| 132 | 179 | 156450 |
| 260 | 132 | 95550 |
| 353 | 138 | 219190 |
| 425 | 104 | 153486 |
| 490 | 105 | 166382 |
| 565 | 71 | 143046 |
| 657 | 320 | 438118 |

## Visual issues and next work
- The facade hierarchy and prow read at the corner. Tree cards, unnaturally even paving, repetitive blank windows, angular branches, exposed edges and missing people undermine realism. Calibrate Wukang against licensed multi-angle references and measured street anchors before scaling detail to other pockets.
- The bridge has a walkable zigzag, animated pond and timed eave lighting. Rail joins, background leakage, generic roof geometry and round rocks need replacement. Shop lighting is too uniform. Wet street reflection works but needs roughness variation.
- Calibrate the Bund layout and river alignment, fix exposed shore edges and flattened skyline. Tower lights are over-dense, the Oriental Pearl lacks its structural legs and the upper bay still sees the lift and low-detail river. Move observation markers to mapped bearings. Reduce 320 draws through high-altitude LOD.
- All meshes reside in memory with visibility culling. Replace corridor clamping with surface navigation and preload separate compressed assets. Refine the moving stairs, glass enclosure and walking transitions. Add cyclists, pedestrians, cars, fish, real ambience with positional anchors, gaze tests and voice recordings. Current audio uses synthetic noise, tones and browser speech.
- Era mode is a labelled sepia placeholder. Secure historic imagery and align it before calling it archival. Camera has guides and a local strip, still needs focus blur and vantage marks. Revisit and light controls are early versions. Check mobile inputs, speech interruption, backward travel and frame pacing on hardware.
