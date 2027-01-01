# East Nanjing Road source-calibrated pavement V33 (optional)
 
## Native V32 full scene result
The full native NanjingStart dusk screenshot is byte-identical as decoded
RGB to V31b (640×410, 0 RGB MAE, 1.65 m eye height); 6,324,466 submitted
triangles / 909 calls unchanged at this particular north-facing location.
Full boot: 3,672 connector, 1,641 terminal and 162 Nanjing native probes
unchanged, no browser/resource errors or external requests. Static context
batching is useful for the independently tested southern view, not a global
40% optimization. The root estimated extra batch geometry is 57.65 MB;
selection must consider spatial memory and whole native performance.

## Independent research
- [Shanghai Municipal Commission of Commerce, 2020](https://sww.sh.gov.cn/swdt/20200904/fca8cdff843b42869f581f936d6db078.html):
  East Extension surface is Xinjiang Kameijin granite, beige-grey appearance,
  anti-slip treatment, wet surface intended to pick up storefront lights.
- [Shanghai Huangpu maintenance tender, pp. 24–25](https://sh-gov-open-doc.oss-cn-shanghai.aliyuncs.com/1108QZ/d007db2a-b3f3-46b5-b1c9-797a78fa3c6c.pdf#page=24):
  bush-hammered + water-jet 80 mm thick pavers, including 595×595, 595×445,
  595×295, 445×295, 445×445, 595×245, 295×95, 295×295, 595×145, 445×145 mm.
  Principal nominal 600/450/300 mm grid and 5 mm grout are inferred from
  these listed face dimensions; joint depth and exact placement not surveyed.
- [Designer Arcplus](https://www.archina.com/index.php?a=show&g=works&id=6547&m=index):
  eight modular paving units, multiple combinations and principal formats;
  source dimensions drive a deterministic authored set of eight layouts.
- [Snøhetta 2020 East Extension](https://snohetta.prezly.com/shang-hai-nan-jing-lu-bu-xing-jie-dong-ta):
  fast/shared/slow zones, actual narrow gray linear accents; project photos
  by Justin Szeremeta are reference only. They show thin low-contrast seams
  and warm grey mottling, not a large dark square grid. No such raw photos
  or derivative photographic landmark textures used in V33.
- [Poly Haven Granite Tile 04](https://polyhaven.com/a/granite_tile_04) CC0,
  Amal Kumar, API reports 2×2m physical scan extent. Used as analogous
  mineral material, not exact Kameijin stone. Extract 256×256 no-joint
  interior at source 2048²; reflected 512² swatch period 0.5m, mirroring
  normal X/Y signs and neutralizing derivatives at symmetry seams.

## Design and limits
Preserve exact native mapped ground, support, route and LOD. Eight 1.8m
modules of six principal stone shapes (including orientation variants);
deterministic non-overlapping full tiling, RGBA8 lookup, 5mm thin shader
joints with derivative antialiasing. Original CC0 map no longer adds
duplicate coarse joints. Subtle tile tone variation, narrow inferred inlays,
spatial wet film, smoother occasional pools, physically bounded roughness
and normal smoothing. Original V1 material remains baseline; use
`paving=review` to compare. Geometry of the route, source-derived historic
architecture, camera, lighting and prior reflection unchanged. True wet
planar reflection on the lower approach is not yet implemented, since the
upper deck reflector is a different plane. Do not call this photorealism
or a surveyed paving map. Actual fixed pose comparison pending.

## Actual matched native review
Three matched V1/V33 pairs at 1.65 m eye height and identical geometry:
NanjingStart dusk, NanjingMid dusk downward and day downward. Native
3,672 connector /1,641 terminal /162 Nanjing route probes pass, no
browser, failed request or external network errors. Submitted triangles
and calls identical within each pair (927,496/122; 903,018/89;
903,005/76). All screenshots are WEST-SCOPED (not whole scene).
The exact paver plane is flat Y=-0.111999996 m in native terrain.
The revised modular stone eliminates double seams and blocky wet patches,
but too-light day color and overly dense high-contrast distant joints
look generic. No selection. V35 targets warmer measured-reference
appearance, larger tiles, area-filtered faint seams and true same-plane
wet reflection. Not promoted to main.
