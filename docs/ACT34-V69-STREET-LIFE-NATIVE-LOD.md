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
