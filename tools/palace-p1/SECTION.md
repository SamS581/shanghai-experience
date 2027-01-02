# Palace P3 • connected Nanjing Road storefronts

Optional V52 review entry with the P2 Blender bay, five adjoining display interiors and the principal lower door assembly. The run covers about 37.6 m from the first case jamb through the portal. Original masonry, upper windows, adjoining brass grilles, three display divisions, glass, V41 signs, radial fanlight, canopy and stone step remain. No Peace Hotel changes.

## Evidence

* [Snøhetta Nanjing Road](https://www.snohetta.com/projects/shanghai-nanjing-road-east-extension) N11/N12 (Studio SZ, Justin Szeremeta) and N14 inform the rectangular rhythm and canopy. See docs/PALACE-RETAIL-V41.md and reference/nanjing-hotel-approach-hn1.json for source links, observations and rectification limits. Reference only. [Swatch Art Peace Hotel](https://www.swatch-art-peace-hotel.com/en/building) provides operator context. No new identity, product claims, signage or photographic pixels.
* On edge 27 retain HN1's 240/1500 P2 reference. Successive centers use 365, 493, 615, 744, 865 and the portal at 960. These are approximate rectification coordinates. Heights and widths follow the pinned model. The 4.6 m arch retains its original head and 0.18 m threshold.
* Exhibition panels, reeded linings, oversized timepiece studies, closed double doors, sidelights, rails and fittings are interpretations. No measured interiors or hardware survey. Lighting is authored emissive fill under native illumination. New cases use batched procedural geometry and the existing environment. P2 uses the previous compressed GLB.
* Doors are closed. Geometry sits behind the exterior wall plane. Existing support and collision data stay in force. The route gate covers sampled guide positions and translated review points. It does not exercise manual input or entry to the building.

## Private review

Extract PalaceP3-overlay.zip into a fresh V52 restore per NATIVE.md at 8cbd437e0a03edcb47f763af3f6d57a98a014f50. Keep all V52 asset dependencies. Follow palace-p3/review.txt via localhost. The palaceP2=1 query is intentional on palace-p3.html. The shared palace-p2/insert.glb must match SHA-256 2f62b2ba0ea8a0ee21a8d8c46cc36f44fc078af428b579cbb8303b6098e5c6dd. Skip extracting this member when already present and identical. Use the original V52 entry for standalone rollback. In the P3 review API, window.p2.set(false) restores original geometry and hides the combined group. Reselect the station to redraw.

## Rebuild

From this directory use the pinned environment in NATIVE.md. Restore private/insert.glb from the P2 source archive or rebuild via shop-depth.py and insert.mjs. Use a disposable, complete V52 source/runtime copy at ROOT. Set CHROME to a Chromium executable with SwiftShader available. The review used @sparticuz/chromium 133.

```sh
set -e
python integrate.py "$ROOT"
python build-section.py "$ROOT"
DIR=$PWD
(
 cd "$ROOT"
 node section-test.mjs > "$DIR/private/P3test.log"
 python "$DIR/section-proof.py" "$DIR/private/P3old" --west
 python "$DIR/section-proof.py" "$DIR/private/P3new" --west --insert
 node section-route.mjs "$DIR/private/P3new/audit.json" > "$DIR/private/P3route.log"
)
python section-compare.py private/P3old private/P3new
python section-pack.py "$ROOT"
```

The sheet compares V52 left to combined P3 right. Each time of day includes an oblique retail position, a mid-distance run and the entrance. West mode retains V52 west geometry, ground, axis lights, sky and scene lights after native checks. For later full geometry, run section-proof.py from ROOT to a fresh absolute output path with --insert --paired and omit --west. No port to newer roots or GPU performance is implied.

## Geometry gate

The native west factory reports 1,304,680 source triangles. P2 plus this section replace 10,904. The other 1,293,776 remain unchanged. Restored source attribute SHA-256 is 487525ca636cdab4bef8c31ec317c707ceefa12a9d74513910351ca0d4b789f2. Three horizontal samples on each of the six new openings check the native glazing and physical layer behind it. The wall, glazing, case and door depths are bounded relative to the original backing. These checks apply to the pinned factory and do not certify arbitrary later scene revisions.

The first P3 pass improves case legibility and differentiates the entrance at all three positions. Its pale cabinet backs have too little falloff, and the entrance linings read as stripes. Retained as a comparison. The V52 scope still has dark reveal joints, muted glazing and no local probe. At 740×480 the restoration of the first dusk frame is byte-identical to the independent original boot. The guide walk covered 86.4 m with no blocked moves. The 76 sampled guide positions had at least 14.12 m clearance to the plane. These are scoped visual results only.

## P3L local illumination trial

P3L uses seven samples per case strip, a finite source radius, normal response, edge attenuation and a contact approximation within the newly inserted meshes. The source strengths are relative. No shadow rays, city lighting changes or new probes. The reduced panel brightness improves separation at the upper edges, but darkens the pull hardware and some displays. Fine reeding still aliases at mid distance. This remains a review option. For the brighter first pass use commit 05c53b773e7050e6aa6041470dde8c3b88bfeda8. Use separate V52 copies for the two overlays because they target the same entry. P3L packaging uses the same commands and adds L to the archive and sheet filenames after generation.
