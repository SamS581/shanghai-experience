# V88 local street-canyon wall-only review
V86 mapped diffuse field actual local visual gate revealed a
pink cast over the existing planar wet-stone paving, inconsistent
with N13 source blue-gray pavement. Preserve exact prior paving
rather than make a blanket global exposure or tint change.
Add a bounded independently adjustable source floor amount
to the existing native shader surface mask (upward-facing normals
fade out when amount0); no source asset, field coefficients,
geometry, direct light, sky or specular changes. Existing UCF1
default review is retained when floor=1. Try gain1.1, legacy
fraction.5, floor0 for source-bounded wall-only diffuse. CPU native
2 tests verify exact field, source ownership, negative-coordinate
syntax correction and zero-floor uniform. Actual matched visual
gate pending, no default selection.
