# V44 optional production architecture merge candidate

V43 staged exact skyline and canonical wire pooling demonstrated 22.89%
lower actual cold transfer, one initial matched dusk nearly indistinguishable
and full exact atlas byte-identical. Separately, V42 static range trimming
and exact prior-tree instancing demonstrated 32.63% lower actual submitted
triangles, 29 additional calls, byte-identical available full scene render.
V42 deferred mode HDR candidate compiles and passes four native lifecycle
tests, but actual cold and mode parity are not yet verified.

V44 combines these in a **new optional candidate**, not the previous
default or a production promotion. New flags individually:
- `rangeCull=v1` uses the exact 23-source material draw-range path
  deliberately preserving exact source index/vertex order (groups: heritage,
  ground, rail).
- `bankChunks=v1` activates exact shared-matrix tree ranges (no source
  geometric LOD or omission except native frustum culling).
- `hdrStream=v1` only loads dusk initially and requires the exact resource
  before later mode switching; supports explicit async selection and
  camera-preserving roam mode switch.
- Existing V43 `skylineLOD=2048&wiretextures=v1` unchanged.
- All other source and route flags are exact V43. No new terrain, façade,
  light, crowd, or navigation change. No asset copies in compiled JS.

Pinned build:
`npx esbuild act34-roam-v44-stream-cull.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v44-stream-cull.js`
(actual compiled 3,741,940 B SHA 35115fac0437c2a8806b9e566c7a8a69d16fc68aca7a20b917e6ca6d051eb482).
Review `python tools/verify_act34_v44_stream_cull.py --out private-review/v44-stream-cull --one`.
Actual V44 full root combined test is pending; do not add independent
observed improvements or claim them together until same actual candidate
is measured. Compare one exact full-atlas dusk image to V42, then
translated/day/night/ferry and delayed route reversal. Reject any
visual/source collision/gaze regressions. Budget still not met.

### Actual combined native bootstrap (before visual result)
Cold full-root actual HTTP declared 27,892,934 B, 25.68% lower than exact
V42 37,530,148 B and 1,048,184 B below V43 28,941,118 B (bundle increase
included). One initial mode HDR, dusk, and exact proxy city; 27 verified
canonical wire responses total 4,392,098 B without duplicate SHA
responses. All 3,672 connector, 1,641 terminal and 162 Nanjing support
checks passed, PC1 geometry unchanged, zero browser/error/external requests
at native gate. Actual image tests are reported separately; native
bootstrap alone does not prove visual parity or release readiness.
