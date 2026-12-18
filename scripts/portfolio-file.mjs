import { statSync } from "node:fs";
import { z } from "zod";
import { portfolioSchema } from "../app/lib/portfolio/schema.mts";

export function validatePortfolio(config) {
	const result = portfolioSchema.safeParse(config);
	if (!result.success) throw new Error(z.prettifyError(result.error));

	const { resumePath, profile, projects } = result.data;
	const assets = [
		resumePath,
		profile.avatarUrl,
		...projects.map((project) => project.imageUrl),
	];
	for (const path of assets) {
		if (!path?.startsWith("/")) continue;
		const asset = new URL("../public" + path, import.meta.url);
		if (!statSync(asset, { throwIfNoEntry: false })?.isFile()) {
			throw new Error("Missing file at public" + path);
		}
	}
	return result.data;
}
