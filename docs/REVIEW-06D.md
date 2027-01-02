# Checkpoint 06D · Physical Ferry 11, off-berth preview integration

**Development preview, not a phase exit.** Rehydrated exact 06C from the
checksummed Drive/Git sources after another cloud reset; all five asset
payloads verified, and the original high-detail Ferry 11 payload is restored
from the independently archived native source. No mock replacement asset.

## Exact source and registration

Source-native Ferry 11 master/asset and actual independent Blender/gate/floor
checks are in `dot/phase2-ferry11-native` commit
`2c64a9619f425f3b35cfa1be4123886a4c0cb242`. The 40,425,928-byte GLB (SHA256
`08220a4b8e937840bc7cfc1b0a236a6a0b7740410d8cdf879f39390c71e6c215`)
contains 270,286 triangles, 84 meshes and eight practical lights with actual
native gate extras. Earlier source geometry/images rights preserved. Mounted
under a local moving vessel group, not the shared absolute city-transform
root. Source coordinates −Z forward, +X starboard, +Y up, upper floor Y=0;
waterline Y=−3.52, lower floor −2.72. The shared mapped water Y=−2.4 implies
world upper floor Y=1.12, lower −1.60, upper eye 2.77. Source independently
checked real imported deck geometry; real upper landing/two-stair details
are not surveyed and are explicitly not part of this bounded preview.

The actual Jinling–Dongchang center chord is 967.435678m bearing
108.414651°. Current preview is explicitly off-berth, 28m from western
terminal point to 38m before eastern terminal point (901.435678m), not a
verified mooring/boarding route. 13,020 map-sweep samples of the 27×10.6m
hull rectangle with 0.3m extra margin find zero intersections with actual
mapped river/land/pier polys. This is a geometric development clearance
check, not marine navigation or verified berths. Compresses 82s of experience
sailing from ~10min real terminal-to-terminal crossing; no fabricated
operating hours. Winter preview label 18:10–18:20 after real lighting
switch-on, before final 18:30 departure as described in the project directive.

## Same-controller continuous preview

`--metric-city` primary app now has a disclosed **Off-berth ferry preview**
button at the verified bounded Jinling approach, not a hidden teleport in
ordinary walking. It starts the preview on an already-boarded native upper
ring. Vessel travels the actual geographic preview chord over 82 simulated
seconds independent of passenger motion; WASD/touch, tap and look remain
available within a single source-supported upper side corridor, not an
unverified full deck/stair path. Small physically bounded roll/bob with
horizon-stabilized free look. End stops before real docking/disembarkation.
No claim that initial boarding/disembarkation have been implemented.

`python tools/metric/derive_ferry_preview.py` reproduces the clearance model
with the exact previous F03 terminal source JSON from
`dot/ferry-southern-context-f03c`, and current mapped water. Three unit tests
verify preview length, exact 82-second independent advancement, source-safe
local walking bounds, click aim and guide centering. 44 Node tests passed.
The static `--metric-city` primary app builds with the six exact asset pins.
Actual translated upper-deck and primary input proof **passed** in recovered
Chromium 143 (software WebGL2). Three 1280×720 actual geographic deck views,
actual primary terminal-preview entry, moving deck with supported WASD and
bounded off-berth endpoint. All six source views had 1.65m eye support
(max deviation 0.000029m), same six-model shared lease, no legacy nodes,
no console/WebGL errors and zero untagged emissive violations. Measured
peak 1,040 draws, 4,859,059 triangles, estimated resident allocation 751.05MiB;
no hardware timing/production budget claim. Static 44 Node tests passed.

Visual critique: native deck geometry, side rails, seats, cabin frames and
true geographic parallax are visible. The portable material surfaces and
lights remain synthetic/clinical; cabin lighting is dim at night and window
response lacks the earlier custom physical glass shader. Some horizon areas
remain empty. This is a working native crossing preview, NOT photorealism,
real berth, surveyed staircase or completed continuous boarding. Root will
consolidate exact prior source terminal geometry and modeled route before
selecting the wider journey. Chromium restored via the pinned public
`@sparticuz/chromium@143.0.4` package, because Playwright CDN was unavailable;
no workaround of a blocked host or data permissions.
