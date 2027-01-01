# Level-camera independent geometry check (2027-01-01)

A conditional pose fit with explicit near-level river waterline and real
straight building edge constraints. This is not a calibrated survey. The
two entirely reserved original photos are the CC0 2026 night photo #4
and the 2025 CC-BY4.0 Ernest Jourdier daytime photo; no color fitting or
training with either. The test fits Pearl and SWFC manually marked
landmarks while omitting Shanghai Tower roof and (night only) Jin Mao
tip. The waterline is a soft angular cue, not a surveyed true horizon.

Actual 1200 px results:
| Photo / geometry | Mean fitted anchor error px | Independent landmark errors px | Mean absolute waterline cue residual px |
| --- | ---: | --- | ---: |
| Night #4, prior | 5.390 | Shanghai 9.390 / Jin Mao 10.080 | 1.339 |
| Night #4, architecture | 6.527 | Shanghai 8.947 / Jin Mao 3.055 | 1.950 |
| Day #5, prior | 2.154 | Shanghai 5.505 | 1.493 |
| Day #5, architecture | 2.292 | Shanghai 12.041 | 1.349 |

Roll for the two architecture fits is -0.22 and +0.13 degrees, compared
with the problematic older night fit around -8.7 degrees. However
daytime Shanghai Tower roof error grows, and the day-camera position
is at the permitted west-bank horizontal bound (prior height also hits
its lower bound). Some discrepancies may be lens, manual point,
source-coordinate, or geometric errors. This **does not qualify** the
fit for projecting colors/textures or claiming geographic hero accuracy.
Retain existing optional models and seek a better independently geolocated
source (or additional independent views), not an increasingly flexible fit.

Reproduction: python tools/evaluate_pudong_level_pose.py --sources /path/to/private-assets --candidate /path/to/private-assets/Pudong-architecture-hero-candidate-v1.json --out private-review/level-pose-audit

Original source checksums are in reference/pudong-20260417-source-register.json
and reference/pudong-day-source-register.json. The proof overlays are
owner-private, not in Git: 04_visual_proofs_and_renders/Pudong-Level-Pose-Audit-01.zip.
