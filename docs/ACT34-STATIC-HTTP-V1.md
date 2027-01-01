# Exact private loopback static HTTP delivery V1

V44 actual cold local declared decoded HTTP 27,892,934 B. All 91 observed
200 response files were found at exact source paths and checked byte-for-byte.
Manifest contains 93 explicitly allowlisted contents (adds exact deferred
day/night HDRs, not prefetched/counted in initial traffic). No private
Drive IDs or raw texture/reference bytes in Git. Static helper binds only
127.0.0.1; no external deployment or directory browsing.

Offline exact Brotli q9 and gzip decompression matches source bytes. Real
native HTTP replay through the local server (not a browser) confirms:
- Cold 27,892,934 decoded bytes -> **22,539,489 encoded response body
  bytes**, 5,353,445 B saved (19.19%).
- After full atlas 34,836,494 decoded -> **29,480,615 encoded body
  bytes**, 5,355,879 B saved.
- Largest three exact initial savings: V44 ESM 2,716,044 B; proxy GLB
  1,739,649 B; dusk HDR 436,328 B. Basis transcoder wasm 298,629 B next.
These are measured local encoded response bodies (headers, TCP, TLS and
browser caching not counted), not previously declared raw response sizes
or measured production network. Still above 12 MiB. No visual source
or geometry alteration.

Server uses per-representation strong ETag and Vary: Accept-Encoding,
MIME including JavaScript module/GLB/WASM/HDR/KTX2/images, Content-Length
exact encoded length, Content-Encoding br/gzip where accepted and
worthwhile, identity fallback, X-Decoded-SHA256/Bytes. Negotiates q
weights, identity forbidden -> 406. GET/HEAD, 304 If-None-Match,
single/suffix identity Range 206, invalid/multiple range 416,
If-Range mismatch full negotiated response. Byte-for-byte source and
decompressed representations are verified at startup; immutable byte
buffers avoid file-change races. Reject traversal, encoded path escapes,
symlinks outside actual root, unknown paths and non-GET/HEAD methods.
Cache-Control private, max-age=0, must-revalidate. Native client proof
requests raw encoded buffers, decompresses and compares actual source
SHA, checks all named HTTP protocol cases. Neither tool starts a public
server, nor does test leave server running.

## Exact source pins / activation
Restore V44 baseline private pack and exact prior staged sky files.
From checkout root, native build and proof (actual V44 report restored):
```sh
node tools/verify_act34_static_http_v1.mjs --root . \
 --audit reference/v44-lossless-transport-native.json \
 --report private-review/v44-stream-cull-one/report.json \
 --out private-http-proof --encoded-root private-http-cache
```
The exact committed source manifest is
`reference/act34-v44-http-manifest-v1.json` (includes canonical decoded
SHA/bytes/MIME and encoded representation SHA/bytes/cache filenames;
only exact V44 observed files and deferred mode sources). Restore private
sidecar artifact or deterministically rebuild with current pinned Node/
zlib implementation. Explicit local launch:
```sh
node tools/serve_act34_static_v1.mjs --root . \
 --manifest reference/act34-v44-http-manifest-v1.json \
 --encoded-root private-http-cache --rebuild-encoded --port 8080
```
Open only the exact manifest V44 entry with its usual query flags on
http://127.0.0.1:8080. Omitting --rebuild-encoded uses prior verified
cache. If compressor version emits a different compressed SHA, fail
closed and generate a new manifest/proof, preserving identical decoded
source. New root entry files must be added explicitly and reverified;
do not change existing manifest pins or serve arbitrary filesystem paths.

## Three source-preserving next wins
1. Exact negotiated content encoding (implemented/verified above);
   build-level static files naturally compress and browser fetch
   decompressed bytes still satisfy current skyline/wire integrity pins.
2. Actual shell / Nanjing near / shared skyline / next region ESM
   activation and source geometry partition, not just emitted chunks.
   Preserve distant horizon and visible material/collision support. Prior
   V39 graph 525KB Brotli cumulative shell+sky+west vs current V44 full
   JS compressed ~1MB, actual lazy module activation remains required.
3. Native exact decoded-pixel lossless PNG->WebP candidates total
   928,606 B candidate raw saving (globes 478,253, F10 three maps
   384,755, small signage rest). Own/private source pixels exact under
   native PIL decode including transparent RGB, ICC preserved where
   present; skip calibrated depth and gamma-tagged/unsupported sources.
   Browser actual HTMLImageElement color management/alpha and WebGL
   source/sampler + framebuffer parity pending; don't select yet.
   No arbitrary rescale.

Bank12/wetstone 7.93MB source full maps are still active distant and
shared or inactive baseline material bindings. They cannot simply be
omitted to meet a budget. Prove spatially scoped exact source mip/near
material staging retaining all visible geometry and near V35/HR3 quality;
reject visible degradation. HDR day/night defer already saves 1,058,914
decoded B in V44, not counted again.

V44 streamed lifecycle audit: wire lazy pool and staged skyline abort
and release on genuine pagehide, no BFCache disposal; mode-ready HDR
controller dedups, preserves current mode on failed/superseded load and
disposes late resources when disposed. Root V44 HDR currently lacks true
pagehide disposal/AbortSignal and runtime exact HDR byte hashing (archive
SHA exists). Recommend independent root correction: verify native source
bytes then decode, true teardown cancellation, preserve current lighting
on failure. Skyline detached parsed fallback disposes exact textures
and geometry; retained GLTF parser may retain decoded CPU proxy image
after GPU texture retirement. Do not equate reference estimate with GPU
resident memory; context-loss handling before/after full atlas upload
remains a robustness gate. No root modification from this branch.

