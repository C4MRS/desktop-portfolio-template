import { beforeEach, describe, expect, it, vi } from "vitest";
import { appearanceVariables } from "@/app/lib/portfolio/appearance";
import { useThemeStore } from "@/app/stores/useThemeStore";

vi.mock("@/app/lib/portfolioConfig", () => ({
	portfolioConfig: {
		appearance: {
			theme: "light",
			accentColor: "emerald",
			wallpaper: "sunset",
			animationsEnabled: false,
			folderOpacity: 0.25,
		},
	},
}));

describe("portfolio appearance", () => {
	beforeEach(() => {
		localStorage.clear();
		useThemeStore.setState(useThemeStore.getInitialState());
	});

	it("keeps the owner's defaults on a first visit without writing to storage", () => {
		useThemeStore.getState().hydrate();
		const state = useThemeStore.getState();
		expect(state).toMatchObject({
			theme: "light",
			accentColor: "emerald",
			wallpaper: "sunset",
			folderColor: "accent",
			animationsEnabled: false,
		});
		expect(appearanceVariables(state)).toMatchObject({
			"--accent": "#34d399",
			"--foreground": "#172033",
			"--folder-background-color": "#34d399",
			"--folder-background-opacity": "25%",
		});
		expect(localStorage.getItem("portfolioos:appearance")).toBeNull();
	});

	it("gives valid visitor settings priority and falls back per field", () => {
		localStorage.setItem(
			"portfolioos:appearance",
			JSON.stringify({
				theme: "dark",
				wallpaper: "missing",
				textColor: "rose",
			}),
		);
		useThemeStore.getState().hydrate();
		expect(useThemeStore.getState()).toMatchObject({
			theme: "dark",
			wallpaper: "sunset",
			accentColor: "emerald",
			animationsEnabled: false,
			textColor: "rose",
		});
	});
});
