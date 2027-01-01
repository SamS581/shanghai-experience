# Lazy exact wire texture pool (native V1)
Source V39 and V42 local HTTP both contain 112 responses; 37,497,012 and
37,530,148 declared bytes. In the exact existing 44-path manifest there are
29 unique SHA hashes and 2,216,760 duplicate declared alias bytes in both
runs. Two additional nonmanifest pairs amount to 15,984 bytes and require
separate verified inclusion. Native audit reads actual files and independently
checks every manifest hash and observed size. Existing Source-sharing pool
pre-verifies 44 paths; this optional alternative uses lazy one-flight per
hash and never loads a path solely for verification. One canonical exact
source hash is fetched and verified, then decoded once into immutable Source;
other material instances remain distinct textures with independent UV/sampler
state. If canonical integrity/decode fails, try exactly declared alternate
alias; unknown URL uses original TextureLoader. No arbitrary texture downsize.
Loader retains create/load callback semantics and manager itemStart/itemEnd
for each material demand, and already uploaded placeholders retain their
own Source. The pool must be installed before actual material loads and
uninstalled only after all waiters settle; release on true teardown,
not while a live page is viewing texture data. Actual WebGL framebuffer,
same transform/material states, real cold network and retry/teardown proof
still required before a selected root integration.

V39/V42 also fetched three 529,457-byte HDR source files at boot. Dusk
is current initial mode, so exact *day and night* HDR probes are 1,058,914
noncurrent-only bytes, but runtime currently eagerly builds all environments.
A future mode-ready stage should retain exact dusk PMREM and lazily prepare
day/night before mode selection. No silent wrong sky or lighting. Source
preserving optimization opportunity: about 2.22MB duplicate wire plus
1.06MB noncurrent probes; exact staged skyline initial GLB independently
cuts 6.23MB. These are source-informed estimates, not measured candidate
HTTP. No need to risk degraded surface quality before proving them.

Four native unit tests passed: canonical single-flight/independent UV
state/unknown fallback, failed canonical exact alternate, invalid manifest
rejection, already-uploaded placeholder Source preservation. A whole-root
or any actual browser was deliberately not launched during the root V42 run.

