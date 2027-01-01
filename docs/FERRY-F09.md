# F09 optional localized waterline wake response

The separate F08 cargo model visibly improved river activity, but its original thin transparent wake and the older F04 rider wake were not physically reflected by the water material, and the distant foam was barely perceptible. F09 isolates that limitation. It modifies neither the F05 crossing trajectory nor any passenger, cargo, collision geometry or global river shader tuning.

## Reference-based visual principles

The July 2024 contemporary Shanghai Ferry 11 underway photograph, viewed from the district media article, shows complex near-white intertwined stern turbulence and narrower thin bow/side white churn. Water away from the hull is largely olive-grey; it is not a permanent broad painted white V. Older Huangpu photos support the need for irregular subdued distant wavelets. Published research distinguishes turbulent wake and near-hull disturbance from coherent transverse/divergent waves, which depend on speed, geometry, depth and surrounding surface. These reference URLs and limitations are retained in the source register; no borrowed image pixels or source files are used.

F09 samples actual authored stern histories, resamples every 6m up to 72m, and uses spatially bounded per-actor shader uniforms to locate every affected water fragment. The nearest past path segment defines turbulent core, individual intertwined broken foam strands, local damped short-wave normals, finer turbulent normal variation, and weak outward nonwhite wave crests. The near-hull strip follows each current outer hull envelope. This alters the existing actual reflected water surface rather than rendering an independent alpha decal; old F04/F08 translucent strips may be hidden only when the patch is selected. Color of aerated foam is shaded by existing sunlight and reflected environment; no arbitrary persistent pure white. Unrelated water, sky, lighting, shoreline, native floor and all navigation geometry remain unchanged. The effect fades at dock, and cargo can be disabled. These visual parameters are authored, not fluid-solved or measured. F05's 82s crossing explicitly compresses geography; stern history is the authored route, not a reconstruction of actual marine speed.

## API and fail-closed integration

    import {installF09Wake} from './ferry-wake-f09.js';
    const f09 = installF09Wake(existingWater, {enabled: true, traffic: true});
    f09.update(f05Progress * 82, {traffic: riverTraffic?.group.visible ?? false});
    f09.setEnabled(enabled);
    // Hide only original wake meshes when enabled; retain F04/F08 hulls:
    modernWake.group.visible = !enabled && afloat;
    for (const s of riverTraffic?.ships ?? []) for (const w of s.w) w.m.visible = !enabled;

Compile after existing Water shader customization or install after the Water material has been created. The patch checks for a compatible world-position varying, surface-normal assignment and outgoing-light line before any mutation. Unsupported shader throws without altering original; root can fall back to original wake. The patch retains original mesh, all pre-existing uniform objects, reflection shader, tone mapping, colorspace, clipping and world geometry. restore() removes only F09 uniforms and restores exact shader source. update requires seconds within 0..82; route progress already supplies that. Set disabled outside Act4. Compatible modern Three.js WebGL2 implementation, no external textures/assets.

## Validation

Five native tests pass. 2,463 sampled actor frames across all 821 crossing times; no invalid historical samples, max 13.81mm interpolation discrepancy with actual authored stern points, 72m maximum history, exact 6m spacing except curved chord shortening. At dock F09 player strength is zero. Native previous F05/F08 geometry/crossing are retained; F09 touches shaders and uniforms only. Actual render proof prepared using existing F04+F06+F08 scene, original real Water mirror, native 1.65m eye height, before/after old decal vs F09 shader and translated aft. No visual improvement claim pending actual inspection.

## Actual scoped visual result

Seven local 560×364 software-WebGL captures, native 1.65m eye height, original real mirrored water with city and native shadows disabled. Before/after exact positions: aft wake 57.7163% pixels >8 RGB, cargo wake 0.4327%, unrelated far river view byte-identical. Both aft positions visibly eliminate the previous glowing geometric V and show new fine broken foam and damped wake response; the actual near foam still looks overly gray/smooth compared to the Ferry 11 reference. Cargo has subtler disturbed water at stern. Optional local improvement, not final realistic river, full-scene or measured-fluid claim. The first shader compile's internal reserved variable was corrected and is not included in the exact proof. Zero corrected-run browser or failed/external requests. Owner-private compiled and actual proof hashes/manifest appear in the progress record.
