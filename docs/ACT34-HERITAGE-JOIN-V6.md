# Act 3–4 actual metric joined diagnostic: V6 near-field experiment

**Independent branch only.** Not the production vertical slice, full tour, or a surveyed/locomotion release. Root and main remain untouched. Compare full-frame native browser images, not metrics alone. The goal is street-to-river context that is spatially coherent and materially improved.

## Exact component provenance and recovery

Base **81a818c93b363b0964f4244dd4da9d0c4dfa5d5a** / Git tree **327d2060eed297eacafe31c47cbe7f446955a239**, includes original joint **d3fd939b959058dcdea8d67bf7d5753ac3fad00d**. Exact base checked out as a new independent Git worktree; no copied mutable root code or new east hero candidate.
- Original western component: V2 **816bd93b6c6ed43305e19b347f44d0aee7134d85**.
- Candidate western component: V6 **1e790ebfd05ea3d738b3a24ccb7d4529a2c9c076**, tree **a17725aedffe69f0829c5f8e893222d80046720e**. Uses exact V6 architecture and source-conditioned street modules as read-only imports.
- Exact same original F01 ferry **fca3e9b339d5412ee35a31cfca286d52fb1267d3**. No F02 or changed deck height; actual 967.4m chord, existing time/service mismatch remains.
- Same three original owner-private east assets: CP1424 GLB, night panels and bank tree components; all SHA checked. East shaders, light settings, atmosphere, selected east geometry, and F01 vessel remain the base code. No newer optional architectural candidate or root under-development night-light changes silently imported.
- `reference/act34-heritage-v6-pins.json` stores these exact pins and six private pack hashes, no private file IDs/links or binary bytes. `tools/restore_act34_heritage_v6.py` restores V2 and V6 component files via exact Git objects in separate ignored directories; restores **only converted material and source geometry control JSON** from the old privately saved packs. No raw photos in runtime. Source morphology, derived control and CC0 materials attribution remains as documented by the exact independent V6 heritage branch. OSM ODbL attribution retained. New joint artifacts remain private.

Recovery from a clean checkout:
```bash
git fetch origin 81a818c93b363b0964f4244dd4da9d0c4dfa5d5a
git fetch origin 816bd93b6c6ed43305e19b347f44d0aee7134d85
git fetch origin 1e790ebfd05ea3d738b3a24ccb7d4529a2c9c076
git fetch origin fca3e9b339d5412ee35a31cfca286d52fb1267d3
npm ci --no-audit --no-fund
python tools/restore_act34_heritage_v6.py --packs /path/to/private-heritage-packs --east-inputs /path/to/frozen-east-inputs
npm test
npx esbuild act34-heritage-v6.js --bundle --format=esm --outfile=dist/act34-heritage-v6.js
python tools/audit_act34_heritage_v6.py --out private-review/act34-heritage-v6-proof --variants baseline v6 --views
```
Original root `act34-joined-preview.html` still uses V2 geometry and old station set. New `act34-heritage-v6.html` defaults to experimental V6, `?west=baseline` reconstructs the frozen original V2 within exactly the same new comparison station harness and east/ferry flags. `?captureEra=1` is an explicit opt-in to a **temporary** observed installation not verified current January 2027; off by default. Local testing only over HTTP, no external map/network calls.

## Physical seams, no duplicate terrain or rail

The V6 standalone source control profiles locally normalize old observed vertical coordinates to new upper deck Y=0; the road/plaza descends up to about 3.8m below deck. This revealed a serious root integration conflict: the root flat land sheet at Y=-0.18 hides that lower surface, and the original rectangular water plane at Y=-3.63 would cover the low plaza. Candidate:
1. Replaces only the original context-land sheet and generic wall inside the exact local V6 modeled footprint, with non-overlapping context extension and boundary sections. The actual component ground owns E[-250,west shore] within S[-246,270], west context owns E[-640,-250] and outside-station bands. Rigid per-building vertical shifts in the local grade only, no facade shear or photographic screen planes.
2. Uses a single existing root mapped-edge granite seawall/rail group on the exact candidate shore from S-246 to S270. The generic context seawall is only outside it; no duplicated rail or second seam directly behind the physical rail. The root shoreline and imported V6 outer row coordinates agree exactly.
3. Clips only the land-covered S[-246,270], E[-640,west shore] polygon out of the **original single water geometry** so the lowered land cannot appear flooded. The water material, animation, lighting, reflection recursion guard, plane transform, river extent and ferry-mid water height remain unchanged. No second water surface.
4. Tapers the source-root grade/edge profile within last 12 m of actual rows before S270. The standalone source control continued to S290 although the finite mapped road rows end S270: do not extrapolate new road or create an abrupt artificial cliff. This excludes one more source-candidate tree near the taper (23 candidate trees, 768 source-supported cover cells, 27 modeled shrubs, 86m fitted ledge, 3 checked emitter anchors, 97m modeled southern hedge). The optional southern seat/edge is inferred cross-section, not a survey.
5. The existing actual west wet ground reflector hides the same root river reflection surface and vice versa, so no recursive rendering. West fixture intensity is controlled with dusk/night mode; no new light affecting east bank.

