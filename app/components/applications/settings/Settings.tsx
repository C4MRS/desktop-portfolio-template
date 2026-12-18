"use client";

import { motion, useReducedMotion } from "motion/react";
import {
	Folder,
	Image as ImageIcon,
	Moon,
	Palette,
	Sparkles,
	Sun,
	Type,
} from "lucide-react";
import type { CSSProperties } from "react";

import Button from "@/app/components/ui/Button";
import Card from "@/app/components/ui/Card";
import Panel from "@/app/components/ui/Panel";
import Toggle from "@/app/components/ui/Toggle";
import {
	useThemeStore,
	type AccentColor,
	type FolderColor,
	type TextColor,
	type WallpaperId,
} from "@/app/stores/useThemeStore";

const accents: {
	id: AccentColor;
	label: string;
	color: string;
}[] = [
	{ id: "slate", label: "Slate", color: "#94a3b8" },
	{ id: "blue", label: "Blue", color: "#60a5fa" },
	{ id: "violet", label: "Violet", color: "#a78bfa" },
	{ id: "emerald", label: "Emerald", color: "#34d399" },
	{ id: "rose", label: "Rose", color: "#fb7185" },
	{ id: "amber", label: "Amber", color: "#fbbf24" },
	{ id: "black", label: "Black", color: "#000000" },
	{ id: "white", label: "White", color: "#ffffff" },
];

const textColors: {
	id: TextColor;
	label: string;
	color: string;
}[] = [
	{
		id: "auto",
		label: "Auto",
		color: "linear-gradient(135deg, #f8fafc 50%, #172033 50%)",
	},
	...accents,
];

const folderColors: {
	id: FolderColor;
	label: string;
	color: string;
}[] = [
	{ id: "accent", label: "Follow accent", color: "var(--accent)" },
	{ id: "slate", label: "Slate", color: "#94a3b8" },
	{ id: "blue", label: "Blue", color: "#60a5fa" },
	{ id: "violet", label: "Violet", color: "#a78bfa" },
	{ id: "emerald", label: "Emerald", color: "#34d399" },
	{ id: "rose", label: "Rose", color: "#fb7185" },
	{ id: "amber", label: "Amber", color: "#fbbf24" },
	{ id: "black", label: "Black", color: "#000000" },
	{ id: "white", label: "White", color: "#ffffff" },
];

const wallpapers: {
	id: WallpaperId;
	label: string;
	preview: string;
}[] = [
	{
		id: "aurora",
		label: "Aurora",
		preview: "linear-gradient(135deg,#1d4ed8,#6d28d9,#020617)",
	},
	{
		id: "midnight",
		label: "Midnight",
		preview: "linear-gradient(135deg,#334155,#020617)",
	},
	{
		id: "sunset",
		label: "Sunset",
		preview: "linear-gradient(135deg,#f97316,#be123c,#1e1b4b)",
	},
	{
		id: "minimal",
		label: "Minimal",
		preview: "linear-gradient(135deg,#0f172a,#1e293b)",
	},
];

