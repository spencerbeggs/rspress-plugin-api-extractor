# @tsdoctor/pnpm-plugin-tsdoctor

A pnpm [config dependency](https://pnpm.io/config-dependencies) that serves two [pnpm catalogs](https://pnpm.io/catalogs) to your workspace:

- **`rspress`**: `rspress-plugin-api-extractor` at its current release, plus the `@rspress/core`, `react` and `react-dom` versions it is built and tested against, and the `@rspress/plugin-sitemap` and `rspress-plugin-mermaid` plugins sites usually install beside it.
- **`vitepress`**: `vitepress-plugin-api-extractor` at its current release, plus the `vitepress` version it is built and tested against.

Each has a `:peers` twin (`rspress:peers`, `vitepress:peers`) with every range floored, for use in `peerDependencies`.

## Why

Each adapter declares the framework it supports through its peer ranges. Copy those ranges into your own manifests and they drift: the adapter moves to a new RSPress or VitePress, your literal range stays behind, and every bump means editing every manifest by hand. With this config dependency your manifests write `catalog:rspress` or `catalog:vitepress`, and one config-dependency bump moves the adapter and its framework together.

## Install

Add it as a **config dependency**, not a regular dependency:

```bash
pnpm add --config @tsdoctor/pnpm-plugin-tsdoctor
```

Requires pnpm 11 or newer and Node.js >=24.11.0.

If your workspace sets `minimumReleaseAge`, exclude the plugin so a fresh release installs at once:

```yaml
minimumReleaseAgeExclude:
  - "@tsdoctor/pnpm-plugin-tsdoctor"
```

The plugin itself adds both adapters to `minimumReleaseAgeExclude`. It leaves RSPress, React and VitePress under your quarantine.

## Usage

An RSPress site:

```json
{
  "dependencies": {
    "@rspress/core": "catalog:rspress",
    "react": "catalog:rspress",
    "react-dom": "catalog:rspress",
    "rspress-plugin-api-extractor": "catalog:rspress"
  }
}
```

A VitePress site:

```json
{
  "devDependencies": {
    "vitepress": "catalog:vitepress",
    "vitepress-plugin-api-extractor": "catalog:vitepress"
  }
}
```

A package that publishes a peer on a framework takes it from the `:peers` twin:

```json
{
  "peerDependencies": {
    "@rspress/core": "catalog:rspress:peers"
  }
}
```

A catalog entry in your own `pnpm-workspace.yaml` wins over the served one, with a warning.

## License

[MIT](./LICENSE)
