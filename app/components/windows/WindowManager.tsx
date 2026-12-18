"use client";

import { useWindowStore } from "@/app/stores/useWindowStore";
import useMediaQuery from "@/app/hooks/useMediaQuery";

import Window from "./Window";

export default function WindowManager() {
	const windows = useWindowStore((state) => state.windows);
	const activeWindowId = useWindowStore((state) => state.activeWindowId);
	const isMobile = useMediaQuery("(max-width: 767px)");

	const visibleWindows = isMobile
		? windows.filter(
				(window) => window.id === activeWindowId && !window.isMinimized,
			)
		: windows;

	return (
		<div
			role="region"
			aria-label="Application windows"
			className="pointer-events-none absolute inset-x-0 top-10 bottom-0 z-20 mobile-window-manager"
		>
			{visibleWindows.map((window) => (
				<Window key={window.id} window={window} />
			))}
		</div>
	);
}
