import type { FileSystemEntry } from "./filesystem/types";
import {
	PORTFOLIO_PROJECT_MIME_TYPE,
	PORTFOLIO_APPLICATION_MIME_TYPE,
} from "./filesystem/types";

import type { ApplicationId } from "@/app/types/application";

import { launchApplication } from "./applicationLauncher";

export type FileOpenResult =
	| {
			success: true;
	  }
	| {
			success: false;
			message: string;
	  };

function getParentDirectory(path: string): string {
	const lastSlash = path.lastIndexOf("/");

	return lastSlash <= 0 ? "/" : path.slice(0, lastSlash);
}

export function openFile(file: FileSystemEntry): FileOpenResult {
	if (file.type !== "file") {
		return {
			success: false,
			message: "The selected item is not a file.",
		};
	}

	if (
		file.mimeType === "application/pdf" ||
		file.name.toLowerCase().endsWith(".pdf")
	) {
		launchApplication({
			appId: "pdf",
			path: file.path,
		});

		return { success: true };
	}

	if (file.mimeType === PORTFOLIO_PROJECT_MIME_TYPE) {
		launchApplication({
			appId: "projects",
			path: getParentDirectory(file.path),
		});

		return { success: true };
	}

	if (file.mimeType === "application/x-portfolio-application") {
		const directory = getParentDirectory(file.path);

		const applicationByDirectory: Record<string, ApplicationId> = {
			"/home/visitor/about": "about",
			"/home/visitor/experience": "experience",
			"/home/visitor/education": "education",
			"/home/visitor/skills": "skills",
			"/home/visitor/contact": "contact",
		};

		const appId = applicationByDirectory[directory];

		if (!appId) {
			return {
				success: false,
				message: "No application is available for this shortcut.",
			};
		}

		launchApplication({
			appId,
			path: directory,
		});

		return { success: true };
	}

	if (file.mimeType === PORTFOLIO_APPLICATION_MIME_TYPE) {
		const directory = getParentDirectory(file.path);

		const applicationByDirectory: Record<string, ApplicationId> = {
			"/home/visitor/about": "about",
			"/home/visitor/experience": "experience",
			"/home/visitor/education": "education",
			"/home/visitor/skills": "skills",
			"/home/visitor/contact": "contact",
		};

		const appId = applicationByDirectory[directory];

		if (!appId) {
			return {
				success: false,
				message: "No application is available for this shortcut.",
			};
		}

		launchApplication({
			appId,
			path: directory,
		});

		return { success: true };
	}

	return {
		success: false,
		message: "No application is available to open this file.",
	};
}
