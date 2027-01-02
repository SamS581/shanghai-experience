# V47 actual post-rain wet-film evaluation

Full, unscoped NanjingMid, dusk, −15° pitch, 1.65 m native eye height;
three matched 640×410 native WebGL screenshots. V35 baseline, V47 wet
film, restored V35. All 3 frames have 4,697,429 submitted triangles and
917 calls, unchanged. Native connector 3,672 and terminal 1,641 probes
passed, no error, failed or external requests. First load decoded
27,906,041 bytes and total after atlas 34,845,519 bytes (not encoded
transport or physical GPU resident memory). Revert exactly pixel-identical
to baseline (262,400 pixels, zero channel difference). V47 view difference
mean 3.4540/255, 47,047 pixels max channel >8. 

Actual visual assessment: scene-reflected lamp posts and warm facade
colors are now recognizable in the paving instead of a broad dull
smudge. Paver joints and subtle tile tone remain visible. This is a
limited improvement to material response, not an authentic complete
post-rain street: ground is too dark and smooth, context and architecture
remain stylized and empty. Keep optional V47 only, test translated
horizontal and close grazing views after stronger lighting and living
street context. No selected production default or hardware FPS claim.

Owner-private visual proof: Shanghai-V47-wet-film-actual.zip,
1,552,234 bytes, SHA256 7e2fd69485979f314e6102efcda956fc68c347a7c9e8d3d4e827a9864448175c.
Comparison PNG 391,469 bytes SHA256 ae3d469c69dfb768bb21d57591aa72b8d3bae792f350bcd6dbe4e8475a19240e.
