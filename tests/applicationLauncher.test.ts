import { describe, expect, it, vi } from "vitest";

import {
	APPLICATION_LAUNCH_EVENT,
	launchApplication,
} from "@/app/lib/applicationLauncher";

describe("Application Launcher", () => {
	it("dispatches an application launch event", () => {
		const listener = vi.fn();

		window.addEventListener(APPLICATION_LAUNCH_EVENT, listener);

		launchApplication({
			appId: "files",
			path: "/home/visitor",
		});

		expect(listener).toHaveBeenCalledTimes(1);

		const event = listener.mock.calls[0][0] as CustomEvent;

		expect(event.detail).toEqual({
			appId: "files",
			path: "/home/visitor",
		});

		window.removeEventListener(APPLICATION_LAUNCH_EVENT, listener);
	});

	it("supports applications without a path", () => {
		const listener = vi.fn();

		window.addEventListener(APPLICATION_LAUNCH_EVENT, listener);

		launchApplication({
			appId: "terminal",
		});

		expect(listener).toHaveBeenCalledTimes(1);

		const event = listener.mock.calls[0][0] as CustomEvent;

		expect(event.detail).toEqual({
			appId: "terminal",
		});

		window.removeEventListener(APPLICATION_LAUNCH_EVENT, listener);
	});
});
