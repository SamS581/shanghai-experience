---
name: geospatial-calibration
description: Calibrate WGS84 footprints, structures, pedestrian support, ferry chord and actual compass bearings.
---
Use OSM/Overture compatible licensed pinned extracts; explicitly preserve attribution and dataset terms. Reject unverified GCJ02/BD09 coordinates. Maintain exact original WGS84 frame and metre transforms. Use independent multi-view/landmark checks; quantify geometry residuals, confidence and unknowns. Run `python tools/calibrate_bund.py --help` and review pinned inputs before regeneration; `node --test bund-frame.test.mjs`, additionally joined/route suite where available. Test actual native camera bearings at Bund reveal, ferry and observatory, near support/collision, seam and shoreline. Disclose 82s crossing and 15s ascent narrative time compression separately from real geometry. No folded skyline distances, fabricated surveyed grades or unlicensed imagery.
