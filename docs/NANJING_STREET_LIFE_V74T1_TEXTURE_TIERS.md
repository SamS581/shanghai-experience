# V74T1: reversible, source-native texture-only candidate

Base is the independent V74 source cohort `6f9baf312547d2ff82487379bf3e963a503a1dbb`. This does not change the root default, source population, body geometry, animations, UVs, colors/identity, collisions or guide route. Base V74 source assets remain unchanged and restorable. The two optional packs each use the exact same original full medium geometry; only source texture mip pixel resolution changes.

## Source-accurate mip derivation
`scripts/v74-texture-tier.py` reads each SHA-pinned V74 medium GLB image, decodes source WebP, applies 2x2 or 4x4 box averaging (source baseColor/emissive sRGB converted into linear light, linear normal/roughness components averaged independently, straight source alpha averaged separately as a BLEND texture). Result quantized to uint8 and stored lossless WebP, no color stylization or alpha cutout. Original normal vectors are not replaced with synthetic normals or tinted; their averaged components retain source mip semantics, shader renormalizes as usual. Source KHR quantization, source meshopt compressed geometry, bone metadata, source material alpha mode, UV texture references, sampler and image semantics are unchanged. Repack verifies every non-image source byte span by SHA; all original scene/node/skin/mesh/accessor/material/sampler/texture/image declarations equal. Complete source medium remains private and independent.

CPU proof: 326 weather-independent texture derivatives (163 per tier) decoded exactly to the quantized analytic mip, maximum quantization 0.5/255. Max alpha mean difference 0.0000725 (0.00725 percentage points); max threshold-at-half alpha coverage difference 0.00463 at512 and 0.01464 at256; original BLEND semantics unchanged (these threshold figures are diagnostic only, not cutout masks). The small source/512/256 body atlas proof sheet shows the actual source-derived color detail remains consistent without patchy wardrobe recolors. It is not a city render. Independent native decoder compared 4,893,232 base attributes/indices plus 1,886,960 posed vertices in 384 matching animation poses across all 48 tier GLBs: **exact equality**. Native runtime mixed 16 source / eight distal512 verifies all 26 assets, original motion/pose and fail-closed mismatched pin, no duplicated body.

## Projection gates
Retain full source for ten shop-edge people and six new mid-near walkers; arbitrary free roam can approach closer than guide route. Use an optional 512 texture pack only for eight distal walkers (loops 2/3). All 1,475,172 actual guide projection checks use 1.65m eye height, original D path, 42° vertical FOV, an enclosing 2.1m high/.85m radius body box, direct centered and ±10° representative gaze. Additional 5,907 valid free-roam camera cells, 7,330,587 loop-to-domain distance checks and nearest four camera cells at yaw offsets −30/−15/0/+15/+30, pitch −15/0/+15 reveal the more conservative bound:
- Mid walkers may approach 6.00m actual allowed free domain; maximum 532.27px at720px viewport, so retain native source.
- Distal8 min free domain 33.69m, maximum projected height75.58px at720px viewport,113.37px at1080px,151.15px at1440px,32.33px at308px. Conservative review body targets: 512 only at ≤128px, 256 only at ≤64px. Thus **distal512** is the candidate for 720–1080px free-roam review; **distal256** only for low-resolution review (e.g. 308px) or a narrower verified view. Source at1440/2160p. A fixed texture tier never certifies arbitrary camera/reflection bounds; the runtime optionally reports when the current direct projected extent exceeds its candidate budget. No actual framebuffer/hardware quality claim.
- 512 all-24 uncompressed RGBA8+mips estimate223.7MB vs source886.4MB (rough estimate, not hardware VRAM); 256 all-24 55.9MB. Full far14 only 127.2MB and31.8MB vs500.5MB source. The chosen distal-only tiers have lower savings but preserve the potentially closer people. Source exact compressed WebP medium is already bandwidth-efficient: all-24 512 lossless derivative is 38.0MB vs27.8MB source, 256 18.1MB. Do not equate GPU memory reduction with lower transfer. Keep off boot-critical path and investigate quality-proven KTX2 or progressive texture upgrade later.

## Optional root integration
```js
import {addNativeStreetLifeV74} from './heritage-people-v74.js';
import {v74TexturePin,v74ProjectedHeightPx} from './heritage-people-v74-texture-tier.js';
const extra = await addNativeStreetLifeV74(scene,nanjing,{
  enabled:true,cohort:'all',groundAt,contextGroundAt,mappedMargin,toWorld,
  assetPinFor:spec=>v74TexturePin(spec,'distal512'),
  projectedHeightAudit:v74ProjectedHeightPx
});
```
Runtime supports original `source` default, `distal512`, `distal256`, review-only `far512`/`far256`/`all512`/`all256` for explicitly matched comparisons. The optional helper is separate; root may omit it entirely. `extra.snapshot()` reports textureTier, projectedHeightPx and textureTierNeedsUpgrade. `extra.audit()` reports chosen tier counts and visible upgrade candidates. No silent dynamic downgrade or redraw stutter; fixed tier A/B, restore source by selecting original mode. Root must supply camera bearing/elevation/verticalFOV/physical viewportHeight for projection check, and inspect actual direct and mirrored views, source material/alpha edges, shadow/foot contacts and texture detail before any tier becomes default.

Reproduce from repository root with exact private original source or prior V74 bootstrap:
```sh
python scripts/v74-texture-tier.py 512 256
node scripts/v74-tier-native-proof.mjs /tmp/v74-tier-native-proof.json
node scripts/v74-projected-proof.mjs /tmp/v74-projected-proof.json
node scripts/v74-free-roam-projection.mjs /tmp/v74-free-roam-projection.json
node scripts/v74-tier-runtime-test.mjs /tmp/v74-tier-runtime-proof.json
```
The runtime native CPU test strips image declarations only. Both tier source model packs, full texture proof and the diagnostic atlas are owner-only artifacts; source MIT notices retained. No actual browser during this delegated CPU slot.
