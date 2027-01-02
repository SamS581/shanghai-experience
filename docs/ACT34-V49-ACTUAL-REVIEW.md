# V49 actual SMAA review

Three actual matched WebGL frames at NanjingMid, eye-height 1.65 m,
640×410, same native source-target view, heading 42.091667°, pitch
43.090039°. Native connector, terminal and Nanjing support audits pass,
with no browser errors, failed or external requests. SMAA adds exactly
three fullscreen triangles/draws (1,758,614→1,758,617; 383→386).
The restored frame matches the baseline byte-for-byte; the active
pass changes 976 pixels >8 channel levels, MAE .104653/255, max125.

The side-by-side nearest-pixel crops show slightly reduced stair-step
edges around recessed windows and architectural contours, not a major
visual-quality gain. The stone, dark glazing and generic lighting
remain synthetic. Preserve V49 as an optional quality filter and
avoid a default change before broader visual/target-hardware tests.
No hardware frame rate or VRAM measurement is implied by these
SwiftShader renders. Primary effort remains source-backed materials,
geometry, lighting and spatial world quality.
