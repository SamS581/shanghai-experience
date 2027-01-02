# V85 engineering source illumination denoise review

V83 actual 24-sample raw Cycles light failed visual gate with
very obvious speckle. Reuse existing source-world-aware filter
(radius7; sigma horizontal .42m, vertical .15m, depth .035m):
all samples retain native triangle/material ownership, position,
normal similarity and exact source alpha. No photograph blur or
additional invented measured light. 2,232,591 valid interior
samples; mean linear RGB changes by about 1.7% (not absolute
photometry); alpha exact. Same native geometry and UV2 pins.
Lossless packed texture + source UV archive. New optional trial
uses gain18, legacy mix.35 (rather than gain36 and legacy.10) to
avoid excessive raw highlight amplification and preserve bounded
legacy wash where source still weak. This is an authored review
calibration, not source fixture photometry.

`palaceSurvey=v76&palaceSurveyBake=review&palaceSurveyDenoise=review`
retains original V80 raw option when denoise not set. Actual
same-source proof: tools/verify_act34_v85_survey_denoised.py
--hero-local --proxy --mode dusk --gain 18. No visual or default
claim until comparison inspected.

## Actual scoped visual gate
On restored exact source two fresh native roots at Mid195 pitch4,
1.65m eye, 480×308 dusk, same V79+PCW1 material. Both 1,237,006
triangles/151 draws, mean RGB difference5.6097,32,204 pixels over8,
no browser errors, failed or external requests. The gain18 native
source-space filter eliminates the extreme V83 speckle and produces
more coherent warm bands and less saturated orange surfaces than the
legacy wash. The building is still visibly stylized with dark bare
windows; prefer this corrected lighting direction only for a
follow-up integrated context review. Not a photoreal release claim.
Private actual pair + report archived.
