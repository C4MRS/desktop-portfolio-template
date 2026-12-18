"use client";

import { FileText, Folder, House } from "lucide-react";

type SidebarLocation = {
	name: string;
	path: string;
	icon: typeof House;
};

interface FileExplorerSidebarProps {
	currentPath: string;
	onNavigate: (path: string) => void;
}

const locations: SidebarLocation[] = [
	{
		name: "Home",
		path: "/home/visitor",
		icon: House,
	},
	{
		name: "Documents",
		path: "/home/visitor/documents",
		icon: FileText,
	},
	{
		name: "Projects",
		path: "/home/visitor/projects",
		icon: Folder,
	},
];

export default function FileExplorerSidebar({
	currentPath,
	onNavigate,
}: FileExplorerSidebarProps) {
	return (
		<aside
			aria-label="File Explorer locations"
			style={{
				backgroundColor:
					"color-mix(in srgb, var(--folder-background-color) 5%, var(--surface))",
			}}
			className="
				flex w-44 shrink-0 flex-col
				border-r border-white/[0.08]
				px-3 py-5
				backdrop-blur-2xl
				sm:w-48
			"
		>
			<div className="mb-3 px-3">
				<h2 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
					Favorites
				</h2>
			</div>

			<nav aria-label="Locations" className="space-y-1">
				{locations.map((location) => {
					const Icon = location.icon;

					const isActive =
						currentPath === location.path ||
						(location.path !== "/home/visitor" &&
							currentPath.startsWith(`${location.path}/`));

					return (
						<button
							key={location.path}
							type="button"
							aria-current={isActive ? "page" : undefined}
							onClick={() => onNavigate(location.path)}
							style={
								isActive
									? {
											backgroundColor:
												"color-mix(in srgb, var(--folder-background-color) var(--folder-background-opacity), transparent)",
										}
									: undefined
							}
							className={[
								"group flex w-full items-center gap-3",
								"rounded-lg px-3 py-2 text-left text-[13px] font-medium",
								"transition-colors duration-150",
								"focus-visible:outline-2 focus-visible:outline-offset-2",
								"focus-visible:outline-[var(--accent)]",
								isActive
									? "text-[var(--foreground)]"
									: "text-[var(--muted)] hover:bg-white/[0.05] hover:text-[var(--foreground)]",
							].join(" ")}
						>
							<Icon
								size={17}
								strokeWidth={1.8}
								aria-hidden="true"
								className="shrink-0 text-[var(--accent)] transition-colors"
							/>

							<span className="truncate">{location.name}</span>
						</button>
					);
				})}
			</nav>

			<div className="mt-auto px-3 pt-8">
				<div className="border-t border-white/[0.06] pt-4">
					<p className="text-[10px] tracking-wide text-[var(--muted)]">
						PortfolioOS
					</p>
				</div>
			</div>
		</aside>
	);
}
