# Optional Act 4 physical local wake V26

The V25 route, all geometry, prior water and actor trajectories are
retained. Exact F09 V2 independent workstream source at
`cce982d82f8913254a43d25a4d62c62ef56ae620` is imported via
`reference/act34-v26-pins.json` (two exact source Git blobs).

The child scoped actual proof rendered eight 1.65m paired frames using
the same physical water and observer positions. V2 replaces the old
uniform glowing wake with braided near-stern aeration, dark water gaps,
broken filaments and normal/slope response of the actual mirrored water.
Compared to V1 the two aft views changed 26.18% and 25.05% pixels >8,
cargo and unrelated far frames unchanged pixel-for-pixel. Not actual
fluid simulation; underlying general river still too coarse.

Root V26 optional `wake=f09v2` uses that exact shader on existing water
and computed F05/F08 trajectory time. During Act 4 it hides only old
F04 wake and old F08 wake strips, retains ship geometry and locomotion.
Outside Act 4 shader disabled, original wake path restored. It requires
the F04 contemporary vessel. No replacement of global water geometry,
light, or shader settings other than the wake hook. Root compile and
members-checksum pass; actual V26 joined check pending (child proof is
not root proof).

Restore V25 first, git fetch the pinned commit, run
`python tools/restore_act34_v26_components.py`, build
`node_modules/.bin/esbuild act34-roam-v26.js --bundle --format=esm --minify --outfile=dist/act34-roam-v26.js`
then `python tools/pack_act34_roam_v26.py /tmp/Act34RoamV26.zip`.
Private sourcemedia not needed. Keep V15 last complete connected
navigation fallback and preserve main unchanged.
