# Act 1 Wukang study — handoff

The [source audit](docs/ACT1-WUKANG-SOURCE-AUDIT.md) and [derived local map evidence](docs/wukang-map-evidence.json) supplement the project's earlier Wukang reference pass. They do not change any Act 3–4 implementation or select an Act 1 production model.

The [source archive manifest](SOURCE-ARCHIVE-MANIFEST.json) identifies the exact owner-private archive by SHA-256, with file-level sizes/hashes. The unpublished archive contains six CC0 and two CC BY 4.0 verified originals plus map snapshots, with precise source credits. No source pixels or raw map snapshots are published here. The JSON map evidence is a separately attributed ODbL derived data set; preserve its license and attribution.

To reproduce the frozen geometry, extract the owner-private ZIP outside Git; its `private/` directory should be alongside `map_audit.py` and `docs/`. Run `OPENBLAS_NUM_THREADS=1 python map_audit.py` (requires NumPy). The private ZIP also includes the retrieval script. If reacquiring, create `private/` first and verify against the exact manifest; current online map/photos may differ from frozen revisions and should not silently overwrite evidence. No camera model is fitted yet: GPS metadata and photographed landmarks are pose candidates only.

Next task once Act 3–4 quality work allows: fit a multi-view camera rig and source-backed contiguous real plaza/curb polygon; verify full-frame translated walks before introducing any new production geometry.
