import type { PortfolioConfig } from "./schema.mjs";

export type Preferences = Required<NonNullable<PortfolioConfig["appearance"]>>;

export const defaultAppearance: Preferences = {
	theme: "dark",
	accentColor: "blue",
	textColor: "auto",
	wallpaper: "aurora",
	animationsEnabled: true,
	folderColor: "accent",
	folderOpacity: 0.12,
};

export const colors = {
	slate: "#94a3b8",
	blue: "#60a5fa",
	violet: "#a78bfa",
	emerald: "#34d399",
	rose: "#fb7185",
	amber: "#fbbf24",
	black: "#000000",
	white: "#ffffff",
} as const;

export const strongColors = {
	slate: "#64748b",
	blue: "#2563eb",
	violet: "#7c3aed",
	emerald: "#059669",
	rose: "#e11d48",
	amber: "#d97706",
	black: "#000000",
	white: "#ffffff",
} as const;

export const wallpapers = {
	aurora:
		"radial-gradient(ellipse at 15% 10%, #1d4ed8 0%, transparent 42%), radial-gradient(ellipse at 85% 80%, #6d28d9 0%, transparent 38%), linear-gradient(135deg, #020617, #0f172a 55%, #111827)",
	midnight:
		"radial-gradient(ellipse at 50% 0%, #334155 0%, transparent 55%), linear-gradient(145deg, #020617, #111827)",
	sunset:
		"radial-gradient(ellipse at 15% 15%, #f97316 0%, transparent 40%), radial-gradient(ellipse at 85% 85%, #be123c 0%, transparent 42%), linear-gradient(135deg, #1e1b4b, #312e81)",
	minimal: "linear-gradient(135deg, #0f172a, #1e293b)",
} as const;

export function appearanceVariables(settings: Preferences) {
	const {
		theme,
		accentColor,
		textColor,
		wallpaper,
		folderColor,
		folderOpacity,
	} = settings;
	const foreground =
		textColor === "auto"
			? theme === "dark"
				? "#f8fafc"
				: "#172033"
			: colors[textColor];

	return {
		"--accent": colors[accentColor],
		"--accent-strong": strongColors[accentColor],
		"--foreground": foreground,
		"--muted": `color-mix(in srgb, ${foreground} 68%, transparent)`,
		"--folder-background-color":
			colors[folderColor === "accent" ? accentColor : folderColor],
		"--folder-background-opacity": `${Math.round(folderOpacity * 100)}%`,
		"--desktop-wallpaper": wallpapers[wallpaper],
	};
}
