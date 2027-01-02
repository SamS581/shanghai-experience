# M1 — Museum of Art Pudong mirror hall: source-conditioned V89 review

**Status:** optional native-verified candidate only. No actual WebGL capture, picture-quality approval, or default promotion. V89 original is untouched. Separate branch uses exact source a2e835baffa5b17f4d5d20556eae417d431e5f0c (runtime 657f2a806c565273b423b5d70281dd5be86f7120e05bb86a18c5910b8dca95fd). This is one geographically fixed east-bank group, not a skyline-wide tint.

## Evidence and limits

The V89 reveal image shows the MAP screens as uniform bright cyan rectangles at dusk. The following owner/architect sources distinguish two large mirror halls from a generic emissive facade:

- https://museumofartpd.org.cn/en/mediadetail?id=86 — 53 m × 5.2 m clear halls, 6/11 m high.
- https://museumofartpd.org.cn/en/mediadetail?id=83 — reflective LED frontage.
- https://www.jeannouvel.com/en/projects/shanghai-pudong-art-museum/ — mirrored frontage, managed variable LED display, daytime reflections and double glass detailing.
- https://www.iecwww.com/en/cases/article/265 — one-way mirror plus LED, largest glass pane 3 m wide × 12 m high.

Reference photographs (reference only; no pixels included in assets or commits):
- Quintin Soloviev, *Shanghai, China skyline*, CC BY 4.0, https://commons.wikimedia.org/wiki/File:Shanghai,_China_skyline.jpg — daytime dark navy hall panels; source SHA256 538e9384e2aacfc4c462005c0e876a6b06bf94fdce41c5ba8717f91c5bd38d6c.
- Lloyd Tudor, *Pudong skyline at dusk*, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Pudong_skyline_at_dusk.jpg — early blue hour, dark navy panels and lit side gallery; SHA256 93b18d4e311d56a751faa88a65dd770767fa6eca14f472516ea54eb5ca2db812.
- DvTor8303, *Pudong skyline at night from Huangpu River 20260417 (2)*, CC0, https://commons.wikimedia.org/wiki/File:Pudong_skyline_at_night_from_Huangpu_River_20260417_(2).jpg — upper/lower active white/cyan screens are distinct from side wings; SHA256 8f8e3f708113c9de77c909881994006e72e2b38debd144df6be52904c4e9aa51.

These are non-simultaneous photographs, not an observed timed lighting program or calibrated glass BRDF. Day/early-dusk screen-off is a plausible documented state; preserve original active night program. Native day is already phase-zero, but source dusk emission is far too uniform. Geometry stays fixed except frame division: old 15 intervals of 3.53 m contradict published 3 m maximum pane. Eighteen equal 2.944 m bays are a bounded interpretation, not surveyed pane count.

## M1 candidate design

Exact pinned upper/lower native screen materials, plane vertices and frame source buffers are validated before any mutation; exclusive material ownership required. Dusk replaces excessive native screen emission with small neutral residual; day retains passive base, night retains original emission analytically. Other geography, materials, lighting, glass and buildings unchanged. Optional exact source-frame replacement retains world bounds and location; reversible source hooks and geometry. No source pixels or fabricated display art.

An optional cached reflection atlas captures the *actual* source-native west-bank scene once in linear radiance from three fixed physical hall probe locations, per day or dusk. It packs 512×256 per probe RGBM radiance and 24-bit native depth; two byte payloads and local JSON metadata must match trusted SHA-256, mode, exact source and camera matrices. Normal render adds zero live passes. Native world-space mirror angle plus three depth reprojection steps and blend/confidence across neighboring probes correct parallax where captured data supports it. Low-confidence, out-of-frustum, occluded, backside/downward rays and eyes above the receiver's qualified height fall back to analytic source appearance. Fresnel 0.54 nominal is not a measured reflectivity. Sky/discontinuity, clipped/empty capture and wrong source fail closed. Dynamic life and recursive wet/water receivers excluded from offline capture; no claim of perfect reflected weather or arbitrary translated/vertical/ferry views. Native night does not use this cached early/day radiance. No cache payload exists until independent actual capture succeeds.

## Native gates

Run `./node_modules/.bin/esbuild map-mirror-hall-v89.test.mjs --bundle --platform=node --format=esm --packages=external --minify --outfile=.map-tests.mjs && node --test .map-tests.mjs` with exact hydrated V89 source assets. 4/4 passed: actual source GLB and V3 meshes pinned; both 12-triangle native panes and source-independent outside geometry preserved; frame 192→228 triangles each (world bounds within .001m) and restore exact; actual shader string pins; 648/648 native route mirror directions in capture FOV; 189 known-plane 24-bit depth reprojections max .000233 px and .00148 m residual (synthetic known planes, not actual image validation); source/asset/camera pin rejection and sky/occlusion fallback. This does not certify performance or photorealism.

## Root-only visual verification

`python tools/map-mirror-v89-adapter.py` generates a derivative; see help for explicit source directory. Use exact V89 runtime dependencies and assets. Compile derivative to staged-dist with existing source build process. Actual harness:

`python tools/verify_act34_v89_map_mirror.py --root [hydrated derivative root] --out [private output] --views reveal revealShift --mood dusk --size 640 410`

Review baseline and passive candidate first. Optional `--capture` creates three actual source static probes and writes private raw byte assets/metadata once; place assets into private local review root, use `--atlas-url relative/path/map-mirror-dusk.json --atlas-sha [private manifest JSON SHA256]` for cached candidate. Independent day vs dusk vs night captures, wide/translated views, full direct-scene protected-region check, original restore pixel identity and visual inspection mandatory before selection. Scope east-local is diagnostic only, never full performance or appearance proof. No hardware FPS cla. No hardware FPS claims.
