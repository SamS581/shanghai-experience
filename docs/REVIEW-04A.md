# Phase 0a — repair baseline Tour checkpoint

Plan-only base 40ec2a59bb5cb51c13c3e1454396d33c591650ea,
branch dot/consolidation-v1, isolated main-derived worktree. No commercial
asset or rendering changes. Main remains exact original runnable
blockout pending successful hosted integration check.

Main hosted Tour checkpoint run 53109112516 verify job164458841127
passed all21 Node tests, build, offline smoke, and route/corner/shop
screenshots. Failed only at ferry-proof.py first screenshot:
`Page.screenshot: options.quality is unsupported for the png screenshots`.
Explicit `type='jpeg'` retains all six views, quality setting, dimensions,
error assertions, no test weakening. Workflow checks pushes to main
and consolidation branch plus PRs to main (not checkpoint-stamp-only).
Root AGENTS encodes quality, privacy, geometry, gate and worktree rules.

## Local reproduction after fix
- Fresh pinned lockfile npm ci, Node unit tests 21/21, build, pack, actual
  six ferry-proof.py screenshots complete; process exit0, no browser/console
  errors. Each output file is actual JPEG 1280×720. Packed HTML SHA256 verified locally: 33a9d680dd3ab2bfc5dd4a84aaae68192ea4a505b9a3d45eaf91c991912c208c.
- Cloud software Chromium, not hardware FPS. Full hosted rerun pending.
- The accepted shipping quality gate remains open: detailed draw-call/
  triangle, texture resident allocation, transfer and source landmark
  bearing metrics are not yet instrumented in this legacy baseline.
  Do not characterize this CI repair as Phase0 exit or visual improvement.
  Next: run complete hosted verification and integrate the exact
  foundation renderer/build + closed-loop verifier. Main merge only
  once baseline CI is green.
