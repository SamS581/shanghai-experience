# F05 west terminal entry geometry review V1 — native gated, no browser

## Research evidence and architectural decision
The old model's six rectangular bulky gate cabinets and four straight rail
bars were visibly implausible. The following photos establish the actual
terminal's external queue system and material palette. No photo pixels
are used as textures or copied into this repository.

- Shanghai municipal Foreign Affairs Office, 2026-10-30, operator-backed
  report sourced from Shanghai Jiushi, Labour Observer, Shanghai Transport:
  https://wsb.sh.gov.cn/ywdt/gzjx/20261030/4474e7f71aea4539b2ad77d866c7bde8.html
  Photo 2, https://wsb.sh.gov.cn/cmsres/f6/f609c4bf9f034082805a8f70e2a555bf/c81e728d9d4c2f636f067f89cc14862c.jpg :
  tubular stainless queue loops with rounded U top and a single mid-rail,
  metal circular shoes; dark glossy stone facing, glazing and pale square
  paving strips. Soffit is narrow grey metal strips with subdued circular
  fixtures. Actual TICKETS+ service station is a cream/red rounded frame
  with broad two-device recess, not a red freestanding ticket cabinet;
  the October 2026 deployment chronology is corroborated by the university.
  Photo 3 shows a tall rectangular advertising kiosk at left, a tilted
  payment monitor at right and a small lower card terminal:
  https://wsb.sh.gov.cn/cmsres/ea/eac3502b5301477f926d5d4ee652cfed/eccbc87e4b5ce2fe28308fd9f2a7baf3.jpg
- Shanghai Transport Commission city portal, 2026-02-06, joint activity
  with ferry operator at Jinling East Road terminal:
  https://www.shanghai.gov.cn/nw18454/20260209/8c2e2a3670c04c708860a142761bef5f.html?siteId=1
  Photo 2, https://www.shanghai.gov.cn/cmsres/18/1800944aee5e452cadd416d0a137560e/c81e728d9d4c2f636f067f89cc14862c.jpg ,
  shows stainless rounded top rail, circular floor flanges, swing gate
  stop badge (red circle with white horizontal bar on white plaque), and
  dark vertical glossy stone cladding. It also confirms damp paving and
  ceiling light appearance.
- 2022 Jinling entrance photo by 钉钉, CC BY-SA 4.0, via Shanghai Story Map:
  https://shanghaistorymap.com/zh-hant/plan/crossing-the-huangpu/
  https://img.shanghaistorymap.com/g-064/ph-12923-ac96c866-1600.webp :
  visible narrow stainless hinged tubular barriers with stop badges and
  compact dark reader equipment behind them. Existing oversized solid
  cabinets and broad opaque gate leaves are unsupported.
- Shanghai Normal University developer reference 2026-10-16:
  https://xw.shnu.edu.cn/1b/02/c23061a858882/page.htm .
  Confirms the October deployed TICKETS+ terminal, separate card-payment
  kiosk, multilingual service, including public ferry operations at both
  piers. The 2026 kiosk should be modeled separately from the older
  terminal geometry after actual placement is localized.

## Candidate, tested and reversible
Exact source commit 7d947be316fffeb4e9d88257c05543cd63be4319.
Seven original merged material meshes hashed, original railing and gate
primitive triangles reconstructed exactly from the source with ordered
six-decimal vertex keys; all 20,328 target triangles found, no unmatched
targets. Every retained non-target attribute is copied byte-for-byte, and
the original geometry reference restores exactly. New 24,256 triangles
(+3,928), seven candidate material draws; the original green material no
longer submits triangles. Native floor support stays identical for 1,749
probes (12 pre-existing misses at absent vessel connection). 255
horizontal open-lane rays cleared the replacement geometry at 0.05m
lateral / 0.1m height steps. Thirty source-floor ray contacts support
post flanges: actual local base levels -0.294 to 0m (original forecourt
has an inferred slope). Rails follow this support, narrow upper and
middle rails, circular metal floor shoes, bounded rounded-corner curves
without spline overshoot. Compact steel readers occupy a subset of old
gate cabinet volumes; closed lane badges and tubular swing geometry
retain original lane positions, center lane is open. Finishes are
authored physical metal/rubber/plastic, not calibrated BRDF or exact
manufacturer models. Real source photographs do not resolve exact
reader electronics, rail placement dimensions, or material roughness.

Run `node terminal-gates-native-v1.test.mjs` after restoring the native
F05/F03 source dependencies. `installF05GateReview(term,{sourcePin})`
returns a togglable optional candidate, not installed by default.
Potential interaction with canopy V3's exact geometry source pin:
install canopy V3 before toggling this gate geometry. No full-source
adapter or actual visual proof yet. No promotion without source-matched
eye-height A/B, especially close gates, under the canopy and around the
queue corners. Kiosk and ceramic/stone facing still need a separate
source-true authoring pass; do not simply dress old geometry with noise.
