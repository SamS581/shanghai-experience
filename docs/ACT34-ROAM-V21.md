# V21 optional relative-radiance sky IBL for selected native Pudong glazing

The existing source-conditioned city materials include directional and
emissive terms but no global environment map. This optional diagnostic asks
whether a physical diffuse/specular sky environment helps selected native
glazing look less flat at dusk. Reuse the official CC0 [Kloppenheim 01 pure
sky](https://polyhaven.com/a/kloppenheim_01_puresky) HDR (Greg Zaal/Jarod Guest)
from previously SHA-verified research. Numeric measured LDR sky colors from
Lloyd Tudor's 2024 dusk reference condition the hue/elevation gradient;
relative exposure 2.0 is a rendering hypothesis, not measured absolute lux.
No protected city image pixels are embedded; no sky/background replacement.
A real 512×256 RGBE radiance map retains directional cloud variation and
values above 1.0; output range 0.0177–3.234, maximum quantization error 0.0156.
Orientation converts geographic bearing to Three.js equirect coordinates;
bright horizon oriented ~265° west, unrelated real cloud fields are an analogy.
The renderer prefilters into a physical PMREM and applies per-material only
to seven named native glazing groups (`selectSkyGlassMaterials`); no global
scene.environment, no geometry, base color, roughness, emission or mode
changes. Special Shanghai Tower/SWFC shaders, source-photo IFC/material
charts and independently fitted mall/Convention materials are excluded.
Night and day restore original maps/intensities. Actual frame A/B needed:
unit test alone does not establish improved visual realism. The diagnostic
has not been selected. Reflections do not yet include neighboring buildings.

`?eastibl=review` prepares texture but starts original; `?eastibl=v1` enables
only dusk. Direct control `pudongReview.setEastSkyIBL(bool)` for matched actual
view. The named source CC0 HDR derivative manifest and exact HDR file are
private artifact `Shanghai-east-IBL-v1-CC0-derived.zip`; source raw HDR already
in the verified sky source pack. Restore V20 exact inputs, then verify every
file in `reference/act34-v21-pins.json`; bundle V21:
`npx esbuild act34-roam-v21.js --bundle --format=esm --minify --outfile=dist/act34-roam-v21.js`.
