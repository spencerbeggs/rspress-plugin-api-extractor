import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { assert, describe, it, vi } from "vitest";

const PACKAGE_ROOT = fileURLToPath(new URL("../", import.meta.url));
const REPO_ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const PNPMFILE = join(PACKAGE_ROOT, "dist/prod/npm/pkg/pnpmfile.mjs");

/** The package these catalogs ship inside; cataloguing it would make the release loop never terminate. */
const PLUGIN = "@tsdoctor/pnpm-plugin-tsdoctor";

/** Each served catalog and the adapter it carries. */
const ADAPTERS = {
	rspress: { name: "rspress-plugin-api-extractor", dir: "platforms/rspress" },
	vitepress: { name: "vitepress-plugin-api-extractor", dir: "platforms/vitepress" },
} as const;

type Catalogs = Record<string, Record<string, string>>;

interface Manifest {
	readonly name: string;
	readonly version: string;
	readonly publishConfig?: { readonly access?: string };
}

async function updateConfig(config: object = {}): Promise<Record<string, unknown>> {
	const mod = (await import(pathToFileURL(PNPMFILE).href)) as {
		hooks: { updateConfig(config: object): Promise<Record<string, unknown>> | Record<string, unknown> };
	};
	return mod.hooks.updateConfig(config);
}

/** What the shipped pnpmfile hands pnpm for a given consumer config. */
async function served(config: { catalogs?: Catalogs } = {}): Promise<Catalogs> {
	return ((await updateConfig(config)).catalogs as Catalogs | undefined) ?? {};
}

function manifest(dir: string): Manifest {
	return JSON.parse(readFileSync(join(REPO_ROOT, dir, "package.json"), "utf8")) as Manifest;
}

describe("the served catalogs", () => {
	it("serves rspress and vitepress, each with its peers twin, and nothing else", async () => {
		assert.sameMembers(Object.keys(await served()), ["rspress", "rspress:peers", "vitepress", "vitepress:peers"]);
	});

	it("never names the plugin itself, or the release loop never terminates", async () => {
		for (const [name, entries] of Object.entries(await served())) {
			assert.notProperty(entries, PLUGIN, name);
		}
	});

	for (const [catalog, adapter] of Object.entries(ADAPTERS)) {
		it(`carries the publishable ${adapter.name} in ${catalog}, at or behind its next release`, async () => {
			const pkg = manifest(adapter.dir);
			assert.strictEqual(pkg.name, adapter.name);
			assert.strictEqual(pkg.publishConfig?.access, "public");
			const catalogs = await served();
			const range = catalogs[catalog]?.[adapter.name] ?? "";
			const parts = /^\^(\d+)\.(\d+)\.(\d+)$/.exec(range);
			assert.isNotNull(parts, `${adapter.name} range ${range} is not a caret on a plain version`);
			// The served range never runs ahead of the workspace: sync moves it to the next release on the release PR.
			const [major, minor] = pkg.version.split(".");
			assert.strictEqual(`${parts?.[1]}.${parts?.[2]}`, `${major}.${minor}`, `${adapter.name} minor drifted`);
			assert.strictEqual(catalogs[`${catalog}:peers`]?.[adapter.name], `^${parts?.[1]}.${parts?.[2]}.0`);
		});
	}

	it("carries the framework each adapter peers on", async () => {
		const catalogs = await served();
		assert.includeMembers(Object.keys(catalogs.rspress ?? {}), [
			"@rspress/core",
			"@rspress/plugin-sitemap",
			"react",
			"react-dom",
			"rspress-plugin-mermaid",
		]);
		assert.includeMembers(Object.keys(catalogs.vitepress ?? {}), ["vitepress"]);
	});
});

describe("the built pnpmfile", () => {
	it("exempts only the adapters from consumers' release-age quarantine", async () => {
		// A served third-party exemption cannot be taken back by a consumer, so none is served.
		assert.deepStrictEqual((await updateConfig()).minimumReleaseAgeExclude, [
			"rspress-plugin-api-extractor",
			"vitepress-plugin-api-extractor",
		]);
	});

	it("lets a consumer's own catalog entry win", async () => {
		// The hook warns about every override on console.warn; capture it so the box does not leak.
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		try {
			const catalogs = await served({ catalogs: { rspress: { "@rspress/core": "^9.0.0" } } });
			assert.strictEqual(catalogs.rspress?.["@rspress/core"], "^9.0.0");
			assert.isDefined(catalogs.rspress?.["rspress-plugin-api-extractor"], "the rest of the served catalog survives");
			assert.include(String(warn.mock.calls.flat().join("\n")), "catalogs.rspress");
		} finally {
			warn.mockRestore();
		}
	});
});
