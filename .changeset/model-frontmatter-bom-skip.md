---
"@tsdoctor/model": patch
---

## Maintenance

`parseFrontmatter` now lets `@effected/markdown`'s `FrontmatterSource.split` skip a leading byte order mark (`{ bom: "skip" }`) instead of stripping it by hand. Parsed data and body are unchanged.
