"use client";

import {
	BriefcaseBusiness,
	Folder,
	House,
	Mail,
	Settings,
	Terminal,
	User,
	GraduationCap,
} from "lucide-react";

import { activateApplication } from "@/app/lib/applicationLauncher";
import { useWindowStore } from "@/app/stores/useWindowStore";
import type { ApplicationId } from "@/app/types/application";

const applications: {
	id: ApplicationId;
	label: string;
	icon: typeof House;
	path?: string;
}[] = [
	{ id: "files", label: "Files", icon: Folder, path: "/home/visitor" },
	{ id: "projects", label: "Projects", icon: BriefcaseBusiness },
	{ id: "about", label: "About", icon: User },
	{ id: "experience", label: "Experience", icon: Terminal },
	{ id: "education", label: "Education", icon: GraduationCap },
	{ id: "contact", label: "Contact", icon: Mail },
	{ id: "settings", label: "Settings", icon: Settings },
];

export default function MobileNavigation() {
	const windows = useWindowStore((state) => state.windows);
	const activeWindowId = useWindowStore((state) => state.activeWindowId);

	const activeWindow = windows.find((window) => window.id === activeWindowId);

	return (
		<nav
			aria-label="Mobile application navigation"
			className="mobile-navigation folder-appearance-dock"
		>
			<div className="mobile-navigation-scroll">
				{applications.map((app) => {
					const Icon = app.icon;
					const isActive = activeWindow?.appId === app.id;
					const isOpen = windows.some(
						(window) => window.appId === app.id && !window.isMinimized,
					);

					return (
						<button
							key={app.id}
							type="button"
							aria-label={`Open ${app.label}`}
							aria-current={isActive ? "page" : undefined}
							onClick={() => activateApplication(app.id, app.path)}
							className={[
								"mobile-navigation-item",
								isActive ? "is-active" : "",
							].join(" ")}
						>
							<Icon size={21} aria-hidden="true" />
							<span>{app.label}</span>
							{isOpen && (
								<span
									aria-label="Application open"
									className="mobile-navigation-indicator"
								/>
							)}
						</button>
					);
				})}
			</div>
		</nav>
	);
}
