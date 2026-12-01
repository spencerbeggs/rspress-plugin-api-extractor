---
"rspress-plugin-api-extractor": patch
"vitepress-plugin-api-extractor": patch
---

## Bug Fixes

### Registry fallback warning names every failure

- The "proxy and TLS settings not applied" warning now lists every reason npm configuration failed to load, separated by semicolons, instead of only the first one. A single failure reads as before.