## First actual native terrain/collision gate

Fixed compared camera path from actual mapped East Nanjing Road pedestrian endpoint EN(-78.1897,-132.59435) to the reveal anchor, then 3m mapped-shore-offset for 160m southing through the curated waterfront pocket. OSM path is a proposal, not current crossing authorization or navigation release; the real ferry pier remains much farther (no folded city or artificial pier teleport). First candidate integrated native audit **passed** with exact source assets and zero browser errors:
- 321 proposed upper path positions; 963 actual center + lateral ±0.6m native floor rays, max 0.015m deviation (paving stripe surfaces). Minimum proposed rail/seat/body clearance 2.5m; mapped building footprints ≥65.678m away.
- 183 native crossing floor probes, 90.7404m geometric crossing line, minimum mapped building footprint clearance 11.387m and max consecutive candidate model floor step 0.17m (curb/grade, not measured curb accessibility). Crossing height -0.13..0.08m. This is a geometric and rendered-floor line, not a real signalized crossings survey.
- 160.1943m shore-offset arc, 250.9347m total geometric proposal. Do not equate distances with final scripted 240m art target or current permission to walk across active roads.
- 15 native context/ground west and end seam probes; maximum height mismatch 0.000098m. Absolute source shoreline map mismatch 0. 12 actual road-grade rays within 0.01165m of modeled profile.
- Actual water absent under lower plaza, and same shader surface at actual river and ferry-mid sample Y=-3.63. One root rail group. Frozen east GLB has no native central deck hit.
- 11 repository tests pass including three seam/grade/water/route tests. Diagnostic only: this is not full user-controllable walking/collision or actual survey confirmation.

Eight actual matched inspection stations will verify complete city-facing and water-facing composition: mapped street approach, actual crossing, reveal east and west, two translated central west-facing views, central east-facing view, and original F01 ferry east at night. Before/after candidate must use the same actual camera and physical eye height; avoid the formerly invalid standalone translated south pose. The compiled joined proof is private; final image quality assessed by eyes separately before any selection. No changes to root/main.

## Final level-road reflector qualification and private replay

V6 standalone excluded all road reflection to avoid floating mirror surfaces over its lowered grade. The joined crosswalk remains on the original level road, so that exclusion would remove this important blue-hour wet-road cue. The final adapter inspects actual V6 asphalt triangles and adds only those with all three vertices at the nominal level asphalt surface (Y=-0.009m ±0.001m) to the same existing reflector's mesh, preserving the original mutual water-reflector recursion guard. **84 of 172** asphalt triangles qualify; all other sloped/lowered road triangles remain unmirrored. Twelve repository tests passed. Final actual browser native audits preserved all previously reported seam, water, rail and crossing values. The package builder `tools/pack_act34_heritage_v6.py` includes exact input pins, checksums for all 80 runtime asset files, and deterministic archive assembly, with no raw photos or heavy artifacts committed. The private verified bundle is `Shanghai-Act34-Heritage-V6-Join.zip`, 19,238,830 bytes, SHA-256 `05c2a67cc59ae0b1d4efa691a8d62f17cf5537216778d2144ac09dd2a1562e03`; its independent private artifact manifest is `Checkpoint-Act34-heritage-join-v6.json` in the project Drive checkpoint folder.

This is a geometry/context correction, not a photorealism selection. The directly observed tree group and coherent planted border, physical stone seating ledge, revised central architecture and lower ground plane make the two translated central west-facing views materially more complete than the flat generic V2 massing. The revised public-space paving reads more coherently, but repetition, empty pedestrian space, homogeneous windows, twilight lighting and simplified foliage remain conspicuously synthetic. Street approach/reveal east preserve the frozen root distant skyline; the original bright/dark building cues are still unfinished. No claims are made about the quality of newer root east lighting. The temporary capture-period installation remains off. The final separate package contains inspection stations, not a complete guided or first-person locomotion release.

Final visual gate: all eight matched V2/V6 pairs completed at 1000×650, same world position, direction and physical 1.65m eye height (position/vessel coordinates matched within 1µm). The two central-west translations changed 33.77% and 35.89% of full-frame pixels by more than eight levels of at least one 8-bit RGB channel; ferry east night is RGB-identical across all pixels. These are change measures, not source-photo accuracy. Both actual extracted-bundle comparison modes passed native floor/seam checks with zero external requests, zero browser errors and zero failed resource loads. `Act34-Heritage-V6-Matched-{1,2}.jpg` show every matched view, and `Act34-Heritage-V6-Matched-Proofs.zip` contains 16 full native images and the two detailed audit records, all privately stored in the project's visual-proof folder. The source branch remains independent; no main promotion.
