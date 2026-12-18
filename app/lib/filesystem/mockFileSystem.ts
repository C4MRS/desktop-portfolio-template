import {
	getPortfolioContact,
	getPortfolioEducation,
	getPortfolioExperience,
	getPortfolioProfile,
	getPortfolioProjectList,
	getPortfolioSkills,
} from "@/app/lib/portfolio/portfolioRepository";
import { portfolioConfig } from "@/app/lib/portfolioConfig";
import type { PortfolioProject } from "@/app/lib/portfolio/types";

import { normalizePath, PROJECTS_PATH as PROJECTS, resolvePath } from "./path";
import {
	FileSystemError,
	PORTFOLIO_PROJECT_MIME_TYPE,
	PORTFOLIO_APPLICATION_MIME_TYPE,
	type FileSystem,
	type FileSystemEntry,
} from "./types";

const HOME = "/home/visitor";
const DOCUMENTS = `${HOME}/documents`;

const INACCESSIBLE_PATHS = new Set([`${DOCUMENTS}/notes.txt`]);

const desktopEntries: FileSystemEntry[] = [
	{ id: "root", name: "/", path: "/", type: "directory" },
	{ id: "home", name: "home", path: "/home", type: "directory" },
	{ id: "visitor", name: "visitor", path: HOME, type: "directory" },

	{ id: "documents", name: "documents", path: DOCUMENTS, type: "directory" },
	{ id: "projects", name: "projects", path: PROJECTS, type: "directory" },

	{ id: "about", name: "about", path: `${HOME}/about`, type: "directory" },
	{
		id: "experience",
		name: "experience",
		path: `${HOME}/experience`,
		type: "directory",
	},
	{
		id: "education",
		name: "education",
		path: `${HOME}/education`,
		type: "directory",
	},
	{ id: "skills", name: "skills", path: `${HOME}/skills`, type: "directory" },
	{
		id: "contact",
		name: "contact",
		path: `${HOME}/contact`,
		type: "directory",
	},

	{
		id: "resume",
		name: "resume.pdf",
		path: `${DOCUMENTS}/resume.pdf`,
		type: "file",
		mimeType: "application/pdf",
	},
	{
		id: "notes",
		name: "notes.txt",
		path: `${DOCUMENTS}/notes.txt`,
		type: "file",
		mimeType: "text/plain",
	},
	{
		id: "readme",
		name: "README.md",
		path: `${HOME}/README.md`,
		type: "file",
		mimeType: "text/markdown",
	},
	{
		id: "profile-json",
		name: "profile.json",
		path: `${HOME}/about/profile.json`,
		type: "file",
		mimeType: "application/json",
	},
	{
		id: "experience-json",
		name: "experience.json",
		path: `${HOME}/experience/experience.json`,
		type: "file",
		mimeType: "application/json",
	},
	{
		id: "education-json",
		name: "education.json",
		path: `${HOME}/education/education.json`,
		type: "file",
		mimeType: "application/json",
	},
	{
		id: "skills-json",
		name: "skills.json",
		path: `${HOME}/skills/skills.json`,
		type: "file",
		mimeType: "application/json",
	},
	{
		id: "contact-json",
		name: "contact.json",
		path: `${HOME}/contact/contact.json`,
		type: "file",
		mimeType: "application/json",
	},
];

const staticEntries = desktopEntries.filter(
	(entry) => entry.id !== "resume" || portfolioConfig.resumePath !== null,
);

function slugify(value: string): string {
	return (
		value
			.toLowerCase()
			.trim()
			.replace(/[^a-z0-9]+/g, "-")
			.replace(/^-|-$/g, "") || "project"
	);
}

function getProjectDirectoryName(project: PortfolioProject): string {
	return slugify(project.id || project.name);
}

export function createProjectEntries(
	projects: PortfolioProject[],
): FileSystemEntry[] {
	return projects.flatMap((project) => {
		const directoryName = getProjectDirectoryName(project);
		const directoryPath = `${PROJECTS}/${directoryName}`;

		return [
			{
				id: `project-${project.id}`,
				name: directoryName,
				path: directoryPath,
				type: "directory" as const,
			},
			{
				id: `project-file-${project.id}`,
				name: "project.json",
				path: `${directoryPath}/project.json`,
				type: "file" as const,
				mimeType: "application/json",
			},
			{
				id: `project-shortcut-${project.id}`,
				name: "Open in Projects",
				path: `${directoryPath}/open-in-projects.portfolio`,
				type: "file" as const,
				mimeType: PORTFOLIO_PROJECT_MIME_TYPE,
			},
		];
	});
}

const applicationShortcuts = [
	{
		id: "about",
		name: "Open in About Me",
		directory: `${HOME}/about`,
		appId: "about",
	},
	{
		id: "experience",
		name: "Open in Experience",
		directory: `${HOME}/experience`,
		appId: "experience",
	},
	{
		id: "education",
		name: "Open in Education",
		directory: `${HOME}/education`,
		appId: "education",
	},
	{
		id: "skills",
		name: "Open in Skills",
		directory: `${HOME}/skills`,
		appId: "skills",
	},
	{
		id: "contact",
		name: "Open in Contact",
		directory: `${HOME}/contact`,
		appId: "contact",
	},
] as const;

function createApplicationShortcutEntries(): FileSystemEntry[] {
	return applicationShortcuts.map((shortcut) => ({
		id: `${shortcut.id}-shortcut`,
		name: shortcut.name,
		path: `${shortcut.directory}/open-in-${shortcut.id}.portfolio`,
		type: "file",
		mimeType: PORTFOLIO_APPLICATION_MIME_TYPE,
	}));
}

