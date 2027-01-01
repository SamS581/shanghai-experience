# V24 optional physically infinite sky projection

Actual V22 cargo frame displayed thin meridian-aligned strokes on the
left sky. Native exact camera rays at 13 target/adjacent pixels found
only the 9km sky sphere (no nearer static object), with triangle face
boundaries at the stroke. Dynamic ship positions remained at boot state;
this is a native distant-geometry diagnostic, not definitive proof of
the raster defect's cause.

A single oversized background triangle reconstructs world-space ray
directions from the currently rendering perspective camera projection
and rotation. This avoids finite sky parallax and tessellation seams
without changing the original palette, pure weather texture, lights,
city geometry or reflection material. The camera callback also follows
the actual water and pavement virtual cameras. Native numerical tests
match built-in perspective ray directions including view offsets,
preserve original palette/fragment code and verify translation invariance.

The first full V24 joined cargo trial passed existing native connector,
terminal, pedestrian, tower and cargo checks. Chromium then crashed
when rendering the whole city with optional actors enabled. No actual
candidate image was obtained; the option remains disabled unless
`infiniteSky=1` is requested. Further scoped proof is necessary.

## Scoped actual shader proof
The original sky stroke was reproduced in a minimal, actual WebGL render
using precisely the V22 sky shader and cropped weather texture, 640×410,
identical cargo camera pose. At three known stroke pixels (66,22),
(64,100), (62,155), the finite sphere returned identical erroneous RGB
92,113,129; adjacent sky values differ naturally. The one-triangle
candidate produced values within 2 levels of the local sky median,
removing all three strokes in this scoped image. An 80 m camera
translation with the same orientation changed 30.53% of finite-sphere
pixels, versus zero pixels (byte-identical framebuffer) for the actual
infinite projection. Full city/reflector integration remains under
separate test. Private proof Act34-V24-sky-scoped-proof.zip and
Checkpoint-Act34-V24-V26-scoped.json. Reproduce the isolated test with
esbuild sky-projection-review.js and tools/verify_sky_projection_scoped.py.
