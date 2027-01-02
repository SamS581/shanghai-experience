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
