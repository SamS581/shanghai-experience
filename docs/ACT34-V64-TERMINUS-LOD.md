# V64 — optional native/source-projected distant Henan material LOD

The objective is to replace costly *far* submitted geometry only after visual
verification, not to simplify near walkable scenery. V63 remains the previous
checkpoint. This integration is a separate diagnostic URL, does not alter main,
prior compiled entries, navigation, or default rendering selection.

Independent source: `49f0b87c1528fc2854a1babd25ed9bbddda40eef` (see
[WEST-TERMINUS-LOD-V1](WEST-TERMINUS-LOD-V1.md)). Three mapped native IDs
378107140, 378107236, 380339852; exact native near 246,880 triangles / 20
material batches; candidate far 2,030 / 8. 23 facade surfaces and original
roof/crown geometry. Native synthetic source material projections preserve
model features at distance, not real photo measurements. Near source uses
native material, native texture and true geometry. Far facade material
projection cannot preserve actual geometry parallax or microtexture.

Use the explicit V64 URL with both `westTerminus=review&westTerminusLOD=review`.
The atlas is fetched once from the same origin only under those flags, byte- and
SHA-256-pinned (`west-terminus-lod-atlas.js`); the generated private RLE JSON is
not in Git. Missing or invalid atlas falls back to native V1. Automatic switching
is off; use `act34Review.setTerminusContext(true)` and
`act34Review.setTerminusLOD('near'|'far')` only for matched diagnostics. Both
representations remain allocated in this trial: this addresses submitted
geometry, not total resident CPU memory. The three RGBA material textures are
2048×1080 with mip levels; up to ~34 MiB decoded mipmapped payload, separate
from existing source textures; later streaming/compression or smaller textures
must pass actual visual tests.

Private asset restore: the source actor's private manifest gives the exact
archive and this SHA-pinned atlas (782,431 bytes;
ff130c9db32b0654cd48a526ed8aa6c11c6223a452fd65330f293cf45a5aee8a);
restore into `reference/west-terminus-lod-atlas.json` or regenerate with
`node tools/bake-west-terminus-atlas.mjs`. Build
`npx --no-install esbuild act34-roam-v64-terminus-lod.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v64-terminus-lod.js`.
All six native source/atlas/gate tests passed, including bad length, altered
bytes, invalid origin and HTTP fail closed, exact mutually exclusive visibility,
bounds and height. Actual visual proof is pending and no default selection has
been made.

## Actual full-scene native paired result

The exact optional V63 look is kept fixed (south/north/inland context enabled,
existing Peace/Palace/Paving review unchanged); only the three terminus
structures switch between native near and source-projected far. Dusk native
WebGL at NanjingMid, heading 260°, pitch 4°, eye 1.65m, 640×410.
Both actual passes use native water/pavement reflection, same view and mode.
One verified atlas request, no failed requests/external network/browser errors.
OFF native full submitted geometry 3,697,833 triangles / 846 calls; ON
2,963,283 / 810; exact OFF restoration 3,697,833 / 846. Net 734,550 fewer
triangle submissions (-19.86%) and 36 fewer calls (-4.26%) for this full
view across all passes (not GPU frame-time). RGB MAE 0.02155/255, 233
pixels with max-channel difference >8 out of 262,400 (0.089%); differences
are restricted to a small distant facade region. The complete original
PNG returns pixel-identically. Viewed both full images and magnified
distant details; low-frequency facade appearance and silhouette remain
visually consistent, with slight local dark recess/color changes. This is
strong eligibility to prefer the optional LOD for this specific view, not
general visual selection or production default. Still need at least one
translated view toward the western boundary and daylight/night shading
parity, then consider automatic distance selection. Actual performance
of physical integrated/discrete laptop hardware remains untested. The
far atlas uses additional material texture memory; native geometry is
retained and scene still exceeds the overall draw/triangle goals.
