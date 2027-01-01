# F10: Optional multi-band spectral Huangpu water

The prior narrow analytic wave sums and vendor normal map lead to oversized repetitive swirls, especially from near eye height. The goal is dense irregular blue-hour wavelets and physically plausible reflection structure at all distances while retaining exact city/sky illumination and F09 V2 local hull wake. No actor, route, collision, skyline, lighting source or water geometry changes.

## Source observation and strategy

Modern 2024 dusk/day photos and exact 2026 CC0 Huangpu night source 2 and 3 photographs were inspected; see reference/ferry-f10-water-sources.json. Labeled reference crops and nonparametric luminance/texture statistics are in private proofs (only numerical stats and source metadata public). Tudor blue-hour background median [47,58,67] RGB in uncalibrated photo; small reflected columns, fine irregular structure. The near source2 2026 night blue reflection crop has one-pixel high-pass horizontal correlation .81 vs vertical .17, and near daylight photo .80 vs -.08. Actual source3 near patches show a similar horizontal vs vertical trend. This is projection-dependent visual morphology, not measured water-plane slope, actual wind or absolute radiometry. No image pixel appears in the shader/textures.

Instead of 13 repeated sin curves, generate three new original band-limited Gaussian height fields in Python by deterministic Fourier spectral filtering. Real derivatives of complex height spectrum yield signed world-horizontal slope maps. Domains 61.44m / 18.37m / 4.93m, wavelengths 1.2–9m / .22–2.3m / .055–.48m, decoded RMS slopes .090 / .160 / .090. Each RG map includes mean-square slope in B, all 512², 54,644 active spectral modes across bands, only 7 clipped signed gradient texels in total. Original map bytes archived as private compiled assets; use Python recipe and exact map pins to regenerate. The physical slope budgets are authored moderate visual parameters, not recovered CFD or measurement.

The renderer samples independent rotated/translated textures at distinct world scales and advects bands coherently over time. Mipmaps resolve near/mid/far surface normals; the difference between average squared slope and squared average slope provides approximate unresolved variance for a view-scale reflection lobe, preventing distant sparkles from aliasing or collapsing to an unnaturally perfect mirror. The actual existing mirror texture remains the only source of reflected city light; six directionally weighted neighboring samples plus center give a compact reflection lobe. Root water color and Fresnel preserved; mode-specific modeled compensation is applied only to actual mirror radiance, not a city light map or exact radiometry.

## Optional API and F09 V2 compatibility

    const textures = await loadF10Textures('./f10-assets/');
    // Important: install F09 V2 first if present; then F10 normal comes before local wake modulation.
    const f10=installF10Water(R.water,{textures,enabled:true,mode:'dusk'});
    f10.setMode('dusk'); // day/dusk/night; select only after actual integrated review
    f10.setEnabled(false); // exact prior Water shader branch
    f10.restore(); // exact prior shader (including F09 V2) and uniform keys

F10 validates original Water shader pattern and exact texture SHA256 before mutating, fails closed; all existing uniform object identities retained. Its shader normal update is inserted before existing F09 V2 effect, then actual mirror lobe is sampled after the wake response. If F10 installed first and F09 later, the original F09 injection order would be wrong; install F09 V2 first, F10 second. No new mesh or global light source. Native standard Water and exact root directional/chop/V4 compatibility tests pass. Root baseline c5a1a35071202cc3759d7e43cd29bfa290e7803b, pudong-preview-v24.js exact Git blob 80293d6244364e7817132389c57a582f9e4b07ea; import graph pinned in reference/f10-review-source-pins.json.

## Scope of review and deterministic restoration

F10 separate source branch derives from exact F09 V2. Standalone review wrapper relies on previously pinned root V24 East preview and its lightweight source dependencies, available in the root baseline commit. Rebuild by checking out that root source into a sibling folder named dusk-combined and linking its pudong-preview-v24.js into F10 checkout before esbuild; bundle includes 36 root source dependencies with pinned hashes. Native root compatibility test uses the same sibling root folder. Use private compiled archive to recover exact source-conditioned city assets and generated textures. The proof wrapper uses the prior source2 conditional camera from its root calibration register (not independently surveyed camera/time/pose), plus actual native F04 upper-deck rays at the 1.65m requested human-eye height. Verify no browser errors, matched camera positions, source photographs as context, visual eye-height and water-only differences. No visual improvement claim pending actual render. 

## Actual V1 result — unselected

Six actual 640×400 matched views on east-only architecture/prior atmospheric water, conditional source2 and two native 1.65m F04 upper-deck rays, no browser/failed/external requests. New fine irregular waves are more convincing in close foreground than the prior repeated wave structure, but the coherent dark reflected tree/tower silhouettes and weakened night glints are materially less convincing than the actual reference and prior shaded water. V1 rejected as-is; preserve prior Water. Native shader and original map generator remain reusable for a revised reflection lobe. Actual proof and private recovery manifest documented in PROGRESS.md.
