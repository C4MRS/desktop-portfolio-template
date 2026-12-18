import { describe, expect, it } from "vitest";

import {
	filterDesktopSearchResults,
	type DesktopSearchResult,
} from "@/app/lib/desktop/desktopSearch";

const results: DesktopSearchResult[] = [
	{
		id: "application:files",
		title: "Files",
		description: "Application",
		category: "application",
		appId: "files",
	},
	{
		id: "project:portfolio",
		title: "PortfolioOS",
		description: "Developer portfolio",
		category: "project",
	},
	{
		id: "file:resume",
		title: "resume.pdf",
		description: "/home/visitor/documents/resume.pdf",
		category: "file",
	},
];

describe("desktop search", () => {
	it("returns applications when the query is empty", () => {
		const filtered = filterDesktopSearchResults(results, "");

		expect(filtered).toHaveLength(1);
		expect(filtered[0].category).toBe("application");
	});

	it("finds results by title", () => {
		const filtered = filterDesktopSearchResults(results, "portfolio");

		expect(filtered).toHaveLength(1);
		expect(filtered[0].title).toBe("PortfolioOS");
	});

	it("finds files by their path", () => {
		const filtered = filterDesktopSearchResults(results, "documents");

		expect(filtered).toHaveLength(1);
		expect(filtered[0].category).toBe("file");
	});

	it("is case insensitive", () => {
		const filtered = filterDesktopSearchResults(results, "FILES");

		expect(filtered).toHaveLength(1);
		expect(filtered[0].title).toBe("Files");
	});

	it("returns no results for an unmatched query", () => {
		expect(filterDesktopSearchResults(results, "unknown")).toEqual([]);
	});
});
