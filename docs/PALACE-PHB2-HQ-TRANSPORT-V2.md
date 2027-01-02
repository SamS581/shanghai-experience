# PHB2 higher-quality physical diffuse transport V2 (preflight)

Source exact prior PHB2 original-rig project:
`dot/palace-phb2-physical-light-v1` at
`b6d930a722180d7dc63e192fc979f346eb3577ec`.
Recover owner-private `Palace-PHB2-Cycles-Mid195.blend`, SHA
`30e870f598a453e28fdc53c1d10a5610647c3b971b2017f4a9dec807d6ccd29e`;
`Dusk-to-Neon-PHB2-physical-diffuse-preflight.zip`, SHA
`06b2cfa4a34345e90a0183d94d8f03c8f22ecc50477cf452a349e926c8f808f5`;
`Dusk-to-Neon-PHB2-physical-actual-proof.zip`, SHA
`aac01ab4888b6196e72b3e505e6b85d9167db49a3982383cabe1668bcfe13f4b`;
`Dusk-to-Neon-PHB2-diffuse-preview-bakes.zip`, SHA
`c12f21880bbe3680eb34402ec6648273adfd342904c3acf180858dd5e762f89e`.
Check corresponding private manifests and file hashes. Unpack each proof
into the same dedicated review working directory; no original project/runtime
geometry writes. Full packed scene and new native role geometry are already
in these archives. Rebuild source only using original source archives
described in prior physical-light V1 doc. Source PHB2 physical scene JSON
SHA `290c3ddb0252717389adb338a8ad302c852b96d2dd13a5c4d528bcddd9becef1`.
Exact original fixture rig and exact original PHB2 material; if optional PCR1
local clay albedo trial is ever visually selected, indirect transport must
be recalculated/revalidated from that versioned material. No stale bake.

## What the actual 8spp preview established

Recover raw PHB2 32spp physically traced matched source camera EXR SHA
`701fabd6cce8149b2fe11e2f483b116e1aaa55f611e9c1b02b3e13455148e972`.
Previous per-pixel extreme ratios of fixture-only color-disabled diffuse
preview × actual diffuse albedo vs actual total diffuse are unstable when
the noisy full render is near black. However fixed same-role aggregate
eye-view source samples, **without any gain adjustment**, yield physically
plausible ratios of sums:
clay .956659, ceramic .885840, frame .743245.
These are fixture-only vs full actual Cycles (also includes world and street),
not measured photometry. At 16×16 fixed image tiles with ≥8 same-role
pixels and actual diffuse Y sum≥.001:
clay 107 tiles, median .876/p95 1.295; ceramic 11 tiles, median .964/p95
1.349; none above 2. Frame 38 tiles, median .305/p95 4.559 (7.9% above 2),
low-energy shadow noise severe. This supports retaining unscaled source
relative radiance, not fitting a global gain. 8spp remains rejected despite
high coverage. No camera image is projected into the light atlas.

## Actual chart-owner preflight on exact source geometry

Repeat xatlas 0.0.11 with the previous exact configuration and one CPU.
Reproduced all 65,372 original native face UV attributes byte-identically.
Per-face chart owner ID from xatlas is stored separately from source UVs.
Independent strict interior texel-center raster detects **zero intra-
or cross-chart overlap**. Per-tier margin owner labels are permitted
only when actual neighboring chart interiors agree; no light/color fill.
Unknown=0 and ambiguous=65535; exact interior remains unchanged. Preview
clay (2048²) 831,892 strict interior, 3,459 of 3,670 charts with at least
one center, 749,946 unambiguous margin labels, zero ambiguous padding;
small undersampled charts are left unknown, not invented. Preview ceramic
512² 38,378 interior, 36/36 charts, 22,591 margin; frame512² 33,945 interior,
120/120 charts, 24,015 margin. Full ceramic 1024² 136,718 interior, 36 charts,
90,653 margin; full frame1024² 127,018 interior,120 charts,95,341 margin.
All masks generated only from exact original UVs, no geometry change.
Preview same-chart four-corner candidate visible UV coverage (strict
actual depth gate and one-pixel role erosion) clay 99.574%, ceramic/frame
100%; existing preview alpha + same-chart valid clay99.495%, ceramic/frame
100%. Full clay charts deferred to exclusive native CPU slot because high
4k memory and compute; full clay source UV is already exact/preflighted.

