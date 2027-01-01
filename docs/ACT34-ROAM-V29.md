# V29 · Observed clear-dusk angular sky and depth-masked bloom

V28 actual rail scope passed six native 640×410 framebuffers at 1.65 m
(two dusk poses, one day per version) with zero errors/failed/external
requests, 3,672 connector + 1,641 terminal + 162 Nanjing probes. The
six-bar, slanted black supports and dark cap look closer to the observed
Bund than the prior generic silver rails. Stone is still too simple,
lamp glare is intense and the sky/water scope excludes both city banks.
Keep the optional `rail=v28` feature, not a finished scene claim.

## Sky data and decision

Six prior locally calibrated training panoramas (andreymaznyak, Mapillary
CC BY-SA 4.0, 20 Nov 2026; prior modified CP168 derivatives) and four
locally reserved panoramas form a new split; original global holdouts
were excluded. Conservative frozen skyline-angle bounds and robust local
colour agreement yielded 3,477 angular training samples. The model
contains 16 RGB basis coefficients, not a photo texture. Reference
display-RGB mean absolute error across the four reserve views is
3.85/3.39/3.65/2.60 compared to 40.89/41.43/40.92/42.48 with the prior
overcast texture. Different weather, not an equivalent-condition
performance comparison. Near-horizon below the masked region is
extrapolated; no solar disk, radiometry or city appearance in this fit.

The runtime evaluates the numeric angular model and converts display
sRGB to linear. It inverts the exact pinned Three ACES matrices + rational
fit for the OutputPass exposure (1.08 dusk). A sky with calibrated LDR
appearance is not a bright emissive object. The initial corrected sky
was washed out by the existing bloom threshold in the west. V29 attaches
one depth texture to each composer buffer, excludes far-depth background
pixels from the bloom bright pass, and retains geometry bloom including
glow spilling across the sky. No extra scene pass. This remains an
optional `observedsky=v29&infiniteSky=1` clear-weather experiment; do not
imply all authored post-rain weather should be clear.

## Actual scoped GPU framebuffer proof

19 native browser sky/shader views, zero browser errors. At 36° elevation
and bearings 20/90/240/300°, prior sky center error versus numeric target
31.72/35.69/34.82/32.20 RGB levels; unmasked fitted sky 3.12/.47/23.46/21.50;
depth-excluded sky .065/.124/.024/.071. These are framebuffer calibration
against fit prediction, not image reconstruction accuracy or full-scene
quality. Infinite sky translated 80 m is byte-identical. With an actual
emissive 3D sphere, enabled masked bloom changes 3,742 pixels by >5 levels
relative to disabled bloom, confirming geometry glow survives. In actual
comparisons the directional clear dusk has a richer blue-to-warm horizon
without global bloom washout. Clear sky remains simple; no clouds or
verified physical lighting adaptation. Full combined city visual check
and performance measurement pending. V15 is still the verified complete
walk baseline, main unchanged.

## Recovery
`node_modules/.bin/esbuild act34-roam-v29.js --bundle --format=esm --outfile=dist/act34-roam-v29.js`
then `python tools/pack_act34_roam_v29.py /tmp/Act34RoamV29.zip`.
Existing V28 private asset set; new numeric reference embedded by bundler.
For sky-only actual proof bundle the sky-observed-v29-review entry likewise,
then `python tools/verify_observed_bluehour_v29.py --out private-review/v29-sky/actual`.
Preserve actual source references, compiled runtime, 19 renders, comparison,
and checksummed manifests in owner-private Shanghai Experience Drive.

## Actual joined river-edge diagnostic

Four actual root V28/V29 native 1.65m frames, two translated positions at
bearings 65° and 240°, elevations 16° and 20°, with both city banks and
actors excluded identically. 232,517 submitted tris / 49 draw calls
every frame, 3,672 connector + 1,641 terminal native probes unchanged,
no browser errors, failed or external requests. The clear dusk sky now
also reflects in the actual native river; the east sky is convincing as
an appearance study, but the extrapolated low western sky is excessively
yellow/bright and its reflected spill is unrealistic. Do not select
V29 as global/default. Next limit extrapolation using independently
observed low sky color bounds by bearing and test the actual skyline
in both directions. Keep previous overcast and V15 stable fallback.
