import { AgentPlugin } from "@vitest-agent/plugin";
import type { TestProjectInlineConfiguration } from "vitest/config";
import { configDefaults, defineConfig } from "vitest/config";

const TEST_FILES = "*.{test,spec}.{ts,tsx,js,jsx}";

/**
 * One Vitest project per workspace that has tests. `roots` names the folders
 * under `dir` that hold test files; helper folders under `__test__/` are not
 * collected.
 */
const project = (
	name: string,
	dir: string,
	roots: ReadonlyArray<"src" | "__test__"> = ["__test__"],
): TestProjectInlineConfiguration => ({
	extends: true,
	test: {
		name,
		environment: "node",
		include: roots.map((root) => `${dir}/${root}/**/${TEST_FILES}`),
		exclude: [...configDefaults.exclude, `${dir}/__test__/{fixtures,snapshots,utils}/**`],
	},
});

const projects = [
	project("@modules/kitchensink", "modules/kitchensink", ["src"]),
	project("@tsdoctor/bundle", "packages/bundle"),
	project("@tsdoctor/model", "packages/model"),
	project("@tsdoctor/pages", "packages/pages"),
	project("@tsdoctor/registry", "packages/registry"),
	project("@tsdoctor/seo", "packages/seo"),
	project("@tsdoctor/snapshot", "packages/snapshot"),
	project("@tsdoctor/vfs", "packages/vfs"),
	project("rspress-plugin-api-extractor", "platforms/rspress"),
	project("vitepress-plugin-api-extractor", "platforms/vitepress"),
];

export default defineConfig({
	plugins: [
		AgentPlugin({
			console: {
				human: "stream",
				agent: "agent",
			},
			coverageTargets: {
				lines: 90,
				functions: 90,
				statements: 90,
				branches: 85,
			},
		}),
	],
	test: {
		projects,
		tags: [...AgentPlugin.TAGS],
		pool: "forks",
		globalSetup: ["vitest.setup.ts"],
		exclude: ["**/.repos/**"],
		coverage: {
			provider: "v8",
			exclude: [],
		},
	},
});
