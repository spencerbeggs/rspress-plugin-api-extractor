---
"@tsdoctor/bundle": minor
"@tsdoctor/model": minor
"@tsdoctor/pages": minor
"@tsdoctor/registry": minor
"@tsdoctor/seo": minor
"@tsdoctor/snapshot": minor
"@tsdoctor/vfs": minor
---

## Breaking Changes

The `effect` peer dependency is now `~4.2.0`, and every `@effected/*` peer moves to its release built on Effect 4.2. Projects still on Effect 4.1 must upgrade to Effect 4.2 and the matching `@effected/*` releases before installing this version. The `@effected/*` releases built on Effect 4.1 declare an `effect` peer of `~4.1`, so the two lines cannot be mixed.
