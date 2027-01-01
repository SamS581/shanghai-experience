# Act 3 V47 post-rain stone/reflectance review

V45 actual middle-dusk view showed the floor still dark, smooth and
nearly devoid of reflected street lights despite the V35 plane: poor
material response is a visible blocker in Act 3. This optional V46-based
review retains the native Nanjing route, 5,760 native triangles, same
source-informed nominal granite dimensions and original CC0 stone
textures. It uses the **existing** 512×384 actual scene Reflector target,
without a new render target, light, reflection source, geometry, asset
or UV edit.

## Physical basis and source limits
- Shanghai Commerce Commission's [2020 East Extension report](https://sww.sh.gov.cn/swdt/20200904/fca8cdff843b42869f581f936d6db078.html)
  identifies Xinjiang Kameijin granite in a warm beige-grey, anti-slip
  finish, intended to reflect the nearby shop lights when wet. Exact
  dimensions and photo-observed seams are in NANJING-PAVING-V33.md.
- [Jensen, Legakis and Dorsey, Rendering of Wet Materials (1999)](https://graphics.ucsd.edu/~henrik/papers/egwr99/)
  motivates separately representing liquid in surface pores and water
  on the surface. This is a real-time approximation, not subsurface
  transport, inferred moisture fields, not a surveyed puddle map.
- [PBRT, Specular Reflection and Transmission](https://pbr-book.org/3ed-2018/Reflection_Models/Specular_Reflection_and_Transmission)
  supplies dielectric Fresnel and water's IOR 1.333. V47 uses exact
  unpolarized dielectric (normal F0 .02037 and total grazing). It
  attenuates actual reflected scene radiance by partial coverage and
  a bounded alpha; no artificial neon or warm-tinted mirror.
- V35 5 mm joint remains, nominal sub-mm chamfer uses analytic tangential
  normal and derivative area fade. Small linear RGB stone tint ratio
  (1.08, 1.11, 1.14) and 19% maximum pore darkening remain inferred
  look-dev, not calibrated measured albedo. The physical microfacet
  lobe stays broader to avoid doubling the planar specular film.
  Native wet/rain appearance should be judged against the designer's
  independent location photography from V33, not reflectance alone.

## Reproducible tests
Actual V35 Three r188 shader chunks patched with strict single occurrence
guards, source keys pinned, water normal and grazing endpoints,
monotonicity and 10,201 moisture/field combinations, shader state
reversibility and native original geometry/material identity pass.
Prior V35 native nominal tiling + shared-plane tests pass 2/2.
The prior V46 remains unchanged. New optional entry uses
`wetfilm47=review&paving=v35&nanjingreflect=v35`; begins baseline.
`act34Review.setWetFilm47(true)` enables the candidate on the same
native shader uniforms, false restores. Build:
```sh
node --test nanjing-paving-v35.test.mjs nanjing-wet-film-v47.test.mjs
node_modules/.bin/esbuild act34-roam-v47-wet-film.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v47-wet-film.js
python tools/verify_act34_v47_wet_film.py --out private-review/v47-wet-film --one --pitch -15 --restore-frame
```
The unselected V47 bundle SHA256 10fb0580044dd1a707ed5d1fcde037871a447787ce0521883faf2e883296f590,
3,755,050 B. Actual GPU shader, matched/restored image, geometry
and total pass parity **pending**. Do not promote or claim photorealistic
improvement without inspecting actual views. If look remains dark or
material looks artificial, reject it; prioritize storefront lighting.

