# Optional scene-mode HDR loading (V42 reference candidate)

The actual V42 cold HTTP ledger shows three 529,457-byte source relative HDR
files are downloaded and PMREM-processed before user entry, though initial
mode is dusk. The candidate `act34-roam-v42-hdrlazy.html?hdrStream=v1` with
the normal exact V42 query only prepares dusk. It uses unchanged source
HDR URL/color/PMREM settings. Each later mode is prepared once on request,
and the same mutable ready map is passed to the existing Palace/Peace
material factory. No light or material is replaced with an inappropriate
fallback while loading another time.

`prepareAppearanceMode(mode)` prepares exact resources. Existing synchronous
selection and start APIs reject an unprepared mode before changing route or
lighting state. `selectAppearanceAsync(station,mode,...)` and
`switchRoamAppearanceAsync(mode)` wait for the exact mode, apply only latest
request, and preserve active camera/route/heading when changing ongoing roam
appearance. Dusk starts synchronously; user-visible mode loading should
be surfaced as a lightweight pending state in production integration.
Existing eager behavior still works without the flag.

Four native tests: only requested asset loads, concurrent dedup and exact
resource identity, failure/retry without invalidating active mode, late
request supersession and disposal of loaded/in-flight resources. The
review entry compiles; actual browser cold savings and exact matched
day/dusk/night output remain pending. Potential cold savings 1,058,914B
from two noncurrent HDRs, not yet an observed root result; code bundle
and actual HTTP declared bytes measured separately. Candidate independent
of staged skyline and exact lazy alias loader, combine only after review.

Run `node --test act34-deferred-mode-resources.test.mjs`, build candidate
entry with pinned esbuild and run `python tools/verify_act34_v42_hdrlazy.py
--scope all --one --out private-review/v42-hdrlazy`. Full default captures
dusk/day, explicitly prepares day and requires original renderer counters.
The native-only option checks one initial HDR request, no unprepared mode
or eager hidden loading. Later actual night parity and repeated transitions
are required before adoption.
