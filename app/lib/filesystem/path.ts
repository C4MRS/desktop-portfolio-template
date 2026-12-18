import { FileSystemError } from "./types";

export const PROJECTS_PATH = "/home/visitor/projects";

export function normalizePath(path: string): string {
	if (!path.startsWith("/")) {
		throw new FileSystemError(
			"INVALID_PATH",
			"An absolute path must start with '/'.",
		);
	}

	const segments = path.split("/");
	const normalizedSegments: string[] = [];

	for (const segment of segments) {
		if (!segment || segment === ".") {
			continue;
		}

		if (segment === "..") {
			normalizedSegments.pop();
			continue;
		}

		normalizedSegments.push(segment);
	}

	return `/${normalizedSegments.join("/")}`;
}

export function resolvePath(path: string, currentDirectory: string): string {
	if (!path.trim()) {
		throw new FileSystemError("INVALID_PATH", "The path cannot be empty.");
	}

	if (path.startsWith("/")) {
		return normalizePath(path);
	}

	const basePath = normalizePath(currentDirectory);

	return normalizePath(`${basePath}/${path}`);
}

export function getParentPath(path: string): string {
	const normalizedPath = normalizePath(path);

	if (normalizedPath === "/") {
		return "/";
	}

	const segments = normalizedPath.split("/").filter(Boolean);

	segments.pop();

	return `/${segments.join("/")}`;
}
