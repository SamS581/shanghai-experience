# V79: source-native visible street flow, independent review candidate

Base exact V78 root docs checkpoint `5a4b1f2058ecf32e186ea0e657a86b6c3e407d6d`. Actual V78 Mid west view added only 106 changed pixels >8 because ten new stationary source bodies were peripheral. Architect Snøhetta N13/N14 references show a much busier pedestrian precinct, including passing visitors and conversational groups across the open street. No photo-person copies, demographic claim, or surveyed crowd count. Rework **distribution** as well as native source variety. Default root, original V70 actor trajectories, props, guide route, user collisions and geographic pavers remain unchanged.

## Candidate
- Same original V74 licensed native source cohort, but place twelve additional distinct moving bodies on the four exact existing V70 companion tracks, with interleaved longitudinal master phases and 2.2m stagger between counterpart lanes. Same continuous source-path master pace prevents ordering exchanges. The new native anatomy, source walk/stroll clips and source nonuniform root-distance gait inversion remain intact.
- Six conversational adults instead of ten peripheral stationary people, arranged in three two-person pairs on the side of the central lamp row opposite the guide. Central pair centers separated 2.25m, guide center at least2.75m away. No crowd body over the guide lane. Original V70 12 nearby people stay unchanged.
- Six remaining V74 bodies keep inland context circulation. Optional `expandedFar:true` restores all eight remaining prior V74 far slots using eight genuinely distinct additional licensed Rocketbox bodies from the same exact v0.3.1 upstream archive (Female_Adult_06/16, Business_Female_01/03/04, Business_Male_01/06/07). All original source clothes/mesh/UV/skin and MIT notices retained, no garment recolor or copied person. V79 expanded has 32 new distinct source bodies (18 near, 14 far), plus original V70 near12/far12 = 56 total bodies, **44 distinct underlying body rigs** because original V70 far borrows its original 12. Do not claim all 56 have distinct identities.

## Exact CPU proofs
- Native body pose, including V70 phone/totes: 1,536 newly assigned source poses +2,304 original native poses +1,536 additional source walk/stroll poses; max checked scaled radius .764m in base V79, all extra source scaled envelopes <.85m. Grounded new independent foot minima remain above pavement. 20,448,852 base simultaneous source-body pair checks over1200s at .05s, expanded30,337,264; min new/new1.98m, old/new1.83m, max sampled actor speed1.502m/s. Conservative .85m radius bodies and padded 2m/s per-actor speed give .03m continuous gap within tested clips/layouts (actual measured envelope gap higher). No alteration to old near walkers or user route.
- Native actual paver support: 143,055 unique floor queries, 1,203 independent ray comparisons, 134,768 0.85m body ring probes with source step0. Minimum mapped ring margin .816m, source pole clearance2.94m, existing shared path min guide1.78m unchanged; stationary pairs min guide2.75m. No backing, no assumed asphalt support.
- Actual native **body-only silhouette** raster at 480x308 eye1.65m, source mesh animation, four phases and twelve guide views. No material/alpha/scenery/light/shadow/reflection simulated; this is a native projected arrangement proof, never a photoreal render. Base near V78 additional bodies mean226 pixels, count3.33; V79 near mean1,749 pixels, count7.46. Exact Mid west 260° t0: 119→3,396 fresh pixels, 2→6 fresh visible silhouettes, all-body1,641→4,487. 20.25M native projected triangle checks. Expanded all-cohort prior V74 48 total vs V79 expanded56 total: mean fresh404→1,927 pixels, fresh count9→12.63; exact Mid west 243→3,518 fresh pixels, 12→16 people visible including far context; 30.11M native projected triangle checks. CPU diagnostic grids verify visible depth/lane population distribution without recreating source visitors. Browser comparison and actually convincing density still outstanding.
- Eight additional native full medium bodies total58,117 triangles, 20 actual mesh draws, source pin 7,320,180 bytes. All sixteen 512/256 texture-only derived variants preserve original native geometry, UV, skin and exact source material semantics; 1,541,598 native attribute/index components and 596,448 independently posed vertices/128 poses exactly equal. Original source color/normal/roughness/straight-alpha analytic mip + lossless WebP storage, no stylization. Use V74T1 projected texture tier guidance; closer 18 should use source. Actual texture browser quality and hardware performance unverified.
- Mixed runtime verified native near18 (12 walkers,6 stationary, 51 draws,142,884 triangles), far14 expanded (34 native body draws,101,785 triangles,6 original texture/8 distal512), 36 exact source requests across separate near/far tests, 1,440 continuous position checks, seek/reset visibility/disposal. No browser.

## Root-only optional integration
```js
import {addNativeStreetLifeV79} from './heritage-people-v79.js';
import {v79TexturePin,v74ProjectedHeightPx} from './heritage-people-v79-texture-tier.js';
const distinct = await addNativeStreetLifeV79(scene,nanjing,{
 enabled:true,cohort:'near',expandedFar:true, // nearWalking (12), nearStationary (6), far (14), all (32)
 initialVisible:false,groundAt,contextGroundAt,mappedMargin,toWorld,
 assetPinFor:spec=>v79TexturePin(spec,'distal512'),
 projectedHeightAudit:v74ProjectedHeightPx
});
```
Keep original V70 nearHumanLook and midDensity active exactly. Native approach callbacks must use actual Nanjing paver and actual inland continuation paver; V79 tracks share source-native pavers, no guessed plane. Hide during static shared ambient probe passes. Actual root memory/draw budget still important: compare near cohort first at Mid west, translated east/west and approach, then expanded far; judge actual pixel quality, skin/cloth/alpha lighting, motion, shadows/reflective eligibility and source-informed density before promotion. Source assets and full proof recoverable from owner-only Drive archives, no binaries/IDs in GitHub. All root user path and default untouched.

Reproduction from root after V74 source and private V79 extra source/proof restoration:
```sh
python scripts/v79-acquire-extra-source.py /tmp/rocketbox-v74/mid.zip
python scripts/v79-extra-texture-tier.py 512 256
node scripts/v79-extra-contact-proof.mjs
node scripts/v79-body-clearance.mjs
node scripts/v79-floor-proof.mjs "$PWD" v74-native-assets /tmp/v79-floor-proof.json
node scripts/v79-expanded-clearance.mjs
node scripts/v79-native-projection.mjs
node scripts/v79-expanded-projection.mjs
node scripts/v79-extra-tier-native-proof.mjs
node scripts/v79-runtime-proof.mjs
```
The private V79 code/proof archive contains full all-clip contact data `reference/v79-native-all-contact.json` needed for offline native comparisons only. Runtime uses compact pinned selected-clip contact JSON. Native texture declarations removed only during CPU geometry tests. Source MIT licenses retained.
