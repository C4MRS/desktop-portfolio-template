import { beforeEach, describe, expect, it, vi } from "vitest";
import {
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from "@testing-library/react";

import { APPLICATION_LAUNCH_EVENT } from "@/app/lib/applicationLauncher";
import FileExplorer from "@/app/components/applications/file-explorer/FileExplorer";

import { mockFileSystem } from "@/app/lib/filesystem/mockFileSystem";
import {
	FileSystemError,
	type FileSystem,
	type FileSystemEntry,
} from "@/app/lib/filesystem/types";

vi.mock("@/app/lib/portfolioConfig", () => ({
	portfolioConfig: {
		resumePath: "/documents/resume.pdf",
		github: { loadProjects: false },
		projects: [],
	},
}));

const homePath = "/home/visitor";

function createTestFileSystem(overrides: Partial<FileSystem> = {}): FileSystem {
	return {
		readDirectory: mockFileSystem.readDirectory,
		getEntry: mockFileSystem.getEntry,
		readFile: mockFileSystem.readFile,
		resolvePath: mockFileSystem.resolvePath,
		...overrides,
	};
}

describe("FileExplorer", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("renders the initial path", () => {
		render(<FileExplorer initialPath={homePath} />);

		const breadcrumbs = screen.getByRole("navigation", {
			name: "Directory breadcrumbs",
		});

		expect(
			within(breadcrumbs).getByRole("button", {
				name: "Home",
			}),
		).toHaveAttribute("aria-current", "page");
	});

	it("navigates to a location from the sidebar", () => {
		render(<FileExplorer />);

		fireEvent.click(
			screen.getByRole("button", {
				name: "Projects",
			}),
		);

		const breadcrumbs = screen.getByRole("navigation", {
			name: "Directory breadcrumbs",
		});

		expect(
			within(breadcrumbs).getByRole("button", {
				name: "projects",
			}),
		).toHaveAttribute("aria-current", "page");
	});

	it("navigates backward and forward", () => {
		render(<FileExplorer />);

		fireEvent.click(
			screen.getByRole("button", {
				name: "Projects",
			}),
		);

		fireEvent.click(
			screen.getByRole("button", {
				name: "Documents",
			}),
		);

		const breadcrumbs = screen.getByRole("navigation", {
			name: "Directory breadcrumbs",
		});

		fireEvent.click(
			screen.getByRole("button", {
				name: "Go back",
			}),
		);

		expect(
			within(breadcrumbs).getByRole("button", {
				name: "projects",
			}),
		).toHaveAttribute("aria-current", "page");

		fireEvent.click(
			screen.getByRole("button", {
				name: "Go forward",
			}),
		);

		expect(
			within(breadcrumbs).getByRole("button", {
				name: "documents",
			}),
		).toHaveAttribute("aria-current", "page");
	});

	it("disables history navigation when unavailable", () => {
		render(<FileExplorer />);

		expect(
			screen.getByRole("button", {
				name: "Go back",
			}),
		).toBeDisabled();

		expect(
			screen.getByRole("button", {
				name: "Go forward",
			}),
		).toBeDisabled();
	});

	it("highlights the active location", () => {
		render(<FileExplorer />);

		const sidebar = screen.getByRole("button", {
			name: "Projects",
		}).parentElement;

		expect(sidebar).not.toBeNull();

		const homeButton = within(sidebar!).getByRole("button", {
			name: "Home",
		});

		expect(homeButton).toHaveAttribute("aria-current", "page");

		fireEvent.click(
			within(sidebar!).getByRole("button", {
				name: "Projects",
			}),
		);

		expect(
			within(sidebar!).getByRole("button", {
				name: "Projects",
			}),
		).toHaveAttribute("aria-current", "page");

		expect(homeButton).not.toHaveAttribute("aria-current");
	});

	it("renders items provided by the filesystem", async () => {
		const items: FileSystemEntry[] = [
			{
				id: "projects",
				name: "Projects",
				type: "directory",
				path: "/home/visitor/projects",
			},
			{
				id: "resume",
				name: "resume.pdf",
				type: "file",
				path: "/home/visitor/resume.pdf",
				mimeType: "application/pdf",
			},
		];

		const filesystem = createTestFileSystem({
			readDirectory: vi.fn().mockResolvedValue(items),
		});

		render(<FileExplorer initialPath={homePath} filesystem={filesystem} />);

		expect(
			await screen.findByRole("button", {
				name: "resume.pdf",
			}),
		).toBeInTheDocument();

		expect(
			screen.getAllByRole("button", {
				name: "Projects",
			}),
		).toHaveLength(2);

		expect(filesystem.readDirectory).toHaveBeenCalledWith(homePath);
	});

	it("shows a loading indicator while a directory is loading", () => {
		const filesystem = createTestFileSystem({
			readDirectory: vi.fn(() => new Promise<FileSystemEntry[]>(() => {})),
		});

		render(<FileExplorer filesystem={filesystem} />);

		expect(
			screen.getByRole("status", {
				name: "Loading directory",
			}),
		).toBeInTheDocument();

		expect(screen.getByText("Loading directory...")).toBeInTheDocument();

		expect(screen.queryByText("This folder is empty.")).not.toBeInTheDocument();
	});

	it("shows an error message when directory loading fails", async () => {
		const filesystem = createTestFileSystem({
			readDirectory: vi
				.fn()
				.mockRejectedValue(
					new FileSystemError("NOT_FOUND", "Directory not found."),
				),
		});

		render(<FileExplorer filesystem={filesystem} />);

		expect(await screen.findByRole("alert")).toBeInTheDocument();

		expect(screen.getByText("Directory not found.")).toBeInTheDocument();
	});

	it("shows an empty state when a directory has no items", async () => {
		const filesystem = createTestFileSystem({
			readDirectory: vi.fn().mockResolvedValue([]),
		});

		render(<FileExplorer filesystem={filesystem} />);

		expect(
			await screen.findByText("This folder is empty."),
		).toBeInTheDocument();
	});

	it("marks the directory as busy while loading", () => {
		const filesystem = createTestFileSystem({
			readDirectory: vi.fn(() => new Promise<FileSystemEntry[]>(() => {})),
		});

		const { container } = render(<FileExplorer filesystem={filesystem} />);

		const main = container.querySelector("main");

		expect(main).toHaveAttribute("aria-busy", "true");
	});

	it("navigates through breadcrumbs and updates history", () => {
		render(<FileExplorer />);

		fireEvent.click(
			screen.getByRole("button", {
				name: "Projects",
			}),
		);

		fireEvent.click(
			screen.getByRole("button", {
				name: "Documents",
			}),
		);

		const breadcrumbs = screen.getByRole("navigation", {
			name: "Directory breadcrumbs",
		});

		fireEvent.click(
			within(breadcrumbs).getByRole("button", {
				name: "Home",
			}),
		);

		expect(
			within(breadcrumbs).getByRole("button", {
				name: "Home",
			}),
		).toHaveAttribute("aria-current", "page");

		fireEvent.click(
			screen.getByRole("button", {
				name: "Go back",
			}),
		);

		expect(
			within(breadcrumbs).getByRole("button", {
				name: "documents",
			}),
		).toHaveAttribute("aria-current", "page");
	});

	it("opens directories using the filesystem interface", async () => {
		const filesystem = createTestFileSystem();

		render(<FileExplorer initialPath={homePath} filesystem={filesystem} />);

		const documentsButton = await screen.findByRole("button", {
			name: "documents",
		});

		fireEvent.doubleClick(documentsButton);

		expect(
			await screen.findByRole("button", {
				name: "resume.pdf",
			}),
		).toBeInTheDocument();

		const breadcrumbs = screen.getByRole("navigation", {
			name: "Directory breadcrumbs",
		});

		expect(
			within(breadcrumbs).getByRole("button", {
				name: "documents",
			}),
		).toHaveAttribute("aria-current", "page");
	});

	it("shows an error for a nonexistent directory", async () => {
		render(<FileExplorer initialPath="/home/visitor/missing" />);

		expect(await screen.findByRole("alert")).toBeInTheDocument();

		expect(
			screen.getByText("Path not found: /home/visitor/missing"),
		).toBeInTheDocument();
	});

	it("supports relative initial paths", async () => {
		const filesystem = createTestFileSystem();

		render(<FileExplorer initialPath="documents" filesystem={filesystem} />);

		expect(
			await screen.findByRole("button", {
				name: "resume.pdf",
			}),
		).toBeInTheDocument();

		const breadcrumbs = screen.getByRole("navigation", {
			name: "Directory breadcrumbs",
		});

		expect(
			within(breadcrumbs).getByRole("button", {
				name: "documents",
			}),
		).toHaveAttribute("aria-current", "page");
	});

	it("requests the PDF viewer when a PDF file is opened", async () => {
		const launchListener = vi.fn();

		window.addEventListener(APPLICATION_LAUNCH_EVENT, launchListener);

		try {
			render(<FileExplorer initialPath="/home/visitor/documents" />);

			const pdfFile = await screen.findByRole("button", {
				name: "resume.pdf",
			});

			fireEvent.doubleClick(pdfFile);

			await waitFor(() => {
				expect(launchListener).toHaveBeenCalledTimes(1);
			});

			const event = launchListener.mock.calls[0][0] as CustomEvent;

			expect(event.detail).toEqual({
				appId: "pdf",
				path: "/home/visitor/documents/resume.pdf",
			});
		} finally {
			window.removeEventListener(APPLICATION_LAUNCH_EVENT, launchListener);
		}
	});
	it("shows an error when opening an inaccessible file", async () => {
		render(<FileExplorer initialPath="/home/visitor/documents" />);

		const inaccessibleFile = await screen.findByRole("button", {
			name: "notes.txt",
		});

		fireEvent.doubleClick(inaccessibleFile);

		expect(await screen.findByText("Permission denied.")).toBeInTheDocument();
	});
});
