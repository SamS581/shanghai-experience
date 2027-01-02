# V71: source-informed central-axis continuation lights

The district reporting cited in [V40](NANJING-LIGHTROW-V40.md)
describes 13 integrated posts between the Bund and Sichuan Middle
Road. The existing V40 runtime selects the first five (12–68m,
nominal 14m spacing). This reversible appearance candidate adds eight
more from 82–180m on the exact mapped center samples, before the
mapped crossing at 204.6445m. This is an authored approximation of
spacing and phase, not a surveyed lamp-pole inventory.

All base levels use actual downward ray intersections with the native
mapped paver mesh; material/identity and ancestor visibility are
guarded. Source V40 physical fixture geometry is reused in nine
instance batches. Six localized spotlights illuminate the first three
continuation posts, in addition to the eight emissive heads. Intensities
are authored dusk/night settings, not measured photometry; no additional
shadow passes. The source walk, collision domain, crossings and geometry
remain untouched. Two CPU tests pass, including 460,896 exact native
actor-center/fixture clearance comparisons (min 2.150m). Actual
full browser A/B is required before selection. Optional
`continuationLamps=review`; no main/default change.

## Actual browser comparison
NanjingStart, west bearing 248°, pitch 7°, 640×410 dusk, eye height
1.65m; V70 same-plane continuation reflections held ON in all three
states. Actual native ray bases from measured source paver geometry;
guide center clearance 2.62488m. Native floor unchanged. OFF:
2,563,917 triangles /768 calls; ON: 2,607,885 /798 (+43,968 /+30).
PNG MAE 4.1981/255, 26,864 pixels >8, exact byte-identical restoration.
No browser errors, failed or external requests. First software wall
times include shader compilation (70.84s OFF, 89.71s ON); not FPS.
The distant row gives needed street rhythm and illumination pools, but
one near pole dominates the left foreground at this camera, and the
source placement phase remains inferred. Keep optional, not default;
check translated sightlines and consider a paver-local direct BRDF
alternative to the added scene-wide six-light shader variant.
