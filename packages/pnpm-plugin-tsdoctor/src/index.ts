import { catalogs as declared } from "rolldown-pnpm-config/virtual/catalogs";

/**
 * The catalogs a consumer installs, as the plugin's `updateConfig` hook presents
 * them to pnpm: `rspress` (`rspress-plugin-api-extractor` and the RSPress and
 * React versions it peers on) and `vitepress` (`vitepress-plugin-api-extractor`
 * and the VitePress version it peers on), each with a `:peers` twin whose ranges
 * are floored for use in `peerDependencies`.
 *
 * @public
 */
export const catalogs: ReadonlyMap<string, ReadonlyMap<string, string>> = new Map([
	["rspress", new Map(declared.get("rspress") ?? [])],
	["rspress:peers", new Map(declared.get("rspress:peers") ?? [])],
	["vitepress", new Map(declared.get("vitepress") ?? [])],
	["vitepress:peers", new Map(declared.get("vitepress:peers") ?? [])],
]);
