# Blue-hour local physical glazing study (2027-01-01)

Sources:
- Gensler architectural project: https://www.gensler.com/projects/shanghai-tower
  confirms the double-skin spiraling facade. The published CTBUH project
  study https://global.ctbuh.org/resources/papers/download/278-shanghai-tower-re-thinking-the-vertical-city.pdf
  discusses the nine vertical zones and sky lobbies. Preserve inherited
  144-panel surface and authored approximate band heights (not surveyed).
- Lloyd Tudor, 10 February 2024 dusk skyline, CC BY-SA 4.0
  https://commons.wikimedia.org/wiki/File:Pudong_skyline_at_dusk.jpg
  numerical color samples only, no source image embedded.
- DvTor8303, Shanghai Tower at dusk, 18 April 2026 18:39:38 camera clock,
  CC0, Century Avenue 31.235456,121.511828
  https://commons.wikimedia.org/wiki/File:Shanghai_Tower_at_dusk_20260418.jpg .
  Original 717,721 bytes SHA256
  1f3a3a73128fd37940ed70e969723ce64f230d63246a8b2be6f59fa2c0c0c17e.
  This separate close camera supports the broader dark mechanical rings,
  floor rows and localized interior warm illumination in the physical
  double-skin envelope; not used as a texture or an exact surveyed
  radiometric reference, and its opposite angle/time differ.
- 2026 DvTor8303 CC0 overcast skyline: https://commons.wikimedia.org/wiki/File:Pudong_Skyline_from_The_Bund_20260417.jpg
  (GPS 31.241489,121.486131). 3,968,408 bytes SHA256
  e42bd635f209f143c0f0d1e8cf6a9ea0d9f219a87b5614733f74a18fca7d53eb.
  Independent geometry audit in preparation; no use in the dusk shader.

The existing shader produces an overly dark monolithic tower with sparse
neon-speckled noise before the later night show. V2 couples a smooth
world-space glass reflectance to actual model normals, wider dark
mechanical zone breaks, restrained floor line response, warm pockets of
interior light and the existing structural grid. The Pearl column is
subdued concrete and clearer recessed aperture, SWFC broad warm/cool
reflective normal term, Jin Mao subdued steel ledges. This is modeled
appearance, not a reconstruction of actual light schedules. The shader
only runs in blue hour; retain exact previous day and night.

Three controlled 960×600 actual views exhibit 2.86%, 2.74%, 4.48% of frame
pixels changed by >8/255, respectively (not reference error). Day and
night control frames are exactly equal. No browser errors, requests
failed or outside network. The Shanghai Tower becomes more recognizable;
a manually placed narrow interior stripe moves from RGB median
20/31/44.5 to 62/72/86 compared with reference median 57/70/81;
the sample is approximate and view/light differences remain.
Visually the candidate remains computer-generated, particularly other
large blocks, low shore, atmosphere, and water. This is an optional
candidate and does not change any default tour. Use
`pudong-blueglass-v2.html?meshopt&architecture&context&nightpanels&riverheroes&atmosphere&planting&ifcpanels&projectedcharts&multicharts&skyfit&waterstudy&daybalance&bluehour&cfic=1&contextarchitecture=1&riverchop&riverhero2&banklife=1&blueglass=1`.
Bundle with `npx esbuild pudong-preview.js --bundle --format=esm --minify --outfile=dist/pudong-blueglass-v2.js`;
reproduce using `tools/compare_pudong_blueglass_v2.py`. Real trial
references and full proofs remain owner-private in matching manifest.
