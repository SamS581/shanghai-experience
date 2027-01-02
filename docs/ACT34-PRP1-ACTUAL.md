# PRP1 exact source physical storefront reflection: actual Mid proof

Source repair `54a7fd65bc6dfc15b30dc2f38a4d8a4ddc65c0a8`. Native
source PRV86 plus V76 opposite Palace, actual pavement, wet mirror and sky;
no east skyline or transient actors in this west-local diagnostic.
NanjingMid, bearing 287°, pitch 4°, 1.65 m, dusk, 480×308.

The first actual attempt returned `reflectionUsedLastDraw=false` after a
successful cropped capture. The actual primary camera's glass draw was
followed by a nested wet-mirror auxiliary camera with a different pose.
The repaired native per-primary-frame audit keeps the strict exact
matrix gate and separates both camera identities; it does not relax
the stale-pose guard. Native/minified recursive case passed and actual
matched review then passed:

- OFF / ON / OFF restore: 1,750,379 triangles and 497 calls each.
- Actual one primary draw matched with both world and projection maximum
  matrix differences zero. One auxiliary draw did not match (world 3.294,
  projection 7.954), so it correctly used native fallback.
- Original 512×329 reflected viewport, cropped to 197×184; one-time
  capture ~0.987 s cloud software wall time, not hardware GPU time.
- Candidate difference 0.4640 mean RGB / 255, 5,293 pixels max channel
  > 8; exact restore. Zero errors, failed or external requests.

Faint warm reflections of the actual opposite Palace are now visible in
the shop glazing, but the apertures remain very dark and the overall
facade is still synthetic. Keep the candidate optional. The cached
reflection only applies to the exact captured camera; arbitrary walking
will use original IBL until a valid dynamic/translated reflection
solution exists. No production selection, full-scene or photorealism
claim. Both initial failed diagnostic and repaired matched frames were
archived privately with verified checksums.
