import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import WindowTitleBar from "@/app/components/windows/WindowTitleBar";

describe("WindowTitleBar", () => {
	it("renders the window title", () => {
		render(
			<WindowTitleBar
				title="Files"
				isMaximized={false}
				onClose={vi.fn()}
				onMinimize={vi.fn()}
				onMaximize={vi.fn()}
			/>,
		);

		expect(screen.getByText("Files")).toBeInTheDocument();
	});

	it("calls onClose when the close button is clicked", () => {
		const onClose = vi.fn();

		render(
			<WindowTitleBar
				title="Files"
				isMaximized={false}
				onClose={onClose}
				onMinimize={vi.fn()}
				onMaximize={vi.fn()}
			/>,
		);

		fireEvent.click(
			screen.getByRole("button", {
				name: "Close Files",
			}),
		);

		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it("calls onMinimize when the minimize button is clicked", () => {
		const onMinimize = vi.fn();

		render(
			<WindowTitleBar
				title="Files"
				isMaximized={false}
				onClose={vi.fn()}
				onMinimize={onMinimize}
				onMaximize={vi.fn()}
			/>,
		);

		fireEvent.click(
			screen.getByRole("button", {
				name: "Minimize Files",
			}),
		);

		expect(onMinimize).toHaveBeenCalledTimes(1);
	});

	it("shows the maximize action when not maximized", () => {
		render(
			<WindowTitleBar
				title="Files"
				isMaximized={false}
				onClose={vi.fn()}
				onMinimize={vi.fn()}
				onMaximize={vi.fn()}
			/>,
		);

		expect(
			screen.getByRole("button", {
				name: "Maximize Files",
			}),
		).toBeInTheDocument();
	});

	it("shows the restore action when maximized", () => {
		render(
			<WindowTitleBar
				title="Files"
				isMaximized={true}
				onClose={vi.fn()}
				onMinimize={vi.fn()}
				onMaximize={vi.fn()}
			/>,
		);

		expect(
			screen.getByRole("button", {
				name: "Restore Files",
			}),
		).toBeInTheDocument();
	});

	it("calls onMaximize when the restore button is clicked", () => {
		const onMaximize = vi.fn();

		render(
			<WindowTitleBar
				title="Files"
				isMaximized={true}
				onClose={vi.fn()}
				onMinimize={vi.fn()}
				onMaximize={onMaximize}
			/>,
		);

		fireEvent.click(
			screen.getByRole("button", {
				name: "Restore Files",
			}),
		);

		expect(onMaximize).toHaveBeenCalledTimes(1);
	});
});
