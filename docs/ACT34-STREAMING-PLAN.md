# Act 3–4 production streaming contract
Source: V35 private pack manifest: 199 payloads, 70,498,239 raw bytes;
compressed private delivery envelope 60,783,816 bytes. Pack size is NOT
browser first-load transfer, since alternate baselines are included.
Target from ARCHITECTURE 12 MiB first load / 300 MiB resident textures /
250 draw calls / 1M triangles (frame budget subject to device benchmark).

## Highest leverage assets
- Native current Pudong model 9,795,672 bytes, previous alternative
  10,432,300 bytes. Do not ship both in the critical path. One must load
  as a progressively upgraded shared skyline, including day/dusk.
  The largest shared photo texture is 5712×4284 and 13 material references.
  Actual hardware-compatible KTX2 UASTC q2 preserved fine details, with
  75% lower *transcoded texture payload* on BC7; 25.96MB replacement GLB
  has larger transfer and cannot be a first-load dependency. Preserve
  original fallback and do not load both concurrently.
- Four existing people GLBs together 13.59 MB (source variants included
  regardless of enable flag when packaging). Reuse shared rig/texture
  and immutable source, load compact animation/mesh proxies only when
  visible, progressively upgrade near foreground. Private original
  textures retained for high-quality rebuild. Avoid duplicate V11/V17.
- The compiled ESM entry is 3.545 MB uncompressed; split scene-specific
  constructors by act and deploy with HTTP Brotli/gzip caching.
- Identical URI texture alias verification (44 exact files) avoids
  duplicate GPU Source allocations, not automatically equivalent to
  lower wire transfer. Collapse duplicated bytes in the published asset
  manifest only when exact same bytes and material state remain valid.

## First production split (not yet implemented)
1. Distinct module exports for shared camera/control/frame, near Act3
   architecture and ground, distant skyline LOD, terminal and ferry,
   and west/east world-specific assets. Unity of world EN coordinates
   remains mandatory. Predeclare collision and route support lightweight
   data so geometry never unloads under a walker. No visible empty
   skyline: preloaded low-resolution source-backed depth-aligned LOD
   retains hero silhouettes until upgraded. Validate hierarchy, exact
   footprint and eye-height from both banks.
2. Explicit stateful loader owns byte manifest per bundle, reference
   counts shared image Sources and GPU textures, reflection targets and
   decoder workers. Readiness includes decode/upload + collision + route
   support, not just HTTP. Keep current/next/previous exit, shared skyline
   persists. Abort unneeded network work; never tear down live views.
3. Resolve high-res skyline atlas as a separate upgrade, not entire
   duplicate room scene. Evaluate BC7/ASTC and image fallback, confirm
   exact transforms/material edits and no perceptible swap. Prefer
   independently proved UASTC q2 over lossy ETC1S for photographic
   landmark atlas. Warm cache performance separate from cold start.
4. Stream crowd/terraces at distance with animation clocks maintained,
   preserve material normal/shadow detail near the eye. Budget and
   measure real visible instances, GPU allocations and frame timing;
   CPU-only software proofs are correctness comparisons, not FPS.
5. Gate with fixed native Nanjing → Bund → terminal → moving ferry →
   Dongchang shots, along-route translated views, actual progress-aware
   loading latency, collision/orientation continuity, no forced teleports.
   Require reference-based visual review in addition to measurements.

V35 native cold local HTTP test instrumented server status/content lengths.
34,807,007 declared 200-response bytes /100 responses including checksum
verification. This is an actual local response estimate, not the larger
60.8MB private ZIP nor compressed production network capture. Current
full root boot overshoots the 12MiB target almost 3x. Need real bundle split
with initial shell, not additional downloaded aliases and parallel full
copies. Root V35 opt-in verification covered 93 effective texture objects,
25 distinct Sources, 48 Source/sampler keys; source estimate 138.8MB vs
247.9MB per-object sum, not installed GPU memory. Use actual bounded
scope A/B as proof and repeat whole scene on hardware.
