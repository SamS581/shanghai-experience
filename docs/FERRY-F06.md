# F06 — contemporary ferry passenger appearance
**Independent reversible candidate, never a root/main replacement.** F04’s hull, 27×10.6 m authored body, F05 lower boarding seam, upper walkway, real stair support and 82 s path are pinned unchanged. `applyF06Appearance(base)` accepts a fresh object returned by `buildContemporaryF04()`; call before adding to integrated scene, before root material overrides, and never call twice. It inherits the same geometry/material conventions. It returns `{base,vessel,detail,stats}`. See source register.

## Documentary delta

The July 2024 district media report shows lower white satin longitudinal ceiling paneling with circular recessed fixtures, a pale coated gray floor, red stair-zone stripes and red-framed pale museum display cases. Upper photos show orange padded seats, white shell, muted green-gray floor, generous glazing and skylight, ceiling cassette HVAC, varnished edge/sill. Actual source photos inspected as references only; no photocopy or cropped texture. The 2026 contemporary service article independently confirms the same visitor-facing features and weekday 12:00–18:30 schedule. Our authored Act 4 twilight 19:15 remains an artistic time compression, not the current advertised service.

## Material / lighting approach

- Original deterministic microtextures represent satin anti-slip coating, painted metal, vinyl marine seating and fine clear glazing. Floor textures use calibrated native local x,z UVs and bounded approximate contact-darkening from preexisting furniture footprints, with source-inspired red stripe accent near stair. This is not a measured reflection BRDF, commercial texture download, source-photograph photogrammetry or fabricated lightmap survey.
- Replace harsh F04 near-ceiling point emitters only within the returned vessel. Original long light solids remain as subdued trim. New broad downward spot distributions and visible warm-white circular fixtures approximate fixture directionality rather than star-shaped reflection artifacts. Lower thin finish liner covers unrealistic original transverse gaps without moving the ceiling structure or closing stair opening; subdued indirect tint, small cassette vents, original diagram-based history displays and red supports. These are authored details fitted in overhead or existing blocked seating/display zones.
- Physical mesh paint, upholstery, glazing, brushed metal and coated floor roughness/clearcoat tuned independently; no screen-space photo overlay, no fake outdoor window picture. Exterior view remains genuine translated world geometry. Do not mix with existing separate original F02/F01 vessel.

## Reproduce review

```bash
npm ci
npx esbuild ferry-f06-review.js --bundle --minify --outfile=dist/ferry-f06-review.js
python ferry-f06-proof.py --out private-review/f06-final
```

The existing exact F05 private city GLB must be restored by its earlier artifact manifest for full city-enabled proof; `--city-off` only tests cabin surfaces and cannot establish integrated appearance. `--lite` disables the real water mirror and shadows, diagnostic only. Test fixed 1.65 m native floor cameras, compare actual baseline/F06 surfaces, test F05 floor and endpoint seam, retain native hull, side routes. Real GPU performance remains unverified. Do not claim final photorealism merely because the proof succeeds.

## Intermediate qualification and limitations

Initial F06 v1 lite/city-off, 4 actual matched eye-height stations each verified. It improves real source motifs versus the empty gray F04 cabin, not by adding photographic backgrounds. It still looks synthetic and lacks the lower photographic longitudinal ceiling, broad shadows, complete real finishes and authentic city context. The archived v1 bundle and proof screenshots are immutable. Refined v2 added thin lower photographic-style cosmetic lining, low-glare round fixtures, smoother seat microfinish and seat/back fillets in the pre-existing blocked seating. Exact original 41 mesh position/normal/index buffers and transforms are unchanged. Of 177,084 new detail vertices, 102,384 lie within standing height; none is in the existing F04 allowed walk domain. A lower aft bench fillet failed scope at z>8 and was removed; independent original F04 bench collision envelope remains a known limitation. Nine exact Node tests pass. Full matched real-Water/shadows/city v2 visual proof is queued, not claimed; current v2 compiled runtime is not selected into root or main. The initial lite proof was v1, not a render of v2.
