import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "@/app/api/github/projects/route";
import { getPublicRepositories } from "@/app/lib/github";
import { portfolioConfig } from "@/app/lib/portfolioConfig";

vi.mock("@/app/lib/portfolioConfig", () => ({
	portfolioConfig: {
		github: {
			loadProjects: true,
			username: "example",
			excludedRepositories: ["hidden"],
		},
	},
}));

vi.mock("@/app/lib/github", () => ({
	getPublicRepositories: vi.fn(),
}));

vi.mock("next/server", async (importOriginal) => ({
	...(await importOriginal<typeof import("next/server")>()),
	connection: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("next/cache", () => ({
	unstable_cache: (callback: () => unknown) => callback,
}));

const mockRepositories = [
	{
		id: 123,
		name: "PortfolioOS",
		description: "Desktop-inspired developer portfolio",
		html_url: "https://github.com/example/PortfolioOS",
		homepage: "https://example.com",
		language: "TypeScript",
		stargazers_count: 12,
		topics: ["nextjs", "typescript"],
		fork: false,
		archived: false,
	},
];

describe("GET /api/github/projects", () => {
	beforeEach(() => {
		portfolioConfig.github.loadProjects = true;
		vi.mocked(getPublicRepositories).mockReset();
	});

	it("skips GitHub requests for manually configured projects", async () => {
		portfolioConfig.github.loadProjects = false;

		const response = await GET();

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual([]);
		expect(getPublicRepositories).not.toHaveBeenCalled();
	});

	it("returns public repositories", async () => {
		vi.mocked(getPublicRepositories).mockResolvedValue(mockRepositories);

		const response = await GET();
		const data = await response.json();

		expect(response.status).toBe(200);
		expect(data).toEqual(mockRepositories);
		expect(getPublicRepositories).toHaveBeenCalledTimes(1);
		expect(getPublicRepositories).toHaveBeenCalledWith("example", ["hidden"]);
	});

	it("returns an empty array when no repositories are available", async () => {
		vi.mocked(getPublicRepositories).mockResolvedValue([]);

		const response = await GET();
		const data = await response.json();

		expect(response.status).toBe(200);
		expect(data).toEqual([]);
	});

	it("returns a 502 response when GitHub fails", async () => {
		vi.mocked(getPublicRepositories).mockRejectedValue(
			new Error("GitHub API unavailable"),
		);

		const response = await GET();
		const data = await response.json();

		expect(response.status).toBe(502);
		expect(data).toEqual({
			error: "Unable to load GitHub repositories.",
		});
	});
});
