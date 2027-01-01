# F11 — source-supported nighttime water energy (investigation only)

Status: **native investigation, no candidate promoted**. F09 V2 and F10 V2 remain unchanged.

## Research and evidence
The prior F10 cooler reflection deficit was observed in a deliberately east-only scope without the modern waterfront V3 or river heroes. Therefore do not infer a deficiency of the selected combined scene from F10. The missing contributor may be an architectural emitter, not a water-response error.

Museum of Art Pudong owner sources:
* https://museumofartpd.org.cn/en/mediadetail?id=86 — two west mirror halls, 53 m wide, 5.2 m deep, 6 m and 11 m high, reflective LED displays across the halls.
* https://www.museumofartpd.org.cn/en/mediadetail?id=90 — historic opening display illuminated after dusk, not evidence of a current show schedule.
* https://service.shanghai.gov.cn/sheninfo/featuredetail.aspx?Id=acf51594-ad94-4559-a3b6-0e2ef4a729af — public visitor context.
* https://www.liantronics.com/news_view-1010.html — installer describes 55 m external glazing, nominal 12/6 m heights, the LED screens 10 cm behind glass, about 800 m² and 86 million pixels. Does not provide a photometric luminance calibration for the actual date.

CC0 DvTor8303 source2 (2026-04-17; original SHA256 8f8e3f708113c9de77c909881994006e72e2b38debd144df6be52904c4e9aa51) 1200×749 study: upper central screen crop 462,539–600,562 has median RGB 255/255/255 and 96.8% of pixels with all channels ≥250. Lower cyan hall crop 444,574–615,590 median 74/190/235.5; cyan-weighted x 536.9. Water band 430,660–617,745 median 121/180/217; cyan-weighted x 532.9 (near 541.5, far 526.3). This associates the likely emitter and water energy. The source is not calibrated radiance, and the current artwork must not be copied.

## Native audit (pre-reset observations)
Exact V24 preview blob 80293d6244364e7817132389c57a582f9e4b07ea; V3 waterfront source checkpoint 1e95f0e9e252d00e487c7b2abf81e699fba15d48. Native source GLB SHA256 71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef. Conditional source2 camera ENY [316.03034,1.24160,-34.24208], focal 776.832,c=[535,319.5], 1200×749; actual renderer Y=3.2116, reference waterline −3.63. Camera is not independent surveyed geotag.

Existing upper gallery world bounding box x[-501.9507,-501.6079], y13.6–24.6, z[-418.5677,-365.5679]; projected source2 x444.535–658.661,y519.147–568.635. Lower y5.9–11.9, same xz; projected x442.414–659.595,y571.325–602.646. Each is a 24-vertex box with actual gallery shader. Existing material already contributes nonzero emission: upper glass*.68+lit*wfq*1.70, lower factor1.25. Existing authored geometry not to be stretched.

Native source pixel first hits upper 159/238 on hall (79 on original native planting); lower 65/215 on hall (150 original planting). **Caveat:** the selected root planting=1 hides native Dusk planting objects and replaces them with bank planting, so these are NOT selected-scene occlusions. No tree removal inferred.

Native rough-facet reflection trace along source2 cyan band: n276, ideal MAP74, possible206 (3,070 rays over sampled +/-0.04/0.08 slopes; target hits upper239 lower297); near 127/138, far34/92. Red band n156 had ideal or possible MAP0. This supports a spatially localized physically plausible contributor instead of arbitrary global water gain.

## Resume and acceptance
Cloud executor reset at 13:34 UTC before any actual F11 browser capture, losing uncommitted local study files. Numerical observations above were recorded before reset; exact scripts are not recovered. Reproduce the photo crop statistics with the included small script. Restore exact V24/actual selected root V3 files, not a previous east-only test. Use one sequential 720×450 browser page; source2 and native F04 upper-deck floor-probed 1.65 m poses at crossing t25 night and t41 dusk. Keep F09 V2 only, no F10, and exact V3 waterfront plus selected planting/scene flags. Compare direct screen visibility and lower cyan versus photo, then reflected water. If the upper screen already clips do not brighten it. Only if actual evidence warrants a bounded new material, modify just the west-facing two existing gallery panes (night-only). No global water gain, source artwork, movement, geometry, foliage removals or false absolute luminance claims. Day/dusk must be pixel-identical and prior native seam checks unaffected. Do not select any F11 candidate until matched source2, translated night and dusk controls are visually verified.
