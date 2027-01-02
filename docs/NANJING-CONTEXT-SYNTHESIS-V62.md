# V62 – source-specific westward street context review

The native V61 review closed the distant vanishing point but the generic
nearest blocks still dominate most pixels. V62 integrates independent
source-specific replacements into the same actual street without changing
walk boundaries, prior material review settings, or default release.
Controls: `westFacades=review&westTerminus=review&inland=review`.
The original footprints 1196676110 and 380339984 are isolated from the
original context's material batches and hidden only while the matching
source replacements are visible. All other original context stays.
The three additions at the west terminus and 12 inland blocks use the
same WGS84-derived local frame; their printed dimensions are mapped or
reference-conditioned, not surveyed. The New One building receives its
specific curved facade/billboard geometry, not an invented brand logo.
The review preserves current walking route length; inland diagnostic
view is not a new walkable stop.

Independent source milestones:
- No98/Huiluo facade geometry: ca21c957998a8d6dc17a7f9263862826635d16af;
  42,436 triangles/33 draws, 192 recessed glazing rays pass. Optional
  mineral map uses existing mineral scan and physical 1.53m UV scale.
- West terminus: 1602ae4f102c0ea2412f8b341c0c5b291bb9cc6c;
  exact footprints, 246,880 triangles/20 batches. No201 tower height
  126m sourced from official municipal/architect evidence.
- V61 inland four named heritage and eight mapped rear buildings:
  149,549 triangles/77 building/material batches. Original geographic
  nearby street-width/elevation maintained along the continuation.
- V61 street life, optional `approachPeople=v61`:
  130df7894e27fc324631bf6c145d2f115ff52f11.
  Reuses exact 12 source actor GLBs; 12 additional far actors,
  grounded onto new actual native mapped floor, 5,121 unique route
  samples and 71 independent Three native floor rays. 156 pose tests,
  4.6–7.93mm contact clearance; bounded source identity and animation
  reuse. Additional far actor cost 39 max draws / 96,962 triangles,
  shared already fetched source assets. Neither actors nor western
  context changes the user's walking bounds; far actors need actual
  review before they become default.
  
Actual full-root comparison: `tools/verify_act34_v62_context_synthesis.py`.
Use the same material states, toggle exact original/new facade visibility,
and require exact OFF→ON→OFF restoration. Browser tests (SwiftShader)
are visual evidence, not hardware performance. No default changes;
Visual selection remains pending actual full-scene outcome.