## HQ fixture-only separate-pass bake

Actual prior packed-scene Blender reopened and new v2 audit-only preflight
passed all exact source geometry, old material UVs, fresh UVs, original
306 architectural area fixture positions/aims/powers, 10 native street
sources, 45 packed images and original relative source scene. Build-only
tiny synthetic direct/indirect receiver preflight passed. No actual HQ
bake or actual synthetic receiver render yet.

- Preserve original source geometry, exact native material/normal/roughness
  and all occluding/reflected-bounce source geometry. Original source rig
  relative total authored 1390.341635 W. In a separate process disable
  world and 10 native street lights **for bake only**; original physical
  source render unchanged. No old UV2, no prior synthetic wash on new
  surfaces, no camera or glossy pass baked. Local source sky/street/specular
  remain separate later at runtime.
- Cycles 4.3.2 original light-tree sampling already enabled, source
  clamp-direct 0 / clamp-indirect 10 retained (do not add arbitrary
  integrator clamp); retain source bounce count (6 max, 4 diffuse/glossy/
  transmission), existing adaptive setting recorded without claiming it
  applies to baking. Separate DIRECT-only and INDIRECT-only, COLOR disabled.
  Per-pass requested independent seeds 137,719, 32 or 64 spp each; actual
  raw hashes must differ, otherwise independence is not established.
  Each batch pass atomically writes raw scene-linear bottom-left RGBA and
  provenance; verify complete prior passes when resuming, fail if partial.
  No output from an interrupted pass used.
- Analytic dominant-light approximation was considered, not selected:
  306 finite rectangular sources with exact directional spread and close
  concave carved occluders make unverified point approximations unsafe;
  indirect bounces and material terms cannot be substituted analytically
  without independent proof. Existing source light-tree improves
  importance sampling without intentional change to radiometry. Efficient
  bounded role/tier batches and direct/indirect split preserve real transport.
  First full 1024² ceramic role, 32spp per pass per seed (64 effective only
  if independent). Hard cap 240s, preserve completed independent passes;
  frame full and clay preview/full 32–64 later only in compute slots.
- Tiny known synthetic unit receiver: 64² exact UV and orthographic view,
  colored Lambertian receiver and neutral indirect wall, one area source,
  no sky. Two 64spp direct & indirect independent-seed bakes, 128spp actual
  matched EXR; color-disabled * true DiffCol should agree with actual
  DiffCol*DiffDir and DiffCol*DiffInd in same UV view. Explicit aggregate
  convention gate direct ≤5%, indirect ≤15%, total ≤5% deviation. No
  measured watt/lux or absolute radiometry claim; only relative convention
  check. If pass, source bake is relative diffuse radiance; future standard
  Three Lambert lightMap irradiance uses π times diffuse radiance, verify
  actual renderer scope before binding. Never fit a global gain.

## Confidence filter & actual source gate

Synthetic native confidence tests passed 3/3: separate direct/indirect
combine requires both pass confidence; paired zero untouched; missing,
ambiguous and mismatched seeds untouched; same-chart neighbors prevent
cross-chart bleed. Synthetic inputs are not actual radiance proof.

