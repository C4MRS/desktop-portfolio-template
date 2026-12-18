import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

import WindowManager from "@/app/components/windows/WindowManager";
import { useWindowStore } from "@/app/stores/useWindowStore";

vi.mock("@/app/components/windows/Window", () => ({
	default: ({ window }: { window: { title: string } }) => (
		<div role="dialog" aria-label={`${window.title} window`}>
			{window.title}
		</div>
	),
}));

describe("WindowManager", () => {
	const filesWindow = {
		id: "window-files",
		appId: "files" as const,
		title: "Files",
		position: { x: 0, y: 0 },
		size: { width: 720, height: 480 },
		isMinimized: false,
		isMaximized: false,
		zIndex: 100,
	};

	const terminalWindow = {
		id: "window-terminal",
		appId: "terminal" as const,
		title: "Terminal",
		position: { x: 30, y: 30 },
		size: { width: 720, height: 480 },
		isMinimized: false,
		isMaximized: false,
		zIndex: 101,
	};

	beforeEach(() => {
		useWindowStore.setState({
			windows: [filesWindow, terminalWindow],
			activeWindowId: "window-terminal",
			nextZIndex: 102,
		});
	});

	it("renders the active window on mobile", () => {
		window.matchMedia = vi.fn().mockImplementation((query: string) => ({
			matches: query.includes("max-width: 767px"),
			media: query,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
		}));

		render(<WindowManager />);

		expect(
			screen.getByRole("dialog", { name: "Terminal window" }),
		).toBeInTheDocument();

		expect(
			screen.queryByRole("dialog", { name: "Files window" }),
		).not.toBeInTheDocument();
	});

	it("keeps all windows available on desktop", () => {
		window.matchMedia = vi.fn().mockImplementation((query: string) => ({
			matches: false,
			media: query,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
		}));

		render(<WindowManager />);

		expect(
			screen.getByRole("dialog", { name: "Files window" }),
		).toBeInTheDocument();

		expect(
			screen.getByRole("dialog", { name: "Terminal window" }),
		).toBeInTheDocument();
	});
});
