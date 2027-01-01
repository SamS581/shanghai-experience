# Checkpoint 03 · progress record · 2027-01-01

Current implementation 35b5496. Last verified standalone release is 02. Do not label 03 as playable until browser checks have been completed. The local executor disconnected after the material pass. Rehydrate from GitHub before editing, as the cloud scratch copy may be missing later commits.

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

The street contains 19 ground-floor bays with 8 detailed interiors, layered glazing, canvas shades, bilingual signboards and tables outside. Names are invented. For visual context see the [Shanghai tourism street guide](https://www.meet-in-shanghai.net/tc/guide/your-wukang-road-checkin) and [corner sources](WUKANG.md). No street photos are distributed.

Independent JavaScript tests exercised mesh inputs, shallow-angle clearance and display depth. A renderer stub exercised material and geometry callbacks. No screenshots of the new shops have been verified. In particular inspect reversed lettering, light leaks, alpha sorting, contacts, transitions between detailed and distant interiors and the right cycle lane. Confirm bilingual glyphs with and without local CJK fonts.

The narration now tests line of sight against a 3D direction and proximity, with a fixation period, pause grace period and separate speech completion callbacks. This is directional matching, with no geometry occlusion raycast. Ferry cues wait until the boat has moved 120 m. V8 simulations with both initial and landmark-facing headings yielded caption times of 17.10, 18.35, 17.90, 18.35 and 17.15 seconds at a 50 ms timestep. Live speech timing and pauses need a real voice and browser check.

## Resume sequence

1. Read the remote main branch and restore any missing files from that revision. Check the texture manifest, use npm ci and npm test, then npm run build and python pack.py.
2. Run python smoke.py, python verify.py --corner, python verify.py --shops and python verify.py. Compare against Drive checkpoint 02. Check speech in an ordinary browser outside review mode.
3. Save a versioned HTML release and actual browser captures to Shanghai Experience after validation. Keep checkpoint 02 intact.
4. Continue with grounded contact shading, positional audio and artifact-free street transitions. For the Era Lens, [1930 Shanghai panorama](https://commons.wikimedia.org/wiki/File:1930_Shanghai.jpg) is a candidate only. Check the original file and provenance and identify stable facade correspondences before integrating it.
