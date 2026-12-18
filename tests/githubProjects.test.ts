import { describe, expect, it } from "vitest";

import { mapRepositoriesToExplorerItems } from "@/app/lib/githubProjects";

import type { GitHubRepository } from "@/app/lib/github";

describe("mapRepositoriesToExplorerItems", () => {
	it("converts GitHub repositories into File Explorer items", () => {
		const repositories: GitHubRepository[] = [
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

		const result = mapRepositoriesToExplorerItems(repositories);

		expect(result).toEqual([
			{
				id: "123",
				name: "PortfolioOS",
				type: "directory",
				path: "/home/visitor/projects/PortfolioOS",
			},
		]);
	});

	it("returns an empty array when there are no repositories", () => {
		expect(mapRepositoriesToExplorerItems([])).toEqual([]);
	});
});
