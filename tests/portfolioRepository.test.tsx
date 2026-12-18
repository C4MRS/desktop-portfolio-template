import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ProjectsViewer from "@/app/components/applications/projects/ProjectViewer";
import { getDesktopSearchResults } from "@/app/lib/desktop/desktopSearch";
import { mockFileSystem } from "@/app/lib/filesystem/mockFileSystem";
import { resolvePDFSource } from "@/app/lib/pdf/resolvePDFSource";
import {
	getPortfolioContact,
	getPortfolioData,
	getPortfolioProjectList,
} from "@/app/lib/portfolio/portfolioRepository";
import { portfolioConfig } from "@/app/lib/portfolioConfig";

vi.mock("@/app/lib/portfolioConfig", () => ({
	portfolioConfig: {
		schemaVersion: 1,
		profile: { name: "Alex", role: "Developer", bio: "I build apps." },
		contact: { email: "alex@example.com" },
		github: { loadProjects: false, username: "alex", excludedRepositories: [] },
		resumePath: "/docs/cv.pdf",
		skills: [],
		experience: [],
		education: [],
		projects: [
			{ id: "local", name: "Local app", description: "Demo", technologies: [] },
		],
	},
}));

const repository = {
	id: 42,
	name: "Remote app",
	description: null,
	language: "TypeScript",
	topics: ["TypeScript", "web"],
	html_url: "https://github.com/alex/app",
	homepage: null,
	stargazers_count: 7,
};

const fetchMock = vi.fn();

describe("portfolio data sources", () => {
	beforeEach(() => {
		portfolioConfig.github = {
			loadProjects: false,
			username: "alex",
			excludedRepositories: [],
		};
		vi.stubGlobal("fetch", fetchMock.mockReset());
	});

	afterEach(() => vi.unstubAllGlobals());

	it("uses configured content across the desktop without a network request", async () => {
		const data = await getPortfolioData();
		expect(data).toMatchObject({
			profile: portfolioConfig.profile,
			skills: [],
			education: [],
			experience: [],
			contact: {
				email: "alex@example.com",
				githubUrl: "https://github.com/alex",
			},
			projects: portfolioConfig.projects,
		});
		expect(
			JSON.parse(
				await mockFileSystem.readFile("/home/visitor/about/profile.json"),
			),
		).toEqual(data.profile);
		expect(
			JSON.parse(
				await mockFileSystem.readFile(
					"/home/visitor/projects/local/project.json",
				),
			),
		).toEqual(data.projects[0]);
		expect(resolvePDFSource("/home/visitor/documents/resume.pdf")).toBe(
			"/docs/cv.pdf",
		);
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it("omits the GitHub contact when no username is set", () => {
		portfolioConfig.github.username = "";
		expect(getPortfolioContact()).toEqual({ email: "alex@example.com" });
	});

	it("maps API data and reuses a single request to index all project files", async () => {
		portfolioConfig.github.loadProjects = true;
		fetchMock.mockResolvedValue({
			ok: true,
			json: async () => [repository, { ...repository, id: 43 }],
		});
		const results = await getDesktopSearchResults();
		expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/github/projects");
		expect(
			results.find((item) => item.id === "project:42")?.project,
		).toMatchObject({
			name: "Remote app",
			technologies: ["TypeScript", "web"],
			stars: 7,
			repositoryUrl: repository.html_url,
		});
		expect(results.map((item) => item.path)).toContain(
			"/home/visitor/projects/43/project.json",
		);
	});

	it("shows every language on the card and in details without duplicate topics", async () => {
		portfolioConfig.github.loadProjects = true;
		const languages = [
			"JavaScript",
			"TypeScript",
			"CSS",
			"Dockerfile",
			"Shell",
		];
		fetchMock.mockResolvedValueOnce(
			Response.json([
				{
					...repository,
					name: "Multilingual app",
					language: "JavaScript",
					languages,
					topics: ["typescript", "web"],
				},
			]),
		);

		render(<ProjectsViewer />);
		const card = await screen.findByRole("button", {
			name: "View details for Multilingual app",
		});
		for (const name of [...languages, "web"]) {
			expect(within(card).getByText(name)).toBeInTheDocument();
		}
		expect(within(card).queryByText("typescript")).not.toBeInTheDocument();
		fireEvent.click(card);
		expect(
			screen.getByRole("heading", { name: "Technologies" }),
		).toBeInTheDocument();
		for (const name of [...languages, "web"]) {
			expect(screen.getByText(name)).toBeInTheDocument();
		}
		expect(screen.queryByText("typescript")).not.toBeInTheDocument();
		expect(fetchMock).toHaveBeenCalledTimes(1);
	});

	it("keeps local apps and files searchable without substituting demo projects on failure", async () => {
		portfolioConfig.github.loadProjects = true;
		fetchMock.mockResolvedValue({ ok: false });
		await expect(getPortfolioProjectList()).rejects.toThrow(
			"Unable to load GitHub repositories.",
		);
		const results = await getDesktopSearchResults();
		expect(results.some((item) => item.category === "application")).toBe(true);
		expect(results.some((item) => item.title === "resume.pdf")).toBe(true);
		expect(results.some((item) => item.category === "project")).toBe(false);
	});

	it("distinguishes an outage from an empty account and lets the visitor retry", async () => {
		portfolioConfig.github.loadProjects = true;
		fetchMock
			.mockRejectedValueOnce(new Error("offline"))
			.mockResolvedValueOnce({ ok: true, json: async () => [] })
			.mockResolvedValueOnce({ ok: true, json: async () => [repository] });
		render(<ProjectsViewer />);
		expect(
			await screen.findByText("Unable to load GitHub projects"),
		).toBeInTheDocument();
		expect(screen.queryByText("Local app")).not.toBeInTheDocument();
		const refresh = screen.getByRole("button", { name: "Refresh projects" });
		fireEvent.click(refresh);
		expect(
			await screen.findByText("No projects available"),
		).toBeInTheDocument();
		fireEvent.click(refresh);
		expect(await screen.findByText("Remote app")).toBeInTheDocument();
	});
});
