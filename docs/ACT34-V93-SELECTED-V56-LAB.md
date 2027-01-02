# Selected V56 physical lab registration correction

V92 west-local combined actual native boot passed, but the earlier NSF1
V35 owner correctly refused after selecting native Finish56 and V70
continuation. Do not weaken the exact shader/geometry guards.

Corrected NSF1 commit `28681830b963285c89d86e02fe2f1d648afff961` supports
the real selected V56 branch: exact ECADI finish modes, real saw grooves,
Fresnel/coverage/honed glint, 5.4 m bands, source LUT and scan maps remain
intact. Native and minified 4/4 tests cover V56+V70 mode and exact
restoration. This is not a visual or frame-rate result.

V93 lab uses the exact corrected independent source adapter and lazily
prepares NSF1 only after upstream V56/continuation are selected.
Actual driver asserts initial NSF1 audit is null, then verifies
prepared OFF for west scope. It avoids full native skyline atlas upgrade
for west-only, and allows explicit east-local diagnostic scope; those
frames do not constitute a full-scene reflection claim. Added
bidirectional R2/NSF1 exclusive shader ownership, source V56 and
continuation setter guards. Prior V92 and V90 entries are retained;
no change to native source, main or production defaults.

Exact V93 source SHA-256
87c5e8167479fff2029776e35fbc38ba2b75858e54a989ffa4320a6d6b4c638d,
minified ESM
bad2bb4d7f151330693c59fffe5a8eecd7c466bd4f35105fb3e0c10473de7597.
2/2 deterministic/tamper-failure composition tests passed; pinned source
inputs unchanged. Actual selected source visual verification still
required. Recover corrected NSF1 source and the prior exact V90/V92
candidate overlays, then run:

```sh
python tools/compose_act34_v93_physical_lab.py --root .
python tools/test_compose_act34_v93_physical_lab.py
./node_modules/.bin/esbuild act34-roam-v93-physical-lab.js --bundle --format=esm --minify --outfile=staged-dist/act34-roam-v93-physical-lab.js
CHROME=/tmp/chromium python tools/verify_act34_v93_physical_lab.py --out private-review/v93-west --views mid
```

Dusk source PCF1 and NSF1 isolated and joint actual renders remain
quality gates. The corrected lab does not claim their individual or
combined appearance passed before real browser comparison.
