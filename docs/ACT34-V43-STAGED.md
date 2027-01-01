# V43 staged skyline + exact lazy texture wire candidate (optional)

Exact V42 parent 24ead323cb5b20670295e78dcddbd804a00189bd,
tree 9bcc54494c50227637f1415bb00bc92eeb0c3df1. Independent light/geometry
changes remain exactly V42. Original root entry is unchanged. Source blobs:
V42 entry c6d09b88cedc86f6fb07fe098c366efb12de2123, HTML
a976445e4ee8cf74df51a1b71fae41c12b1d0d9f, east preview
145aeaa5137c1f73fa9660473c1a93cfa85b8fe5.

## Rehydrate and verify
Restore exact V42 root dependencies per root V42 private archive; copy
candidate script and native proof sources. Restore the exact previous
owner-private staged skyline artifact files into `staged-skyline-assets/`:
- `skyline-atlas-lod-2048.glb`, 3,565,992B, SHA-256
  274f9b220fcca94f222e5ca17c3fc0a82b37a6f334d5edc8ae535f831ee52ee9
- `skyline-atlas-full-exact.jpg`, 6,939,478B, SHA-256
  a3c29347970faf48d121c514bfab4d743d3d829bb1169a1a5a29db8d1e2651d2
- Original private full city remains `private-assets/pudong-architectural-heroes-meshopt.glb`,
  9,795,672B, SHA-256 71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef.

```sh
npx esbuild act34-roam-v43-staged.js --bundle --minify --format=esm \
  --outfile=staged-dist/act34-roam-v43-staged.js
node --test skyline-staged-v39.test.mjs pinned-wire-texture-pool.test.mjs
python verify_act34_v43_staged.py --out private-review-v43-one --one
# Default all three fixed matched initial/full images and one ferry preview:
python verify_act34_v43_staged.py --out private-review-v43-full
# Native-only / deliberate hash/404 fallback checks are separate:
python verify_act34_v43_staged.py --out private-review-v43-native --native-only
python verify_act34_v43_staged.py --out private-review-v43-fallback --native-only --fault atlas
```
Root exact V42 flags retained including V40 five lamp row, V41 retail,
PC1 core, HR3, canopy16, F04/F05/F06 etc. Only new queries
`skylineLOD=2048` and `wiretextures=v1` opt into staged native skyline +
exact content-addressed image loader. Wire eligibility is explicit and
takes precedence over old `textureshare=v1`; without either new query the
original full skyline and existing preverified Source pool path remain.
Native direct terminal/ferry progression gates unchanged from previous
staged V39 actual qualification, no geometry edits in V43.

## Wire preservation and ownership
48 paths are independently size/SHA/dimension verified, 31 unique images.
The two additional exact HSBC/Customs pairs account for 15,984 bytes, on
top of 44 prior pinned paths. Native all-alias proof: 6,774,414 bytes
declared aliases vs 4,541,670 exact canonical reads, 2,232,744 bytes
deduplication and 31/48 unique Source objects. This test uses actual
source bytes and native Three LoadingManager/Texture objects but a
dimension-matched decoder stub; it is not a GPU framebuffer or wire proof.

One lazy Promise per immutable SHA, no upfront alias verification fetch.
Choose heritage canonical URL where present, verify exact content bytes
and decode the same HTMLImageElement path as ordinary TextureLoader.
Fallback only to exact alternate aliases; if all fail report error
through the original manager and permit retry. Unknown asset paths and
custom managers use the original loader; root explicitly scopes hook to
DefaultLoadingManager, whose URL modifier is not used in V42. Each call
returns its own native Texture immediately and uses the original
manager/callback lifecycle. Active managed image Source is shared only
before first upload. If already uploaded, retain original Source and
fill its image. Distinct repeat/offset/rotation, wrap, color space,
format/type, flipY, premultiply, anisotropy, filter and mip policy stay
per Texture object. Native real manager complete/error/retry tests and
GPU key behavior verify independent material states. No URL aliases in
the published manifest substitute unverified bytes.

