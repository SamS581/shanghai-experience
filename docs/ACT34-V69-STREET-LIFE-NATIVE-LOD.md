# Optional near distribution + index-only distant skinned source V69

Two independent authored/native CPU proof checkpoints:
[c278b126](https://github.com/SamS581/shanghai-experience/commit/c278b12620b2684e7d61320386e6132e8886ed15)
and [beb5ef5e](https://github.com/SamS581/shanghai-experience/commit/beb5ef5ed2849d12fc52258a50f57e8a0ffc18f9).
See NANJING_STREET_LIFE_V64_LOD and NANJING_STREET_LIFE_V65_NEAR_DENSITY
for exact methods and limitations. The user walk path, collision, original
rigs, textures, animation, near full mesh, and source asset count do not
change. Ten validated original skinned rigs optional index-only simplification
at small projected size; two rigs that fail held-out quality retain native
geometry, all hair/alpha source unchanged. Native far count 96,962 to
60,806 triangles (-37.3%) when all accepted rig LODs active, 39 native
draws unchanged. 960 held-out 52px CPU texture/silhouette checks, maximum
0.745px silhouette displacement, 3.72/255 common-pixel RGB error, native
pose fidelity and source vertex/attribute integrity; these are neither
actual browser rendering nor physical GPU measurements. Runtime 40/48px
hysteresis, resolution and forward-depth aware, source-index/attribute SHA
check and same-origin pin. Unknown camera/failure keeps full original mesh.
Private generated index pack 309,566B, SHA256
affbe4872415674204bb76849db784e9368b60730a1d8a5b086442be48cc3a1e.
Near placement option uses only initial group phase and two stationary
pair anchors; actual native support and 316,866 pair envelope checks with
zero overlap. Estimated representative west-facing near occupancy 4→8;
not an actual displayed crowd count. Real source N13/N14 references show
much more dense activity, so this is not yet a full real-life crowd.

V69 root preserves earlier diagnostic entries, opts in to
approachPeople=v61&nearDensity=v65&farNativeLOD=v64. Optional
farNativeCull=v63 remains separate and not needed for this actual
comparison, as prior full-root east software readback stalled. Fresh
boot native-vs-candidate because initial phases must not teleport live
actors. Actual camera viewport height passed to source screen threshold.
Run tools/verify_act34_v69_street_life_native_lod.py with --variant both
(or native/candidate separately), optional --inland-lod only when
tested. No default changes. Private generated source index pack and
archive kept out of Git. Four native root source-index, frustum bounds,
screen gate and ownership tests pass. Actual integrated browser visual
and reflection proof pending.

## Actual candidate single frame

Fresh-root native candidate at NanjingMid, heading 260°, pitch 4°,
1.65m eye, 480×308 dusk, all V67 +V66 review states, V64 far and
V68 automatic inland selected for this comparison context. Actual single
render passed; verified one index pack, no browser/failed/external
requests. Eight visible near native source actors, ten distant active
LOD actors, 60,806 far submitted source triangles (logical body geometry,
not all-pass total); complete frame 3,205,109 tris /1,042 calls.
Visual inspection: human scale improves and there are visibly more
near walkers and distant life, but street is still underpopulated,
materials and lighting synthetic, and draw budget far from release.
This is a candidate single frame only, not matched fresh-boot A/B:
next capture identical native layout baseline (same root, camera,
viewport and mode). No default or visual selection.

## Matched fresh-root native and candidate frames

Actual independent fresh native baseline at exactly the same camera as
candidate (NanjingMid, heading260/pitch4, 1.65m, 480×308 dusk, same
source V67 geometry, V66 sky, V64 terminus and V68 inland LOD states).
Native baseline: 4 near visible, 0 far LOD actors, 96,962 far body
triangles, 3,211,635 full submissions /993 calls. Candidate: 8 near
visible, 10 far LOD actors, 60,806 far body triangles, 3,205,109
full submissions /1,042 calls. Thus close-visible occupancy doubles
with 6,526 fewer total submitted triangles but 49 extra render calls
because more native near rigs are visible. This is measured in this
actual native software view only, not hardware FPS. Frame differences
are deliberate due to changed authored initial positions: MAE 0.54333/255,
1,887 pixels >8; no framebuffer parity claim. Both actual native
single views qualified, both fresh boot native audits qualified; no
errors, failed or external requests. The integrated street visually
feels more occupied, but the distance crowd remains sparse and source
actors look like rendered models rather than lifelike people. Preserve
as preferred optional look-development layout and separately validate
walking motion, reflected actors and actual target hardware before
any general default or release claim.