export default function Settings() {
	const theme = useThemeStore((state) => state.theme);
	const accent = useThemeStore((state) => state.accentColor);
	const textColor = useThemeStore((state) => state.textColor);
	const wallpaper = useThemeStore((state) => state.wallpaper);
	const animationsEnabled = useThemeStore((state) => state.animationsEnabled);
	const folderColor = useThemeStore((state) => state.folderColor);
	const folderOpacity = useThemeStore((state) => state.folderOpacity);

	const setTheme = useThemeStore((state) => state.setTheme);
	const setAccent = useThemeStore((state) => state.setAccentColor);
	const setTextColor = useThemeStore((state) => state.setTextColor);
	const setWallpaper = useThemeStore((state) => state.setWallpaper);
	const setAnimations = useThemeStore((state) => state.setAnimationsEnabled);
	const setFolderColor = useThemeStore((state) => state.setFolderColor);
	const setFolderOpacity = useThemeStore((state) => state.setFolderOpacity);

	const reducedMotion = useReducedMotion();

	return (
		<motion.div
			initial={reducedMotion ? false : { opacity: 0, y: 8 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: reducedMotion ? 0 : 0.2 }}
			className="h-full overflow-y-auto p-5 sm:p-7"
		>
			<div className="mx-auto max-w-3xl space-y-6">
				<header>
					<p className="text-xs font-semibold uppercase tracking-[.18em] text-[var(--accent)]">
						System Preferences
					</p>
					<h1 className="mt-1 text-2xl font-semibold">Appearance</h1>
					<p className="mt-1 text-sm text-[var(--muted)]">
						Personalize the look and feel of your desktop.
					</p>
				</header>

				<Card>
					<div className="flex items-center gap-3">
						<Sun size={19} />
						<div>
							<h2 className="font-semibold">Color mode</h2>
							<p className="text-sm text-[var(--muted)]">
								Choose a light or dark desktop.
							</p>
						</div>
					</div>

					<div className="mt-4 grid grid-cols-2 gap-3">
						<Button
							aria-pressed={theme === "light"}
							variant={theme === "light" ? "primary" : "secondary"}
							onClick={() => setTheme("light")}
						>
							<Sun size={16} />
							Light
						</Button>

						<Button
							aria-pressed={theme === "dark"}
							variant={theme === "dark" ? "primary" : "secondary"}
							onClick={() => setTheme("dark")}
						>
							<Moon size={16} />
							Dark
						</Button>
					</div>
				</Card>

				<Card>
					<div className="flex items-center gap-3">
						<Palette size={19} />
						<div>
							<h2 className="font-semibold">Accent color</h2>
							<p className="text-sm text-[var(--muted)]">
								Choose the highlight color used across icons, badges and
								controls.
							</p>
						</div>
					</div>

					<div className="mt-4 flex flex-wrap gap-3">
						{accents.map((item) => (
							<button
								key={item.id}
								type="button"
								aria-label={item.label}
								aria-pressed={accent === item.id}
								onClick={() => setAccent(item.id)}
								className={`accent-swatch ${accent === item.id ? "selected" : ""}`}
								style={{ "--swatch": item.color } as CSSProperties}
							/>
						))}
					</div>
				</Card>

				<Card>
					<div className="flex items-center gap-3">
						<Type size={19} />
						<div>
							<h2 className="font-semibold">Text color</h2>
							<p className="text-sm text-[var(--muted)]">
								Choose the default text color independently from the accent.
							</p>
						</div>
					</div>

					<div className="mt-4 flex flex-wrap gap-3">
						{textColors.map((item) => (
							<button
								key={item.id}
								type="button"
								aria-label={`${item.label} text color`}
								aria-pressed={textColor === item.id}
								onClick={() => setTextColor(item.id)}
								className={`accent-swatch ${textColor === item.id ? "selected" : ""}`}
								style={
									{
										"--swatch": item.color,
									} as CSSProperties
								}
							/>
						))}
					</div>

					<p className="mt-2 text-xs text-[var(--muted)]">
						Auto adapts the text to the selected light or dark theme.
					</p>
				</Card>

				<Card>
					<div className="flex items-center gap-3">
						<ImageIcon size={19} />
						<div>
							<h2 className="font-semibold">Desktop wallpaper</h2>
							<p className="text-sm text-[var(--muted)]">
								Select a background for your workspace.
							</p>
						</div>
					</div>

					<div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
						{wallpapers.map((item) => (
							<button
								key={item.id}
								type="button"
								aria-pressed={wallpaper === item.id}
								onClick={() => setWallpaper(item.id)}
								className={`wallpaper-choice ${wallpaper === item.id ? "selected" : ""}`}
							>
								<span
									className="block aspect-video rounded-lg"
									style={{ background: item.preview }}
								/>
								<span className="mt-2 block text-sm">{item.label}</span>
							</button>
						))}
					</div>
				</Card>

				<Card>
					<div className="flex items-center gap-3">
						<Folder size={19} />
						<div>
							<h2 className="font-semibold">Folder appearance</h2>
							<p className="text-sm text-[var(--muted)]">
								Customize folder backgrounds and transparency.
							</p>
						</div>
					</div>

					<div className="mt-5">
						<p className="mb-3 text-sm font-medium">Folder background color</p>

						<div className="flex flex-wrap gap-3">
							{folderColors.map((item) => (
								<button
									key={item.id}
									type="button"
									aria-label={`${item.label} folder color`}
									aria-pressed={folderColor === item.id}
									onClick={() => setFolderColor(item.id)}
									className={`accent-swatch ${folderColor === item.id ? "selected" : ""}`}
									style={{ "--swatch": item.color } as CSSProperties}
								/>
							))}
						</div>

						<p className="mt-2 text-xs text-[var(--muted)]">
							Follow accent uses your selected accent color. Other colors stay
							independent.
						</p>
					</div>

					<div className="mt-6">
						<div className="mb-3 flex items-center justify-between gap-3">
							<label htmlFor="folder-opacity" className="text-sm font-medium">
								Background opacity
							</label>
							<output
								htmlFor="folder-opacity"
								className="text-sm font-semibold tabular-nums text-[var(--accent)]"
							>
								{Math.round(folderOpacity * 100)}%
							</output>
						</div>

						<input
							id="folder-opacity"
							type="range"
							min="0.08"
							max="0.5"
							step="0.01"
							value={folderOpacity}
							onChange={(event) => setFolderOpacity(Number(event.target.value))}
							className="folder-opacity-slider w-full"
						/>

						<div className="mt-2 flex justify-between text-xs text-[var(--muted)]">
							<span>Nearly transparent</span>
							<span>More visible</span>
						</div>
					</div>

					<div className="mt-5">
						<p className="mb-3 text-sm font-medium">Live preview</p>

						<div className="folder-background-preview flex items-center gap-3 rounded-xl border p-4">
							<div className="flex h-14 w-14 items-center justify-center rounded-xl border border-[var(--accent)]/30 bg-[color-mix(in_srgb,var(--accent)_12%,transparent)]">
								<Folder
									size={32}
									className="text-[var(--accent)]"
									aria-hidden="true"
								/>
							</div>

							<div>
								<p className="text-sm font-semibold">Projects</p>
								<p className="text-xs text-[var(--muted)]">
									Folder appearance preview
								</p>
							</div>
						</div>
					</div>
				</Card>

				<Card>
					<div className="flex items-center gap-3">
						<Sparkles size={19} />
						<div>
							<h2 className="font-semibold">Motion and effects</h2>
							<p className="text-sm text-[var(--muted)]">
								Animations respect your system reduced-motion preference.
							</p>
						</div>
						<span className="flex-1" />
						<Toggle
							checked={animationsEnabled}
							onChange={setAnimations}
							label="Enable animations"
						/>
					</div>

					{reducedMotion && (
						<Panel className="mt-4 text-sm">
							Your operating system requests reduced motion. Non-essential
							animations are minimized.
						</Panel>
					)}
				</Card>
			</div>
		</motion.div>
	);
}