Require actual raw alpha from both independent seeds, exact chart owner,
no negative/nonfinite input. Both repeat-zero texels remain exact zero
with valid alpha and are not filled; one seed zero / another positive is
unresolved and rejected (unknown alpha0). Repeated positive mean allowed
only with luminance consistency (≤.60 mean+data-derived small absolute
floor, plus color consistency); isolated inconsistent >4× same-chart
median spikes rejected, **not replaced or filled**. Record sensitivity
.4/.6/.8 and rejection counts. Optional low-frequency same-chart bilateral
denoise only for already accepted positive texels, using other accepted
same-chart positives with luminance ratio within 0.5–2; preserve unknown
and repeated zeros exactly. Save raw means and filtered control textures
separately, retain all independent raw source. Final direct+indirect only
where both passes have confidence; no partial term inventing missing
indirect or direct. No global numeric gain/clipping. No selected texture.

Sample four neighboring atlas texels at actual depth-gated native visible
UVs; all four same unambiguous chart owner and confidence alpha. Compare
fixture-only * actual diffuse albedo with matched actual 32spp full
source EXR in fixed 8/16/24/32px tiles: aggregate fixture/full ratio
.50–1.15, 16px tiles p95 ≤1.60 with ≥5 tiles, ≥90% visible strict-role
valid coverage, relative synthetic receiver accepted. This is a conservative
source-scoped quality gate, not source-photo accuracy, photometric scale,
or whole route claim. If fails, preserve unresolved and increase samples/
better physically justified support; do not lower quality/fill unknown to
force pass. If passes, review actual translated browser OFF/ON/OFF,
preserve original source ambient, native material coordinates and realtime
glossy reflections; ensure no double fixture wash. No selected defaults.

## Reproducible commands

```sh
# Exact prior role geometry and UVs recovered from preflight proof.
# Python dependency wheels xatlas 0.0.11
# sha19a0b0c0b1966d177e7ded15539091981c697cf8f9aee459eae9f9ecba919c07b
# OpenEXR3.4.4 sha1085ca20a6ae9870ec27d4f1e1f7cc0ee87a39a672f9971f036a80bd11d8c8e8.
# Select an allowed CPU from taskset -pc $$; no concurrent costly browser.
taskset -c 0 python tools/make_phb2_chart_owners_v2.py --export /private/export --uv /private/uv --out /private/charts --roles clay ceramic frame --tiers preview
taskset -c 0 python tools/make_phb2_chart_owners_v2.py --export /private/export --uv /private/uv --out /private/charts-full --roles ceramic frame --tiers full
python -m unittest -v tools/test_confidence_filter_phb2_diffuse_v2.py # from tools/ if module import path requires
# Build-only tiny receiver preflight default:
blender -b --factory-startup --threads 1 --python tools/calibrate_phb2_diffuse_receiver_v2.py -- --out /private/receiver
# Build-only packed exact source preflight, no --bake:
blender -b /private/Palace-PHB2-Cycles-Mid195.blend --threads 1 --python tools/bake_phb2_diffuse_transport_v2.py -- --uv /private/uv --packed-audit /private/build/PHB2-packed-audit.json --source-build-report /private/build/cycles-build-report.json --out /private/hq
# Actual only with exclusive slot, sequential capped:
timeout 45s blender -b --factory-startup --threads 1 --python tools/calibrate_phb2_diffuse_receiver_v2.py -- --out /private/receiver --run
python tools/evaluate_phb2_diffuse_receiver_v2.py --receiver /private/receiver
timeout 240s blender -b /private/Palace-PHB2-Cycles-Mid195.blend --threads 2 --python tools/bake_phb2_diffuse_transport_v2.py -- --uv /private/uv --packed-audit /private/build/PHB2-packed-audit.json --source-build-report /private/build/cycles-build-report.json --out /private/hq --bake ceramic --tier full --samples 32 --threads 2 --passes direct indirect --seeds 137 719
python tools/confidence_filter_phb2_diffuse_v2.py --bake /private/hq --charts /private/charts-full --role ceramic --tier full --samples 32 --out /private/hq-filter
python tools/evaluate_phb2_diffuse_hq_visible_v2.py --actual /private/actual --charts /private/charts-full --texture-root /private/hq-filter --role ceramic --tier full --mode hq --receiver /private/receiver --out /private/hq-normalization
```

