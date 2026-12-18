import { describe, expect, it, vi } from "vitest";

import { fireEvent, render, screen, within } from "@testing-library/react";

import FileExplorerBreadcrumbs from "@/app/components/applications/file-explorer/FileExplorerBreadcrumbs";

describe("FileExplorerBreadcrumbs", () => {
	it("renders Home for the home directory", () => {
		render(
			<FileExplorerBreadcrumbs
				currentPath="/home/visitor"
				onNavigate={vi.fn()}
			/>,
		);

		expect(
			screen.getByRole("button", {
				name: "Home",
			}),
		).toHaveAttribute("aria-current", "page");
	});

	it("renders the directory hierarchy", () => {
		render(
			<FileExplorerBreadcrumbs
				currentPath="/home/visitor/projects/portfolio-os"
				onNavigate={vi.fn()}
			/>,
		);

		const navigation = screen.getByRole("navigation", {
			name: "Directory breadcrumbs",
		});

		expect(
			within(navigation).getByRole("button", {
				name: "Home",
			}),
		).toBeInTheDocument();

		expect(
			within(navigation).getByRole("button", {
				name: "projects",
			}),
		).toBeInTheDocument();

		expect(
			within(navigation).getByRole("button", {
				name: "portfolio-os",
			}),
		).toHaveAttribute("aria-current", "page");
	});

	it("navigates to a parent directory when clicked", () => {
		const onNavigate = vi.fn();

		render(
			<FileExplorerBreadcrumbs
				currentPath="/home/visitor/projects/portfolio-os"
				onNavigate={onNavigate}
			/>,
		);

		fireEvent.click(
			screen.getByRole("button", {
				name: "projects",
			}),
		);

		expect(onNavigate).toHaveBeenCalledWith("/home/visitor/projects");
	});

	it("handles paths outside the home directory", () => {
		render(<FileExplorerBreadcrumbs currentPath="/etc" onNavigate={vi.fn()} />);

		expect(
			screen.getByRole("button", {
				name: "/etc",
			}),
		).toHaveAttribute("aria-current", "page");
	});
});
