# PHB2 continuous Palace morphology actual daylight

The PHB1 single regular-bay source geometry was only a trial. PHB2 expands
verified regular source morphology to ten matched bays in three contiguous runs,
retaining four distinctive special bays and the corner turret. It reauthors
30 lower upper-storey window apertures, 360 solid curved rusticated courses,
seven molded pediments (two with source-resolved shallow relief), and
continuous cornice profiles. Source geometry archive and native tests are
at branch dot/palace-hero-extension-v2, commit
fbdde1e8388d9dc9a49caaba11918d7d96b0fe5b. This is measured/source-supported
morphology rather than a complete surveyed facade. Native source tests
pass 4/4, with 36 old-strip endpoint probes within 0.117 mm and 14 ordinary
internal joins within 2.9e-9 m; 30 aperture rays clear, 60 special rays
within 0.00001017 m of the unmodified source.

Restored private runtime overlay verified exact source and compiled SHA256
d5466da71c7806fd1b67a18afca8c7e97a0af8d658eed7b8502dedb0351fa31a /
2bf733959055397fa47d7c000720b84be0f67c49eb746834f2c3854da5cd8728.
Actual same source-native geometry/PCF1 material setup at 1.65 m, daylight,
640×410, fixed start and mid. This scope intentionally isolates native
heritage and sky; omitted ground/nonheritage context is NOT a complete scene.

| Station | Triangles OFF/ON | Draws OFF/ON | Mean RGB abs difference | Pixels >8 |
|---|---:|---:|---:|---:|
| Start | 986,721/1,010,565 | 115/118 | 2.48094 | 15,916 |
| Mid | 1,259,365/1,283,209 | 139/142 | 2.69584 | 17,753 |

Both restoration frames pixel-identical and actual report records zero
browser errors, failed or external requests. Geometry is more consistent and
the modeled pediments and returns are visibly dimensional, but shading of
the new cornice remains excessively dark/clay-heavy in daylight and the
surrounding windows, walls and colors synthetic. No production selection,
no hardware frame-rate claim, no near-photoreal claim.
New geometry should receive physically based calibrated materials and fresh
diffuse transport rather than reusing the previous geometry's UV2 bake;
retain untouched geometry's original bake and do not bake moving-camera glossy
reflection. Matched dusk source-native packed Cycles scene preparation
is the next step. Actual proof archive and exact checksum manifest saved
privately under 04_visual_proofs_and_renders and 05_manifests_and_checkpoints.
