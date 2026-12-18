import { readFileSync } from "node:fs";
import { validatePortfolio } from "./portfolio-file.mjs";

try {
	const file = new URL("../portfolio.json", import.meta.url);
	validatePortfolio(JSON.parse(readFileSync(file, "utf8")));
	console.log("portfolio.json is valid.");
} catch (error) {
	console.error("Invalid portfolio.json\n" + error.message);
	process.exitCode = 1;
}
