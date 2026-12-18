import { describe, expect, it, vi } from "vitest";

import {
	DESKTOP_ICON_POSITIONS_KEY,
	createDefaultDesktopIconPositions,
	mergeDesktopIconPositions,
	readDesktopIconPositions,
	writeDesktopIconPositions,
} from "@/app/lib/desktop/desktopIconLayout";

describe("Desktop icon layout", () => {
	it("creates default positions for desktop icons", () => {
		const result = createDefaultDesktopIconPositions([
			"projects",
			"about",
			"experience",
		]);

		expect(result.projects).toEqual({
			x: 24,
			y: 24,
		});

		expect(result.about).toEqual({
			x: 24,
			y: 136,
		});

		expect(result.experience).toEqual({
			x: 24,
			y: 248,
		});
	});

	it("places icons in additional columns", () => {
		const result = createDefaultDesktopIconPositions([
			"one",
			"two",
			"three",
			"four",
			"five",
			"six",
		]);

		expect(result.six).toEqual({
			x: 136,
			y: 24,
		});
	});

	it("restores saved positions", () => {
		const result = mergeDesktopIconPositions(["projects", "about"], {
			projects: {
				x: 200,
				y: 100,
			},
		});

		expect(result.projects).toEqual({
			x: 200,
			y: 100,
		});

		expect(result.about).toEqual({
			x: 24,
			y: 136,
		});
	});

	it("ignores unknown icon IDs", () => {
		const result = mergeDesktopIconPositions(["projects"], {
			unknown: {
				x: 500,
				y: 500,
			},
		});

		expect(result).toEqual({
			projects: {
				x: 24,
				y: 24,
			},
		});
	});

	it("rejects invalid coordinates", () => {
		const result = mergeDesktopIconPositions(["projects"], {
			projects: {
				x: "invalid",
				y: 100,
			},
		});

		expect(result.projects).toEqual({
			x: 24,
			y: 24,
		});
	});

	it("does not accept negative coordinates", () => {
		const result = mergeDesktopIconPositions(["projects"], {
			projects: {
				x: -100,
				y: -50,
			},
		});

		expect(result.projects).toEqual({
			x: 0,
			y: 0,
		});
	});

	it("reads saved positions from storage", () => {
		const storage = {
			getItem: vi.fn().mockReturnValue(
				JSON.stringify({
					projects: {
						x: 200,
						y: 300,
					},
				}),
			),
		};

		const result = readDesktopIconPositions(["projects"], storage);

		expect(result.projects).toEqual({
			x: 200,
			y: 300,
		});
	});

	it("uses default positions when storage is empty", () => {
		const storage = {
			getItem: vi.fn().mockReturnValue(null),
		};

		const result = readDesktopIconPositions(["projects"], storage);

		expect(result.projects).toEqual({
			x: 24,
			y: 24,
		});
	});

	it("uses defaults when stored JSON is invalid", () => {
		const storage = {
			getItem: vi.fn().mockReturnValue("{invalid"),
		};

		const result = readDesktopIconPositions(["projects"], storage);

		expect(result.projects).toEqual({
			x: 24,
			y: 24,
		});
	});

	it("writes positions to storage", () => {
		const storage = {
			setItem: vi.fn(),
		};

		writeDesktopIconPositions(
			{
				projects: {
					x: 200,
					y: 300,
				},
			},
			storage,
		);

		expect(storage.setItem).toHaveBeenCalledWith(
			DESKTOP_ICON_POSITIONS_KEY,
			JSON.stringify({
				projects: {
					x: 200,
					y: 300,
				},
			}),
		);
	});
});
