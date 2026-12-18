import { beforeEach, describe, expect, it } from "vitest";

import { fireEvent, render, screen } from "@testing-library/react";

import Settings from "@/app/components/applications/settings/Settings";

import { useThemeStore } from "@/app/stores/useThemeStore";

describe("Settings application", () => {
	beforeEach(() => {
		useThemeStore.setState({
			theme: "dark",
			accentColor: "blue",
			wallpaper: "aurora",
			animationsEnabled: true,
			hydrated: true,
		});
	});

	it("renders the appearance settings", () => {
		render(<Settings />);

		expect(
			screen.getByRole("heading", { name: "Appearance" }),
		).toBeInTheDocument();

		expect(
			screen.getByRole("heading", { name: "Color mode" }),
		).toBeInTheDocument();

		expect(
			screen.getByRole("heading", { name: "Accent color" }),
		).toBeInTheDocument();

		expect(
			screen.getByRole("heading", { name: "Desktop wallpaper" }),
		).toBeInTheDocument();
	});

	it("changes the color theme", () => {
		render(<Settings />);

		fireEvent.click(screen.getByRole("button", { name: "Light" }));

		expect(useThemeStore.getState().theme).toBe("light");
	});

	it("changes the accent color", () => {
		render(<Settings />);

		fireEvent.click(screen.getByRole("button", { name: "Violet" }));

		expect(useThemeStore.getState().accentColor).toBe("violet");
	});

	it("changes the wallpaper", () => {
		render(<Settings />);

		fireEvent.click(screen.getByRole("button", { name: "Sunset" }));

		expect(useThemeStore.getState().wallpaper).toBe("sunset");
	});

	it("toggles animations", () => {
		render(<Settings />);

		fireEvent.click(
			screen.getByRole("switch", {
				name: "Enable animations",
			}),
		);

		expect(useThemeStore.getState().animationsEnabled).toBe(false);
	});
});