Initial proxy-city GLB and later exact full image use same source geometry;
fallback validates exact original GLB and extracts full JPEG without
parsing another city geometry. Exact Dongchang face gate and source SHA
allow only original or explicitly certified proxy, zero unrelated index
or attribute modification. The verified V39 full native staged boot
showed 16.59% first-load reduction; this is prior independent evidence,
not a V43 visual result.

Native tests this checkpoint: 16 new tests (eight staged skyline, eight
wire) plus 24 exact V42 unmodified geometry/locomotion regression tests:
actual matched corner native rays, 18 recesses, 162 walking-support and
30 join/first-pier probes, retail ten recesses and outside geometry,
rail/crossing/guide movement. No failure. V43 minified compiled artifact
3,731,215 bytes SHA-256
d97b14151f5f73ad09cf572ac30adbe953ee2c9ef5b24b93fdc85501b587a59d.
Baseline V42 full cold 37,530,148 declared bytes; source-preserving
projection is approximately 29.09MB before mode-specific probes. Actual
cold compare remains selected-gate evidence, not achieved 12 MiB.

Actual proof script logs zero browser/failed/external requests (controlled
own source fault only separately), exact route/PC1/native geometry, wire
request grouping by source hash, actual bytes before/after atlas, and
matched JPEG captures at fixed V42 camera coordinates; no blank scope.
Reject any visible near-material degradation, wrong UV/sampler key,
runtime geometry delta, close ferry before atlas readiness or source
integrity failure. No hardware FPS/memory claim. V43 is experimental
until full visual parity and shader/readiness proof. Root separately
owns lazy mode-specific HDR optimization; no changes to it in this branch.


## Actual whole-scene fixed dusk A/B (one pair)
Cold local declared HTTP before full-atlas upgrade 28,941,118 B,
8,589,030 B (22.89%) below V42 37,530,148 B. Actual pinned wire pool
97 completed texture demands, 27 canonical fetches/decodes, 4,392,098B
verified and observed, zero duplicate SHA responses, no failed requests,
zero pending or already-uploaded Source modifications. Source objects 27,
50 distinct GPU sampler/format keys (reference footprint, not resident VRAM).
Native 3,672 connector + 1,641 terminal + 162 Nanjing checks passed (zero
failures), PC1 50 exact native changed vertices preserved.

Actual NanjingMid dusk at exact 1.65m eye/camera, both initial and full
6,775,585 submitted triangles / 893 calls. Initial 2048 source atlas
MAE 0.031279 RGB 8-bit channels (32 of 262,400 pixels have maximum
channel difference >8, max23). After atomic full exact atlas swap of
39 bindings (one texture), **the complete V43 JPEG is byte-identical
with V42 baseline** (SHA-256
096c336b069f6561591dc18de823426536a39d3cbf4a1ae9e67840fadb31685c).
Both frames are actual unscoped full-scene renders. Geometry inventory
unchanged before/after: 789 mesh objects and unique geometries,
5,401,056 logical triangles, 388,086,920 geometry buffer bytes.
After full atlas total declared HTTP 35,880,596 B, 1,649,552 B below V42.
Zero browser/failed/external requests. Native floor supports exact.
Software first render 285.14s, subsequent same frame 16.56s; not hardware
performance. Frames still synthetic and empty-looking, not a visual
realism improvement. This is one fixed full-scene material/texture parity
check and measured wire saving; translated/day/ferry visual parity and
whole production release gates remain unverified. Root may integrate as
explicit opt-in only, do not change defaults. Private actual comparison
report and source-derived renders archived with exact SHA manifest.


## Additional required continuous public-view gate

Fixed-view source parity is not the whole journey. A new
`python tools/verify_act34_v43_throttled_route.py --out private-review/v43-cold-route --views`
harness intentionally holds only the full-resolution atlas response during
a cold entry at street approach. It uses actual guided route movement,
backward look with heading unchanged, a supported connector stop before
terminal entry, manual reverse with detail still pending, and a released
atomic full atlas. Then it checks unchanged camera/route state during
upgrade and actual cross/reverse/recross of the connector/terminal seam
with no direct state mutation. Optional --from-end scopes the preceding
land segment out and must not be reported as full journey. Native and
rendered gate pending; preserve shared skyline/collision and full look
agency even when loading stalls. Ferry sailing and east disembarkation
remain separate exact V15 replay plus updated full V43 regression.
