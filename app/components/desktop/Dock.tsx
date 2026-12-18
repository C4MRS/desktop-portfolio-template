"use client";

import { Folder, House, Settings, Terminal } from "lucide-react";

import { useWindowStore } from "@/app/stores/useWindowStore";
import { activateApplication } from "@/app/lib/applicationLauncher";

import type { ApplicationId } from "@/app/types/application";

type DockApp = {
	id: ApplicationId | "home";
	name: string;
	icon: typeof House;
	path?: string;
};

const applications: DockApp[] = [
	{ id: "home", name: "Home", icon: House },
	{ id: "files", name: "Files", icon: Folder, path: "/home/visitor" },
	{ id: "terminal", name: "Terminal", icon: Terminal },
	{ id: "settings", name: "Settings", icon: Settings },
];

export default function Dock() {
	const windows = useWindowStore((state) => state.windows);
	const showDesktop = useWindowStore((state) => state.showDesktop);

	function handleAppClick(app: DockApp) {
		if (app.id === "home") {
			showDesktop();
			return;
		}

		activateApplication(app.id, app.path);
	}

	return (
		<nav
			aria-label="Applications"
			className="
				desktop-dock folder-appearance-dock
				absolute bottom-6 left-1/2 z-30
				flex -translate-x-1/2 items-center gap-3
				rounded-2xl border p-3 shadow-2xl backdrop-blur-xl
			"
		>
			{applications.map((app) => {
				const Icon = app.icon;

				const isLaunched =
					app.id !== "home" &&
					windows.some(
						(window) => window.appId === app.id && !window.isMinimized,
					);

				return (
					<div key={app.id} className="group relative">
						{/* Hover tooltip */}
						<span
							aria-hidden="true"
							className="
								pointer-events-none invisible absolute
								bottom-full left-1/2 z-50 mb-3
								-translate-x-1/2 translate-y-1
								whitespace-nowrap rounded-lg
								border border-[var(--window-border)]
								bg-[var(--surface-raised)]
								px-3 py-1.5 text-xs font-medium
								text-[var(--foreground)]
								opacity-0 shadow-lg
								transition-all duration-150
								group-hover:visible
								group-hover:translate-y-0
								group-hover:opacity-100
							"
						>
							{app.id === "home" ? "Show desktop" : app.name}
						</span>

						<button
							type="button"
							aria-label={app.name}
							onClick={() => handleAppClick(app)}
							className="
								flex h-12 w-12 items-center justify-center
								rounded-xl bg-white/10
								transition-all duration-200
								hover:-translate-y-1 hover:scale-110
								hover:bg-white/20
								focus-visible:outline-2
								focus-visible:outline-offset-2
								focus-visible:outline-[var(--accent)]
							"
						>
							<Icon
								size={24}
								aria-hidden="true"
								className="text-[var(--accent)]"
							/>
						</button>

						{isLaunched && (
							<span
								data-testid={`launched-indicator-${app.id}`}
								aria-hidden="true"
								className="
									pointer-events-none absolute -bottom-1.5
									left-1/2 h-1 w-1 -translate-x-1/2
									rounded-full bg-[var(--accent)]
								"
							/>
						)}
					</div>
				);
			})}
		</nav>
	);
}
