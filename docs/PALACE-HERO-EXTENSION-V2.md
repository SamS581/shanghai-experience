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

## Fresh recovery verification and continuous join gate

After temporary workspace reset, original root PHB1 runtime source SHA 81a74daffb2be96adbfab61572735c95ef8b3241e2dbe1608bb0fecda3cfc173 remained in project workspace. Regenerated native append-hook provenance exactly matched all three V85 source pins, 11,301 components and 46 materials; rebuilt compact pins and source module, then reran actual native 4/4 (14.895s) with identical geometry counts. 36 actual native old-strip endpoint probes max depth difference .000116665m at 0.5mm inside source run edge; 14 internal regular-run join probes max .00000000288m, confirming continuous broad profile across ordinary bay boundaries. 30 aperture rays clear and 60 special-region rays max .00001017m. Off/restore source identity and original UV2 exact. This is native source geometry verification, not photorealistic render. New 65,372 triangles, net +23,844, actual new physical material surfaces no old UV2. Source module SHA f1969cf5d24fe7af91aa1a2b615e43d0bfd00707f988fd0e8e4c7d6c84956b87; regenerated pin SHA 98eced526511198e890280fbc7bc475c2f15bd8bb546a131f34b233d40914cc8.

Exact PCF1 derivative optional runtime:
```
python tools/palace-hero-extension-v2-adapter.py --root .
node_modules/.bin/esbuild act34-roam-v89-palace-hero-extension.js --bundle --format=esm --minify --outfile=staged-dist/act34-roam-v89-palace-hero-extension.js
```
Source derivative SHA d5466da71c7806fd1b67a18afca8c7e97a0af8d658eed7b8502dedb0351fa31a; compiled SHA 2bf733959055397fa47d7c000720b84be0f67c49eb746834f2c3854da5cd8728. Query `palaceHeroExtension=review`, existing active PCF1 first, then `await act34Review.preparePHB2(); act34Review.setPHB2(true); act34Review.phb2Audit()`. Disable PHB2 before PCF1. No browser executed by this task, no production default. New physical source profiles have no inherited irradiance; compare daylight or actual Cycles with original source rig before fresh source-aware lightmap bake.


Source-only combined native browser sweep harness (not executed here): with exact staged PCF1 and PHB2 derivative assets, run from staged HTTP root `python /path/to/tools/verify_act34_v89_palace_hero_extension.py --out /private/phb2-review --views start mid --mode day --size 640 410 --scope hero-local`. Each source station uses OFF/ON/OFF in one boot; same camera, exact restored pixels and restored geometry counts, explicit errors/network/eye-height gates. Actual triangle addition is recorded separately from native geometry count because scene culling can differ. The existing original UV2 stays active only on source-retained surfaces. No visual selection until owner inspection and integrated scene verification.
