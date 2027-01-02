# Physical irradiance sample convergence

The V52 actual amber wall wash is visually closer to the site but
has visible mottling and a pronounced lower cutoff. Existing native
stone material geometry and texture were retained. This diagnostic
tests whether part of the mottling is Monte Carlo variation in the
physical lighting bake rather than an arbitrary change to albedo or
normal maps.

The V4 and V5 physical area emitter geometry is identical; V4 was
overpowered by 133.333×. Normalize its raw linear output by .0075
before source-native projection (not a change to the original bake);
V5 already used that energy, at 64 rather than 24 samples. Compare
exact first-hit native surface coordinates, 143,685 visible target
pixels, 98,791 adjacent same-material/front-facing pairs. Flat red
mean .010656→.011249; MAE .003144 across the two bakes. The
median-normalized neighbor-delta P90 changes from 1.016→.435
(8.42–14 m), .755→.455 (14–22 m), .816→.520 (22–30 m),
.503→.376 (30–36 m), 1.613→1.653 (36–41.2 m). This supports
higher sample density for lower and central masonry. The crown
remains difficult; sharp corners/occlusion are not necessarily noise.
The samples may share deterministic prefixes, so do not treat these
as independent stochastic estimates.

A 128-sample trial using the identical V5 source/UV, geometry, occluders
and normalized fixture power is now running. It will be assessed on
the same physical projection and actual browser image before selection.
No material texture is blurred and no illumination is fabricated;
retain previous scene if convergence or visual result does not improve.

```sh
python tools/audit_peace_samples_v1.py /path/to/rig-v5 --trials /path/to/rig-v4 /path/to/rig-v5 --multipliers .0075 1 --out /tmp/peace-sample-convergence
blender -b -t 4 --python tools/blender_peace_irradiance_v1.py -- /path/to/rig-v6 128 linear-v5
```

## 128-sample result
Actual source-native 128-sample CPU Cycles bake completed 586.84 s,
raw SHA256 3342364358417f6f4410afec9bde9ac0b3d395dfb8eb1146487155809fe9f0ab.
Across the same flat native surface pixels, mean red from64 to128
.011248578→.011254931 (0.0565% relative increase); MAE between fields
.00191235 versus .00314354 between24→64, P90 absolute delta .00441935
versus .00744310. Median-normalized neighboring P90 drops in all five
height bands: .435→.285, .455→.335, .520→.407, .376→.314,
1.653→1.141. This demonstrates more stable diffuse irradiance and
preserves the physical lighting distribution, not an actual perceptual
quality score. Pack the same V52 warm spectrum/gain96 for a native trial.
