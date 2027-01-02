# V74: native east retail Peace Hotel local reflection probe

Root integration of [independently verified V70 probe candidate](PEACE-LOWER-PROBE-V70.md)
on V73 native scene. Default diagnostic region is eastRetail
(the native east glazing most relevant at Mid/east bearing 80°),
using the exact factory-derived local source bay center. It partitions
only 24 of 1,190 existing native glazing triangles; 158 other lower
and 1,008 upper untouched. Same original source vertices, UV, normal,
shader, and unaffected material. No new radiance imagery or billboard.
One explicit 128×128 six-face HDR cube + PMREM per mood, no live
extra reflection pass. Native guard restores renderer and source state
on failure; actual hardware/visibility support and aesthetics pending.

Re-ran original native proof in current root checkout successfully:
1,363,444 scene triangles and exact source attribute digest; 20
direct first-hit checks, source shader identity, simulated failure,
capture/restore and mood lifecycle passed. No actual HDR yet.
Use `tools/verify_act34_v74_peace_local_probe.py` for one complete
actual OFF/capture/ON/restore comparison; keep optional, no main
promotion. Existing actor, transom and continuation lamp options do not
automatically enable.

Jan 2 actual full-root attempt on Mid 80° dusk (480×308):
native source preparation succeeded; no browser error/failed
request, but the first full software framebuffer had not returned
after the bounded ~4 minute review slot. Interrupted before HDR
cube capture, not a visual failure or GPU benchmark. Keep candidate
unselected. Next try explicit localized heritage-only source
capture with documented context visibility, then full if successful.
