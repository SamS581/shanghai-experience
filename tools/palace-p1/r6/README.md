# R7 | filtered Huangpu mirror

Optional review entries on the independent Palace branch. No default application changes. See ../river/README.md for the [CC0 DvTor8303 source photograph](https://commons.wikimedia.org/wiki/File:Pudong_skyline_at_night_from_Huangpu_River_20260417_(2).jpg), limits on inferred wave parameters and original R5 model. No photographic texture or synthetic city-light atlas is applied to the river.

## Cost and image evidence

Keep the R5 wave field and its 23 angular samples. Replace four elliptical reads per slope with one bilinear read at level two of the same 1024×512 half-float reflection target. It covers approximately four source texels per axis. The complete mip pyramid costs approximately 1.33 MiB extra GPU storage plus generation on each mirror update. Original mirror and F10 reads explicitly select level zero. Count only the added lobe: 92 to 23 texture instructions. The other shader work and reflected city draw remain. There is no new scene depth target or depth reconstruction.

The comparison uses two existing Bund camera stations nominally 150 m apart at 1.65 m above the eastern preview datum, water phase 4.2, 960×600. R5 sits left and R7 right. Rows are reveal night, south night, reveal dusk and south day. All four left PNGs match the archived R5 candidate PNGs byte for byte. Night off/on/off and daylight controls match exactly. Mean absolute RGB errors across the bottom 240 rows, on an 8-bit scale, were 2.87, 2.72, 0.89 and 0 respectively. A rejected 15-direction trial shifted ripples more (11.11 and 9.94 at night). R7 retains the red and pale columns with some loss of fine sparkle. The lower-band diagnostic includes all pixels, without a fitted mask.

Chromium SwiftShader timing isolates water with the real lights, native camera, frozen mirror and one synchronous pixel read after each draw. The R7 measurements also regenerate the entire pyramid every draw. The R5 measurement reads base level and skips regeneration. Both variants warm up before each block. Eight interleaved blocks per variant, three draws per block. Median block times per draw were 562.6 ms (IQR 482.2–633.7) versus 222.2 ms (197.6–297.4). The harness excludes city redraw, postprocessing and controller. Cold setup times include initialization and are unsuitable for comparison. Neither this result nor the texture count establishes device FPS or full-scene savings. Temporal stability and the cost on mobile GPUs are open.

## Pinned integration

Extract only the matching overlay into a fresh, complete runtime restore. Serve via HTTP on localhost. Follow the generated readme URL. Remove the riverR7=review parameter or return to the stock page for the original path. In the opt-in V89 page, set window.riverR7.value to 0 or 1 and redraw for a comparison. The switch does not free pyramid storage. The stock launch does. The V89 overlay changes only water and uses the original V89 skyline. The eastern comparison includes R2 on both sides. P3 is unrelated and remains registered to V52 only.

| V89 source | SHA-256 prefix of stock bundle | Additive launch |
|---|---|---|
| 0d1cbd5bca6f50b58e27b5a4cf7344e6491edf3b | 58cd9bd3 | v89-r7-58cd9bd3.html |
| 88a2715bf281a018dcb6a2721372963a0934cd2e | bfed2b26 | v89-r7-bfed2b26.html |

The first rebuild matches the archived ferry-cabin runtime. The second includes the subsequent Peace retail hook fix. v89.py refuses different baseline bundles and independently checks Water.js, the preview, the architectural GLB and F09/F10 shaders. The new directional lobe reads the final surface normal, so the native F10 dusk spectrum and F09 wake remain in the chain. The original foam term still runs after reflection. V89's supplied review URL is in boot-only mode. Use the harness for station selection.

## Reproduce

From this directory set DIR to the present source directory. WORK contains native/ (complete disposable V52 restore), v89/ (the newer V89 source restore), prior R5/ proof images and optionally R6/night-reveal-1.png. Both require the pinned slice sources and npm dependencies. Use CHROME with SwiftShader, Python Playwright, NumPy and Pillow. Run v89.py separately with each matching source state for the two additive builds, retaining both generated entries under v89/ for packaging.

```sh
set -e
DIR=$PWD
cd "$WORK"
python "$DIR/build.py" native
(cd native && python "$DIR/review.py" ../R7 && python "$DIR/bench.py" ../R7)
python "$DIR/v89.py" v89
(cd v89 && python "$DIR/verify89.py" ../V89test v89-r7-bfed2b26)
(cd v89 && python "$DIR/verify89.py" ../V89rail v89-r7-bfed2b26 --rail)
python "$DIR/package.py"
```

For the eastern preview use window.filterTrial.select(0) for R5 and select(1) for R7 then call pudongReview.drawPose(...pudongReview.stations.reveal.slice(0,3),89,3,'night',39,4.2). No hardware selection is implied.

## V89 scope

The browser test runs the newer bfed2b26 entry at ferry progress 0.35 with stock scene visibility, native street and vessel assets, the V89 cabin review query and 560×350 SwiftShader. Native connector, terminal and Nanjing audits run before selecting ferry poses. This tests the cabin review resources in their startup states and does not select the upholstery or skylight upgrades. It omits the R2 Pearl change. At this stage the archive-matching 58cd9bd3 build is independently rebuilt and pinned but has no separate browser run.

The lower-cost shader is opt-in. For the deck comparisons the left side uses the original V89 water calculation within the instrumented bundle, including F09 and dusk F10. Right enables R7. The mirror pyramid remains allocated on both sides, so these frames compare appearance only. The stock V89 entry remains untouched. The first two rows show the opposite rail, the last two show the initial cross-cabin view where the river is largely occluded. Camera bearing and deck position are held fixed within each pair. A full night off/on/off cycle is used at each station. At both times the wake is active and the native dusk-only spectrum is checked. These absolute views and the V52 R5/R7 comparison address different questions.

Both V89 full-scene stations passed at 560×350, 1.65 m. The opposite rail shows better connected gold, red and cool reflection columns at night, with somewhat reduced local wave and wake contrast at dusk. The thin segmented vertical line on the left side of the dusk sky is present in the control as well. The nighttime sky remains dark. The trial makes no change to these issues. Separate night restores match exactly. The 3,672 connector probes, 1,641 terminal probes and 162 Nanjing supports passed at startup. Manual navigation, hardware cost and temporal stability remain untested.
