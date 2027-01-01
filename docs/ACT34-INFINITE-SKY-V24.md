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
