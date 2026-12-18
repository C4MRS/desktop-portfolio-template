"use client";

import { useEffect, type ReactNode } from "react";

import { useThemeStore } from "@/app/stores/useThemeStore";
import { appearanceVariables } from "@/app/lib/portfolio/appearance";

interface ThemeProviderProps {
	children: ReactNode;
}

export default function ThemeProvider({ children }: ThemeProviderProps) {
	const theme = useThemeStore((state) => state.theme);
	const accentColor = useThemeStore((state) => state.accentColor);
	const textColor = useThemeStore((state) => state.textColor);
	const wallpaper = useThemeStore((state) => state.wallpaper);
	const animationsEnabled = useThemeStore((state) => state.animationsEnabled);
	const folderColor = useThemeStore((state) => state.folderColor);
	const folderOpacity = useThemeStore((state) => state.folderOpacity);
	const hydrate = useThemeStore((state) => state.hydrate);

	useEffect(() => {
		hydrate();
	}, [hydrate]);

	useEffect(() => {
		const root = document.documentElement;

		root.dataset.theme = theme;
		root.dataset.wallpaper = wallpaper;
		root.dataset.motion = animationsEnabled ? "on" : "off";

		const variables = appearanceVariables({
			theme,
			accentColor,
			textColor,
			wallpaper,
			animationsEnabled,
			folderColor,
			folderOpacity,
		});
		for (const [key, value] of Object.entries(variables)) {
			root.style.setProperty(key, value);
		}
	}, [
		theme,
		accentColor,
		textColor,
		wallpaper,
		animationsEnabled,
		folderColor,
		folderOpacity,
	]);

	return <>{children}</>;
}
