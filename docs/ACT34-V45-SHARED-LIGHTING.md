# V45 optional shared physical lighting review

V44 combines exact visibility culling and staged streaming, but the
actual view remains synthetic. The V30 physically conditioned IBL,
contact AO and selective HDR bloom pipeline already exists and scoped
native tests showed an improvement without solving lifelike material
response. V30 previously fetched all three source modes separately
before first view, and full sun shadows cost extra scene passes.

V45 brings the V30 west material/environment and AO options forward
to the exact new V44 optional stream. When explicit `lighting45=review`
and `hdrStream=v1&palace=v39` are set, the rig **borrows the identical
mode-specific renderer PMREM target already prepared by the Palace/
Peace asset owner**, rather than loading another HDR or generating a
second PMREM. No fallback to the wrong mode. Exact available mode
targets appear in the same mutable ready map; newer mode requests
still go through V44's async resource gate. The borrower never disposes
owner targets; standalone legacy owner behavior stays available.
No source geometry/UV/material maps or source photos changed.

The default review state is selected V44 bloom, no global/physical
environment substitution, no contact AO or day sun shadows. The A/B
enables only normalized source IBL on existing eligible physical
opaque west-region materials + native half-resolution contact AO,
keeps selected HDR bloom, and leaves extra cascaded shadows off.
Local source-baked materials, original explicitly env/lightmapped
materials and shared out-of-scope materials remain excluded. This is
a meaningful lighting/grounding experiment, not a photorealism claim.
If enabling causes visible degradation, shader artifacts, or an
unacceptable extra submission, do not promote.

Unit cases cover exact borrowed texture identity, delayed new mode
availability without stale fallback, correct ownership and disposal,
owned concurrent load deduplication and late owned load retirement.
The optional entry compiles; no actual V45 render has yet been selected.
Native V44 exact stage/range/bank flags are unchanged.

```sh
node --test act34-shared-mode-environments.test.mjs
npx esbuild act34-roam-v45-shared-lighting.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v45-shared-lighting.js
python tools/verify_act34_v45_shared_lighting.py --out private-review/v45-shared-lighting --one --baseline private-review/v42-full
```

The actual review must verify one initial dusk HDR request, shared
source owner, exact V44 native route and full atlas, baseline actual
image match, physical image and native submissions, reversible
material restore, and no errors. No need to re-load source HDR assets.
Compare at real 1.65 m walking view, then actual translated/day/night
and half-body contact if selected. Quality is judged visually as well
as by actual renderer counters and compared to the original V30 proof.
