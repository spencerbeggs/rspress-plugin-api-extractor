---
"@tsdoctor/pnpm-plugin-tsdoctor": minor
---

## Features

First release of `@tsdoctor/pnpm-plugin-tsdoctor`, a pnpm config dependency serving two catalogs. `catalog:rspress` carries `rspress-plugin-api-extractor` with `@rspress/core`, `@rspress/plugin-sitemap`, `rspress-plugin-mermaid`, `react` and `react-dom`. `catalog:vitepress` carries `vitepress-plugin-api-extractor` with `vitepress`. Each has a `:peers` twin for `peerDependencies`. Install it with `pnpm add --config @tsdoctor/pnpm-plugin-tsdoctor`.
