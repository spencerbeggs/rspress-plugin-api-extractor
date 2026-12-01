import { execSync } from "node:child_process";

export function setup() {
	// Workspace links resolve to source, so only packages whose tests read their own `dist` build here:
	// the pnpm plugin's tests import its bundled pnpmfile.
	execSync("pnpm exec turbo run build --filter=@tsdoctor/pnpm-plugin-tsdoctor --output-logs=errors-only", {
		stdio: "inherit",
	});
}
