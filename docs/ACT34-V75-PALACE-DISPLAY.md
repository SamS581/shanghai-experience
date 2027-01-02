# V75: physical storefront reveal of existing Palace display interiors

Root integration of independently verified [PRD1](PALACE-RETAIL-DISPLAY-V1.md).
The actual V72 full native eye-height lower Palace view showed the
existing lower panels almost black: V41 display meshes were already
present but a generic opaque backing occludes them. Native pinning and
local clipping remove only the observed lower aperture obstruction
in two exact triangles (96 replacement triangles, 65.6539 m² clipped).
The 634 unrelated backing triangles in actual Customs13+PC1 variant
remain byte-exact. Original source glass, wall/opening geometry,
upper backing and shop signage remain intact. Independently authored
warm case liners/white and amber panels support the observed N11/N14
look, not calibrated light or copied source pixels.

Independent five native tests passed, including 81 direct/36 translated
lower rays, unchanged original front glass, and 18 unaffected adjacent
upper probes. Optional `palaceDisplay=review`; toggle exact baseline
restoration, leave V72 transoms as a separate review. Compare full
actual OFF/ON/OFF at walking height with transoms fixed ON. Current
root compiles and no main/default change. Actual visual gate pending.
