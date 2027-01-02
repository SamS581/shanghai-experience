# Shanghai · Dusk to Neon
## Rendering contract and research, 2027-01-01
Desktop-first interactive WebGL2. The locked target is a single metric +Y-up
world, eye 1.65 m above verified physical support. `reference/bund-frame.json`
anchors Acts 3–5; the old folded blockout and `legacyDeckZ` remain only as a
functional baseline to be replaced in Phase 2, not accepted geography.
Diegetic thresholds preserve yaw/pitch and continuity, not compressed buildings.

The shared modular HTTP renderer is pinned Three r188, postprocessing 6.39.7
and n8ao 2.1.2. Four checksum-pinned CC0 Poly Haven HDR environments feed
PMREM with synchronized sky/light across moods; the source environments are
illumination references, not Shanghai scenery. Half-float RenderPass → half-res
N8AO → selective bloom (1.1 threshold) + SMAA + AgX last, no renderer tone
mapping or extra output conversion. Three practical CSM cascades (lambda .72,
maxFar 180m, 1536², texel-snapped) plus exponential height fog. Existing water
keeps its separate reflection/fog implementation until the unified metric
river. Emission only on explicitly tagged actual light fixtures/room windows;
matte surfaces remain below 1.1. Offline lite stays a distinct fallback.

The renderer owns shared loaders, HDRI and CSM resources. Content-addressed
native district manifests describe assets, dependencies, sizes and SHA-256;
active pocket plus the next directional pocket lease shared assets once. On
revisit or cancellation, references release exact geometry, material and texture
objects on the last lease. A persistent collision and low-detail horizon shell
remains while high-detail districts are authored. Wukang's optional native
33-bay pilot proves real KTX2/GLB replacement against the same shell; the other
four native manifests are not yet populated. This is not a claim that the
entire legacy scene is streamed. Future authored districts use the same path.

The software cloud (SwiftShader, no hardware GPU) provides correctness only.
Record actual draw, triangle, transfer and estimated GPU-format texture bytes
continuously. Per ADR 001, retain full-quality source masters and judge actual
translated eye-height renders before optimizing. Mandatory delivery gates:
250 draws, 1M triangles (Act 1 650k), 300 MiB estimated resident texture bytes,
12 MiB initial transfer, 0.5° independent bearings/elevations, actual hardware
p95 <33 ms iGPU or <16.7 ms dGPU at 1080p. Development reports all overages;
strict release rejects them. No hardware FPS inference from SwiftShader.

## Production pipeline
1. Establish footprint anchors from licensed maps ([OSM attribution and ODbL](https://www.openstreetmap.org/copyright)), rectify elevations using vanishing points, check door scale, store source, residual and confidence per dimension. Use Blender for curved trim, scanned detail cleanup, UV2 and Cycles indirect-only bakes. Export glTF with metre scale, collision hulls, named anchors, mesh simplification and [KTX2 textures](https://threejs.org/docs/#KTX2Loader). Use calibrated albedo in sRGB, normal/roughness/AO in linear space. Check each compression pass against grazing-angle views. No private captures in public Git.
2. Keep hero silhouettes and occluding windows in geometry. Instance repeated bays. Switch beyond 40/120 m to simplified shells then depth-separated skyline cards. Preserve near-field parallax. Use a common river scene for both banks. Compare multi-view reconstructions against independent photographs before replacing manual work.
3. Linear lighting, directional sun, PMREM sky, independent diffuse/AO variants, AgX and one output conversion. Tune exposure against matte grey and retain lit sign detail. Blend weather by path distance with local dusk ignition. Planar quarter-resolution river reflection with normal displacement and Fresnel, bounded street reflection probes plus puddle masks, selective bloom and depth haze. SSR alone loses offscreen buildings. Test steam sorting against bright windows.
4. Web Audio listener follows camera. Crossfade beds by zone, spatialize local emitters, filter under roofs and dispatch steps by distance on support. Gate narration by gaze and proximity, pause outside focus, maintain captions without audio. Keep postcards local with explicit export. Carry guide state and completed route separately from current position.

## Landmark register
- [Wukang Mansion](https://www.meet-in-shanghai.net/en/xuhui-district/wukang-mansion-428331/) Hudec, 1924. Recessed shops, semicircular arcade, two-storey stone-effect base, long third-floor balconies then small balconies on floors 4–7. Match curved prow before authoring wear. [Street context](https://english.shanghai.gov.cn/en-ScenicSpots/20231218/596192f5f59048bbbc3fa54d92304e93.html).
- [Yuyuan area](https://english.shanghai.gov.cn/en-ArtExhibitions/20240611/e8e651d9931741b19c719a1c8f7947b6.html) treat the bridge and garden as a composed sequence. Check turns and roof profiles against site photographs.
- [Bund walk](https://english.shanghai.gov.cn/en-CityTour/20240124/f7e7a55118fc43b4aa5d191bb18253a3.html) and [Shanghai ferry context](https://english.shanghai.gov.cn/en-Latest-WhatsNew/20261120/9bc15216333f460ea070fdc0720c8724.html). Verify wharf orientation, shoreline baselines and operator geometry before final blocking.
- [Shanghai Tower](https://en.shanghaitower.com/shagnhai.html) level 118 at 546 m. Actual 118F curved floor-to-ceiling gallery and 20.5 m/s LED sightseeing lift are the target. Previous blockout 15 s lift is scripted and sample observation floor is not accepted.
- All unsurveyed heights, tree spacing, widths, rail profiles, signs and facade rhythms remain estimates. Do not treat authored route lengths as geographic data. Clear historical imagery and record dates before enabling archival comparisons.
