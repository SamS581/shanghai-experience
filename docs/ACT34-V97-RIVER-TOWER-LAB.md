# Optional V97 full river/skyline composition

Combine exact V95 native-east physical bank foliage and museum material review
with T1 source-native Shanghai Tower world-height material. The old
asset-only scope isolated each from water, shore and west architecture;
the V97 full review purpose is to verify real river and full scene composition
at the same 1.65 m native camera. All three are opt-in, no default change.
No actor upgrades, extra tower pass, or global exposure. V95 and T1 hashes
pinned; compose test verifies deterministic generated source and rejects
tampered tower dependency.

Source and compiled SHA256:
- JS ebbbacd12a3dc188b91fcf1d9e80a76db0159b16139715c366c157c40f787b2a
- HTML d1e1ef366478c5b92ad1e45221aa3d3db0ae85a665a10d230aa5374143de5f7a
- compiled f51f6ea6bbc9b961db9f2f882ab5578b1cc195ea19af995db063307853fcf389

```sh
python tools/compose_act34_v97_river_tower_review.py --root .
python tools/compose_act34_v97_river_tower_review.test.py
./node_modules/.bin/esbuild act34-roam-v97-river-tower-review.js --bundle --format=esm --minify --outfile=staged-dist/act34-roam-v97-river-tower-review.js
CHROME=/tmp/chromium python tools/verify_act34_v97_river_tower_review.py --out private-review/v97-river-tower-full --views reveal --joint-only --size 640 410
```

Actual full scope first; if software renderer cannot finish, record failure
rather than treating a masked east image as a full proof. The optional
`--east-local` variant removes named west roots while keeping native river,
not full-scene reflection parity. Actual tests must hold camera, light mood,
and original source state across variants. T1 still underlit compared with
source appearance; keep candidate status separate from structural correctness.
Private source overlay/checksums persist in Drive.

## Actual full-scene native reveal

Actual 640×410 dusk at reveal, fixed 1.65 m native walking camera,
full unmasked source scene with shoreline rails and river reflections:
OFF 3,914,720 triangles / 888 draws; joint 1,735,640 / 843;
OFF restored byte-identically at the original 3,914,720 / 888.
No browser errors, failed or external requests. Joint change in actual
render mean absolute RGB code difference .81435, 5,742 pixels >8.
Drawn triangles decline 55.67% in this specific frame (not hardware FPS).
The water and rail are retained; bank canopy looks more continuous,
Shanghai Tower glass cleaner but underlit, the museum softer and more
coherent. The visual change is subtle compared with the larger goal;
distant buildings remain synthetic and the physical skyline appearance
requires substantial further reconstruction. The exact full review
proof is archived privately with report, comparison and checksums.
No production selection, only a one-station actual full proof; repeat
translated/ferry and all required moods before integrated promotion.
