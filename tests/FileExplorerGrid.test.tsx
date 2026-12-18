import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import FileExplorerGrid from "@/app/components/applications/file-explorer/FileExplorerGrid";

describe("FileExplorerGrid", () => {
	const items = [
		{
			id: "projects",
			name: "Projects",
			type: "directory" as const,
			path: "/home/visitor/projects",
		},
		{
			id: "resume",
			name: "resume.pdf",
			type: "file" as const,
			path: "/home/visitor/resume.pdf",
		},
	];

	it("renders files and directories", () => {
		render(<FileExplorerGrid items={items} onOpenDirectory={vi.fn()} />);

		expect(
			screen.getByRole("button", { name: "Projects" }),
		).toBeInTheDocument();

		expect(
			screen.getByRole("button", { name: "resume.pdf" }),
		).toBeInTheDocument();
	});

	it("selects an item when clicked", () => {
		render(<FileExplorerGrid items={items} onOpenDirectory={vi.fn()} />);

		const projectsButton = screen.getByRole("button", {
			name: "Projects",
		});

		fireEvent.focus(projectsButton);

		expect(projectsButton).toHaveAttribute("aria-pressed", "true");
	});

	it("opens a directory with a single click", () => {
		const onOpenDirectory = vi.fn();

		render(
			<FileExplorerGrid items={items} onOpenDirectory={onOpenDirectory} />,
		);

		fireEvent.click(screen.getByRole("button", { name: "Projects" }));

		expect(onOpenDirectory).toHaveBeenCalledWith("/home/visitor/projects");
	});

	it("opens a file with a single click", () => {
		const onOpenFile = vi.fn();

		render(
			<FileExplorerGrid
				items={items}
				onOpenDirectory={vi.fn()}
				onOpenFile={onOpenFile}
			/>,
		);

		fireEvent.click(screen.getByRole("button", { name: "resume.pdf" }));

		expect(onOpenFile).toHaveBeenCalledWith(items[1]);
	});

	it("shows an empty state when no items are available", () => {
		render(<FileExplorerGrid items={[]} onOpenDirectory={vi.fn()} />);

		expect(screen.getByText("This folder is empty.")).toBeInTheDocument();
	});

	it("opens a directory when Enter is pressed", () => {
		const onOpenDirectory = vi.fn();

		render(
			<FileExplorerGrid items={items} onOpenDirectory={onOpenDirectory} />,
		);

		const projectsButton = screen.getByRole("button", {
			name: "Projects",
		});

		projectsButton.focus();

		fireEvent.keyDown(projectsButton, { key: "Enter" });

		expect(onOpenDirectory).toHaveBeenCalledWith("/home/visitor/projects");
	});

	it("opens a file when Enter is pressed", () => {
		const onOpenFile = vi.fn();

		render(
			<FileExplorerGrid
				items={items}
				onOpenDirectory={vi.fn()}
				onOpenFile={onOpenFile}
			/>,
		);

		const resumeButton = screen.getByRole("button", {
			name: "resume.pdf",
		});

		resumeButton.focus();

		fireEvent.keyDown(resumeButton, { key: "Enter" });

		expect(onOpenFile).toHaveBeenCalledWith(items[1]);
	});
});
