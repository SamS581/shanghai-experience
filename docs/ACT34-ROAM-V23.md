# Optional Act 3–4 V23 west Bund architectural relief

V23 retains V22's integrated waterfront, passenger vessel, river traffic,
southern context, and eastern frontage. It brings the Codex worker's exact
No.12 river-facing façade and evening masonry lighting into an independent
entry point. V15 remains the last complete connected-walk proof; V22 and V23
are opt-in vertical-slice studies. Main stays unchanged.

## Pin and restore
- Worker checkpoint: `4d89bb9fa66bd17a57c04a6c315dd0e2495ba0f2`;
  exact tree and three source object identities in
  `reference/act34-v23-pins.json`. See that branch's `docs/BANK12.md`.
- Restore V22 first and verify the inherited V10 geometry SHA256. Extract
  the three `bank12-stone/*.webp` textures from the private,
  checksummed `Bund12-lit-V19-overlay.zip`; no private photographs are
  needed for those derived CC0 maps. Run
  `python tools/restore_act34_v23_components.py`.
- Build with `node_modules/.bin/esbuild act34-roam-v23.js --bundle --format=esm --minify --outfile=dist/act34-roam-v23.js`.
- `python tools/pack_act34_roam_v23.py /tmp/Act34RoamV23.zip` checks all
  pinned textures and produces a reproducible 177-file owner-private runtime.
- Serve locally. Use all prior V22 flags plus `bank12=1&wash12=1`.
  Omit both to retain the previous façade and lighting.

## Physical approach
Former HSBC's river elevation uses six reference-informed shafts, three
recessed door axes, explicit stone joints, bronze metal entrances, glazing
and room reveals. The original source-bounded footprint, axis, water and
route are preserved. The three 2K color, normal and roughness maps derive
from the CC0 Poly Haven granite_tile_04 material, not projected façade
photographs. The optional fragment irradiance adds warm directional,
height-varying evening light to No.12 and Customs House masonry. It is
source-informed, not surveyed photometry; it adds no occlusion shadows.

## Gate
The native Codex V19 study passed two matched 1.65m eye views but omitted
the local reflection probe, animated people and ferry passengers. Root
V23 comparison is an independent V22/V23 same-camera rendered comparison,
also omitting these costly options on software Chromium. Run
`python tools/verify_act34_v23_bank.py --views both --out private-review/v23-bank/actual`.
The actual joined comparison and view-specific render costs will be
recorded in a subsequent verified checkpoint. Compilation alone does
not select the candidate or establish photorealism.

## Actual matched root browser result
Both 640×410 walking-height pairs rendered using identical camera world ENY
coordinates (42,186,1.65) and (50,210,1.65). Native connector 3672 and
terminal 1641 probes passed in both variants, all four frames at 1.65m
actual eye height, zero browser/failed/external requests. Optional people,
local probe and ferry passengers were disabled equally. The actual
comparison shows clearly legible six-column relief and warm dusk stone
rather than the former dark generic frontage. The very fine masonry
joints produce conspicuous black specks/aliasing at walking distance,
foreground vegetation remains too low and sparse, and the Customs clock
face and surrounding buildings remain synthetic. Keep the candidate
optional; no full-scene photorealism selection. Submitted triangles rose
5.68M→5.93M and 5.83M→6.07M including reflection/composite passes, draw
calls 331→364 and 354→387. No hardware frame-rate claim.
Private visual proof: `Act34-V23-No12-actual-proof.zip`, manifested
with `Checkpoint-Act34-V23-actual.json`.
