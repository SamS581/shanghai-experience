# V95 scoped source-bank/skyline review: actual result

Full and partially east-local V93 scene baseline render times were too
costly in cloud software; partially scoped first frame completed but
the on and restore frames did not. No claim for that trial. To isolate
the actual source-facing bank assets instead, V95 exact source review
retains the actual native Pudong skyline/context, MAP, source native
bank and optional V91 foliage, native lights and sky; hides river,
heritage and west, rail, ferry and actor roots before every native
draw. Actual audit confirms no unrelated scope roots visible. This
is a scoped source asset proof, not a full scene water/reflection or
walkthrough view. Scope restores native visibility after review.

Reveal dusk 480×308, 1.65 m native eye, full native skyline atlas,
V91 natural foliage and MAP M1 passive screen-off/source division
joint OFF/ON/OFF restore:

| Variant | Aggregate triangles | Draw calls |
|---|---:|---:|
| Original | 1,067,584 | 205 |
| Joint | 341,224 | 190 |
| Restore | 1,067,584 | 205 |

Exact restore, zero errors, failed or external requests. Difference
0.318 RGB MAE / 255, 1,034 pixels max-channel >8. The foliage looks
less like continuous artificial dark spheres, and MAP lower shore
screens are more subdued and source-consistent. At this distance
the visual change is subtle and individual contribution requires
closer or isolated actual review. The triangle submission reduction
is substantial (68.0%) in this asset scope but no hardware FPS or
full-scene performance claim. Optional candidate pending actual
translated/source review. No production default.

Source-pinned review adapter exact source SHA-256
870f650760ae53f70e0d42f1dd8f1864f14554f106928b4447a4741f4ea284b5
and minified compiled ESM
cb966db36f67fda328e49ba9207d1fed7d18be1829a68abd6beb076a6c1be20c.
Preserve V93 and prior sources separately. Reproduce:

```sh
python tools/compose_act34_v95_east_asset_review.py --root .
./node_modules/.bin/esbuild act34-roam-v95-east-asset-review.js --bundle --format=esm --minify --outfile=staged-dist/act34-roam-v95-east-asset-review.js
CHROME=/tmp/chromium python tools/verify_act34_v95_east_asset_review.py --out private-review/v95-east-asset --views reveal --joint-only
```

Actual proof, compiled optional review and checksum manifest archived privately.
