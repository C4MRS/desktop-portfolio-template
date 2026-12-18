import { connection, NextResponse } from "next/server";
import { unstable_cache } from "next/cache";

import { getPublicRepositories } from "@/app/lib/github";
import { portfolioConfig } from "@/app/lib/portfolioConfig";

// Next.js includes the account and exclusion list arguments in the cache key.
const getCachedRepositories = unstable_cache(
	getPublicRepositories,
	["portfolio-github-repositories-with-languages"],
	{ revalidate: 3600 },
);

export async function GET() {
	// Never contact GitHub during a build, even when the data is cacheable.
	await connection();

	const { github } = portfolioConfig;
	if (!github.loadProjects) return NextResponse.json([]);

	try {
		const repositories = await getCachedRepositories(
			github.username,
			github.excludedRepositories,
		);

		return NextResponse.json(repositories);
	} catch {
		return NextResponse.json(
			{ error: "Unable to load GitHub repositories." },
			{ status: 502 },
		);
	}
}
