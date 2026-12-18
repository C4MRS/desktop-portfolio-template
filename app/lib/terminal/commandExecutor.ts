import { mockFileSystem } from "@/app/lib/filesystem/mockFileSystem";
import { getParentPath } from "@/app/lib/filesystem/path";
import { FileSystemError, type FileSystem } from "@/app/lib/filesystem/types";

import { parseCommand } from "./commandParser";

export interface TerminalExecutionResult {
	output: string[];
	currentDirectory: string;
	clearScreen?: boolean;
}

const HOME = "/home/visitor";

const HELP_TEXT = [
	"Available commands:",
	"",
	"  help                 Show available commands",
	"  clear                Clear the terminal",
	"  pwd                  Print the current directory",
	"  ls [path]            List directory contents",
	"  cd [path]            Change the current directory",
	"  cat <file>           Print a text file",
	"  whoami               Show the current user",
	"  about                Display profile information",
	"  projects             List portfolio projects",
	"  experience           Display work experience",
	"  education            Display education history",
	"  skills               Display technical skills",
	"  contact              Display contact information",
	"",
	"This is a simulated terminal.",
	"Operating-system commands are not executed.",
];

function formatError(error: unknown): string {
	if (error instanceof FileSystemError) {
		return error.message;
	}

	if (error instanceof Error) {
		return error.message;
	}

	return "Command failed.";
}

function unchanged(
	output: string[],
	currentDirectory: string,
): TerminalExecutionResult {
	return {
		output,
		currentDirectory,
	};
}

async function listDirectory(
	path: string,
	currentDirectory: string,
	filesystem: FileSystem,
): Promise<string[]> {
	const resolvedPath = filesystem.resolvePath(path, currentDirectory);

	const entries = await filesystem.readDirectory(resolvedPath);

	if (entries.length === 0) {
		return ["(empty directory)"];
	}

	return entries.map((entry) => {
		const prefix = entry.type === "directory" ? "[dir] " : "      ";

		return `${prefix}${entry.name}`;
	});
}

async function readPortfolioSection(
	path: string,
	filesystem: FileSystem,
): Promise<string[]> {
	const content = await filesystem.readFile(path);

	return content.split("\n");
}

export async function executeCommand(
	input: string,
	currentDirectory: string,
	filesystem: FileSystem = mockFileSystem,
): Promise<TerminalExecutionResult> {
	let parsed;

	try {
		parsed = parseCommand(input);
	} catch (error) {
		return unchanged([formatError(error)], currentDirectory);
	}

	if (!parsed) {
		return unchanged([], currentDirectory);
	}

	const { name, args } = parsed;

	try {
		switch (name) {
			case "help":
				return unchanged(HELP_TEXT, currentDirectory);

			case "clear":
				return {
					output: [],
					currentDirectory,
					clearScreen: true,
				};

			case "pwd":
				return unchanged([currentDirectory], currentDirectory);

			case "whoami":
				return unchanged(["visitor"], currentDirectory);

			case "ls":
				return unchanged(
					await listDirectory(
						args[0] || currentDirectory,
						currentDirectory,
						filesystem,
					),
					currentDirectory,
				);

			case "cd": {
				const destination = args[0] || HOME;

				const resolvedPath = filesystem.resolvePath(
					destination,
					currentDirectory,
				);

				const entry = await filesystem.getEntry(resolvedPath);

				if (entry.type !== "directory") {
					return unchanged(
						[`Not a directory: ${resolvedPath}`],
						currentDirectory,
					);
				}

				return {
					output: [],
					currentDirectory: resolvedPath,
				};
			}

			case "cat": {
				if (!args[0]) {
					return unchanged(["Usage: cat <file>"], currentDirectory);
				}

				const path = filesystem.resolvePath(args[0], currentDirectory);

				const content = await filesystem.readFile(path);

				return unchanged(content.split("\n"), currentDirectory);
			}

			case "about":
				return unchanged(
					await readPortfolioSection(`${HOME}/about/profile.json`, filesystem),
					currentDirectory,
				);

			case "projects": {
				const entries = await filesystem.readDirectory(`${HOME}/projects`);

				const projects = entries
					.filter((entry) => entry.type === "directory")
					.map((entry) => entry.name);

				return unchanged(
					projects.length > 0 ? projects : ["No projects found."],
					currentDirectory,
				);
			}

			case "experience":
				return unchanged(
					await readPortfolioSection(
						`${HOME}/experience/experience.json`,
						filesystem,
					),
					currentDirectory,
				);

			case "education":
				return unchanged(
					await readPortfolioSection(
						`${HOME}/education/education.json`,
						filesystem,
					),
					currentDirectory,
				);

			case "skills":
				return unchanged(
					await readPortfolioSection(`${HOME}/skills/skills.json`, filesystem),
					currentDirectory,
				);

			case "contact":
				return unchanged(
					await readPortfolioSection(
						`${HOME}/contact/contact.json`,
						filesystem,
					),
					currentDirectory,
				);

			case "..":
				return {
					output: [],
					currentDirectory: getParentPath(currentDirectory),
				};

			default:
				return unchanged(
					[
						`Command not found: ${name}. Type "help" to see available commands.`,
					],
					currentDirectory,
				);
		}
	} catch (error) {
		return unchanged([formatError(error)], currentDirectory);
	}
}
