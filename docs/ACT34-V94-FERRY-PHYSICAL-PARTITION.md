# Act 4 V94 optional FPD2 — disjoint physical saloon window finish
**Gate:** CPU source geometry, projection and exact revert PASS. Independent actual high-resolution FPD1/FPD2 comparison pending; default unchanged. Derived from V92 FPD1 and FCV1, source-root 50cd37ad857d7ca1649df04038f975390bf818fd.

## Why
The V92 actual upper cabin 480×308/310-pixel FCV1+museum comparison produced dotted dark/white contours at distant aft windows and ceiling edges. The source #11 contemporary saloon daylight photograph supports one dark glazing gasket and pale painted casing, not a second black outer stripe. FPD1's 6 mm outer joint was a speculative detail. At an estimated 9.76 m and 310 px / 42° vertical FOV, an 18 mm inner gasket has only ~0.745 px head-on projection, the 6 mm secondary stripe ~0.248 px, the 3.5 mm inferred ceiling panel gap ~0.145 px. These are geometric projections, not measured GPU pixel coverage. With hypothetical .05 m near / 3500 m far, 24-bit depth quantization near 9.76 m is 0.114 mm while 16-bit is 29 mm. Actual depth format and AA state not measured here. Thus raster undersampling is plausible, and old double surfaces can be eliminated, but these tests do not establish that actual raster artifacts were depth fighting.

## Change and invariants
- Exact native F04 trim (F06 modified color attributes) position fingerprint ee5d5a3d; locate 24 native window ring streams exactly by position, normal, UV. Keep every uninvolved vertex attribute bit-exact and in original order. Remove only those rings from selected trim view; append their gasket-only bands (original F06 charcoal vertex color verified uniform). Selected trim remains 77,040 vertices; its source buffer is not mutated.
- A single 72 mm-thick interpreted physical casing and dark 18 mm gasket have shared 12-step rounded contours, disjoint front/back planar surfaces, with exact native outer and inner envelopes, no parallel overpainting. At original overlapping neighboring windows, clip only pale outer flank within shared mullion. The original black 6mm stripe is removed. Native glass untouched. No arbitrary polygon offset or widened gasket.
- Upper soffit uses continuous pale liners each side, eliminating inferred subpixel longitudinal gap. Retain all ten native circular light lens openings, 18 existing decorative-bar covers, exact skylight reveal and FRo1 transparent pane. No light, floor, lower endwall, unknown stair or route changes.
- Original trim geometry pointer restored on OFF and dispose. FCV1 must be prepared from original trim while FPD2 is OFF. FCV1 material shading, glass, reflection lifecycle, FC1, FRo1, FR1 and FM1 coexistence retained. No default changes. FPD1 remains independent option.

## Native results
3,168 paired Three.js normal rays at 24 windows, both sides of thickness, 11 radial offsets and 3 heights: FPD1 1,944 double-surface hits (depth separations 1.999855–2.000332mm, median 2.000093mm), 1,224 dark-only; FPD2 **zero double hits**, 2,184 pale, 984 dark-only, zero empty. Exact restore.
6/6 native gates: 10,800 window tests / 10,240 existing glass hits preserved; 96 dark-gasket and 96 pale-casing checks; 7,276 skylight rays / 7,242 native glass hits preserved; ten fixtures and 18 covers; 7,954 walkability/floor samples, two board-to-upper paths; FPD2/FCV1 material coexistence and native pointer restore. +18,252 triangles, 3 draws vs baseline; -3,872 triangles vs FPD1. No fabricated unseen landing or photo pixels.

## Review and reproducibility
Sources unchanged from V92: Wenhui 2024 #05/06/07, exact contemporary No.11 above.guide roof/lower witnesses, 2026 Shobserver onboard images. See ACT34-V92 source provenance; measurements remain interpreted, not manufacturing dimensions.
Native:

    FPD2_REPORT=fpd2-report.json node --test ferry-cabin-physical-v2.test.mjs
    node tools/fpd2-depth-proof.mjs

After exact root data and staged V94 entry restored, parent browser only:

    python tools/verify_act34_v94_ferry_physical.py --out private-review/fpd2-upper --scope vessel-local --pose upper --mode day --size 768 512 --museum --lookdev
    python tools/verify_act34_v94_ferry_physical.py --out private-review/fpd2-translated --scope all --pose translated --mode dusk --size 768 512 --museum --lookdev

Driver tests same-pose baseline/FPD1/restore1/FPD2/restore2 and exact restored pixels. User's quality gate is actual inspected eye-height comparisons; CPU proof cannot establish improved visual appearance. Confirm source-native single dark gasket, no pinholes/window/ceiling pattern, no clipping/route changes. Full scene review still needed. Private artifact manifest held in project Drive, not public repo.