Actual preview normalization JSONs, chart masks, receiver/build preflight,
source pins and synthetic tests privately archived. Source and scripts
versioned separately; no heavy binaries or private references in public
Git.

## Actual tiny receiver convention (passed)

Actual isolated unit receiver 64², two independent 64spp diffuse raw
bakes per direct/indirect pass, exact 128spp matching orthographic EXR.
All four seed hashes differ, actual runtime 2.003s CPU1.
EXR SHA `00423a6842c0ac22859e4756a71aaddf3f545ac6cea5ca7b707860be31c801a5`.
3,600 interior exact diffuse receiver pixels: uncolored bake × actual
DiffCol vs matching actual raw scene-linear AOV, direct ratio-of-sums
1.00008046 (mean abs per-pixel relative error .000567), indirect
1.00080558 (mean abs per-pixel relative error .147664; independent seed
relative difference .092625 due stochastic indirect), combined
1.00013230. All relative convention gates passed; these are synthetic
receiver units, not photometric calibration of architecture or photos.
No arbitrary gain indicated. Relative diffuse-radiance convention
established; standard Three lightMap irradiance interpretation π remains
subject to actual native shader proof before any selection. Raw synthetic
receiver actual EXR and direct/indirect independent seed bakes retained
privately, verification JSON and checksums in proof. Full source HQ
ceramic separate-pass actual still in progress at this checkpoint.

## Actual HQ full ceramic source bake — strict and regional controls rejected

Actual source-exact ceramic1024², two independent 32spp seeds per
DIRECT-only and INDIRECT-only, CPU2, original 306 relative architectural
area sources, no sky/street/glossy/old irradiance. All four raw arrays
complete under 240s hard cap. Direct seed137 34.54s SHA
`7890b3753ed265aeb90bbdbc44000fb3143d1a5ede3f8e1eb171b64249be47cb`;
direct719 32.48s SHA
`fef10c57d9b8d08243d4279a488ebd2129143dd811adcc58fa333f681917dc94`;
indirect137 44.55s SHA
`5b7fc4f2ea2504967382368491d8960b09297ea60f3d25f5411bf82a44080e48`;
indirect719 46.95s SHA
`752f1f627725e51c1958bf66f2542fae05c1bca90f01db47df4277369a270713`.
Each 16,777,344 B raw float RGBA. Same source alpha237,032 per pass,
chart/alpha valid226,521. Distinct seeds actually validated. Positive
counts 38,944 / 39,060 and 45,690 / 46,106. Direct max1.435/1.518,
indirect max1.269/1.863. All pass provenance and raw arrays preserved.

### Strict per-texel control

Actual strict two-seed confidence on exact full chart ownership:
direct accepted 20,870 positive +184,028 repeat-zero, indirect 8,585
positive +179,132 repeat-zero; combined 183,638 accepted, of which
4,771 positive and 178,867 repeat-zero. 102,730 of 136,718 strict
chart interior accepted, but this count is dominated by dark/unseen
surfaces and **not** visibility coverage. At 718 eroded/depth-gated
actual candidate visible ceramic pixels, all-four-corner complete
confidence direct75 (10.45%), ratio-of-sums1.0286 vs actual matched
direct (actual direct energy 90.94% of ceramic total diffuse), indirect
0, combined0. No complete source-visible indirect/combined neighborhoods,
recorded as explicit failed gate, not a division-by-zero or optimistically
filled texture. Receiver convention was correct; local sampling not.
Strict control rejected and preserved.

### Separate source-chart regional control

