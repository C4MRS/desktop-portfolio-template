import { afterEach, describe, expect, it, vi } from "vitest";

import { getPortfolioProjects } from "@/app/lib/github";

describe("getPortfolioProjects", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("returns repositories from the internal API", async () => {
		const repositories = [
			{
				id: 123,
				name: "PortfolioOS",
				description: "Desktop portfolio",
				html_url: "https://github.com/example/PortfolioOS",
				homepage: null,
				language: "TypeScript",
				stargazers_count: 5,
				topics: [],
				fork: false,
				archived: false,
			},
		];

		const fetchMock = vi.fn().mockResolvedValue({
			ok: true,
			json: async () => repositories,
		});

		vi.stubGlobal("fetch", fetchMock);

		const result = await getPortfolioProjects();

		expect(result).toEqual(repositories);

		expect(fetchMock).toHaveBeenCalledWith("/api/github/projects");
	});

	it("throws an error when the internal API fails", async () => {
		const fetchMock = vi.fn().mockResolvedValue({
			ok: false,
		});

		vi.stubGlobal("fetch", fetchMock);

		await expect(getPortfolioProjects()).rejects.toThrow(
			"Unable to load GitHub repositories.",
		);
	});
});
