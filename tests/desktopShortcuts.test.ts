import { describe, expect, it } from "vitest";

import {
	isModifierPressed,
	isTextInputTarget,
} from "@/app/lib/desktop/desktopShortcuts";

describe("desktop shortcuts", () => {
	it("detects modifier keys", () => {
		expect(
			isModifierPressed({
				ctrlKey: true,
				metaKey: false,
			} as KeyboardEvent),
		).toBe(true);

		expect(
			isModifierPressed({
				ctrlKey: false,
				metaKey: true,
			} as KeyboardEvent),
		).toBe(true);
	});

	it("does not require a modifier when neither key is pressed", () => {
		expect(
			isModifierPressed({
				ctrlKey: false,
				metaKey: false,
			} as KeyboardEvent),
		).toBe(false);
	});

	it("recognizes text input elements", () => {
		const input = document.createElement("input");
		const textarea = document.createElement("textarea");
		const button = document.createElement("button");

		expect(isTextInputTarget(input)).toBe(true);
		expect(isTextInputTarget(textarea)).toBe(true);
		expect(isTextInputTarget(button)).toBe(false);
	});

	it("handles missing event targets", () => {
		expect(isTextInputTarget(null)).toBe(false);
	});
});
