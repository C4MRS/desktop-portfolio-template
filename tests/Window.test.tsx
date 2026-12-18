import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import Window from "@/app/components/windows/Window";
import { useWindowStore } from "@/app/stores/useWindowStore";
import type { ReactNode } from "react";

vi.mock("react-rnd", () => ({
	Rnd: ({
		children,
		className,
	}: {
		children: ReactNode;
		className?: string;
	}) => (
		<div data-testid="resizable-window" className={className}>
			{children}
		</div>
	),
}));

vi.mock("next/dynamic", () => ({
	default: () => () => <div>PDF Viewer</div>,
}));

describe("Window", () => {
	const testWindow = {
		id: "window-files",
		appId: "files" as const,
		title: "Files",
		position: { x: 100, y: 100 },
		size: { width: 720, height: 480 },
		isMinimized: false,
		isMaximized: false,
		zIndex: 100,
	};

	beforeEach(() => {
		useWindowStore.setState({
			windows: [testWindow],
			activeWindowId: testWindow.id,
			nextZIndex: 101,
		});

		window.matchMedia = vi.fn().mockImplementation((query: string) => ({
			matches: query.includes("max-width: 767px"),
			media: query,
			onchange: null,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
			addListener: vi.fn(),
			removeListener: vi.fn(),
			dispatchEvent: vi.fn(),
		}));
	});

	it("renders the application window", () => {
		render(<Window window={testWindow} />);

		expect(
			screen.getByRole("dialog", { name: "Files window" }),
		).toBeInTheDocument();
	});

	it("renders accessible window controls", () => {
		render(<Window window={testWindow} />);

		expect(
			screen.getByRole("button", { name: "Close Files" }),
		).toBeInTheDocument();

		expect(
			screen.getByRole("button", { name: "Minimize Files" }),
		).toBeInTheDocument();
	});

	it("closes the window when the close button is clicked", () => {
		render(<Window window={testWindow} />);

		fireEvent.click(screen.getByRole("button", { name: "Close Files" }));

		expect(useWindowStore.getState().windows).toHaveLength(0);
	});

	it("does not render minimized windows", () => {
		render(
			<Window
				window={{
					...testWindow,
					isMinimized: true,
				}}
			/>,
		);

		expect(
			screen.queryByRole("dialog", { name: "Files window" }),
		).not.toBeInTheDocument();
	});
});
