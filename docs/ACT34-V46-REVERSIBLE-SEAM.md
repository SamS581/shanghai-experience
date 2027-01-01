# V46: genuinely reversible source terminal seam

## Actual V43 connector-from-end replay findings
The actual cold V43 held-atlas test started at the previous land endpoint,
not the beginning of the Bund walk. All 3,672 connector and 1,641 terminal
native supports passed. After a user 180° look, guided movement advanced
611.6186389665169m to the terminal threshold while the high-resolution
atlas request was deliberately withheld; gaze stayed 275°, pitch 5°,
zero collision-blocked steps. The user could turn and move 0.945m back
along the connector, then guide back to the exact threshold. The actual
pending frame is at native 1.65m eye, source floor supported. Atomic
atlas readiness left position, heading, pitch, lateral offset and elapsed
state unchanged. Guided advance crossed onto terminal arc .128m,
bearing 353.399° retained.

The next reverse-seam assertion **failed**, not a full-pass claim: the
test initially reused the connector backward heading (353.399°) when
already on the modern terminal route, which is pointed 47.648°. Manual
forward along that gaze moved farther into terminal (arc .6515m, lateral
−.7272m), rather than reversing along its centerline. This is an invalid
reverse-input test at a sharply turning route.

Independent examination of the actual source also found a real latent
bug: original reverseWestJoin only accepts crossings from the positive
signed side of the final connector cross-section, while the modern F05
terminal begins on the negative side at the 125.75° turn. At the exact
centerline, terminal from .03m →0 is native supported and coincident
but the old signed-plane check rejects it. This explains why a corrected
reverse steering test would still encounter an actual seam issue.

## Source-preserving correction
New optional V46 entry derives from V45 review (lighting45 not required;
can use exact V44 stream/culling flags). Native helper intersects the
actual final source connector cross-section **in either signed direction**;
existing forward projection, exact world position and native height gates
still apply. No geometry, collision support, mapped route or heading
is changed, and no state teleport. A sharp-turn hold only prevents the
same held movement intent from immediately bouncing the user back across
the seam if it now projects toward the terminal in the connector frame.
A real steering change, inward direction or explicit Guide releases the
hold; free-look always remains available. This accounts for the actual
modern turn rather than artificially aligning the bearings.

Three native tests pass: either sign exact plane intersection and
non-crossing rejection; actual source centerline and −0.35m lateral
reverse with negative signed approach; held-key bounce guard and
steer/guide release. The corrected replay explicitly steers against the
terminal local tangent, checks carried heading, same-held intent and
manually steered retreat, then recrosses via guide. Each significant gate
is saved immediately. Use `--candidate v46` and `--from-end` first for
bounded native actual replay; `--views` captures actual matched context.
No full reverse or visual pass until actual proof. V42/V43/V44/V45
sources remain untouched.

The pending actual V43 terminal-facing image also exposed a harsh
large light halo and very flat synthetic paving/soffit. This is not
photorealistic; later source-supported physical material/contact-light
A/B is required in the pier pocket rather than cosmetic brightness alone.

Build:
`npx esbuild act34-roam-v46-reversible-seam.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v46-reversible-seam.js`
`python tools/verify_act34_v43_throttled_route.py --candidate v46 --from-end --out private-review/v46-throttled-from-end`
