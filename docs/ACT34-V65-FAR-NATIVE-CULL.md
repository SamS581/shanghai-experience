# Optional live conservative far-person per-pass culling V65

Independent native source proof is documented in
[Nanjing street life V63 cull](NANJING_STREET_LIFE_V63_CULL.md);
checkpoint 496a09dfd0024fed7bb40d30e26839d86b483c66. The source's exact
native geometry, materials, texture, joint weights, animation, route and near
actors are not simplified. This review-only integration exposes a reversible
flag on the same loaded native actors so actual matched frames can compare
original per-mesh culling disabled and on, including the actual reflection
camera. Prepare with approachPeople=v61&farNativeCull=review.
The original near and far rigs remain available; no default rendering change.
The review precomputes the 39 conservative bounds and updates poses even while
disabled to avoid changing rig data between comparison variants. This does
not measure real hardware FPS or overall resident memory. Test
node --test heritage-people-v63-skin-bounds.test.mjs passed. Actual matched
camera and reflected pixel parity remain pending; expected benefit is
direction-dependent and west-facing native worst case remains unchanged.

Full-root 480×308 east-facing actual diagnostic reached native bootstrap with
no errors, all 39 skinned meshes prepared, but software rendering stalled on
the first native OFF readback for over four minutes. The run was interrupted
before any frame was returned so the browser slot could investigate
higher-priority close architecture. No pixel parity, GPU/call saving or
correctness claim. Consider first a bounded actor-only or reduced unrelated
geometry reflection proof, then actual full scene on representative hardware.
