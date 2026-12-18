import { beforeEach, describe, expect, it } from "vitest";

import { useThemeStore } from "@/app/stores/useThemeStore";

describe("useThemeStore", () => {
	beforeEach(() => {
		localStorage.clear();

		useThemeStore.setState({
			theme: "dark",
			accentColor: "blue",
			wallpaper: "aurora",
			animationsEnabled: true,
			hydrated: false,
		});
	});

	it("persists appearance preferences", () => {
		useThemeStore.getState().setTheme("light");
		useThemeStore.getState().setAccentColor("violet");
		useThemeStore.getState().setWallpaper("sunset");
		useThemeStore.getState().setAnimationsEnabled(false);

		expect(
			JSON.parse(localStorage.getItem("portfolioos:appearance") ?? "{}"),
		).toMatchObject({
			theme: "light",
			accentColor: "violet",
			wallpaper: "sunset",
			animationsEnabled: false,
		});
	});

	it("hydrates saved preferences", () => {
		localStorage.setItem(
			"portfolioos:appearance",
			JSON.stringify({
				theme: "light",
				accentColor: "emerald",
				wallpaper: "minimal",
				animationsEnabled: false,
			}),
		);

		useThemeStore.getState().hydrate();

		expect(useThemeStore.getState()).toMatchObject({
			theme: "light",
			accentColor: "emerald",
			wallpaper: "minimal",
			animationsEnabled: false,
			hydrated: true,
		});
	});

	it("uses defaults when stored preferences are invalid", () => {
		localStorage.setItem("portfolioos:appearance", "{invalid-json");

		useThemeStore.getState().hydrate();

		expect(useThemeStore.getState()).toMatchObject({
			theme: "dark",
			accentColor: "blue",
			wallpaper: "aurora",
			animationsEnabled: true,
			hydrated: true,
		});
	});

	it("does not hydrate more than once", () => {
		localStorage.setItem(
			"portfolioos:appearance",
			JSON.stringify({ theme: "light" }),
		);

		useThemeStore.getState().hydrate();

		useThemeStore.getState().setTheme("dark");

		localStorage.setItem(
			"portfolioos:appearance",
			JSON.stringify({ theme: "light" }),
		);

		useThemeStore.getState().hydrate();

		expect(useThemeStore.getState().theme).toBe("dark");
	});
});