function isDirectChild(parentPath: string, childPath: string): boolean {
	if (childPath === parentPath) {
		return false;
	}

	if (parentPath === "/") {
		if (!childPath.startsWith("/")) {
			return false;
		}

		const relativePath = childPath.slice(1);

		return relativePath.length > 0 && !relativePath.includes("/");
	}

	const prefix = `${parentPath}/`;

	if (!childPath.startsWith(prefix)) {
		return false;
	}

	const relativePath = childPath.slice(prefix.length);

	return relativePath.length > 0 && !relativePath.includes("/");
}

function throwIfInaccessible(path: string): void {
	if (INACCESSIBLE_PATHS.has(path)) {
		throw new FileSystemError("ACCESS_DENIED", "Permission denied.");
	}
}

async function findEntry(path: string): Promise<FileSystemEntry> {
	const normalizedPath = normalizePath(path);

	throwIfInaccessible(normalizedPath);

	const staticEntry = staticEntries.find(
		(entry) => entry.path === normalizedPath,
	);

	if (staticEntry) {
		return staticEntry;
	}

	if (normalizedPath.startsWith(`${PROJECTS}/`)) {
		const projects = await getPortfolioProjectList();

		const projectEntry = createProjectEntries(projects).find(
			(entry) => entry.path === normalizedPath,
		);

		if (projectEntry) {
			return projectEntry;
		}
	}

	const applicationShortcut = createApplicationShortcutEntries().find(
		(entry) => entry.path === normalizedPath,
	);

	if (applicationShortcut) {
		return applicationShortcut;
	}

	throw new FileSystemError("NOT_FOUND", `Path not found: ${normalizedPath}`);
}

async function readPortfolioFile(path: string): Promise<string | null> {
	switch (path) {
		case `${HOME}/about/profile.json`:
			return JSON.stringify(getPortfolioProfile(), null, 2);

		case `${HOME}/experience/experience.json`:
			return JSON.stringify(getPortfolioExperience(), null, 2);

		case `${HOME}/education/education.json`:
			return JSON.stringify(getPortfolioEducation(), null, 2);

		case `${HOME}/skills/skills.json`:
			return JSON.stringify(getPortfolioSkills(), null, 2);

		case `${HOME}/contact/contact.json`:
			return JSON.stringify(getPortfolioContact(), null, 2);

		case `${HOME}/README.md`:
			return [
				"# PortfolioOS",
				"",
				"A desktop-inspired portfolio running in the browser.",
				"",
				"## Directories",
				"- about/profile.json: profile information",
				"- projects/: project details",
				"- experience/experience.json: work experience",
				"- education/education.json: education history",
				"- skills/skills.json: technical skills",
				"- contact/contact.json: contact information",
			].join("\n");

		default:
			return null;
	}
}

export const mockFileSystem: FileSystem = {
	resolvePath,

	async getEntry(path) {
		return findEntry(path);
	},

	async readDirectory(path) {
		const directory = await findEntry(path);

		if (directory.type !== "directory") {
			throw new FileSystemError(
				"NOT_A_DIRECTORY",
				`Not a directory: ${directory.path}`,
			);
		}

		const entries = staticEntries.filter((entry) =>
			isDirectChild(directory.path, entry.path),
		);

		if (directory.path !== DOCUMENTS) {
			const applicationShortcuts = createApplicationShortcutEntries();

			entries.push(
				...applicationShortcuts.filter((entry) =>
					isDirectChild(directory.path, entry.path),
				),
			);
		}

		if (
			directory.path === PROJECTS ||
			directory.path.startsWith(`${PROJECTS}/`)
		) {
			const projects = await getPortfolioProjectList();
			const projectEntries = createProjectEntries(projects);

			entries.push(
				...projectEntries.filter((entry) =>
					isDirectChild(directory.path, entry.path),
				),
			);

			const shortcuts = createApplicationShortcutEntries();

			entries.push(
				...shortcuts.filter((entry) =>
					isDirectChild(directory.path, entry.path),
				),
			);
		}

		return entries;
	},

	async readFile(path) {
		const normalizedPath = normalizePath(path);

		throwIfInaccessible(normalizedPath);

		const entry = await findEntry(normalizedPath);

		if (entry.type !== "file") {
			throw new FileSystemError("NOT_A_FILE", `Not a file: ${entry.path}`);
		}

		if (entry.mimeType === "application/pdf") {
			throw new FileSystemError(
				"UNSUPPORTED_FILE_TYPE",
				"Binary files cannot be displayed in the terminal.",
			);
		}

		if (entry.mimeType === PORTFOLIO_PROJECT_MIME_TYPE) {
			const projectDirectory = normalizedPath.split("/").at(-2);

			const projects = await getPortfolioProjectList();

			const project = projects.find(
				(item) => getProjectDirectoryName(item) === projectDirectory,
			);

			if (!project) {
				throw new FileSystemError(
					"NOT_FOUND",
					"Project associated with this shortcut was not found.",
				);
			}

			return [
				`PortfolioOS project shortcut: ${project.name}`,
				"",
				"Open this item in File Explorer to view the project.",
			].join("\n");
		}

		const staticContent = await readPortfolioFile(normalizedPath);

		if (staticContent !== null) {
			return staticContent;
		}

		const projectMatch = normalizedPath.match(
			/^\/home\/visitor\/projects\/([^/]+)\/project\.json$/,
		);

		if (projectMatch) {
			const projects = await getPortfolioProjectList();

			const project = projects.find(
				(item) => getProjectDirectoryName(item) === projectMatch[1],
			);

			if (project) {
				return JSON.stringify(project, null, 2);
			}
		}

		throw new FileSystemError(
			"NOT_FOUND",
			`File content not found: ${normalizedPath}`,
		);
	},
};
