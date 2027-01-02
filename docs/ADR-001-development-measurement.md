# ADR 001 · Separate development measurement and delivery acceptance

Accepted by the owner on 2027-01-02. Supersedes the earlier requirement
to optimize the synthetic baseline before beginning environment authoring.

## Decision

The Tour checkpoint runs the complete native sweep on every covered push
and PR. Development and release use the same frames, cold load, budget
math, physical supports and angular comparisons. Each records per-frame
defects and a mode verdict under review/phase0-v2. A manual workflow
dispatch can select release. The original extended switch is a strict alias.

| Evidence | Development | Automated release |
|---|---|---|
| Tests, local HTTP and offline app, codec fixture, valid measurements, clean console and WebGL | Required | Required |
| Missing or inconsistent draw, texture, transfer, support, frame or projection evidence | Fail | Fail |
| Measured overages, support mismatch, failed or out-of-frame landmark projections | Record each failure | Fail |
| Hardware p95, visual and geographic signoff, rights | Track pending | Required separately before delivery |

For Phase 0, verify actual translated captures, source comparisons,
reproducibility, hosted functional CI and the defect ledger. Budget
overages and known blockout quality deficits remain open against release.
Neither a successful development command nor a successful automated
budget check grants independent acceptance of the shipped experience.

## Consequences

Build high-detail physical source scenes and retain editable masters.
Keep material reuse, compression, streaming ownership, LOD and disposal
available throughout. Once the shared environment meets its source and
visual target, compare each optimized version with the accepted reference
using identical path, lighting and exposure. Reject lost geometry,
silhouette, texture grain, reflections or contact lighting. Revisit all
five acts to test disposal. Do not remove scenery to meet a counter.

Delivery requires at most 250 draws and 1M triangles per view (650k in
Act 1), 300 MiB of resident textures and 12 MiB initial transfer, verified
bearing and elevation errors ≤0.5°, actual support at 1.65 m eye height,
and measured 1080p p95 below 33 ms on iGPU and 16.7 ms on dGPU.
Software rasterization cannot certify hardware performance. Experimental
branches remain evidence for a single shared world.
