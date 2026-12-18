"use client";

import { create } from "zustand";

import {
	colors,
	defaultAppearance,
	wallpapers,
	type Preferences,
} from "@/app/lib/portfolio/appearance";
import { portfolioConfig } from "@/app/lib/portfolioConfig";

export type ThemeMode = Preferences["theme"];
export type AccentColor = Preferences["accentColor"];
export type TextColor = Preferences["textColor"];
export type WallpaperId = Preferences["wallpaper"];
export type FolderColor = Preferences["folderColor"];

interface ThemeState extends Preferences {
	hydrated: boolean;
	hydrate: () => void;
	setTheme: (value: ThemeMode) => void;
	setAccentColor: (value: AccentColor) => void;
	setTextColor: (value: TextColor) => void;
	setWallpaper: (value: WallpaperId) => void;
	setAnimationsEnabled: (value: boolean) => void;
	setFolderColor: (value: FolderColor) => void;
	setFolderOpacity: (value: number) => void;
}

const STORAGE_KEY = "portfolioos:appearance";

const defaults: Preferences = {
	...defaultAppearance,
	...portfolioConfig.appearance,
};
const accentColors = Object.keys(colors) as AccentColor[];
const textColors: TextColor[] = ["auto", ...accentColors];
const wallpaperIds = Object.keys(wallpapers) as WallpaperId[];
const folderColors: FolderColor[] = ["accent", ...accentColors];

function readPreferences(): Preferences {
	try {
		const saved = JSON.parse(
			window.localStorage.getItem(STORAGE_KEY) ?? "{}",
		) as Partial<Preferences>;

		return {
			theme:
				saved.theme === "light" || saved.theme === "dark"
					? saved.theme
					: defaults.theme,

			accentColor: accentColors.includes(saved.accentColor as AccentColor)
				? (saved.accentColor as AccentColor)
				: defaults.accentColor,

			textColor: textColors.includes(saved.textColor as TextColor)
				? (saved.textColor as TextColor)
				: defaults.textColor,

			wallpaper: wallpaperIds.includes(saved.wallpaper as WallpaperId)
				? (saved.wallpaper as WallpaperId)
				: defaults.wallpaper,

			animationsEnabled:
				typeof saved.animationsEnabled === "boolean"
					? saved.animationsEnabled
					: defaults.animationsEnabled,

			folderColor: folderColors.includes(saved.folderColor as FolderColor)
				? (saved.folderColor as FolderColor)
				: defaults.folderColor,

			folderOpacity:
				typeof saved.folderOpacity === "number" &&
				Number.isFinite(saved.folderOpacity)
					? Math.min(0.5, Math.max(0.08, saved.folderOpacity))
					: defaults.folderOpacity,
		};
	} catch {
		return { ...defaults };
	}
}

function persistPreferences(preferences: Preferences) {
	try {
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
	} catch {
		// Storage may be unavailable.
	}
}

export const useThemeStore = create<ThemeState>((set, get) => ({
	...defaults,
	hydrated: false,

	hydrate: () => {
		if (get().hydrated || typeof window === "undefined") return;

		set({
			...readPreferences(),
			hydrated: true,
		});
	},

	setTheme: (theme) => {
		set({ theme });
		persistPreferences({ ...get(), theme });
	},

	setAccentColor: (accentColor) => {
		set({ accentColor });
		persistPreferences({ ...get(), accentColor });
	},

	setTextColor: (textColor) => {
		set({ textColor });
		persistPreferences({ ...get(), textColor });
	},

	setWallpaper: (wallpaper) => {
		set({ wallpaper });
		persistPreferences({ ...get(), wallpaper });
	},

	setAnimationsEnabled: (animationsEnabled) => {
		set({ animationsEnabled });
		persistPreferences({ ...get(), animationsEnabled });
	},

	setFolderColor: (folderColor) => {
		set({ folderColor });
		persistPreferences({ ...get(), folderColor });
	},

	setFolderOpacity: (folderOpacity) => {
		const safeOpacity = Math.min(0.5, Math.max(0.08, folderOpacity));

		set({ folderOpacity: safeOpacity });
		persistPreferences({ ...get(), folderOpacity: safeOpacity });
	},
}));
