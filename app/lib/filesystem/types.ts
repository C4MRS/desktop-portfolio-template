export type FileSystemEntryType = "file" | "directory";

export interface FileSystemEntry {
	id: string;
	name: string;
	path: string;
	type: FileSystemEntryType;
	mimeType?: string;
}

export interface FileSystem {
	readDirectory(path: string): Promise<FileSystemEntry[]>;
	getEntry(path: string): Promise<FileSystemEntry>;
	readFile(path: string): Promise<string>;
	resolvePath(path: string, currentDirectory: string): string;
}

export type FileSystemErrorCode =
	| "NOT_FOUND"
	| "ACCESS_DENIED"
	| "NOT_A_DIRECTORY"
	| "NOT_A_FILE"
	| "UNSUPPORTED_FILE_TYPE"
	| "INVALID_PATH";

export class FileSystemError extends Error {
	constructor(
		public readonly code: FileSystemErrorCode,
		message: string,
	) {
		super(message);
		this.name = "FileSystemError";
	}
}

export const PORTFOLIO_PROJECT_MIME_TYPE = "application/x-portfolio-project";

export const PORTFOLIO_APPLICATION_MIME_TYPE =
	"application/x-portfolio-application";
