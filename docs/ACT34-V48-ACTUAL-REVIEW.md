# V48 actual corrected upper Peace bake review

Actual V48 root scene with full geometry, corrected source-target gaze
NanjingMid, heading 42.091667°, pitch 43.090039°, source segment fraction
.78 height 15 m, native eye 1.65 m. Three matched 640×410 native WebGL
frames (off/on/off). All native 3,672 connector, 1,641 terminal and
162 Nanjing probes passed. 1,758,614 submitted triangles /383 calls
identical in all three views; no errors, failed or external requests.
Actual root decoded transfer 36,684,739 bytes, not hardware VRAM or FPS.
Restored image is pixel-identical (zero exact channel difference).
Active bake changes 38,344 pixels by >8 max channel, MAE3.5542/255,
max141. Initial wrong-gaze test retained as native-only, no image.

## Visual judgment
The true CPU Cycles UV lightmap is successfully sampled on the original
source geometry. It makes visible local amber upward stone illumination
and spandrel/window recess shading, with no projected source photo or
new browser light. However, the candidate creates conspicuous narrow,
uneven pools and patches rather than the observed broader continuous
architectural wash; the upper stone still appears model-like, and glazing
remains unconvincing. Reject visual promotion. Keep the prior material
default and preserve the reusable physical UV/bake pipeline. For a next
qualified improvement, use a measured-source broad asymmetric photometric
distribution (not repeated spot patches), source-faithful material grain
and more detailed ornamental surfaces; use actual translated views and
a source-relative luminance target without arbitrary global exposure.

Private proof Shanghai-V48-Peace-lighting-actual.zip 1,456,185 bytes SHA
09d3be0b390e3ff151ad27511a6b3d775eab0a7afba3060f660d1145b4928d04.
Comparison PNG 416,010 bytes SHA
3a31f017d6c8c2f4f75f9300c9c3c0df92e0518bcb238605ff376e13a15162a1.
Native source/compiled V48 separately checksummed in private Drive.
