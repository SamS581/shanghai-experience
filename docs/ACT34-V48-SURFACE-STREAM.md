# Act 3–4 staged surfaces · 2027-01-01

## Why this follows the strategy

V47 reproduced from calibrated source at 3ffb0e51ab454dd49b555e1236f499b963edd7a8. Its rebuilt module SHA-256 matched 10fb0580044dd1a707ed5d1fcde037871a447787ce0521883faf2e883296f590. The owner strategy reviewed the earlier main branch. This experiment builds on the newer shared world, HDR, sky, staged skyline and control work. It changes neither route nor underlying geometry.

The Nanjing Mid camera at dusk, 80° bearing and −15° pitch, 1.65 m above support, showed a dim floor and disconnected pools of lamplight. V47 revealed buildings and a lamp in reflection but left a horizontal break in the image. Across 640 × 410 pixels the mean RGB absolute change was 3.454/255. 47,047 pixels differed by more than eight levels in at least one channel. Reverting V47 restored V35 exactly. All three frames submitted 4,697,429 triangles and 917 draws. Wet film stays a review option.

## Restore and measure

Follow the V46 restoration instructions in RESUME.md from this branch with the V42 and incremental runtime pins. Use Node 24, Python with Playwright, Pillow and NumPy, and a working Chromium executable.

```sh
npm ci
node tools/build-act34-v48.mjs
node tools/serve-act34-v48.mjs
# Separate shell, using the camera reference from the V47 review
python tools/verify_act34_v48.py --out private-review/v48 --reference private-review/v47-wet-film/nanjingMid-dusk-v47.png
python tools/test_act34_release_budget.py
python tools/check_act34_release_budget.py private-review/v48/report.json
python tools/package-act34-v48.py ../Shanghai-V48b-Private.zip
```

The complete private ZIP needs only Node 24. Extract and run the server inside Shanghai-V48. The loopback server rejects paths outside its verified manifest. The build reuses the V44 HTTP allowlist excluding that version's entry pair, pins all originals, generates ten WebP previews and includes both levels. Keep all private files outside Git. Only compiled code, private runtime and server are needed for playback.

## Measurement boundaries

The Playwright recorder sums HTTP response Content-Length, excluding in-memory blob and data decodes. It also recovers decoded sizes from the pinned manifest for the existing gate. Cold is measured with bootonly before upgrade. First-frame response totals are recorded separately. Interactive mode requests exact surfaces after the initial render. The full skyline is requested on roaming as before. Report upgraded totals separately from cold. Encoded bodies exclude headers and TLS. No GPU timing inference from SwiftShader.

The initial ten previews weigh 218,672 bytes against 11,748,713 original bytes. Every image is checked for length, SHA-256 and dimensions. Failed preview loads try the original. Failed full groups remain on their previous images with an explicit retry path. The first implementation replaced dimensions without retiring WebGL2 immutable storage. That left 741 differing pixels around the globes despite a successful network audit. V48b retires each allocation while still bound to its old source before modifying the image. Native texture objects and sampler settings survive.

The original full scene is still expensive. The first fixed camera submission trace identified 1,579,894 river reflection triangles, 1,578,206 pavement reflection triangles, 1,539,316 main triangles and 13 fullscreen triangles. Detailed prior-bank leaf clusters alone consume 403,200 triangles per pass. The route and all visual alternatives require further review before integration.
