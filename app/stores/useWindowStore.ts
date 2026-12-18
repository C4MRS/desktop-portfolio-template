import { create } from "zustand";

import type { ApplicationId } from "@/app/types/application";
import type {
	DesktopWindow,
	WindowId,
	WindowPosition,
	WindowSize,
} from "@/app/types/window";

interface OpenWindowOptions {
	appId: ApplicationId;
	title: string;
	path?: string;
}

interface WindowStore {
	windows: DesktopWindow[];
	activeWindowId: WindowId | null;
	nextZIndex: number;

	openWindow: (options: OpenWindowOptions) => WindowId;
	closeWindow: (windowId: WindowId) => void;
	focusWindow: (windowId: WindowId) => void;
	restoreWindow: (windowId: WindowId) => void;

	updateWindowPosition: (windowId: WindowId, position: WindowPosition) => void;

	updateWindowSize: (windowId: WindowId, size: WindowSize) => void;

	minimizeWindow: (windowId: WindowId) => void;
	toggleMaximizeWindow: (windowId: WindowId) => void;

	showDesktop: () => void;
}

const DEFAULT_WINDOW_WIDTH = 720;
const DEFAULT_WINDOW_HEIGHT = 480;
const INITIAL_Z_INDEX = 100;

export const useWindowStore = create<WindowStore>((set, get) => ({
	windows: [],
	activeWindowId: null,
	nextZIndex: INITIAL_Z_INDEX,

	openWindow: ({ appId, title, path }) => {
		const windowId = crypto.randomUUID();

		const { windows, nextZIndex } = get();

		const offset = windows.length * 30;

		const newWindow: DesktopWindow = {
			id: windowId,
			appId,
			title,
			path,

			position: {
				x: 100 + offset,
				y: 80 + offset,
			},

			size: {
				width: DEFAULT_WINDOW_WIDTH,
				height: DEFAULT_WINDOW_HEIGHT,
			},

			isMinimized: false,
			isMaximized: false,

			zIndex: nextZIndex,
		};

		set({
			windows: [...windows, newWindow],
			activeWindowId: windowId,
			nextZIndex: nextZIndex + 1,
		});

		return windowId;
	},

	closeWindow: (windowId) => {
		set((state) => {
			const remainingWindows = state.windows.filter(
				(window) => window.id !== windowId,
			);

			const visibleWindows = remainingWindows.filter(
				(window) => !window.isMinimized,
			);

			const nextActiveWindow = [...visibleWindows].sort(
				(a, b) => b.zIndex - a.zIndex,
			)[0];

			return {
				windows: remainingWindows,
				activeWindowId:
					state.activeWindowId === windowId
						? (nextActiveWindow?.id ?? null)
						: state.activeWindowId,
			};
		});
	},

	focusWindow: (windowId) => {
		set((state) => {
			const targetWindow = state.windows.find(
				(window) => window.id === windowId,
			);

			if (!targetWindow || targetWindow.isMinimized) {
				return state;
			}

			return {
				windows: state.windows.map((window) =>
					window.id === windowId
						? {
								...window,
								zIndex: state.nextZIndex,
							}
						: window,
				),

				activeWindowId: windowId,
				nextZIndex: state.nextZIndex + 1,
			};
		});
	},

	updateWindowPosition: (windowId, position) => {
		set((state) => ({
			windows: state.windows.map((window) =>
				window.id === windowId
					? {
							...window,
							position,
						}
					: window,
			),
		}));
	},

	updateWindowSize: (windowId, size) => {
		set((state) => ({
			windows: state.windows.map((window) =>
				window.id === windowId
					? {
							...window,
							size,
						}
					: window,
			),
		}));
	},

	minimizeWindow: (windowId) => {
		set((state) => {
			const targetWindow = state.windows.find(
				(window) => window.id === windowId,
			);

			if (!targetWindow) {
				return state;
			}

			const remainingVisibleWindows = state.windows.filter(
				(window) => window.id !== windowId && !window.isMinimized,
			);

			const nextActiveWindow = [...remainingVisibleWindows].sort(
				(a, b) => b.zIndex - a.zIndex,
			)[0];

			return {
				windows: state.windows.map((window) =>
					window.id === windowId
						? {
								...window,
								isMinimized: true,
							}
						: window,
				),
				activeWindowId:
					state.activeWindowId === windowId
						? (nextActiveWindow?.id ?? null)
						: state.activeWindowId,
			};
		});
	},

	restoreWindow: (windowId) => {
		set((state) => {
			const targetWindow = state.windows.find(
				(window) => window.id === windowId,
			);

			if (!targetWindow) {
				return state;
			}

			return {
				windows: state.windows.map((window) =>
					window.id === windowId
						? {
								...window,
								isMinimized: false,
								zIndex: state.nextZIndex,
							}
						: window,
				),
				activeWindowId: windowId,
				nextZIndex: state.nextZIndex + 1,
			};
		});
	},

	toggleMaximizeWindow: (windowId) => {
		set((state) => ({
			windows: state.windows.map((window) =>
				window.id === windowId
					? {
							...window,
							isMaximized: !window.isMaximized,
						}
					: window,
			),
		}));
	},

	showDesktop: () => {
		set((state) => {
			const hasVisibleWindows = state.windows.some(
				(window) => !window.isMinimized,
			);

			if (!hasVisibleWindows) {
				return state;
			}

			return {
				windows: state.windows.map((window) => ({
					...window,
					isMinimized: true,
				})),
				activeWindowId: null,
			};
		});
	},
}));
