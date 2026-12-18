import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import DesktopIcons from "@/app/components/desktop/DesktopIcons";
import { getDesktopSearchResults } from "@/app/lib/desktop/desktopSearch";
import { mockFileSystem } from "@/app/lib/filesystem/mockFileSystem";
import { resolvePDFSource } from "@/app/lib/pdf/resolvePDFSource";

vi.mock("@/app/lib/portfolioConfig", () => ({
	portfolioConfig: {
		resumePath: null,
		github: { loadProjects: false },
		projects: [],
	},
}));

describe("profiles without a résumé", () => {
	it("omits the PDF from desktop, documents, search and direct lookups", async () => {
		render(<DesktopIcons />);
		expect(
			screen.queryByRole("button", { name: "Resume.pdf" }),
		).not.toBeInTheDocument();
		const documents = "/home/visitor/documents";
		const path = documents + "/resume.pdf";
		const files = await mockFileSystem.readDirectory(documents);
		expect(files.some((file) => file.path === path)).toBe(false);
		expect(
			(await getDesktopSearchResults()).some((item) => item.path === path),
		).toBe(false);
		await expect(mockFileSystem.getEntry(path)).rejects.toMatchObject({
			code: "NOT_FOUND",
		});
		expect(resolvePDFSource(path)).toBeNull();
	});
});
