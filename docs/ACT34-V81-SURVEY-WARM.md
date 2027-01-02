# V81 engineering Palace source-relative cream correction

V79's actual hero-local day render exposed unacceptable cool blue-gray
masonry, despite useful metric detail. PCW1 compares the local relative
cream/granite chromaticity in source N11 and the actual V79 render;
it explicitly separates the material-relative correction from a
bounded day-only illumination compensation. This is not a calibrated
photometric reflectance measurement or global white balance. The
existing exact V79 native UV3/material source, three CC0 atlas maps,
vertices, normals, and draws are untouched. Native evaluation of all
1,048,576 source texels, shader lifecycle, and nearby source geometry
passed; the candidate preserves luminance for the tint stage, reduces
contrast slightly and softens overpronounced normal modulation.

Integrated as a separate review root with the same V79 geometry and
both source brick/contrast hooks prepared first. Query
`palaceSurvey=v76&palaceBrick=review&palaceSurveyCream=review&surveyWarm=review`.
The review exposes explicit enable and day compensation; both
candidate and control render with metric brick and V79 contrast ON.
See `tools/verify_act34_v81_survey_warm.py` and PCW1 technical note.
No production selection, full scene visual test, or hardware FPS is
claimed before actual visual comparison. V80 engineering lighting
is being prepared separately.

## Actual hero-local daytime review
Two fresh roots with exact V79 engineering geometry and both metric
brick/contrast ON, only PCW1 default .50 compensation changed.
NanjingMid, az195, pitch12, 1.65m eye, 480×308, identical staged
proxy; explicitly local heritage/sky lighting scope, not full scene.
Both 1,236,993 triangles/138 draws; mean RGB difference2.0118/255,
22,968 pixels over8; zero browser errors, failed or external requests.
Actual cream turns from cool blue-gray toward neutral warmer stone;
the source pale white facing tile is still too dark under the
reviewed lighting, while glazed interior remains unrealistic.
Prefer this color direction over V79, no production promotion and
no claim of photorealism. Full matched light/scene evaluation remains.
