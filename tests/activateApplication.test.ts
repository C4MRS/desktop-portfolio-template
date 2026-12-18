import { beforeEach, describe, expect, it, vi } from "vitest";

import {
	activateApplication,
	APPLICATION_LAUNCH_EVENT,
} from "@/app/lib/applicationLauncher";

import { useWindowStore } from "@/app/stores/useWindowStore";

describe("activateApplication", () => {
	beforeEach(() => {
		useWindowStore.setState({
			windows: [],
			activeWindowId: null,
			nextZIndex: 100,
		});
	});

	it("dispatches a launch event when the application is not open", () => {
		const listener = vi.fn();

		window.addEventListener(APPLICATION_LAUNCH_EVENT, listener);

		activateApplication("files", "/home/visitor");

		expect(listener).toHaveBeenCalledTimes(1);

		const event = listener.mock.calls[0][0] as CustomEvent;

		expect(event.detail).toEqual({
			appId: "files",
			path: "/home/visitor",
		});

		window.removeEventListener(APPLICATION_LAUNCH_EVENT, listener);
	});

	it("focuses an existing visible window", () => {
		const firstId = useWindowStore.getState().openWindow({
			appId: "files",
			title: "Files",
		});

		useWindowStore.getState().openWindow({
			appId: "terminal",
			title: "Terminal",
		});

		activateApplication("files");

		expect(useWindowStore.getState().activeWindowId).toBe(firstId);
	});

	it("restores a minimized window", () => {
		const windowId = useWindowStore.getState().openWindow({
			appId: "files",
			title: "Files",
		});

		useWindowStore.getState().minimizeWindow(windowId);

		activateApplication("files");

		const state = useWindowStore.getState();

		const restoredWindow = state.windows.find(
			(window) => window.id === windowId,
		);

		expect(restoredWindow?.isMinimized).toBe(false);
		expect(state.activeWindowId).toBe(windowId);
	});

	it("prefers a visible window over a minimized window", () => {
		const visibleId = useWindowStore.getState().openWindow({
			appId: "files",
			title: "Files",
		});

		const minimizedId = useWindowStore.getState().openWindow({
			appId: "files",
			title: "Files",
		});

		useWindowStore.getState().minimizeWindow(minimizedId);

		activateApplication("files");

		const state = useWindowStore.getState();

		expect(state.activeWindowId).toBe(visibleId);

		expect(
			state.windows.find((window) => window.id === minimizedId)?.isMinimized,
		).toBe(true);
	});
});
