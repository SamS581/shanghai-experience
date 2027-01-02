# Ferry 11 twin stair / map-wall evidence gate (ST1)

Base source checkpoint: 45ce2dcb611e01a128719883a815292cd9e60244.
This is a calibrated evidence checkpoint, **not a rebuilt stair or a visual
upgrade claim**. The native F04 longitudinal stair route, F05 terminal
transfer, FM1 museum collision and FR1 ring remain unchanged.

## Physical evidence

The 2024 Shanghai Yangpu official account [article](https://m.thepaper.cn/newsDetail_forward_28137955)
contains the clearest [lower museum stair photo #859](https://imagepphcloud.thepaper.cn/pph/image/314/627/859.jpg).
It shows two mirrored flights rising outward across the image, with pale
metal handrails and skirt panels, grey treads and short inward-facing
bench extensions. A tall central red-and-gold route map reaches the
ceiling; two glossy red floor bands frame a broad pale center aisle.
The map is a backlit-looking illustrated wall, not a window or
unobstructed passage. The exact historic map artwork is not licensed
for copying into scene assets.

The [museum photo #851](https://imagepphcloud.thepaper.cn/pph/image/314/627/851.jpg)
corroborates the bright continuous longitudinal lower ceiling, red museum
panels and material palette, but does not show the stair endpoints.
The [exterior #852](https://imagepphcloud.thepaper.cn/pph/image/314/627/852.jpg)
shows the upper aft ring wrapping an enclosed passenger cabin and a broad
open stern deck with a continuous exterior railing and doors on the
cabin's stern-facing wall. The upper lower-stair landing is not visible.
[Close upper ring #858](https://imagepphcloud.thepaper.cn/pph/image/314/627/858.jpg)
corroborates white rings and continuous upper exterior observation space,
but not a stair connection. [Bow #850](https://imagepphcloud.thepaper.cn/pph/image/314/627/850.jpg)
does not reveal a stair opening either.

The [Shanghai municipal launch report](https://www.shanghai.gov.cn/nw4411/20240718/13501d14b6064922bc1f0b88b204f694.html)
and [transport ministry paper](https://www.zgjtb.com/2024-07/31/content_424836.html)
independently confirm walkable stair access, a bright museum lower cabin,
skylit upper cabin and a surrounding observation walkway. They do not
publish deck plans, stair run/rise/count, landing dimensions or the
relation of stair top to cabin doors. Other [news photo coverage](https://news.xinmin.cn/2024/07/17/32695970.html)
describes the museum and observation ring; its independently hosted image
downloads timed out during this pass. It supplies no additional verified
geometry. No source pixels or article photographs enter the public repo.

## Quantified single-view evidence and ambiguity

Run:
```sh
python tools/ferry-stair-source-calibration.py
```

Source #859 is 1024×683. Manually annotated fixed map corners
(326,230), (688,227), (689,519), (326,519); the nearly frontal map has
projected width 362.5 px, height 290.5 px, ratio 1.248. Left/right visible
rail slopes are 0.787 and 0.750 in image coordinates. ±5 px independent
endpoint sensitivity gives combined projected slope range 0.633–0.903.
The two longitudinal ceiling seams intersect at (506.9,315.9) in the
image, supporting a near centered interior camera. This does **not** solve
the intrinsic calibration or 3D stair direction. The visible staircase
rises toward the sides of the image; stair-running direction orthogonal
to the center aisle is a strong working hypothesis, not a measured
complete flight topology.

For an explicitly hypothetical near-frontal transverse straight-flight
model, assumed ceiling height 2.2–2.6 m and deck rise 2.5–3.0 m give
map-width sensitivity 2.58–3.45 m, straight flight run 2.77–4.74 m,
and end center |x| 4.06–6.46 m if starts flank the map. The existing
interpreted native clearance half-width is 5.22 m with 0.20 m boundary
margin. Requiring even an illustrative 0.8 m outboard landing gives
|x| ≤4.22 m; the central hypothesis with F04's 2.44 m interior and
2.72 m rise yields |x|=5.063 m, slightly beyond the native walkable
outer edge. The interval spans both viable and impossible landings.
This **is not a measured stair dimensional range**; it shows why
projecting the visible rail straight through the unseen upper deck is
not defensible. Actual geometry may turn, continue longitudinally,
have different rise, or emerge inside the upper cabin.

## Fail-closed decision / next source acquisition

Reject re-cutting F04 upper floor, adding unsafe collision apertures,
inventing a symmetric upper landing or installing a large red panel
across current stair/door circulation. Doing so can create either a
blocked head-height route or an unguarded opening on the exterior ring.

Highest-value missing evidence: a same-vessel photo or operator diagram
looking **down both stair heads from the upper deck**, plus a second
oblique view from the lower center aisle showing the stair run and the
wall junction. A side-on interior view, full deck plan, identifiable
door/upper cabin junction, or a continuous transit recording which
follows one stair from floor-to-floor would resolve topology. Use
known deck geometry only once registration to this exact vessel
version is established. If source permits, rebuild upper apertures,
step graph and clear landings together; test both stair traversals
both directions with 1.65 m eye, body radius, swept collision, headroom
and physical floor rays, then actual exterior/interior A/B views and
terminal traversal. Preserve native untouched geometry and keep
optional until validated. The earlier central museum/ring selected
geometry candidate is independent of this missing evidence.

The private evidence diagram contains original annotation geometry
only, no reproduced photo content. No browser, Blender, public
reference photo bytes or runtime changes in this checkpoint.
