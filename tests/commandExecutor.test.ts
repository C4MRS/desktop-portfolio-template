import { describe, expect, it, vi } from "vitest";

import { resolvePath } from "@/app/lib/filesystem/path";
import {
	FileSystemError,
	type FileSystem,
	type FileSystemEntry,
} from "@/app/lib/filesystem/types";

import { executeCommand } from "@/app/lib/terminal/commandExecutor";

const HOME = "/home/visitor";

const fileContents: Record<string, string> = {
	[`${HOME}/README.md`]: "# PortfolioOS\n\nA desktop-inspired portfolio.",
};

function createTestFileSystem(): FileSystem {
	const entries: FileSystemEntry[] = [
		{
			id: "home",
			name: "visitor",
			path: HOME,
			type: "directory",
		},
		{
			id: "documents",
			name: "documents",
			path: `${HOME}/documents`,
			type: "directory",
		},
		{
			id: "projects",
			name: "projects",
			path: `${HOME}/projects`,
			type: "directory",
		},
		{
			id: "readme",
			name: "README.md",
			path: `${HOME}/README.md`,
			type: "file",
			mimeType: "text/markdown",
		},
		{
			id: "notes",
			name: "notes.txt",
			path: `${HOME}/documents/notes.txt`,
			type: "file",
			mimeType: "text/plain",
		},
	];

	async function findEntry(path: string): Promise<FileSystemEntry> {
		const normalizedPath = resolvePath(path, HOME);

		if (normalizedPath.endsWith("/notes.txt")) {
			throw new FileSystemError("ACCESS_DENIED", "Permission denied.");
		}

		const entry = entries.find((item) => item.path === normalizedPath);

		if (!entry) {
			throw new FileSystemError(
				"NOT_FOUND",
				`Path not found: ${normalizedPath}`,
			);
		}

		return entry;
	}

	return {
		resolvePath,

		getEntry: vi.fn(async (path: string) => {
			return findEntry(path);
		}),

		readDirectory: vi.fn(async (path: string) => {
			const directory = await findEntry(path);

			if (directory.type !== "directory") {
				throw new FileSystemError(
					"NOT_A_DIRECTORY",
					`Not a directory: ${directory.path}`,
				);
			}

			return entries.filter((entry) => {
				const parent = directory.path === "/" ? "/" : `${directory.path}/`;

				return (
					entry.path.startsWith(parent) &&
					entry.path !== directory.path &&
					!entry.path.slice(parent.length).includes("/")
				);
			});
		}),

		readFile: vi.fn(async (path: string) => {
			const entry = await findEntry(path);

			if (entry.type !== "file") {
				throw new FileSystemError("NOT_A_FILE", `Not a file: ${entry.path}`);
			}

			if (entry.mimeType === "application/pdf") {
				throw new FileSystemError(
					"UNSUPPORTED_FILE_TYPE",
					"Binary files cannot be displayed in the terminal.",
				);
			}

			const content = fileContents[entry.path];

			if (content === undefined) {
				throw new FileSystemError(
					"NOT_FOUND",
					`File content not found: ${entry.path}`,
				);
			}

			return content;
		}),
	};
}

describe("Terminal command executor", () => {
	it("executes help", async () => {
		const result = await executeCommand("help", HOME);

		expect(result.output.join("\n")).toContain("Available commands:");
	});

	it("prints the current directory", async () => {
		const result = await executeCommand("pwd", HOME);

		expect(result.output).toEqual([HOME]);
	});

	it("prints the current user", async () => {
		const result = await executeCommand("whoami", HOME);

		expect(result.output).toEqual(["visitor"]);
	});

	it("lists the current directory", async () => {
		const filesystem = createTestFileSystem();

		const result = await executeCommand("ls", HOME, filesystem);

		expect(result.output.join("\n")).toContain("documents");
		expect(result.output.join("\n")).toContain("projects");
	});

	it("lists a directory supplied as an argument", async () => {
		const filesystem = createTestFileSystem();

		const result = await executeCommand("ls documents", HOME, filesystem);

		expect(result.output.join("\n")).toContain("notes.txt");
	});

	it("changes the current directory", async () => {
		const filesystem = createTestFileSystem();

		const result = await executeCommand("cd documents", HOME, filesystem);

		expect(result.currentDirectory).toBe(`${HOME}/documents`);
	});

	it("returns to home when cd has no argument", async () => {
		const filesystem = createTestFileSystem();

		const result = await executeCommand("cd", `${HOME}/documents`, filesystem);

		expect(result.currentDirectory).toBe(HOME);
	});

	it("changes to the parent directory with cd ..", async () => {
		const filesystem = createTestFileSystem();

		const result = await executeCommand(
			"cd ..",
			`${HOME}/documents`,
			filesystem,
		);

		expect(result.currentDirectory).toBe(HOME);
	});

	it("does not change directory when the destination is a file", async () => {
		const filesystem = createTestFileSystem();

		const result = await executeCommand("cd README.md", HOME, filesystem);

		expect(result.currentDirectory).toBe(HOME);
		expect(result.output[0]).toContain("Not a directory");
	});

	it("does not change directory after an invalid path", async () => {
		const filesystem = createTestFileSystem();

		const result = await executeCommand("cd missing", HOME, filesystem);

		expect(result.currentDirectory).toBe(HOME);
		expect(result.output[0]).toContain("Path not found");
	});

	it("does not change directory after a permission error", async () => {
		const filesystem = createTestFileSystem();

		const result = await executeCommand(
			"cd documents/notes.txt",
			HOME,
			filesystem,
		);

		expect(result.currentDirectory).toBe(HOME);
		expect(result.output[0]).toContain("Permission denied");
	});

	it("reads a text file with cat", async () => {
		const filesystem = createTestFileSystem();

		const result = await executeCommand("cat README.md", HOME, filesystem);

		expect(result.output.join("\n")).toContain("# PortfolioOS");
	});

	it("supports paths containing spaces", async () => {
		const filesystem = createTestFileSystem();

		const result = await executeCommand('cat "README.md"', HOME, filesystem);

		expect(result.output.join("\n")).toContain("# PortfolioOS");
	});

	it("shows usage when cat has no argument", async () => {
		const result = await executeCommand("cat", HOME);

		expect(result.output).toEqual(["Usage: cat <file>"]);
	});

	it("rejects cat on a directory", async () => {
		const filesystem = createTestFileSystem();

		const result = await executeCommand("cat documents", HOME, filesystem);

		expect(result.output[0]).toContain("Not a file");
	});

	it("preserves filesystem permission errors", async () => {
		const filesystem = createTestFileSystem();

		const result = await executeCommand(
			"cat documents/notes.txt",
			HOME,
			filesystem,
		);

		expect(result.output).toEqual(["Permission denied."]);
	});

	it("clears the terminal", async () => {
		const result = await executeCommand("clear", HOME);

		expect(result.clearScreen).toBe(true);
		expect(result.output).toEqual([]);
	});

	it("returns an error for unknown commands", async () => {
		const result = await executeCommand("unknown-command", HOME);

		expect(result.output[0]).toContain("Command not found");
	});

	it("does not execute operating system commands", async () => {
		const result = await executeCommand("rm -rf /", HOME);

		expect(result.output[0]).toContain("Command not found");
	});
});
