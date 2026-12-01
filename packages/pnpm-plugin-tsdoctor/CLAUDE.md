# packages/pnpm-plugin-tsdoctor/CLAUDE.md

A published pnpm **config dependency** (not a library): it serves `catalog:rspress` and `catalog:vitepress`, each with a `:peers` twin, to consuming workspaces. Each catalog holds one adapter (`rspress-plugin-api-extractor` / `vitepress-plugin-api-extractor`) plus the framework versions it peers on. It replaces the `docs` catalog this repo took from `@savvy-web/pnpm-plugin-silk`. Load the `rolldown-pnpm-config` skill before touching any of it.

## Layout

- `lib/configs/pnpm-config.plugin.ts`: the `PnpmConfigPlugin(...)` call. **The catalog literal must stay inline at the call site**: the CLI finds it by statically walking that argument.
- `src/pnpmfile.ts` (shipped as the loose `pnpmfile.mjs`) re-exports the generated hook; `src/index.ts` exports the declared catalogs. Both import `rolldown-pnpm-config/virtual/*`, which `bundleNodeModules = true` inlines: pnpm installs a config dependency without its dependencies, so nothing is declared at runtime.
- The `sync` block has two pairs (`sync.catalogs`): `rspress` ↔ `rspress-plugin-api-extractor` and `vitepress` ↔ `vitepress-plugin-api-extractor`. Sync moves only the `source: "workspace"` adapter entries; `pnpm:up` moves only the npm-sourced framework entries and shows the adapters read-only. A `source: "workspace"` entry in a catalog no pair owns fails the build.
- `sync --local` is the push-time gate in `.husky/pre-push`, after it builds this package. `.github/workflows/catalog-sync.yml` runs `sync --check` on the `changeset-release/main` PR and commits a signed fix to `main`.

## Rules

- **This package is absent from its own catalogs, and must stay absent.** Catalogue it and every rewrite bumps it: a release loop with no termination condition. Nothing checks this yet; spencerbeggs/rolldown-pnpm-config#373 asks the build to reject it.
- Never hand-edit the two adapter ranges (`rspress-plugin-api-extractor`, `vitepress-plugin-api-extractor`); `sync` owns them.
- Peers use `catalog:<name>:peers`, never `catalog:<name>` (`pnpm pack` would publish the dependency range).
- **User-run only:** `pnpm pnpm:up` and `pnpm pnpm:export` (root aliases). Agents may run `pnpm pnpm:preview` and `pnpm catalog:check`.
- **Never serve a third-party name in `minimumReleaseAgeExclude`**: lists union across plugins and a consumer cannot subtract an entry.
- Membership counts `publishConfig.access === "public"`, never `private`.
