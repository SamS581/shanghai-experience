# PHB2 — continuous regular Palace upper façade extension (review only)

Source-conditioned expansion of native PHB1's correct curved masonry, source ceramic phase and layered cornices. The exact source V76 plan has 14 straight bays; matching regular lower-window family indices 0–5, 8–9, 12–13. Three continuous runs [0.22,32.3269024], [41.0950211,51.1916427], [59.7826277,69.7478162] m, with special bay groups 6/7/10/11 and east PC1 turret preserved. Two interior cornice bands 10.35/14.60 m. Preserve base, upper architectural order and lower shop interiors. No source photo pixels.

Source N11 directly resolves first three lower-window typologies, source N14 oblique long façade corroborates repeated regular source family. Exact decorative depths and ornament in western bays are not resolvable; preserve source pattern of seven regular pediments (0/1/3/4/9/12/13), reauthor semicircular molded arch in plausible actual source vertical position rather than occlude prior generic radial arch under new wider molding. Restrained shallow symmetric source-resolved relief only on N11 first two bays; other regular tympana remain plain rather than claiming unseen copied carving. All four special bay apertures, glazing and pediments and turret source components untouched.

Curved source returns, real recessed joints, individually bounded sill/profile frame; native exact apertures. Preserve previous original physical fixture rig, no PHB1 aimed fixture selection. Original source V85 lightmap/UV2 on original source retained/clipped geometry only, never on new surfaces. At actual regular-run boundaries, source old 3-box cross-section is exactly reproduced at end profile; interpolate over 0.65m, source red return at special boundary, continuous pale frieze inside each regular run. Base and top bands remain source unchanged. The local PHB1 one-bay shelf ends disappear inside regular runs, only source special/tangent transitions remain.

Native source append provenance regenerated after ephemeral temporary-storage reset from exact source-pinned PHB1 and original V76 SHA; 11,301 source components, 693 selected exact source spans, 41,816 old triangles removed; six original long bands 72 triangles clipped to 360 retained outside. Exact 10 regular bays, 30 apertures, 360 solid curved courses, 7 regular molded pediments, 2 observed relief motifs. Prior actual native tests executed and passed 4/4 before temporary workspace reset: new 65,372 triangles (63,860 clay, 72 ceramic, 1,440 frame); 39,372 untouched source triangles, net +23,844; max relief .595027 m, min -.390013 m, 30 aperture rays clear, 60 exact special-region ray probes max depth delta .00001017 m, exact toggle/restore/disposal. Temporary proof lost; recovered source and regenerated exact pins, rerun native validation before treating this recovery as verified. No actual WebGL/Cycles rendering or visual selection.

Reproduce from exact V89/PCF1 source assets:
```
node tools/audit_palace_hero_components_v1.mjs /tmp/PHB2-components.json
python tools/make_palace_hero_extension_v2_pins.py /tmp/PHB2-components.json reference/palace-hero-extension-v2.json
PCF1_ASSETS=/private/pcf1-assets PHB2_EXPORT=/tmp/PHB2-geometry node --test tools/palace-hero-extension-v2-native.test.mjs
```
New source requires fresh physical fixture/UV2 validation, no old bake on new surface. No production default.
