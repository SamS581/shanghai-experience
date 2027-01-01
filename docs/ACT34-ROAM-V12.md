# V12 optional integrated west material and blue-hour glazing candidate

Root V11 verified package remains the stable local terminal prototype.
V12 imports independently verified source commit
8d6018b63bfaa75c3d391201207d41762f3037a7, exact tree and blobs in
`reference/act34-v12-pins.json`. It includes source-specific AIA/CMB
signs and façade/shop depth, continuous warm surface response, and
a 128² locally captured HDR cubemap of actual integrated scene geometry
filtered into per-mode PMREM. Only tagged west-bank ground, leaf and
architectural materials receive this lighting; global reflection
environment stays null. During capture, water, wet-road mirror and
traffic are hidden to avoid recursive reflections and moving vehicles
being frozen into the lighting. Scope is an authored approximation,
not field-measured HDR lighting. Initial software PMREM capture is
expensive; hardware performance must still be measured. Cache persists
per mode and avoids recapturing every frame.

Root joined V12 actual 800×520 rendering passed four stations:
centralWest dusk, Bund reveal dusk, ferry night and centralWest day.
All inherited native ground/seam/traffic checks pass; 1,455 terminal
floor probes pass; all three environment probes cached with 69
west-only materials, including 4 terrain and 6 leaf materials.
Zero external requests, failed requests or browser errors.
New blue-hour curtain wall on Shanghai Tower is more legible; the
west scene gains better stone/gray pavement, real sign identity and
more continuous lighting. Still plainly synthetic, particularly
trees, near ground, people, background facades, sky and river.
No photorealistic claim or final delivery. Default is unchanged;
open `act34-roam-v12.html?frontage=v10&blueglass=1&terminals=f02`
for the actual optional candidate. `?stalecontext=1` is a separate
scoped diagnostic, not selected in these four candidate renders.
The authentic connector and contemporary ferry are still separate
work; do not claim geographic joining or actual 19:15 service.

Restore exact V11 assets and components then V12 via
`python tools/restore_act34_v12_components.py`, using the separately
verified generated sign files in private manifest. Rebuild:
`npx esbuild act34-roam-v12.js --bundle --format=esm --minify --outfile=dist/act34-roam-v12.js`.
Run `python tools/audit_act34_roam_v12.py --out private-review/v12-integrated`.
Generate private runtime with `python tools/pack_act34_roam_v12.py Shanghai-Act34-Roam-V12.zip`.
Proofs and versioned private package listed in Checkpoint-Act34-Roam-V12.json.

Private exact extracted V12 runtime independently replayed west-dusk
frame byte-identically, actual click and W-key walking progressed
0.405m at 1.65m eye height, zero blocked movements, browser or network
errors. See Checkpoint-Act34-Roam-V12-Verified.json and actual input
report. The package is verified for this scoped experiment, not final
release.
