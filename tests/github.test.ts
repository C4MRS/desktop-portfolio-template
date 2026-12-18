import { afterEach, describe, expect, it, vi } from "vitest";

import { getPublicRepositories } from "@/app/lib/github";

describe("getPublicRepositories", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("returns public repositories that are not excluded", async () => {
		const repositories = [
			{
				id: 1,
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
			{
				id: 2,
				name: "ForkedProject",
				description: null,
				html_url: "https://github.com/example/ForkedProject",
				homepage: null,
				language: null,
				stargazers_count: 0,
				topics: [],
				fork: true,
				archived: false,
			},
			{
				id: 3,
				name: "OldProject",
				description: null,
				html_url: "https://github.com/example/OldProject",
				homepage: null,
				language: "JavaScript",
				stargazers_count: 0,
				topics: [],
				fork: false,
				archived: true,
			},
		];

		vi.stubGlobal(
			"fetch",
			vi
				.fn()
				.mockResolvedValueOnce(Response.json(repositories))
				.mockImplementation(async () => Response.json({})),
		);

		const result = await getPublicRepositories("example");

		expect(result).toEqual(repositories);
		expect(result).toHaveLength(3);
	});

	it("filters configured repository names without case sensitivity", async () => {
		const repositories = [
			{ name: "EXAMPLE" },
			{ name: "PrivateDemo" },
			{ name: "Project" },
		];
		vi.stubGlobal(
			"fetch",
			vi
				.fn()
				.mockResolvedValueOnce(Response.json(repositories))
				.mockResolvedValueOnce(Response.json({})),
		);

		expect(await getPublicRepositories("example", ["privatedemo"])).toEqual([
			{ name: "Project" },
		]);
	});

	it("loads all languages by byte count only for included repositories", async () => {
		const fetchMock = vi
			.fn()
			.mockResolvedValueOnce(
				Response.json([
					{ name: "example" },
					{ name: "hidden" },
					{ name: "Kinetix", language: "JavaScript" },
				]),
			)
			.mockResolvedValueOnce(
				Response.json({
					CSS: 2295,
					JavaScript: 79939,
					Dockerfile: 627,
					TypeScript: 59308,
				}),
			);
		vi.stubGlobal("fetch", fetchMock);

		const projects = await getPublicRepositories("example", ["HIDDEN"]);

		expect(fetchMock).toHaveBeenCalledTimes(2);
		expect(fetchMock.mock.calls[1][0]).toBe(
			"https://api.github.com/repos/example/Kinetix/languages",
		);
		expect(projects).toEqual([
			{
				name: "Kinetix",
				language: "JavaScript",
				languages: ["JavaScript", "TypeScript", "CSS", "Dockerfile"],
			},
		]);
	});

	it("keeps projects and their primary language when one lookup fails", async () => {
		const repositories = [
			{ name: "timeout", language: "Rust" },
			{ name: "unavailable", language: "JavaScript" },
			{ name: "empty", language: null },
			{ name: "working", language: "Python" },
		];
		vi.stubGlobal(
			"fetch",
			vi
				.fn()
				.mockResolvedValueOnce(Response.json(repositories))
				.mockRejectedValueOnce(new Error("timeout"))
				.mockResolvedValueOnce(new Response(null, { status: 503 }))
				.mockResolvedValueOnce(Response.json({}))
				.mockResolvedValueOnce(Response.json({ Python: 80, Shell: 20 })),
		);

		expect(await getPublicRepositories("example")).toEqual([
			...repositories.slice(0, 3),
			{ ...repositories[3], languages: ["Python", "Shell"] },
		]);
	});

	it("stops scheduling language requests when GitHub rate limits the queue", async () => {
		const repositories = Array.from({ length: 10 }, (_, id) => ({
			name: "project-" + id,
			language: "Go",
		}));
		const fetchMock = vi
			.fn()
			.mockResolvedValueOnce(Response.json(repositories))
			.mockImplementation(async () => new Response(null, { status: 429 }));
		vi.stubGlobal("fetch", fetchMock);

		expect(await getPublicRepositories("example")).toEqual(repositories);
		// The repository list and the four lookups already in flight.
		expect(fetchMock).toHaveBeenCalledTimes(5);
	});

	it("throws an error when the GitHub request fails", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue({
				ok: false,
			}),
		);

		await expect(getPublicRepositories("example")).rejects.toThrow(
			"Failed to fetch GitHub repositories.",
		);
	});
	it("excludes the GitHub profile repository", async () => {
		const repositories = [
			{
				id: 1,
				name: "example",
				description: "GitHub profile README",
				html_url: "https://github.com/example/example",
				homepage: null,
				language: null,
				stargazers_count: 0,
				topics: [],
				fork: false,
				archived: false,
			},
			{
				id: 2,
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

		vi.stubGlobal(
			"fetch",
			vi
				.fn()
				.mockResolvedValueOnce(Response.json(repositories))
				.mockImplementation(async () => Response.json({})),
		);

		const result = await getPublicRepositories("example");

		expect(result).toHaveLength(1);
		expect(result[0].name).toBe("PortfolioOS");
	});
});
