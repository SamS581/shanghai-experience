# Shanghai · Dusk to Neon
## Rendering contract and research, 2027-01-01
Desktop first. One metre per unit, +Y up, camera 1.65 m above support. Route distances are authored, not a city survey. Use a continuous path coordinate through folded geography, with bends, covered passages and the ferry hiding seams. User yaw and pitch always survive transfers. Keep deck motion distinct from passenger motion. Load the next district before its portal, retain shared horizon and previous exit for backtracking. Dispose unique textures and buffers outside a two-pocket working set. First prototype can keep proxies resident to test visibility. Never unload visible content to hit a budget.

The builder exposes 9 logical CPUs, 9.7 GiB reported RAM, no /dev/dri or NVIDIA tool, Blender 4.3.2, Python 3.12.16, Node 24.24 and FFmpeg. System Chromium wrapper lacks its executable. npm @sparticuz/chromium 158 with Playwright returned WebGL2 on ANGLE Vulkan SwiftShader and no WebGPU adapter on localhost. Use this for correctness only. Target p95 under 33 ms at 1080p on integrated graphics, 16.7 ms on discrete. Start at 250 draws, 1M triangles, 300 MiB resident textures, 12 MiB initial transfer. Measure before raising caps. Lower reflection size then pixel ratio then far density. Compare stills at normal height in four directions and while moving through every portal. Test on hardware before publishing performance claims.

## Production pipeline
1. Establish footprint anchors from licensed maps ([OSM attribution and ODbL](https://www.openstreetmap.org/copyright)), rectify elevations using vanishing points, check door scale, store source, residual and confidence per dimension. Use Blender for curved trim, scanned detail cleanup, UV2 and Cycles indirect-only bakes. Export glTF with metre scale, collision hulls, named anchors, mesh simplification and [KTX2 textures](https://threejs.org/docs/#KTX2Loader). Use calibrated albedo in sRGB, normal/roughness/AO in linear space. Check each compression pass against grazing-angle views. No private captures in public Git.
2. Keep hero silhouettes and occluding windows in geometry. Instance repeated bays. Switch beyond 40/120 m to simplified shells then depth-separated skyline cards. Preserve near-field parallax. Use a common river scene for both banks. Compare multi-view reconstructions against independent photographs before replacing manual work.
3. Linear lighting, directional sun, sky fill, baked indirect variants, ACES and one output conversion. Tune exposure against matte grey and retain lit sign detail. Blend weather by path distance with local dusk ignition. Planar quarter-resolution river reflection with normal displacement and Fresnel, bounded street reflection probes plus puddle masks, selective bloom and depth haze. SSR alone loses offscreen buildings. Test steam sorting against bright windows.
4. Web Audio listener follows camera. Crossfade beds by zone, spatialize local emitters, filter under roofs and dispatch steps by distance on support. Gate narration by gaze and proximity, pause outside focus, maintain captions without audio. Keep postcards local with explicit export. Carry guide state and completed route separately from current position.

## Landmark register
- [Wukang Mansion](https://www.meet-in-shanghai.net/en/xuhui-district/wukang-mansion-428331/) Hudec, 1924. Recessed shops, semicircular arcade, two-storey stone-effect base, long third-floor balconies then small balconies on floors 4–7. Match curved prow before authoring wear. [Street context](https://english.shanghai.gov.cn/en-ScenicSpots/20231218/596192f5f59048bbbc3fa54d92304e93.html).
- [Yuyuan area](https://english.shanghai.gov.cn/en-ArtExhibitions/20240611/e8e651d9931741b19c719a1c8f7947b6.html) treat the bridge and garden as a composed sequence. Check turns and roof profiles against site photographs.
- [Bund walk](https://english.shanghai.gov.cn/en-CityTour/20240124/f7e7a55118fc43b4aa5d191bb18253a3.html) and [Shanghai ferry context](https://english.shanghai.gov.cn/en-Latest-WhatsNew/20261120/9bc15216333f460ea070fdc0720c8724.html). Verify wharf orientation, shoreline baselines and operator geometry before final blocking.
- [Shanghai Tower](https://en.shanghaitower.com/shagnhai.html) level 118 at 546 m. Glass-backed 15 s ride and adjacent skywalk are narrative compression.
- All unsurveyed heights, tree spacing, widths, rail profiles, signs and facade rhythms remain estimates. Do not treat authored route lengths as geographic data. Clear historical imagery and record dates before enabling archival comparisons.

## Updated roadmap implementation on calibration branch
The original main greybox folds travel geography. Independently verified
Act34 calibration branch uses common WGS-84 metre frame for Bund approach,
promenade, ferry terminal/crossing and selected native Pudong geometry;
retain this rather than recreate old audit assumptions. Foundation
cc7a0e3 verifies main static HTTP/ESM plus Meshopt/KTX2 fixture. Root V31
prepares same self-hosted loader and exact source assets. Render proof
uses pinned r188 native half-float composer and confirmed selective
linear bloom. Physically authored relative environment, contact AO and
daylight cascaded sun remain scoped options until budget/visual gates.
Use actual native source-qualified hero GLBs and clean texture/elevation
work rather than generic box detail. See PHOTOREALISM-MASTERPLAN and
LIGHTING-V30; preserve private artifacts and main stable.

V33–V35: retain exact road/promenade collision and common metric frame.
Paver geometry/appearance separated; actual source-size nominal modules
with physical granite swatch and native single-target wet reflection.
Use independently verified immutable texture Sources, preserve distinct
GPU keys. Actual initial/root pack and hardware resident are separate
budgets; follow docs/ACT34-STREAMING-PLAN.md.

### Act 3–4 optional V44 resource strategy
The verified staged V43 renderer holds exact mapped skyline geometry; initial
atlas is a low-resolution certified derivative, then one atomic exact
full-resolution replacement before terminal/ferry approach. No duplicate
city geometry. The optional wire pool canonicalizes only pinned exact
asset hashes, maintaining separate sampler/format state, fallback and
request lifecycle. V44 combines this with exact contiguous draw-range
trimming by the actual renderer-provided primary, reflection or shadow
camera, and conservative spatial bounds over unchanged prior-bank tree
instances. Native source geometry/raycast support remains the baseline.
Mode-specific HDR loading is guarded by mode readiness, latest request and
exact source PMREM so no incorrect lighting appears while loading. All
flags remain experimental until full integrated visual and continuation
proof. Per-pass actual counters, actual HTTP response lengths, discovered
native texture handles and physical-hardware measurements are distinct;
strict release targets are unchanged.

### V48b private street delivery

The Act 3–4 entry layers ten source-pinned preview textures ahead of the
unchanged V47 imports. The verified loopback server negotiates Brotli,
gzip and identity. The normal entry renders the street before requesting
higher texture levels. The diagnostic entry uses bootonly=1 to hold that
boundary. All active full images are decoded and verified before the
synchronous swap. Retire old WebGL allocations before changing dimensions.
The original skyline upgrade remains a separate transaction. The profiler
attributes actual renderer counter deltas to each target and material
outside the range-culling wrapper. See ACT34-V48-SURFACE-STREAM.md.
