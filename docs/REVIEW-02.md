# Checkpoint 02 · Wukang corner · 2027-01-01

Renderer commit fbf4f17500f81ef63b6db9837660919b6ba2e233. Drive contains Shanghai-Dusk-to-Neon-02.html and Shanghai-02-Wukang.jpg. HTML SHA-256 f6b5aab2eda1239639144bd356c6b77b6ae9d5624e82cf8006eba56ccd141d88.

The starting view now frames the brick prow and its two wings. Moving 14 m along the walk brings the street sign into the foreground. From 31 m the arcade remains visible between the trees. The curb and paving meet the outer edges of the piers. The distant night skyline is hidden from the corner. The photos and dimensional assumptions are recorded in [Wukang references](WUKANG.md).

## Checks
- Five Node tests passed. These cover the guided duration (992.03 s at 60 steps/s), deck constraints, 30° junction, continuity at both wing tangents and constant leg segment lengths at every degree of crank travel.
- Offline Chromium smoke test passed, including postcard and unlock checks using injected ride positions.
- Four 1040 × 585 corner captures and eight 800 × 450 route captures completed without browser errors in SwiftShader. Reproduce with python verify.py --corner and python verify.py. Counts are renderer statistics for the final pass. Reflections, overdraw and shadows require additional work.

| Camera | Draw calls | Triangles |
|---|---:|---:|
| Start | 215 | 649168 |
| Sign | 219 | 681304 |
| Arcade | 182 | 602840 |
| Street | 211 | 644620 |
| Garden | 168 | 197310 |
| Nanjing Road | 124 | 87714 |
| Bund buildings | 137 | 221650 |
| Bund river | 101 | 155502 |
| Ferry | 102 | 168470 |
| Elevated walk | 69 | 144366 |
| Observation deck | 210 | 224494 |

## Open issues

No hardware performance estimate. Foliage overdraw, hard material edges, identical window patterns, static pane reflections, simplified cyclists and sparse streets remain visible. Add contact shading and variation, replace flat shopfronts with recessed interior volumes, confirm the roof and arcade dimensions, and record moving views through the thresholds. Garden edges expose open water and a sparse horizon. The observation deck still looks toward the lift. The remaining feature and hardware checks from review 01 stay open.
