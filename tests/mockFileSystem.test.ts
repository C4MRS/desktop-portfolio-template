import { beforeEach, describe, expect, it, vi } from "vitest";

import {
	getPortfolioContact,
	getPortfolioEducation,
	getPortfolioExperience,
	getPortfolioProfile,
	getPortfolioProjectList,
	getPortfolioSkills,
} from "@/app/lib/portfolio/portfolioRepository";

import type {
	PortfolioContact,
	PortfolioEducation,
	PortfolioExperience,
	PortfolioProfile,
	PortfolioProject,
	PortfolioSkill,
} from "@/app/lib/portfolio/types";

import { mockFileSystem } from "@/app/lib/filesystem/mockFileSystem";
import {
	FileSystemError,
	PORTFOLIO_APPLICATION_MIME_TYPE,
	PORTFOLIO_PROJECT_MIME_TYPE,
} from "@/app/lib/filesystem/types";

vi.mock("@/app/lib/portfolioConfig", () => ({
	portfolioConfig: { resumePath: "/documents/resume.pdf" },
}));

vi.mock("@/app/lib/portfolio/portfolioRepository", () => ({
	getPortfolioProfile: vi.fn(),
	getPortfolioSkills: vi.fn(),
	getPortfolioExperience: vi.fn(),
	getPortfolioEducation: vi.fn(),
	getPortfolioContact: vi.fn(),
	getPortfolioProjectList: vi.fn(),
}));

const HOME = "/home/visitor";

const profile: PortfolioProfile = {
	name: "John Doe",
	role: "Full Stack Developer",
	bio: "Developer portfolio profile.",
	location: "Italy",
};

const skills: PortfolioSkill[] = [
	{
		id: "typescript",
		name: "TypeScript",
		category: "Programming Languages",
	},
];

const experience: PortfolioExperience[] = [
	{
		id: "experience-1",
		role: "Frontend Developer",
		company: "Example Company",
		startDate: "2024",
		description: "Frontend development.",
	},
];

const education: PortfolioEducation[] = [
	{
		id: "education-1",
		institution: "Example University",
		degree: "Bachelor's Degree",
		startDate: "2020",
		endDate: "2023",
	},
];

const contact: PortfolioContact = {
	email: "john@example.com",
	githubUrl: "https://github.com/example",
};

const project: PortfolioProject = {
	id: "portfolio-os",
	name: "PortfolioOS",
	description: "A desktop-inspired portfolio.",
	longDescription: "A portfolio built with Next.js and TypeScript.",
	technologies: ["Next.js", "TypeScript", "Tailwind CSS"],
	repositoryUrl: "https://github.com/example/portfolio-os",
	liveUrl: "https://example.com",
};

