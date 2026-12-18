import type { GitHubRepository } from "./github";

import type { FileExplorerItem } from "@/app/components/applications/file-explorer/types";

import { PROJECTS_PATH } from "./filesystem/path";

export function mapRepositoriesToExplorerItems(
	repositories: GitHubRepository[],
): FileExplorerItem[] {
	return repositories.map((repository) => ({
		id: String(repository.id),
		name: repository.name,
		type: "directory",
		path: `${PROJECTS_PATH}/${repository.name}`,
	}));
}
