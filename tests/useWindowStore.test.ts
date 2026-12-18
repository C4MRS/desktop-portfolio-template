import { beforeEach, describe, expect, it } from "vitest";

import { useWindowStore } from "@/app/stores/useWindowStore";

describe("useWindowStore", () => {
	beforeEach(() => {
		useWindowStore.setState({
			windows: [],
			activeWindowId: null,
			nextZIndex: 100,
		});
	});

	it("starts with no open windows", () => {
		const state = useWindowStore.getState();

		expect(state.windows).toEqual([]);
		expect(state.activeWindowId).toBeNull();
	});

	it("opens a new window", () => {
		const windowId = useWindowStore.getState().openWindow({
			appId: "files",
			title: "Files",
			path: "/home/visitor",
		});

		const state = useWindowStore.getState();

		expect(state.windows).toHaveLength(1);

		expect(state.windows[0]).toMatchObject({
			id: windowId,
			appId: "files",
			title: "Files",
			path: "/home/visitor",
			isMinimized: false,
			isMaximized: false,
		});

		expect(state.activeWindowId).toBe(windowId);
	});

	it("creates a unique ID for each window", () => {
		const firstId = useWindowStore.getState().openWindow({
			appId: "files",
			title: "Files",
		});

		const secondId = useWindowStore.getState().openWindow({
			appId: "terminal",
			title: "Terminal",
		});

		expect(firstId).not.toBe(secondId);
		expect(useWindowStore.getState().windows).toHaveLength(2);
	});

	it("closes a window", () => {
		const windowId = useWindowStore.getState().openWindow({
			appId: "files",
			title: "Files",
		});

		useWindowStore.getState().closeWindow(windowId);

		const state = useWindowStore.getState();

		expect(state.windows).toHaveLength(0);
		expect(state.activeWindowId).toBeNull();
	});

	it("focuses a window", () => {
		const firstId = useWindowStore.getState().openWindow({
			appId: "files",
			title: "Files",
		});

		useWindowStore.getState().openWindow({
			appId: "terminal",
			title: "Terminal",
		});

		useWindowStore.getState().focusWindow(firstId);

		const state = useWindowStore.getState();

		const firstWindow = state.windows.find((window) => window.id === firstId);

		expect(state.activeWindowId).toBe(firstId);
		expect(firstWindow?.zIndex).toBe(102);
	});

	it("updates a window position", () => {
		const windowId = useWindowStore.getState().openWindow({
			appId: "files",
			title: "Files",
		});

		useWindowStore.getState().updateWindowPosition(windowId, {
			x: 250,
			y: 150,
		});

		const window = useWindowStore
			.getState()
			.windows.find((item) => item.id === windowId);

		expect(window?.position).toEqual({
			x: 250,
			y: 150,
		});
	});

	it("activates the previous window when closing the active one", () => {
		const firstId = useWindowStore.getState().openWindow({
			appId: "files",
			title: "Files",
		});

		const secondId = useWindowStore.getState().openWindow({
			appId: "terminal",
			title: "Terminal",
		});

		useWindowStore.getState().closeWindow(secondId);

		expect(useWindowStore.getState().activeWindowId).toBe(firstId);
	});
	it("minimizes a window", () => {
		const windowId = useWindowStore.getState().openWindow({
			appId: "files",
			title: "Files",
		});

		useWindowStore.getState().minimizeWindow(windowId);

		const window = useWindowStore
			.getState()
			.windows.find((item) => item.id === windowId);

		expect(window?.isMinimized).toBe(true);
		expect(useWindowStore.getState().activeWindowId).toBeNull();
	});

	it("restores a minimized window", () => {
		const windowId = useWindowStore.getState().openWindow({
			appId: "files",
			title: "Files",
		});

		useWindowStore.getState().minimizeWindow(windowId);
		useWindowStore.getState().restoreWindow(windowId);

		const state = useWindowStore.getState();
		const window = state.windows.find((item) => item.id === windowId);

		expect(window?.isMinimized).toBe(false);
		expect(state.activeWindowId).toBe(windowId);
	});

	it("brings a restored window to the front", () => {
		const firstId = useWindowStore.getState().openWindow({
			appId: "files",
			title: "Files",
		});

		const secondId = useWindowStore.getState().openWindow({
			appId: "terminal",
			title: "Terminal",
		});

		useWindowStore.getState().minimizeWindow(firstId);
		useWindowStore.getState().restoreWindow(firstId);

		const state = useWindowStore.getState();

		const firstWindow = state.windows.find((window) => window.id === firstId);

		const secondWindow = state.windows.find((window) => window.id === secondId);

		expect(firstWindow!.zIndex).toBeGreaterThan(secondWindow!.zIndex);

		expect(state.activeWindowId).toBe(firstId);
	});
	it("updates a window size", () => {
		const windowId = useWindowStore.getState().openWindow({
			appId: "files",
			title: "Files",
		});

		useWindowStore.getState().updateWindowSize(windowId, {
			width: 900,
			height: 600,
		});

		const updatedWindow = useWindowStore
			.getState()
			.windows.find((window) => window.id === windowId);

		expect(updatedWindow?.size).toEqual({
			width: 900,
			height: 600,
		});
	});

	it("maximizes and restores a window", () => {
		const windowId = useWindowStore.getState().openWindow({
			appId: "files",
			title: "Files",
		});

		useWindowStore.getState().toggleMaximizeWindow(windowId);

		let currentWindow = useWindowStore
			.getState()
			.windows.find((window) => window.id === windowId);

		expect(currentWindow?.isMaximized).toBe(true);

		useWindowStore.getState().toggleMaximizeWindow(windowId);

		currentWindow = useWindowStore
			.getState()
			.windows.find((window) => window.id === windowId);

		expect(currentWindow?.isMaximized).toBe(false);
	});

	it("keeps the window position and size after maximizing and restoring", () => {
		const windowId = useWindowStore.getState().openWindow({
			appId: "files",
			title: "Files",
		});

		useWindowStore.getState().updateWindowPosition(windowId, {
			x: 250,
			y: 150,
		});

		useWindowStore.getState().updateWindowSize(windowId, {
			width: 800,
			height: 550,
		});

		useWindowStore.getState().toggleMaximizeWindow(windowId);
		useWindowStore.getState().toggleMaximizeWindow(windowId);

		const restoredWindow = useWindowStore
			.getState()
			.windows.find((window) => window.id === windowId);

		expect(restoredWindow?.position).toEqual({
			x: 250,
			y: 150,
		});

		expect(restoredWindow?.size).toEqual({
			width: 800,
			height: 550,
		});
	});
	it("shows the desktop without closing open windows", () => {
		const filesWindowId = useWindowStore.getState().openWindow({
			appId: "files",
			title: "Files",
		});

		const terminalWindowId = useWindowStore.getState().openWindow({
			appId: "terminal",
			title: "Terminal",
		});

		useWindowStore.getState().showDesktop();

		const state = useWindowStore.getState();

		expect(state.windows).toHaveLength(2);
		expect(state.activeWindowId).toBeNull();

		expect(state.windows.every((window) => window.isMinimized)).toBe(true);

		useWindowStore.getState().restoreWindow(filesWindowId);

		expect(useWindowStore.getState().activeWindowId).toBe(filesWindowId);

		expect(
			useWindowStore
				.getState()
				.windows.find((window) => window.id === terminalWindowId)?.isMinimized,
		).toBe(true);
	});
});
