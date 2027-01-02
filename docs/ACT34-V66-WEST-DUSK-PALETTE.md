# V66 — source-conditioned blue-hour western sky (optional)

In the architect's N13 photograph looking west along Nanjing Road East
Extension, the lit hotels stand against deep blue twilight. N14 independently
shows lighter blue sky; the exact exposure, time, weather and camera elevations
are not known. Current root overcast west sky is pale, reducing believable dusk
contrast. Both sources are architect's photography (Justin Szeremeta,
[project source](https://www.snohetta.com/projects/shanghai-nanjing-road-east-extension)),
reference only. No raw image pixels enter runtime. In particular these photos
are not calibrated HDR, not a reconstruction of actual current rain weather,
or license to reuse identifiable people.

The reproducible source script freezes three manually bounded sky-only patches
per exact hashed reference. Each passes the blue-sky screening at >98% and
contains ≥36k accepted pixels. N13 high/mid/lower source medians in sRGB
[36,100,143], [79,151,192], [102,166,200]; N14 [100,152,189],
[120,170,204], [178,206,226]. The numeric source data are included in
reference/west-dusk-palette-v66.json; source images stay in owner's
private references. 70% N13 and 30% N14 interpolation is an **authored
visual judgment**, not a fit to solved angles or radiometric luminance.
Interpreted 12° / 25° / 50° bands; the inferred low horizon is a
bounded slightly lighter color, not an observed horizon measurement.

Invert the exact current ACES display transform at exposure 1.08 in
CPU (round-trip native matrices tested to <0.05 RGB display levels
for each palette band). Apply only to a smooth western angular sector
of the native infinite sky, preserve 16% native overcast prior at most
west-facing directions and leave east, day, night and zenith unaltered.
Do not alter geometry, water plane, direct/indirect light, fog or camera.
The real native reflection camera uses the same direction-dependent
shader, not a camera-facing image plate. Native three tests passed.
Actual paired frame, sky reflection and restore required; don't equate
numerical source medians with full photorealism. Query
westDuskSky=review, explicitly setWestDuskSky(true/false).
No default selection.

## Actual paired full native western dusk

NanjingMid, heading 260°, pitch 4°, eye 1.65m, 640×410, all V64 optional
physical geometry and verified far terminus scope identical. Earlier overcast
OFF vs source-conditioned west sky ON: 2,963,283 triangles / 810 calls in all
three renders. No geometry/draw changes, one pinned atlas request and zero
browser errors, failed or external requests. MAE 2.48977/255, 25,028 pixels
max-channel difference >8 across sky and actual wet pavement reflection.
Exact restore pixel-identical. Full image review: improved saturated blue
twilight direction and natural cooler reflected tint on wet stone, more
consistent with the N13 reference than the pale previous horizon, but the
sky remains overly smooth and overall street is still too synthetic and
empty. Prefer for this optional western dusk look-development context only;
no release selection until translated/east/other moods and source lighting
balance have been verified.
