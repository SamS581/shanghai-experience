# Act 3 western bank near-field V6: clean stone, planted edge, optional capture-era plaza feature

**Status:** source-supported experimental context. V5 verified four matched translated pairs, 20 tests after new opt-in test, but synthetic-scene appearance remains. V6 retains the fitted central seat and actual tree placement; this pass addresses the visibly stretched edge and empty southern lower plaza. Never modify production/main or claim current-city accuracy without further independent validation.

## Source and geometry

### Physical seating/planting edge
- Central V5 seating position/height remains the prior 86 m source-constrained profile. V6 fixes stretched V5 UVs with separately metric top and front charts. Real 25 mm geometric bevel; nominal 1.2 m slab segments with 7 mm joints are construction analogues, not measured slab joins.
- Actual native 2K [Poly Haven granite tile 04](https://polyhaven.com/a/granite_tile_04) CC0 registered color/normal/roughness maps. Exact provider MD5 and SHA-256 verified. Crop one clean interior stone patch at matching native pixels; subtly blend 12-pixel borders to avoid repeated hard seams, retain physical grain. No whole facade or photograph stretched onto the edge.
- Southern imagery shows a continuous green planting ribbon and seating coping adjacent to the lower plaza. V6 adds an explicitly inferred 97 m hedge/stone edge proxy following the conservative upper walkway boundary, with fitted central stone section morphology and separate ground-contact soil. No new surveyed southern cross section. Preserve the upper promenade and root river rail; integrate only after actual upper deck boundary and clearance testing. Approximate transverse dark-granite stripe rhythm is based on visual source appearance, not an exact stripe measurement. Preliminary V6 image exposed excessive light stripes; final V6 uses a darker native metric grain material.
- V6 remains an optional diagnostic; the true southern upper edge, staircase connections, ramp geometry and planted boundary still need root integration clearance.

### Capture-era plaza installation (opt-in only)
The earlier project's 2026 pedestrian source network is documented as **20 November 2026** in [the earlier project source register](https://github.com/SamS581/shanghai-bund/blob/7779f081e4645951c10266661a2bc94a26ea6607/docs/REALISM_STATUS.md). The recovered CP588 installation manifest contains calibrated source IDs/views but not individual EXIF/time; the illuminated object was observed in that recovered capture-era set. We have **not** verified present-day (January 2027) permanence or accurate current operating/lighting conditions. It is not in the default integration API; `addCapturedPlazaFeature(scene, data, profile, {enabled:true})` explicitly opts into the capture-era visualization. Diagnostic variant 6 explicitly enables it by default and `&installation=0` disables it. No exact logo/design details, source persons, or copyrighted photographic decal.

Private read-only CP587/588 original data:
- Top center EN(14.7935935,209.6172848), old Y=-0.4277937 m, radius 3.64072194 m; lower old Y=-1.55843152 m, radius 3.51985099 m. Two actual fitted tilted circumferences from four training source views; top training median 1.395 px, one reserved geometry view median 4.160 px (not independent full evaluation). Exact analytic min rim separation 0.3469194 m; analytic check is recomputed at runtime and rejects inconsistent metadata.
- Sparse surround 647 depth points, 133 corroborated voxel centers, median support 2; only six angular bins have qualified support. Smooth inferred white sweep with approximate radial/top-height continuation behind the feature. Physical metal bowl, ring, support, low approach steps, cladding, emission and local point light. No exact unobserved artwork/materials claim.
- Conservative 8.3 m-bounding-radius feature stays 21.074 m west of the V6 **provisional** walk edge across 101 sampled stations; this is a source-consistent local estimate, not the root's final route.
- The previous project reported 12.37% reduction in a 405-pixel source installation mask in one actual old held-out comparison, not a new-image score or current architecture proof. V6's own independent native browser comparisons are judged visually.

## Restore and validation

Private source package `act3-heritage-v6-source-controls.zip` contains source exact numerical data and native original CC0 maps only, no raw capture photos; `act3-heritage-v6-seat-materials.zip` contains the converted interior material. Restore over V3 and V5 texture/control packs, then:
```bash
unzip act3-heritage-v6-source-controls.zip -d private
unzip act3-heritage-v6-seat-materials.zip -d private
# optional regenerate using exact original archive already in owner-private store
python scripts/heritage-plaza-controls.py
python scripts/heritage-seating-materials.py
npm test
npx esbuild heritage-preview.js --bundle --outfile=dist/heritage.js
python scripts/heritage-render-v4.py --browser /tmp/chromium --variants 5 6
```

Source archive CP587–588 remains private. The manifest in Shanghai Experience supplies exact source/compiled artifact checksums. No Drive IDs or private capture bytes in Git.
- 20 tests include the old terrain/edge checks, actual analytic rim separation and optional-disabled test.
- Initial V6 central actual native matched view verified cleaner physical seat grain, but blue-gray stripe was too bright. Saved the initial proof explicitly; after cloud reconnect, corrected that issue rather than select the first image. Final full-frame proof under separate check, no main integration.
- The artistic quality gate is full city-facing 1.65 m translated views from central and southern promenade. Current architecture, sparse foliage/far traffic and people are still synthetic and cannot be claimed lifelike.
