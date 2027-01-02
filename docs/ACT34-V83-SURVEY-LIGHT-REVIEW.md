# V83 actual engineering illumination review

V80 physically calculated diffuse light bake now binds to the exact
V76 engineering source (93,136 native triangles and source UV2);
V79 metric material UV3, PCW1 contrast/normal/color and existing
architectural source remain independent. Native combined shader
chain tested with verified source geometry. Actual bake texture and
UV byte count + SHA checked before use, no stale old V2 atlas accepted.
Optional `palaceSurvey=v76&palaceSurveyBake=review&palaceBrick=review&palaceSurveyCream=review&surveyWarm=review`.
Existing V42/V75 old geometry V2 review still works only on its
original source; new V83 does not change default. Actual source
bake is optional, default disabled. Review enables 36 normalized
gain, not measured lumens. Use actual pair
`tools/verify_act34_v83_survey_light.py --out ... --hero-local --proxy --mode dusk`.
Both pages use same exact metric material and warm PCW1;
only actual engineering source bake toggles. No visual improvement
or frozen production choice before actual inspection.