describe("Mock file system", () => {
	beforeEach(() => {
		vi.clearAllMocks();

		vi.mocked(getPortfolioProfile).mockReturnValue(profile);
		vi.mocked(getPortfolioSkills).mockReturnValue(skills);
		vi.mocked(getPortfolioExperience).mockReturnValue(experience);
		vi.mocked(getPortfolioEducation).mockReturnValue(education);
		vi.mocked(getPortfolioContact).mockReturnValue(contact);
		vi.mocked(getPortfolioProjectList).mockResolvedValue([
			project,
			{
				id: "taskflow",
				name: "TaskFlow",
				description: "A task management platform.",
				technologies: ["React", "Node.js"],
			},
			{
				id: "weatherly",
				name: "Weatherly",
				description: "A weather dashboard.",
				technologies: ["Next.js", "TypeScript"],
			},
			{
				id: "devnotes",
				name: "DevNotes",
				description: "A developer notes application.",
				technologies: ["React", "MongoDB"],
			},
		]);
	});

	it("resolves static directory entries without loading projects", async () => {
		const entry = await mockFileSystem.getEntry(HOME);

		expect(entry).toMatchObject({
			name: "visitor",
			path: HOME,
			type: "directory",
		});

		expect(getPortfolioProjectList).not.toHaveBeenCalled();
	});

	it("lists the home directory", async () => {
		const entries = await mockFileSystem.readDirectory(HOME);
		const names = entries.map((entry) => entry.name);

		expect(names).toContain("documents");
		expect(names).toContain("projects");
		expect(names).toContain("about");
		expect(names).toContain("experience");
		expect(names).toContain("education");
		expect(names).toContain("skills");
		expect(names).toContain("contact");
		expect(names).toContain("README.md");
	});

	it("lists project directories from the portfolio repository", async () => {
		const entries = await mockFileSystem.readDirectory(`${HOME}/projects`);

		expect(entries).toContainEqual(
			expect.objectContaining({
				name: "portfolio-os",
				path: `${HOME}/projects/portfolio-os`,
				type: "directory",
			}),
		);

		expect(getPortfolioProjectList).toHaveBeenCalled();
	});

	it("lists project.json inside a project directory", async () => {
		const entries = await mockFileSystem.readDirectory(
			`${HOME}/projects/portfolio-os`,
		);

		expect(entries).toContainEqual(
			expect.objectContaining({
				name: "project.json",
				path: `${HOME}/projects/portfolio-os/project.json`,
				type: "file",
				mimeType: "application/json",
			}),
		);
	});

	it("reads the profile JSON file", async () => {
		const content = await mockFileSystem.readFile(`${HOME}/about/profile.json`);

		expect(JSON.parse(content)).toEqual(profile);
		expect(getPortfolioProfile).toHaveBeenCalledOnce();
		expect(getPortfolioProjectList).not.toHaveBeenCalled();
	});

	it("reads the skills JSON file", async () => {
		const content = await mockFileSystem.readFile(`${HOME}/skills/skills.json`);

		expect(JSON.parse(content)).toEqual(skills);
	});

	it("reads the experience JSON file", async () => {
		const content = await mockFileSystem.readFile(
			`${HOME}/experience/experience.json`,
		);

		expect(JSON.parse(content)).toEqual(experience);
	});

	it("reads the education JSON file", async () => {
		const content = await mockFileSystem.readFile(
			`${HOME}/education/education.json`,
		);

		expect(JSON.parse(content)).toEqual(education);
	});

	it("reads the contact JSON file", async () => {
		const content = await mockFileSystem.readFile(
			`${HOME}/contact/contact.json`,
		);

		expect(JSON.parse(content)).toEqual(contact);
	});

	it("reads a project JSON file", async () => {
		const content = await mockFileSystem.readFile(
			`${HOME}/projects/portfolio-os/project.json`,
		);

		expect(JSON.parse(content)).toEqual(project);
	});

	it("reads the README file", async () => {
		const content = await mockFileSystem.readFile(`${HOME}/README.md`);

		expect(content).toContain("# PortfolioOS");
		expect(content).toContain("about/profile.json");
	});

	it("denies access to protected files", async () => {
		await expect(
			mockFileSystem.getEntry(`${HOME}/documents/notes.txt`),
		).rejects.toMatchObject({
			code: "ACCESS_DENIED",
		});

		await expect(
			mockFileSystem.readFile(`${HOME}/documents/notes.txt`),
		).rejects.toMatchObject({
			code: "ACCESS_DENIED",
		});
	});

	it("does not read PDF files as text", async () => {
		await expect(
			mockFileSystem.readFile(`${HOME}/documents/resume.pdf`),
		).rejects.toMatchObject({
			code: "UNSUPPORTED_FILE_TYPE",
		});
	});

	it("rejects reading a directory as a file", async () => {
		await expect(
			mockFileSystem.readFile(`${HOME}/projects`),
		).rejects.toMatchObject({
			code: "NOT_A_FILE",
		});
	});

	it("rejects listing a file as a directory", async () => {
		await expect(
			mockFileSystem.readDirectory(`${HOME}/README.md`),
		).rejects.toMatchObject({
			code: "NOT_A_DIRECTORY",
		});
	});

	it("returns NOT_FOUND for an unknown path", async () => {
		await expect(
			mockFileSystem.getEntry(`${HOME}/missing`),
		).rejects.toMatchObject({
			code: "NOT_FOUND",
		});
	});

	it("returns NOT_FOUND for an unknown file", async () => {
		await expect(
			mockFileSystem.readFile(`${HOME}/missing.txt`),
		).rejects.toMatchObject({
			code: "NOT_FOUND",
		});
	});

	it("normalizes paths before resolving entries", async () => {
		const entry = await mockFileSystem.getEntry(
			`${HOME}/projects/../documents`,
		);

		expect(entry.path).toBe(`${HOME}/documents`);
	});

	it("throws FileSystemError for missing entries", async () => {
		await expect(
			mockFileSystem.getEntry(`${HOME}/missing`),
		).rejects.toBeInstanceOf(FileSystemError);
	});

	it("returns direct children and the application shortcut of a directory", async () => {
		const entries = await mockFileSystem.readDirectory(`${HOME}/experience`);

		expect(entries.map((entry) => entry.name)).toEqual([
			"experience.json",
			"Open in Experience",
		]);

		expect(entries).toContainEqual(
			expect.objectContaining({
				name: "experience.json",
				path: `${HOME}/experience/experience.json`,
				type: "file",
				mimeType: "application/json",
			}),
		);

		expect(entries).toContainEqual(
			expect.objectContaining({
				name: "Open in Experience",
				path: `${HOME}/experience/open-in-experience.portfolio`,
				type: "file",
				mimeType: PORTFOLIO_APPLICATION_MIME_TYPE,
			}),
		);
	});

	it("does not add application shortcuts to the documents directory", async () => {
		const entries = await mockFileSystem.readDirectory(`${HOME}/documents`);

		expect(
			entries.some(
				(entry) => entry.mimeType === PORTFOLIO_APPLICATION_MIME_TYPE,
			),
		).toBe(false);
	});

	it("returns only project directories inside the projects directory", async () => {
		const entries = await mockFileSystem.readDirectory(`${HOME}/projects`);

		expect(entries.map((entry) => entry.name).sort()).toEqual([
			"devnotes",
			"portfolio-os",
			"taskflow",
			"weatherly",
		]);
	});

	it("returns project.json and the visual shortcut inside a project directory", async () => {
		const entries = await mockFileSystem.readDirectory(
			`${HOME}/projects/devnotes`,
		);

		expect(entries.map((entry) => entry.name)).toEqual([
			"project.json",
			"Open in Projects",
		]);

		expect(entries).toContainEqual(
			expect.objectContaining({
				name: "project.json",
				path: `${HOME}/projects/devnotes/project.json`,
				type: "file",
				mimeType: "application/json",
			}),
		);

		expect(entries).toContainEqual(
			expect.objectContaining({
				name: "Open in Projects",
				path: `${HOME}/projects/devnotes/open-in-projects.portfolio`,
				type: "file",
				mimeType: PORTFOLIO_PROJECT_MIME_TYPE,
			}),
		);
	});
});
