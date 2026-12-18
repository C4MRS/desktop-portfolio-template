import { APPLICATION_REGISTRY } from "@/app/lib/applicationRegistry";
import {
	createProjectEntries,
	mockFileSystem,
} from "@/app/lib/filesystem/mockFileSystem";
import { PROJECTS_PATH } from "@/app/lib/filesystem/path";
import { getPortfolioProjectList } from "@/app/lib/portfolio/portfolioRepository";
import type { PortfolioProject } from "@/app/lib/portfolio/types";
import type { FileSystemEntry } from "@/app/lib/filesystem/types";
import type { ApplicationId } from "@/app/types/application";

export type DesktopSearchCategory = "application" | "project" | "file";

export interface DesktopSearchResult {
	id: string;
	title: string;
	description: string;
	category: DesktopSearchCategory;
	appId?: ApplicationId;
	path?: string;
	file?: FileSystemEntry;
	project?: PortfolioProject;
}

const SEARCHABLE_APPLICATIONS: DesktopSearchResult[] = Object.values(
	APPLICATION_REGISTRY,
)
	.filter(
		(application) => application.id !== "pdf" && application.id !== "resume",
	)
	.map((application) => ({
		id: `application:${application.id}`,
		title: application.title,
		description: "Application",
		category: "application",
		appId: application.id,
	}));

async function readAllFileEntries(
	directoryPath: string,
	projects: PortfolioProject[],
	visited = new Set<string>(),
): Promise<FileSystemEntry[]> {
	if (visited.has(directoryPath)) {
		return [];
	}

	visited.add(directoryPath);

	// Reuse the search snapshot instead of fetching GitHub for every directory.
	if (directoryPath === PROJECTS_PATH) return createProjectEntries(projects);

	try {
		const entries = await mockFileSystem.readDirectory(directoryPath);
		const results: FileSystemEntry[] = [...entries];

		for (const entry of entries) {
			if (entry.type !== "directory") {
				continue;
			}

			const children = await readAllFileEntries(entry.path, projects, visited);
			results.push(...children);
		}

		return results;
	} catch {
		// Unavailable directories are skipped so the remaining results stay searchable.
		return [];
	}
}

function createFileResults(entries: FileSystemEntry[]): DesktopSearchResult[] {
	return entries.map((entry) => ({
		id: `file:${entry.path}`,
		title: entry.name,
		description: entry.path,
		category: "file",
		path: entry.path,
		file: entry,
	}));
}

function createProjectResults(
	projects: PortfolioProject[],
): DesktopSearchResult[] {
	return projects.map((project) => ({
		id: `project:${project.id}`,
		title: project.name,
		description: project.description,
		category: "project",
		project,
	}));
}

export async function getDesktopSearchResults(): Promise<
	DesktopSearchResult[]
> {
	// Applications and documents remain searchable when GitHub is unavailable.
	const projects = await getPortfolioProjectList().catch(() => []);
	const fileEntries = await readAllFileEntries("/home/visitor", projects);

	return [
		...SEARCHABLE_APPLICATIONS,
		...createProjectResults(projects),
		...createFileResults(fileEntries),
	];
}

export function filterDesktopSearchResults(
	results: DesktopSearchResult[],
	query: string,
): DesktopSearchResult[] {
	const normalizedQuery = query.trim().toLocaleLowerCase();

	if (!normalizedQuery) {
		return results.filter((result) => result.category === "application");
	}

	return results
		.map((result) => {
			const title = result.title.toLocaleLowerCase();
			const description = result.description.toLocaleLowerCase();

			let score = 0;

			if (title === normalizedQuery) {
				score = 100;
			} else if (title.startsWith(normalizedQuery)) {
				score = 75;
			} else if (title.includes(normalizedQuery)) {
				score = 50;
			} else if (description.includes(normalizedQuery)) {
				score = 25;
			}

			return { result, score };
		})
		.filter((item) => item.score > 0)
		.sort((a, b) => b.score - a.score)
		.map((item) => item.result);
}
