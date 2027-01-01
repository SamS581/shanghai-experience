# Optional V27 Customs House and No.14 geographic façades

V27 source-pins the Codex checkpoint
`17b75b1368b748b3e8744c463a5d83ba37dc118a`, preserving V26 wake, Nanjing
approach and original V23 No.12. The worker's actual V19 proof includes
source-proportioned 79.2m tower and 5.4m clock geometry, four illuminated
dials, recessed windows, five-opening portico, adjoining No.14. Six
standalone and three actual joined 1.65m paired views and eight tests
were reported completed by the worker. Its exact source and texture
manifest is independently checksum-verified; see source branch
docs/CUSTOMS13.md for actual evidence and uncertainty. Existing 2K
CC0-derived Bank12 maps reused; no extra private reference texture.

Root V27 uses four exact imported blobs pinned in
reference/act34-v27-pins.json. With customs13=1, only mapped context
parts 178407330 and 178407333 are excluded (same source-verified
overlap remediation as Codex V19); native map collision footprints
and earlier source geometry remain. With customs13=0, earlier path
and context retained. Source-proportioned architecture and analytic
masonry wash remain approximations, not measured photometry. Main
unchanged. Root build/native checks and actual comparisons remain
unselected pending root visual proof.

Restore V26 and run tools/restore_act34_v27_components.py after
fetching exact source. Build esbuild act34-roam-v27.js as previous
versions and pack tools/pack_act34_roam_v27.py. Optional
customsFront, customsNorth, customsSouth diagnostic stations share
the exact joined worker cameras. Use customs13=1, bank12=1, wash12=1
with earlier V26 flags. Compare same exact camera and visibility states.

## Root actual validation

Root V26/V27 complete-scene trial reached both native boots and captured a
baseline frame, but candidate full draw exceeded a bounded 240s timeout.
Do not infer a complete-screen validation. Repeated with a fixed west-only
visibility scope (both modes: no river/east/south/actors/local probe) and
identical three 1.65m eye cameras at [20,114], [12,90], [23,138].
All six actual frames passed, zero browser/failed/external requests.
Native 3672 connector, 1641 terminal and 162 Nanjing probes passed in
both; bank12 remains enabled; Customs enabled and mode setter active.
Compared to the previous dark overlapping corner blocks, the candidate
reveals the whole facade, illuminated clock and recessed portico profile.
No.14 articulation is clearly improved. The image remains rather flat
and synthetic; some facade details have speckled/aliasing edges. Changes
in >8 RGB levels are 25.56%, 31.46%, 20.63%, not a realism metric.
No promotion to main or photorealism selection. Reproduce with
tools/verify_act34_v27_customs.py --scoped-west --views three.
