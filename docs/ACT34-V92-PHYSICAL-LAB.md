# V92 physical environment review lab (optional)
This review combines source candidates, not a production selection.
The owner wants photorealistic structures, surfaces, vegetation, water
and ferry physical environment before detailed people/vehicles.

| Independent candidate | Source commit | Native proof |
|---|---|---|
| PCF1 glazed ceramic and terracotta Palace trim | acfddb6c4b8536bd61b49801c8906a11c6a153e7 | 4/4 ordinary/minified, 8 exact fascia triangles, real CC0 scan material |
| NSF1 real granite / joints / wet response | aabe9e079364f32e41f491816edecba78af0480d | 3/3 ordinary/minified, 5,760 exact paving triangles, 162 route-ray checks |
| V91 organic distant bank foliage | 31d77fdc21d336a0b0c5104f8b81139ba2b9ed54 | 92 original trunks, 644 exact lobe envelopes, exact close fallback, native source proof |
| MAP M1 paired mirror halls | f48c9833bf28b2e9d23b3ac6f7100597a5c61e56 | 4/4 native, 53 m halls divided into <=3 m panels, static passive/cached reflection |
| FPD1 window casings and cabin ceiling | ba5ab82ec497d856ca3d1183b08ea1353c129a0d | 6/6 native, 10,240 old glass hits and 7,954 route samples preserved |

The V90 lab source is pinned and source registrations are merged from
each independently compiled exact adapter. Additional guards:
- NSF1 material wraps the V70 wet receiver, so R2's exact V56 shader
  profile cannot qualify when NSF1 is attached; use a distinct source
  R2 review until the altered shader is audited.
- DVB1 and PCF1 own overlapping trim callbacks, so PCF1 explicitly
  rejects simultaneous DVB1 preparation.
- PRP1 and NSF1 diagnostic visibility scopes cannot both be active.
- Explicit MAP, PRP1 and FCV1 auxiliary captures require disposal of R2.
- PCF1 Brick owner and foliage native chunk ownership are guarded.

The lab is source-only opt-in, no new actors, no production defaults.
Generated SHA-256 13fa086f721e1a2146a75a68e46dfad36f98ed28eaf2a5282d50fa241f664a27;
compiled minified ESM 9daa6baa1e1edfec4ba42ecef73083016a7fa7647476f7999be1a4831271ac11.
2/2 deterministic/tamper-failure tests pass, unchanged seven pinned
inputs, and ESM compilation passes. Recover the exact candidate
overlays from the corresponding branch commits/private manifests.

```sh
python tools/compose_act34_v92_physical_lab.py --root .
python tools/test_compose_act34_v92_physical_lab.py
./node_modules/.bin/esbuild act34-roam-v92-physical-lab.js --bundle --format=esm --minify --outfile=staged-dist/act34-roam-v92-physical-lab.js
CHROME=/tmp/chromium python tools/verify_act34_v92_physical_lab.py --out private-review/v92-physical-lab --views reveal mid
```

The actual driver uses true 1.65 m native poses, zero optional crowd,
entire source scene in the east-facing view, exact west-local scope for
Nanjing views, exact all-off restores and independent or joint toggles.
`--joint-only` skips individual on frames; do not interpret as qualifying
each candidate independently. FPD1/FCV1 actual vessel review stays
separately pending. Never promote based on deterministic code or
native triangle counts alone.
