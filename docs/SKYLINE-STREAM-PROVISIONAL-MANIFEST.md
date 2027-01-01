# Provisional actual streaming content manifest
The registry code and V35 actual cold asset paths now have a concrete content-addressed *candidate* bundle manifest `reference/skyline-stream-provisional-manifest.json`. 95 content hashes with exact raw lengths and alias paths; seven staged bundle identities including two mutually exclusive skyline LODs, full-atlas-only upgrade, west-current, ferry and people code. BundleContentSha256 is SHA256 of compact JSON {id,depends:sorted,assets:sorted}; asset coordinator already validates each exact content SHA/byte length before decode. Manifest groups are measured existing artifacts and emitted module closure, not actual root deployment or complete scene readiness; caller must use exactly one skyline alternative, validate dependencies and prevent visible unloading.

Measured raw and hypothetical Brotli-code wire closures:
- Shell only 111,002 raw/30,190 code Brotli bytes.
- Shell + skyline 2048 candidate and exact ancillary sky assets 9,710,668 raw /8,709,529 hypothetical wire.
- Shell + skyline 3072 candidate 10,584,668 raw/9,583,529 hypothetical wire.
- Initial 2048 + current full west 23,574,570 raw/22,184,716 hypothetical wire (87 hashes), so NOT 12MiB target.
- Add ferry:25,725,339 raw/23,560,073 hypothetical wire. Add full exact atlas upgrade:32,664,817 raw/30,499,551 hypothetical wire, no second native GLB. This excludes optional actor GLBs not observed in cold V35. Actual HTTP compressed measurements not performed.
Actual first stage must replace full west group with verified spatial Nanjing tile and visible-material dependencies; current exact source transfer cannot be reduced to target by code chunking or atlas proxy alone. Native skyline LOD, strict remediator and actual visual proof remain gates. Five native source planting primitives hidden under actual replacement planting are separately measured but **not removed**: 52,624 triangles, 20 exclusive accessors,15 exclusive views,700,278 compressed/2,508,192 decoded bytes potential only if mandatory replacement is loaded and visible exact proof obtained. Current four proxies retain all geometry.

No root mutation, no visible scene selected, no private IDs or raw assets committed.
