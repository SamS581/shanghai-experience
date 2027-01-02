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
