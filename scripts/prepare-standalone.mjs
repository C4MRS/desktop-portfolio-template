import { cpSync, existsSync, rmSync } from "node:fs";

const root = new URL("../", import.meta.url);
const build = new URL(".next/standalone/", root);

if (!existsSync(new URL("server.js", build))) {
	console.error("Missing production server. Run npm run build first.");
	process.exit(1);
}

// Mirror the two asset directories that Docker copies alongside server.js.
for (const path of ["public", ".next/static"]) {
	const source = new URL(path, root);
	const output = new URL(path, build);
	rmSync(output, { recursive: true, force: true });
	if (existsSync(source)) cpSync(source, output, { recursive: true });
}
