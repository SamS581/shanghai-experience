# Optional Tower T2: physically placed height features across all moods

T1 actual dusk matched proof exposed both a significant native glTF UV V
inversion and an overly low/flat dusk center radiance. T2 is a separate
source-pinned derivative, not promotion: the T1 world-metric Y fix now also
feeds the existing day/night shader's physical level/crown calculations.
Day and night are intentionally changed only in the vertical quantity; old
photo-light textures remain as source, and actual day/night visual tests are
needed to determine if contradictory older appearance layers remain.
Dusk retains T1 exact geometry, two-skin depth, and reflection/normal model.
A bounded inner-stack low-frequency core radiance test changes linear
RGB (.021,.028,.033) to (.036,.047,.056), no scene/global gain, unchanged
sky reflection, other shading, void/crown and transient lobby term. This is
a material appearance fit candidate, not measured photometry. Actual T1
central crop/nearby sky approximately .38–.43, source reference .50/.52/.55;
sRGB-linear nominal ratios 1.49–1.83 for two different shore viewpoints
when source ratios are applied to native nearby sky, but angle/exposure
are uncalibrated. The ~1.7 inner-core-only factor is a constrained trial.

Native exact source tests 5/5 pass. Includes 866 native external ray hits
and 783 valid inferred deeper cylinder hits, same exterior positions,
source/staged proxy equality, periodic coverage, shader source restoration,
both uniforms verified true-height active for day/dusk/night and dusk-only
radiance active, both zero on restore. No cost in additional geometry,
textures, draws or passes. Actual visual verification still outstanding.

Source generation:
```sh
python tools/compose_act34_t2_worldheight_calibration.py --root .
./node_modules/.bin/esbuild act34-roam-v89-tower-t2.js --bundle --format=esm --minify --outfile=staged-dist/act34-roam-v89-tower-t2.js
./node_modules/.bin/esbuild shanghai-tower-t2-worldheight-calibration.test.mjs --bundle --platform=node --format=esm --packages=external --minify --outfile=.tower-t2-tests.mjs
node --test .tower-t2-tests.mjs
CHROME=/tmp/chromium python tools/verify_act34_v89_tower_t2.py --root . --out private-review/tower-t2-dusk --views reveal ferryEast --mood dusk --size 640 410
```
Repeat actual `--mood day` and `--mood night` independently; no production
selection based on these native CPU tests. Private runtime archive and
checksummed manifest preserve the source-pinned derivative.

Single-boot actual multi-mood harness reduces repeated software-browser
startup and asset loading. Syntax checked only; all OFF/ON/OFF states
per mood remain independently verified including exact restoration.

```sh
CHROME=/tmp/chromium python tools/verify_act34_v89_tower_t2_moods.py --root . --out private-review/tower-t2-moods --views reveal --moods dusk day night --size 640 410
```
