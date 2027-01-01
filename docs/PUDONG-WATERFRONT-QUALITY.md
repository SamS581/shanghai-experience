# Convention Centre and Museum of Art Pudong — physical waterfront replacement V3

**Status: optional quality trial, not selected in the main route.** All source photos remain reference / compiled chart inputs. No public binary or raw photograph is committed. This trial was undertaken after examining current 2026 photos of the waterfront, not merely to improve an abstract error metric.

## Evidentiary limits and source register

* [OpenStreetMap way 40778072](https://www.openstreetmap.org/way/40778072) (Shanghai International Convention Centre, ODbL) and [way 803292747](https://www.openstreetmap.org/way/803292747) (MAP, ODbL) are preserved in the existing metric frame. Their map geometry is not a surveyed elevation; the fitted two globe footprints/radii are 25.712 m and 21.1915 m. Globe centre heights (22.0 m and 21.7 m), truncated lower height (10.4 m), hall roof (~32 m), podium elevations and façade bays are authored interpretations. No building interior or exact post-2021 map survey is claimed.
* [Pudong district's Convention Centre description](https://english.pudong.gov.cn/2017-07/19/c_84708.htm) confirms facility identity, historic completion and function. The low curved arch-window building, two map-glass globes with stacked base ribbons and pale projecting cornices are unmistakable in the 2026 CC0 photograph. The hall arch top, intermediate transoms, deep window recesses, narrow cream columns and stacked base bands are now real geometry, not a generic facade shader.
* [MAP owner, Mirror Halls](https://museumofartpd.org.cn/en/mediadetail?id=86), [second-floor bridge/galleries](https://museumofartpd.org.cn/en/mediadetail?id=87): the long halls are 53 m by 5.2 m, 6 m and 11 m high respectively. The bridge is documented as 53 m long, but its exact endpoints and deck elevation are not independently recovered, so it is **not** instantiated in this trial. [Jean Nouvel project page](https://www.jeannouvel.com/en/projects/shanghai-pudong-art-museum/) describes the white volume, granite and reflective galleries; [lighting designer](https://lobsintl.com/project/museum-of-art-pudong-map/) describes restrained architectural graphic light and white granite. Complete western wall, clipped footprint-derived rear body, solid pale granite slabs and side galleries replace the old thin facade proxy; the exhibition display is a neutral procedural illumination and no artwork or museum logo is reproduced.
* Day and night images: [Pudong Skyline from The Bund 20260417](https://commons.wikimedia.org/wiki/File:Pudong_Skyline_from_The_Bund_20260417.jpg) and [Pudong skyline at night from Huangpu River 20260417 (2)](https://commons.wikimedia.org/wiki/File:Pudong_skyline_at_night_from_Huangpu_River_20260417_(2).jpg), both **DvTor8303, CC0**. Day native 8192×3645 and night native 8192×5114. Prior source camera calibration is conditional, geotag-anchored, and not a survey (unknown exact entrance elevation, cropping and lens). Rounded manually fit source globe silhouettes are converted into fixed object-space orthographic colour charts; obscured pixels and silhouette rims are excluded. These photos are **training/reference**, not independent holdout measurements of the charted surfaces. They preserve actual continents, glazing grid and lit floor appearance. The revised sphere is a continuous volume with genuine translated parallax and water reflection; the chart does not face the viewer or switch by camera heading. Unobserved sections of sphere remain analytically shaded with a gradual visibility feather, not claimed photographic reconstruction. North globe night colour outside available data remains authored. Source colour contains baked capture lighting; dusk mode blends into night, not physically relit photographic radiance.

## The exact duplicate obstruction

Actual loaded native asset `pudong-architectural-heroes-meshopt.glb`, SHA-256 `71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef`, contains original lower-bank surfaces underneath the old optionally added river-hero volumes. Read-only browser inspection of native world-space triangles:

| Primitive | Original triangles | Wholly inside intended OSM footprint | Partial crossings | Retained |
|---|---:|---:|---:|---:|
| Convention stone | 101 | 101 | 0 | 0 |
| Northern bank observed surfaces | 15578 | 15556 | 0 | 22 |
| Museum framed river window | 2 | 2 | 0 | 0 |
| Museum pale stone | 44 | 44 | 0 | 0 |

No shared distant roof triangle belongs to either exact footprint. The new implementation validates **all** expected native counts/inside-ring membership before changing visibility/index buffers. The 22 unrelated Northern bank triangles retain their exact original vertex indices and attributes; unrelated native materials and their geometry are not modified. The previous optional `riverhero2` overlay is not generated with the new candidate. The existing independent stale-context suppression remains separate. Unit test includes injected mismatch and verifies fail-closed atomic validation.

## Restore and run

Restore the standard private native asset, prior private texture/charts and conditional source-pose packs as in the repository's existing restore instructions. Restore `pudong-waterfront-globes-v3.png` to `private-assets/` from the private artifact store, or regenerate exactly:

```bash
python tools/build_waterfront_globe_atlas.py \
  --day /path/to/2026-day.jpg --night /path/to/2026-night2.jpg \
  --out private-assets
sha256sum private-assets/pudong-waterfront-globes-v3.png
# 61b45f1b6680b65d104941201859c5479ec3b8e3100038e2a41c461f16d15322 (1,296,967 bytes)
node pudong-waterfront-quality.test.mjs
./node_modules/.bin/esbuild pudong-preview.js --bundle --format=esm --outfile=dist/pudong-preview.js
python tools/compare_pudong_waterfront_quality.py --out review/pudong-waterfront-v3 \
    --day-pose /path/to/geotagged-day-audit.json \
    --night-pose /path/to/source-pose-study-v3-report.json
```

Source chart SHA and per-chart manual extraction coordinates are public-safe in `reference/pudong-waterfront-globes-v3.json`; source photo hashes are enforced at build time. Chart output is 1024² RGBA, source alpha coverage per tile 28.1%, 57.8%, 52.3%; the fourth tile is empty. Source images are not attached.

The optional diagnostic `waterfrontquality=1` uses identical prior skyline, lighting, bank planting, water and stale-context options, except the convention/MAP replacement. Test actual 1.65 m translated poses and the two conditional source poses; screenshot comparisons are visual review material, not proof of final photorealism. No main-route selection yet.

## V3 actual WebGL verification

Five identical-view comparisons passed in the full private diagnostic, both baseline and V3 (10 actual framebuffer captures, no browser/console errors, failed fetches or external requests). Candidate geometry is 41,120 triangles and 15 draw calls before renderer reflection passes. All scope targets passed as specified. In the 1.65 m river inspection, the older brown block that occluded the south globe is now gone; the real spherical chart reveals its green/blue glass and horizontal banding. The museum's previously generic grey/brown checker facade is replaced by identifiable, solid white granite. The north sphere is partly occluded by the hall as in the actual geometry, although the day-chart validity edge is still visible at some angles. Night source chart and the museum screen are slightly too bright in the strongest night exposure; the pink convention light wash is too uniform. Generic right-side lower-bank structures and the actual ventilation-tower volume still remain a prominent discrepancy. Realism is significantly improved in this scoped frontage, but **not** release quality; candidate remains optional.

| View | Pixels changed >8/255 (full frame including reflections) |
|---|---:|
| reveal-dusk, 1.65m | 7.47% |
| translated river-inspect dusk, 1.65m | 34.46% |
| translated night, 1.65m | 55.85% |
| conditional day source pose | 4.85% |
| conditional night2 source pose | 38.10% |

These are before/after differences, **not** accuracy improvements by percentage. The images must be inspected. All 10 actual views and report are in the private proof package `Pudong-waterfront-quality-v3-proofs.zip`, SHA-256 `f86d977db1ec34bbbcd191e1fc642722edffa4efdacc6564b662d58df5712e35`, 5,779,118 bytes. The separately restored chart is verified in Drive by SHA. Next priority is a source-supported replacement for the previously suppressed too-high 2016 proxy, which aligns with photographs of the re-clad tunnel ventilation tower and sign volume; do not restore the generic 74m box.
