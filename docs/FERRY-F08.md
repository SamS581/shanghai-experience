# F08 optional representative Huangpu river traffic

F08 adds visibly moving, real-scale cargo vessels during the specific authored 82-second Dongjin crossing. It is not a map of certified navigation regions, a historical AIS replay, a factual 19:15 service, or a claim that either unnamed ship was present at a particular time. The existing F04–F07 passenger ferry, F05 boarding seam and route are not changed.

## Evidence and visual decisions

Shanghai Transport Commission / Planning and Natural Resources Bureau's July 2025 inland port plan lists representative 500t dry-bulk ships 47m × 8.8m with 2.1m draft and 1000t category 1200t dry-bulk reference ships 64m × 10.8m with 2.7–2.9m draft (authored lower endpoint 2.7m). A Shanghai marine transport educational article shows and describes low long holds, stern cabins, painted steel and open/tarpaulin bulk boats. An official maritime interview confirms actual mixed through-ship traffic and ferry crossings in the central Huangpu. The Yangpu district media's contemporary Ferry 11 photos show a narrow white churn and weaker diverging water disturbance, informing the separate synthetic wake. All URLs, affiliation, observed elements and limits appear in the source register; no source photo is embedded.

The two physical ships have distinct longitudinal hull stations, submerged red antifouling, low continuous steel bulwarks, real deck-ring/hatch openings, recessed aggregate heap or arched canvas cover with ties, distinct weathered hull finishes, rail stanchions, wheelhouse framing/panes, compact deck fittings and mast/antennae. No fake registration or measured-ship identity. Light bulbs are observer-sector gated with restrained real-scale emissive housings. These are illustrative lights, not a local inland regulatory compliance claim. Each ship is merged into small material batches; native hull depths and beams are checked.

The movement path is explicitly authored: straight fitted centerlines in the mapped river cross-sections, northbound and southbound, with speeds 3.6626 and 3.5136m/s. Their timing and tracks are chosen for scenic separation, not a reconstruction of actual traffic. The official MSA 2024 Huangpu navigation rules provide an 8-knot contextual speed cap; the authored cargo speeds are approximately 6.83–7.12 knots, below it. The rider F05 crossing deliberately compresses real geography to 82 seconds per creative brief, distinct from actual operating speed. Native conservative circle (rather than exact oriented shape) clearance relative to F05's 27m × 10.6m user hull is 29.9325m minimum; two cargo hull circles separated by 31.5728m minimum. 14,778 native footprint probes over 821 time samples show no bank/route failures, minimum Euclidean mapped shore distance 151.8204m. This validates only the authored scene envelope and does not provide navigational advice/certification. 
The wake is a separate world-space history mesh, with past-pose position retained for 20 seconds, turbulent center and faint divergent crests; alpha fades by age and is clipped outside mapped extent. It does not modify the F04 rider wake or root water shader. No physically solved ship hydrodynamics.

## API

```js
import {createF08Traffic} from './ferry-traffic-f08.js';
const traffic = createF08Traffic({enabled:true}); // optional default selection belongs to root
scene.add(traffic.group);
traffic.update(progress * 82, waterline, camera.position);
```

Update after camera pose for appropriate directional lights. Never advance progress twice. Pure domain in `ferry-traffic-f08-domain.js`; call `trafficAudit()` for dense native clearance report. No external files or textures required by this isolated module (procedural authored material only). Use module as optional visual addition and keep independent F04/F05/F06/F07 routes and geometry unchanged.

Run `node --test ferry-f08-domain.test.mjs`. For standalone test, compile via `npx esbuild ferry-f08-review.js --bundle --minify --outfile=dist/ferry-f08-review.js` and use the exact previous F06 city GLB from the existing owner-private artifact manifest if full city desired. Bounded actual proof script `python ferry-f08-proof.py --out private-review/f08/actual` uses real mirror water (half-resolution), no city or shadows and native 1.65m eye height. Full city is optional flag. Do not equate this preparation with proof of visual quality until actual renders inspected and logged.

## Actual scoped visual result

Five 700×455 local WebGL captures passed, native eye height 1.65m, with original real water mirror and city/shadows disabled. The two matched camera/floor captures show visible cargo hulls, distinct open/covered profiles, and real moving reflections at representative view distances; same gaze after +2s and a separate 0.85m ring movement shows genuine relative displacement. The actual foam is too subtle to establish realistic wake appearance against the old coarse water, and isolated city-off proof is not a full scene. Root may separately review the optional river-life module in the integrated twilight scene. Full code/compiled bytes remain exactly as saved in the native artifact; actual proof and supplemental manifest are in the private project hierarchy.
