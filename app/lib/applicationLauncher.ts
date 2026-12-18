import { useWindowStore } from "@/app/stores/useWindowStore";

import type { ApplicationId } from "@/app/types/application";
import type { ApplicationLaunchRequest } from "../types/application";

export const APPLICATION_LAUNCH_EVENT = "portfolio-os:launch-application";

export function launchApplication(request: ApplicationLaunchRequest): void {
	if (typeof window === "undefined") {
		return;
	}

	window.dispatchEvent(
		new CustomEvent<ApplicationLaunchRequest>(APPLICATION_LAUNCH_EVENT, {
			detail: request,
		}),
	);
}

export function activateApplication(appId: ApplicationId, path?: string) {
	const state = useWindowStore.getState();

	const applicationWindows = state.windows
		.filter((window) => window.appId === appId)
		.sort((a, b) => b.zIndex - a.zIndex);

	if (applicationWindows.length === 0) {
		launchApplication({
			appId,
			path,
		});

		return;
	}

	const visibleWindow = applicationWindows.find(
		(window) => !window.isMinimized,
	);

	if (visibleWindow) {
		state.focusWindow(visibleWindow.id);
		return;
	}

	state.restoreWindow(applicationWindows[0].id);
}
