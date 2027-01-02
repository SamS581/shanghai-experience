# FCV1 lower cabin actual comparison

Source candidate: `78c3ef5515e1c6397e18e9abd22db68222647d1b`.
Test: actual WebGL browser, 1.65 m above lower cabin floor, day, vessel-local
scope with local sky and lighting; distant city and river deliberately excluded.
Three matched frames: original, geometry-derived irradiance field plus clear
neutral glass, restored original.

| State | Submitted triangles | Draw calls |
|---|---:|---:|
| Original | 231,488 | 72 |
| Optional FCV1 | 229,140 | 69 |
| Restored | 231,488 | 72 |

Restored framebuffer exactly matches the original. Candidate RGB mean
absolute difference 28.318 / 255, 104,697 pixels max channel difference > 8.
Zero browser errors, failed or external requests. These differences describe
the render, not an accuracy score or hardware performance measurement.

Visual review: ceiling and white walls gain believable relative brightness,
while seats retain muted grey-green rather than arbitrary saturated colour.
The cabin is still flat and clinical, and the window only shows local sky
in this scope. Actual exterior reflections and upper cabin/roof views are
not yet validated. Keep the candidate optional. The verified owner-private
proof archive and checksum manifest are retained in the project artifact
store; no private references or images committed.
