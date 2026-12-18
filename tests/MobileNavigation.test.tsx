import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import MobileNavigation from "@/app/components/desktop/MobileNavigation";
import { useWindowStore } from "@/app/stores/useWindowStore";
import { APPLICATION_LAUNCH_EVENT } from "@/app/lib/applicationLauncher";

describe("MobileNavigation", () => {
	beforeEach(() => {
		useWindowStore.setState({
			windows: [],
			activeWindowId: null,
			nextZIndex: 100,
		});
	});

	it("renders the mobile application navigation", () => {
		render(<MobileNavigation />);

		expect(
			screen.getByRole("navigation", {
				name: "Mobile application navigation",
			}),
		).toBeInTheDocument();

		expect(
			screen.getByRole("button", { name: "Open Files" }),
		).toBeInTheDocument();

		expect(
			screen.getByRole("button", { name: "Open Settings" }),
		).toBeInTheDocument();
	});

	it("launches Files when its button is clicked", () => {
		const listener = vi.fn();
		window.addEventListener(APPLICATION_LAUNCH_EVENT, listener);

		render(<MobileNavigation />);

		fireEvent.click(screen.getByRole("button", { name: "Open Files" }));

		expect(listener).toHaveBeenCalledTimes(1);

		const event = listener.mock.calls[0][0] as CustomEvent;

		expect(event.detail).toEqual({
			appId: "files",
			path: "/home/visitor",
		});

		window.removeEventListener(APPLICATION_LAUNCH_EVENT, listener);
	});

	it("marks the active application", () => {
		const windowId = "window-files";

		useWindowStore.setState({
			windows: [
				{
					id: windowId,
					appId: "files",
					title: "Files",
					position: { x: 0, y: 0 },
					size: { width: 720, height: 480 },
					isMinimized: false,
					isMaximized: false,
					zIndex: 100,
				},
			],
			activeWindowId: windowId,
		});

		render(<MobileNavigation />);

		expect(screen.getByRole("button", { name: "Open Files" })).toHaveAttribute(
			"aria-current",
			"page",
		);
	});
});