On exact same raw data and independent seeds, try a bounded geometric
low-frequency regional estimator: native ceramic atlas 28 nominal
texels/meter, radius3 texels (max nominal .10714m; no cross-chart or
unobserved support). Joint local median excludes unknown/zero,
source center must have both actual seed positives, same-chart actual
neighbors within factor3 of joint median only, at least5 contributors
and effective support≥4. Same support for each seed separately, require
pooled seed consistency (same .6 relative disagreement plus derived floor)
and color consistency. Weighted mean of two separately pooled measured
values at observed both-positive centers only; preserve repeat-zero
exactly, unresolved one-seed positive and unknown remain alpha0.
No source coordinates/texture rescaling; no inferred fill, no blanket gain.
Synthetic boundary/zero/unknown/independent local-noise tests 2/2 pass.

Actual regional direct accepted 29,082 positive /184,028 zero,
median effective neighborhood support 18.95; indirect11,010 positive /
179,132 zero, median9.43. Combined187,036 accepted, only 8,169 positive.
Actual visible direct560/718=77.99%, ratio-of-sums .9711, fixed16px
median .9846/p95 1.0693 (aggregate source normalization passes);
indirect9/718=1.25%, ratio1.223 but too few source tiles; combined6/718
=.836%, ratio1.429 and no sufficient tiles. Better direct support but
**still fails the ≥90% visibility gate**, indirect overwhelmingly unresolved,
no runtime binding, no texture selection. Both strict and pooled controls
and original raw render separately archived. Physical source shape and
lighting quality remain not complete.

### Important coverage upper bound and next algorithm

Ignoring all stochastic disagreement but still requiring actual same
state (both positive or both zero) in all four neighboring UV texels
gives maximum attainable visible complete coverage at these frozen
32spp×2 raw arrays: direct613/718=85.38%, indirect709/718=98.75%,
combined605/718=84.26%. Therefore impossible to reach a 90% direct
or combined visibility bar by merely weakening the confidence threshold,
without violating unknown/zero semantics. Do not do so.

For diagnosis only (unfiltered independent means not runtime texture),
actual fixture-only × actual diffuse-color vs full source matched raw AOV
aggregate direct .97817, indirect .77539, combined .95979; actual direct
share of total ceramic diffuse .90937. Combined fixed16px tile median
.95303/p95 1.20080. With successful relative receiver convention this
strongly supports correct aggregate relative radiance units, **not**
local convergence. Correct approach is direct illumination confidence
without Monte Carlo zero/variance: independent deterministic finite-area
source sampling, exact source geometry visibility and emitter spread,
bounded equivalence validated against synthetic receiver and actual raw
source role aggregate. Separate project worker testing this physically.
Do not globally fix scale from prior per-pixel ratio. Indirect low-energy
bounce is especially undersampled; next targeted higher-spp independent
indirect-only lower frequency (e.g. 512² preview at 128 spp per seed) could
provide better per-texel support for same normalized chart UV, while
direct retains higher resolution. A distinct resolution per term does not
invent unknown or reuse an old map. Require actual chart/seed confidence,
proper four-corner alpha validity and source receiver before any optional
shader attempt. No additional heavy render done in this checkpoint.

```sh
# Exact actual raw HQ role already archived. Separate pooled experimental
# estimator only; strict previous output stays unchanged:
python tools/pool_phb2_diffuse_chart_support_v2.py --bake /private/hq --charts /private/charts-full --uv /private/uv --role ceramic --tier full --samples 32 --out /private/hq-pool
for kind in combined direct indirect; do
 python tools/evaluate_phb2_diffuse_hq_visible_v2.py --actual /private/actual --charts /private/charts-full --texture-root /private/hq-pool --role ceramic --tier full --mode hq --pass-kind "$kind" --receiver /private/receiver --out /private/hq-pool-normalization
done
python tools/bound_phb2_hq_source_support_v2.py --actual /private/actual --bake /private/hq --charts /private/charts-full --out /private/hq-normalization
```

Source pose, materials, old source geometry and runtime remain unchanged.
No user visual claim and no main/default change.
