import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";

import Dock from "@/app/components/desktop/Dock";
import { useWindowStore } from "@/app/stores/useWindowStore";
import { APPLICATION_LAUNCH_EVENT } from "@/app/lib/applicationLauncher";

describe("Dock", () => {
	beforeEach(() => {
		useWindowStore.setState({
			windows: [],
			activeWindowId: null,
			nextZIndex: 100,
		});
	});
	it("renders the application buttons", () => {
		render(<Dock />);

		expect(screen.getByRole("button", { name: "Files" })).toBeInTheDocument();

		expect(
			screen.getByRole("button", { name: "Terminal" }),
		).toBeInTheDocument();

		expect(
			screen.getByRole("button", { name: "Settings" }),
		).toBeInTheDocument();
	});

	it("dispatches the correct event when Files is clicked", () => {
		render(<Dock />);

		const listener = vi.fn();

		window.addEventListener(APPLICATION_LAUNCH_EVENT, listener);

		const filesButton = screen.getByRole("button", {
			name: "Files",
		});

		fireEvent.click(filesButton);

		expect(listener).toHaveBeenCalledTimes(1);

		const event = listener.mock.calls[0][0] as CustomEvent;

		expect(event.detail).toEqual({
			appId: "files",
			path: "/home/visitor",
		});

		window.removeEventListener(APPLICATION_LAUNCH_EVENT, listener);
	});

	it("shows an indicator when an application has an open window", () => {
		render(<Dock />);

		expect(
			screen.queryByTestId("launched-indicator-files"),
		).not.toBeInTheDocument();

		act(() => {
			useWindowStore.getState().openWindow({
				appId: "files",
				title: "Files",
				path: "/home/visitor",
			});
		});

		expect(screen.getByTestId("launched-indicator-files")).toBeInTheDocument();
	});

	it("minimizes all open windows when Home is clicked", () => {
		const filesWindowId = useWindowStore.getState().openWindow({
			appId: "files",
			title: "Files",
		});

		const terminalWindowId = useWindowStore.getState().openWindow({
			appId: "terminal",
			title: "Terminal",
		});

		render(<Dock />);

		fireEvent.click(screen.getByRole("button", { name: "Home" }));

		const state = useWindowStore.getState();

		expect(state.activeWindowId).toBeNull();

		expect(
			state.windows.find((window) => window.id === filesWindowId)?.isMinimized,
		).toBe(true);

		expect(
			state.windows.find((window) => window.id === terminalWindowId)
				?.isMinimized,
		).toBe(true);
	});

	it("shows the desktop when Home is clicked", () => {
		const filesId = useWindowStore.getState().openWindow({
			appId: "files",
			title: "Files",
		});

		const terminalId = useWindowStore.getState().openWindow({
			appId: "terminal",
			title: "Terminal",
		});

		render(<Dock />);

		fireEvent.click(screen.getByRole("button", { name: "Home" }));

		const state = useWindowStore.getState();

		expect(state.activeWindowId).toBeNull();

		expect(state.windows.find((item) => item.id === filesId)?.isMinimized).toBe(
			true,
		);

		expect(
			state.windows.find((item) => item.id === terminalId)?.isMinimized,
		).toBe(true);
	});

	it("hides the launched indicator for minimized applications", () => {
		const filesId = useWindowStore.getState().openWindow({
			appId: "files",
			title: "Files",
		});

		const { rerender } = render(<Dock />);

		expect(screen.getByTestId("launched-indicator-files")).toBeInTheDocument();

		act(() => {
			useWindowStore.getState().minimizeWindow(filesId);
		});

		rerender(<Dock />);

		expect(
			screen.queryByTestId("launched-indicator-files"),
		).not.toBeInTheDocument();
	});

	it("does not render persistent tooltips", () => {
		render(<Dock />);

		expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
	});
});
