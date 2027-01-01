# China Financial Information Center, independent facade study (V2)

The actual China Financial Information Center is the dark blue jewel
with a distinctive lit triangulated skin, not the generic office bay
texture in the initial scene. Owner and architect sources plus CC0
source3/4 images support this distinction. Source3 informed facade
appearance and source4 was used for independent visual judgment; both
camera poses remain conditional, not survey calibration.

The existing native mapped primitive Dusk bays 965004738 is retained
exactly. A world-space silver line network, subdued glazing, muted floor
seams and separately controlled early blue-hour/night colors are applied
only when ?cfic=1; this is a surface approximation, not reconstructed
steel relief, verified facade topology or signage. V1's excessive
light/bloom was rejected; V2 narrowed and dimmed strips and shifted
lower colors toward the observed teal-green. Actual V1 four fixed
views and two conditional night comparisons passed; V2 two actual
conditional views passed without errors. Comparison shows a more
recognizable building from revisited angles, but wrong proportions in
the conditional fit, overly simplified lattice density, missing material
and context, and areas hidden by incomplete nearby geometry. Do not
promote the candidate merely because the iconic light pattern is visible.

Run esbuild pudong-preview.js --bundle --format=esm --minify --outfile=dist/pudong-cfic-study.js; create local HTML by substituting the bundle
filename in pudong-preview.html. Run tools/compare_pudong_cfic_source.py
with private pose3 and pose4 config (see docs/PUDONG-LEVEL-POSE-AUDIT.md).
The current code is V2; V1 comparison archived privately.
See source register reference/pudong-cfic-source.json. Proof archive
Pudong-CFIC-V2-Conditional.jpg and Pudong-CFIC-V2-Proofs.zip private only.
