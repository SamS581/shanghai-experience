# Photo-contradicted east waterfront context proxy

The native map extrusion labelled `Dusk bays 165166855` is conspicuous
from the river. Current OSM way https://www.openstreetmap.org/way/165166855
is an unnamed building with 20 levels; v2 last edited 2016-10-12
(https://api.openstreetmap.org/api/0.6/way/165166855/full). The mapped
polygon is separated from Museum of Art Pudong by a small southerly
distance. Its native fallback height is approximately 74 m. It predates
the opening of MAP in 2021, documented by official Shanghai sources:
https://www.meet-in-shanghai.net/en/pudong-new-area/museum-of-art-pudong-339658/
and https://whlyj.sh.gov.cn/gqfc/20201224/7bf144cba8064988b62c29b133911b9b.html .
This date alone does not establish demolition. But two 2026 photos
from different positions show real distant buildings and lower near-bank
structures in the area that a full-height foreground box should obscure.

Independent overcast source: DvTor8303, CC0,
https://commons.wikimedia.org/wiki/File:Pudong_Skyline_from_The_Bund_20260417.jpg.
GPS-constrained pose fitted on six Pearl/SWFC marks (0.43–1.96px approximate
residual), two reserves 8.53 and 13.41px on 1500px wide image. Vertical
principal point reaches the configured bound; residual distortion is
not applied to the browser projection. Therefore this is a conditional
pose for broad geometric evidence only, not a fully calibrated photograph.
Independent nighttime source #2:
https://commons.wikimedia.org/wiki/File:Pudong_skyline_at_night_from_Huangpu_River_20260417_(2).jpg
CC0, DvTor8303, using the earlier frozen conditional pose from the
existing reference chart pipeline. Actual 2016 OSM fallback prism
projected over both photos: its front wall would block real background
facades. No exact contemporary substitute or surveyed volume is claimed.
Keep map data intact; the correction is a reversible, explicit
`?stalecontext=1` review flag. It only hides the native material's
24 wall triangles and removes 10 roof triangles in separate shared
`Distant unobserved bays` primitive (285–294 in unchanged source order,
relative to exact original native asset, checksum in previous manifest).
The first wall-only trial FAILED visually because a roof floated in the
sky. V2 checks local native top=72.624887 m, base=-1.367178, exact polygon
and roof-height tolerance, zero ambiguous triangles, same vertex
attributes, and 17,143 retained of 17,153 native triangles. It leaves all
other meshes and shared geometry intact except those exact roof indices.

Two actual 960×600 eye-height inspection views changed 1.05% and 8.03%
of frame pixels by more than 8/255. The near river inspection reveals
the actual previous background volumes, including Wanxiang; no floating
roof remains. This is visual change, not reference error. It improves
a conspicuous inaccurate foreground proxy but does not close land,
correct all building geometry, or claim photorealism. Candidate must
remain optional until the photo pose, existing model correctness and
substitute foreground are improved. A comparison script uses correctly
resized native renderer dimensions for the conditional source camera.
No source images embedded or public Git heavy assets.

Final corrected-size conditional camera renders (actual 1500×668 and
1200×749 viewport, renderer, composer and camera aspect all resized)
also passed: 0.776% day and 3.855% night pixels changed by >8/255;
these are changes, not photographic error. The night comparison against
the actual CC0 photo exposes the clearly incorrect prior obstruction
and the substantial remaining geometry/material/sky gap. Archive
`Shanghai-Stale-Context-V2-proof.zip`, private checksum manifest
`Checkpoint-Stale-Context-V2.json`. This replaces the earlier
conditional renders that left a viewport mismatch.
