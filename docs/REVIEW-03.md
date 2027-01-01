# Checkpoint 03 · verified prototype · 2027-01-01

Release source 8fe3c9ae3fc078b522be960965db1c575314cec4. The recovered workspace matched all 35 tracked blobs. [GitHub runner](https://github.com/SamS581/shanghai-experience/actions/runs/53108438062) and local SwiftShader runs both completed. All 14 Node tests passed. The manual browser harness advanced fixed 50 ms steps for the offline start, drift, postcard, ferry, elevator and unlock checks. The browser loaded all 17 camera presets without an exception. The two environments produced different HTML checksums, so source and test results are confirmed but byte-for-byte reproduction across systems remains open.

The local Drive copy Shanghai-Dusk-to-Neon-03.html is 2,713,733 bytes with SHA-256 4ce8960a0172a4a2d8fcf895b75abf3b872feb7359c243de33eaabe2d7744448. The Drive file Shanghai-03-Storefronts.jpg compares two matched camera views with 02 on the left and 03 on the right. No hardware FPS claim.

## Final visual checks

The finished opening view reported 191 draws and 764,636 triangles. Across 17 captures the largest counts were 200 draws and 801,284 triangles. Glass, bilingual signs, balconies and recessed shops read at eye level. Patio furniture still lacks contact shadows, lighting is uniform, repeated stock needs variation and distant shop interiors appear empty. The pond horizon, storefront canyon and Pudong skyline remain visibly simplified. Live speech quality, GPU frame time and phone controls are unverified.

## Rendered phase

At e092a49 Chromium SwiftShader rendered the four Wukang viewpoints after the CC0 map and instancing change. At the spawn, 215 calls became 139. Those numbers do not include the new storefront meshes. They are final-pass statistics, not measured FPS.

| Station | Draws | Triangles |
|---|---:|---:|
| Spawn | 139 | 668684 |
| 14 m | 137 | 696604 |
| 31 m | 116 | 628660 |
| 4 m | 137 | 668264 |

The roughly 2.6 MB JavaScript bundle is below the 12 MiB initial target. Confirm the final packed size separately. Pixel detail improved on the paving, but the stock material colors and repeating patterns still need a daylight comparison.

## Changes after renderer loss

The street contains 19 ground-floor bays with 8 detailed interiors, layered glazing, canvas shades, bilingual signboards and tables outside. Names are invented. For visual context see the [corner sources](WUKANG.md). No street photos are distributed.

Independent JavaScript tests exercised mesh inputs, shallow-angle clearance and display depth. A renderer stub exercised material and geometry callbacks. The final captures show the right cycle lane clear and signs facing the camera. Confirm bilingual glyphs with and without local CJK fonts.

The narration now tests the gaze direction and proximity, with a fixation period, pause grace period and separate speech completion callbacks. This is directional matching, with no geometry occlusion raycast. Ferry cues wait until the boat has moved 120 m. V8 simulations with both initial and landmark-facing headings yielded caption times of 17.10, 18.35, 17.90, 18.35 and 17.15 seconds at a 50 ms timestep. Live speech timing and pauses need a real voice and browser check.

## Next work

Improve grounded contact shading, positional audio and artifact-free street transitions. For the Era Lens, [1930 Shanghai panorama](https://commons.wikimedia.org/wiki/File:1930_Shanghai.jpg) is a candidate only. Check the original file and provenance and identify stable facade correspondences before integrating it.
