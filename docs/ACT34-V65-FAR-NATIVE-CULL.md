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
