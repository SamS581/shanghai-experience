# Texture Source sharing V1 — corrected actual scoped proof and optional integration

Final scoped actual test PASSED. The initial generic cleanup failed because V6 wet ground is an actual Three Reflector with a render target owned by Reflector, not an ordinary texture; the corrected review explicitly disposes that target after scene static textures. Same exact scenes, same locked camera/lighting and source materials.

- Actual tiny proof from prior checkpoint: independent Texture instances with different repeat/offset/rotation and a deliberate distinct mag sampler, actual WebGL allocations 3→2, actual same-key WebGLTexture object shared, different key separate. All four baseline/shared frame pairs exact, peer disposal/reload exact, final renderer allocation 0.
- Real scoped proof: 44 actual runtime SHA256 URI validations. Exact V10 heritage geometry + V6 ground including wet Reflector + F03C southern with native F03B connector; scoped fixed PBR lights, not complete V32. Three native-floor 1.65 m matched 640×410 framebuffers byte-identical; 185 meshes, 1,853,402 logical triangles, 185 geometries, 151 materials, 94 referenced textures unchanged. All draws and submitted triangles unchanged across exact poses.
- After three views, eligible 65 uploaded Texture objects retained; actual distinct eligible WebGL allocations 65→35 (30 saved), all actual referenced allocations 85→55, renderer totals 86→56. Actual allocated eligible key RGBA8+mip footprint estimate 160,717,383→95,476,363 B (65,241,020 bytes/40.59% lower). This is a byte estimate from actual uploaded image dimensions/format/mips, not measured resident VRAM, not whole city.
- Correct owned cleanup: baseline before86→after ordinary static2→after one Reflector target1; candidate before56→after ordinary static2→after one Reflector target1. In both all referenced ordinary static texture GL handles are released, geometry allocations0; one shared persistent renderer-only allocation remains identically across scene teardown. No per-scene incremental residue. Zero page/console/request/external errors.
- No visual-quality improvement claimed, just preserved raster and less duplicate allocation. No hardware FPS claim. Optional full integration pending.

## Exact source and integration
`texture-source-sharing.js` blob b1e5225439e9ea6e77ec1daff3ea62496abfdd50, SHA256 15af62a9cc88b8190629b22b5ddf03251ae47556cd9cc5c67bfa941b40597004. `reference/texture-source-sharing-v1-verified.json` blob 83dae17e370e2412b68905d2df7d1ca43408cbe1, SHA256 17decebade6b7f0eb54c77e18d77b3ea3f8adc8424796745c2a7dd5a8092e895, 44 exact local URI pins.

Only explicit optional query (example textureshare=v1); no default. Import before loading:
```js
import {verifyTextureAssets,createImmutableTexturePool} from './texture-source-sharing.js';
import textureSourceManifest from './reference/texture-source-sharing-v1-verified.json' with {type:'json'};
// After preview bootstrap obtains renderer, but BEFORE any target west/F03 texture loaders:
const verified=await verifyTextureAssets(textureSourceManifest,{base:location.href});
const pool=createImmutableTexturePool(verified,{renderer:R.renderer,base:location.href,enabled:true});
const uninstall=pool.install(T.TextureLoader);
// creation of west heritage, pavement, F03B/C etc, await all material loads
uninstall(); // exactly once; don't leave global hook installed
const audit=pool.audit();
pool.release(); // once no pending callbacks; clears bookkeeping, not material texture Sources
```
If runtime manifest verification fails, preserve original baseline with diagnostic. Requires same-origin local HTTP/HTTPS secure context (crypto.subtle); no file:// support. Keep exact allowlist immutable; no later source/image replacement; do not reassign any already-uploaded Texture.source. Renderer Source+GPU-key native sharing and refcount handle varying wrap, color, sampler, mip/format; each material keeps distinct texture UV state. Do not share photo, canvas, render targets, dynamic textures. If future streaming retains pool, explicitly manage pool lifetime and release when loads finish.

## Recovery
`npx esbuild texture-scope-review.js --format=esm --bundle --minify --outfile=dist/texture-scope-review.js`; `python texture-scope-review.py --out private-review/texture-scope-v1-corrected`. Exact report `reference/texture-source-sharing-v1-scope-actual-corrected.json`; initial failed generic cleanup remains recorded separately.
Owner-private proof archive Texture-Source-Sharing-V1-ActualProof-20270101.zip, 5,638,076 bytes SHA256 b2600ee6a61b6cedf101444db525aa830b0ed51cd18d2d61edb8ae0399bc73d3; private manifest Texture-Source-Sharing-V1-ActualProof-Manifest-20270101.json SHA256 af3ccb222f1b8ff04e6e54050150b1e3cc7998adbbb09915443be206ad46657c. Both verified exact Drive readback, not shared. Restore archive into isolated texture-source-v1 workspace; existing exact private asset packs required. Compiled bundle and actual tiny, initial, corrected visual frames/reports are present. No private IDs or references embedded in Git.
